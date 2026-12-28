# Tasks

## 1. Spot-check spec scenarios

- [x] 1.1 Verify each spec scenario against the code; correct spec text where
  it misstates observed behavior (never change code to match a spec in this
  change); surface any real behavior bug as a separate new change.

## 2. Update references to DESIGN.md

- [x] 2.1 `README.md`: replace "See DESIGN.md for the full design" with a
  pointer to `openspec/specs/`; replace the "DESIGN.md section 4" reference
  in the catalog-editing section with the `internationalization` spec; trim
  the Deploy section to the one-time Pages setup plus a pointer to the
  `deployment` spec.
- [x] 2.2 `AGENTS.md`: replace the "see `README.md` and `DESIGN.md`" pointer
  with `README.md` and `openspec/specs/`.
- [x] 2.3 `src/data/vocabularies.ts`: update the doc comment "(see DESIGN.md
  section 2)" to point at `openspec/specs/catalog-data/spec.md`.

## 3. Remove the centralized design document

- [x] 3.1 Delete `DESIGN.md` (only after section 2, so no dangling
  references remain).

## 4. Verify

- [x] 4.1 `openspec validate --all --strict` passes.
- [x] 4.2 `npm run test` and `npm run build` pass.
- [x] 4.3 No `DESIGN.md` references remain anywhere in the repository.

## Workflow follow-up

- Archive this change (`openspec archive design-doc-to-specs`) so the deltas
  become the main specs under `openspec/specs/` and the CI merge gate
  passes. Archiving is a separate workflow, run after the tasks above.
