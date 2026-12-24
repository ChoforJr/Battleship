# Pass-and-Play Battle Turns Implementation Plan

1. **Complete per-player battle state**
   - Preserve separate player boards, fleets, shot histories, and remaining-ship counts in `createMatchState`.
   - Add or refine pass-and-play battle state helpers so each attack records results only for the active player.
   - Ensure repeated coordinates are rejected before board state or shot history is changed.

2. **Implement deterministic turn transitions**
   - After a valid attack, update the target player's board and the attacking player's shot history.
   - Recalculate the target player's remaining-ship count from its unsunk fleet.
   - Advance the game turn to the other local player unless the target fleet is fully sunk.
   - Preserve the winning result in game state until the explicit privacy handoff completes, then transition to `GAME_PHASES.GAME_OVER` and set a clear winner.

3. **Wire privacy handoffs into battle attacks**
   - Enter `PASS_DEVICE` after every valid pass-and-play battle attack.
   - Hide both visible board areas while the privacy curtain is active.
   - On explicit handoff completion, restore battle phase and set the next player's turn when the match continues.
   - On explicit handoff completion after a winning attack, transition to game-over and present the winner without exposing fleet details.

4. **Render battle status**
   - Display the active player, the latest action result, and remaining ship counts for both pass-and-play players.
   - Add or update a concise shot history for the active player's attacks without changing computer-mode status.
   - Remove stale status, hidden-board state, or turn labels when battle or privacy state changes.

5. **Preserve existing mode behavior**
   - Keep computer mode as the default and leave placement, random placement, and computer AI flows intact.
   - Reuse the existing explicit state constants and privacy-handoff module rather than adding parallel phase logic.
   - Reset battle state, shot history, privacy state, and turn state through the existing rematch or mode-change path where applicable.

6. **Add focused pass-and-play tests**
   - Extend deterministic Jest fixtures for player state and game-state transitions.
   - Cover attack history, ship-count changes, repeated shots, handoff completion, turn alternation, and win detection.
   - Keep browser interaction assertions focused on pass-and-play battle UI and privacy hiding.

7. **Run merge validation**
   - Run the Jest suite and production build.
   - Run available lint and formatting checks on changed files.
   - Complete a manual pass-and-play match and verify that no opponent fleet or stale turn state is exposed.
