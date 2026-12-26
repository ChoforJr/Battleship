import { BOARD_COLUMNS, BOARD_ROWS } from "./boardCoordinates.js";
import {
  GAME_PHASES,
  GAME_MODES,
  GAME_TURNS,
  endGame,
  setGameTurn,
} from "./gameState.js";
import { requireElement } from "./dom.js";

function createCell(className, row, column) {
  const button = document.createElement("button");
  button.classList.add(className);
  if (row !== undefined && column !== undefined) {
    if (!button.dataset) button.dataset = {};
    button.dataset.row = row;
    button.dataset.column = `${column}`;
  }
  button.style.boxSizing = "border-box";
  button.style.border = "1px solid black";
  button.type = "button";
  return button;
}

export function createPlayerBoard(gameBoard) {
  const playerBoard = requireElement(".playerBoard");
  playerBoard.classList.remove("attackBoard");
  playerBoard.replaceChildren();
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      if (!gameBoard[row] || gameBoard[row][column] === undefined) {
        throw new Error(`Invalid player board cell: ${row}${column}`);
      }
      playerBoard.appendChild(createCell(`${row}${column}player`, row, column));
    }
  }
}

export function createOwnBoard(gameBoard, boardSelector) {
  const board = requireElement(boardSelector);
  board.classList.remove("attackBoard");
  board.replaceChildren();
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      if (!gameBoard[row] || gameBoard[row][column] === undefined) {
        throw new Error(`Invalid board cell: ${row}${column}`);
      }
      board.appendChild(createCell(`${row}${column}`, row, column));
    }
  }
}

export function renderFleetOnBoard(gameBoard, boardSelector) {
  const board = requireElement(boardSelector);
  const buttons = Array.from(board.querySelectorAll("button"));
  for (let rowIndex = 0; rowIndex < BOARD_ROWS.length; rowIndex += 1) {
    const row = BOARD_ROWS[rowIndex];
    for (
      let columnIndex = 0;
      columnIndex < BOARD_COLUMNS.length;
      columnIndex += 1
    ) {
      const column = BOARD_COLUMNS[columnIndex];
      const target = gameBoard[row]?.[column];
      const button = buttons[rowIndex * BOARD_COLUMNS.length + columnIndex];
      if (
        button &&
        target &&
        typeof target === "object" &&
        typeof target.isSunk === "function"
      ) {
        button.style.backgroundColor = "black";
      }
    }
  }
}

export function renderShotsOnBoard(shots, boardSelector) {
  const board = requireElement(boardSelector);

  for (const shot of shots) {
    const button = board.querySelector(`.${shot.row}${shot.column}`);
    if (button) {
      button.style.backgroundColor = shot.result === "hit" ? "red" : "white";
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
  options = {},
) {
  if (typeof takeComputerTurn !== "function") {
    throw new TypeError("A computer-turn handler is required.");
  }

  const boardSelector = options.boardSelector || ".computerBoard";
  const computerBoard = requireElement(boardSelector);
  const isTouchShotMode = () => {
    if (options.confirmTouchShots === true) return true;
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches
    );
  };
  computerBoard.classList.add("attackBoard");
  computerBoard.replaceChildren();
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      const button = createCell(`${row}${column}`, row, column);
      const executeAttack = () => {
        if (
          gameState.phase !== GAME_PHASES.BATTLE ||
          gameState.turn !== (options.expectedTurn || GAME_TURNS.PLAYER)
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
        sunkShipCounterComp.textContent = `${computer.anotherShipSunk.length}`;
        if (
          options.attackingPlayer &&
          typeof options.attackingPlayer.recordShot === "function"
        ) {
          options.attackingPlayer.recordShot(row, column, result);
        }
        if (
          gameState.mode === GAME_MODES.PASS_AND_PLAY &&
          options.attackingPlayer
        ) {
          gameStatus.textContent = `${options.attackingPlayer.name}: ${result}`;
          conditionSpace.textContent = result === "hit" ? "Hit" : "Miss";
        }

        button.style.backgroundColor = result === "hit" ? "red" : "white";
        if (result === "hit") {
          if (
            gameState.mode === GAME_MODES.PASS_AND_PLAY &&
            options.defendingPlayer &&
            options.defendingPlayer.remainingShipCount === 0
          ) {
            conditionSpace.textContent = "Match won";
            gameStatus.textContent = `${options.attackingPlayer?.name || "Player"} wins`;
            if (typeof onPassTurn === "function") {
              onPassTurn(
                options.attackingPlayer?.name || "Player",
                options.attackingPlayer?.name || "Player",
              );
            }
            return;
          }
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
          onPassTurn(options.nextPlayer || "Player 2");
          return;
        }

        setGameTurn(gameState, GAME_TURNS.COMPUTER);
        conditionSpace.textContent = "Computers' Turn";
        takeComputerTurn();
      };

      button.addEventListener("click", () => {
        if (isTouchShotMode()) {
          if (
            gameState.phase !== GAME_PHASES.BATTLE ||
            gameState.turn !== (options.expectedTurn || GAME_TURNS.PLAYER)
          ) {
            return;
          }
          if (!options.touchState) {
            executeAttack();
            return;
          }
          const previous = options.touchState.getShot();
          if (previous?.row === row && previous?.column === column) {
            button.classList.remove("pendingShot");
            options.touchState.confirmShot();
            return;
          }
          if (typeof computerBoard.querySelectorAll === "function") {
            computerBoard
              .querySelectorAll(".pendingShot")
              .forEach((pending) => pending.classList.remove("pendingShot"));
          }
          button.classList.add("pendingShot");
          options.touchState.setShot(row, column, executeAttack);
          gameStatus.textContent = `Target ${row}${column} selected; tap it again to fire`;
          return;
        }
        executeAttack();
      });
      computerBoard.appendChild(button);
    }
  }
}
