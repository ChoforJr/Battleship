# Phase 10 Validation

## Acceptance criteria

- A keyboard-only user can focus a board with Tab and move across all reachable cells with ArrowUp, ArrowDown, ArrowLeft, and ArrowRight.
- Arrow navigation does not wrap at row or column edges.
- Only one cell in each board has `tabindex="0"` at a time; the remaining board cells have `tabindex="-1"`.
- Enter and Space place or activate a ship in placement mode and attack or confirm a target in battle mode.
- Keyboard activation follows the same valid, invalid, already-targeted, and turn-state guards as pointer activation.
- Every board cell has a non-empty label that identifies its board coordinate and its meaningful state.
- Game controls, ship selections, privacy controls, and mode controls have clear accessible names.
- Focus is visibly identifiable on cells and controls at keyboard 375x812 and 390x844 layouts.
- Status changes are announced through a polite live region without moving or blocking focus.
- Pass-and-play handoffs announce that control should be handed over and reveal the next board only after the explicit action.
- The privacy screen does not expose or announce hidden opponent fleet details.

## Automated checks

- Run targeted Jest suites covering board creation and keyboard interaction helpers.
- Verify arrow navigation at `(0,0)`, `(9,9)`, and both middle-board boundaries.
- Verify Enter and Space dispatch the expected existing activation path once.
- Verify invalid placement and repeated/invalid attacks remain no-ops for keyboard activation.
- Verify roving tabindex updates after focus movement and board replacement.
- Verify placement, shot, game-over, and pass-device status updates in the live region.
- Verify labels are updated after placement and shot results.
- Reset DOM and touch/keyboard interaction fixtures in `beforeEach`.

## Manual and browser checks

- Using only Tab, arrow keys, Enter, and Space, place the full fleet and begin a computer or pass-and-play match.
- Complete at least one attack, then verify keyboard focus remains usable after turn or board updates.
- Test pass-and-play from handoff through reveal and battle return.
- With a screen reader, verify that board coordinates, selected ships, placement outcomes, shot outcomes, handoffs, and winner state are understandable.
- At 375x812 and 390x844, verify no horizontal overflow and that focused controls remain fully visible.
- Verify layout and keyboard interaction still work with a pointer/mouse and coarse/touch emulation.

## Merge conditions

- `npm test` passes.
- `npm run build` succeeds.
- ESLint and Prettier checks pass for changed source and test files.
- Relevant keyboard and accessibility automated tests pass.
- Keyboard-only placement and battle flows work in supported desktop and mobile viewport checks.
- No established gameplay, multiplayer privacy, or existing pointer/touch behavior is regressed.
- Phase 10 unchecked roadmap items are fully represented by implementation and verification, or remaining gaps are recorded explicitly before merge.
