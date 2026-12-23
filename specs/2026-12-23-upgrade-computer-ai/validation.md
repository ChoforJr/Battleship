# Validation

Phase 2 is ready to merge when the behavior and quality gates below pass.

## Focused AI behavior

- `chooseNextShot` selects only in-bounds, unvisited coordinates.
- Hunt mode reduces candidates to parity-compatible coordinates when those candidates remain.
- Reaching a parity fallback or exhausted hunt set produces a deterministic fallback rather than repeating or invalid shots.
- A hit adds orthogonal neighbors to target state in a deterministic, repeatable order.
- Target selection progresses in a line after a hit where possible and reverses direction when the opposite side or boundary is reached.
- A miss does not clear valid unsunk-hit target state and does not switch to unrelated candidates unnecessarily.
- Recording a sink removes sunk-hit state and rebuilds candidates from unsunk hits.
- Adjacent-ship recovery can return to a neighboring unsunk hit after a ship is sunk.
- Each AI instance starts with isolated state and does not retain hits or candidates across rematches.

## Automated and quality gates

- `npm test` — all Jest tests pass, including deterministic AI hunt, reversal, sink rebuilding, and adjacent ship recovery coverage.
- `npm run build` — the production Webpack build succeeds.
- `npx eslint` on changed JavaScript files — no lint errors.
- `npx prettier --check` on changed JavaScript and specification files — formatting is clean.
- Existing ship, board, coordinate, placement, state, and computer-turn tests remain passing.

## Integration checks

- The existing single-player battle flow calls the AI module for computer shots.
- The computer never attacks an already visited or invalid coordinate.
- Existing battle phase and computer-turn guards remain effective.
- Hit, miss, sunk, win, and turn-change behavior remains compatible with the current UI.
- No difficulty selector or UI behavior is added for this phase.

## Merge criteria

- AI tests are deterministic and do not depend on uncontrolled `Math.random` calls.
- Hunt-to-target transitions and sink-target rebuilding are explicit and correct.
- Invalid-coordinate and repeated-shot paths do not mutate game state or fall through silently.
- The working single-player flow is preserved.
- Difficulty/UI work remains deferred to Phase 3.
