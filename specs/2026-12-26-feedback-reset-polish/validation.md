# Phase 11 Validation

## Acceptance criteria

1. A hit, miss, or sunk result produces a visibly restrained result effect on the affected board state.
2. The effects complete or can be interrupted without blocking the next placement or attack action.
3. `prefers-reduced-motion` produces no meaningful animation.
4. Sound and Haptic toggles are both off by default and have 44px or larger targets.
5. Turning sound off suppresses sound output; turning haptic off suppresses vibration calls.
6. Unsupported audio or vibration APIs do not cause errors or interrupt play.
7. The shot log shows concise recent shot coordinates and outcomes in chronological order.
8. The shot log is bounded, readable on mobile, and does not expose hidden fleet state in privacy handoffs.
9. A game-over state exposes an explicit rematch/play-again action rather than relying on page reload.
10. Rematch resets boards, fleets, shot histories, remaining/sunk ship state, pending touch selections, privacy state, timers, AI state, and game phase as applicable.
11. Rematch works from both computer and pass-and-play matches.
12. Existing gameplay, touch, keyboard, privacy, and AI behavior remains unchanged.

## Automated checks

- Add Jest fixtures in `beforeEach` for feedback preferences and match/reset state.
- Test hit, miss, and sunk feedback dispatch or state updates for one-shot, non-blocking behavior.
- Test sound and haptic preference state, unsupported APIs, and off-state suppression.
- Test shot log append, result formatting, chronological order, privacy-safe content, and bounded limits.
- Test rematch cleanup for both game modes, including recreated independent player state and reset AI state.
- Retain deterministic tests for placement, overlap, attacks, sink detection, and pass-and-play transitions.
- Use existing Jest and ESLint configuration; configure test globals if required.

## Manual and browser checks

- Verify placement, hit, miss, sunk, privacy handoff, game-over, and rematch states at 375x812.
- Verify the same major states at 390x844.
- Confirm no horizontal overflow and that boards and controls remain usable.
- Confirm keyboard-only placement and attacks using arrow keys and Enter/Space.
- Confirm focus visibility, control and board cell aria labels, and meaningful status announcements.
- Confirm reduced-motion behavior and that feedback is not distracting or obstructive.
- Capture no required redesign screenshots in this phase.

## Merge conditions

- `npm test` passes.
- `npm run build` succeeds.
- ESLint and Prettier checks pass for changed files.
- Existing supported gameplay flows remain intact.
- The phase exit check is met: feedback does not block play and rematch returns to a fully clean state.
