# Phase 6 technical design

This document is the design for the dynamic portfolio builder. It does not add a service, a database, or a dashboard. Implementation stays blocked until this design is approved.

The static site on `main` keeps working with `src/config/portfolio.json` when no API is configured.

## Goals

- Let a signed-in user edit one portfolio and publish it.
- Keep the existing React sections. They render the same document shape they render today.
- Keep the JSON site as the fallback when the API is absent, unpublished, or unreachable.
- Put secrets only in environment variables. Commit `.env.example` files, never real values.

Custom domains are out of scope.

## Two deployables

| Deployable | Role |
| --- | --- |
| Next.js app in this repository | Public portfolio and, later, the authenticated builder |
| New Python service in `backend/` | FastAPI, PostgreSQL, SQLAlchemy, Alembic, Pydantic, and JWT |

The frontend does not import the backend. The backend does not serve the Next.js app. They share the portfolio document shape, not a process.

`NEXT_PUBLIC_API_URL` is optional. When it is unset, the frontend does not call the API. `getPortfolio()` continues to parse `src/config/portfolio.json`.

When it is set, the public page requests the published document. A missing user, an unpublished portfolio, a network error, or a document that fails the existing Zod schema falls back to `portfolio.json`. The sample profile is not deleted.

## Document contract

The public API returns one JSON object that `parsePortfolio` already accepts. Field names match `src/types/portfolio.ts`.

| Area | Shape already in the frontend |
| --- | --- |
| `site` | brand, title, description, url, locale, keywords, copyrightYear, logo, optional sampleNotice |
| `profile` | name, designation, introduction, about, location, availability flags and labels, image, imageAlt, resumeUrl, resumeLabel, projectsLabel |
| `socials` | github, linkedin, email, optional additional `{label, href}` links |
| `theme` | `defaultMode` of light, dark, or system; `preset` of indigo |
| `sectionOrder` | each of home, about, skills, projects, experience, education, contact exactly once |
| `sections` | home has id, label, enabled; the other sections also have eyebrow, title, description |
| `skills` | name, icon (`code`, `layout`, `server`, `compass`), items |
| `projects` | name, summary, technologies, image, imageAlt, optional liveUrl and repositoryUrl |
| `experience` | role, organization, location, start, end, summary, highlights |
| `education` | credential, organization, location, start, end, summary |

Pydantic request and response models use these names. Validation matches the current Zod rules: trimmed non-empty strings, `http` or `https` URLs, root-relative asset paths without `..`, email, locale such as `en` or `en-US`, a four-digit copyright year, and at least one keyword, skill item, and technology where the schema requires them. Empty `liveUrl` stays invalid. Omitted optional URLs stay omitted.

The API does not invent LinkedIn slugs, education dates, job duties, availability, or project URLs. Unknown sample facts stay as they are in `portfolio.json`.

LinkedIn display rules stay in the frontend. The API stores the URL the user saved. The page still hides `example.com` and a LinkedIn URL with no `/in/<profile>` slug.

## Identity and access

One user has one portfolio in this version.

| Method | Path | Who |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public. Email and password. Email must be unique. |
| `POST` | `/api/v1/auth/login` | Public. Returns a signed JWT access token. |
| `GET` | `/api/v1/health` | Public. Returns `{"status":"ok"}`. No database secret in the body. |
| `GET` | `/api/v1/portfolio` | Owner. Draft document. |
| `PUT` | `/api/v1/portfolio/profile` | Owner. Profile fields. |
| `PUT` | `/api/v1/portfolio/site` | Owner. Site, theme, section order, and section headings. |
| `PUT` | `/api/v1/portfolio/socials` | Owner. |
| `GET` `POST` | `/api/v1/portfolio/skills` | Owner. |
| `PUT` `DELETE` | `/api/v1/portfolio/skills/{id}` | Owner. |
| `GET` `POST` | `/api/v1/portfolio/projects` | Owner. |
| `PUT` `DELETE` | `/api/v1/portfolio/projects/{id}` | Owner. |
| `GET` `POST` | `/api/v1/portfolio/experience` | Owner. |
| `PUT` `DELETE` | `/api/v1/portfolio/experience/{id}` | Owner. |
| `GET` `POST` | `/api/v1/portfolio/education` | Owner. |
| `PUT` `DELETE` | `/api/v1/portfolio/education/{id}` | Owner. |
| `POST` | `/api/v1/uploads` | Owner. Image or resume. |
| `GET` | `/api/v1/public/{username}` | Public. Published document only. |
| `POST` | `/api/v1/portfolio/publish` | Owner. |
| `POST` | `/api/v1/portfolio/unpublish` | Owner. |

`username` is the account email's local part only if it is unique and URL-safe. Otherwise the API assigns a unique public slug at registration. The design does not use a person's real name as the slug unless they set one.

Every write requires `Authorization: Bearer <token>`. The token's user must own the portfolio. Another user's id in the URL or body returns 404, so drafts are not distinguishable from missing records. Public routes never return a draft.

Passwords are hashed with Argon2id. The database stores the hash, never the password. The JWT is signed with `JWT_SECRET`, expires after `JWT_EXPIRE_MINUTES`, and carries the user id. Login failure uses the same response for an unknown email and a wrong password.

## Data

PostgreSQL. SQLAlchemy models. Alembic owns the schema.

| Table | Holds |
| --- | --- |
| `users` | id, email, password hash, public slug, created time |
| `portfolios` | owner, published flag, published time, site, profile, socials, theme, section order, section headings |
| `skill_groups` | portfolio, position, name, icon, items |
| `projects` | portfolio, position, the project fields |
| `experience_items` | portfolio, position, the experience fields, highlights |
| `education_items` | portfolio, position, the education fields |
| `uploads` | owner, stored name, media type, byte size, created time |

Primary keys are UUIDs. Child rows use `position` for display order. Deleting a portfolio deletes its child rows.

Singleton objects on `portfolios` can be JSON columns because each portfolio has one site, profile, socials, theme, and section block. Skills, projects, experience, and education are tables because the API edits them one at a time.

The public serializer assembles those rows into the document above. A published read runs the same validation as a write. An invalid stored document is not returned; the frontend falls back to `portfolio.json`.

Local development may import `src/config/portfolio.json` into the owner's draft. That import is unpublished until the owner publishes it. It is not a production seed, and it does not add facts that are not in the file.

## Uploads

`POST /api/v1/uploads` accepts one file from the owner.

| Kind | Allowed types | Max size |
| --- | --- | --- |
| Image | JPEG, PNG, WebP | 2 MB |
| Resume | PDF | 5 MB |

The service checks the extension and the file signature. An executable, HTML file, script, or other type is rejected even if the name ends in `.jpg` or `.pdf`. SVG uploads are rejected in this version. Existing SVG project art can stay in `public/` or be replaced with PNG, JPEG, or WebP.

Files are stored under `UPLOAD_DIR`, outside the Next.js `public/` directory. The stored name is a generated id, not the original filename. The response URL is an `http(s)` URL or a root-relative path the portfolio document can already store. The download response sets `X-Content-Type-Options: nosniff` and does not execute the file.

## Builder and publishing

The builder is a later Next.js route for a signed-in user. It calls the owner endpoints and does not replace the public page component tree. The public page still chooses API JSON or `portfolio.json`, then renders the current sections.

Preview uses the owner `GET /api/v1/portfolio` response and requires the token. Publish copies the current draft to the public route. Unpublish removes it from the public route. After unpublish, visitors see the JSON fallback again.

The public URL remains the site origin already configured with `NEXT_PUBLIC_SITE_URL` or `site.url`. No custom-domain mapping is included.

## Environment

Backend `.env.example` lists names only:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Signing key |
| `JWT_EXPIRE_MINUTES` | Access token lifetime |
| `CORS_ORIGINS` | Allowed frontend origins |
| `UPLOAD_DIR` | Directory for stored files |

Frontend `.env.example` gains one optional line, `NEXT_PUBLIC_API_URL`, documented as unset for the static site. No example file contains a real password, token, or private host.

## Tests, when implementation starts

Pytest covers health, registration, login, the identical error for a bad login, owner isolation on every write, CRUD for profile, skills, projects, experience, and education, publish and unpublish, and upload rejection for an executable and an oversized file.

A frontend test covers the fallback: with no API URL, the page still parses `portfolio.json`. With a published document, the page renders that document through the existing sections. With a failed public request, it renders `portfolio.json`.

`npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` still pass for the static app on every backend branch.

## Implementation order

Each branch gets its own pull request into `main`. None of them start until this design is approved.

1. `feature/phase-6-design` — this document
2. `feature/phase-6-backend-foundation` — FastAPI app, database, Alembic, health check, optional local Docker Compose
3. `feature/phase-6-authentication` — register, login, JWT, owner checks
4. `feature/phase-6-portfolio-crud` — profile, site, socials, skills, projects, experience, education
5. `feature/phase-6-uploads` — image and resume uploads
6. `feature/phase-6-builder-dashboard` — authenticated editing UI
7. `feature/phase-6-publishing` — preview, publish, unpublish, public read, JSON fallback

## Approval stops here

Merging this design does not authorize the backend branches by itself. The next branch starts only after this pull request is approved and on `origin/main`.
