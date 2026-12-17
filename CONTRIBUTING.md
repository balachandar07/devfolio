# Contributing to DevFolio

Thanks for helping improve the template. The sample profile in `src/config/portfolio.json` is Balachandar S. Change that file only when the sample itself should change. A fork replaces it locally and does not need a pull request here.

## Setup

```bash
git clone https://github.com/balachandar07/devfolio.git
cd devfolio
npm install
cp .env.example .env.local
npm run dev
```

Node.js 20.9 or newer is required.

## Branches and commits

- Start from `main`.
- Use one branch and one pull request per change.
- Do not push directly to `main`.
- Commit messages follow the existing history, for example `feat(phase-4): polish accessibility and SEO` or `docs: correct the deploy steps`.

## What a change should keep

- Personal content stays in `src/config/portfolio.json`. Do not hardcode a name, email, job, or link in a component.
- Do not invent profile facts for the sample. If a fact is unknown, leave the existing placeholder.
- Do not commit `.env.local`, credentials, `node_modules`, or `.next`.
- Do not add a dependency when the current tools already cover the task.
- The current sample JSON must keep validating. A schema change needs a test that proves that.

## Checks

Run these before you open a pull request:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Also review `git diff` and `git diff --check`. Leave out unrelated files.

## Pull requests

Describe why the change is needed and how you tested it. Screenshots help for a visual change. Use the pull request template.

A security vulnerability belongs in a private report. See [`SECURITY.md`](SECURITY.md).
