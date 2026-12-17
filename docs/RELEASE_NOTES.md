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

## Phase 4 — READY FOR REVIEW

- Branch: `feature/phase-4-quality-polish`
- Implementation commit: `4b30cb8`
- Not merged
- Skip link stays on screen when focused, and the open mobile menu blocks keyboard access to the page behind it
- Portrait and logo images declare their display size
- Structured data includes the portrait URL and extra social links, and the Twitter card includes the portrait description
- No new dependency and no change to the Balachandar profile facts

### Known limits

- LinkedIn profile URL, education dates, Aionion duties, availability, and public project URLs are still unknown
- Canonical URL remains `http://localhost:3000` until `NEXT_PUBLIC_SITE_URL` is set
