# Phase 5 Implementation Plan

1. **Identify pass-and-play handoff boundaries**
   - Trace the existing placement and battle state transitions and identify the earliest point in each flow where control moves to another local player.
   - Reuse the explicit player and game state established by Phase 4.
   - Keep computer-mode transitions unchanged.

2. **Add an explicit privacy-handoff state**
   - Add pass-and-play-specific state that records whether the active player's private board may be rendered.
   - Enter the handoff state after one player's placement or turn is complete and before the next player's board becomes visible.
   - Require an explicit handoff action to exit the privacy state and activate the next player.

3. **Add the privacy curtain UI**
   - Render a simple, non-game board curtain using the project's existing HTML/CSS patterns.
   - Show only neutral handoff information and the explicit reveal/continue action.
   - Guard required DOM lookups with the existing DOM helper pattern.

4. **Gate private fleet rendering**
   - Render no opponent board, ship, fleet, or placement detail while the privacy-handoff state is active.
   - Route board rendering through the active-player state so the opponent view cannot expose fleet data.
   - Use the same active-player state for placement and battle handoff boundaries without changing battle rules.

5. **Integrate placement-to-battle and battle handoff boundaries**
   - At the end of the local placement flow, require a privacy handoff before exposing the next phase.
   - Between pass-and-play battle actions, require a privacy handoff before the receiving player can view the active board.
   - Phase 5 should add only the handoff mechanics needed for the current pass-and-play flow; do not implement Player 2 placement or complete battle turn logic from later phases.

6. **Add deterministic handoff coverage**
   - Reset handoff and active-player fixtures in `beforeEach`.
   - Test entry into privacy state, rejection or omission of opponent fleet rendering, explicit reveal behavior, and active-player transition.
   - Keep tests in the existing Jest style and preserve computer-mode behavior.
