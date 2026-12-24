1. Extend the AI state and selection API
   - Add an explicit difficulty value to the computer AI configuration, with a backward-compatible default that preserves current Tactical behavior.
   - Extend `src/ai/index.js` so each difficulty can select from the existing target stack, parity hunt candidates, or all unvisited board coordinates.
   - Keep random selection injectable through the existing AI state so Jest tests remain deterministic.
   - Preserve shot de-duplication and the existing no-available-coordinates error.

2. Add difficulty selection to the start flow
   - Add a labeled Casual/Tactical selector to `src/template.html`.
   - Use the existing DOM guard pattern in `src/dom.js` and initialize the selector in `src/index.js`.
   - Configure one AI state for the match from the selected value before computer turns begin.
   - Keep Tactical as the default and do not add an in-game difficulty control.

3. Wire difficulty into computer attacks
   - Pass the selected difficulty or configured AI state through `src/compAttackPlayer.js`.
   - Do not change player board rules, placement, turn transitions, or existing shot-result recording.
   - Continue recording hits, misses, sinks, and rebuilt target candidates after every attack.

4. Update styling only as needed
   - Apply restrained styles in `src/style.css` so the selector is clear and usable, without a visual redesign.
   - Use existing browser-only HTML, CSS, and JavaScript conventions.

5. Add deterministic AI and UI integration tests
   - Extend `src/ai/ai.test.js` with seeded or injectable-random tests for both difficulties.
   - Verify Casual differs in a controlled case, Tactical retains parity and target-stack behavior, and neither difficulty repeats or invents coordinates.
   - Add focused DOM tests only for observable selector behavior and default selection; avoid testing implementation details.
   - Update fixtures to remain isolated in `beforeEach`.

6. Run quality gates
   - Run the smallest relevant Jest suites first, then `npm test`.
   - Run `npm run build`.
   - Run ESLint and Prettier checks for changed JavaScript, HTML, and CSS files using the project's available tooling.
