import { beforeEach, describe, expect, test } from "@jest/globals";
import { gameBoardFn } from "./gameBoard.js";
import { createFleet } from "./fleet.js";
import {
  MAX_RANDOM_ATTEMPTS_PER_SHIP,
  placeFleetRandomly,
} from "./placeFleetRandomly.js";
import { ship } from "./ship.js";

let board;
let fleet;

beforeEach(() => {
  board = gameBoardFn();
  fleet = createFleet();
});

describe("placeFleetRandomly", () => {
  test("uses a bounded fallback to place a complete valid fleet", () => {
    expect(placeFleetRandomly(board, fleet, () => 0)).toBe(true);
    expect(board.addedCoords).toHaveLength(30);
    expect(
      new Set(board.addedCoords.map(([row, column]) => `${row}${column}`)),
    ).toHaveProperty("size", 30);
    expect(fleet.every((fleetShip) => !fleetShip.notAdded)).toBe(true);
  });

  test("caps randomized retries before fallback", () => {
    const singleShipFleet = [ship(2, "Patrol Boat 1")];
    let randomCalls = 0;
    const random = () => {
      randomCalls += 1;
      return 0;
    };

    expect(placeFleetRandomly(board, singleShipFleet, random)).toBe(true);
    expect(randomCalls).toBeLessThanOrEqual(MAX_RANDOM_ATTEMPTS_PER_SHIP * 3);
    expect(board.addedCoords).toHaveLength(2);
  });

  test("reports unrecoverable placement without partially changing the board", () => {
    const occupiedShips = Array.from({ length: 20 }, (_, index) =>
      ship(5, `Carrier ${index + 1}`),
    );
    occupiedShips.forEach((fleetShip, index) => {
      const row = String.fromCharCode(65 + Math.floor(index / 2));
      const column = (index % 2) * 5;
      expect(board.addShip(fleetShip, row, column, "down")).toBe("Added");
    });
    const unplacedFleet = [ship(2, "Carrier 1")];
    const previousCoordinates = board.addedCoords.map((coordinate) => [
      ...coordinate,
    ]);

    expect(placeFleetRandomly(board, unplacedFleet, () => 0)).toBe(false);
    expect(board.addedCoords).toEqual(previousCoordinates);
    expect(unplacedFleet[0].notAdded).toBe(true);
  });
});
