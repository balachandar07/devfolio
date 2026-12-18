import base64
import hashlib
import json
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
from typing import Protocol

from app.config import Settings, get_settings
from app.uploads import stored_file, valid_stored_name

PRESIGN_SECONDS = 120


class ObjectStorage(Protocol):
    def put(self, key: str, data: bytes, media_type: str) -> None: ...

    def read(self, key: str) -> bytes: ...

    def delete(self, key: str) -> None: ...

    def presigned_url(self, key: str, media_type: str, filename: str, inline: bool) -> str | None: ...


class LocalStore:
    """Development storage. Files stay under UPLOAD_DIR and are not used in production."""

    def __init__(self, directory: str) -> None:
        self.directory = directory

    def put(self, key: str, data: bytes, media_type: str) -> None:
        del media_type
        if not valid_stored_name(key):
            raise ValueError("Upload key is not a generated file name")
        path = stored_file_path(self.directory, key)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def read(self, key: str) -> bytes:
        return stored_file(self.directory, key).read_bytes()

    def delete(self, key: str) -> None:
        path = Path(self.directory) / key
        path.unlink(missing_ok=True)

    def presigned_url(self, key: str, media_type: str, filename: str, inline: bool) -> str | None:
        del key, media_type, filename, inline
        return None


class R2Store:
    """Private Cloudflare R2 bucket. Objects are not given a public ACL."""

    def __init__(self, client: object, bucket: str) -> None:
        self.client = client
        self.bucket = bucket

    def put(self, key: str, data: bytes, media_type: str) -> None:
        self.client.put_object(  # type: ignore[attr-defined]
            Bucket=self.bucket,
            Key=key,
            Body=data,
            ContentType=media_type,
        )

    def read(self, key: str) -> bytes:
        response = self.client.get_object(Bucket=self.bucket, Key=key)  # type: ignore[attr-defined]
        body = response["Body"].read()
        if not isinstance(body, bytes):
            raise TypeError("R2 object body was not bytes")
        return body

    def delete(self, key: str) -> None:
        self.client.delete_object(Bucket=self.bucket, Key=key)  # type: ignore[attr-defined]

    def presigned_url(self, key: str, media_type: str, filename: str, inline: bool) -> str | None:
        disposition = "inline" if inline else "attachment"
        return self.client.generate_presigned_url(  # type: ignore[attr-defined]
            "get_object",
            Params={
                "Bucket": self.bucket,
                "Key": key,
                "ResponseContentType": media_type,
                "ResponseContentDisposition": f'{disposition}; filename="{filename}"',
            },
            ExpiresIn=PRESIGN_SECONDS,
        )


def stored_file_path(directory: str, key: str) -> Path:
    return Path(directory) / key


def r2_endpoint(account_id: str) -> str:
    return f"https://{account_id}.r2.cloudflarestorage.com"


def r2_client(settings: Settings) -> object:
    import boto3
    from botocore.config import Config

    return boto3.client(
        "s3",
        endpoint_url=r2_endpoint(settings.r2_account_id),
        aws_access_key_id=settings.r2_access_key_id,
        aws_secret_access_key=settings.r2_secret_access_key,
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )


def upload_signature(params: dict[str, str], api_secret: str) -> str:
    joined = "&".join(f"{key}={params[key]}" for key in sorted(params) if params[key])
    return hashlib.sha1((joined + api_secret).encode()).hexdigest()


def delivery_signature(to_sign: str, api_secret: str) -> str:
    digest = hashlib.sha1((to_sign + api_secret).encode()).digest()
    encoded = base64.urlsafe_b64encode(digest).decode().rstrip("=")
    return encoded[:8]


def _split_stored_name(key: str) -> tuple[str, str]:
    if not valid_stored_name(key):
        raise ValueError("Upload key is not a generated file name")
    public_id, extension = key.rsplit(".", 1)
    return public_id, extension


def _multipart(fields: dict[str, str], filename: str, data: bytes, media_type: str) -> tuple[bytes, str]:
    boundary = f"devfolio{uuid.uuid4().hex}"
    chunks: list[bytes] = []
    for name, value in fields.items():
        chunks.append(
            f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode()
        )
    chunks.append(
        (
            f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{filename}"\r\n'
            f"Content-Type: {media_type}\r\n\r\n"
        ).encode()
        + data
        + b"\r\n"
    )
    chunks.append(f"--{boundary}--\r\n".encode())
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


class CloudinaryStore:
    """Private Cloudinary files. The API secret never leaves this server."""

    def __init__(self, cloud_name: str, api_key: str, api_secret: str, opener: object | None = None) -> None:
        self.cloud_name = cloud_name
        self.api_key = api_key
        self.api_secret = api_secret
        self._opener = opener or urllib.request.urlopen

    def put(self, key: str, data: bytes, media_type: str) -> None:
        public_id, extension = _split_stored_name(key)
        timestamp = str(int(time.time()))
        signed = {"public_id": public_id, "timestamp": timestamp, "type": "authenticated"}
        fields = {
            **signed,
            "api_key": self.api_key,
            "signature": upload_signature(signed, self.api_secret),
        }
        body, content_type = _multipart(fields, key, data, media_type)
        self._request(
            "POST",
            f"https://api.cloudinary.com/v1_1/{self.cloud_name}/image/upload",
            body,
            {"Content-Type": content_type},
        )

    def read(self, key: str) -> bytes:
        _split_stored_name(key)
        return self._request("GET", self.delivery_url(key), None, {})

    def delete(self, key: str) -> None:
        public_id, _extension = _split_stored_name(key)
        timestamp = str(int(time.time()))
        signed = {"public_id": public_id, "timestamp": timestamp, "type": "authenticated"}
        fields = {
            **signed,
            "api_key": self.api_key,
            "signature": upload_signature(signed, self.api_secret),
        }
        body = urllib.parse.urlencode(fields).encode()
        self._request(
            "POST",
            f"https://api.cloudinary.com/v1_1/{self.cloud_name}/image/destroy",
            body,
            {"Content-Type": "application/x-www-form-urlencoded"},
        )

    def presigned_url(self, key: str, media_type: str, filename: str, inline: bool) -> str | None:
        del key, media_type, filename, inline
        return None

    def delivery_url(self, key: str) -> str:
        public_id, extension = _split_stored_name(key)
        to_sign = f"{public_id}.{extension}"
        signature = delivery_signature(to_sign, self.api_secret)
        return (
            f"https://res.cloudinary.com/{self.cloud_name}/image/authenticated/"
            f"s--{signature}--/{to_sign}"
        )

    def _request(self, method: str, url: str, body: bytes | None, headers: dict[str, str]) -> bytes:
        request = urllib.request.Request(url, data=body, headers=headers, method=method)
        try:
            response_cm = self._opener(request)  # type: ignore[operator]
        except urllib.error.HTTPError as error:
            detail = _cloudinary_error(error.read())
            raise RuntimeError(f"Cloudinary request failed: {error.code} {detail}") from None
        with response_cm as response:
            payload = response.read()
            status = getattr(response, "status", 200)
        if status >= 400:
            raise RuntimeError(f"Cloudinary request failed: {status} {_cloudinary_error(payload)}")
        return payload if isinstance(payload, bytes) else b""


def _cloudinary_error(payload: bytes) -> str:
    try:
        message = json.loads(payload.decode()).get("error", {}).get("message", "")
    except (UnicodeDecodeError, json.JSONDecodeError, AttributeError):
        message = ""
    return message or "request rejected"


def get_storage() -> ObjectStorage:
    settings = get_settings()
    selected = settings.selected_storage()
    if selected == "r2":
        return R2Store(r2_client(settings), settings.r2_bucket)
    if selected == "cloudinary":
        return CloudinaryStore(
            settings.cloudinary_cloud_name,
            settings.cloudinary_api_key,
            settings.cloudinary_api_secret,
        )
    if settings.environment == "production":
        raise RuntimeError("Refusing to start: production uploads require Cloudinary or R2")
    return LocalStore(settings.upload_dir)
