# Optional AI Difficulty Validation

## Acceptance criteria

1. The start flow displays a labeled selector with `Casual` and `Tactical` options.
2. Tactical is selected by default.
3. A match without an explicit selection behaves like the current AI: target mode remains stacked for unsunk hits and hunt mode uses parity where available.
4. Casual uses a random fallback source from the existing unvisited coordinates while retaining the existing target/unsunk-hit behavior.
5. Tactical retains or improves deterministic parity and target-candidate selection.
6. Neither difficulty returns a visited or invalid coordinate.
7. If no coordinate remains, the computer selection continues to throw the existing explicit no-available-coordinates error.
8. The selected difficulty remains fixed for the match and cannot be changed in-game.
9. Player placement, repeated-shot rejection, turn transitions, sink tracking, and game-over behavior remain unchanged.

## Automated checks

- Jest resets AI state and DOM fixtures in `beforeEach`.
- AI tests use a deterministic injected random function or seeded sequence.
- Add at least one test proving Tactical uses parity hunting in a controlled state.
- Add at least one test proving Tactical continues to prioritize adjacent candidates after a hit.
- Add at least one test proving Casual differs from Tactical in a controlled random fallback case.
- Add or preserve tests proving sunk-ship candidate rebuilding and no-shot-repetition behavior.
- Add focused DOM tests for selector presence, allowed values, and Tactical default if the existing DOM test structure supports them.
- Run `npm test`.
- Run `npm run build`.

## Manual checks

- Start a match with Tactical and confirm the existing player-versus-computer flow behaves normally.
- Start a match with Casual and confirm the computer attack behavior differs in observable controlled play, without unexpected repeats or invalid attacks.
- Confirm that changing the selector while a match is running is not offered or has no effect.
- Verify the selector remains usable at normal desktop and narrow browser widths without disrupting the board.

## Merge conditions

- The implementation matches the agreed scope and leaves no unresolved behavior contrary to the requirements.
- Relevant Jest suites pass and `npm test` passes.
- `npm run build` succeeds.
- ESLint and Prettier checks pass for changed files.
- The default single-player flow is verified unchanged by tests and manual review.
- Any exact probability or weighting choice selected during implementation is documented in the final implementation or requirements update before merge.
