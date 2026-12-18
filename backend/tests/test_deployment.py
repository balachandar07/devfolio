import pytest

from app.config import get_settings, normalize_database_url
from app.main import create_app
from app.storage import PRESIGN_SECONDS, CloudinaryStore, R2Store, delivery_signature, r2_client, r2_endpoint


def test_remote_postgres_uses_psycopg_and_requires_ssl() -> None:
    url = normalize_database_url("postgres://user:secret@ep-test.neon.tech/neondb")

    assert url.startswith("postgresql+psycopg://user:secret@ep-test.neon.tech/neondb")
    assert "sslmode=require" in url


def test_local_postgres_and_existing_ssl_mode_stay_unchanged() -> None:
    local = normalize_database_url("postgresql+psycopg://devfolio:devfolio@127.0.0.1:5432/devfolio")
    verified = normalize_database_url("postgresql://user:secret@ep-test.neon.tech/neondb?sslmode=verify-full")

    assert "sslmode" not in local
    assert verified.startswith("postgresql+psycopg://")
    assert verified.endswith("sslmode=verify-full")


def test_production_refuses_placeholder_settings(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:secret@ep-test.neon.tech/neondb")
    monkeypatch.setenv("JWT_SECRET", "replace-with-a-long-random-string")
    monkeypatch.setenv("CORS_ORIGINS", "")
    get_settings.cache_clear()

    try:
        with pytest.raises(RuntimeError, match="JWT_SECRET"):
            create_app()
    finally:
        get_settings.cache_clear()


def test_r2_put_stays_private_and_presigns_a_short_download() -> None:
    class FakeClient:
        def __init__(self) -> None:
            self.puts: list[dict[str, object]] = []
            self.signed: list[tuple[str, dict[str, object], int]] = []

        def put_object(self, **kwargs: object) -> None:
            self.puts.append(kwargs)

        def generate_presigned_url(self, operation: str, Params: dict[str, object], ExpiresIn: int) -> str:
            self.signed.append((operation, Params, ExpiresIn))
            return "https://private.example/signed"

    client = FakeClient()
    store = R2Store(client, "devfolio-private")
    key = "11111111-1111-4111-8111-111111111111.png"
    store.put(key, b"png", "image/png")
    signed = store.presigned_url(key, "image/png", key, True)

    assert "ACL" not in client.puts[0]
    assert "public-read" not in str(client.puts[0])
    assert client.puts[0]["Bucket"] == "devfolio-private"
    assert client.puts[0]["Key"] == key
    assert client.signed[0][0] == "get_object"
    assert client.signed[0][2] == PRESIGN_SECONDS
    assert signed == "https://private.example/signed"


def test_r2_client_targets_the_account_endpoint(monkeypatch: pytest.MonkeyPatch) -> None:
    captured: dict[str, object] = {}

    def fake_client(name: str, **kwargs: object) -> object:
        captured["name"] = name
        captured["kwargs"] = kwargs
        return object()

    import sys
    import types

    module = types.ModuleType("boto3")
    module.client = fake_client  # type: ignore[attr-defined]
    monkeypatch.setitem(sys.modules, "boto3", module)

    class Settings:
        r2_account_id = "account123"
        r2_access_key_id = "access-key"
        r2_secret_access_key = "secret-key"
        r2_bucket = "devfolio-private"

    r2_client(Settings())  # type: ignore[arg-type]

    kwargs = captured["kwargs"]
    assert captured["name"] == "s3"
    assert isinstance(kwargs, dict)
    assert kwargs["endpoint_url"] == r2_endpoint("account123")
    assert kwargs["region_name"] == "auto"
    assert kwargs["aws_secret_access_key"] == "secret-key"


def test_cloudinary_delivery_signature_matches_the_documented_example() -> None:
    signature = delivery_signature("c_fill,w_300,h_250/e_grayscale/sample-authenticated.png", "abcd")

    assert signature == "iDy_JeBq"


def test_cloudinary_upload_is_private_and_the_secret_stays_on_the_server() -> None:
    secret = "super-secret-value"
    seen: list[object] = []

    class Response:
        def __init__(self, body: bytes) -> None:
            self.status = 200
            self._body = body

        def read(self) -> bytes:
            return self._body

        def __enter__(self) -> "Response":
            return self

        def __exit__(self, *_args: object) -> bool:
            return False

    def opener(request: object) -> Response:
        seen.append(request)
        url = getattr(request, "full_url")
        body = getattr(request, "data") or b""
        assert secret.encode() not in body
        assert secret not in url
        if url.endswith("/image/upload"):
            assert b"authenticated" in body
            return Response(b'{"type":"authenticated"}')
        assert "/image/authenticated/s--" in url
        return Response(b"png-bytes")

    store = CloudinaryStore("demo", "123456", secret, opener)
    key = "11111111-1111-4111-8111-111111111111.png"
    store.put(key, b"png", "image/png")

    pdf = "11111111-1111-4111-8111-111111111111.pdf"
    assert store.delivery_url(pdf).endswith(".pdf")
    assert "/image/authenticated/" in store.delivery_url(pdf)
    assert store.presigned_url(key, "image/png", key, True) is None
    assert store.read(key) == b"png-bytes"
    assert len(seen) == 2


def test_production_accepts_cloudinary_without_r2(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:secret@ep-test.neon.tech/neondb")
    monkeypatch.setenv("JWT_SECRET", "production-secret-must-be-32-characters")
    monkeypatch.setenv("CORS_ORIGINS", "https://app.vercel.app")
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "demo")
    monkeypatch.setenv("CLOUDINARY_API_KEY", "123456")
    monkeypatch.setenv("CLOUDINARY_API_SECRET", "not-a-real-cloudinary-secret")
    get_settings.cache_clear()

    try:
        create_app()
        assert get_settings().selected_storage() == "cloudinary"
    finally:
        get_settings.cache_clear()
