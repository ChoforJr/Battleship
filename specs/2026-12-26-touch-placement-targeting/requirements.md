# Phase 9 Requirements

## Goal

Add reliable touch interaction for Battleship ship placement and battle targeting while preserving the existing computer and pass-and-play flows. Phase 9 is complete when touch users can preview and confirm placement or an attack, rotate ships explicitly, and use targets and controls without accidental activation or undersized targets.

## Inferred roadmap scope

- Replace hover-only previews with tap or drag selection.
- Add explicit touch targeting confirmation.
- Add a dedicated Rotate toggle.
- Enforce 44px minimum interactive targets.

## Agreed decisions

- Placement will support tap/drag preview selection and a dedicated confirmation action. Drag behavior may be implementation-defined so that an orderly tap flow remains available.
- Battle targeting on touch/coarse-pointer devices will use a selected-cell preview followed by Confirm Shot.
- Fine-pointer desktop clicking may remain a compatible direct attack path, while the shared game-state guards prevent invalid or repeated actions.
- The existing `.rotateShip` control remains the dedicated Rotate toggle and updates between Horizontal/Vertical orientation.
- Existing coordinate dropdown placement remains available and is not removed.
- Existing 10x10 CSS Grid, board sizing, safe-area padding, pass-and-play privacy, and computer-mode default behavior remain in scope for preservation.

## Constraints and context

- Use the existing Vanilla JavaScript, HTML5, CSS3, Webpack, Babel, Jest, ESLint, and Prettier stack.
- Keep interaction code separate from or adjacent to existing DOM adapters without introducing a framework or server.
- Respect explicit game states and turn ownership in `src/gameState.js`.
- Use the existing board coordinate model and ship validation rather than duplicating placement rules.
- Reuse current DOM classes and board rendering where practical.
- Use `touch-action: manipulation` and minimum 44px targets.

## Included work

- Touch/coarse-pointer placement preview and confirmation.
- Pending-target confirmation for touch attacks.
- Dedicated Rotate toggle state and preview updates.
- Reset of pending interaction state across board clear and handoff.
- Responsive target sizing and accidental-activation protection.
- Focused Jest and headless-device verification.

## Deferred or out of scope

- Online multiplayer and WebSocket work.
- Keyboard arrow navigation and assistive markup beyond the existing touch/confirmation controls.
- Hit, miss, sink animations and sound or haptic settings.
- Shot-log and rematch redesign.
- Visual redesign and visual-theme changes.
- Continuous pointer capture or free-form drag as a replacement for the existing game rules.

## Assumptions

- Device emulation is sufficient for headless mobile validation of pointer behavior.
- “44px minimum” refers to CSS pixels and applies to controls and board cells that accept player actions.
- Tap preview is the primary touch interaction; drag can be offered only when it can reuse the same confirmation and validation state safely.
