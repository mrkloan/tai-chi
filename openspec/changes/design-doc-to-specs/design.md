# Design

## Context

`DESIGN.md` is the only behavior documentation today; `openspec/specs/` is
empty. The specs in this change were drafted against the actual code
(`src/`, `vite.config.ts`, `index.html`, workflows), not just the design
document. The branch was rebased onto main (`56d05ed`, "Add video carousel
with direct YouTube thumbnails (#8)") before finalizing, and the specs were
re-grounded against that code. See proposal.md — Why for motivation. No
runtime behavior change is authorized by this change.

## Goals / Non-Goals

**Goals:**
- One spec per durable capability, each scenario testable against the code.
- A migration that ends with `DESIGN.md` deleted and no dangling references.

**Non-Goals:**
- Changing any user-visible behavior or fixing drift by editing code.
- Re-documenting implementation choices (framework, storage key names,
  CSS token names) inside the specs.

## Decisions

- **Specs encode observed code behavior where DESIGN.md and the code
  disagree.** Discrepancies found and their resolution:
  1. **Thumbnail drift — resolved upstream by the rebase.** An earlier
     reading (pre-`#8`) found no thumbnail in the facade while DESIGN.md
     described one. Main now implements lazy-loaded thumbnails
     (`i.ytimg.com`, `no-referrer`), a multi-video carousel, and legacy
     singular `youtubeId` normalization. The specs encode that observed
     behavior, including DESIGN.md's documented trade-off: the thumbnail is
     still a third-party Google request, so only the player is guaranteed
     to load on demand.
  2. **"Sticky back button"**: DESIGN.md says sticky; only a back link with
     a 48px tap target is verified in the code. The spec requires the back
     link, not stickiness.
  3. **Unlisted states**: load-error-with-retry, form-not-found, and
     empty-catalog states exist in the code but not in DESIGN.md. The specs
     include them as observed behavior.
  Alternative considered: spec DESIGN.md literally — rejected, it would
  contract behavior that does not exist. Changing the code to match
  DESIGN.md is out of scope and needs its own change.
- **Implementation choices become behavioral requirements.** Hash routing is
  specced as "form URLs survive refresh and deep links on static hosting";
  persistence is specced without naming localStorage keys; the system font
  stack is specced as "no webfont dependency".
- **Flat capability layout, eight capabilities** (`catalog-data`,
  `form-browsing`, `catalog-filtering`, `internationalization`, `theming`,
  `offline-support`, `youtube-embed`, `deployment`), matching the proposal.
  No domain grouping: the project is small and flat.
- **Deployment doc split.** The `deployment` spec is the authoritative
  contract; `README.md` keeps only the one-time Pages setup instructions
  and pointers to the specs, removing duplicated pipeline details.

## Risks / Trade-offs

- [Specs drift from code as behavior evolves] → Mitigation: CI runs
  `openspec validate --all --strict`; the archive-before-merge gate forces
  every behavior change to update specs in the same PR.
- [Deleting DESIGN.md loses the "why" of stack choices] → Mitigation: this
  design.md and the proposal remain in `openspec/changes/archive/` after
  archiving; README keeps the stack summary.
- [Thumbnail requests go to a third-party host that may set cookies] →
  Mitigation: recorded explicitly in the `youtube-embed` spec (only the
  thumbnail is requested before activation, with `no-referrer`); a strict
  no-third-party guarantee would require self-hosted build-time thumbnail
  copies, to be proposed as a separate change if wanted.
- [Spec scenarios were drafted from code reading, not from running tests] →
  Mitigation: during apply, spot-check each scenario against the code and
  fix the spec (not the code) if a scenario is wrong; surface any real
  behavior bug as a new change instead.

## Migration Plan

1. Apply the tasks below (reference updates + `DESIGN.md` deletion).
2. Archive this change: the deltas become the main specs under
   `openspec/specs/` and the change moves to `openspec/changes/archive/`
   (required by the CI gate before merge).
3. Rollback: revert the PR; `DESIGN.md` and all references are restored by
   git, no data migration involved.

## Open Questions

None.
