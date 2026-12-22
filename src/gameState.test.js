import { describe, expect, test } from "@jest/globals";
import {
  beginBattle,
  createGameState,
  endGame,
  GAME_PHASES,
  GAME_TURNS,
  setGameTurn,
} from "./gameState.js";

describe("game state", () => {
  test("transitions from placement to player battle turns explicitly", () => {
    const gameState = createGameState();
    expect(gameState).toEqual({
      phase: GAME_PHASES.PLACEMENT,
      turn: null,
    });

    expect(beginBattle(gameState)).toBe(true);
    expect(gameState).toEqual({
      phase: GAME_PHASES.BATTLE,
      turn: GAME_TURNS.PLAYER,
    });
  });

  test("rejects turns outside battle and transitions to game over", () => {
    const gameState = createGameState();
    expect(setGameTurn(gameState, GAME_TURNS.COMPUTER)).toBe(false);
    expect(beginBattle(gameState)).toBe(true);
    expect(setGameTurn(gameState, "unknown")).toBe(false);
    expect(setGameTurn(gameState, GAME_TURNS.COMPUTER)).toBe(true);
    expect(gameState.turn).toBe(GAME_TURNS.COMPUTER);

    expect(endGame(gameState)).toBe(true);
    expect(gameState).toEqual({
      phase: GAME_PHASES.GAME_OVER,
      turn: null,
    });
    expect(beginBattle(gameState)).toBe(false);
  });
});
