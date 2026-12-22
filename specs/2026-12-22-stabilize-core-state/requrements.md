# Requirements

## Scope

This feature specification covers Phase 1, **Stabilize Core State**, from [the roadmap](../roadmap.md). It includes all five Phase 1 items:

- Use explicit game phases instead of checking rendered text.
- Remove module-level mutable ship arrays from manual and random placement.
- Share direction, bounds, and coordinate helpers.
- Guard required DOM queries and invalid coordinate access.
- Bound random-placement retries and provide a defined recovery path.

No new game mode, AI difficulty, online service, UI redesign, framework, or runtime is in scope. Preserve the existing browser-only, vanilla JavaScript architecture and single-player experience.

## Decisions

- Represent phases explicitly as `placement`, `pass-device`, `battle`, and `game-over`; DOM text is presentation, not game state.
- Keep mutable placement data scoped to the game or placement operation rather than shared at module level.
- Use shared board/direction helpers and explicit coordinate adaptation rather than duplicating coordinate assumptions.
- Invalid coordinates must not mutate board state or be treated as valid actions. Missing required DOM elements must produce an explicit failure, not a silent fallback.
- Random placement must have a finite retry bound. Its fallback must remain bounded and validate the complete fleet; if no valid fleet can be produced, stop and provide a clear recovery path. Never hang or accept an invalid fleet.
- Keep externally observable single-player behavior intact except for explicitly surfaced failures where the old flow could silently fail or hang.

## Context

- [Mission](../mission.md) prioritizes clarity, reliability, predictable game state, and completing the current player-versus-computer experience before expanding scope.
- [Tech stack](../tech-stack.md) calls for vanilla JavaScript, separated game rules where practical, shared board helpers, guarded DOM access, and Jest coverage.
- Relevant current modules include `src/addplayerShipsManual.js`, `src/addPlayerShipsRandom.js`, `src/gameBoard.js`, and `src/compAttackPlayer.js`.
- `package.json` defines `npm test` and `npm run build`; it does not define dedicated lint or formatting scripts.
