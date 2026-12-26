# Phase 12 Validation

## Acceptance criteria

1. Every local state uses the cohesive naval tactical console theme: start/mode selection, placement, touch controls, privacy handoff, battle, HUD/status, shot log, dialogs, game over, and rematch.
2. Desktop presents two boards in a clear command-deck composition with persistent status/controls; mobile presents one focused active board with a segmented board switch and compact/collapsible HUD/status.
3. Boards, ships, cells, coordinate guides, water, hit, miss, sunk, selected, hover, disabled, and focus states have consistent, distinct, high-contrast styling.
4. Buttons, selects, toggles, dialogs, overlays, shot log entries, and HUD panels share a consistent component style with clear hierarchy.
5. No runtime network fonts/icons or new runtime dependency is introduced; game assets are system fonts and inline/CSS/SVG graphics.
6. Layouts are usable without horizontal page scrolling at 375x812 and 390x844, and all interactive targets remain at least 44px.
7. Hit, miss, sunk, handoff, and transition motion is restrained and non-blocking; `prefers-reduced-motion` produces no meaningful motion.
8. Keyboard focus is visibly styled, keyboard navigation/activation remains operable, and existing `aria-label`s and status/live announcements remain meaningful.
9. Text, controls, board states, and status indicators maintain strong contrast, and state is not communicated by color alone where practical.
10. Opponent fleet state is never visible before the pass-and-play privacy handoff is completed.
11. Existing gameplay and accessibility behavior remains unchanged: placement modes and controls, rotate/clear, touch double-tap confirmation, difficulty, AI behavior, shot validation, sink/win detection, feedback toggles, shot log, and rematch cleanup.
12. Playwright dev tooling and scripted captures cover the major states at desktop and the required mobile viewports, and captures confirm removal of leftover generic/"lame" styling.
13. The production build does not include Playwright or external runtime asset dependencies.

## Automated checks

- Run `npm test`; all existing deterministic tests for placement, touch, keyboard, feedback, privacy, pass-and-play turns, AI, and rematch must pass without weakening coverage.
- Add or update Jest tests only where presentational DOM/class changes require equivalent assertions; keep tests isolated and deterministic.
- Run `npm run build`; production output must succeed and must not bundle Playwright.
- Run ESLint and Prettier checks on changed files and resolve all issues.
- Add and run Playwright screenshot capture script(s) covering:
  - Start/mode selection and controls.
  - Manual placement and ship palette/selection states.
  - Random placement and touch targeting/confirmation states.
  - Privacy handoff curtain before reveal.
  - Battle with shot log and hit/miss/sunk states.
  - Game over and rematch states.
  - Desktop viewport plus 375x812 and 390x844 mobile viewports.
- Confirm scripted captures are deterministic enough to compare and do not require network access.

## Manual and browser checks

- Compare desktop, 375x812, and 390x844 screenshots for all major states and verify visual hierarchy, alignment, spacing, typography, contrast, and component consistency.
- Confirm no horizontal page scrolling, clipped boards, overlapping controls, or off-screen active-board content at 375x812 and 390x844.
- Verify keyboard-only placement and attacks using arrow keys and Enter/Space, including visible focus and focus order through mode, difficulty, feedback, placement, board-switch, privacy, and rematch controls.
- Verify screen-reader labels and status announcements for board cells, controls, handoffs, results, and game over.
- Verify interactive controls and board cells remain at least 44px and touch actions (tap placement, rotate, two-tap targeting/confirm) still work.
- Verify reduced-motion mode removes meaningful animation and feedback remains clear and non-blocking.
- Verify pass-and-play hidden fleet state stays hidden until the handoff action is activated.
- Verify computer and pass-and-play flows, rematch, AI difficulty, sound/haptic toggles, and shot log remain behaviorally unchanged.
- Review captures side by side with the pre-redesign UI and confirm no visually inconsistent generic styling remains.

## Merge conditions

- `npm test` passes.
- `npm run build` succeeds.
- ESLint and Prettier checks pass for all changed files.
- Playwright tooling and screenshot capture script run successfully and produce captures for desktop, 375x812, and 390x844 major states.
- Screenshot comparison and the manual checklist pass with no unresolved visual, overflow, contrast, focus, keyboard, touch, privacy, or reduced-motion issues.
- No gameplay/state regressions or runtime dependency changes are introduced.
- The Phase 12 exit check is met: the complete game presents a deliberate, polished naval tactical console identity across desktop and mobile without changing established behavior or accessibility.
