# Requirements

## Feature scope

Implement Phase 2 of the roadmap: Upgrade Computer AI for the existing single-player Battleship flow.

The implementation will:

- Add a dedicated `src/ai/` module structure.
- Implement parity-based `chooseNextShot`.
- Implement hit recording and deterministic orthogonal target stacking in `recordShotResult`.
- Rebuild target candidates from unsunk hits after a ship sinks.
- Add deterministic Jest coverage for hunt, hit reversal, and adjacent ship recovery.
- Preserve the existing computer-mode behavior and browser-only architecture.

## Decisions and context

- AI state will be instance-owned and separate from DOM presentation.
- Random selection will be injectable for deterministic tests.
- The hunt phase will use parity-based candidate filtering while retaining an existing-random fallback only where parity candidates are exhausted.
- Target state will contain unsunk hit coordinates and candidate orthogonal neighbors.
- Neighbor candidates will use a deterministic order, and visited or out-of-bounds coordinates will be filtered.
- Shot-result integration will use the existing `gameBoard.receiveAttack` result contract: `"hit"`, `"miss"`, or an existing invalid/repeated result guard.
- Sink data will come from existing board state, such as the board's sunk-ship count or the attacked ship state when the implementation can expose it without changing established behavior.
- The project remains a Vanilla JavaScript ES6+, Webpack 5, Jest, ESLint, Prettier, and browser-only application.
- Existing battle guards, DOM error handling, win detection, and turn transitions remain intact.

## Deferred or out of scope

- Casual/Tactical difficulty selection is deferred to Phase 3.
- Random fallback weighting, heatmap weighting, or other difficulty behavior is deferred.
- Pass-and-play state and handoffs are deferred to later roadmap phases.
- Mobile touch, responsive board work, accessibility, visual redesign, and final quality-gate work are deferred.
- The roadmap and implemented single-player behavior will not be changed as part of this feature.

## Relevant existing behavior

- `src/compAttackPlayer.js` currently chooses a random unvisited coordinate for the computer.
- `src/gameBoard.js` tracks visited coordinates and exposes hit/miss results; it also tracks sunk ships.
- `src/boardCoordinates.js` contains shared coordinate, bounds, and direction helpers.
- `src/gameState.js` owns the battle phase and turn state.
- The implementation must integrate with these modules rather than introducing a separate runtime or gameplay architecture.
