# Proposal

## Why

The app behavior is documented in a single monolithic `DESIGN.md` that drifts
from the code, mixes behavior with implementation choices, and is never
validated. Decomposing it into per-capability OpenSpec specs gives each
durable behavior its own scenario-based, CI-validated contract
(`openspec validate --all --strict` runs in CI), so the centralized design
document can be removed.

## What Changes

- Add eight new capability specs decomposed from `DESIGN.md`, documenting
  behavior the app already implements (no user-visible behavior change).
- Convert implementation choices into behavioral requirements where possible
  (e.g. hash routing becomes "form URLs survive refresh and deep links on
  static hosting").
- Remove `DESIGN.md` once the specs are archived, and update the references
  to it in `README.md` and `AGENTS.md`.
- Deployment documentation overlaps with the existing `README.md` deploy
  section; the `deployment` spec is the authoritative contract, README keeps
  only the one-time setup instructions.

## Capabilities

### New Capabilities

- `catalog-data`: the static JSON data contract — forms and movements
  documents, movement/hint entries, localized content strings, direction,
  side and classification keys, vocabulary warnings.
- `form-browsing`: home list and form page rendering — header, classification
  chips, numbered movement entries, interleaved hint blocks, deep-linkable
  form URLs, app shell layout and tap-target sizes.
- `catalog-filtering`: the homepage filter bar — type/family/club multi-select
  dropdowns, match semantics, persisted filter state, empty state.
- `internationalization`: supported locales, language selector, locale
  persistence, UI and content string resolution and fallback, adding a locale.
- `theming`: light/dark theme toggle, persistence, system-preference default,
  pre-paint theme application.
- `offline-support`: service-worker precache of app shell and data, offline
  behavior, graceful degradation of online-only features.
- `youtube-embed`: optional per-form demonstration videos — click-to-load
  facades with lazy thumbnails, single embed or carousel, online-only.
- `deployment`: build and publish pipeline to GitHub Pages, base path
  convention.

### Modified Capabilities

None — this change creates the project's first specs; no existing capability
requirements change.

## Impact

- Docs: `DESIGN.md` deleted; `README.md` and `AGENTS.md` references updated.
- Specs: `openspec/specs/` populated with eight capabilities on archive.
- Code: no runtime changes expected; the specs document existing behavior.
  Any gap found between `DESIGN.md` and the code during implementation must be
  surfaced, not silently resolved.
- CI: the existing `openspec` job validates the new specs.
