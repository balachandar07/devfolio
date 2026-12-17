# DevFolio roadmap

DevFolio is a reusable open-source portfolio template. Balachandar S is the configured sample owner. Personal content stays in `src/config/portfolio.json`.

`docs/architecture.md` describes the static site. Backend work is Phase 6.

Statuses: `NOT STARTED`, `IN PROGRESS`, `TESTING`, `READY FOR REVIEW`, `MERGED`, `BLOCKED`.

A phase is `MERGED` only after its commit is on `origin/main`.

## Status

| Phase | Branch | Status | Completion criteria |
| --- | --- | --- | --- |
| 1. Foundation and UI | `feature/phase-1-final-polish` | MERGED | Static Next.js portfolio on `main` at `bde11ac` |
| 2. Portfolio sections | `feature/phase-2-portfolio-sections` | READY FOR REVIEW | Every existing section is covered by tests; no personal content is hardcoded; light, dark, and responsive layouts still work |
| 3. Configuration engine | `feature/phase-3-configuration-engine` | NOT STARTED | Another developer can retarget the site from configuration files without editing React components, and the current Balachandar file still validates |
| 4. Quality and polish | `feature/phase-4-quality-polish` | NOT STARTED | Accessibility, SEO, performance, and automated checks pass without new product scope |
| 5. Open-source release | `feature/phase-5-open-source-release` | NOT STARTED | A new user can fork, replace the sample profile, and deploy from the README |
| 6. Dynamic portfolio builder | `feature/phase-6-*` | NOT STARTED | Design is approved after Phase 5. Implementation is split into reviewable branches. The static JSON site keeps working |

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

**Status:** READY FOR REVIEW  
**Branch:** `feature/phase-2-portfolio-sections`  
**Commit:** `7a0107c`  
**Goal:** Close gaps in the sections that already exist. Do not rebuild them.  
**Not merged.** The status stays `READY FOR REVIEW` until the commit is on `origin/main`.

**Deliverables:**

- Section and navigation tests for About, Skills, Projects, Experience, Education, Contact, footer, and resume
- Fixes only where those tests, or a responsive pass, show a real defect
- `docs/architecture.md` updated so Phase 2 is no longer described as the backend
- `docs/RELEASE_NOTES.md` started with Phase 1 recorded as merged

**Out of scope:** schema redesign, a second example profile, Playwright, the public README rewrite, and any backend.

## Phase 3 — Configuration engine

**Status:** NOT STARTED  
**Branch:** `feature/phase-3-configuration-engine`  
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

**Status:** NOT STARTED  
**Branch:** `feature/phase-4-quality-polish`  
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

**Status:** NOT STARTED  
**Branch:** `feature/phase-5-open-source-release`  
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

**Status:** NOT STARTED  
**Starts only after Phase 5 is merged and the design is approved.**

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
