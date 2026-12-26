import { describe, expect, test } from "@jest/globals";
import { createFleet, isFleetPlaced } from "./fleet.js";
import { gameBoardFn } from "./gameBoard.js";

describe("createFleet", () => {
  test("creates independent ship instances for each game", () => {
    const firstFleet = createFleet();
    const secondFleet = createFleet();
    expect(firstFleet).toHaveLength(10);
    expect(firstFleet[0]).not.toBe(secondFleet[0]);
    firstFleet[0].addedFn();
    expect(secondFleet[0].notAdded).toBe(true);
  });

  test("reports a complete fleet only after every ship is placed", () => {
    const board = gameBoardFn();
    const fleet = createFleet();
    const totalCells = fleet.reduce(
      (sum, fleetShip) => sum + fleetShip.length,
      0,
    );

    expect(isFleetPlaced(board, fleet)).toBe(false);
    fleet.forEach((fleetShip) => {
      fleetShip.addedFn();
    });
    expect(isFleetPlaced(board, fleet)).toBe(false);
    board.addedCoords.push(
      ...Array.from({ length: totalCells - 1 }, () => ["A", 0]),
    );
    expect(isFleetPlaced(board, fleet)).toBe(false);
    board.addedCoords.push(["A", 0]);
    expect(isFleetPlaced(board, fleet)).toBe(true);
  });
});
