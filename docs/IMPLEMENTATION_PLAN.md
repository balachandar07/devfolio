# DevFolio implementation plan

This plan follows the repository as it exists on `main` at `bde11ac`.

Phase 6 design is `MERGED` on `origin/main` at `aee07cd`. Backend foundation is `READY FOR REVIEW` on `feature/phase-6-backend-foundation` and is not merged. Authentication, editing, uploads, publishing, and the dashboard stay `NOT STARTED`.

## Current repository

- Branch: `main`, even with `origin/main`
- Working tree before these planning docs: clean
- History: `460956e` Initial commit, `bde11ac` feat: finalize personal developer portfolio
- Remote branches: `main`, `feature/phase-1-final-polish`
- Package: `devfolio@0.1.0`, private, Next.js 16.5.3, React 19, TypeScript strict, Tailwind 4, Zod 4, Vitest 4
- Checks available today: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`
- No Python service, database, or authentication code is in the tree

## What Phase 1 already contains

Configuration and rendering:

- `src/config/portfolio.json` is the only personal profile
- `src/types/portfolio.ts` and `src/lib/schema.ts` validate it
- `src/app/page.tsx` renders enabled sections in `sectionOrder`
- Disabled sections drop out of `getNavigation`

Sections and chrome:

- Hero with portrait, designation, location, availability, resume, projects link, and social icons
- About, categorized skills, project cards, experience timeline, education, contact
- Footer with the owner name and the DevFolio template credit
- Navbar with hash links, mobile menu, and theme toggle
- Skip link, focus rings, and `prefers-reduced-motion` handling

Profile facts already configured:

- Balachandar S, Python Backend Developer | Cloud Security, India
- GitHub `https://github.com/balachandar07`
- Email `balaselvam0605@gmail.com`
- LinkedIn stored as `https://example.com/linkedin` and hidden by `isConfiguredLinkedInUrl`
- Resume `/resume/bala_resume_07.pdf`
- Softcell (April 2023–Present) with the six supplied highlights
- Aionion (November 2022–March 2023) with an empty highlight list
- Master of Computer Applications, Periyar University, dates hidden because both values are `Not listed`
- Two projects, no `liveUrl` or `repositoryUrl`
- Abstract project SVGs, real portrait

Tests today: 24 Vitest tests across schema, metadata, hero, social links, projects, navbar, and buttons. There is no Playwright suite.

## Decisions that later phases must keep

- Do not rebuild Phase 1 components.
- Do not put personal facts inside React components.
- Do not invent LinkedIn, graduation dates, Aionion duties, availability, office cities, or project URLs.
- Do not change the Zod schema in Phase 2. Schema evolution is Phase 3 and must accept the current JSON.
- Do not add a dependency for a check the current toolchain can already run.
- `docs/architecture.md` is wrong where it says Phase 2 adds the backend. Phase 6 owns that work. Phase 2 corrects the sentence.

## Phase 2 task breakdown

Phase 2 is a completion pass. The sections named in the roadmap already render from JSON. The missing work is proof and any defect that proof finds.

### P2.1 Documentation alignment

- Add these planning docs to the branch.
- Add `docs/RELEASE_NOTES.md` with Phase 1 as `MERGED` and Phase 2 as in progress, then `READY FOR REVIEW` when the PR opens.
- Replace the stale backend sentence in `docs/architecture.md`.

### P2.2 Section tests, using the existing portfolio file

Add tests that render the real configuration through the existing components. Do not snapshot the whole page and do not add a test runner.

Assert:

- About shows both configured paragraphs and no second person's name.
- Skills show Programming, Backend, Database, Cloud, Security, and Tools, including `Go (basic)` and `FastAPI (basic)`.
- Projects show CloudProtect and Firewall Audit Compliance, their technology badges, and no Live site or Source link.
- Experience shows both roles, the Softcell bullets, and no extra Aionion bullets.
- Education shows the degree and university and does not show `Not listed`.
- Contact shows the Gmail link and GitHub, and does not show `example.com`.
- Footer shows `© 2026 Balachandar S` and a DevFolio credit.
- Resume control points at `/resume/bala_resume_07.pdf` and has the download attribute.
- Primary navigation exposes `#home`, `#about`, `#skills`, `#projects`, `#experience`, `#education`, and `#contact`.

### P2.3 Defect fixes only

- Fix a section only when a test or the responsive pass shows a failure.
- Leave the `Not listed` date behavior in place. Replacing that sentinel with optional dates is a Phase 3 schema change.
- Do not restyle the site, add sections, or add skill icons. New icon names would change the schema.

### P2.4 Responsive confirmation

Check the existing pages at phone, tablet, and desktop widths in light and dark themes:

- Navbar and mobile menu
- Hero and portrait
- Skills
- Project cards
- Experience timeline
- Education
- Contact and footer
- Resume request returns the PDF

Record the result in the pull request. This is a confirmation pass, not a redesign. Deeper keyboard, screen-reader, and performance work waits for Phase 4.

### P2.5 Checks and pull request

Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`.

Review `git diff` and `git diff --check`. Reject secrets, `node_modules`, `.next`, and unrelated edits.

Commit message: `feat(phase-2): complete portfolio sections`

Open a pull request into `main`. Do not push to `main`. Do not merge while approval is required.

## Phase 3 tasks

Depends on Phase 2 being on `main`.

- Keep `parsePortfolio` failing with field paths.
- Add defaults only where an omitted field has one obvious value, and add a test that the current Balachandar JSON still parses unchanged.
- Document every field, including `enabled`, `sectionOrder`, social URL rules, optional project URLs, and theme mode.
- Add `examples/portfolio.example.json`, or an equivalent documented copy, that is valid and is not a second hardcoded person inside components.
- Extend tests for disabled sections, reordered sections, empty collections, and a real LinkedIn URL.
- Do not build the editor UI. That is Phase 6.

Social links are three fixed fields today. A dynamic list is allowed in Phase 3 only if the current object shape still validates.

## Phase 4 tasks

Depends on Phase 3 being on `main`.

- Keyboard pass: skip link, menu open/close, Escape, theme toggle, hash links.
- Heading order and accessible names stay intact.
- Confirm metadata, canonical URL behavior, Open Graph image, Twitter card, JSON-LD, sitemap, and robots.
- Confirm `next/image` settings still cover the portrait, project art, and logo.
- Add component tests for any regression found.
- Add an end-to-end test only for a flow Vitest cannot see, such as a real browser hash scroll. Prefer the current Vitest and jsdom setup.

## Phase 5 tasks

Depends on Phase 4 being on `main`.

- Rewrite the README for a first-time forker. Keep Balachandar as the sample, and show the exact files to replace.
- Add screenshots of light and dark views. Do not include private documents beyond the resume the owner already chose to publish.
- Add `CONTRIBUTING.md`, `SECURITY.md`, and GitHub issue templates.
- Document `NEXT_PUBLIC_SITE_URL` and GitHub template-repository setup.
- Review the MIT license text.
- Publish release notes for the first public release.

## Phase 6 design gate

Do not create backend code until Phases 2–5 are merged and the design PR is approved.

The design must specify:

- Separate frontend and backend deployables
- REST resources for profile, skills, projects, experience, and education
- JWT registration and login, with authorization on every write
- SQLAlchemy models and migrations
- Pydantic request and response models matching the existing portfolio document closely enough that the current React sections can render API data
- Upload rules for images and resumes: type, size, storage, and no public executable content
- Environment variables for secrets, with `.env.example` only
- Pytest coverage for auth and CRUD
- A public read path that can fall back to `portfolio.json` when no published API portfolio exists

Proposed branch order is listed in `docs/ROADMAP.md`. Each branch gets its own pull request.

## Testing strategy

| Layer | Tool | When |
| --- | --- | --- |
| Config and pure functions | Vitest | Phases 2–5 |
| Components | Vitest, Testing Library, jsdom | Phases 2–4 |
| Production build | `next build` | Every phase |
| Lint and types | ESLint, `tsc --noEmit` | Every phase |
| Browser layout | Manual pass, then automated only if a gap remains | Phases 2 and 4 |
| API | Pytest | Phase 6 branches |

## Known limits carried forward

- LinkedIn profile URL is not known.
- Education dates are not known.
- Aionion responsibilities were not provided.
- Availability and office city were not provided.
- Project screenshots and public URLs were not provided.
- Canonical URL stays `http://localhost:3000` until `NEXT_PUBLIC_SITE_URL` is set for production.
