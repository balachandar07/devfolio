# Free-tier deployment

This is the hosting layout the repository is prepared for. It is not a record of a live deployment. Confirm each provider yourself before treating the site as public.

| Piece | Provider | What it runs |
| --- | --- | --- |
| Portfolio site | Vercel Hobby | Next.js app in this repository |
| API | Render Free web service | `uvicorn app.main:app` from `backend/` |
| Database | Neon Free PostgreSQL | The database named in `DATABASE_URL` |
| Files | Cloudinary Free | Private images and resumes. Cloudflare R2 stays optional |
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

## 2. Cloudinary file storage

Cloudinary's free plan does not ask for a credit card. The billing documentation, updated 15 December 2026, says "No credit card required to sign up." The free-plan guide says registration needs an email, Google, or GitHub account and no financial details.

1. Create a free Cloudinary account and open the product environment.
2. Copy the cloud name, API key, and API secret into Render as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. In Cloudinary, open Settings → Security and turn on **Allow delivery of PDF and ZIP files**. Free accounts block PDF delivery until that option is on. It does not require a paid plan.
4. Leave the files authenticated. The API uploads with `type=authenticated`, so a Cloudinary URL without a signature does not serve the file.

The API keeps the Cloudinary secret on the server. A browser receives the file from `GET /api/v1/uploads/{stored_name}` only when the caller owns the draft or the published portfolio includes that file. The API downloads the signed Cloudinary URL itself. That signature does not expire, so it is not sent to the browser.

Local development keeps using `UPLOAD_DIR` when neither Cloudinary nor R2 is configured.

### Optional Cloudflare R2

R2 remains available by setting `STORAGE_PROVIDER=r2` and the four `R2_` variables. Creating an R2 bucket asks for a payment card, so it is not the default. A configured R2 bucket stays private, and published downloads still use a 120-second presigned URL. If `STORAGE_PROVIDER` is unset and both Cloudinary and R2 are configured, the API uses R2.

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
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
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

Do not add `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_API_SECRET`, or any `R2_` variable to Vercel.

Open `/builder`, register, edit, upload, and publish. Then reload the public page. Unpublishing returns visitors to `portfolio.json` while the API URL and slug remain set.

## Free-tier limits

- A Render free web service sleeps after a period without requests. The next request wakes it and can take about a minute. Its disk is ephemeral and is wiped on deploy, so production files belong in Cloudinary.
- Neon free compute can suspend. The readiness check reports that without printing the connection string. The next successful connection uses a new pooled connection.
- Cloudinary Free includes 25 credits on a rolling 30-day window. One credit is 1 GB of storage, or 1 GB of image bandwidth, or 1,000 transformations. Storage is the current total, not a monthly sum. Original portfolio files are delivered without a transformation. Exceeding the allowance produces warnings and can later disable the account. It does not charge a card that was never added.
- PDF resumes stay blocked on a free Cloudinary account until **Allow delivery of PDF and ZIP files** is enabled.
- Optional R2 downloads of published files expire after 120 seconds. Cloudinary files are not given that short browser URL. The DevFolio API checks access and then fetches the file.
- Vercel Hobby builds the Next.js app. Sitemap and robots stay on `portfolio.json` even when the page shows a published document, because those metadata routes cannot block on the API.
- These hostnames are the public names. A custom domain is later work.
- Provider quotas change. Read the current free plan on Neon, Render, Cloudinary, and Vercel before relying on a storage or hour number.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| Render exits during start | `ENVIRONMENT=production` with the example JWT secret, SQLite, an empty `CORS_ORIGINS`, or neither Cloudinary nor R2 configured. The log says `Refusing to start` |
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
