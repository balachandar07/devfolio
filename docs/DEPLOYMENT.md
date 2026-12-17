# Free-tier deployment

This is the hosting layout the repository is prepared for. It is not a record of a live deployment. Confirm each provider yourself before treating the site as public.

| Piece | Provider | What it runs |
| --- | --- | --- |
| Portfolio site | Vercel Hobby | Next.js app in this repository |
| API | Render Free web service | `uvicorn app.main:app` from `backend/` |
| Database | Neon Free PostgreSQL | The database named in `DATABASE_URL` |
| Files | Cloudflare R2 | Private bucket for images and resumes |
| Names | Provider hostnames | No custom domain |

The static site still builds from `src/config/portfolio.json` when `NEXT_PUBLIC_API_URL` is unset. A missing, unpublished, unreachable, or invalid published document falls back to that file.

Variable names and the process command are listed in [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md). Enter secrets in each provider's dashboard. Do not paste them into chat or commit them.

## 1. Neon PostgreSQL

1. Create a Neon project on the free plan and a database.
2. Copy the connection string Neon shows. Either `postgres://` or `postgresql://` is accepted.
3. Keep the string for the Render `DATABASE_URL` setting. Do not run `alembic downgrade`, and do not drop the database.
4. The API adds `sslmode=require` for a remote host when the string does not already have `sslmode`. Local `127.0.0.1` is unchanged.

The app checks the database at `GET /api/v1/ready` with `SELECT 1`. A failure returns `503` and `{"detail":"Database unavailable"}` without the connection string. `GET /api/v1/health` does not open the database, so Render can use it while Neon is waking up.

SQLAlchemy uses `pool_pre_ping` and recycles PostgreSQL connections after 300 seconds. That covers a connection Neon closed while the API process was still running.

## 2. Cloudflare R2

1. Create an R2 bucket. Leave the bucket private. Do not enable the public `r2.dev` URL.
2. Create an API token that can read and write objects in that bucket only.
3. Keep the access key id, the secret, the account id, and the bucket name for Render.
4. The API stores each file as `<uuid>.<ext>`. It does not use the original filename and it does not set a public ACL.
5. A published file that appears in the published portfolio is served with a 120-second presigned download. The browser follows that redirect. Draft files are returned only with the owner's bearer token.

Local development keeps using `UPLOAD_DIR` when the four `R2_` variables are unset.

## 3. Render API

`render.yaml` at the repository root describes the service:

- Root directory: `backend`
- Build command: `pip install .`
- Start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/api/v1/health`
- Plan: `free`
- Runtime: Python

The application object is `app` in `backend/app/main.py`.

In the Render dashboard, set:

- `ENVIRONMENT=production`
- `DATABASE_URL` from Neon
- `JWT_SECRET` to a new value of at least 32 characters. `replace-with-a-long-random-string` is rejected in production
- `CORS_ORIGINS` to the Vercel origin, for example `https://your-project.vercel.app`, with no path
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET`
- `JWT_EXPIRE_MINUTES` only if you want a lifetime other than 60

Use Python 3.11 or newer. `alembic upgrade head` runs on each start and applies only unapplied migrations.

After the service is up:

```bash
curl https://your-service.onrender.com/api/v1/health
curl https://your-service.onrender.com/api/v1/ready
```

Health should return `{"status":"ok"}`. Ready should return the same once Neon accepts the connection.

## 4. Vercel frontend

1. Import this repository. The framework is Next.js. The root directory is the repository root, not `backend/`.
2. Set `NEXT_PUBLIC_SITE_URL` to the Vercel hostname, including `https://`.
3. Set `NEXT_PUBLIC_API_URL` to the Render origin when the public page should read one published portfolio.
4. Set `NEXT_PUBLIC_PORTFOLIO_SLUG` to the slug from registration. The builder shows it after sign-in.
5. Deploy. Changing those variables requires a new deployment because Next.js inlines them at build time.

Do not add `DATABASE_URL`, `JWT_SECRET`, or any `R2_` variable to Vercel.

Open `/builder`, register, edit, upload, and publish. Then reload the public page. Unpublishing returns visitors to `portfolio.json` while the API URL and slug remain set.

## Free-tier limits

- A Render free web service sleeps after a period without requests. The next request wakes it and can take about a minute. Its disk is ephemeral and is wiped on deploy, so production files belong in R2.
- Neon free compute can suspend. The readiness check reports that without printing the connection string. The next successful connection uses a new pooled connection.
- The R2 bucket stays private. Downloads of published files expire after 120 seconds and are signed again on the next request.
- Vercel Hobby builds the Next.js app. Sitemap and robots stay on `portfolio.json` even when the page shows a published document, because those metadata routes cannot block on the API.
- These hostnames are the public names. A custom domain is later work.
- Provider quotas change. Read the current free plan on Neon, Render, Cloudflare, and Vercel before relying on a storage or hour number.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| Render exits during start | `ENVIRONMENT=production` with the example JWT secret, SQLite, an empty `CORS_ORIGINS`, or a missing R2 variable. The log says `Refusing to start` |
| `/api/v1/health` is ok and `/api/v1/ready` is 503 | `DATABASE_URL`, Neon status, and that the host is reachable with SSL |
| The builder request is blocked in the browser | `CORS_ORIGINS` must be the exact Vercel origin. Restart Render after changing it |
| The public page shows the sample JSON portfolio | The API is asleep, the slug is unpublished, the slug or API URL is missing, or the published document failed validation. The page falls back on purpose |
| An uploaded image is 404 | The portfolio is unpublished, or that file URL is not in the published profile, logo, or project image |
| A changed API URL still calls the old host | Redeploy Vercel. `NEXT_PUBLIC_` values are fixed at build time |

## Local checks before a deploy

From `backend/`:

```bash
pytest
```

From the repository root:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

The production build stays static when `NEXT_PUBLIC_API_URL` is unset.
