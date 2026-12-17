from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import create_app


def test_health_returns_ok_without_a_database(monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://devfolio:devfolio@127.0.0.1:1/devfolio")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    get_settings.cache_clear()

    response = TestClient(create_app()).get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert "devfolio" not in response.text


def test_publish_routes_are_present() -> None:
    paths = set(create_app().openapi()["paths"])

    assert paths == {
        "/api/v1/health",
        "/api/v1/auth/register",
        "/api/v1/auth/login",
        "/api/v1/portfolio",
        "/api/v1/portfolio/profile",
        "/api/v1/portfolio/site",
        "/api/v1/portfolio/socials",
        "/api/v1/portfolio/skills",
        "/api/v1/portfolio/skills/{item_id}",
        "/api/v1/portfolio/projects",
        "/api/v1/portfolio/projects/{item_id}",
        "/api/v1/portfolio/experience",
        "/api/v1/portfolio/experience/{item_id}",
        "/api/v1/portfolio/education",
        "/api/v1/portfolio/education/{item_id}",
        "/api/v1/uploads",
        "/api/v1/uploads/{stored_name}",
        "/api/v1/portfolio/publish",
        "/api/v1/portfolio/unpublish",
        "/api/v1/public/{username}",
    }
