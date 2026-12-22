# Validation

Phase 1 is ready to merge when all applicable checks below pass and the specified behavior is verified.

## Focused behavior checks

- Tests prove the supported explicit phases are used for transitions and changing rendered text alone does not change game phase.
- Separate placement/game instances do not share or retain mutable ship arrays between runs.
- Shared coordinate and bounds helpers accept valid edge coordinates and reject out-of-range or malformed coordinates without mutating game state.
- Missing required DOM elements fail explicitly rather than causing a silent no-op or a later opaque error.
- Random placement terminates within its configured finite bound. Both the normal path and fallback either produce a complete valid, non-overlapping in-bounds fleet or report a clear recoverable failure.
- Existing manual placement, random placement, and single-player battle behavior remains intact.

## Automated and quality gates

- `npm test` — all Jest tests pass, including the focused Phase 1 coverage above.
- `npm run build` — the production Webpack build succeeds.
- `npx eslint` on changed JavaScript files — no lint errors.
- `npx prettier --check` on changed JavaScript and specification files — formatting is clean.

## Merge criteria

- No unbounded placement loop, invalid fleet acceptance, or silent invalid-input handling remains in the changed flows.
- The working single-player flow is preserved and all validation commands complete successfully.
