# Phase 9 Implementation Plan

## 1. Establish touch interaction state

1. Add a small, explicit UI interaction state module or equivalent for placement preview, selected ship, current direction, and pending battle target.
2. Keep the existing placement and battle phases as the source of truth; interaction state must not permit placement or attacks outside `PLACEMENT` or `BATTLE`.
3. Reset pending selection and preview state when the board is cleared, the active player changes, or a privacy handoff begins.

## 2. Upgrade manual placement

1. Replace hover-only placement and coordinate-dropdown behavior with draggable ship buttons and a visible preview on the active player's board.
2. Let the player drag a ship onto a starting cell for immediate placement, or tap a ship and cell as a compatible tap fallback.
3. Place a valid tap-selected ship immediately on the tapped cell; keep invalid placements rejected with a clear status message.
4. Use the existing dedicated Rotate control to change the shared preview direction between horizontal and vertical and update it as a text/ARIA state toggle.
5. Reuse existing board validation and fleet data so overlap, bounds, duplicate placement, and fleet completion behavior remain unchanged.

## 3. Add explicit touch attack confirmation

1. Render a pending-target state when a touch or coarse-pointer user selects an unrepeated battle cell.
2. Require a second tap on that same cell before calling `receiveAttack`; a tap on a different cell changes the pending target.
3. Ignore repeated shots or stale selection after a turn handoff and clear pending state immediately after a valid shot.
4. Preserve direct click attack behavior for fine-pointer devices unless project testing identifies it as an accidental-touch risk.

## 4. Improve touch sizing and board layout

1. Enforce a minimum 44 by 44 CSS pixel size for board cells and interactive controls, accounting for the responsive 10x10 board.
2. Apply `touch-action: manipulation` to board and control interactions and retain safe-area inset padding.
3. Keep both 375x812 and 390x844 layouts free of horizontal page scrolling and ensure the active board/control area remains usable.

## 5. Add deterministic coverage

1. Add focused Jest tests for touch state transitions: preview, second-tap confirmation, cancellation, repeat protection, clear/reset, and turn handoff.
2. Add or update DOM tests for placement and battle actions so tap-to-place and second-tap fire do not bypass existing game-state and turn guards.
3. Verify no accidental placement or attack occurs from previewing or selecting a target; only the corresponding confirmation commits the action.
4. Run the smallest relevant test set first, then `npm test`, `npm run build`, and available lint/format checks.
