# DevFolio API

This service is optional. The Next.js portfolio builds and runs from `src/config/portfolio.json` when `NEXT_PUBLIC_API_URL` is unset.

The design lives in [`docs/PHASE_6_DESIGN.md`](../docs/PHASE_6_DESIGN.md). This directory currently provides the app shell, SQLAlchemy models, the initial Alembic migration, and `GET /api/v1/health`. Registration, editing, uploads, and publishing are later branches.

## Requirements

- Python 3.11 or newer
- PostgreSQL only when you want to apply the migration to a real database

## Local setup

From `backend/`:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
```

Edit `.env` before using it anywhere except this machine. `JWT_SECRET` in the example is a placeholder.

Optional PostgreSQL:

```bash
docker compose up -d
alembic upgrade head
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Health check: [http://127.0.0.1:8000/api/v1/health](http://127.0.0.1:8000/api/v1/health)

## Tests

```bash
pytest
```

The tests use SQLite. They do not need Docker or the example password.

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLAlchemy database URL |
| `JWT_SECRET` | Signing key reserved for the authentication branch |
| `JWT_EXPIRE_MINUTES` | Access-token lifetime reserved for that branch |
| `CORS_ORIGINS` | Comma-separated frontend origins |
| `UPLOAD_DIR` | File directory reserved for the uploads branch |
