# Security policy

DevFolio is a static site. It has no accounts, database, or server-side secret in the application.

## Reporting a vulnerability

Use GitHub private vulnerability reporting on this repository: **Security → Report a vulnerability**.

Do not open a public issue or pull request for a suspected vulnerability. Do not include credentials, `.env.local`, private keys, or details of private infrastructure.

If private reporting is unavailable, contact the maintainer through the email address published in the sample profile, and wait for acknowledgement before disclosing details publicly.

## Supported versions

Security fixes apply to the current `main` branch. There are no older supported releases.

## What to leave out of the repository

- `.env.local` and any real token or password
- Unpublished company documents, internal hostnames, and private URLs
- Files from outside this project that were not chosen for publication

`NEXT_PUBLIC_SITE_URL` is a public origin, not a secret. The only committed environment file is `.env.example`.
