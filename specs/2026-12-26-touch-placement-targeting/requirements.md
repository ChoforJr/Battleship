# Phase 9 Requirements

## Goal

Add reliable touch interaction for Battleship ship placement and battle targeting while preserving the existing computer and pass-and-play flows. Phase 9 is complete when touch users can place ships and confirm attacks with clear gestures, rotate ships explicitly, and use targets and controls without accidental activation or undersized targets.

## Inferred roadmap scope

- Replace hover-only previews with tap or drag selection.
- Add explicit touch targeting confirmation.
- Add a dedicated Rotate toggle.
- Enforce 44px minimum interactive targets.

## Agreed decisions

- Placement uses drag-and-drop; tapping a ship and then a valid board cell places it immediately as a fallback.
- Battle targeting on touch/coarse-pointer devices uses a selected-cell preview followed by a second tap on that cell to fire.
- Fine-pointer desktop clicking may remain a compatible direct attack path, while the shared game-state guards prevent invalid or repeated actions.
- The existing `.rotateShip` control remains the dedicated Rotate toggle and updates between Horizontal/Vertical orientation.
- The old coordinate and direction dropdown placement controls are removed and replaced by a draggable ship palette.
- Existing 10x10 CSS Grid, board sizing, safe-area padding, pass-and-play privacy, and computer-mode default behavior remain in scope for preservation.

## Constraints and context

- Use the existing Vanilla JavaScript, HTML5, CSS3, Webpack, Babel, Jest, ESLint, and Prettier stack.
- Keep interaction code separate from or adjacent to existing DOM adapters without introducing a framework or server.
- Respect explicit game states and turn ownership in `src/gameState.js`.
- Use the existing board coordinate model and ship validation rather than duplicating placement rules.
- Reuse current DOM classes and board rendering where practical.
- Use `touch-action: manipulation` and minimum 44px targets.

## Included work

- Touch/coarse-pointer placement and target selection.
- A second-tap confirmation for touch attacks without a separate confirmation control.
- Dedicated Rotate toggle state and preview updates.
- Reset of pending interaction state across board clear and handoff.
- Responsive target sizing and accidental-activation protection.
- Focused Jest and headless-device verification.

## Deferred or out of scope

- Online multiplayer and WebSocket work.
- Keyboard arrow navigation and additional assistive markup beyond the existing touch controls.
- Hit, miss, sink animations and sound or haptic settings.
- Shot-log and rematch redesign.
- Visual redesign and visual-theme changes.
- Continuous pointer capture or free-form drag as a replacement for the existing game rules.

## Assumptions

- Device emulation is sufficient for headless mobile validation of pointer behavior.
- “44px minimum” refers to CSS pixels and applies to controls and board cells that accept player actions.
- Drag-and-drop is the primary placement interaction; tapping a ship and valid cell is the fallback.
- A second tap on a selected touch target is the attack confirmation gesture.
