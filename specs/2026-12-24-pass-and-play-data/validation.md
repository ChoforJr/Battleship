# Phase 4 Validation

## Acceptance criteria

1. The start UI exposes `Computer` and `Two Players (Pass and Play)` choices.
2. `Computer` is selected on a clean page load.
3. Selecting the two-player mode creates two independent player-state instances.
4. A mutation to Player 1's board, fleet, shot history, or remaining ship count does not mutate Player 2's corresponding state.
5. Starting or resetting the game creates fresh board, fleet, shot, and remaining-ship state; prior state is not reused.
6. Computer mode continues to run with the existing human-versus-computer flow and does not require pass-and-play setup.
7. The implementation does not display or activate the privacy curtain, because that behavior is reserved for Phase 5.

## Automated checks

- Run Jest with:
  - `npm test -- --runInBand`
- Add focused tests for:
  - the mode default is computer
  - selecting pass-and-play produces two isolated player state instances
  - each instance receives its own board and fresh fleet
  - shot history arrays are independent
  - remaining ship counts are independent
  - reset or rematch initialization replaces mutable state
- Preserve existing Jest fixture isolation and create fresh game/board/fleet fixtures in `beforeEach`.

## Manual checks

- Load the app and confirm Computer is the preselected mode.
- Choose Two Players and confirm mode setup completes without a runtime error.
- Verify that two-player setup does not alter the existing computer-mode path.
- Reload the page and confirm state begins from the placement state with no carried-over boards, ships, shots, or sunk counts.

## Merge conditions

- All existing and added Jest tests pass.
- `npm run build` succeeds.
- Changed JavaScript and test files pass the project's lint and formatting checks.
- No unrelated roadmap phase behavior is implemented.
- The worktree contains only the intended Phase 4 source and test changes plus these spec documents.
