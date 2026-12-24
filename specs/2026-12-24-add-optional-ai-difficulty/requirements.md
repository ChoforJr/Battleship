# Optional AI Difficulty Requirements

## Roadmap context

This specification covers Phase 3: Add Optional AI Difficulty. Phase 1 and Phase 2 are complete, including explicit game state, bounded placement, and deterministic hunt-and-target AI behavior.

## Feature goal

Add a pre-start difficulty selector for computer opponents. The feature applies only to computer shot selection and preserves the existing single-player start and battle flow.

## Agreed scope

- Provide `Casual` and `Tactical` choices.
- Use Tactical as the default choice and as the backward-compatible behavior when no difficulty is selected.
- Configure difficulty once, before or as the match starts.
- For Casual, mix random fallback shots into the existing AI flow.
- For Tactical, retain or improve existing parity hunt and adjacent-hit target stacking.
- Keep difficulty fixed for the duration of the match; do not provide an in-game change control.
- Keep existing player placement, attack, turn, sink, and game-over behavior intact.
- Preserve injectable or seeded randomness for deterministic tests.
- Keep the implementation in the browser-only vanilla JavaScript architecture.

## Decisions and context

- The existing AI already separates hunt and target state, filters invalid or visited candidates, and supports injected random functions.
- The exact Casual/Tactical probability or weighting and whether to add heatmap weighting are implementation details deferred until the implementation phase.
- A heatmap is optional, not a separate requirement; the implementation must not rely on it to satisfy the fallback behavior.
- The selector belongs in the start flow and must not change the underlying board or placement modules.
- Repeated shots, invalid coordinates, and transitions outside battle/computer-turn state remain prohibited.

## Constraints

- Use vanilla JavaScript ES6+, HTML5, CSS3, and the existing Webpack/Jest stack.
- Preserve the explicit game-state and separate AI-state patterns.
- Guard required DOM lookups.
- Do not alter the roadmap or implement pass-and-play, multiplayer, accessibility overhaul, or visual redesign.
- No server or framework may be introduced.

## Deferred or out-of-scope

- In-match difficulty changes.
- Heatmap weighting if not needed to implement the agreed behaviors.
- Pass-and-play and online multiplayer.
- New AI modes beyond Casual and Tactical.
- Touch, accessibility, visual redesign, rematch, or mobile-layout work unless directly required to make the selector usable.
