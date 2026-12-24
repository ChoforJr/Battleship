# Phase 6 Implementation Plan

1. **Map the active-player placement flow**

   - Trace the existing pass-and-play state, player-state factories, manual placement, random placement, clear/reset behavior, and privacy-handoff boundaries.
   - Keep `Computer` mode routed to the existing human player and computer placement flow.
   - Keep pass-and-play placement scoped to `playerOne` and `playerTwo` board/fleet instances.

2. **Make placement ownership explicit**

   - Add or reuse an active-player/placement-player field in the existing game-state integration.
   - Ensure manual and random placement functions receive the active player's board and fleet rather than shared module-level player state.
   - Prevent placement actions while the game is outside `PLACEMENT` or outside the active player's placement turn.

3. **Complete manual placement controls**

   - Update the existing ship controls so the active pass-and-play player can place each ship with valid start coordinate and direction.
   - Render only the active player's board and fleet details; keep the opponent's placement state hidden.
   - Report duplicate, overlap, out-of-bounds, invalid-direction, invalid-ship, and completed-fleet outcomes through existing status/error patterns.

4. **Complete random and clear placement**

   - Route the Random control to bounded placement for the active player's board and remaining fleet.
   - Add a Clear Board control that removes the active player's placed coordinates and resets all active-fleet ship placement state.
   - Ensure clearing one player does not mutate the other player's board or fleet.
   - Keep random placement bounded and provide the existing manual-placement recovery path if placement cannot complete.

5. **Add a usable rotate control**

   - Add a placement-direction toggle or Rotate Ship control to switch between horizontal and vertical manual placement.
   - Keep the existing per-ship direction selectors compatible or replace them consistently if the implementation adopts a shared direction control.
   - Ensure an invalid or stale direction cannot place a ship outside the board.

6. **Integrate both-player completion and handoff**

   - After Player 1's fleet is complete, enter the existing privacy-handoff flow before Player 2 setup is exposed.
   - Activate Player 2 as the placement owner after Player 2's handoff completes.
   - After Player 2's fleet is complete, require a valid transition to battle setup with both fleets complete.
   - Do not implement turn-by-turn attacks or winner determination in this phase.

7. **Reset placement consistently**

   - Clear recent-coordinate display and active-player placement state when a mode or placement setup is reset.
   - Preserve isolated state when switching placement between players.
   - Keep existing single-player rematch/setup assumptions compatible.

8. **Add deterministic placement coverage**
   - Reset match, board, fleet, game-state, and DOM fixtures in `beforeEach`.
   - Test manual placement, random placement, clear behavior, direction rotation, overlap, bounds, invalid direction, completed-fleet detection, and player isolation.
   - Test pass-and-play Player 1-to-Player 2 setup transitions and guard placement outside the active placement state.
   - Add or update tests in the existing Jest style and preserve computer-mode behavior.
