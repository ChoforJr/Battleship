# Tech Stack

## Core Stack

- **Language:** Vanilla JavaScript (ES6+)
- **UI:** HTML5 and CSS3
- **Bundling:** Webpack 5
- **Transpilation:** Babel
- **Testing:** Jest
- **Code quality:** ESLint and Prettier
- **Development:** Webpack Dev Server
- **Deployment:** GitHub Pages build/deployment workflow

Keep the existing browser-only architecture unless a feature explicitly requires a server. Do not introduce a framework or a new runtime for incremental gameplay work.

## Engineering Decisions

### Game State

- Replace text-based phase detection with explicit state such as `placement`, `pass-device`, `battle`, and `game-over`.
- Keep player boards and ships owned by typed or otherwise explicit player state.
- Make rematches reset placement, shot history, timers, AI target state, and in-memory ship data.
- Guard DOM lookups and invalid coordinates; missing UI elements must not cause silent or cascading failures.

### Shared Game Logic

- Use one coordinate model for board logic and adapters for DOM coordinates.
- Extract shared directions, bounds checks, and board constants rather than repeating them across modules.
- Separate game rules from DOM rendering where practical.
- Cap random-placement retries and provide a bounded fallback or a clear recovery path.

### AI

- Keep AI board and shot state separate from DOM presentation.
- Implement hunt behavior with parity selection and stack-based target recovery.
- Filter unsunk hits from active target state after a ship sinks.
- Make AI behavior deterministic under tests through injectable state or seeded random selection.
- Difficulty selection may mix random fallback behavior with tactical weighting, but it is optional until core parity and target stacking are complete.

### Multiplayer

- Prioritize pass-and-play for two local players.
- The implementation must keep hidden fleet state out of the opponent's visible board and clearly hand off control between turns.
- Keep per-player boards, shot histories, ship counts, and timers isolated.
- Add online rooms only as an optional later phase with server-authoritative validation and reconnect handling.

### UI and Accessibility

- Use CSS Grid and fluid sizing for 10x10 boards.
- Support tap and click target selection, explicit confirmation where needed, drag/tap placement, and a dedicated rotate control.
- Use at least 44px targets and `touch-action: manipulation`.
- Include keyboard arrow navigation and Enter/Space activation.
- Add meaningful `aria-label` text for board cells and game actions.
- Use safe-area-aware layout, compact HUD patterns, and no horizontal scrolling on small screens.

### Testing

- Reset and isolate Jest fixtures in `beforeEach`.
- Test ship state, board validation, shot de-duplication, sink detection, AI target selection, and pass-device transitions.
- Add explicit globals or environment configuration for test files if ESLint requires it.
- Use headless device emulation to verify 375x812 and 390x844 layouts and touch interactions.

## Quality Gates

- `npm test` passes.
- Production build succeeds with `npm run build`.
- ESLint and Prettier checks are clean for changed files.
- Automated interaction checks cover placement, attack, turn handoff, win, and rematch paths.
