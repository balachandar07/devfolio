# Architecture

DevFolio Phase 1 is a static Next.js site. Personal content lives in `src/config/portfolio.json`. Components receive that content as props and do not embed a person's name, links, or biography.

## Configuration contract

`src/lib/schema.ts` validates the JSON with Zod and returns the `Portfolio` type from `src/types/portfolio.ts`. An invalid file fails the build with a field path, so a typo is caught before deploy.

That schema is the contract a later API can return. A FastAPI service can store the same document and hand it to this UI without changing the sections.

## Theming

`next-themes` applies `light` or `dark` on the document element and remembers the choice. The sample config defaults to the system preference. Accent colors are CSS variables. Phase 1 includes the `indigo` preset. Another preset is a new value in `themePresets` plus `:root[data-preset="name"]` and `.dark[data-preset="name"]` overrides in `src/styles/theme.css`. The document element already carries `data-preset`.

## What stays out of the static site

Authentication, a dashboard, PostgreSQL, and backend APIs are not part of this app. The site builds and deploys on its own through GitHub and Vercel. Those services belong to Phase 6 and must not require rewriting the sections. Phase 2 only completes and tests the sections that already exist.
