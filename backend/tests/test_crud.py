import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.database import get_engine, reset_database
from app.main import create_app
from app.models import Base

ORDER = ["home", "about", "skills", "projects", "experience", "education", "contact"]


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{tmp_path / 'crud.db'}")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    monkeypatch.setenv("JWT_EXPIRE_MINUTES", "15")
    get_settings.cache_clear()
    reset_database()
    Base.metadata.create_all(get_engine())
    with TestClient(create_app()) as test_client:
        yield test_client
    reset_database()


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


def test_owner_can_save_profile_site_and_socials(client: TestClient) -> None:
    headers = auth_header(client, "ada@example.com")
    denied = client.put("/api/v1/portfolio/profile", json=profile_body())
    saved = client.put("/api/v1/portfolio/profile", headers=headers, json=profile_body())
    blank = client.put("/api/v1/portfolio/profile", headers=headers, json={**profile_body(), "name": " "})

    assert denied.status_code == 401
    assert saved.status_code == 200
    assert saved.json()["profile"]["name"] == "Example Dev"
    assert saved.json()["published"] is False
    assert blank.status_code == 422
    assert "Enter a value" in blank.text

    site = client.put(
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
            "sectionOrder": list(reversed(ORDER)),
            "sections": {section_id: section(section_id) for section_id in ORDER},
        },
    )
    repeated = client.put(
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
            "sectionOrder": ["home", "home", "skills", "projects", "experience", "education", "contact"],
            "sections": {section_id: section(section_id) for section_id in ORDER},
        },
    )

    assert site.status_code == 200
    assert "sampleNotice" not in site.json()["site"]
    assert site.json()["sectionOrder"][0] == "contact"
    assert site.json()["theme"] == {"defaultMode": "system", "preset": "indigo"}
    assert repeated.status_code == 422
    assert "List each section exactly once" in repeated.text

    socials = client.put(
        "/api/v1/portfolio/socials",
        headers=headers,
        json={
            "github": "https://github.com/example",
            "linkedin": "https://example.com/linkedin",
            "email": "ada@example.com",
            "additional": [{"label": "Website", "href": "https://example.org"}],
        },
    )
    assert socials.status_code == 200
    assert socials.json()["socials"]["additional"] == [{"label": "Website", "href": "https://example.org"}]


def test_collections_stay_with_their_owner(client: TestClient) -> None:
    ada = auth_header(client, "ada@example.com")
    bea = auth_header(client, "bea@example.com")

    created = client.post(
        "/api/v1/portfolio/skills",
        headers=ada,
        json={"name": "Programming", "icon": "code", "items": ["Python"]},
    )
    empty_url = client.post(
        "/api/v1/portfolio/projects",
        headers=ada,
        json={
            "name": "Widget",
            "summary": "A widget.",
            "technologies": ["Python"],
            "image": "/images/widget.svg",
            "imageAlt": "Widget",
            "liveUrl": "",
        },
    )
    project = client.post(
        "/api/v1/portfolio/projects",
        headers=ada,
        json={
            "name": "Widget",
            "summary": "A widget.",
            "technologies": ["Python"],
            "image": "/images/widget.svg",
            "imageAlt": "Widget",
        },
    )
    experience = client.post(
        "/api/v1/portfolio/experience",
        headers=ada,
        json={
            "role": "Engineer",
            "organization": "Example Co",
            "location": "India",
            "start": "2024",
            "end": "Present",
            "summary": "Built software.",
        },
    )
    education = client.post(
        "/api/v1/portfolio/education",
        headers=ada,
        json={
            "credential": "Degree",
            "organization": "Example University",
            "location": "India",
            "start": "Not listed",
            "end": "Not listed",
            "summary": "Studied computing.",
        },
    )

    assert created.status_code == 201
    assert empty_url.status_code == 422
    assert project.status_code == 201
    assert "liveUrl" not in project.json()
    assert experience.status_code == 201
    assert experience.json()["highlights"] == []
    assert education.status_code == 201

    skill_id = created.json()["id"]
    stolen = client.delete(f"/api/v1/portfolio/skills/{skill_id}", headers=bea)
    removed = client.delete(f"/api/v1/portfolio/skills/{skill_id}", headers=ada)
    remaining = client.get("/api/v1/portfolio/skills", headers=ada)

    assert stolen.status_code == 404
    assert removed.status_code == 204
    assert remaining.json() == []
    draft = client.get("/api/v1/portfolio", headers=ada).json()
    assert draft["projects"][0]["name"] == "Widget"
    assert draft["experience"][0]["organization"] == "Example Co"
    assert draft["education"][0]["credential"] == "Degree"
    assert draft["skills"] == []
