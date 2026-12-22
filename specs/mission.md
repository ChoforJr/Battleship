# Mission

## Purpose

Build a polished, portfolio-ready Battleship game that demonstrates reliable game logic and an accessible, responsive user interface.

The project should remain approachable for casual play while showing disciplined implementation quality to portfolio reviewers and instructors.

## Target Audience

- Casual players using desktop or mobile browsers.
- Portfolio reviewers evaluating gameplay logic, code quality, and user experience.
- Developers learning The Odin Project patterns for modular JavaScript, testing, and browser tooling.

## Product Outcomes

- Provide complete player-versus-computer Battleship gameplay.
- Support clear manual and random ship placement.
- Provide pass-and-play for two local players without revealing one player's fleet during handoffs.
- Make boards, controls, and status information usable on narrow mobile screens and with keyboard input.
- Make game state and AI behavior predictable, testable, and resilient.

## Experience Principles

- **Clarity:** Display the current phase, active player, target state, remaining ships, and action result without ambiguity.
- **Accessibility:** Support keyboard navigation and assistive technologies in addition to pointer and touch interaction.
- **Reliability:** Prevent invalid placements and attacks, bounded retry loops, stale mutable state, and inconsistent turn transitions.
- **Progressive scope:** Preserve the existing single-player experience before expanding to local multiplayer and optional online features.
- **Polish:** Use restrained feedback, responsive layout, and concise status history rather than distracting or obstructive effects.

## Success Measures

- A new player can place ships and complete a game without conflicting or unexplained states.
- The computer can complete a match and use deterministic hunt-and-target behavior.
- Two local players can complete placement and battle with privacy during turn handoffs.
- The 10x10 boards remain usable at 375x812 and 390x844 without horizontal page scrolling.
- Core game logic and player-turn transitions are covered by deterministic automated tests.
