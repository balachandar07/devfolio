import uuid

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_engine, reset_database
from app.dependencies import portfolio_for_owner
from app.models import Base, Portfolio, User
from app.main import create_app


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{tmp_path / 'auth.db'}")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    monkeypatch.setenv("JWT_EXPIRE_MINUTES", "15")
    get_settings.cache_clear()
    reset_database()
    Base.metadata.create_all(get_engine())
    with TestClient(create_app()) as test_client:
        yield test_client
    reset_database()


def register(client: TestClient, email: str, password: str = "correct-horse"):
    return client.post("/api/v1/auth/register", json={"email": email, "password": password})


def test_register_stores_an_argon2_hash_and_an_unpublished_portfolio(client: TestClient) -> None:
    response = register(client, "Ada.Smith+dev@example.com")

    assert response.status_code == 201
    assert response.json() == {"email": "ada.smith+dev@example.com", "public_slug": "ada-smith-dev"}

    with Session(get_engine()) as session:
        user = session.scalar(select(User).where(User.email == "ada.smith+dev@example.com"))
        assert user is not None
        assert user.password_hash.startswith("$argon2id$")
        assert "correct-horse" not in user.password_hash
        assert len(user.password_hash) <= 255
        portfolio = session.scalar(select(Portfolio).where(Portfolio.user_id == user.id))
        assert portfolio is not None
        assert portfolio.published is False


def test_duplicate_email_is_rejected(client: TestClient) -> None:
    register(client, "ada@example.com")

    response = register(client, "Ada@example.com")

    assert response.status_code == 409
    assert response.json()["detail"] == "An account with that email already exists"


def test_duplicate_slug_gets_a_numeric_suffix(client: TestClient) -> None:
    register(client, "ada@example.com")

    response = register(client, "ada@other.example")

    assert response.status_code == 201
    assert response.json()["public_slug"] == "ada-2"


def test_login_returns_a_token_and_hides_which_field_was_wrong(client: TestClient) -> None:
    register(client, "ada@example.com")

    success = client.post("/api/v1/auth/login", json={"email": "ada@example.com", "password": "correct-horse"})
    wrong_password = client.post("/api/v1/auth/login", json={"email": "ada@example.com", "password": "wrong-password"})
    unknown_email = client.post("/api/v1/auth/login", json={"email": "missing@example.com", "password": "correct-horse"})

    assert success.status_code == 200
    body = success.json()
    assert body["token_type"] == "bearer"
    assert body["expires_in"] == 15 * 60
    assert jwt.decode(body["access_token"], "test-only-secret-must-be-32-bytes", algorithms=["HS256"])["sub"]
    assert wrong_password.status_code == unknown_email.status_code == 401
    assert wrong_password.json() == unknown_email.json() == {"detail": "Invalid email or password"}


def test_owner_can_read_only_their_draft(client: TestClient) -> None:
    register(client, "ada@example.com")
    register(client, "bea@example.com")
    ada = client.post("/api/v1/auth/login", json={"email": "ada@example.com", "password": "correct-horse"}).json()
    bea = client.post("/api/v1/auth/login", json={"email": "bea@example.com", "password": "correct-horse"}).json()

    missing = client.get("/api/v1/portfolio")
    bad = client.get("/api/v1/portfolio", headers={"Authorization": "Bearer not-a-token"})
    ada_draft = client.get("/api/v1/portfolio", headers={"Authorization": f"Bearer {ada['access_token']}"})
    bea_draft = client.get("/api/v1/portfolio", headers={"Authorization": f"Bearer {bea['access_token']}"})

    assert missing.status_code == 401
    assert bad.status_code == 401
    assert missing.json() == bad.json() == {"detail": "Not authenticated"}
    assert ada_draft.status_code == 200
    assert ada_draft.json()["published"] is False
    assert ada_draft.json()["profile"] is None
    assert ada_draft.json()["skills"] == []
    assert "password" not in ada_draft.text
    assert ada_draft.json()["id"] != bea_draft.json()["id"]

    with Session(get_engine()) as session:
        ada_user = session.scalar(select(User).where(User.email == "ada@example.com"))
        bea_user = session.scalar(select(User).where(User.email == "bea@example.com"))
        ada_portfolio = session.scalar(select(Portfolio).where(Portfolio.user_id == ada_user.id))
        bea_portfolio = session.scalar(select(Portfolio).where(Portfolio.user_id == bea_user.id))
        assert ada_user is not None and bea_user is not None
        assert ada_portfolio is not None and bea_portfolio is not None
        assert str(ada_portfolio.id) == ada_draft.json()["id"]
        with pytest.raises(Exception) as error:
            portfolio_for_owner(session, ada_user, bea_portfolio.id)
        assert error.value.status_code == 404
        with pytest.raises(Exception) as missing_portfolio:
            portfolio_for_owner(session, ada_user, uuid.uuid4())
        assert missing_portfolio.value.status_code == 404
