import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { createComputerBoard, renderShotsOnBoard } from "./createBoards.js";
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
    appendChild(button) {
      this.children.push(button);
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
    style: {},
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

    createComputerBoard(
      target,
      { textContent: "0" },
      gameState,
      { textContent: "" },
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
    board.children[0].click();

    expect(target.receiveAttack).toHaveBeenCalledWith("A", 0);
    expect(attackingPlayer.recordShot).toHaveBeenCalledWith("A", 0, "miss");
    expect(onPassTurn).toHaveBeenCalledWith("Player 1");
    expect(board.children[0].style.backgroundColor).toBe("white");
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

    expect(board.children[0].style.backgroundColor).toBe("red");
    expect(sunkCounter.textContent).toBe("1");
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

    expect(board.children[0].style.backgroundColor).toBe("red");
    expect(board.children[12].style.backgroundColor).toBe("white");
  });
});
