# Pass-and-Play Battle Turns Requirements

## Selected Roadmap Phase

Implement Phase 7, “Add Pass-and-Play Battle Turns,” as the earliest incomplete non-optional roadmap phase.

## Feature Goal

Complete a reliable two-player pass-and-play battle loop for local players. A player may attack only during their turn, the attack result and shot history must update their isolated state, privacy must be restored between attacks, and the match must end when one player's fleet has no remaining ships.

## In Scope

- Track shot history and remaining ship counts independently for Player 1 and Player 2.
- Reject duplicate or invalid battle attacks.
- Alternate `PLAYER` and `COMPUTER` turn values used by the existing state model for pass-and-play Player 1 and Player 2.
- Enter the existing privacy-handoff state after every valid pass-and-play attack.
- Require an explicit privacy-handoff action before revealing the next player's battle board.
- Keep opponent fleet information hidden while the privacy curtain is active.
- Update remaining-ship counts after hits and sink events.
- Determine the winner from remaining ship counts and move to `GAME_PHASES.GAME_OVER`.
- Show concise active-player, attack-result, remaining-ship, and shot-history status.
- Add deterministic automated coverage for turn transitions and pass-and-play match outcomes.
- Preserve computer mode as the default and preserve existing placement behavior.

## Existing Context and Constraints

- The project uses vanilla JavaScript, HTML, CSS, Webpack, Jest, and ESLint/Prettier.
- Existing game state uses explicit `placement`, `pass-device`, `battle`, and `game-over` phases.
- Existing pass-and-play state creates separate boards, fleets, and shot histories through `createMatchState`.
- Existing `enterPrivacyHandoff` and `completePrivacyHandoff` helpers govern explicit privacy transitions.
- Existing privacy-handoff UI hides board areas and requires a handoff action.
- Browser-only, framework-free architecture must be preserved.
- Test state must be isolated in `beforeEach`; AI behavior and random placement must remain deterministic where tests require it.

## Decisions

- The pass-and-play turn loop is more important than new visual themes or additional battle presentation.
- Shot history and remaining ships should be concise, readable status rather than a large log or modal.
- A privacy curtain follows every valid battle attack, including the final attack before game-over.
- For a winning attack, retain the result through privacy handoff and enter clear game-over state only after that explicit handoff completes.
- Computer mode may continue to use its existing attack flow and must not receive pass-and-play handoffs.
- Invalid repeated coordinates must not consume a turn or create a privacy handoff.

## Deferred or Out of Scope

- Online multiplayer, rooms, reconnect handling, and server-authoritative validation.
- New AI difficulty behavior.
- Phase 8 mobile responsive work.
- Phase 9 touch interaction redesign.
- Phase 10 keyboard/screen-reader implementation beyond preserving existing behavior.
- Phase 11 animations, sound, haptics, shot-log expansion, or full rematch UI unless already required to support turn reset.
- Phase 12 visual redesign.
- Additional board status or visualizations beyond concise pass-and-play battle state.
