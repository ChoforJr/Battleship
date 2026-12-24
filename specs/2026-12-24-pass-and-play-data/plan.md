# Phase 4 Implementation Plan

1. **Add mode configuration**
   - Add a start-mode selector to the existing start UI with `Computer` and `Two Players (Pass and Play)` choices.
   - Set `Computer` as the selected default and preserve the current difficulty selector behavior.
   - Route the selected mode through a small explicit mode/type in the game-state setup rather than inferring behavior from text or DOM state.

2. **Create explicit player state**
   - Add or extend a player-state factory to hold a board, fleet, shot history, remaining ship count, and turn identity.
   - Replace shared assumptions where practical with two independent state instances when pass-and-play is selected.
   - Keep the existing player-versus-computer setup as the default and ensure it still owns the human board, computer board, and AI state.

3. **Initialize and isolate fleets**
   - Create a fresh fleet for every player at game setup; do not reuse mutable ship instances.
   - Ensure each player's board and fleet are separate from the other player's board and fleet.
   - Reset shot history and remaining ship counts when a new game or rematch initializes state.

4. **Integrate mode selection safely**
   - Guard missing mode controls with the project's existing `requireElement` pattern.
   - Add mode values that do not alter the existing placement, battle, or AI APIs unless the implementation is actively in pass-and-play mode.
   - Keep this phase limited to mode selection and state establishment; do not implement the Phase 5 privacy curtain or later placement/battle features.

5. **Add deterministic unit coverage**
   - Add Jest fixtures that create fresh state in `beforeEach`.
   - Test the default computer mode, pass-and-play mode selection, independent board/fleet/shot state, and remaining-ship isolation.
   - Add or update state tests in the existing Jest style before completing the phase.

*** Add File: /home/chofor/Desktop/The Odin Project/Portfolio/19) Battleship/Battleship/specs/2026-12-24-pass-and-play-data/requirements.md
# Phase 4 Requirements

## Roadmap context

This specification covers Phase 4: Establish Pass-and-Play Data. It follows completion of Phases 1-3 and is the earliest non-optional incomplete roadmap phase.

## Agreed scope

- Add a start-mode selector with these choices:
  - `Computer`
  - `Two Players (Pass and Play)`
- Preserve `Computer` as the default mode and existing single-player flow.
- Establish isolated per-player data for pass-and-play:
  - 10x10 board
  - fleet and ship placement state
  - shot history
  - remaining ship count
- Use explicit game state or factories rather than text-based mode checks or module-level mutable state.
- Reset mutable state when starting or resetting a match.

## Existing behavior and constraints

- The project is vanilla JavaScript, HTML5, CSS3, Webpack 5, Babel, Jest, ESLint, and Prettier.
- Existing computer and player board/fleet instances must remain compatible with current placement, attack, and AI modules.
- The implementation must keep browser-only architecture and must not introduce a framework or server.
- Board coordinates use the existing board-coordinate model.
- Missing required DOM elements should fail through the existing guarded DOM lookup pattern rather than silently continuing.

## Decisions

- The exact visual presentation of the start-mode selector is open and may follow the project's existing HTML/CSS patterns.
- The exact factory and property names for player state are open; implementation should prefer small explicit exports that are directly testable.
- The mode should be represented by explicit constants or an explicit state field, not `textContent` or selector text.
- Privacy handoff, Player 2 placement, pass-and-play battle turns, and timer state are deferred to later roadmap phases.

## Deferred work

- Privacy curtain and explicit handoff actions (Phase 5).
- Manual/random placement and Clear/Rotate controls for both players (Phase 6).
- Shot history and turn handoff behavior in a two-player match (Phase 7).
- Responsive redesign, touch, keyboard, visual, and broader quality-gate work belong to later phases.

