# Phase 9 Validation

## Automated acceptance criteria

1. `npm test` passes with the existing suite and focused Phase 9 tests.
2. Placement tests prove that selecting a ship and cell does not mutate the board until confirmation.
3. Placement tests prove that confirming a valid preview adds the ship once and returns the board to a clean pending state.
4. Placement tests prove that overlap, bounds, duplicate, and out-of-phase actions remain rejected and do not create a pending state.
5. Clear Board and player handoff reset any selected ship, preview, pending target, and drag state.
6. Battle tests prove that touching/coarse-pointer selecting a cell creates a pending target but does not call `receiveAttack` until Confirm Shot is activated.
7. Battle tests prove that repeated shots, stale pending targets, and actions outside the active battle turn do not attack or mutate turn state.
8. Confirming a valid shot applies exactly one hit or miss, records it, and clears pending selection.
9. Rotate behavior changes the placement preview and the existing placement controls between horizontal and vertical; no placement is committed merely by rotating.
10. No board or control action is smaller than 44 by 44 CSS pixels at 375x812 or 390x844 emulation.
11. `npm run build` succeeds and no horizontal page overflow is visible at 375x812 or 390x844.

## Manual and device checks

- At 375x812 and 390x844, place a complete fleet by touch using preview and confirmation.
- Tap a different direction or starting cell after previewing; the preview changes and no overlap or out-of-bounds ship is committed.
- Rotate the ship, confirm placement, and verify the rendered ship uses the selected orientation.
- In computer mode, select an attack cell and confirm it once. Repeated tapping must not produce a second shot.
- In pass-and-play mode, verify pending targets are cleared and hidden correctly across privacy handoffs and turn changes.
- Verify Random, Clear Board, Rotate, mode selectors, and ship/action controls remain usable and at least 44px tall/wide.
- Verify `touch-action: manipulation` prevents delayed/duplicate activation and there is no accidental activation while scrolling or dragging.
- Confirm that only the dedicated confirmation action commits placement or touch targeting.

## Merge conditions

- The feature branch contains only the Phase 9 implementation and directly related tests/spec files.
- Existing single-player, pass-and-play, placement, battle, win, privacy, and random-placement behavior remains passing.
- Automated tests and production build pass.
- Mobile emulation checks pass at both required viewports.
- Changed files pass available ESLint and Prettier checks.
- No unresolved click, touch, preview, confirmation, or turn-state defect remains.
