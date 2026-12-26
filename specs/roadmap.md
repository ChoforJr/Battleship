# Roadmap

The roadmap follows [TODO.md](../TODO.md) from core behavior through multiplayer, mobile UX, accessibility, visual redesign, and final quality gates. Complete each small phase before moving to the next.

## Phase 1: Stabilize Core State

- [x] Replace text-based phase checks with explicit game-state constants.
- [x] Remove module-level mutable ship arrays from manual and random placement modules.
- [x] Extract shared direction, bounds, and coordinate helper constants.
- [x] Guard required DOM queries and invalid coordinate access.
- [x] Bound random-placement retries and add a defined fallback.

**Exit check: Complete.** Placement and battle flows use explicit state, and tight layouts cannot hang placement.

## Phase 2: Upgrade Computer AI

- [x] Create the `src/ai/` module structure.
- [x] Implement parity-based `chooseNextShot`.
- [x] Implement hit recording and adjacent target stacking in `recordShotResult`.
- [x] Rebuild target candidates from unsunk hits after a ship sinks.
- [x] Add deterministic tests for hunt, reversal, and adjacent ship recovery.

**Exit check: Complete.** AI shots are deterministic in tests and correctly switch from hunt to target mode.

## Phase 3: Add Optional AI Difficulty

- [x] Add a Casual/Tactical difficulty selector.
- [x] Mix random fallback shots with parity or heatmap weighting.
- [x] Verify difficulty behavior without changing the default single-player flow.

**Exit check: Complete.** Difficulty changes AI behavior while invalid or repeated shots remain impossible.

## Phase 4: Establish Pass-and-Play Data

- [x] Add a start-mode selector for computer or two-player pass-and-play.
- [x] Create isolated per-player board, ship, shot, and remaining-ship state.
- [x] Preserve the existing computer mode as the default flow.

**Exit check: Complete.** Switching to pass-and-play creates complete independent player state.

## Phase 5: Add Privacy Handoff

- [x] Add a privacy curtain between placement and battle turns.
- [x] Require an explicit handoff action before exposing the next player's board.
- [x] Prevent opponent fleet details from rendering outside the active player's view.

**Exit check: Complete.** No opponent fleet state is visible before the pass-device handoff completes.

## Phase 6: Complete Two-Player Placement

- [x] Add manual and random placement to both local players.
- [x] Add Clear Board and Rotate Ship controls.
- [x] Validate overlap, bounds, direction, and turn state for both boards.

**Exit check: Complete.** Both players can configure a valid fleet and reach battle mode.

## Phase 7: Add Pass-and-Play Battle Turns

- [x] Track shot history and remaining ship counts per player.
- [x] Insert privacy handoffs between battle attacks.
- [x] Cover pass-and-play turn transitions with deterministic tests.

**Exit check: Complete.** A complete two-player match alternates turns and correctly determines the winner.

## Phase 8: Make Boards Mobile-Responsive

- [x] Convert board sizing to CSS Grid with aspect-ratio constraints.
- [x] Use fluid cell sizing and prevent horizontal overflow at narrow widths.
- [x] Add compact HUD or drawer behavior for secondary status.
- [x] Include safe-area inset padding and mobile-friendly touch behavior.

**Exit check: Complete.** Boards and controls are usable at 375x812 and 390x844.

## Phase 9: Improve Touch Placement and Targeting

- [x] Replace hover-only previews with tap or drag selection.
- [x] Add explicit touch targeting confirmation.
- [x] Add a dedicated Rotate toggle.
- [x] Enforce 44px minimum interactive targets.

**Exit check: Complete.** Touch placement, targeting confirmation, rotation, and minimum target sizing pass the required mobile viewport checks.

## Phase 10: Add Keyboard and Screen-Reader Support

- [x] Navigate board cells with arrow keys.
- [x] Activate placement and attacks with Enter or Space.
- [x] Add descriptive board-cell and control aria-labels.
- [x] Verify focus visibility and meaningful status announcements.

**Exit check: Complete.** Core placement and battle actions are operable with keyboard and assistive markup.

## Phase 11: Add Feedback and Reset Polish

- [x] Add restrained hit, miss, and sunk animations.
- [x] Add muted-safe sound and haptic toggles.
- [x] Add a compact shot log.
- [x] Add rematch/reset cleanup for boards, timers, history, and AI state.

**Exit check: Complete.** Feedback does not block play, and rematch returns to a fully clean state.

## Phase 12: Redesign the Visual Experience

- [x] Replace the current default styling with a cohesive, intentionally art-directed game theme.
- [x] Redesign the start, placement, privacy, battle, and rematch screens around clear visual hierarchy.
- [x] Upgrade the board, ships, cells, HUD, buttons, dialogs, and status feedback with a consistent component style.
- [x] Add distinctive responsive desktop and mobile compositions rather than simply shrinking the existing layout.
- [x] Introduce a polished color system, typography, spacing, iconography, and motion language.
- [x] Preserve strong contrast, readable labels, keyboard focus, reduced-motion support, and touch target sizes.
- [x] Compare major states with screenshots and remove leftover "lame" or visually generic styling.

**Exit check: Complete.** The complete game presents a deliberate, polished visual identity across desktop and mobile without changing established behavior or accessibility.

## Phase 13: Complete Testing and Quality Gates

- [ ] Isolate Jest fixtures in `beforeEach`.
- [ ] Add deterministic AI, overlap, sink, and turn-transition tests.
- [ ] Configure Jest or ESLint globals for test files.
- [ ] Verify mobile layout and interactions at 375x812 and 390x844.
- [ ] Run tests, build, lint, and formatting checks.
- [ ] Capture final desktop and mobile screenshots across the redesigned game states.

**Exit check:** Automated tests and production build pass for the supported flows, and the visual redesign remains consistent in all major states.

## Optional Phase 14: Online Multiplayer

- [ ] Define room creation and reconnect requirements.
- [ ] Add WebSocket transport.
- [ ] Implement server-authoritative ship and shot validation.
- [ ] Add reconnect and room lifecycle handling.

**Exit check:** Online mode is isolated behind an optional implementation and does not regress local play.
