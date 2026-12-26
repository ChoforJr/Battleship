import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { createComputerBoard } from "./createBoards.js";
import { BOARD_ROWS } from "./boardCoordinates.js";
import {
  beginBattle,
  completePrivacyHandoff,
  createGameState,
  enterPrivacyHandoff,
  GAME_MODES,
  GAME_PHASES,
  GAME_TURNS,
} from "./gameState.js";
import { isFleetPlaced } from "./fleet.js";
import { createMatchState } from "./playerState.js";
import { placeFleetRandomly } from "./placeFleetRandomly.js";

const originalDocument = globalThis.document;

function createBoardElement() {
  const classes = new Set();
  return {
    children: [],
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
    },
    replaceChildren() {
      this.children = [];
    },
    setAttribute(name, value) {
      this[name] = value;
    },
    addEventListener(eventName, listener) {
      this.listeners ||= {};
      this.listeners[eventName] = listener;
    },
    appendChild(button) {
      this.children.push(button);
    },
    querySelectorAll(selector) {
      if (selector === "button") return this.children;
      if (selector === ".pendingShot") {
        return this.children.filter((button) =>
          button.classList.contains("pendingShot"),
        );
      }
      return [];
    },
    querySelector(selector) {
      return this.children.find((button) =>
        button.classList.contains(selector.slice(1)),
      );
    },
  };
}

function createButton() {
  const listeners = {};
  const classes = new Set();
  return {
    dataset: {},
    style: {},
    setAttribute(name, value) {
      this[name] = value;
    },
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
    },
    addEventListener(eventName, listener) {
      listeners[eventName] = listener;
    },
    click() {
      listeners.click();
    },
    focus() {},
  };
}

function createSeededRandom(initialSeed) {
  let seed = initialSeed >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function cellIndex(row, column) {
  return BOARD_ROWS.indexOf(row) * 10 + column;
}

function installBoardDocument(playerBoard, computerBoard) {
  globalThis.document = {
    createElement: createButton,
    querySelector(selector) {
      if (selector === ".playerBoard") return playerBoard;
      if (selector === ".computerBoard") return computerBoard;
      return null;
    },
  };
}

afterEach(() => {
  if (originalDocument === undefined) {
    delete globalThis.document;
  } else {
    globalThis.document = originalDocument;
  }
});

describe("pass-and-play turn transitions", () => {
  let gameState;
  let matchState;
  let playerOne;
  let playerTwo;
  let playerBoard;
  let computerBoard;
  let status;
  let condition;

  beforeEach(() => {
    gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    matchState = createMatchState(GAME_MODES.PASS_AND_PLAY);
    ({ playerOne, playerTwo } = matchState.players);
    playerBoard = createBoardElement();
    computerBoard = createBoardElement();
    installBoardDocument(playerBoard, computerBoard);
    status = { textContent: "" };
    condition = { textContent: "" };
  });

  test("completes placement for both players through the handoff before battle", () => {
    const random = createSeededRandom(0xabc123);
    expect(placeFleetRandomly(playerOne.board, playerOne.fleet, random)).toBe(
      true,
    );
    expect(isFleetPlaced(playerOne.board, playerOne.fleet)).toBe(true);
    expect(isFleetPlaced(playerTwo.board, playerTwo.fleet)).toBe(false);

    expect(enterPrivacyHandoff(gameState, "Player 2")).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
    expect(gameState.privacy.nextPlayer).toBe("Player 2");
    expect(beginBattle(gameState)).toBe(false);

    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
    expect(gameState.placementPlayer).toBe("player-two");
    expect(gameState.privacy.active).toBe(false);

    expect(placeFleetRandomly(playerTwo.board, playerTwo.fleet, random)).toBe(
      true,
    );
    expect(isFleetPlaced(playerTwo.board, playerTwo.fleet)).toBe(true);
    expect(beginBattle(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.BATTLE);
    expect(gameState.turn).toBe(GAME_TURNS.PLAYER);
  });

  test("gates attack turn switches behind handoffs and keeps player state isolated", () => {
    const random = createSeededRandom(0xabc123);
    placeFleetRandomly(playerOne.board, playerOne.fleet, random);
    placeFleetRandomly(playerTwo.board, playerTwo.fleet, random);
    beginBattle(gameState);

    const onPassTurn = jest.fn((nextPlayer, pendingWinner) => {
      enterPrivacyHandoff(gameState, nextPlayer, pendingWinner);
    });
    const onShotResult = jest.fn();

    createComputerBoard(
      playerTwo.board,
      { textContent: "0" },
      gameState,
      status,
      condition,
      () => {},
      onPassTurn,
      {
        boardSelector: ".computerBoard",
        expectedTurn: GAME_TURNS.PLAYER,
        nextPlayer: "Player 2",
        attackingPlayer: playerOne,
        defendingPlayer: playerTwo,
        onShotResult,
      },
    );

    const [hitRow, hitColumn] = playerTwo.board.addedCoords[0];
    computerBoard.children[cellIndex(hitRow, hitColumn)].click();

    expect(playerTwo.board.visitedCoord).toEqual([[hitRow, hitColumn]]);
    expect(playerOne.shotHistory).toHaveLength(1);
    expect(playerTwo.shotHistory).toEqual([]);
    expect(playerOne.board.visitedCoord).toEqual([]);
    expect(playerTwo.remainingShipCount).toBe(10);
    expect(onPassTurn).toHaveBeenCalledWith("Player 2");
    expect(onShotResult).toHaveBeenCalledTimes(1);
    expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
    expect(gameState.turn).toBeNull();
    expect(gameState.privacy.nextPlayer).toBe("Player 2");

    const unvisitedTarget = playerTwo.board.addedCoords[1];
    computerBoard.children[cellIndex(...unvisitedTarget)].click();
    expect(playerTwo.board.visitedCoord).toHaveLength(1);
    expect(playerOne.shotHistory).toHaveLength(1);
    expect(onPassTurn).toHaveBeenCalledTimes(1);

    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.BATTLE);
    expect(gameState.turn).toBe(GAME_TURNS.COMPUTER);

    const passBack = jest.fn((nextPlayer, pendingWinner) => {
      enterPrivacyHandoff(gameState, nextPlayer, pendingWinner);
    });
    createComputerBoard(
      playerOne.board,
      { textContent: "0" },
      gameState,
      status,
      condition,
      () => {},
      passBack,
      {
        boardSelector: ".playerBoard",
        expectedTurn: GAME_TURNS.COMPUTER,
        nextPlayer: "Player 1",
        attackingPlayer: playerTwo,
        defendingPlayer: playerOne,
      },
    );

    const [secondHitRow, secondHitColumn] = playerOne.board.addedCoords[0];
    playerBoard.children[cellIndex(secondHitRow, secondHitColumn)].click();

    expect(playerOne.board.visitedCoord).toEqual([
      [secondHitRow, secondHitColumn],
    ]);
    expect(playerTwo.board.visitedCoord).toEqual([[hitRow, hitColumn]]);
    expect(playerOne.shotHistory).toHaveLength(1);
    expect(playerTwo.shotHistory).toHaveLength(1);
    expect(playerTwo.shotHistory[0]).toEqual({
      row: secondHitRow,
      column: secondHitColumn,
      result: "hit",
    });
    expect(passBack).toHaveBeenCalledWith("Player 1");
    expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
    expect(gameState.privacy.nextPlayer).toBe("Player 1");

    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.BATTLE);
    expect(gameState.turn).toBe(GAME_TURNS.PLAYER);
  });

  test("detects a winner after the final sink and preserves the winner through handoff", () => {
    const random = createSeededRandom(0xabc123);
    placeFleetRandomly(playerOne.board, playerOne.fleet, random);
    placeFleetRandomly(playerTwo.board, playerTwo.fleet, random);
    beginBattle(gameState);

    const lastShip = playerTwo.fleet.at(-1);
    const lastShipCells = playerTwo.board.addedCoords.filter(
      ([row, column]) => playerTwo.board.gameBoard[row][column] === lastShip,
    );
    const finalCell = lastShipCells.at(-1);
    const preSunkCells = playerTwo.board.addedCoords.filter(
      ([row, column]) =>
        !(
          row === finalCell[0] &&
          column === finalCell[1] &&
          playerTwo.board.gameBoard[row][column] === lastShip
        ),
    );
    preSunkCells.forEach(([row, column]) => {
      expect(playerTwo.board.receiveAttack(row, column)).toBe("hit");
    });
    expect(playerTwo.remainingShipCount).toBe(1);

    const onPassTurn = jest.fn((nextPlayer, pendingWinner) => {
      enterPrivacyHandoff(gameState, nextPlayer, pendingWinner);
    });
    createComputerBoard(
      playerTwo.board,
      { textContent: "0" },
      gameState,
      status,
      condition,
      () => {},
      onPassTurn,
      {
        boardSelector: ".computerBoard",
        expectedTurn: GAME_TURNS.PLAYER,
        nextPlayer: "Player 2",
        attackingPlayer: playerOne,
        defendingPlayer: playerTwo,
      },
    );

    computerBoard.children[cellIndex(...finalCell)].click();

    expect(playerTwo.remainingShipCount).toBe(0);
    expect(playerTwo.board.anotherShipSunk).toHaveLength(10);
    expect(playerOne.shotHistory.at(-1)).toEqual(
      expect.objectContaining({
        row: finalCell[0],
        column: finalCell[1],
        result: "hit",
        sunk: true,
      }),
    );
    expect(condition.textContent).toBe("Match won");
    expect(status.textContent).toBe("Player 1 wins");
    expect(onPassTurn).toHaveBeenCalledWith("Player 1", "Player 1");
    expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
    expect(gameState.privacy.pendingWinner).toBe("Player 1");

    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.GAME_OVER);
    expect(gameState.turn).toBeNull();
    expect(gameState.winner).toBe("Player 1");
    expect(gameState.privacy).toEqual({
      active: false,
      nextPlayer: null,
      returnToPhase: null,
    });
  });
});
