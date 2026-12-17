# Environment variables

Names below match the settings read by the code. Set them in the provider dashboard. Do not commit real values, and do not put backend secrets in a `NEXT_PUBLIC_` variable. Next.js inlines `NEXT_PUBLIC_` values into the browser bundle.

## Frontend

The Next.js app reads these. Leave the API variables unset to keep serving `src/config/portfolio.json`.

| Variable | Required | Used by |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical URL, Open Graph, sitemap, and robots. Example: `https://your-project.vercel.app` |
| `NEXT_PUBLIC_API_URL` | Only for a published API portfolio | Origin of the FastAPI service, with no path. Example: `https://devfolio-api.onrender.com` |
| `NEXT_PUBLIC_PORTFOLIO_SLUG` | Only with the API URL | Public slug created at registration. Lowercase letters, numbers, and single hyphens |

`getApiUrl()` keeps only the origin, so a path or username in the value is not sent to the browser as part of the request URL. Changing any `NEXT_PUBLIC_` value requires a new Vercel build or a restarted local dev server.

Copy `.env.example` to `.env.local` for local development. `.env.local` is not committed.

## Backend

`backend/app/config.py` reads these. Copy `backend/.env.example` to `backend/.env` on your machine. Render should receive the same names.

| Variable | Required | Used by |
| --- | --- | --- |
| `ENVIRONMENT` | Yes in production | `development` or `production`. Production refuses a placeholder JWT secret, SQLite, an empty CORS list, and uploads without R2 |
| `DATABASE_URL` | Yes | SQLAlchemy URL. `postgres://` and `postgresql://` are rewritten to `postgresql+psycopg://`. A remote host gets `sslmode=require` when that parameter is missing. `localhost`, `127.0.0.1`, and `::1` are left unchanged |
| `JWT_SECRET` | Yes | HMAC secret for access tokens. At least 32 characters. The example value is rejected when `ENVIRONMENT=production` |
| `JWT_EXPIRE_MINUTES` | No | Access-token lifetime. Default `60` |
| `CORS_ORIGINS` | Yes for the builder | Comma-separated frontend origins. Trailing slashes are removed. Example: `https://your-project.vercel.app` |
| `UPLOAD_DIR` | Local development | Directory for files when R2 is not configured. Default `uploads`. Ignored when R2 is configured |
| `R2_ACCOUNT_ID` | Production | Cloudflare account id. The S3 endpoint is `https://<account id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | Production | R2 API token access key id |
| `R2_SECRET_ACCESS_KEY` | Production | R2 API token secret. Stays on the API. It is not returned to the browser |
| `R2_BUCKET` | Production | Private bucket name |

Set all four `R2_` variables or none. A partial set refuses to start.

`alembic/env.py` uses the same `DATABASE_URL` and also requires `JWT_SECRET` because it loads the same settings object. `alembic upgrade head` applies the existing migration. It does not drop or reset data.

Render sets `PORT`. The start command passes it to uvicorn. The application does not read `PORT` itself.
