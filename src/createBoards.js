import { BOARD_COLUMNS, BOARD_ROWS } from "./boardCoordinates.js";
import {
  GAME_PHASES,
  GAME_MODES,
  GAME_TURNS,
  endGame,
  setGameTurn,
} from "./gameState.js";
import { requireElement } from "./dom.js";
import { setupBoardKeyboardNavigation } from "./boardKeyboardNavigation.js";
import { markShotCell, markSunkShipCell } from "./feedback.js";

const SHIP_TYPE_PREFIXES = Object.freeze([
  ["Patrol Boat", "patrol"],
  ["Submarine", "submarine"],
  ["Destroyer", "destroyer"],
  ["Battleship", "battleship"],
  ["Carrier", "carrier"],
]);

export function getShipTypeFromName(name) {
  if (typeof name !== "string") return null;
  const match = SHIP_TYPE_PREFIXES.find(([prefix]) => name.startsWith(prefix));
  return match ? match[1] : null;
}

function setShipType(button, name) {
  const shipType = getShipTypeFromName(name);
  if (button?.dataset && shipType) {
    button.dataset.shipType = shipType;
  }
}

function createCell(className, row, column, boardLabel, state, shipType) {
  const button = document.createElement("button");
  button.classList.add(className);
  if (row !== undefined && column !== undefined) {
    if (!button.dataset) button.dataset = {};
    button.dataset.row = row;
    button.dataset.column = `${column}`;
    button.dataset.boardLabel = boardLabel;
    button.dataset.state = state;
    if (shipType) button.dataset.shipType = shipType;
    button.setAttribute(
      "aria-label",
      `${boardLabel}, ${row} ${column}, ${state}`,
    );
  }
  button.type = "button";
  button.tabIndex = -1;
  return button;
}

function boardCellState(cell) {
  return typeof cell === "object" ? "ship" : "empty";
}

function setCellState(button, state) {
  button.dataset.state = state;
  button.setAttribute(
    "aria-label",
    `${button.dataset.boardLabel}, ${button.dataset.row} ${button.dataset.column}, ${state}`,
  );
}

export function updateBoardCellState(
  row,
  column,
  boardSelector,
  state,
  shipName,
) {
  const board = requireElement(boardSelector);
  const button = board.querySelector(
    `.${row}${column}${boardSelector === ".playerBoard" ? "player" : ""}`,
  );
  if (button) {
    setCellState(button, state);
    if (state === "ship") setShipType(button, shipName);
  }
}

export function createPlayerBoard(gameBoard) {
  const playerBoard = requireElement(".playerBoard");
  playerBoard.classList.remove("attackBoard");
  playerBoard.setAttribute("role", "group");
  playerBoard.setAttribute("aria-labelledby", "playerBoardTitle");
  playerBoard.replaceChildren();
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      if (!gameBoard[row] || gameBoard[row][column] === undefined) {
        throw new Error(`Invalid player board cell: ${row}${column}`);
      }
      const target = gameBoard[row][column];
      playerBoard.appendChild(
        createCell(
          `${row}${column}player`,
          row,
          column,
          "Player board",
          boardCellState(target),
          getShipTypeFromName(target?.name),
        ),
      );
    }
  }
  setupBoardKeyboardNavigation(playerBoard);
}

export function createOwnBoard(gameBoard, boardSelector) {
  const board = requireElement(boardSelector);
  board.classList.remove("attackBoard");
  board.setAttribute("role", "group");
  board.setAttribute(
    "aria-label",
    boardSelector === ".playerBoard" ? "Player 1 board" : "Player 2 board",
  );
  board.replaceChildren();
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      if (!gameBoard[row] || gameBoard[row][column] === undefined) {
        throw new Error(`Invalid board cell: ${row}${column}`);
      }
      const target = gameBoard[row][column];
      board.appendChild(
        createCell(
          `${row}${column}`,
          row,
          column,
          boardSelector === ".playerBoard"
            ? "Player 1 board"
            : "Player 2 board",
          boardCellState(target),
          getShipTypeFromName(target?.name),
        ),
      );
    }
  }
  setupBoardKeyboardNavigation(board);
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
        setCellState(button, "ship");
        setShipType(button, target.name);
      }
    }
  }
}

export function renderShotsOnBoard(shots, boardSelector) {
  const board = requireElement(boardSelector);

  for (const shot of shots) {
    const button = board.querySelector(`.${shot.row}${shot.column}`);
    if (button) {
      const sunk = shot.sunk === true;
      markShotCell(button, { result: shot.result, sunk });
      setCellState(button, sunk ? "sunk" : shot.result);
    }
    if (shot.sunk === true && Array.isArray(shot.sunkCoordinates)) {
      for (const [sunkRow, sunkColumn] of shot.sunkCoordinates) {
        const sunkCell = board.querySelector(`.${sunkRow}${sunkColumn}`);
        if (sunkCell) markSunkShipCell(sunkCell);
      }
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
  computerBoard.setAttribute("role", "group");
  computerBoard.setAttribute("aria-label", "Opponent board targets");
  computerBoard.replaceChildren();
  for (const row of BOARD_ROWS) {
    for (const column of BOARD_COLUMNS) {
      const button = createCell(
        `${row}${column}`,
        row,
        column,
        "Opponent board",
        "not targeted",
      );
      const executeAttack = () => {
        if (
          gameState.phase !== GAME_PHASES.BATTLE ||
          gameState.turn !== (options.expectedTurn || GAME_TURNS.PLAYER)
        ) {
          return;
        }

        const previousSunkCount = computer.anotherShipSunk.length;
        const result = computer.receiveAttack(row, column);
        if (result === "Invalid Coordinates" || result === "Already visited") {
          return;
        }
        if (result !== "miss" && result !== "hit") {
          throw new Error(`Unexpected attack result: ${result}`);
        }
        const lastAttack =
          typeof computer.lastAttack === "function"
            ? computer.lastAttack()
            : null;
        const sunk =
          result === "hit" &&
          (lastAttack?.sunk === true ||
            computer.anotherShipSunk.length > previousSunkCount);
        const sunkCoordinates =
          sunk && Array.isArray(lastAttack?.sunkCoordinates)
            ? lastAttack.sunkCoordinates
            : undefined;
        sunkShipCounterComp.textContent = `${computer.anotherShipSunk.length}`;
        if (
          options.attackingPlayer &&
          typeof options.attackingPlayer.recordShot === "function"
        ) {
          if (sunk) {
            options.attackingPlayer.recordShot(row, column, result, {
              sunk: true,
              sunkCoordinates,
            });
          } else {
            options.attackingPlayer.recordShot(row, column, result);
          }
        }
        const attackerName = options.attackingPlayer?.name;
        const resultLabel = sunk ? "Sunk" : result === "hit" ? "Hit" : "Miss";
        if (gameState.mode === GAME_MODES.PASS_AND_PLAY && attackerName) {
          conditionSpace.textContent = resultLabel;
        }

        markShotCell(button, { result, sunk });
        setCellState(button, sunk ? "sunk" : result);
        const sunkCells =
          sunk && sunkCoordinates
            ? sunkCoordinates
                .map(([sunkRow, sunkColumn]) =>
                  computerBoard.querySelector(`.${sunkRow}${sunkColumn}`),
                )
                .filter(Boolean)
            : [];
        for (const sunkCell of sunkCells) {
          markSunkShipCell(sunkCell);
        }
        gameStatus.textContent = `${attackerName ? `${attackerName}: ` : ""}${resultLabel} at ${row} ${column}`;
        options.onShotResult?.({
          attacker: attackerName || "Player",
          row,
          column,
          result,
          sunk,
          sunkCoordinates,
          cell: button,
          sunkCells,
          statusElement: conditionSpace,
          gameStatus,
        });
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
            const winnerName = attackerName || "Player";
            endGame(gameState);
            conditionSpace.textContent = `${winnerName} is the Winner`;
            gameStatus.textContent = `${winnerName} is the winner. Play again to start a new match.`;
            options.onGameOver?.({ winner: winnerName, gameState });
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
  setupBoardKeyboardNavigation(computerBoard);
}
