# Phase 12 Implementation Plan

1. **Audit current UI contracts and establish the design system**
   - Inventory existing screens, states, class/id hooks, ARIA attributes, focus order, and test requirements across `src/template.html`, `src/style.css`, `src/dom.js`, `src/createBoards.js`, `src/index.js`, and the touch/keyboard/feedback/privacy modules.
   - Identify selectors and DOM assumptions referenced by JavaScript and Jest tests so visual markup changes do not break behavior or coverage.
   - Define naval tactical console tokens for color, typography, spacing, surfaces, borders, radii, shadows, z-index layers, status colors, and motion durations/easing.
   - Specify semantic component styles for buttons, selects, toggles, panels, boards, cells, ship palette items, HUD/status chips, shot log entries, dialogs/overlays, and focus states.

2. **Build the visual foundation and responsive shell**
   - Refactor base styling around CSS custom properties and a coherent dark navy command-deck background with sonar/radar surface treatment.
   - Use built-in system font stacks and inline SVG/CSS iconography only; avoid network assets and runtime dependencies.
   - Create the desktop command-deck layout with a clear header/status area, side-by-side board area, and persistent side HUD/control region.
   - Implement mobile focus-and-switch layout: one active board, segmented board switch, compact/collapsible HUD/status, safe-area padding, and no horizontal overflow.
   - Preserve/restore visible focus styles, minimum 44px interactive targets, and readable contrast in the base layer.

3. **Redesign start, controls, and placement workspace**
   - Restyle the mode selector, AI difficulty selector, and Sound/Haptic preference toggles as consistent tactical controls with clear selected/disabled/off states.
   - Redesign the Add Ships area: ship palette cards with ship names/lengths and selection/dragging states, Random, Clear Board, and Rotate Ship actions, and concise placement instructions.
   - Restyle placement help, ships-info reference, and status/condition messaging with stronger hierarchy without hiding required information.
   - Preserve drag/tap placement, keyboard placement, selection indicators, and touch-specific placement affordances.

4. **Redesign privacy handoff and battle composition**
   - Style the privacy curtain as a deliberate full-attention handoff state with active-player context, clear "pass the device" framing, and a prominent reveal action.
   - Verify no opponent fleet state is visually exposed behind or before the curtain is dismissed.
   - Compose battle mode around the active target board and own fleet board: desktop shows both with a persistent HUD; mobile uses the segmented switch to focus the active board and keeps the compact status/HUD reachable.
   - Define active-player, turn, condition, and remaining/sunk-ship indicators with consistent component styling.

5. **Redesign boards, HUD, shot log, feedback, game over, and rematch**
   - Style the 10x10 grids, coordinate guides, water cells, ship cells, hover/preview, selected, confirmed target, miss, hit, and sunk states using the tactical palette with clear non-color-only cues where practical.
   - Add a restrained visual treatment for hit, miss, sunk, and shot effects that remains short, non-blocking, and compatible with existing feedback preferences.
   - Restyle the shot log, empty state, and status/condition/result announcements as compact console panels readable on mobile.
   - Style the game-over/winner state and Play Again/rematch action with clear visual hierarchy.
   - Replace visually inconsistent remnants from the current styles with component-aligned styles; remove dead or superseded CSS.

6. **Implement tactical motion and accessibility safeguards**
   - Add short sonar/grid pulse, sunk reveal, handoff, and panel transition effects with consistent timing.
   - Ensure `prefers-reduced-motion` removes or neutralizes meaningful motion while keeping state changes understandable.
   - Verify contrast, focus visibility/order, labels, status announcements, 44px targets, and keyboard operation across redesigned components.
   - Confirm motion, color, and icons do not obscure state or block the next action.

7. **Add Playwright screenshot tooling and capture major states**
   - Add Playwright as dev-only tooling with a documented npm script/configuration to serve the built app and drive deterministic flows through the local UI.
   - Add scripted capture coverage for major states: start/mode selection, placement, touch placement/targeting, privacy handoff, battle with hit/miss/sunk feedback and shot log, game over, and rematch.
   - Capture desktop plus 375x812 and 390x844 viewports; store comparison artifacts in a consistent documented output location without affecting the production bundle.
   - Use the captures to compare major states, check for horizontal overflow or clipped controls, and remove any remaining visually generic styling.

8. **Run quality gates and finalize**
   - Run focused Jest tests for touched modules, then the full `npm test` suite.
   - Run `npm run build` and confirm the production bundle does not include Playwright.
   - Run ESLint and Prettier checks on changed files.
   - Run Playwright captures and review all major states at desktop, 375x812, and 390x844.
   - Complete the manual checklist for keyboard, focus, contrast, touch targets, reduced motion, privacy, and existing gameplay behavior; fix regressions before considering the phase ready.
