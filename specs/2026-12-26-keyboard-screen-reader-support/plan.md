# Phase 10 Implementation Plan

1. **Add a shared board keyboard-navigation helper**
   - Add a small DOM helper that applies roving `tabindex` to a board's 100 buttons.
   - Support ArrowUp, ArrowDown, ArrowLeft, and ArrowRight without wrapping at board edges.
   - Keep one board cell in the tab sequence and move focus immediately when an arrow key is handled.
   - Prevent arrow-key scrolling only for handled navigation while leaving unrelated keys unchanged.

2. **Activate placement and attack controls with the keyboard**
   - Ensure board cells respond to Enter and Space through their existing click or activation path.
   - Reuse current placement and touch-confirmation state so keyboard activation has the same validation and double-confirmation behavior as pointer/touch use.
   - Preserve invalid-placement and already-targeted-attack guards; keyboard input must not bypass existing game-state checks.
   - Add keyboard instructions to the placement and attack help text in [src/template.html](/home/chofor/Desktop/The Odin Project/Portfolio/19) Battleship/Battleship/src/template.html).

3. **Add accessible names and board semantics**
   - Give every placement, own-board, and computer-board cell a meaningful `aria-label` containing its coordinate and current state.
   - Update labels after placement and shot results without hiding visual state.
   - Add or improve labels for mode, difficulty, random, clear, rotate, privacy, and ship-selection controls.
   - Identify board regions with suitable labels and headings so screen-reader users can distinguish the player's board and target board.

4. **Make focus and status feedback observable**
   - Add visible, high-contrast keyboard focus styles for board cells and game controls.
   - Add one polite live status region for concise phase, placement, targeting, shot, handoff, and winner announcements.
   - Reuse existing status text where useful, but avoid announcing opponent fleet details on hidden or pass-and-play privacy screens.
   - Keep privacy handoffs explicit and ensure reveal/focus behavior does not expose the opponent's board before confirmation.

5. **Extend deterministic interaction coverage**
   - Add focused Jest coverage for arrow boundaries, roving focus, Enter/Space activation, and unchanged invalid-state behavior.
   - Extend board and DOM tests to verify labels, tabindex state, and live-region updates.
   - Add pass-and-play tests for handoff announcements and reveal focus where existing DOM fixtures support it.
   - Reset all keyboard/navigation fixtures in `beforeEach`, consistent with the existing Jest conventions.

6. **Run project quality gates**
   - Run the smallest relevant Jest suites first, then `npm test`.
   - Run `npm run build`, and run available lint/format checks for changed files.
   - Perform keyboard-only placement and battle checks in a browser at 375x812 and 390x844.
   - Verify visible focus, no horizontal overflow, and meaningful screen-reader status text before merge.
