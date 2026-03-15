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
└── gameBoard.test.js          # GameBoard unit tests
```

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Build Tools**: Webpack 5, Babel
- **Testing**: Jest
- **Code Quality**: ESLint, Prettier
- **Development Server**: Webpack Dev Server

## Testing

Run the test suite:

```bash
npm test
```

Watch mode for continuous testing:

```bash
npm run watch
```

Tests cover:

- Ship creation and hit detection
- Ship sinking logic
- GameBoard coordinate validation
- Attack and hit/miss tracking

## Building for Production

Create an optimized production build:

```bash
npm run build
```

Deploy to GitHub Pages:

```bash
npm run deploy
```

## Author

**FORSAKANG CHOFOR JUNIOR**

- [GitHub](https://github.com/ChoforJr)
- [LinkedIn](https://www.linkedin.com/in/choforforsakang/)
