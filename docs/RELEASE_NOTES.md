# Release notes

## Phase 1 — MERGED

- Commit: `bde11ac` on `origin/main`
- Branch: `feature/phase-1-final-polish`
- Static Next.js portfolio for Balachandar S, with DevFolio as the template brand
- Config-driven sections, Zod validation, light and dark themes, SEO metadata, resume download
- No breaking changes

## Phase 2 — READY FOR REVIEW

- Branch: `feature/phase-2-portfolio-sections`
- Implementation commit: `7a0107c`
- Not merged. Do not treat this phase as released.
- Adds tests for About, Skills, Projects, Experience, Education, Contact, footer, resume, and the seven navigation hashes
- Footer copyright year follows the current calendar year and keeps an earlier configured start year as a range
- Corrects `docs/architecture.md` so the backend is Phase 6, not Phase 2
- No schema change, no new dependency, and no change to the Balachandar profile facts

### Known limits

- LinkedIn profile URL, education dates, Aionion duties, availability, and public project URLs are still unknown
- Canonical URL remains `http://localhost:3000` until `NEXT_PUBLIC_SITE_URL` is set
