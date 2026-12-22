# Battleship — Feature & Polish TODO

## 1. AI & Core Gameplay Upgrades

- [ ] Implement parity + target-stacking AI (`chooseNextShot` and `recordShotResult`) in `src/ai/` using `(r, c)` board state so the computer hunts on a stride grid and locks onto hit axes.
- [ ] Support adjacent-ship recovery by filtering only sunk coordinates from `activeHits` and rebuilding `targetStack` from remaining unsunk hits.
- [ ] Add an optional AI difficulty toggle (e.g., Casual / Tactical) by mixing random fallback shots with parity/heatmap weighting.
- [ ] Replace `textContent` phase checks and module-level mutable ship arrays in `addplayerShipsManual.js` and `addPlayerShipsRandom.js` with explicit game-state enums (`placement`, `pass-device`, `battle`, `game-over`).
- [ ] Extract shared board/direction constants (`DIRS`, bounds checks, coordinate adapters) and guard DOM queries against missing elements.
- [ ] Cap random-placement retry loops with a bounded fallback so boards cannot hang on tight layouts.

## 2. Two-Player Mode (Pass-and-Play + Optional Realtime)

- [ ] Add a mode selector on start (`vs Computer` / `2 Players (Pass & Play)`), keeping the existing single-player flow intact.
- [ ] Build a **Privacy Handoff / Pass-Device Curtain** between turns (`"Pass the device to Player 2 — Tap when ready"`) so neither player sees the opponent's fleet.
- [ ] Support manual and random ship placement for both Player 1 and Player 2, with a `"Clear Board"` and `"Rotate Ship"` control.
- [ ] Track per-player boards, shot histories, remaining ship counts, and turn timers cleanly without leaking state across turns.
- [ ] _(Optional v2)_ Add an online 2-player room mode backed by WebSockets with server-authoritative shot validation and reconnect handling.

## 3. Mobile-Friendly UI & Touch UX

- [ ] Make both boards responsive with CSS Grid (`aspect-ratio: 1 / 1`, `clamp()` cell sizing) so 10×10 grids fit comfortably on narrow portrait viewports without horizontal scroll.
- [ ] Replace hover-only placement/targeting previews with tap-to-select + tap-to-fire (plus an explicit `"Confirm Shot"` button on touch screens to prevent accidental taps).
- [ ] Add a dedicated touch **Rotate** toggle and drag/tap ship-placement controls for manual setup.
- [ ] Add `touch-action: manipulation`, `>= 44px` tap targets, and `env(safe-area-inset-*)` padding for mobile browsers.
- [ ] Collapse secondary status/legend panels into a compact HUD bar or drawer on small screens so the active target board stays above the fold.

## 4. Accessibility, Feedback & Polish

- [ ] Add keyboard navigation (`Arrow` keys + `Enter`/`Space`) and `aria-label`s (e.g., `"Fire at E5, hit"`) on board cells.
- [ ] Add subtle hit/miss/sink animations, sound/haptic toggles (muted-safe), and a compact shot log.
- [ ] Add a rematch/reset flow that clears board state, timers, and `targetStack` cleanly.

## 5. Testing & Quality Gates

- [ ] Isolate Jest fixtures inside `beforeEach` (stop reusing mutated ship instances across `gameBoard.test.js` examples).
- [ ] Add deterministic unit tests for parity hunt selection, axis-locking reversal, overlapping/adjacent ship sinks, and pass-and-play turn transitions.
- [ ] Add a Jest/Vitest environment override or explicit globals rule in `eslint.config.mjs` so test files lint cleanly.
- [ ] Verify mobile layout and touch interactions in headless/device emulation at `375×812` and `390×844`.
