# Plan

## 1. Introduce explicit game phases

- Replace DOM-text-based phase checks with explicit state values for `placement`, `pass-device`, `battle`, and `game-over`.
- Update the relevant placement and battle call sites to read and update the explicit phase.
- Keep the existing single-player flow and user-facing behavior unchanged.

## 2. Make ship-placement state instance-owned

- Remove module-level mutable ship arrays from `src/addplayerShipsManual.js` and `src/addPlayerShipsRandom.js`.
- Keep placement data local to the relevant game/placement instance so repeated starts or calls do not reuse stale state.
- Verify manual and random placement still produce the expected fleets.

## 3. Share board and direction helpers

- Establish shared direction and board-boundary constants/helpers.
- Use one coordinate model for board logic, with adapters where DOM coordinates differ.
- Replace duplicated direction, bounds, or coordinate logic in the affected placement and attack paths.

## 4. Guard DOM and coordinate access

- Validate required DOM elements before using them and surface missing-element failures explicitly.
- Validate coordinates before indexing or changing board state.
- Ensure invalid input cannot create a shot, placement, or board mutation.

## 5. Bound random placement and recover clearly

- Cap random-placement retries so placement always terminates.
- Provide a bounded fallback/recovery path that only accepts a valid fleet.
- If no valid placement can be produced, expose a clear recoverable failure rather than hanging or accepting an invalid board.

## 6. Verify Phase 1 behavior

- Add focused tests for phase transitions, isolated placement state, invalid/missing inputs, and bounded placement termination.
- Run the validation gates in `validation.md` and resolve any regressions before merge.
