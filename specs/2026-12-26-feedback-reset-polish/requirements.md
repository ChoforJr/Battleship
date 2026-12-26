# Phase 11 Requirements

## Roadmap context

This specification covers Phase 11, "Add Feedback and Reset Polish," from the project roadmap. It follows completion of the pass-and-play, mobile, and accessibility phases. The work must preserve the mission's clarity, accessibility, reliability, and progressive-scope principles.

## Feature goal

Add restrained, non-blocking feedback and complete rematch cleanup for the existing browser-only Battleship game.

## Included scope

- Hit, miss, and sunk visual feedback after a shot result.
- Muted-safe Sound and Haptic toggle controls.
- A compact shot log containing recent shot outcomes.
- An in-app rematch/reset flow that removes reload-only reset instructions from the normal game-over path.
- Cleanup of boards, fleets, shot history, sunk counters, pending selections, privacy state, timers, AI state, and game state for the next match.
- Deterministic automated coverage and manual responsive/accessibility verification.

## Decisions

- Cover all four unchecked Phase 11 roadmap items in this feature.
- Preserve existing gameplay behavior and game modes; feedback and reset are not allowed to change placement rules, shot validation, turn order, or win detection.
- Both Sound and Haptic preferences are off by default.
- Feedback must be restrained and must not block play or delay turn transitions.
- Reduced-motion users must receive no meaningful visual motion.
- Keep implementation in the existing vanilla JavaScript, CSS, Jest, and webpack architecture.
- Existing project conventions take precedence for naming and module placement.
- User preference choices for sound and haptic may persist across rematches; match state must not persist.

## Constraints

- No framework or server may be introduced.
- Sound must not autoplay or prevent interaction if browser audio permission/API support is unavailable.
- Haptics must use feature detection and must not throw or block on unsupported devices.
- Interactive controls must remain at least 44px.
- Board layouts must remain usable at 375x812 and 390x844 without horizontal page scrolling.
- The implementation must preserve keyboard activation and meaningful screen-reader status updates.

## Deferred or out of scope

- Artwork and visual redesign belong to Phase 12.
- Online multiplayer remains Optional Phase 14 and is out of scope.
- Background music, voiceovers, complex audio synthesis, and persistent audio settings beyond the two requested toggles are out of scope.
- A full history/audit view is not required; the shot log remains compact and bounded.
- Visual screenshots of the redesigned site are deferred to later quality/redesign phases.

## Existing behavior to preserve

- Computer mode remains the default.
- Pass-and-play remains isolated from computer state and hides opponent fleet details during handoffs.
- Shot de-duplication, fleet sink detection, AI hunt/target behavior, and privacy turn transitions remain intact.
- Existing clear-board and rotate controls remain usable.
