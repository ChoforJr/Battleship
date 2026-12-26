import { beforeEach, describe, expect, test } from "@jest/globals";
import { createMatchState, createPlayerState } from "./playerState.js";
import { GAME_MODES } from "./gameState.js";

describe("player state", () => {
  let matchState;

  beforeEach(() => {
    matchState = createMatchState(GAME_MODES.PASS_AND_PLAY);
  });

  test("creates independent player boards, fleets, and shot history", () => {
    const { playerOne, playerTwo } = matchState.players;

    expect(playerOne.board).not.toBe(playerTwo.board);
    expect(playerOne.fleet).not.toBe(playerTwo.fleet);
    expect(playerOne.shotHistory).not.toBe(playerTwo.shotHistory);
    expect(playerOne.fleet).not.toContain(playerTwo.fleet[0]);
  });

  test("keeps shot history and remaining ship counts isolated", () => {
    const { playerOne, playerTwo } = matchState.players;

    playerOne.recordShot("A", 0, "hit");
    expect(playerOne.shotHistory).toEqual([
      { row: "A", column: 0, result: "hit" },
    ]);
    expect(playerTwo.shotHistory).toEqual([]);

    const initialCount = playerOne.remainingShipCount;
    playerOne.fleet[0].hit();
    playerOne.fleet[0].hit();
    expect(playerOne.remainingShipCount).toBe(initialCount - 1);
    expect(playerTwo.remainingShipCount).toBe(initialCount);
  });

  test("recordShot rejects repeated coordinates", () => {
    const player = createPlayerState("player-one", "Player 1");

    expect(player.recordShot("A", 0, "miss")).toEqual({
      row: "A",
      column: 0,
      result: "miss",
    });
    expect(player.recordShot("A", 0, "hit")).toBe(false);
    expect(player.shotHistory).toHaveLength(1);
  });

  test("records sunk shot metadata without changing basic shot records", () => {
    const player = createPlayerState("player-one", "Player 1");

    expect(player.recordShot("A", 0, "miss")).toEqual({
      row: "A",
      column: 0,
      result: "miss",
    });
    expect(
      player.recordShot("B", 1, "hit", {
        sunk: true,
        sunkCoordinates: [
          ["B", 1],
          ["B", 2],
        ],
      }),
    ).toEqual({
      row: "B",
      column: 1,
      result: "hit",
      sunk: true,
      sunkCoordinates: [
        ["B", 1],
        ["B", 2],
      ],
    });
  });

  test("computer mode creates fresh human and computer state", () => {
    const computerMatch = createMatchState(GAME_MODES.COMPUTER);

    expect(computerMatch.mode).toBe(GAME_MODES.COMPUTER);
    expect(computerMatch.players.player).toBeDefined();
    expect(computerMatch.players.computer).toBeDefined();
    expect(computerMatch.players.player.board).not.toBe(
      computerMatch.players.computer.board,
    );
  });

  test("new player state factories do not reuse mutable state", () => {
    const first = createPlayerState("first");
    const second = createPlayerState("second");

    first.recordShot("B", 3, "miss");
    expect(first.board).not.toBe(second.board);
    expect(first.fleet).not.toBe(second.fleet);
    expect(first.shotHistory).not.toBe(second.shotHistory);
    expect(second.shotHistory).toEqual([]);
  });

  test("pass-and-play fleet sinks stay isolated between players", () => {
    const { playerOne, playerTwo } = matchState.players;
    const initialCount = playerOne.remainingShipCount;
    playerOne.fleet[0].hit();
    playerOne.fleet[0].hit();

    expect(playerOne.fleet[0].isSunk()).toBe(true);
    expect(playerOne.remainingShipCount).toBe(initialCount - 1);
    expect(playerTwo.fleet[0].isSunk()).toBe(false);
    expect(playerTwo.remainingShipCount).toBe(initialCount);
  });
});
