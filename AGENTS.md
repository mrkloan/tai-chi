# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project

- Vue 3 + Vite + TypeScript PWA: a multilingual Taï Chi forms catalog.
  Static data lives in `public/data/*.json`; see `README.md` and
  `openspec/specs/`.
- Commands: `npm ci` (install), `npm run test` (Vitest), `npm run build`
  (type-check + production build). Run both before pushing.
- Deployment: pushes to `main` trigger `.github/workflows/deploy.yml`
  (GitHub Pages). PRs run `.github/workflows/ci.yml`.

## Session bootstrap — run first

Before any OpenSpec work, execute the **openspec-bootstrap** skill: read
`.agents/skills/openspec-bootstrap/SKILL.md` and follow its steps. It
installs the pinned OpenSpec CLI idempotently. If the install
fails, fall back to plain Markdown edits of `openspec/` artifacts and state
that CLI validation could not be run — CI validates regardless.

## OpenSpec workflow

- Specs and change proposals live in `openspec/`. Agent skills live in
  `.agents/skills/` (symlinked from `.vibe/skills/`); `openspec/config.yaml`
  pins the project schema and skills scope.
- New work follows the generated skills: `openspec-propose` (planning only,
  no code edits) → `openspec-apply-change` (implementation) →
  `openspec-archive-change` (archive + merge specs).
- **Archive before merge**: CI runs `openspec validate --all --strict` and
  reports an **openspec-archive-gate** check that stays pending while any
  unarchived change exists (a merge block shown as "Expected", not a CI
  failure; see the `openspec-validate` job in `.github/workflows/ci.yml`).
  Include the archive in the same PR as the implementation.
- OpenSpec-generated skills are refreshed with `openspec update`, not
  hand-edited. Custom skills (like `openspec-bootstrap`) are maintained
  directly.
