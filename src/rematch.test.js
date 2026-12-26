import { beforeEach, describe, expect, test } from "@jest/globals";
import {
  createGameState,
  beginBattle,
  endGame,
  GAME_MODES,
  GAME_PHASES,
  GAME_TURNS,
  enterPrivacyHandoff,
  completePrivacyHandoff,
  setGameTurn,
} from "./gameState.js";
import { createMatchState } from "./playerState.js";
import { createTouchInteractionState } from "./touchInteraction.js";
import { resetMatchForRematch } from "./rematch.js";
import { placeFleetRandomly } from "./placeFleetRandomly.js";
import { createFeedbackPreferences } from "./feedbackPreferences.js";

describe("rematch reset", () => {
  let gameState;
  let matchState;
  let touchInteraction;

  beforeEach(() => {
    gameState = createGameState(GAME_MODES.COMPUTER);
    matchState = createMatchState(GAME_MODES.COMPUTER);
    touchInteraction = createTouchInteractionState();
  });

  test("resets computer match state and allows a fresh placement and battle start", () => {
    const oldPlayer = matchState.players.player;
    placeFleetRandomly(oldPlayer.board, oldPlayer.fleet);
    oldPlayer.recordShot("A", 0, "hit");
    matchState.players.computer.recordShot("B", 2, "miss");
    matchState.shotLog.addShot({
      attacker: "Player",
      row: "A",
      column: 0,
      result: "hit",
    });
    beginBattle(gameState);
    setGameTurn(gameState, GAME_TURNS.COMPUTER);
    endGame(gameState, "Player");
    touchInteraction.setPlacement({ ship: oldPlayer.fleet[0] });
    touchInteraction.setShot("A", 0, () => {});

    const reset = resetMatchForRematch({
      gameState,
      mode: gameState.mode,
      touchInteraction,
    });

    expect(reset.mode).toBe(GAME_MODES.COMPUTER);
    expect(reset.activePlacementId).toBe("player");
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
    expect(gameState.turn).toBeNull();
    expect(gameState.placementPlayer).toBe("player");
    expect(gameState.winner).toBeUndefined();
    expect(gameState.privacy).toEqual({
      active: false,
      nextPlayer: null,
      returnToPhase: null,
    });
    expect(touchInteraction.getPlacement()).toBeNull();
    expect(touchInteraction.getShot()).toBeNull();

    expect(reset.matchState).not.toBe(matchState);
    expect(reset.matchState.players.player.board).not.toBe(oldPlayer.board);
    expect(reset.matchState.players.player.fleet).not.toBe(oldPlayer.fleet);
    expect(reset.matchState.players.player.shotHistory).toEqual([]);
    expect(reset.matchState.players.computer.shotHistory).toEqual([]);
    expect(reset.matchState.shotLog.entries).toEqual([]);
    expect(
      reset.matchState.players.player.fleet.every((ship) => ship.notAdded),
    ).toBe(true);
    expect(reset.matchState.players.player.board.addedCoords).toEqual([]);

    const newPlayer = reset.matchState.players.player;
    expect(placeFleetRandomly(newPlayer.board, newPlayer.fleet)).toBe(true);
    expect(beginBattle(gameState)).toBe(true);
    expect(gameState.turn).toBe(GAME_TURNS.PLAYER);
  });

  test("resets pass-and-play match state and allows both players to place again", () => {
    gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
    matchState = createMatchState(GAME_MODES.PASS_AND_PLAY);
    const oldOne = matchState.players.playerOne;
    const oldTwo = matchState.players.playerTwo;
    placeFleetRandomly(oldOne.board, oldOne.fleet);
    placeFleetRandomly(oldTwo.board, oldTwo.fleet);
    oldOne.recordShot("A", 0, "miss");
    oldTwo.recordShot("B", 1, "hit");
    matchState.shotLog.addShot({
      attacker: "Player 1",
      row: "A",
      column: 0,
      result: "miss",
    });
    beginBattle(gameState);
    enterPrivacyHandoff(gameState, "Player 2", "Player 2");
    touchInteraction.setShot("C", 3, () => {});
    const preferences = createFeedbackPreferences({
      sound: true,
      haptic: true,
    });

    const reset = resetMatchForRematch({
      gameState,
      mode: gameState.mode,
      touchInteraction,
    });

    expect(reset.mode).toBe(GAME_MODES.PASS_AND_PLAY);
    expect(reset.activePlacementId).toBe("player-one");
    expect(gameState.phase).toBe(GAME_PHASES.PLACEMENT);
    expect(gameState.placementPlayer).toBe("player-one");
    expect(gameState.privacy).toEqual({
      active: false,
      nextPlayer: null,
      returnToPhase: null,
    });
    expect(preferences).toMatchObject({ sound: true, haptic: true });
    expect(touchInteraction.getPlacement()).toBeNull();
    expect(touchInteraction.getShot()).toBeNull();

    const newOne = reset.matchState.players.playerOne;
    const newTwo = reset.matchState.players.playerTwo;
    expect(newOne.board).not.toBe(oldOne.board);
    expect(newTwo.board).not.toBe(oldTwo.board);
    expect(newOne.fleet).not.toBe(oldOne.fleet);
    expect(newTwo.fleet).not.toBe(oldTwo.fleet);
    expect(newOne.shotHistory).toEqual([]);
    expect(newTwo.shotHistory).toEqual([]);
    expect(reset.matchState.shotLog.entries).toEqual([]);

    expect(placeFleetRandomly(newOne.board, newOne.fleet)).toBe(true);
    expect(enterPrivacyHandoff(gameState, "Player 2")).toBe(true);
    expect(completePrivacyHandoff(gameState)).toBe(true);
    expect(gameState.placementPlayer).toBe("player-two");
    expect(placeFleetRandomly(newTwo.board, newTwo.fleet)).toBe(true);
    expect(beginBattle(gameState)).toBe(true);
    expect(gameState.turn).toBe(GAME_TURNS.PLAYER);
  });
});
