# Plan

## 1. Create the AI module structure

- Add `src/ai/` and a small public module surface for computer shot selection and shot-result updates.
- Keep AI board state separate from DOM rendering and expose deterministic, instance-owned state.
- Accept an injectable random-selection function so tests can control hunt behavior without modifying `Math.random` globally.

## 2. Define deterministic AI state and API

- Define the coordinates and data retained for hunt, unsunk hits, and adjacent target candidates.
- Implement `chooseNextShot` to prefer parity-based hunt candidates and reject visited or invalid coordinates.
- Return an in-bounds, unvisited coordinate in `{ row, column }` form, or throw a clear error when no valid shot remains.
- Preserve the existing coordinate model used by `boardCoordinates.js` and `gameBoard.js`.

## 3. Implement hit and sink result recording

- Implement `recordShotResult` using the existing shot result and sunk-ship information from the player board.
- On a hit, add orthogonal neighboring coordinates to the target stack in a deterministic order.
- Remove visited coordinates and out-of-bounds candidates before selection.
- On a miss, retain any active target state without switching to a different hunt/target rule unnecessarily.
- On a sink, rebuild target candidates from remaining unsunk hits so adjacent hits belonging to a different ship are recovered.

## 4. Integrate the AI into the computer turn

- Update `src/compAttackPlayer.js` to obtain shots through the AI module instead of choosing directly from `getUnvisitedCoordinates`.
- Record each attack result and whether a ship was sunk after `player.receiveAttack` completes.
- Preserve existing battle phase and turn guards, DOM guards, win handling, and player-turn handoff behavior.
- Keep each rematch or computer-game instance isolated from stale AI state.

## 5. Add deterministic AI tests

- Add focused Jest coverage for parity hunting, deterministic tie/random fallback behavior, hit target stacking, miss handling, sink rebuilding, reversal between hit directions, and adjacent ship recovery.
- Ensure repeated shots and invalid coordinates cannot be selected.
- Keep fixtures isolated and reset AI state in `beforeEach`.

## 6. Run quality gates

- Run the focused AI tests and existing Jest suite.
- Run `npm run build`.
- Run ESLint and Prettier checks on changed JavaScript and specification files.
- Resolve any failures before merge.
