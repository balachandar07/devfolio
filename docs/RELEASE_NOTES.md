# Release notes

## Phase 1 — MERGED

- Commit: `bde11ac` on `origin/main`
- Branch: `feature/phase-1-final-polish`
- Static Next.js portfolio for Balachandar S, with DevFolio as the template brand
- Config-driven sections, Zod validation, light and dark themes, SEO metadata, resume download
- No breaking changes

## Phase 2 — MERGED

- Branch: `feature/phase-2-portfolio-sections`
- Merge commit: `837befd` on `origin/main`
- Implementation commit: `7a0107c`
- Adds tests for About, Skills, Projects, Experience, Education, Contact, footer, resume, and the seven navigation hashes
- Footer copyright year follows the current calendar year and keeps an earlier configured start year as a range
- Corrects `docs/architecture.md` so the backend is Phase 6, not Phase 2
- No schema change, no new dependency, and no change to the Balachandar profile facts

## Phase 3 — MERGED

- Branch: `feature/phase-3-configuration-engine`
- Merge commit: `ebeef6d` on `origin/main`
- Implementation commit: `e38d39f`
- Adds defaults for theme, section order, section visibility, empty collections, and extra social links
- Documents every field in `docs/CONFIGURATION.md`
- Adds `examples/portfolio.example.json`
- The Balachandar configuration still validates without a migration

## Phase 4 — MERGED

- Branch: `feature/phase-4-quality-polish`
- Merge commit: `e21a2d4` on `origin/main`
- Implementation commit: `4b30cb8`
- Skip link stays on screen when focused, and the open mobile menu blocks keyboard access to the page behind it
- Portrait and logo images declare their display size
- Structured data includes the portrait URL and extra social links, and the Twitter card includes the portrait description
- No new dependency and no change to the Balachandar profile facts

## Phase 5 — MERGED

- Branch: `feature/phase-5-open-source-release`
- Merge commit: `5062d9d` on `origin/main`
- Implementation commit: `93a1a7a`
- README for a first-time fork, with light and dark screenshots of the running sample
- `CONTRIBUTING.md`, `SECURITY.md`, issue templates, and a pull request template
- `NEXT_PUBLIC_SITE_URL` and GitHub template-repository steps are documented
- MIT license reviewed. The notice stays “Copyright (c) 2026 DevFolio contributors”
- No GitHub Release was created

## 0.1.0 — first public template

This is the static template on `main` through Phase 5. It is not a GitHub Release.

A fork can replace `src/config/portfolio.json` and the sample files under `public/`, set `NEXT_PUBLIC_SITE_URL`, and deploy to Vercel. The sample owner remains Balachandar S until that file is edited.

### Known limits

- LinkedIn profile URL, education dates, Aionion duties, availability, and public project URLs are still unknown
- Canonical URL remains `http://localhost:3000` until `NEXT_PUBLIC_SITE_URL` is set

## Phase 6 design — MERGED

- Branch: `feature/phase-6-design`
- Merge commit: `aee07cd` on `origin/main`
- Implementation commit: `76d102d`
- Technical design in `docs/PHASE_6_DESIGN.md`

## Phase 6 backend foundation — MERGED

- Branch: `feature/phase-6-backend-foundation`
- Merge commit: `7e7628b` on `origin/main`
- Implementation commit: `48e5cf6`
- Adds the FastAPI app, SQLAlchemy models, initial Alembic migration, optional local PostgreSQL compose file, and `GET /api/v1/health`
- The health check does not connect to the database
- The Next.js site still builds from `portfolio.json` when `NEXT_PUBLIC_API_URL` is unset

## Phase 6 authentication — MERGED

- Branch: `feature/phase-6-authentication`
- Merge commit: `755daa2` on `origin/main`
- Implementation commit: `d0c6550`
- Adds registration, login, Argon2id password hashes, and JWT access tokens
- Unknown emails and wrong passwords return the same error
- `GET /api/v1/portfolio` requires the caller's token and does not reveal another user's draft

## Phase 6 portfolio editing — MERGED

- Branch: `feature/phase-6-portfolio-crud`
- Merge commit: `34c76af` on `origin/main`
- Implementation commit: `7d4a4ee`
- Owner routes for profile, site, socials, skills, projects, experience, and education
- Validation follows the existing portfolio field rules
- Another user's item id returns 404

## Phase 6 uploads — MERGED

- Branch: `feature/phase-6-uploads`
- Merge commit: `c517d04` on `origin/main`
- Implementation commit: `d5dadd2`
- Owner upload for JPEG, PNG, and WebP images up to 2 MB, and PDF resumes up to 5 MB
- The file signature has to match the extension
- Executables, HTML, scripts, and SVG uploads are rejected
- Stored names are generated ids, and downloads send `X-Content-Type-Options: nosniff`

## Phase 6 builder dashboard — MERGED

- Branch: `feature/phase-6-builder-dashboard`
- Merge commit: `38e9102` on `origin/main`
- Implementation commit: `838513e`
- `/builder` signs in and edits profile, site, socials, skills, projects, experience, education, and uploads
- With `NEXT_PUBLIC_API_URL` unset, the builder does not call the API

## Phase 6 publishing — MERGED

- Branch: `feature/phase-6-publishing`
- Merge commit: `19dfdd7` on `origin/main`
- Implementation commit: `fc57bb6`
- Publish and unpublish a complete draft
- `GET /api/v1/public/{slug}` returns only a published document, without owner ids
- The public page uses that document when the API URL and slug are set
- A missing, unpublished, unreachable, or invalid document falls back to `portfolio.json`

## Production hosting — MERGED

- Branch: `feature/production-deployment-readiness`
- Merge commit: `66ded41` on `origin/main`
- Render start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT` from `backend/`
- Neon URLs use the psycopg driver, and a remote host requires SSL
- Production uploads go to a private R2 bucket and are served with short-lived presigned URLs
- Draft uploads stay private until the published portfolio includes them
- `GET /api/v1/ready` checks the database without returning the connection string
- The static `portfolio.json` site still builds when the API URL is unset
- No GitHub Release and no claim that a live provider deployment has been verified

## Card-free file storage — READY FOR REVIEW

- Branch: `feature/card-free-file-storage`
- Implementation commit: `9b8baeb`
- Not merged
- Production can store uploads in Cloudinary Free, which does not require a credit card
- Files are uploaded as authenticated assets. The API secret stays on the server
- Draft downloads still require the owner. Published downloads require the file to be in the published portfolio
- Cloudflare R2 remains available with `STORAGE_PROVIDER=r2`
- Local `UPLOAD_DIR` remains the development store
- No live Cloudinary account was created for this change
