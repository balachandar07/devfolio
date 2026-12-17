from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_session
from app.dependencies import get_current_user
from app.models import Upload, User
from app.uploads import read_upload, save_upload, stored_file

router = APIRouter(prefix="/api/v1/uploads", tags=["uploads"])


class UploadCreated(BaseModel):
    url: str
    mediaType: str
    byteSize: int


@router.post("", status_code=201, response_model=UploadCreated)
def create_upload(
    file: UploadFile,
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> UploadCreated:
    data, extension, media_type = read_upload(file)
    directory = get_settings().upload_dir
    stored_name, path = save_upload(directory, data, extension)
    session.add(
        Upload(
            user_id=user.id,
            stored_name=stored_name,
            media_type=media_type,
            byte_size=len(data),
        )
    )
    try:
        session.commit()
    except Exception:
        path.unlink(missing_ok=True)
        raise
    return UploadCreated(url=f"/api/v1/uploads/{stored_name}", mediaType=media_type, byteSize=len(data))


@router.get("/{stored_name}")
def download_upload(stored_name: str, session: Annotated[Session, Depends(get_session)]) -> FileResponse:
    row = session.scalar(select(Upload).where(Upload.stored_name == stored_name))
    if row is None:
        raise HTTPException(status_code=404, detail="Not found")
    path = stored_file(get_settings().upload_dir, stored_name)
    disposition = "inline" if row.media_type.startswith("image/") else "attachment"
    return FileResponse(
        path,
        media_type=row.media_type,
        filename=stored_name,
        content_disposition_type=disposition,
        headers={
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'",
        },
    )
