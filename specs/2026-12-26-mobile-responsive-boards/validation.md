# Mobile-Responsive Boards Validation

## Acceptance Criteria

1. At 375x812:

   - The document has no horizontal overflow.
   - The board shell and 10x10 grid remain fully visible or vertically reachable without horizontal scrolling.
   - Placement controls and ship/status information remain usable.
   - Existing privacy, placement, battle, and game-over states remain visible and operable.

2. At 390x844:

   - The document has no horizontal overflow.
   - Board and control sizing is no smaller or larger than needed for a compact, usable layout.
   - Both player and opponent areas stack or resize cleanly according to the active game state.
   - Safe-area-aware padding prevents content from colliding with device cutout or edge regions.

3. Board layout:

   - `.playerBoard` and `.computerBoard` are square 10x10 CSS Grid containers.
   - Each board uses fluid sizing with a bounded maximum width.
   - Board cells fill grid tracks evenly and do not introduce fixed overflow.
   - Coordinate guides align with their board within a narrow-screen layout.

4. Controls and touch behavior:

   - Board cells and primary game controls support existing click/tap behavior.
   - Interactive elements use `touch-action: manipulation` where touch behavior is directly handled.
   - Mobile status and controls use compact inline/wrapped presentation rather than horizontal page expansion.

5. Behavior preservation:
   - Computer mode remains the default.
   - Pass-and-play placement and battle flows retain privacy handoffs.
   - Active player and opponent board state is unchanged.
   - No Phase 9 or Phase 10 interaction behavior is introduced as part of this phase.

## Automated and Manual Checks

- Run `npm test` and verify the existing Jest suite passes.
- Run `npm run build` and verify a production bundle is produced successfully.
- Run the repository's available ESLint and Prettier checks on changed files and confirm no new violations or formatting drift.
- Launch the app through Webpack Dev Server and emulate 375x812 and 390x844 in a headless browser.
- At both widths, inspect placement, active battle, privacy-curtain, and game-over states.
- Record a desktop viewport, 375x812, and 390x844 viewport screenshots for comparison.
- Use a bounding-box check or browser inspection to confirm `document.documentElement.scrollWidth <= window.innerWidth`.
- Tap or click existing board and placement controls at both mobile widths to confirm no accidental page overflow or inaccessible sections.

## Merge Conditions

- All acceptance criteria pass at both required mobile viewports.
- Existing Jest tests pass.
- The production build succeeds.
- Changed files pass ESLint and Prettier.
- No established gameplay or pass-and-play privacy behavior is changed.
- Any unresolved responsive exception is documented in the implementation pull request rather than silently accepted.
