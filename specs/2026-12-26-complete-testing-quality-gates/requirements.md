# Phase 13 Requirements: Complete Testing and Quality Gates

Date: 2026-12-26
Branch: `feature/2026-12-26-complete-testing-quality-gates`

## Goal

Close out Phase 13 of `specs/roadmap.md` so the project's automated tests, lint configuration, browser interaction coverage, mobile verification, and visual checks provide a reliable merge gate before the optional online-multiplayer phase.

## Scope

All Phase 13 roadmap items are in scope:

1. Isolate Jest fixtures in `beforeEach` so tests do not share or mutate ship, board, fleet, match, or AI state across examples.
2. Add deterministic unit tests covering:
   - AI parity hunting and axis-locking/reversal behavior, including adjacent-ship recovery after a sink.
   - Overlapping and adjacent ship placement rejection and sink detection.
   - Pass-and-play turn transitions and winner determination.
3. Configure ESLint for test files so Jest globals are recognized without suppressions, using the existing flat config.
4. Add automated browser interaction tests with the Playwright Test runner covering:
   - Start-mode selection and both placement paths.
   - Attack resolution and shot feedback.
   - Pass-and-play privacy handoff.
   - Win detection and rematch/reset cleanup.
5. Verify mobile layout and touch interactions at `375x812` and `390x844` viewports, including no horizontal page overflow and minimum `44px` interactive targets.
6. Run the project quality gates: `npm test`, `npm run build`, ESLint, and Prettier checks.
7. Capture refreshed final desktop (`1440x900`) and mobile screenshots of major redesigned game states into `artifacts/screenshots/`.

## Decisions

- Keep the existing vanilla JavaScript (ES6+), Webpack, Babel, Jest, ESLint, and Prettier stack; do not introduce a framework or application runtime.
- Add `@playwright/test` as a development dependency and create Playwright test specs rather than relying only on ad-hoc script assertions. The existing `scripts/capture-screenshots.mjs` remains the screenshot capture and layout-metric script and can share/reuse helpers where practical.
- Add an ESLint flat-config override for test files that supplies Jest globals (`describe`, `test`, `expect`, `beforeEach`, etc.) and Node/ESLint test environment globals as needed, while keeping application source linted with browser globals.
- Deterministic browser tests must seed `Math.random` (as the existing capture script does) or otherwise control randomness so placement and AI runs are reproducible.
- Deterministic unit tests should exercise current game/AI/player-state modules directly; existing gameplay behavior and UI flows must be preserved.
- Playwright tests should serve the built `dist/` output using the project's existing static-server approach (or an equivalent local server), support `CHROME_PATH` / `PLAYWRIGHT_CHANNEL` overrides and a bundled-browser fallback, and run headless.
- Jest unit tests stay focused and isolated per test; browser interaction tests cover full end-to-end flows.

## Constraints and Context

- Roadmap Phases 1–12 are complete; Phase 13 is the earliest incomplete non-optional phase. Phase 14 (online multiplayer) is optional and explicitly out of scope.
- `specs/mission.md` requires predictable, testable game state and AI behavior, privacy during pass-and-play handoffs, and usable boards at `375x812` and `390x844`.
- `specs/tech-stack.md` quality gates require passing tests, production build, clean ESLint/Prettier for changed files, and automated interaction checks for placement, attack, turn handoff, win, and rematch.
- Existing source and tests include `src/gameBoard.test.js`, `src/ai/ai.test.js`, `src/playerState.test.js`, `src/privacyHandoff.test.js`, and the existing Playwright capture script; any remaining shared mutable fixtures or lint-global issues should be found during implementation.
- Preserve existing user-visible behavior, accessibility support, and responsive design established in earlier phases.

## Out of Scope / Deferred

- Online multiplayer rooms, WebSocket transport, server-authoritative validation, and reconnect handling (optional Phase 14).
- New gameplay features or visual redesign beyond fixes required for testability/quality gates.
- Updating `specs/roadmap.md` checkbox status; that is deferred unless separately requested during implementation completion.
