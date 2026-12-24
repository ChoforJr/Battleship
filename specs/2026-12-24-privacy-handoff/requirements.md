# Phase 5 Requirements

## Roadmap context

This specification covers Phase 5: Add Privacy Handoff. It follows completion of Phases 1-4 and is the earliest incomplete non-optional roadmap phase.

## Agreed scope

- Add a privacy curtain for pass-and-play only.
- Insert the curtain between placement and battle transitions.
- Insert privacy handoffs between pass-and-play battle turns as needed to prevent premature board exposure.
- Require an explicit handoff action before the next player's board is exposed.
- Prevent opponent board, fleet, ship, and placement details from rendering outside the active player's view.
- Preserve the existing computer mode and its current flow.
- Do not change battle rules or implement later visual redesign work.

## Existing behavior and constraints

- The project uses vanilla JavaScript, HTML5, CSS3, Webpack 5, Babel, Jest, ESLint, and Prettier.
- Browser-only architecture is retained; no framework or server is introduced.
- Per-player board, fleet, shot, and remaining-ship state from Phase 4 remains the source of pass-and-play state.
- Board rendering and game transitions must use the project's explicit game-state and active-player patterns.
- Missing required DOM elements must be guarded through the existing DOM lookup pattern.
- The implementation must use the least intrusive existing UI pattern for the curtain and preserve the current visual style.

## Decisions

- The exact curtain copy and visual presentation may follow existing UI patterns.
- The implementation may use a small explicit privacy-handoff state or flag; it must not infer privacy from rendered text or DOM content.
- The explicit action may be a button or equivalent control, as long as the next board remains hidden until activation.
- Handoff behavior is pass-and-play-specific and must not alter computer-mode state or transitions.

## Deferred work

- Manual and random placement controls for both local players (Phase 6).
- Clear Board and Rotate Ship controls (Phase 6).
- Complete pass-and-play battle turn tracking and winner determination (Phase 7).
- Mobile-responsive board redesign, touch-specific placement, keyboard/accessibility redesign, feedback, visual redesign, and broad quality gates (Phases 8-13).
- Online multiplayer (Optional Phase 14).
