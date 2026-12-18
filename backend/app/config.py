from functools import lru_cache
from typing import Annotated
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

_PLACEHOLDER_SECRETS = {
    "replace-with-a-long-random-string",
    "test-only-secret-must-be-32-bytes",
}
_LOCAL_DATABASE_HOSTS = {"localhost", "127.0.0.1", "::1"}
_R2_FIELDS = ("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET")
_CLOUDINARY_FIELDS = ("CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET")
_STORAGE_PROVIDERS = {"", "local", "r2", "cloudinary"}


def normalize_database_url(value: str) -> str:
    """Use the psycopg driver and require SSL for remote PostgreSQL."""

    url = value.strip()
    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url.removeprefix("postgres://")
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url.removeprefix("postgresql://")
    if not url.startswith("postgresql"):
        return url

    parts = urlsplit(url)
    host = (parts.hostname or "").lower()
    if host in _LOCAL_DATABASE_HOSTS:
        return url
    query = dict(parse_qsl(parts.query, keep_blank_values=True))
    if "sslmode" in query:
        return url
    query["sslmode"] = "require"
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))


class Settings(BaseSettings):
    database_url: str
    jwt_secret: str
    jwt_expire_minutes: int = 60
    cors_origins: Annotated[list[str], NoDecode] = []
    upload_dir: str = "uploads"
    environment: str = "development"
    r2_account_id: str = ""
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""
    r2_bucket: str = ""
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""
    storage_provider: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def split_origins(cls, value: object) -> object:
        if value is None or value == "":
            return []
        if isinstance(value, str):
            return [item.strip().rstrip("/") for item in value.split(",") if item.strip()]
        return value

    @field_validator("database_url")
    @classmethod
    def use_driver_and_ssl(cls, value: str) -> str:
        return normalize_database_url(value)

    @field_validator("jwt_secret")
    @classmethod
    def reject_blank_secret(cls, value: str) -> str:
        if len(value.strip()) < 32:
            raise ValueError("Use a JWT_SECRET of at least 32 characters")
        return value

    @field_validator("environment")
    @classmethod
    def known_environment(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"development", "production"}:
            raise ValueError("ENVIRONMENT must be development or production")
        return normalized

    @field_validator("storage_provider")
    @classmethod
    def known_storage_provider(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in _STORAGE_PROVIDERS:
            raise ValueError("STORAGE_PROVIDER must be local, r2, or cloudinary")
        return normalized

    @property
    def uses_r2(self) -> bool:
        return all((self.r2_account_id, self.r2_access_key_id, self.r2_secret_access_key, self.r2_bucket))

    @property
    def uses_cloudinary(self) -> bool:
        return all((self.cloudinary_cloud_name, self.cloudinary_api_key, self.cloudinary_api_secret))

    def selected_storage(self) -> str:
        if self.storage_provider:
            return self.storage_provider
        if self.uses_r2:
            return "r2"
        if self.uses_cloudinary:
            return "cloudinary"
        return "local"

    def validate_runtime(self) -> None:
        problems: list[str] = []
        r2_values = (self.r2_account_id, self.r2_access_key_id, self.r2_secret_access_key, self.r2_bucket)
        cloudinary_values = (self.cloudinary_cloud_name, self.cloudinary_api_key, self.cloudinary_api_secret)
        if any(r2_values) and not all(r2_values):
            problems.append("Set all of " + ", ".join(_R2_FIELDS))
        if any(cloudinary_values) and not all(cloudinary_values):
            problems.append("Set all of " + ", ".join(_CLOUDINARY_FIELDS))
        if self.storage_provider == "r2" and not self.uses_r2:
            problems.append("Set " + ", ".join(_R2_FIELDS))
        if self.storage_provider == "cloudinary" and not self.uses_cloudinary:
            problems.append("Set " + ", ".join(_CLOUDINARY_FIELDS))
        if self.environment == "production":
            if self.jwt_secret.strip() in _PLACEHOLDER_SECRETS:
                problems.append("Replace JWT_SECRET before production")
            if self.database_url.startswith("sqlite"):
                problems.append("DATABASE_URL must be PostgreSQL in production")
            if not self.cors_origins:
                problems.append("Set CORS_ORIGINS to the frontend origin")
            if self.selected_storage() == "local":
                problems.append(
                    "Set " + ", ".join(_CLOUDINARY_FIELDS) + ", or " + ", ".join(_R2_FIELDS)
                )
        if problems:
            raise RuntimeError("Refusing to start: " + "; ".join(problems))


@lru_cache
def get_settings() -> Settings:
    return Settings()
