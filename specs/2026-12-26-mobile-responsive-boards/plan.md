# Mobile-Responsive Boards Implementation Plan

1. Establish the responsive page shell

   - Replace fixed-width layout assumptions in `src/style.css` with a narrow-screen-safe grid or stack.
   - Add `env(safe-area-inset-left/right/top/bottom)` padding to the application shell and privacy/action surfaces where appropriate.
   - Preserve the existing header, sidebar, content, and footer areas at larger widths.

2. Convert board presentation to CSS Grid

   - Replace the fixed `40rem` board dimensions and flex wrapping with a 10-column CSS Grid.
   - Give `.playerBoard` and `.computerBoard` a square `aspect-ratio`, fluid width, and a bounded maximum size.
   - Make board cells fill their grid tracks evenly and remove fixed board/guide dimensions that can cause overflow.

3. Align board guides responsively

   - Replace `.letterGuide` and `.numberGuide` flex/fixed-size layouts with a grid-based coordinate frame that matches the 10x10 board.
   - Keep guide labels legible without increasing the board shell beyond the available viewport width.
   - Ensure the player and opponent board areas can stack cleanly at narrow widths.

4. Compact the secondary status and controls

   - Keep `.sideBar`, ship controls, selectors, and ship information usable on one-column mobile layouts.
   - Compact secondary status into an inline or wrapped HUD presentation; do not add a drawer unless required by viewport verification.
   - Prevent control rows and ship tables from forcing horizontal page overflow.

5. Improve touch behavior without changing game rules

   - Use `touch-action: manipulation` on board cells and game controls.
   - Avoid hover-only behavior changes and do not add the Phase 9 confirmation, drag, rotate-toggle, or keyboard work.
   - Preserve existing pointer, placement, attack, pass-device, and rematch behavior.

6. Verify responsive states
   - Run the existing Jest suite and production build.
   - Check the placement, battle, and privacy states at 375x812 and 390x844.
   - Measure viewport overflow and board/control sizing with headless browser device emulation.
   - Record screenshots and inspect the final CSS with Prettier and ESLint after the responsive changes.
