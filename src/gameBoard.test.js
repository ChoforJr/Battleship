import { beforeEach, describe, expect, test } from "@jest/globals";
import { gameBoardFn } from "./gameBoard.js";
import { ship } from "./ship.js";
import { createFleet } from "./fleet.js";

let board;

beforeEach(() => {
  board = gameBoardFn();
});

describe("gameBoard", () => {
  test("creates an empty ten-by-ten board", () => {
    expect(board.gameBoard.A[3]).toEqual(expect.any(Number));
    expect(board.gameBoard.J[9]).toEqual(expect.any(Number));
  });

  test("places ships and rejects overlap without mutating state", () => {
    const firstShip = ship(2, "Patrol Boat 1");
    const overlappingShip = ship(2, "Patrol Boat 2");
    expect(board.addShip(firstShip, "A", 3, "down")).toBe("Added");
    expect(board.gameBoard.A[3]).toBe(firstShip);

    expect(board.addShip(overlappingShip, "A", 4, "down")).toBe(
      "Already Added",
    );
    expect(overlappingShip.notAdded).toBe(true);
    expect(board.addedCoords).toEqual([
      ["A", 3],
      ["A", 4],
    ]);
  });

  test("rejects malformed coordinates and directions without partial placement", () => {
    const patrolBoat = ship(2, "Patrol Boat 1");

    expect(board.addShip(patrolBoat, "Z", -3, "right")).toBe(
      "Invalid Coordinates",
    );
    expect(board.addShip(patrolBoat, "A", "1x", "right")).toBe(
      "Invalid Coordinates",
    );
    expect(board.addShip(patrolBoat, "A", 0, "diagonal")).toBe(
      "Invalid Direction",
    );
    expect(board.addShip(patrolBoat, "A", 0, "up")).toBe("Invalid Direction");
    expect(board.addedCoords).toEqual([]);
    expect(board.recentlyAddedCoords).toEqual([]);
    expect(patrolBoat.notAdded).toBe(true);
  });

  test("normalizes numeric-string coordinates for placement and attacks", () => {
    const patrolBoat = ship(2, "Patrol Boat 1");
    expect(board.addShip(patrolBoat, "J", "8", "down")).toBe("Added");
    expect(board.receiveAttack("J", "8")).toBe("hit");
    expect(board.receiveAttack("J", 9)).toBe("hit");
    expect(patrolBoat.isSunk()).toBe(true);
    expect(board.anotherShipSunk).toHaveLength(1);
  });

  test("rejects invalid and repeated attacks without changing attack history", () => {
    expect(board.receiveAttack("A", "2x")).toBe("Invalid Coordinates");
    expect(board.receiveAttack("A", 10)).toBe("Invalid Coordinates");
    expect(board.visitedCoord).toEqual([]);

    expect(board.receiveAttack("D", 4)).toBe("miss");
    expect(board.receiveAttack("D", "4")).toBe("Already visited");
    expect(board.visitedCoord).toEqual([["D", 4]]);
  });

  test("does not allow a placed ship instance to be placed a second time", () => {
    const patrolBoat = ship(2, "Patrol Boat 1");
    expect(board.addShip(patrolBoat, "A", 0, "right")).toBe("Added");
    expect(board.addShip(patrolBoat, "B", 0, "right")).toBe("Invalid Ship");
    expect(board.addedCoords).toHaveLength(2);
  });

  test("clearBoard removes placement state and resets the fleet", () => {
    const fleet = createFleet();
    expect(board.addShip(fleet[0], "A", 0, "right")).toBe("Added");
    board.receiveAttack("A", 0);

    board.clearBoard(fleet);

    expect(board.addedCoords).toEqual([]);
    expect(board.recentlyAddedCoords).toEqual([]);
    expect(board.visitedCoord).toEqual([]);
    expect(fleet.every((fleetShip) => fleetShip.notAdded)).toBe(true);
    expect(board.gameBoard.A[0]).toEqual(expect.any(Number));
  });
});
