import { afterEach, describe, expect, jest, test } from "@jest/globals";
import {
  createComputerBoard,
  getShipTypeFromName,
  renderShotsOnBoard,
} from "./createBoards.js";
import { GAME_MODES, GAME_PHASES, GAME_TURNS } from "./gameState.js";
import { createTouchInteractionState } from "./touchInteraction.js";

const originalDocument = globalThis.document;

function createBoardElement() {
  const classes = new Set();
  const board = {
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
  return board;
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

afterEach(() => {
  if (originalDocument === undefined) {
    delete globalThis.document;
  } else {
    globalThis.document = originalDocument;
  }
});

describe("createComputerBoard", () => {
  test("allows Player 2 to attack Player 1's board on Player 2's turn", () => {
    const board = createBoardElement();
    globalThis.document = {
      createElement: createButton,
      querySelector: () => board,
    };
    const target = {
      anotherShipSunk: [],
      receiveAttack: jest.fn(() => "miss"),
    };
    const attackingPlayer = {
      id: "player-two",
      name: "Player 2",
      recordShot: jest.fn(),
    };
    const gameState = {
      phase: GAME_PHASES.BATTLE,
      turn: GAME_TURNS.COMPUTER,
      mode: GAME_MODES.PASS_AND_PLAY,
    };
    const onPassTurn = jest.fn();
    const gameStatus = { textContent: "" };

    createComputerBoard(
      target,
      { textContent: "0" },
      gameState,
      gameStatus,
      { textContent: "" },
      () => {},
      onPassTurn,
      {
        boardSelector: ".playerBoard",
        expectedTurn: GAME_TURNS.COMPUTER,
        nextPlayer: "Player 1",
        attackingPlayer,
      },
    );

    expect(board.classList.contains("attackBoard")).toBe(true);
    expect(board["aria-label"]).toBe("Opponent board targets");
    expect(board.children).toHaveLength(100);
    expect(board.children[0].tabIndex).toBe(0);
    expect(board.children.slice(1).every((cell) => cell.tabIndex === -1)).toBe(
      true,
    );
    expect(board.children[0]["aria-label"]).toBe(
      "Opponent board, A 0, not targeted",
    );
    board.children[0].click();

    expect(target.receiveAttack).toHaveBeenCalledWith("A", 0);
    expect(attackingPlayer.recordShot).toHaveBeenCalledWith("A", 0, "miss");
    expect(onPassTurn).toHaveBeenCalledWith("Player 1");
    expect(board.children[0].dataset.state).toBe("miss");
    expect(board.children[0].dataset.feedback).toBe("miss");
    expect(gameStatus.textContent).toBe("Player 2: Miss at A 0");
    expect(board.children[0]["aria-label"]).toBe("Opponent board, A 0, miss");
    expect(gameState.mode).toBe(GAME_MODES.PASS_AND_PLAY);
  });

  test("records hit feedback and sunk ships when attacking", () => {
    const board = createBoardElement();
    globalThis.document = {
      createElement: createButton,
      querySelector: () => board,
    };
    const target = {
      anotherShipSunk: ["Sunk"],
      receiveAttack: jest.fn(() => "hit"),
    };
    const gameState = {
      phase: GAME_PHASES.BATTLE,
      turn: GAME_TURNS.PLAYER,
      mode: GAME_MODES.COMPUTER,
    };
    const sunkCounter = { textContent: "0" };

    createComputerBoard(
      target,
      sunkCounter,
      gameState,
      { textContent: "" },
      { textContent: "" },
      () => {},
    );
    board.children[0].click();

    expect(board.children[0].dataset.state).toBe("hit");
    expect(board.children[0].dataset.feedback).toBe("hit");
    expect(sunkCounter.textContent).toBe("1");
    expect(board.children[0]["aria-label"]).toBe("Opponent board, A 0, hit");
  });

  test("marks a hit result, records sunk metadata, and dispatches feedback", () => {
    const board = createBoardElement();
    globalThis.document = {
      createElement: createButton,
      querySelector: () => board,
    };
    const sunkCoordinates = [
      ["A", 0],
      ["A", 1],
    ];
    const target = {
      anotherShipSunk: [],
      lastAttack: () => ({ sunk: true, sunkCoordinates }),
      receiveAttack: jest.fn(() => {
        target.anotherShipSunk.push("Sunk");
        return "hit";
      }),
    };
    const gameState = {
      phase: GAME_PHASES.BATTLE,
      turn: GAME_TURNS.PLAYER,
      mode: GAME_MODES.PASS_AND_PLAY,
    };
    const attackingPlayer = {
      name: "Player 1",
      recordShot: jest.fn(),
    };
    const onShotResult = jest.fn();
    const conditionSpace = { textContent: "" };
    const gameStatus = { textContent: "" };

    createComputerBoard(
      target,
      { textContent: "0" },
      gameState,
      gameStatus,
      conditionSpace,
      () => {},
      () => {},
      {
        attackingPlayer,
        expectedTurn: GAME_TURNS.PLAYER,
        onShotResult,
      },
    );
    board.children[0].click();

    expect(board.children[0].dataset.feedback).toBe("sunk");
    expect(board.children[0].classList.contains("feedback-sunk")).toBe(true);
    expect(board.children[1].classList.contains("feedback-sunk-ship")).toBe(
      true,
    );
    expect(board.children[0]["aria-label"]).toBe("Opponent board, A 0, sunk");
    expect(conditionSpace.textContent).toBe("Sunk");
    expect(gameStatus.textContent).toBe("Player 1: Sunk at A 0");
    expect(attackingPlayer.recordShot).toHaveBeenCalledWith("A", 0, "hit", {
      sunk: true,
      sunkCoordinates,
    });
    expect(onShotResult).toHaveBeenCalledWith(
      expect.objectContaining({
        attacker: "Player 1",
        row: "A",
        column: 0,
        result: "hit",
        sunk: true,
        sunkCoordinates,
        cell: board.children[0],
      }),
    );
  });

  test("marks misses without blocking the next valid attack", () => {
    const board = createBoardElement();
    globalThis.document = {
      createElement: createButton,
      querySelector: () => board,
    };
    let attackCount = 0;
    const target = {
      anotherShipSunk: [],
      receiveAttack: jest.fn(() => {
        attackCount += 1;
        return attackCount === 1 ? "miss" : "hit";
      }),
    };
    const gameState = {
      phase: GAME_PHASES.BATTLE,
      turn: GAME_TURNS.PLAYER,
      mode: GAME_MODES.PASS_AND_PLAY,
    };
    const onShotResult = jest.fn();

    createComputerBoard(
      target,
      { textContent: "0" },
      gameState,
      { textContent: "" },
      { textContent: "" },
      () => {},
      () => {},
      { onShotResult },
    );
    board.children[0].click();
    board.children[1].click();

    expect(board.children[0].dataset.feedback).toBe("miss");
    expect(board.children[1].dataset.feedback).toBe("hit");
    expect(target.receiveAttack).toHaveBeenCalledTimes(2);
    expect(onShotResult).toHaveBeenCalledTimes(2);
    expect(onShotResult).toHaveBeenLastCalledWith(
      expect.objectContaining({
        row: "A",
        column: 1,
        result: "hit",
        sunk: false,
      }),
    );
  });

  test("requires a second tap on the selected cell to fire on touch", () => {
    const board = createBoardElement();
    globalThis.document = {
      createElement: createButton,
      querySelector: () => board,
    };
    const target = {
      anotherShipSunk: [],
      receiveAttack: jest.fn(() => "miss"),
    };
    const touchState = createTouchInteractionState();

    createComputerBoard(
      target,
      { textContent: "0" },
      {
        phase: GAME_PHASES.BATTLE,
        turn: GAME_TURNS.PLAYER,
        mode: GAME_MODES.COMPUTER,
      },
      { textContent: "" },
      { textContent: "" },
      () => {},
      () => {},
      { confirmTouchShots: true, touchState },
    );

    board.children[0].click();
    expect(target.receiveAttack).not.toHaveBeenCalled();
    expect(touchState.getShot()).not.toBeNull();

    board.children[1].click();
    expect(target.receiveAttack).not.toHaveBeenCalled();
    expect(touchState.getShot()).toMatchObject({ row: "A", column: 1 });

    board.children[1].click();
    expect(target.receiveAttack).toHaveBeenCalledWith("A", 1);
    expect(target.receiveAttack).toHaveBeenCalledTimes(1);
    expect(touchState.getShot()).toBeNull();
  });
});

describe("renderShotsOnBoard", () => {
  test("restores hit and miss colors after a board redraw", () => {
    const board = createBoardElement();
    globalThis.document = {
      createElement: createButton,
      querySelector: () => board,
    };

    createComputerBoard(
      { receiveAttack: () => "miss", anotherShipSunk: [] },
      { textContent: "0" },
      {
        phase: GAME_PHASES.PLACEMENT,
        turn: null,
        mode: GAME_MODES.COMPUTER,
      },
      { textContent: "" },
      { textContent: "" },
      () => {},
    );
    renderShotsOnBoard(
      [
        { row: "A", column: 0, result: "hit" },
        { row: "B", column: 2, result: "miss" },
      ],
      ".board",
    );

    expect(board.children[0].dataset.state).toBe("hit");
    expect(board.children[12].dataset.state).toBe("miss");
    expect(board.children[0].dataset.feedback).toBe("hit");
    expect(board.children[12].dataset.feedback).toBe("miss");
    expect(board.children[0]["aria-label"]).toBe("Opponent board, A 0, hit");
    expect(board.children[12]["aria-label"]).toBe("Opponent board, B 2, miss");
  });

  test("restores sunk feedback for every hit cell on a sunk ship", () => {
    const board = createBoardElement();
    globalThis.document = {
      createElement: createButton,
      querySelector: () => board,
    };

    createComputerBoard(
      { receiveAttack: () => "miss", anotherShipSunk: [] },
      { textContent: "0" },
      {
        phase: GAME_PHASES.PLACEMENT,
        turn: null,
        mode: GAME_MODES.COMPUTER,
      },
      { textContent: "" },
      { textContent: "" },
      () => {},
    );
    renderShotsOnBoard(
      [
        {
          row: "A",
          column: 0,
          result: "hit",
          sunk: true,
          sunkCoordinates: [
            ["A", 0],
            ["A", 1],
          ],
        },
      ],
      ".board",
    );

    expect(board.children[0].dataset.feedback).toBe("sunk");
    expect(board.children[0].classList.contains("feedback-sunk")).toBe(true);
    expect(board.children[1].classList.contains("feedback-sunk-ship")).toBe(
      true,
    );
    expect(board.children[0]["aria-label"]).toBe("Opponent board, A 0, sunk");
  });
});

describe("getShipTypeFromName", () => {
  test("maps fleet ship names to distinct visual types", () => {
    expect(getShipTypeFromName("Patrol Boat 1")).toBe("patrol");
    expect(getShipTypeFromName("Submarine 1")).toBe("submarine");
    expect(getShipTypeFromName("Destroyer 2")).toBe("destroyer");
    expect(getShipTypeFromName("Battleship 1")).toBe("battleship");
    expect(getShipTypeFromName("Carrier 1")).toBe("carrier");
    expect(getShipTypeFromName("Unknown vessel")).toBeNull();
    expect(getShipTypeFromName(undefined)).toBeNull();
  });
});
