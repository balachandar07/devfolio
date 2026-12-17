from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_session
from app.models import Portfolio, User
from app.publishing import PublishError, require_publishable

router = APIRouter(prefix="/api/v1/public", tags=["public"])


@router.get("/{username}")
def read_published(username: str, session: Annotated[Session, Depends(get_session)]) -> dict[str, object]:
    user = session.scalar(select(User).where(User.public_slug == username))
    portfolio = session.scalar(select(Portfolio).where(Portfolio.user_id == user.id)) if user is not None else None
    if portfolio is None or not portfolio.published:
        raise HTTPException(status_code=404, detail="Not found")
    try:
        return require_publishable(session, portfolio)
    except PublishError:
        raise HTTPException(status_code=404, detail="Not found") from None
