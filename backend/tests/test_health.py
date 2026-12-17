from fastapi.testclient import TestClient

from app.config import get_settings
from app.database import get_engine, get_session, reset_database
from app.main import create_app
from app.models import Base


def test_health_returns_ok_without_a_database(monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg://devfolio:devfolio@127.0.0.1:1/devfolio")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    get_settings.cache_clear()

    response = TestClient(create_app()).get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert "devfolio" not in response.text


def test_ready_uses_the_database(tmp_path, monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{tmp_path / 'ready.db'}")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    get_settings.cache_clear()
    reset_database()
    Base.metadata.create_all(get_engine())

    response = TestClient(create_app()).get("/api/v1/ready")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    reset_database()


def test_ready_hides_database_errors(monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", "sqlite+pysqlite:///:memory:")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    get_settings.cache_clear()
    reset_database()
    app = create_app()

    def broken():
        class BrokenSession:
            def execute(self, *_args, **_kwargs):
                raise RuntimeError("postgresql://user:secret-db-password@ep.neon.tech/neondb")

            def close(self) -> None:
                return None

        yield BrokenSession()

    app.dependency_overrides[get_session] = broken
    response = TestClient(app).get("/api/v1/ready")

    assert response.status_code == 503
    assert response.json()["detail"] == "Database unavailable"
    assert "secret-db-password" not in response.text


def test_publish_routes_are_present() -> None:
    paths = set(create_app().openapi()["paths"])

    assert paths == {
        "/api/v1/health",
        "/api/v1/ready",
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
