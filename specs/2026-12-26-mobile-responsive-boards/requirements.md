# Mobile-Responsive Boards Requirements

## Roadmap Context

This specification implements roadmap Phase 8, "Make Boards Mobile-Responsive." The earlier phases establish placement, pass-and-play, privacy handoffs, and battle turns; this phase changes layout only and must preserve those established behaviors.

## Agreed Scope

- Convert board sizing to CSS Grid with aspect-ratio constraints.
- Use fluid board and cell sizing so the 10x10 boards fit narrow viewports.
- Prevent horizontal page overflow at mobile widths.
- Present secondary status and controls compactly, initially using inline wrapping rather than introducing a drawer.
- Include safe-area inset padding and mobile-friendly touch behavior.
- Preserve the existing single-player default and pass-and-play flows.

## Decisions and Constraints

- Use the existing HTML and vanilla JavaScript/CSS structure; do not add a framework or server.
- Keep the implementation in `src/style.css` and existing templates/components unless verification proves markup changes are necessary.
- Maintain CSS Grid-based board rendering and bounded board maximum sizes.
- Preserve gameplay, existing state constants, player isolation, and privacy behavior.
- A compact inline HUD or wrapped control/status layout is preferred over a drawer unless it is objectively necessary for the 375x812 or 390x844 exit checks.
- Touch behavior is limited to responsive sizing and `touch-action: manipulation`; tap/drag previews and explicit targeting confirmation belong to later roadmap work.
- Keyboard navigation and screen-reader enhancements belong to Phase 10.

## Existing Behavior to Preserve

- Computer and pass-and-play start-mode selection.
- Manual and random ship placement.
- Clear Board and Rotate Ship controls.
- Battle turn transitions and privacy curtain handoffs.
- Ship counters and winner status.
- Board privacy in pass-and-play mode.

## Explicitly Deferred or Out of Scope

- Replacing hover previews with tap or drag placement.
- Explicit touch-target confirmation.
- A dedicated touch Rotate toggle or other touch interaction redesign.
- Minimum 44px target enforcement as a separate Phase 9 task.
- Arrow-key navigation, Enter/Space activation, or expanded ARIA labels.
- Hit/miss/sunk animations and sound or haptic settings.
- Visual redesign and color/typography work planned for later phases.
- Jest fixture, AI, overlap, sink, turn-transition, or test-global changes unless needed to correct a responsive regression.

## Validation Context

The primary supported viewport checks are 375x812 and 390x844. The implementation is ready only if both boards and game controls remain usable, the page has no horizontal overflow, the layout respects safe-area insets, and established gameplay paths still pass existing automated checks.
