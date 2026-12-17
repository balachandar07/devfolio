from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.accounts import AccountError, authenticate, register_user
from app.database import get_session
from app.security import create_access_token

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


class Credentials(BaseModel):
    email: str
    password: str


class Registration(BaseModel):
    email: str
    public_slug: str


class AccessToken(BaseModel):
    access_token: str
    token_type: str
    expires_in: int


@router.post("/register", status_code=201, response_model=Registration)
def register(body: Credentials, session: Annotated[Session, Depends(get_session)]) -> Registration:
    try:
        user = register_user(session, body.email, body.password)
    except AccountError as error:
        raise HTTPException(status_code=error.status_code, detail=error.detail) from None
    return Registration(email=user.email, public_slug=user.public_slug)


@router.post("/login", response_model=AccessToken)
def login(body: Credentials, session: Annotated[Session, Depends(get_session)]) -> AccessToken:
    try:
        user = authenticate(session, body.email, body.password)
    except AccountError as error:
        raise HTTPException(status_code=error.status_code, detail=error.detail) from None
    token, expires_in = create_access_token(user.id)
    return AccessToken(access_token=token, token_type="bearer", expires_in=expires_in)
