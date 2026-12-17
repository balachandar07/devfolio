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

## Phase 5 — READY FOR REVIEW

- Branch: `feature/phase-5-open-source-release`
- Implementation commit: `93a1a7a`
- Not merged
- README for a first-time fork, with light and dark screenshots of the running sample
- `CONTRIBUTING.md`, `SECURITY.md`, issue templates, and a pull request template
- `NEXT_PUBLIC_SITE_URL` and GitHub template-repository steps are documented
- MIT license reviewed. The notice stays “Copyright (c) 2026 DevFolio contributors”
- No GitHub Release was created

## 0.1.0 — first public template

This is the static template on `main` after Phases 1–4, plus the Phase 5 docs when that pull request merges. It is not a GitHub Release.

A fork can replace `src/config/portfolio.json` and the sample files under `public/`, set `NEXT_PUBLIC_SITE_URL`, and deploy to Vercel. The sample owner remains Balachandar S until that file is edited.

### Known limits

- LinkedIn profile URL, education dates, Aionion duties, availability, and public project URLs are still unknown
- Canonical URL remains `http://localhost:3000` until `NEXT_PUBLIC_SITE_URL` is set
