import uuid
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_session
from app.models import Portfolio, User
from app.security import read_user_id

_bearer = HTTPBearer(auto_error=False)


def get_optional_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    session: Annotated[Session, Depends(get_session)],
) -> User | None:
    if credentials is None or credentials.scheme.lower() != "bearer":
        return None
    user_id = read_user_id(credentials.credentials)
    if user_id is None:
        return None
    return session.get(User, user_id)


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    session: Annotated[Session, Depends(get_session)],
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise _unauthorized()
    user_id = read_user_id(credentials.credentials)
    if user_id is None:
        raise _unauthorized()
    user = session.get(User, user_id)
    if user is None:
        raise _unauthorized()
    return user


def portfolio_for_owner(session: Session, user: User, portfolio_id: uuid.UUID) -> Portfolio:
    portfolio = session.get(Portfolio, portfolio_id)
    if portfolio is None or portfolio.user_id != user.id:
        raise HTTPException(status_code=404, detail="Not found")
    return portfolio


def child_for_owner(session: Session, model: type, user: User, item_id: uuid.UUID):
    item = session.get(model, item_id)
    portfolio = session.get(Portfolio, getattr(item, "portfolio_id", None)) if item is not None else None
    if item is None or portfolio is None or portfolio.user_id != user.id:
        raise HTTPException(status_code=404, detail="Not found")
    return item


def get_owned_portfolio(
    user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
) -> Portfolio:
    portfolio = session.scalar(select(Portfolio).where(Portfolio.user_id == user.id))
    if portfolio is None:
        raise HTTPException(status_code=404, detail="Not found")
    return portfolio


def _unauthorized() -> HTTPException:
    return HTTPException(status_code=401, detail="Not authenticated", headers={"WWW-Authenticate": "Bearer"})
