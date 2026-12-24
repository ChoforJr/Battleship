# Phase 6 Validation

## Acceptance criteria

1. In pass-and-play mode, Player 1 can manually or randomly place a complete valid fleet.
2. Completing Player 1's fleet opens the existing privacy handoff and does not expose Player 2's or Player 1's placement details until the handoff state is ready.
3. After explicit handoff, Player 2 can manually or randomly place a complete valid fleet on an independent board and fleet.
4. Clear Board removes every placed coordinate and resets every ship's `notAdded` placement state for the active player only.
5. Rotate Ship changes the shared or selected placement direction and a subsequent placement uses that direction.
6. Overlap is rejected and leaves neither the existing fleet nor the active player's board in a partially added state.
7. Any placement reaching outside the 10x10 board is rejected.
8. Invalid directions and invalid ship states are rejected without mutating board or fleet state.
9. Placement actions are rejected outside the placement phase or while control belongs to the wrong player.
10. Battle mode is entered only after both pass-and-play players have complete, valid fleets.
11. Computer mode retains the existing default, manual/random placement, and battle flow.

## Automated checks

- Run targeted Jest coverage for the game-board, fleet, player-state, game-state, and placement modules.
- Add deterministic tests in fresh `beforeEach` fixtures for:
  - Manual placement on both pass-and-play players
  - Random placement on both pass-and-play players
  - Complete-fleet detection
  - Clear-board isolation
  - Horizontal/vertical rotation
  - Overlap, bounds, invalid direction, and invalid ship state
  - Placement guards outside active placement state
  - Player 1/Player 2 placement ownership and handoff transition
- Run existing mode and privacy-handoff tests to verify no computer-mode or privacy regression.
- Verify no module-level mutable placement state is introduced.

## Commands

- `npm test -- --runInBand`
- `npm run build`
- Run the project's configured ESLint check for changed JavaScript files.
- Run Prettier checks or formatting for changed JavaScript, HTML, CSS, and Markdown files using project conventions.

## Manual checks

- Select Two Players (Pass and Play), place Player 1's fleet, and confirm the privacy handoff appears before Player 2 setup.
- Complete Player 2's fleet manually and confirm battle begins only when both fleets are complete.
- Place ships randomly for either player and continue manual placement if random placement reports that bounded placement could not complete.
- Clear a player's board and verify the other player's board remains unchanged.
- Attempt overlap, out-of-bounds placement, and placement with an invalid or stale turn, then verify the board/fleet are unchanged.

## Merge conditions

- The feature branch has no unrelated file changes.
- The complete pass-and-play placement flow works for both local players.
- Automated tests cover overlap, bounds, direction, clear/rotate behavior, turn guards, and player isolation.
- Computer mode and existing privacy behavior remain unchanged.
- `npm test -- --runInBand`, production build, ESLint, and Prettier checks pass.
- The implementation does not include Phase 7 battle-turn behavior or later responsive, accessibility, visual, or reset work.
