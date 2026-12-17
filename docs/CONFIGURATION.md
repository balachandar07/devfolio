# Portfolio configuration

Personal content lives in `src/config/portfolio.json`. Components read that file after Zod validates it. A fork can replace the sample profile by editing this file and the assets under `public/`. React components do not need to change.

`examples/portfolio.example.json` is a copy-ready starting point. It is not loaded by the app. The running site uses `src/config/portfolio.json`.

Omitted fields listed below receive the default. The current Balachandar file does not need a migration.

## Site

| Field | Required | Default | Notes |
| --- | --- | --- | --- |
| `site.brand` | yes | | Template name shown in the navbar and footer. Keep `DevFolio` unless you are rebranding the template. |
| `site.title` | yes | | Browser title and social title. Use the portfolio owner's name. |
| `site.description` | yes | | Meta description and social description. |
| `site.url` | no | `http://localhost:3000` | Canonical origin when `NEXT_PUBLIC_SITE_URL` is unset or invalid. |
| `site.locale` | no | `en` | A language tag such as `en` or `en-US`. |
| `site.keywords` | yes | | At least one keyword. |
| `site.copyrightYear` | yes | | Four-digit start year. The footer shows the current year, or `start–current` when the start year is earlier. |
| `site.logo` | yes | | Root-relative path or `http(s)` URL. |
| `site.sampleNotice` | no | hidden | Optional footer note. Leave it out when you do not need one. |

## Profile

| Field | Required | Notes |
| --- | --- | --- |
| `profile.name` | yes | Portfolio owner. |
| `profile.designation` | yes | Shown under the name. |
| `profile.introduction` | yes | Hero paragraph. |
| `profile.about` | yes | One or more About paragraphs. |
| `profile.location` | yes | Shown in the hero and contact section. |
| `profile.availableForOpportunities` | yes | `true` uses `availabilityLabel`. `false` uses `unavailableLabel`. |
| `profile.availabilityLabel` | yes | Text used when opportunities are open. |
| `profile.unavailableLabel` | yes | Text used when they are not. |
| `profile.image` | yes | Portrait path or URL. |
| `profile.imageAlt` | yes | Accessible description of the portrait. |
| `profile.resumeUrl` | yes | Resume path or URL. |
| `profile.resumeLabel` | yes | Resume button text. |
| `profile.projectsLabel` | yes | Button that jumps to projects. |

## Social links

| Field | Required | Default | Notes |
| --- | --- | --- | --- |
| `socials.github` | yes | | `http` or `https` URL. |
| `socials.linkedin` | yes | | Shown only when it is `https://www.linkedin.com/in/<profile>`. `example.com` and a URL with no profile slug stay hidden. |
| `socials.email` | yes | | Rendered as a `mailto:` link. |
| `socials.additional` | no | `[]` | Extra links: `{ "label", "href" }`. `example.com` hrefs are not shown. Other `http(s)` hrefs are shown and included in the page's structured data. |

## Theme

| Field | Required | Default | Notes |
| --- | --- | --- | --- |
| `theme` | no | system / indigo | Omit the object to use the defaults. |
| `theme.defaultMode` | no | `system` | `light`, `dark`, or `system`. |
| `theme.preset` | no | `indigo` | Phase 1 ships `indigo` only. |

## Sections

`sectionOrder` lists each of `home`, `about`, `skills`, `projects`, `experience`, `education`, and `contact` once. If you omit it, that order is used.

Set `enabled` to `false` to hide a section and its navigation link. If you omit `enabled`, the section stays visible.

Each section needs `id` and `label`. Every section except Home also needs `eyebrow`, `title`, and `description`.

## Collections

Omit `skills`, `projects`, `experience`, or `education` to show the empty state for that section.

Skill groups use `name`, `icon`, and `items`. Icons are `code`, `layout`, `server`, and `compass`. Each group needs at least one item.

Projects use `name`, `summary`, `technologies`, `image`, and `imageAlt`. `liveUrl` and `repositoryUrl` are optional. Leave them out until you have a public page or repository. An empty string is invalid.

Experience uses `role`, `organization`, `location`, `start`, `end`, and `summary`. `highlights` defaults to an empty list. Do not add duties you cannot share.

Education uses `credential`, `organization`, `location`, `start`, `end`, and `summary`. Use `Not listed` for both dates when the years are unknown. The education section hides that pair.

## Validation

`npm run dev` and `npm run build` parse the file. An invalid file stops the build and names the field, for example `socials.email: Enter an email address`.

URLs must be `http` or `https`. Asset paths must be root-relative (`/images/portrait.jpg`) or an `http(s)` URL. Paths may not contain `..`.
