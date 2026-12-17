# DevFolio

DevFolio is a config-driven developer portfolio template. Personal content lives in one JSON file, and the same Next.js app can be deployed on its own through GitHub and Vercel.

The configured profile is **Balachandar S**. GitHub and email are set. LinkedIn stays in the config as an `example.com` placeholder until a full profile URL is added, and that placeholder is not shown in the page, footer, or contact section. Project pages are omitted because no public URLs were provided.

## Requirements

- Node.js 20.9 or newer
- npm

## Install

```bash
npm install
cp .env.example .env.local
```

`NEXT_PUBLIC_SITE_URL` is optional in local development. Set it to the production origin before deploying so canonical and Open Graph URLs are correct. If it is missing or invalid, the site uses `site.url` from the portfolio config.

## Scripts

```bash
npm run dev
npm test
npm run lint
npm run typecheck
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) for the dev server.

## Personalize

1. Replace the sample fields in [`src/config/portfolio.json`](src/config/portfolio.json). Every field is documented in [`docs/CONFIGURATION.md`](docs/CONFIGURATION.md). [`examples/portfolio.example.json`](examples/portfolio.example.json) is a copy-ready starting point and is not loaded by the app.
2. Replace the portrait, project images, logo, and resume under `public/`. Keep the paths in the JSON aligned with those files, or point `image` and `resumeUrl` at your own `http(s)` URLs.
3. Replace `socials.linkedin` with a full `https://www.linkedin.com/in/...` profile URL when you have one. An `example.com` value, or a LinkedIn URL with no profile slug, stays hidden. `site.sampleNotice` is optional and is omitted from this profile.
4. Run `npm run dev`. If the JSON does not match the schema, the error lists the field path.

Supported sections are Home, About, Skills, Projects, Experience, Education, and Contact. Set `enabled` to `false` to hide a section and its navigation link. Reorder them with `sectionOrder`.

Theme mode accepts `system`, `light`, or `dark`. Phase 1 includes the `indigo` preset. See [docs/architecture.md](docs/architecture.md) for how another preset plugs in later.

## Deploy

Push the repository to GitHub and import it in Vercel. The framework preset is Next.js. Set `NEXT_PUBLIC_SITE_URL` to the public site origin, for example `https://your-domain.com`.

## Project structure

```text
src/
  app/                 routes, metadata, global styles
  components/
    layout/            navbar, footer, container, section
    sections/          hero and portfolio sections
    ui/                buttons, headings, social links
    theme/             theme provider and toggle
  config/portfolio.json
  lib/                 validation, metadata, helpers
  types/portfolio.ts
  styles/theme.css
public/
  images/
  icons/
  resume/
docs/
tests/
```

## Phase 1 scope

This release is the portfolio frontend only. It does not include a backend, authentication, or a dashboard. The Zod schema is the document shape a future API can return without rewriting the sections.
