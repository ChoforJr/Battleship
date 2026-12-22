import { beforeEach, describe, expect, test } from "@jest/globals";
import { addShipToCompBoard } from "./addShipToCompBoard.js";
import { gameBoardFn } from "./gameBoard.js";
import { createFleet } from "./fleet.js";

let board;
let fleet;

beforeEach(() => {
  board = gameBoardFn();
  fleet = createFleet();
});

describe("addShipToCompBoard", () => {
  test("places every computer ship without overlap", () => {
    addShipToCompBoard(board, fleet);
    expect(board.addedCoords).toHaveLength(30);
    expect(
      new Set(board.addedCoords.map(([row, column]) => `${row}${column}`)),
    ).toHaveProperty("size", 30);
    expect(fleet.every((fleetShip) => !fleetShip.notAdded)).toBe(true);
  });

  test("records the sinking of all ships after all occupied cells are attacked", () => {
    addShipToCompBoard(board, fleet);
    board.addedCoords.forEach(([row, column]) =>
      board.receiveAttack(row, column),
    );
    expect(board.anotherShipSunk).toHaveLength(10);
  });
});
