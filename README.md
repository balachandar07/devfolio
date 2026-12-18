# DevFolio

DevFolio is a developer portfolio you can retarget by editing configuration and files in `public/`. The running sample belongs to **Balachandar S**. DevFolio is the template name.

The site builds as a Next.js app and deploys on its own from `src/config/portfolio.json`. An optional FastAPI service adds accounts, a builder at `/builder`, uploads, and publishing. That service is not required for the static site.

![DevFolio sample portfolio in the light theme](docs/screenshots/light-home.png)

![DevFolio sample portfolio in the dark theme](docs/screenshots/dark-home.png)

The screenshots are the sample profile as it renders locally. Replace that profile before you publish a fork.

## Features

- Home, About, Skills, Projects, Experience, Education, and Contact, in an order you choose
- Light, dark, and system themes, with the choice remembered in the browser
- Portrait, project art, logo, and resume from `public/` or from `http(s)` URLs
- GitHub, email, a real LinkedIn profile URL, and extra social links
- Skip link, keyboard focus, mobile menu, and semantic headings
- Title, description, canonical URL, Open Graph, Twitter card, JSON-LD, sitemap, and robots
- Zod validation that names the field when the config is invalid

## Stack

- Next.js 16 and React 19
- TypeScript
- Tailwind CSS 4
- Zod 4
- Vitest and Testing Library

This repository is a GitHub project, not an npm package. `package.json` stays `private`.

## Requirements

- Node.js 20.9 or newer
- npm

## Install

```bash
git clone https://github.com/balachandar07/devfolio.git
cd devfolio
npm install
cp .env.example .env.local
```

If you created the repo with **Use this template**, clone your new repository instead of this one.

## Local development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the local site |
| `npm test` | Run Vitest |
| `npm run test:e2e` | Run Playwright against a local API. Set `E2E_EMAIL` and `E2E_PASSWORD` first. See `e2e/.env.example` |
| `npm run test:e2e:smoke` | Read-only checks against a deployed site. Set `PLAYWRIGHT_PRODUCTION_BASE_URL` and `PLAYWRIGHT_PRODUCTION_API_URL` |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run build` | Create the production build |
| `npm start` | Serve the production build |

## Configuration

Personal content lives in [`src/config/portfolio.json`](src/config/portfolio.json). Components do not contain the sample owner's name, links, or biography.

Every field is documented in [`docs/CONFIGURATION.md`](docs/CONFIGURATION.md). [`examples/portfolio.example.json`](examples/portfolio.example.json) is a valid starting file. The app does not load it. Copy values from it into `src/config/portfolio.json` when you want a clean profile.

`npm run dev` and `npm run build` validate the JSON. An invalid file stops the build and names the field, for example `socials.email: Enter an email address`.

### Replace the sample

1. Edit `src/config/portfolio.json`.
2. Replace these sample files, and keep the paths in the JSON pointed at the new files:

   | Sample file | Used for |
   | --- | --- |
   | `public/images/balachandar.jpg` | Portrait |
   | `public/images/projects/cloud-protect.svg` | First project image |
   | `public/images/projects/firewall-audit.svg` | Second project image |
   | `public/icons/logo.svg` | Navbar logo |
   | `public/resume/bala_resume_07.pdf` | Resume download |

   You can point `profile.image`, project `image`, `site.logo`, and `profile.resumeUrl` at your own root-relative paths or `http(s)` URLs instead.
3. Leave `socials.linkedin` as a placeholder, or set a full `https://www.linkedin.com/in/<profile>` URL. `example.com` and a LinkedIn URL with no profile slug stay hidden.
4. Leave `liveUrl` and `repositoryUrl` off a project until you have a public page or repository.
5. Remove `site.sampleNotice` when the footer should not say the profile is a sample.

Supported sections are Home, About, Skills, Projects, Experience, Education, and Contact. Set `enabled` to `false` to hide a section and its navigation link. Reorder them with `sectionOrder`.

## Theming

`theme.defaultMode` accepts `system`, `light`, or `dark`. The sample uses `system`. The visitor can still switch themes, and the browser remembers that choice.

`theme.preset` is `indigo`. Accent colors are CSS variables. Another preset needs a new value in `themePresets` and matching `:root[data-preset="name"]` and `.dark[data-preset="name"]` rules in [`src/styles/theme.css`](src/styles/theme.css). See [`docs/architecture.md`](docs/architecture.md).

## Environment

Copy [`.env.example`](.env.example) to `.env.local`. Do not commit `.env.local`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No locally | Public origin used for the canonical URL, Open Graph URL, sitemap, and robots. Example: `https://your-project.vercel.app` |
| `NEXT_PUBLIC_API_URL` | No | API origin. Leave it unset to keep using `portfolio.json` |
| `NEXT_PUBLIC_PORTFOLIO_SLUG` | No | Public slug, used only when the API URL is set |

If `NEXT_PUBLIC_SITE_URL` is missing or not an `http` or `https` URL, the site uses `site.url` from the portfolio config. The sample value is `http://localhost:3000`. Set the variable in production so shared links do not point at localhost.

Backend secrets are not frontend variables. The full list is [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md).

## Deploy on Vercel

The static site does not need a database or the API.

1. Push your repository to GitHub.
2. In Vercel, import the repository. The framework preset is Next.js. The root is this directory, not `backend/`.
3. Set `NEXT_PUBLIC_SITE_URL` to the public origin, including `https://`, with no path.
4. Deploy. `npm run build` runs during the deployment.

To add the builder and a published portfolio, deploy the API as well and set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_PORTFOLIO_SLUG`. The free-tier layout is Neon, Cloudinary, Render, and Vercel. Cloudflare R2 stays optional. Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). A missing API still falls back to `portfolio.json`.

## Use this repository as a template

A template lets someone start a new repository without forking the sample history.

1. Open the repository on GitHub.
2. Go to **Settings → General**.
3. Check **Template repository**.

Visitors then use **Use this template → Create a new repository**, clone that repository, and follow [Replace the sample](#replace-the-sample).

## Project structure

```text
src/
  app/                 routes, metadata, sitemap, robots
  components/          layout, sections, buttons, theme
  config/portfolio.json
  lib/                 validation, metadata, helpers
  styles/theme.css
  types/portfolio.ts
public/                portrait, project art, logo, resume
examples/              copy-ready config, not loaded by the app
docs/                  configuration, architecture, screenshots
tests/
```

## Backend

The public site does not need an API. Leave `NEXT_PUBLIC_API_URL` unset and the portfolio continues to come from `src/config/portfolio.json`.

The optional FastAPI service is in [`backend/`](backend/README.md). Its design is [`docs/PHASE_6_DESIGN.md`](docs/PHASE_6_DESIGN.md). Start the dev server or build with `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_PORTFOLIO_SLUG` set. `/builder` edits and publishes that owner's draft. If the published document is missing, unpublished, unreachable, or invalid, the public page uses `portfolio.json`.

Hosting steps for Neon, Cloudinary, Render, and Vercel are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request. Report a security issue through [`SECURITY.md`](SECURITY.md), not through a public issue.

## License

[MIT](LICENSE). Copyright (c) 2026 DevFolio contributors.
