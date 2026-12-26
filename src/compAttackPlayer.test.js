import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { compAttackPlayer } from "./compAttackPlayer.js";
import {
  beginBattle,
  createGameState,
  GAME_PHASES,
  GAME_TURNS,
  setGameTurn,
} from "./gameState.js";
import { resetMatchForRematch } from "./rematch.js";
import { createTouchInteractionState } from "./touchInteraction.js";
import { createPlayerState } from "./playerState.js";
import { SUNK_SHIP_CLASS } from "./feedback.js";

const originalDocument = globalThis.document;

function createCell() {
  const classes = new Set();
  return {
    dataset: { boardLabel: "Player board" },
    style: {},
    attributes: {},
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
    },
  };
}

function installDocument(cells) {
  globalThis.document = {
    querySelector(selector) {
      return cells.get(selector) || null;
    },
  };
}

function createTarget({
  result = "hit",
  sunk = false,
  sunkCoordinates,
  sunkBefore = 0,
} = {}) {
  let lastAttack = null;
  const target = {
    visitedCoord: [],
    anotherShipSunk: Array.from({ length: sunkBefore }, () => "Sunk"),
    receiveAttack: jest.fn((row, column) => {
      target.visitedCoord.push([row, column]);
      lastAttack = {
        row,
        column,
        result,
        sunk,
        sunkCoordinates: sunk ? sunkCoordinates : undefined,
      };
      if (sunk) target.anotherShipSunk.push("Sunk");
      return result;
    }),
    lastAttack() {
      return lastAttack;
    },
  };
  return target;
}

afterEach(() => {
  if (originalDocument === undefined) {
    delete globalThis.document;
  } else {
    globalThis.document = originalDocument;
  }
});

describe("compAttackPlayer", () => {
  test("starts with fresh AI state after a rematch", () => {
    const gameState = createGameState();
    beginBattle(gameState);
    setGameTurn(gameState, GAME_TURNS.COMPUTER);

    const status = { textContent: "" };
    const condition = { textContent: "" };
    const counter = { textContent: "0" };
    const cell = createCell();
    installDocument(new Map([[".A0player", cell]]));
    const firstTarget = createTarget({ result: "hit" });
    const firstHandler = compAttackPlayer(
      firstTarget,
      counter,
      gameState,
      status,
      condition,
      "tactical",
      () => {},
      { random: () => 0 },
    );

    firstHandler();
    expect(firstHandler.getAIState().visitedCoordinates).toEqual([["A", 0]]);
    expect(firstHandler.getAIState().unsunkHits).toEqual([["A", 0]]);

    const reset = resetMatchForRematch({
      gameState,
      mode: gameState.mode,
      touchInteraction: createTouchInteractionState(),
    });
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
    expect(gameState.turn).toBeNull();
    expect(reset.matchState.players.computer.shotHistory).toEqual([]);

    beginBattle(gameState);
    setGameTurn(gameState, GAME_TURNS.COMPUTER);
    const secondCell = createCell();
    installDocument(new Map([[".A0player", secondCell]]));
    const secondTarget = createTarget({ result: "hit" });
    const onShotResult = jest.fn();
    const secondHandler = compAttackPlayer(
      secondTarget,
      counter,
      gameState,
      status,
      condition,
      "tactical",
      () => {},
      {
        random: () => 0,
        attackingPlayer: reset.matchState.players.computer,
        onShotResult,
      },
    );

    expect(secondHandler).not.toBe(firstHandler);
    expect(secondHandler.getAIState()).not.toBe(firstHandler.getAIState());
    expect(secondHandler.getAIState().visitedCoordinates).toEqual([]);
    expect(secondHandler.getAIState().unsunkHits).toEqual([]);

    secondHandler();
    expect(reset.matchState.players.computer.shotHistory).toEqual([
      { row: "A", column: 0, result: "hit" },
    ]);
    expect(onShotResult).toHaveBeenCalledWith(
      expect.objectContaining({
        attacker: "Computer",
        row: "A",
        column: 0,
        result: "hit",
        sunk: false,
      }),
    );
  });

  test("dispatches sunk feedback and ends the match on the tenth sunk ship", () => {
    const gameState = createGameState();
    beginBattle(gameState);
    setGameTurn(gameState, GAME_TURNS.COMPUTER);
    const status = { textContent: "" };
    const condition = { textContent: "" };
    const counter = { textContent: "0" };
    const targetCell = createCell();
    const hullCell = createCell();
    installDocument(
      new Map([
        [".A0player", targetCell],
        [".A1player", hullCell],
      ]),
    );
    const target = createTarget({
      result: "hit",
      sunk: true,
      sunkCoordinates: [
        ["A", 0],
        ["A", 1],
      ],
      sunkBefore: 9,
    });
    const attackingPlayer = createPlayerState("computer", "Computer");
    const onShotResult = jest.fn();
    const onGameOver = jest.fn();
    const takeComputerTurn = compAttackPlayer(
      target,
      counter,
      gameState,
      status,
      condition,
      "tactical",
      () => {},
      {
        random: () => 0,
        attackingPlayer,
        onShotResult,
        onGameOver,
      },
    );

    takeComputerTurn();

    expect(counter.textContent).toBe("10");
    expect(targetCell.dataset.feedback).toBe("sunk");
    expect(hullCell.classList.contains(SUNK_SHIP_CLASS)).toBe(true);
    expect(attackingPlayer.shotHistory).toEqual([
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
    ]);
    expect(onShotResult).toHaveBeenCalledWith(
      expect.objectContaining({
        attacker: "Computer",
        row: "A",
        column: 0,
        result: "hit",
        sunk: true,
      }),
    );
    expect(onGameOver).toHaveBeenCalledWith(
      expect.objectContaining({ winner: "Computer" }),
    );
    expect(gameState.phase).toBe(GAME_PHASES.GAME_OVER);
    expect(condition.textContent).toBe("Computer is the Winner");
    expect(status.textContent).toBe(
      "Computer is the winner. Play again to start a new match.",
    );
  });
});
