import { describe, expect, test } from "@jest/globals";
import {
  beginBattle,
  createGameState,
  endGame,
  GAME_MODES,
  GAME_PHASES,
  GAME_TURNS,
  completePrivacyHandoff,
  enterPrivacyHandoff,
  setGameMode,
  setGameTurn,
  setPlacementPlayer,
  isActivePlacementPlayer,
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
      placementPlayer: "player",
      privacy: {
        active: false,
        nextPlayer: null,
        returnToPhase: null,
      },
    });

    expect(beginBattle(gameState)).toBe(true);
    expect(gameState).toEqual({
      phase: GAME_PHASES.BATTLE,
      turn: GAME_TURNS.PLAYER,
      mode: GAME_MODES.COMPUTER,
      placementPlayer: "player",
      privacy: {
        active: false,
        nextPlayer: null,
        returnToPhase: null,
      },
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
      placementPlayer: "player",
      privacy: {
        active: false,
        nextPlayer: null,
        returnToPhase: null,
      },
    });
    expect(beginBattle(gameState)).toBe(false);
  });

  test("requires an explicit pass-device handoff in pass-and-play", () => {
    const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);

    expect(enterPrivacyHandoff(gameState, "Player 2")).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
    expect(gameState.turn).toBeNull();
    expect(gameState.privacy).toEqual({
      active: true,
      nextPlayer: "Player 2",
      returnToPhase: GAME_PHASES.PLACEMENT,
    });

    expect(beginBattle(gameState)).toBe(false);
    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
    expect(gameState.turn).toBeNull();
    expect(gameState.placementPlayer).toBe("player-two");
    expect(gameState.privacy).toEqual({
      active: false,
      nextPlayer: null,
      returnToPhase: null,
    });
  });

  test("computer mode never enters pass-device handoff", () => {
    const gameState = createGameState();

    expect(enterPrivacyHandoff(gameState, "Player 1")).toBe(false);
    expect(completePrivacyHandoff(gameState)).toBe(false);
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
  });

  test("mode changes reset privacy handoff state", () => {
    const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    enterPrivacyHandoff(gameState, "Player 2");

    expect(setGameMode(gameState, GAME_MODES.COMPUTER)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
    expect(gameState.privacy).toEqual({
      active: false,
      nextPlayer: null,
      returnToPhase: null,
    });
  });

  test("tracks and guards the active placement player", () => {
    const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    expect(gameState.placementPlayer).toBe("player-one");
    expect(isActivePlacementPlayer(gameState, "player-one")).toBe(true);
    expect(setPlacementPlayer(gameState, "player-two")).toBe(true);
    expect(isActivePlacementPlayer(gameState, "player-two")).toBe(true);
    expect(isActivePlacementPlayer(gameState, "player-one")).toBe(false);
  });

  test("battle handoffs alternate pass-and-play turns", () => {
    const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    expect(beginBattle(gameState)).toBe(true);
    expect(gameState.turn).toBe(GAME_TURNS.PLAYER);

    expect(enterPrivacyHandoff(gameState, "Player 2")).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.BATTLE);
    expect(gameState.turn).toBe(GAME_TURNS.COMPUTER);

    expect(enterPrivacyHandoff(gameState, "Player 1")).toBe(true);
    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.BATTLE);
    expect(gameState.turn).toBe(GAME_TURNS.PLAYER);
  });

  test("preserves a winning player through the final privacy handoff", () => {
    const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    expect(beginBattle(gameState)).toBe(true);

    expect(enterPrivacyHandoff(gameState, "Player 2", "Player 2")).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
    expect(gameState.privacy.pendingWinner).toBe("Player 2");

    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.phase).toBe(GAME_PHASES.GAME_OVER);
    expect(gameState.turn).toBeNull();
    expect(gameState.winner).toBe("Player 2");
  });

  test("completes placement for player two after the handoff", () => {
    const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    expect(enterPrivacyHandoff(gameState, "Player 2")).toBe(true);
    expect(beginBattle(gameState)).toBe(false);
    expect(completePrivacyHandoff(gameState)).toBe(true);

    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
    expect(gameState.placementPlayer).toBe("player-two");
    expect(beginBattle(gameState)).toBe(true);
    expect(gameState.turn).toBe(GAME_TURNS.PLAYER);
  });

  test("mode changes clear a completed winner", () => {
    const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    endGame(gameState, "Player 2");

    expect(setGameMode(gameState, GAME_MODES.PASS_AND_PLAY)).toBe(true);
    expect(gameState.winner).toBeUndefined();
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
  });
});
