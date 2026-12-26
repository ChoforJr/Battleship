# Phase 11 Implementation Plan

1. **Map the feedback and reset surfaces**
   - Trace the existing attack, sink, privacy, mode-change, and game-over flows in `src/index.js`, `src/createBoards.js`, `src/compAttackPlayer.js`, `src/playerState.js`, and `src/gameState.js`.
   - Identify the smallest shared state/API needed for result feedback, preferences, shot history, timers, and rematch cleanup.
   - Preserve existing placement, touch, keyboard, pass-and-play, and AI behavior while deciding where feedback hooks belong.

2. **Add restrained combat feedback**
   - Add CSS classes or data attributes for hit, miss, and sunk result states without changing board colors or turn rules.
   - Keep animations short, non-blocking, and interruptible; prefer a one-shot effect on the affected cell and a subdued status emphasis for sunk ships.
   - Respect `prefers-reduced-motion` with no meaningful motion for users who request reduced motion.
   - Add automated or browser-level checks that feedback updates the correct cell/result and never prevents the next valid action.

3. **Add muted-safe sound and haptic preferences**
   - Add compact Sound and Haptic controls in the existing control area, with both preferences disabled by default.
   - Implement sound through browser-supported APIs only, with a short no-autoplay initialization path and graceful fallback when audio is unavailable or blocked.
   - Use haptic feedback only where `navigator.vibrate` is supported and keep calls short and non-essential.
   - Ensure toggles are keyboard operable, labeled, at least 44px targets, and announced consistently through existing status patterns.
   - Add tests for preference state, unsupported APIs, and feedback suppression when a toggle is off.

4. **Add a compact shot log**
   - Add a compact, bounded in-UI event log for recent shots and sunk outcomes.
   - Record attacker, result, and coordinates in a format that is concise and readable on desktop and mobile.
   - Keep log entries synchronized with the active match and isolated per player/history where appropriate.
   - Expose meaningful text for screen readers without creating an excessive live-region announcement stream.
   - Cover log updates, ordering, limits, and privacy behavior with deterministic tests.

5. **Create complete rematch/reset cleanup**
   - Replace reload-only game-over instructions with an explicit Rematch or Play Again action.
   - On rematch, recreate or reset player boards and fleets, shot histories, sunk counters, pending touch selections, privacy state, timers, AI state, and game state.
   - Reset the preferred game mode consistently with the existing defaults or preserve an explicitly chosen mode according to the implementation conventions established in this phase.
   - Ensure sound/haptic preference controls remain user preferences if no separate reset requirement is added; gameplay match data must not leak into the next match.
   - Add deterministic tests for rematch from computer and pass-and-play games, including a second placement or battle start.

6. **Verify responsive, accessible, and quality behavior**
   - Run focused Jest tests first, then the complete test suite.
   - Exercise placement, hit, miss, sunk, privacy handoff, winner, and rematch flows at 375x812 and 390x844.
   - Verify keyboard focus, Enter/Space activation, aria labels, status announcements, reduced-motion styling, 44px targets, and no horizontal overflow.
   - Run the production build, ESLint/Prettier checks for changed files, and inspect final UI state for obvious generic or obstructive feedback.
