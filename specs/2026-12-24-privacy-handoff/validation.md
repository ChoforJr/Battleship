# Phase 5 Validation

## Acceptance criteria

1. In pass-and-play, a privacy curtain is active before the next player's board is exposed.
2. The curtain remains in place until the player invokes an explicit handoff action.
3. The active player's board is not rendered for interaction or revealing fleet details while the curtain is active.
4. Opponent board, ship, fleet, and placement details are absent from the rendered pass-and-play view before handoff completes.
5. After the explicit action, the next player's active board renders and the handoff state is cleared.
6. Placement-to-battle and battle-turn boundaries enter privacy handoff before control changes boards.
7. Computer mode does not enter or display the pass-and-play privacy curtain.
8. Starting or resetting a pass-and-play game resets privacy/handoff state and active-player visibility.

## Automated checks

- Run Jest with:
  - `npm test -- --runInBand`
- Add focused tests for:
  - pass-and-play enters privacy-handoff state at the placement-to-battle boundary
  - battle turn changes require privacy before the recipient becomes active
  - the curtain state prevents private fleet details from being rendered
  - the explicit handoff action activates the next player
  - privacy state clears after handoff
  - handoff state resets on new game or rematch
  - computer mode does not activate pass-and-play privacy state
- Preserve Jest fixture isolation and create fresh game/player/privacy fixtures in `beforeEach`.

## Manual checks

- Start a pass-and-play game and complete the current placement flow.
- Confirm a neutral curtain appears before the next player's board or battle interface becomes visible.
- Confirm no opponent ship or fleet detail is visible while the curtain is active.
- Activate the explicit handoff control and confirm only the intended player's view becomes available.
- Repeat for each pass-and-play transition and reload/reset to verify no stale privacy state remains.
- Start computer mode and confirm there is no pass-and-play privacy interruption.

## Merge conditions

- All existing and added Jest tests pass.
- `npm run build` succeeds.
- Changed JavaScript and test files pass the project's lint and formatting checks.
- Opponent fleet details are not present in the visible UI or active render path before handoff completes.
- No later roadmap placement, battle, responsive, accessibility, visual, or optional multiplayer behavior is implemented.
- The worktree contains only the intended Phase 5 source and test changes plus these spec documents.
