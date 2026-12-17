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


def get_storage() -> ObjectStorage:
    settings = get_settings()
    if settings.uses_r2:
        return R2Store(r2_client(settings), settings.r2_bucket)
    return LocalStore(settings.upload_dir)
