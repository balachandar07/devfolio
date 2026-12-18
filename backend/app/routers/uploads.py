import json
import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.responses import RedirectResponse, Response
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_session
from app.dependencies import get_current_user, get_optional_user
from app.models import Portfolio, Upload, User
from app.publishing import PublishError, require_publishable
from app.storage import get_storage
from app.uploads import read_upload, valid_stored_name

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
    stored_name = f"{uuid.uuid4()}.{extension}"
    store = get_storage()
    store.put(stored_name, data, media_type)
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
        store.delete(stored_name)
        raise
    return UploadCreated(url=f"/api/v1/uploads/{stored_name}", mediaType=media_type, byteSize=len(data))


@router.get("/{stored_name}")
def download_upload(
    stored_name: str,
    viewer: Annotated[User | None, Depends(get_optional_user)],
    session: Annotated[Session, Depends(get_session)],
) -> Response:
    if not valid_stored_name(stored_name):
        raise HTTPException(status_code=404, detail="Not found")
    row = session.scalar(select(Upload).where(Upload.stored_name == stored_name))
    if row is None or not _can_read(session, row, viewer):
        raise HTTPException(status_code=404, detail="Not found")

    inline = row.media_type.startswith("image/")
    store = get_storage()
    signed = store.presigned_url(stored_name, row.media_type, stored_name, inline)
    if signed is not None:
        return RedirectResponse(
            signed,
            status_code=307,
            headers={
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        )

    disposition = "inline" if inline else "attachment"
    return Response(
        content=store.read(stored_name),
        media_type=row.media_type,
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'",
            "Content-Disposition": f'{disposition}; filename="{stored_name}"',
        },
    )


def _can_read(session: Session, upload: Upload, viewer: User | None) -> bool:
    if viewer is not None and viewer.id == upload.user_id:
        return True
    portfolio = session.scalar(select(Portfolio).where(Portfolio.user_id == upload.user_id))
    if portfolio is None or not portfolio.published:
        return False
    try:
        document = require_publishable(session, portfolio)
    except PublishError:
        return False
    return upload.stored_name in json.dumps(document)
