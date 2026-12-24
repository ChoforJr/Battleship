# Phase 6 Requirements

## Roadmap context

This specification covers Phase 6: Complete Two-Player Placement. It follows completion of Phases 1-5 and is the earliest incomplete non-optional roadmap phase.

## Agreed scope

- Support manual and random fleet placement for both pass-and-play players.
- Add Clear Board and Rotate Ship controls to the placement interface.
- Validate placement overlap, board bounds, direction, and the active placement turn for both players.
- Require both players to configure a complete valid fleet before entering battle mode.
- Preserve Computer mode as the default and leave its existing placement and battle flow unchanged.
- Preserve privacy handoff behavior established by Phase 5.

## Existing behavior and constraints

- The project uses vanilla JavaScript, HTML5, CSS3, Webpack 5, Babel, Jest, ESLint, and Prettier.
- Browser-only architecture remains in place; no framework or server is introduced.
- Per-player board and fleet state established by Phase 4 is the source of placement state.
- Board coordinates, ship length, fleet generation, and placement validation follow the existing coordinate and game-board modules.
- Explicit game phases and player turn state must be used for placement guards.
- Required DOM lookups must use the existing guarded DOM lookup pattern.
- Placement behavior should remain compatible with the existing manual and random placement modules.

## Decisions

- The placement control layout may reuse the project's existing sidebar and input patterns.
- Manual placement uses the existing ship selectors, coordinate inputs, and direction choices.
- Random placement may fill the active player's complete remaining fleet or preserve already placed ships; a clear recovery message is required if bounded placement cannot complete.
- Rotate Ship changes the direction used by manual placement and is not a permanent ship placement mutation.
- Clear Board removes only the active player's placed ships and placement coordinates, leaving match mode and the other player's state intact.
- After Player 1 completes placement, the existing privacy handoff reveals Player 2 placement setup only after the explicit handoff action.
- After Player 2 completes placement, the existing privacy flow may hand control to battle according to the current pass-and-play transition.
- Deterministic tests may inject or seed placement state where needed, but production randomness does not need a fixed result.

## Deferred work

- Shot history, battle attack turn tracking, repeated battle handoffs, and winner determination belong to Phase 7.
- Mobile responsive board sizing, touch drag/tap placement, dedicated touch targeting confirmation, 44px-target redesign, and safe-area behavior belong to Phases 8-9.
- Keyboard navigation and screen-reader support belong to Phase 10.
- Feedback, reset polish, and rematch cleanup belong to Phase 11.
- Visual redesign and broad quality gates belong to Phases 12-13.
- Online multiplayer remains Optional Phase 14.
