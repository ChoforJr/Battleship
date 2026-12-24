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

- The project uses vanilla JavaScript, HTML5, CSS3, Webpack 5, Babel, Jest, ESLint, and Prettier.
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
