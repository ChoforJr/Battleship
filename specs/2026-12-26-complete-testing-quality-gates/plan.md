# Phase 13 Implementation Plan

Date: 2026-12-26
Branch: `feature/2026-12-26-complete-testing-quality-gates`

## 1. Test Configuration and Fixture Audit

1. Update `eslint.config.mjs` with a flat-config override for test files (`src/**/*.test.js`, Playwright test files/specs, and any Node-based test helpers) providing Jest/Node globals as appropriate without weakening browser-source linting.
2. Audit all `src/**/*.test.js` files for module-level mutable fixtures (ships, boards, fleets, player/match state, AI state, mocks) and move creation/reset into `beforeEach` (or factory per test) so examples cannot leak state.
3. Standardize Jest imports/globals usage so `eslint` recognizes tests cleanly and remove any stale suppressions or redundant imports if the override makes them unnecessary.

## 2. Deterministic Unit Coverage

1. Review `src/ai/ai.test.js` and add or tighten deterministic tests for:
   - Parity hunt selection across the board, including fallback behavior.
   - Axis locking after consecutive hits and reversal when the locked direction is blocked/bounds/miss.
   - Sink recovery that filters only sunk coordinates and rebuilds target candidates from remaining unsunk hits (including adjacent ships).
2. Extend `src/gameBoard.test.js` / fleet tests for overlapping placement rejection, adjacent ship placement and independent sink detection, and repeat-attack de-duplication using fresh fixtures in `beforeEach`.
3. Add deterministic pass-and-play turn-transition tests around `src/playerState.js`, `src/gameState.js`, `src/privacyHandoff.js`, and any turn-controller logic: placement completion for both players, handoff-gated turn switch, attack turn alternation, winner detection, and shot/remaining-ship isolation.
4. Run `npm test` and resolve any order-dependent or shared-state failures.

## 3. Browser Interaction Test Harness

1. Add `@playwright/test` to `devDependencies` and Playwright configuration/test scripts (for example `playwright.config.js` plus an npm script such as `test:e2e`).
2. Reuse or extract the static server and deterministic-random helpers from `scripts/capture-screenshots.mjs` so Playwright tests serve the production `dist/` build, seed `Math.random`, support `CHROME_PATH`/`PLAYWRIGHT_CHANNEL` overrides, and fall back to a bundled Chromium browser.
3. Verify build-before-test or explicit build step is documented/scripted so tests run against current output without flaky stale bundles.

## 4. End-to-End Interaction Tests

1. Add Playwright tests for computer mode: start-mode selection, manual placement (including rotate/clear controls), random placement, battle attack hit/miss/sunk feedback, shot log, game-over, and rematch cleanup returning to a clean state.
2. Add Playwright tests for pass-and-play: both players' placement, privacy curtain/handoff enforcement (opponent fleet hidden until explicit handoff), alternating battle turns, complete match winner, and rematch reset.
3. Add mobile viewport coverage at `375x812` and `390x844` verifying tap placement, explicit touch shot confirmation, rotate control, no horizontal scrolling, and `>= 44px` interactive targets.
4. Keep tests deterministic via seeded randomness and stable selectors/accessible roles; avoid brittle timing with explicit state waits.

## 5. Screenshots and Quality Gates

1. Ensure `npm run screenshots` captures refreshed final desktop and mobile states across start, placement, privacy handoff, battle feedback, game over, and rematch into `artifacts/screenshots/` and passes its overflow/target checks.
2. Run and fix all gates:
   - `npm test` (Jest unit tests)
   - Playwright interaction tests
   - `npm run build`
   - ESLint on changed/source files
   - Prettier check on changed files
3. Review refreshed screenshots for the Phase 12 visual system and adjust only test/config/docs as needed; do not regress established behavior or accessibility.
