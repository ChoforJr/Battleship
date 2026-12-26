# Battleship Game

A fully functional implementation of the classic Battleship game built as part of [The Odin Project](https://www.theodinproject.com/) curriculum. Play against the computer with a strategic ship placement and attack system.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Development](#development)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Technologies Used](#technologies-used)
- [Testing](#testing)
- [Author](#author)

## Overview

Battleship is a strategy-based naval combat game where players place their ships on a grid and take turns attacking opponent coordinates. This implementation features both manual and random ship placement options and includes AI opponent logic.

## Features

- ✨ **Two Ship Placement Modes**

  - Manual placement with coordinate selection
  - Random automatic placement for quick setup

- 🎮 **Interactive Gameplay**

  - Player vs Computer battles
  - Real-time game state updates
  - Visual feedback for hits, misses, and sunk ships

- 🤖 **Computer AI**

  - Intelligent attack patterns
  - Automatic ship placement
  - Dynamic game difficulty

- 🧪 **Comprehensive Testing**

  - Unit tests for Ship and GameBoard logic
  - Jest test suite

- 📦 **Modern Build Setup**
  - Webpack bundling with dev and production configurations
  - Babel for ES6+ transpilation
  - CSS and HTML loaders for asset management

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/ChoforJr/battleship.git
cd battleship
```

2. Install dependencies:

```bash
npm install
```

### Development

Start the development server with hot reload:

```bash
npm run dev
```

The game will be available at `http://localhost:8080` (or the port shown in your terminal).

## Usage

1. **Place Your Ships**

   - Choose between manual or random placement
   - Manual: Select coordinates and direction for each ship
   - Random: Let the computer place ships automatically

2. **Attack**

   - Click on the computer board to attack coordinates
   - View results in real-time

3. **Win Condition**
   - Sink all opponent ships before they sink yours
   - Game state updates show current status

## Project Structure

```
src/
├── index.js                    # Main game controller
├── gameBoard.js               # GameBoard factory with ship placement and attack logic
├── ship.js                    # Ship factory with hit and sink detection
├── createBoards.js            # Board DOM creation and rendering
├── addplayerShipsManual.js    # Manual ship placement logic
├── addPlayerShipsRandom.js    # Random ship placement logic
├── addShipToCompBoard.js      # Computer board setup
├── compAttackPlayer.js        # Computer attack logic
├── style.css                  # Game styling
├── template.html              # HTML template
├── ship.test.js               # Ship unit tests
├── gameBoard.test.js          # GameBoard unit tests
└── ...

tests/                          # Playwright end-to-end interaction tests
scripts/                        # Screenshot capture, static server, and browser helpers
playwright.config.js            # Playwright projects, viewports, and web server
```

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Build Tools**: Webpack 5, Babel
- **Testing**: Jest, Playwright
- **Code Quality**: ESLint, Prettier
- **Development Server**: Webpack Dev Server

## Testing

Run the Jest unit and integration suite:

```bash
npm test
```

Watch mode for continuous testing:

```bash
npm run watch
```

Run the Playwright browser interaction tests against a fresh production build:

```bash
npm run test:e2e
```

The E2E command builds `dist/` first, serves that output locally, and runs the deterministic desktop (`1440x900`) and mobile (`375x812`, `390x844`) interaction flows. The browser launch reuses the same `CHROME_PATH` and `PLAYWRIGHT_CHANNEL` overrides as the screenshot script and falls back to Playwright's bundled Chromium when available. To install the bundled browser:

```bash
npx playwright install chromium
```

Tests cover:

- Ship creation, hit detection, and sinking logic
- GameBoard coordinate validation, overlap rejection, adjacent ships, and attack de-duplication
- Computer AI parity hunting, axis locking/reversal, and sink recovery
- Pass-and-play placement handoff, privacy gating, turn alternation, and winner detection
- Desktop and mobile computer/pass-and-play browser flows, touch shot confirmation, layout overflow, and 44px target checks

## Building for Production

Create an optimized production build:

```bash
npm run build
```

Deploy to GitHub Pages:

```bash
npm run deploy
```

## Visual Verification Screenshots

The redesigned naval tactical console can be captured deterministically with the dev-only Playwright script:

```bash
npm run screenshots
```

The command builds `dist/`, serves it locally, and drives the game through scripted flows at `1440x900`, `375x812`, and `390x844`. It captures the start/mode selection controls, manual placement with selection and preview, random placement/battle start, touch targeting confirmation, privacy handoff, battle hit/miss/sunk feedback with the shot log, game over, and rematch reset states.

Captures and `report.json` (overflow and 44px target checks) are written to `artifacts/screenshots/`, which is ignored by Git and is not part of the production bundle. The script uses the installed Chrome channel by default; set `CHROME_PATH` or `PLAYWRIGHT_CHANNEL` to override the browser, or run `npx playwright install chromium` to use Playwright's bundled browser.

The visual system is documented in `src/style.css` using CSS custom properties for the navy/cyan/amber palette, system font stacks, spacing, radii, shadows, layering, and motion timing.

## Author

**FORSAKANG CHOFOR JUNIOR**

- [GitHub](https://github.com/ChoforJr)
- [LinkedIn](https://www.linkedin.com/in/choforforsakang/)
