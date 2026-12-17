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

    @property
    def uses_r2(self) -> bool:
        return all((self.r2_account_id, self.r2_access_key_id, self.r2_secret_access_key, self.r2_bucket))

    def validate_runtime(self) -> None:
        problems: list[str] = []
        r2_values = (self.r2_account_id, self.r2_access_key_id, self.r2_secret_access_key, self.r2_bucket)
        if any(r2_values) and not all(r2_values):
            problems.append("Set all of " + ", ".join(_R2_FIELDS))
        if self.environment == "production":
            if self.jwt_secret.strip() in _PLACEHOLDER_SECRETS:
                problems.append("Replace JWT_SECRET before production")
            if self.database_url.startswith("sqlite"):
                problems.append("DATABASE_URL must be PostgreSQL in production")
            if not self.cors_origins:
                problems.append("Set CORS_ORIGINS to the frontend origin")
            if not any(r2_values):
                problems.append("Set " + ", ".join(_R2_FIELDS))
        if problems:
            raise RuntimeError("Refusing to start: " + "; ".join(problems))


@lru_cache
def get_settings() -> Settings:
    return Settings()
