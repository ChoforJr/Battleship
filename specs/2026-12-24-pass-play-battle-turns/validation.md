# Pass-and-Play Battle Turns Validation

## Acceptance Criteria

- In pass-and-play, only the active player can attack during `GAME_PHASES.BATTLE`.
- A valid attack updates the target board and appends exactly one entry to the attacking player's shot history.
- A miss and a hit are each reported in status and are reflected in the correct player's isolated state.
- Repeated coordinates and invalid coordinates are rejected without changing turn, shot history, remaining ships, or privacy state.
- After a valid non-winning attack, the turn is handed to the other player through an explicit privacy curtain.
- Completing the handoff restores `GAME_PHASES.BATTLE` and sets the next player's turn.
- Remaining ship counts decrease only when a player ship transitions to sunk.
- After a final sinking attack, the privacy curtain is shown and the winning result is not exposed in battle state until the explicit handoff completes.
- Completing the final handoff triggers `GAME_PHASES.GAME_OVER`, identifies the winning player, and prevents another attack.
- While privacy is active, neither player's opponent fleet or battle board is exposed to the other player.
- Computer mode remains default and completes normal attacks without entering pass-device handoff.
- Switching modes or resetting/restarting a match clears stale shot history, turn, privacy, and remaining-state data.

## Automated Checks

- Unit-test pass-and-play match creation for separate boards, fleets, shot histories, and remaining counts.
- Unit-test valid hit/miss recording and repeated-shot rejection in deterministic fixtures.
- Unit-test remaining-ship counts before sinking, after a ship sinks, and after all fleet ships sink.
- Unit-test battle turn alternation and game-over winner determination.
- Unit-test `enterPrivacyHandoff` and `completePrivacyHandoff` for battle return phase and next-player turn.
- Unit-test privacy state reset on mode changes and game end.
- Unit-test existing computer-mode behavior to guard against pass-and-play regressions.
- Test the UI interaction path for an attack followed by curtain visibility, explicit handoff, board reveal, and next-turn status.
- Run `npm test`.
- Run `npm run build`.
- Run available ESLint and Prettier checks for changed JavaScript, HTML, and CSS files.

## Manual and Environment Checks

- Start a pass-and-play match, complete placement for both players, and attack through one complete match.
- Verify each attack is followed by a privacy curtain before the next player's board is visible.
- Verify Player 1 and Player 2 retain different shot histories and remaining-ship counts.
- Verify the final sinking shot shows the winner and blocks further attacks.
- Switch to computer mode and verify the existing single-player battle flow remains intact.
- Verify no stale privacy curtain or turn label remains after mode changes or a reset where reset UI exists.

## Merge Conditions

- All focused and existing Jest tests pass.
- The production build succeeds.
- Changed files pass repository lint and formatting checks.
- A complete pass-and-play match passes manual verification.
- No opponent fleet details are rendered while the privacy curtain is active.
- Invalid/repeated attacks do not mutate turn or player state.
