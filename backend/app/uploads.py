import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile

IMAGE_LIMIT = 2 * 1024 * 1024
RESUME_LIMIT = 5 * 1024 * 1024

_EXTENSIONS = {
    ".jpg": "jpg",
    ".jpeg": "jpg",
    ".png": "png",
    ".webp": "webp",
    ".pdf": "pdf",
}
_STORED_NAME = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|pdf)$"
)


def read_upload(file: UploadFile) -> tuple[bytes, str, str]:
    """Return file bytes, the stored extension, and the media type."""

    extension = _EXTENSIONS.get(Path(file.filename or "").suffix.lower())
    if extension is None:
        raise _rejected()
    data = file.file.read(RESUME_LIMIT + 1)
    if not isinstance(data, bytes) or not data:
        raise _rejected()
    detected = _signature(data)
    if detected != extension:
        raise _rejected()
    limit = IMAGE_LIMIT if detected != "pdf" else RESUME_LIMIT
    if len(data) > limit:
        noun = "Image" if detected != "pdf" else "Resume"
        size = "2 MB" if detected != "pdf" else "5 MB"
        raise HTTPException(status_code=422, detail=f"{noun} files must be {size} or smaller")
    media_type = "application/pdf" if detected == "pdf" else f"image/{'jpeg' if detected == 'jpg' else detected}"
    return data, detected, media_type


def valid_stored_name(stored_name: str) -> bool:
    return _STORED_NAME.fullmatch(stored_name) is not None


def save_upload(directory: str, data: bytes, extension: str) -> tuple[str, Path]:
    root = Path(directory)
    root.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4()}.{extension}"
    path = root / stored_name
    path.write_bytes(data)
    return stored_name, path


def stored_file(directory: str, stored_name: str) -> Path:
    if not valid_stored_name(stored_name):
        raise HTTPException(status_code=404, detail="Not found")
    root = Path(directory).resolve()
    path = (root / stored_name).resolve()
    if path.parent != root or not path.is_file():
        raise HTTPException(status_code=404, detail="Not found")
    return path


def _signature(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if len(data) >= 12 and data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return "webp"
    if data.startswith(b"%PDF-"):
        return "pdf"
    return None


def _rejected() -> HTTPException:
    return HTTPException(status_code=422, detail="Choose a JPEG, PNG, WebP, or PDF file")
