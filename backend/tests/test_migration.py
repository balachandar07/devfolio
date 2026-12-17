from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect

from app.config import get_settings

EXPECTED_TABLES = {
    "users",
    "portfolios",
    "skill_groups",
    "projects",
    "experience_items",
    "education_items",
    "uploads",
}


def test_initial_migration_creates_the_portfolio_tables(tmp_path, monkeypatch) -> None:
    database = tmp_path / "devfolio.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{database}")
    monkeypatch.setenv("JWT_SECRET", "test-only-secret-must-be-32-bytes")
    get_settings.cache_clear()

    config = Config("alembic.ini")
    command.upgrade(config, "head")

    names = set(inspect(create_engine(f"sqlite+pysqlite:///{database}")).get_table_names())

    assert EXPECTED_TABLES <= names
