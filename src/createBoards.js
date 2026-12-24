import { BOARD_COLUMNS, BOARD_ROWS } from "./boardCoordinates.js";
import {
  GAME_PHASES,
  GAME_MODES,
  GAME_TURNS,
  endGame,
  setGameTurn,
} from "./gameState.js";
import { requireElement } from "./dom.js";

function createCell(className) {
  const button = document.createElement("button");
  button.classList.add(className);
  button.style.boxSizing = "border-box";
  button.style.border = "1px solid black";
  button.style.width = "38px";
  button.style.height = "38px";
  return button;
}

export function createPlayerBoard(gameBoard) {
  const playerBoard = requireElement(".playerBoard");
  playerBoard.replaceChildren();
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      if (!gameBoard[row] || gameBoard[row][column] === undefined) {
        throw new Error(`Invalid player board cell: ${row}${column}`);
      }
      playerBoard.appendChild(createCell(`${row}${column}player`));
    }
  }
}

export function createComputerBoard(
  computer,
  sunkShipCounterComp,
  gameState,
  gameStatus,
  conditionSpace,
  takeComputerTurn,
  onPassTurn,
) {
  if (typeof takeComputerTurn !== "function") {
    throw new TypeError("A computer-turn handler is required.");
  }

  const computerBoard = requireElement(".computerBoard");
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      const button = createCell(`${row}${column}`);
      button.addEventListener("click", () => {
        if (
          gameState.phase !== GAME_PHASES.BATTLE ||
          gameState.turn !== GAME_TURNS.PLAYER
        ) {
          return;
        }

        const result = computer.receiveAttack(row, column);
        if (result === "Invalid Coordinates" || result === "Already visited") {
          return;
        }
        if (result !== "miss" && result !== "hit") {
          throw new Error(`Unexpected attack result: ${result}`);
        }

        button.style.backgroundColor = result === "hit" ? "red" : "white";
        if (result === "hit") {
          sunkShipCounterComp.textContent = `${computer.anotherShipSunk.length}`;
          if (computer.anotherShipSunk.length === 10) {
            endGame(gameState);
            conditionSpace.textContent = "Player is the Winner";
            gameStatus.textContent = "GameOver Reload page to start new Game";
            return;
          }
        }

        if (
          gameState.mode === GAME_MODES.PASS_AND_PLAY &&
          typeof onPassTurn === "function"
        ) {
          onPassTurn("Player 2");
          return;
        }

        setGameTurn(gameState, GAME_TURNS.COMPUTER);
        conditionSpace.textContent = "Computers' Turn";
        takeComputerTurn();
      });
      computerBoard.appendChild(button);
    }
  }
}
