import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.database import get_engine, reset_database
from app.main import create_app
from app.models import Base

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 16
JPEG = b"\xff\xd8\xff" + b"\x00" * 16
WEBP = b"RIFF" + b"\x00\x00\x00\x00" + b"WEBP" + b"\x00" * 8
PDF = b"%PDF-1.7\n" + b"\x00" * 16


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{tmp_path / 'uploads.db'}")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    monkeypatch.setenv("JWT_EXPIRE_MINUTES", "15")
    monkeypatch.setenv("UPLOAD_DIR", str(tmp_path / "files"))
    get_settings.cache_clear()
    reset_database()
    Base.metadata.create_all(get_engine())
    with TestClient(create_app()) as test_client:
        yield test_client
    reset_database()


def auth_header(client: TestClient) -> dict[str, str]:
    client.post("/api/v1/auth/register", json={"email": "ada@example.com", "password": "correct-horse"})
    token = client.post(
        "/api/v1/auth/login",
        json={"email": "ada@example.com", "password": "correct-horse"},
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_owner_can_upload_an_image_or_resume(client: TestClient) -> None:
    headers = auth_header(client)
    image = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("portrait.png", PNG, "text/html")},
    )
    resume = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("bala_resume.pdf", PDF, "application/pdf")},
    )

    assert image.status_code == 201
    assert resume.status_code == 201
    image_body = image.json()
    assert image_body["mediaType"] == "image/png"
    assert image_body["byteSize"] == len(PNG)
    assert image_body["url"].startswith("/api/v1/uploads/")
    assert image_body["url"].endswith(".png")
    assert "portrait" not in image_body["url"]
    assert "bala_resume" not in resume.json()["url"]

    download = client.get(image_body["url"], headers=headers)
    hidden = client.get(image_body["url"])

    assert hidden.status_code == 404
    assert b"\x89PNG" not in hidden.content
    assert download.status_code == 200
    assert download.content == PNG
    assert download.headers["content-type"].startswith("image/png")
    assert download.headers["cache-control"] == "private, no-store"
    assert download.headers["x-content-type-options"] == "nosniff"
    assert "default-src 'none'" in download.headers["content-security-policy"]


def test_rejects_executables_svg_html_and_oversized_files(client: TestClient, tmp_path) -> None:
    headers = auth_header(client)
    rejected = [
        ("photo.jpg", b"MZ" + b"\x00" * 32, "application/octet-stream"),
        ("notes.pdf", b"#!/bin/sh\necho hi\n", "application/pdf"),
        ("page.jpg", b"<!DOCTYPE html><script>alert(1)</script>", "image/jpeg"),
        ("icon.svg", b"<svg xmlns='http://www.w3.org/2000/svg'></svg>", "image/svg+xml"),
        ("photo.png", JPEG, "image/jpeg"),
    ]

    for name, payload, media_type in rejected:
        response = client.post(
            "/api/v1/uploads",
            headers=headers,
            files={"file": (name, payload, media_type)},
        )
        assert response.status_code == 422
        assert "Choose a JPEG, PNG, WebP, or PDF file" in response.text

    oversized = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("big.jpg", b"\xff\xd8\xff" + b"\x00" * (2 * 1024 * 1024), "image/jpeg")},
    )
    missing = client.post("/api/v1/uploads", files={"file": ("portrait.png", PNG, "image/png")})

    assert oversized.status_code == 422
    assert "2 MB" in oversized.text
    assert missing.status_code == 401
    assert list((tmp_path / "files").glob("*")) == []


def test_webp_is_accepted_and_unknown_names_are_not_served(client: TestClient) -> None:
    headers = auth_header(client)
    created = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("cover.webp", WEBP, "image/webp")},
    )

    assert created.status_code == 201
    assert created.json()["mediaType"] == "image/webp"
    assert client.get("/api/v1/uploads/not-a-real-file.png").status_code == 404
    assert client.get("/api/v1/uploads/../pyproject.toml").status_code == 404


def test_draft_upload_is_private_until_the_published_portfolio_uses_it(client: TestClient) -> None:
    headers = auth_header(client)
    created = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("portrait.png", PNG, "image/png")},
    )
    url = created.json()["url"]
    client.post("/api/v1/auth/register", json={"email": "bea@example.com", "password": "correct-horse"})
    bea = client.post(
        "/api/v1/auth/login",
        json={"email": "bea@example.com", "password": "correct-horse"},
    ).json()["access_token"]

    assert client.get(url, headers={"Authorization": f"Bearer {bea}"}).status_code == 404

    order = ["home", "about", "skills", "projects", "experience", "education", "contact"]
    profile = {
        "name": "Example Dev",
        "designation": "Engineer",
        "introduction": "Builds software.",
        "about": ["One paragraph."],
        "location": "India",
        "availableForOpportunities": False,
        "availabilityLabel": "Open",
        "unavailableLabel": "Not listed",
        "image": url,
        "imageAlt": "Portrait",
        "resumeUrl": "/resume/example.pdf",
        "resumeLabel": "Resume",
        "projectsLabel": "Projects",
    }
    sections = {
        section_id: {"id": section_id, "label": section_id.title(), "enabled": True}
        | ({"eyebrow": "Eyebrow", "title": "Title", "description": "Description"} if section_id != "home" else {})
        for section_id in order
    }
    assert client.put("/api/v1/portfolio/profile", headers=headers, json=profile).status_code == 200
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
                "sectionOrder": order,
                "sections": sections,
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
    assert client.post("/api/v1/portfolio/publish", headers=headers).status_code == 200
    published = client.get(url)
    assert published.status_code == 200
    assert published.content == PNG
    assert published.headers["cache-control"] == "private, no-store"

    assert client.post("/api/v1/portfolio/unpublish", headers=headers).status_code == 200
    assert client.get(url).status_code == 404
    assert client.get(url, headers=headers).content == PNG


def test_r2_download_redirects_to_a_presigned_url(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    class FakeStore:
        def put(self, key: str, data: bytes, media_type: str) -> None:
            self.key = key
            self.media_type = media_type
            assert data == PNG

        def delete(self, key: str) -> None:
            del key

        def read(self, key: str) -> bytes:
            raise AssertionError(key)

        def presigned_url(self, key: str, media_type: str, filename: str, inline: bool) -> str:
            assert inline is True
            assert media_type == "image/png"
            assert filename == key
            return f"https://private.example.r2.cloudflarestorage.com/{key}?X-Amz-Signature=test"

    monkeypatch.setattr("app.routers.uploads.get_storage", lambda: FakeStore())
    headers = auth_header(client)
    created = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("portrait.png", PNG, "image/png")},
    )
    response = client.get(created.json()["url"], headers=headers, follow_redirects=False)

    assert response.status_code == 307
    assert response.headers["location"].startswith("https://private.example.r2.cloudflarestorage.com/")
    assert "aws_secret" not in response.headers["location"]
    assert response.headers["cache-control"] == "private, no-store"
    assert response.headers["x-content-type-options"] == "nosniff"


def test_streamed_download_is_not_stored(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    class StreamingStore:
        def put(self, key: str, data: bytes, media_type: str) -> None:
            self.payload = data
            self.media_type = media_type
            self.key = key

        def delete(self, key: str) -> None:
            del key

        def read(self, key: str) -> bytes:
            assert key == self.key
            return self.payload

        def presigned_url(self, key: str, media_type: str, filename: str, inline: bool) -> None:
            del key, media_type, filename, inline
            return None

    store = StreamingStore()
    monkeypatch.setattr("app.routers.uploads.get_storage", lambda: store)
    headers = auth_header(client)
    created = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("portrait.png", PNG, "image/png")},
    )
    response = client.get(created.json()["url"], headers=headers)

    assert response.status_code == 200
    assert response.content == PNG
    assert response.headers["cache-control"] == "private, no-store"
