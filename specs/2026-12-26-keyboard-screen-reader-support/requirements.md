# Phase 10 Requirements

## Phase and scope

This specification covers roadmap Phase 10, “Add Keyboard and Screen-Reader Support,” for the existing vanilla JavaScript Battleship application. It must preserve the established placement, computer, and pass-and-play behavior while adding equivalent keyboard and assistive-technology access.

## Agreed feature scope

- Support full placement and battle flows for keyboard, pointer, and touch users.
- Use roving `tabindex` so a board has one tab stop, with arrow keys moving focus by one cell.
- Arrow-key navigation stops at the board's top, bottom, left, and right edges; it does not wrap.
- Enter and Space activate a focused board cell using the same application event path as normal activation.
- Keep existing placement validation, shot deduplication, turn checks, touch confirmation, and pass-device privacy behavior unchanged.
- Provide descriptive labels for board cells and game controls.
- Provide visible focus styling at 44px or larger targets, consistent with the current mobile target requirement.
- Provide concise polite live-region announcements for status changes relevant to the active player.
- Include explicit keyboard guidance in existing placement and attack help text.

## Accessibility decisions

- Roving tabindex is required for each board instead of placing all 100 cells in the tab sequence.
- Movement is restricted to grid edges: left/right change the column, and up/down change the row.
- Enter and Space are both activation keys for placement and targeting.
- Existing mouse/touch behavior remains the canonical commit behavior, including the double-tap target confirmation in coarse-pointer mode.
- Status announcements use `role="status"`/`aria-live="polite"` and should be concise, with winner or required handoff states announced promptly.
- Pass-and-play privacy screens do not announce hidden opponent ship or board details.
- A dedicated instructions/help panel is not required; augment the existing visible help text.

## Project constraints and context

- Keep the existing browser-only ES6, HTML, CSS, Webpack, Babel, and Jest architecture.
- Separate shared keyboard behavior from game rules where practical.
- Reuse [src/createBoards.js](/home/chofor/Desktop/The Odin Project/Portfolio/19) Battleship/Battleship/src/createBoards.js), [src/dom.js](/home/chofor/Desktop/The Odin Project/Portfolio/19) Battleship/Battleship/src/dom.js), and [src/touchInteraction.js](/home/chofor/Desktop/The Odin Project/Portfolio/19) Battleship/Battleship/src/touchInteraction.js) rather than duplicating state or activation logic.
- Preserve explicit game phases and per-player state.
- Do not reveal opponent fleet state outside the active player's view.
- Reset any keyboard focus, pending selection, or live-region fixture state between tests.

## Explicitly deferred or out of scope

- Visual redesign or a new component system.
- Hit, miss, or sunk animations.
- Sound or haptic controls.
- A compact shot log.
- Rematch/reset polish beyond behavior needed to keep keyboard focus and live announcements stable.
- Online multiplayer.
- New browser-only dependencies or frameworks.
