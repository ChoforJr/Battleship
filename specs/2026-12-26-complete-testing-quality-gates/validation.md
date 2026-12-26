# Phase 13 Validation

Date: 2026-12-26
Branch: `feature/2026-12-26-complete-testing-quality-gates`

## Acceptance Criteria

- [ ] Every Jest test file creates mutated fixtures in `beforeEach` or per-test factories; running tests in randomized/repeated order produces no shared-state failures.
- [ ] Deterministic unit tests exist and pass for parity hunt selection, axis locking with reversal, sink recovery/adjacent-ship unsunk-hit rebuilding, overlapping placement rejection, adjacent ship sink detection, and pass-and-play turn transitions/winner determination.
- [ ] ESLint recognizes Jest globals in test files via `eslint.config.mjs` with no test-file suppressions, and application files remain linted with browser globals.
- [ ] Playwright Test runner is configured and its interaction tests pass against a fresh production build, covering desktop and both mobile viewports:
  - Computer mode placement (manual and random), attack, feedback/shot log, win, and rematch reset.
  - Pass-and-play placement for both players, privacy handoff blocking opponent fleet exposure until explicit handoff, alternating turns, win, and rematch reset.
- [ ] At `375x812` and `390x844`, tests confirm no horizontal page overflow and interactive targets are at least `44px` (including touch targeting confirmation and rotate controls).
- [ ] Refreshed screenshots for all major states are written to `artifacts/screenshots/` for `1440x900`, `375x812`, and `390x844`, with `report.json` showing no overflow or target-size failures.

## Required Automated Checks

1. `npm test` — all Jest unit tests pass.
2. Playwright interaction test command (for example `npm run test:e2e`) — all browser flows pass.
3. `npm run build` — production build succeeds without errors.
4. `npx eslint <changed source/test/config files>` (or project lint command) — no errors.
5. `npx prettier --check <changed files>` — formatting clean.
6. `npm run screenshots` — script completes, artifacts refreshed, overflow/target report clean.

## Manual Verification (if needed alongside automation)

- Confirm pass-and-play privacy curtain hides the opponent's fleet before handoff and reveals the correct active board afterward.
- Confirm rematch returns boards, timers, shot history, feedback log, privacy state, and AI state to a clean start.
- Spot-check keyboard focus visibility and accessible labels remain intact after test-related changes.

## Merge Criteria

- All required automated checks pass on the feature branch.
- No new runtime/framework dependencies beyond `@playwright/test` as a dev dependency.
- Existing gameplay, pass-and-play privacy, mobile responsiveness, accessibility, and visual design behavior are preserved.
- Spec documents remain consistent with the implemented scope; any deviations or unresolved decisions are documented before merge.
