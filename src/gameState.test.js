import { describe, expect, test } from "@jest/globals";
import {
  beginBattle,
  createGameState,
  endGame,
  GAME_MODES,
  GAME_PHASES,
  GAME_TURNS,
  setGameMode,
  setGameTurn,
} from "./gameState.js";

describe("game state", () => {
  test("defaults to computer mode and accepts pass-and-play mode", () => {
    expect(createGameState().mode).toBe(GAME_MODES.COMPUTER);
    expect(createGameState(GAME_MODES.PASS_AND_PLAY).mode).toBe(
      GAME_MODES.PASS_AND_PLAY,
    );
    expect(createGameState("unknown").mode).toBe(GAME_MODES.COMPUTER);
  });

  test("changes only to supported game modes", () => {
    const gameState = createGameState();
    expect(setGameMode(gameState, GAME_MODES.PASS_AND_PLAY)).toBe(true);
    expect(gameState.mode).toBe(GAME_MODES.PASS_AND_PLAY);
    expect(setGameMode(gameState, "unknown")).toBe(false);
    expect(gameState.mode).toBe(GAME_MODES.PASS_AND_PLAY);
  });

  test("transitions from placement to player battle turns explicitly", () => {
    const gameState = createGameState();
    expect(gameState).toEqual({
      phase: GAME_PHASES.PLACEMENT,
      turn: null,
      mode: GAME_MODES.COMPUTER,
    });

    expect(beginBattle(gameState)).toBe(true);
    expect(gameState).toEqual({
      phase: GAME_PHASES.BATTLE,
      turn: GAME_TURNS.PLAYER,
      mode: GAME_MODES.COMPUTER,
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
      mode: GAME_MODES.COMPUTER,
    });
    expect(beginBattle(gameState)).toBe(false);
  });
});
