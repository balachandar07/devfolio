import re

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Portfolio, User
from app.security import burn_password_check, hash_password, verify_password

EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
MIN_PASSWORD_LENGTH = 8


class AccountError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        self.status_code = status_code
        self.detail = detail


def normalize_email(email: str) -> str:
    return email.strip().lower()


def validate_credentials(email: str, password: str) -> str:
    normalized = normalize_email(email)
    if EMAIL_PATTERN.fullmatch(normalized) is None:
        raise AccountError(422, "Enter an email address")
    if len(password) < MIN_PASSWORD_LENGTH:
        raise AccountError(422, "Use at least 8 characters")
    return normalized


def public_slug_for(session: Session, email: str) -> str:
    local = email.split("@", 1)[0]
    base = re.sub(r"[^a-z0-9]+", "-", local).strip("-")
    base = re.sub(r"-{2,}", "-", base)[:48] or "user"
    candidate = base
    suffix = 2
    while session.scalar(select(User.id).where(User.public_slug == candidate)) is not None:
        extra = f"-{suffix}"
        candidate = f"{base[: 64 - len(extra)]}{extra}"
        suffix += 1
    return candidate


def register_user(session: Session, email: str, password: str) -> User:
    normalized = validate_credentials(email, password)
    if session.scalar(select(User.id).where(User.email == normalized)) is not None:
        raise AccountError(409, "An account with that email already exists")

    user = User(
        email=normalized,
        password_hash=hash_password(password),
        public_slug=public_slug_for(session, normalized),
    )
    session.add(user)
    try:
        session.flush()
        session.add(Portfolio(user_id=user.id, published=False))
        session.commit()
    except IntegrityError:
        session.rollback()
        raise AccountError(409, "An account with that email already exists") from None
    session.refresh(user)
    return user


def authenticate(session: Session, email: str, password: str) -> User:
    invalid = AccountError(401, "Invalid email or password")
    normalized = normalize_email(email)
    user = session.scalar(select(User).where(User.email == normalized))
    if user is None:
        burn_password_check(password)
        raise invalid
    if not verify_password(user.password_hash, password):
        raise invalid
    return user
