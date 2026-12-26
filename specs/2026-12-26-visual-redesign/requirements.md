# Phase 12 Requirements

## Roadmap context

This specification covers Phase 12, "Redesign the Visual Experience," from `specs/roadmap.md`. Phases 1 through 11 are complete, including state cleanup, AI, pass-and-play, mobile responsiveness, touch targeting, keyboard/screen-reader support, and feedback/reset polish. Phase 12 precedes the non-optional Phase 13 quality gates; Optional Phase 14 online multiplayer remains deferred.

The redesign must preserve the mission's clarity, accessibility, reliability, progressive-scope, and polish principles. It must not change established gameplay, state, or accessibility behavior.

## Feature goal

Replace the current default styling with a cohesive, intentionally art-directed **naval tactical console** visual identity across every local game state, on both desktop and mobile, while keeping the game behavior, accessibility, and responsive usability intact.

## Included scope

- A complete visual system: color palette, typography, spacing, borders/surfaces, iconography, component states, and motion language.
- Redesigned start/mode-selection area, placement workspace, ship palette and placement controls, privacy handoff curtain, battle boards, HUD/status area, shot log, dialogs, feedback states, game-over state, and rematch action.
- Desktop composition with two boards visible side by side and a persistent command-style HUD.
- Mobile composition with a focused single active board, a segmented board switch, and a compact or collapsible HUD/status area so the active board stays usable above the fold.
- Board, ship, cell, water, hit, miss, sunk, selected, disabled, hover, focus, and confirmation states styled consistently.
- Restrained tactical motion for shots, sunk ships, handoffs, and panel transitions.
- Playwright-based development tooling and scripted screenshot capture/comparison for major states at desktop and the required mobile viewports.
- Removal of leftover visually generic or "lame" styling from the existing `src/style.css` and template structure.

## Decisions

- **Visual direction:** Naval tactical console — dark navy command-deck surfaces, sonar/radar grid treatment, cyan and amber status accents, monospace coordinate typography, and deliberate high-contrast hierarchy.
- **Screen coverage:** All local screens and states are in scope: start/mode selection, difficulty and feedback controls, manual and random placement, rotate/clear controls, touch placement/targeting, privacy handoff, battle, shot log, status/condition, game over, and rematch.
- **Responsive composition:** Desktop uses a side-by-side command deck. Mobile uses focus-and-switch: one active board at a time with a segmented board switch and compact/collapsible status/HUD, rather than simply shrinking the desktop layout.
- **Assets and dependencies:** Use built-in browser capabilities only for the game UI: system font stacks, CSS-drawn/inline SVG graphics and icons, and no runtime network fetches or new runtime dependencies. Playwright is permitted only as dev/test tooling for screenshot verification.
- **Implementation boundary:** Visual refactoring of HTML, CSS, classes, and presentational helpers is allowed. Gameplay logic, game state, turn order, validation, timers, AI behavior, privacy rules, selectors required by existing tests, keyboard behavior, and ARIA contracts must remain equivalent.
- **Motion:** Use short, restrained tactical motion such as sonar/grid pulses, sink reveals, and subtle panel transitions. `prefers-reduced-motion` must suppress meaningful motion.
- **Screenshot verification:** Add Playwright tooling and scripted captures for major states across desktop and 375x812/390x844 viewports, then compare captures to confirm visual consistency and removal of generic styling.
- **Merge gates:** Full visual and code gates apply: Jest tests, production build, ESLint/Prettier checks for changed files, Playwright captures, manual viewport/keyboard/contrast/touch/reduced-motion checks, and screenshot comparison.

## Constraints

- Keep the existing vanilla JavaScript, CSS, HTML, Jest, webpack, and browser-only architecture. Do not introduce a UI framework, runtime library, server, or external asset CDN.
- Playwright must not enter the production bundle or alter runtime behavior.
- Preserve all existing interactive behavior, including manual and random placement, Clear Board, Rotate Ship, drag/tap placement, touch two-tap targeting/confirmation, keyboard arrow navigation and Enter/Space activation, difficulty selection, pass-and-play privacy, feedback toggles, shot log, and rematch.
- Preserve meaningful `aria-label`s, live/status announcements, semantic controls, and visible keyboard focus.
- Maintain strong contrast for text, board states, controls, and status feedback.
- Keep interactive targets at least 44px and maintain boards and controls usable without horizontal page scrolling at 375x812 and 390x844.
- Keep opponent fleet details hidden outside the active player's view during privacy handoffs.
- Respect reduced-motion preferences and keep feedback non-blocking.
- Do not modify `specs/roadmap.md` or mark Phase 12 complete as part of this spec work.

## Deferred or out of scope

- Gameplay, balance, rule, turn-flow, AI, or state-machine changes.
- New game modes or online multiplayer (Optional Phase 14).
- New audio assets, music, voiceovers, or changes to sound/haptic defaults and behavior.
- External web fonts, icon libraries, or CDN assets.
- Custom user-selected themes or theme switching.
- Full Phase 13 test-suite refactoring and broader quality-gate work beyond what the redesign and Playwright screenshot tooling require.
- Updating the roadmap checklist; completion tracking remains a separate review step.

## Existing behavior to preserve

- Computer mode remains the default, with Casual/Tactical difficulty selection.
- Pass-and-play keeps isolated per-player boards, fleets, shot history, and turn state, and requires the privacy handoff action between views.
- Manual and random placement enforce the same rules, controls, and recovery paths.
- Shot de-duplication, hit/miss/sunk detection, remaining ship counts, shot log limits, win detection, and rematch cleanup remain intact.
- Existing keyboard, screen-reader, touch, and reduced-motion behavior remains available and at least as usable after the visual refactor.
