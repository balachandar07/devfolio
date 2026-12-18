# DevFolio roadmap

DevFolio is a reusable open-source portfolio template. Balachandar S is the configured sample owner. Personal content stays in `src/config/portfolio.json`.

`docs/architecture.md` describes the static site. Backend work is Phase 6.

Statuses: `NOT STARTED`, `IN PROGRESS`, `TESTING`, `READY FOR REVIEW`, `MERGED`, `BLOCKED`.

A phase is `MERGED` only after its commit is on `origin/main`.

## Status

| Phase | Branch | Status | Completion criteria |
| --- | --- | --- | --- |
| 1. Foundation and UI | `feature/phase-1-final-polish` | MERGED | Static Next.js portfolio on `main` at `bde11ac` |
| 2. Portfolio sections | `feature/phase-2-portfolio-sections` | MERGED | Every existing section is covered by tests; no personal content is hardcoded; light, dark, and responsive layouts still work |
| 3. Configuration engine | `feature/phase-3-configuration-engine` | MERGED | Another developer can retarget the site from configuration files without editing React components, and the current Balachandar file still validates |
| 4. Quality and polish | `feature/phase-4-quality-polish` | MERGED | Accessibility, SEO, performance, and automated checks pass without new product scope |
| 5. Open-source release | `feature/phase-5-open-source-release` | MERGED | A new user can fork, replace the sample profile, and deploy from the README |
| 6. Dynamic portfolio builder | `feature/phase-6-publishing` | MERGED | A signed-in user can publish a complete draft, and an unpublished document falls back to the static JSON portfolio |
| Production hosting | `feature/production-deployment-readiness` | MERGED | Free-tier Neon, Render, and Vercel settings are on `main` at `66ded41`. File storage can use Cloudinary or optional R2 |
| Card-free file storage | `feature/card-free-file-storage` | READY FOR REVIEW | Production uploads can use Cloudinary without a payment card. Implementation `9b8baeb`. Not merged |

## Phase 1 — Foundation and UI

**Status:** MERGED  
**Commit:** `bde11ac` on `origin/main` and `origin/feature/phase-1-final-polish`  
**Delivered:**

- Next.js App Router, TypeScript strict, Tailwind CSS
- Light and dark themes, system preference, persisted choice
- Sticky navbar, mobile menu, theme toggle
- Hero, About, Skills, Projects, Experience, Education, Contact, footer
- `src/config/portfolio.json`, TypeScript types, Zod validation
- SEO metadata, Open Graph, Twitter card, JSON-LD, sitemap, robots
- GitHub and email links; LinkedIn placeholder hidden
- Resume download
- Vitest component and schema tests
- `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` passing at merge time

## Phase 2 — Complete portfolio sections

**Status:** MERGED
**Branch:** `feature/phase-2-portfolio-sections`
**Commit:** `837befd` on `origin/main`
**Goal:** Close gaps in the sections that already exist. Do not rebuild them.

**Deliverables:**

- Section and navigation tests for About, Skills, Projects, Experience, Education, Contact, footer, and resume
- Fixes only where those tests, or a responsive pass, show a real defect
- `docs/architecture.md` updated so Phase 2 is no longer described as the backend
- `docs/RELEASE_NOTES.md` started with Phase 1 recorded as merged

**Out of scope:** schema redesign, a second example profile, Playwright, the public README rewrite, and any backend.

## Phase 3 — Configuration engine

**Status:** MERGED
**Branch:** `feature/phase-3-configuration-engine`
**Commit:** `ebeef6d` on `origin/main`
**Goal:** Make the JSON contract the only place a new portfolio is authored.

**Deliverables:**

- Backward-compatible schema and types
- Documented defaults and field-level validation errors
- Dynamic section visibility and ordering, already present, covered by tests and docs
- Social links, projects, experience, education, skills, and theme preferences driven by configuration
- An example configuration a new user can copy
- Configuration documentation

The Balachandar file must keep validating without a migration.

## Phase 4 — Quality and polish

**Status:** MERGED
**Branch:** `feature/phase-4-quality-polish`
**Commit:** `e21a2d4` on `origin/main`
**Goal:** Harden the existing site. Do not add a new product surface.

**Deliverables:**

- Mobile, tablet, and desktop pass
- Keyboard and screen-reader pass on existing controls
- Semantic HTML review
- SEO, Open Graph, Twitter, JSON-LD, sitemap, and robots review
- Image and performance pass using the current Next.js setup
- Unit and component tests extended where the review finds a gap
- End-to-end coverage only if the existing Vitest setup cannot protect a user flow

No new dependency unless an existing tool cannot do the job.

## Phase 5 — Open-source release

**Status:** MERGED
**Branch:** `feature/phase-5-open-source-release`
**Commit:** `5062d9d` on `origin/main`
**Goal:** A beginner can fork DevFolio, replace the sample owner, and deploy it.

**Deliverables:**

- README with overview, features, screenshots, stack, install, local development, configuration, theming, asset replacement, and Vercel deployment
- Environment variable documentation
- GitHub template-repository instructions
- Example configuration
- `CONTRIBUTING.md`, `SECURITY.md`, issue templates
- License already present (`LICENSE`, MIT) reviewed for accuracy
- Release notes for the first public release

No private company URLs, credentials, or infrastructure details.

## Phase 6 — Dynamic portfolio builder

**Design status:** MERGED
**Design branch:** `feature/phase-6-design`
**Design commit:** `aee07cd` on `origin/main`
**Foundation status:** MERGED
**Foundation branch:** `feature/phase-6-backend-foundation`
**Foundation commit:** `7e7628b` on `origin/main`
**Authentication status:** MERGED
**Authentication branch:** `feature/phase-6-authentication`
**Authentication commit:** `755daa2` on `origin/main`
**Editing status:** MERGED
**Editing branch:** `feature/phase-6-portfolio-crud`
**Editing commit:** `34c76af` on `origin/main`
**Uploads status:** MERGED
**Uploads branch:** `feature/phase-6-uploads`
**Uploads commit:** `c517d04` on `origin/main`
**Dashboard status:** MERGED
**Dashboard branch:** `feature/phase-6-builder-dashboard`
**Dashboard commit:** `38e9102` on `origin/main`
**Publishing status:** MERGED
**Publishing branch:** `feature/phase-6-publishing`
**Publishing commit:** `19dfdd7` on `origin/main`
The design is `docs/PHASE_6_DESIGN.md`.

## Production hosting

**Status:** MERGED
**Branch:** `feature/production-deployment-readiness`
**Commit:** `66ded41` on `origin/main`

Prepared for Vercel Hobby, a Render free web service, and Neon free PostgreSQL. Provider hostnames are the public names. The static JSON portfolio remains the fallback. Setup is `docs/DEPLOYMENT.md`.

## Card-free file storage

**Status:** READY FOR REVIEW
**Branch:** `feature/card-free-file-storage`
**Implementation:** `9b8baeb`
**Not merged.**

Cloudinary Free stores images and PDF resumes without a payment card. Draft files stay private. Cloudflare R2 remains an optional provider.

**Target shape:**

- Frontend remains Next.js, TypeScript, and Tailwind. Existing sections stay reusable.
- Backend is a separate Python service: FastAPI, PostgreSQL, SQLAlchemy, Pydantic, and JWT.
- The static JSON portfolio keeps working when the API is absent.

**Proposed branches, in order:**

1. `feature/phase-6-design` — technical design only
2. `feature/phase-6-backend-foundation` — app skeleton, database, migrations, health check
3. `feature/phase-6-authentication` — registration, login, JWT, authorization
4. `feature/phase-6-portfolio-crud` — profile, skills, projects, experience, education
5. `feature/phase-6-uploads` — image and resume uploads
6. `feature/phase-6-builder-dashboard` — authenticated editing UI
7. `feature/phase-6-publishing` — preview, publish, unpublish, public URL

Custom domains stay a later iteration.

## Branch rules

- One phase, one feature branch, one pull request into `main`.
- Do not push directly to `main`.
- Do not merge a pull request while GitHub is waiting for approval.
- Do not combine later-phase work into an earlier branch.
