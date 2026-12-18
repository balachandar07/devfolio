# DevFolio API

This service is optional. The Next.js portfolio builds and runs from `src/config/portfolio.json` when `NEXT_PUBLIC_API_URL` is unset.

The design lives in [`docs/PHASE_6_DESIGN.md`](../docs/PHASE_6_DESIGN.md). This directory provides registration, login, owner editing, image and resume uploads, and publishing. Local development stores uploads under `UPLOAD_DIR`. Production (`ENVIRONMENT=production`) uses PostgreSQL and private Cloudinary storage. Cloudflare R2 remains optional.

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

Edit `.env` before using it anywhere except this machine. `JWT_SECRET` must be at least 32 characters, and the example value is a placeholder.

Optional PostgreSQL:

```bash
docker compose up -d
alembic upgrade head
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Health check: [http://127.0.0.1:8000/api/v1/health](http://127.0.0.1:8000/api/v1/health)

`POST /api/v1/auth/register` takes an email and a password of at least 8 characters. It stores an Argon2id hash and creates one unpublished portfolio. `POST /api/v1/auth/login` returns a bearer token. Unknown emails and wrong passwords use the same error. `GET /api/v1/portfolio` requires that token and returns only the caller's draft.

The same token can update profile, site, socials, skills, projects, experience, and education. Another user's item id returns 404.

`POST /api/v1/uploads` accepts one JPEG, PNG, or WebP image up to 2 MB, or one PDF resume up to 5 MB. The file signature has to match the extension. Executables, HTML, scripts, and SVG uploads are rejected. The stored name is a generated id. `GET /api/v1/uploads/{stored_name}` sends `X-Content-Type-Options: nosniff`. The owner can read a draft file. Another caller can read it only after that file is part of the owner's published portfolio. Cloudinary files are uploaded as authenticated assets and downloaded by the API. The API secret is not sent to the browser. With R2 configured, that response redirects to a 120-second presigned URL instead. The bucket is not public.

`POST /api/v1/portfolio/publish` makes a complete draft public at `GET /api/v1/public/{slug}`. An incomplete draft is rejected. `POST /api/v1/portfolio/unpublish` hides it again. A missing or unpublished slug returns 404.

`GET /api/v1/health` does not open the database. `GET /api/v1/ready` runs `SELECT 1` and returns 503 when the database is unavailable, without the connection string.

Production start, from this directory:

```bash
alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

`alembic upgrade head` applies pending migrations and does not delete existing rows. Hosting steps are in [`docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md).

## Tests

```bash
pytest
```

The tests use SQLite. They do not need Docker or the example password.

## Environment

| Variable | Purpose |
| --- | --- |
| `ENVIRONMENT` | `development` or `production` |
| `DATABASE_URL` | SQLAlchemy database URL. Remote PostgreSQL gets `sslmode=require` when it is missing |
| `JWT_SECRET` | Signing key for access tokens. Replace the example value before production |
| `JWT_EXPIRE_MINUTES` | Access-token lifetime in minutes |
| `CORS_ORIGINS` | Comma-separated frontend origins |
| `UPLOAD_DIR` | Local directory for images and resumes when no remote store is set |
| `STORAGE_PROVIDER` | `cloudinary`, `r2`, or `local`. Unset uses R2 when it is complete, otherwise Cloudinary |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary product environment. Required in production unless R2 is selected |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. Never send this to the frontend |
| `R2_ACCOUNT_ID` | Optional Cloudflare account id |
| `R2_ACCESS_KEY_ID` | Optional R2 token access key id |
| `R2_SECRET_ACCESS_KEY` | Optional R2 token secret. Never send this to the frontend |
| `R2_BUCKET` | Optional private bucket name |
