import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.database import get_engine, reset_database
from app.main import create_app
from app.models import Base

ORDER = ["home", "about", "skills", "projects", "experience", "education", "contact"]


def auth_header(client: TestClient, email: str) -> dict[str, str]:
    client.post("/api/v1/auth/register", json={"email": email, "password": "correct-horse"})
    token = client.post("/api/v1/auth/login", json={"email": email, "password": "correct-horse"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def profile_body() -> dict[str, object]:
    return {
        "name": "Example Dev",
        "designation": "Engineer",
        "introduction": "Builds software.",
        "about": ["One paragraph."],
        "location": "India",
        "availableForOpportunities": False,
        "availabilityLabel": "Open",
        "unavailableLabel": "Not listed",
        "image": "/images/portrait.jpg",
        "imageAlt": "Portrait",
        "resumeUrl": "/resume/example.pdf",
        "resumeLabel": "Resume",
        "projectsLabel": "Projects",
    }


def section(section_id: str) -> dict[str, object]:
    body: dict[str, object] = {"id": section_id, "label": section_id.title(), "enabled": True}
    if section_id != "home":
        body.update(eyebrow="Eyebrow", title="Title", description="Description")
    return body


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{tmp_path / 'publish.db'}")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    monkeypatch.setenv("JWT_EXPIRE_MINUTES", "15")
    get_settings.cache_clear()
    reset_database()
    Base.metadata.create_all(get_engine())
    with TestClient(create_app()) as test_client:
        yield test_client
    reset_database()


def save_complete_portfolio(client: TestClient, headers: dict[str, str]) -> None:
    assert client.put("/api/v1/portfolio/profile", headers=headers, json=profile_body()).status_code == 200
    assert (
        client.put(
            "/api/v1/portfolio/site",
            headers=headers,
            json={
                "site": {
                    "brand": "DevFolio",
                    "title": "Example Dev | Engineer",
                    "description": "A portfolio.",
                    "keywords": ["python"],
                    "copyrightYear": "2026",
                    "logo": "/icons/logo.svg",
                },
                "sectionOrder": ORDER,
                "sections": {section_id: section(section_id) for section_id in ORDER},
            },
        ).status_code
        == 200
    )
    assert (
        client.put(
            "/api/v1/portfolio/socials",
            headers=headers,
            json={
                "github": "https://github.com/example",
                "linkedin": "https://example.com/linkedin",
                "email": "ada@example.com",
            },
        ).status_code
        == 200
    )


def test_publish_and_unpublish_control_the_public_document(client: TestClient) -> None:
    headers = auth_header(client, "ada@example.com")
    incomplete = client.post("/api/v1/portfolio/publish", headers=headers)
    hidden = client.get("/api/v1/public/ada")

    assert incomplete.status_code == 422
    assert "Save the profile, site, and social links" in incomplete.text
    assert hidden.status_code == 404
    assert "Example Dev" not in hidden.text

    save_complete_portfolio(client, headers)
    denied = client.post("/api/v1/portfolio/publish")
    published = client.post("/api/v1/portfolio/publish", headers=headers)
    public = client.get("/api/v1/public/ada")
    missing = client.get("/api/v1/public/bea")

    assert denied.status_code == 401
    assert published.status_code == 200
    assert published.json()["published"] is True
    assert published.json()["publicSlug"] == "ada"
    assert public.status_code == 200
    assert public.json()["profile"]["name"] == "Example Dev"
    assert "sampleNotice" not in public.json()["site"]
    assert "id" not in public.json()
    assert "published" not in public.json()
    assert missing.status_code == 404

    unpublished = client.post("/api/v1/portfolio/unpublish", headers=headers)
    after = client.get("/api/v1/public/ada")

    assert unpublished.status_code == 200
    assert unpublished.json()["published"] is False
    assert after.status_code == 404
