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

  test("allows adjacent ships and tracks each ship's sink independently", () => {
    const adjacentPatrolBoat = ship(2, "Patrol Boat 1");
    const adjacentDestroyer = ship(3, "Destroyer 1");
    expect(board.addShip(adjacentPatrolBoat, "A", 0, "right")).toBe("Added");
    expect(board.addShip(adjacentDestroyer, "C", 0, "right")).toBe("Added");
    expect(board.addedCoords).toHaveLength(5);
    expect(adjacentPatrolBoat.notAdded).toBe(false);
    expect(adjacentDestroyer.notAdded).toBe(false);

    expect(board.receiveAttack("A", 0)).toBe("hit");
    expect(board.receiveAttack("B", 0)).toBe("hit");
    expect(adjacentPatrolBoat.isSunk()).toBe(true);
    expect(adjacentDestroyer.isSunk()).toBe(false);
    expect(board.anotherShipSunk).toHaveLength(1);
    expect(board.lastAttack()).toEqual(
      expect.objectContaining({
        row: "B",
        column: 0,
        result: "hit",
        sunk: true,
      }),
    );

    expect(board.receiveAttack("C", 0)).toBe("hit");
    expect(board.receiveAttack("D", 0)).toBe("hit");
    expect(adjacentDestroyer.isSunk()).toBe(false);
    expect(board.anotherShipSunk).toHaveLength(1);
    expect(board.receiveAttack("E", 0)).toBe("hit");
    expect(adjacentDestroyer.isSunk()).toBe(true);
    expect(board.anotherShipSunk).toHaveLength(2);
  });

  test("repeated attacks do not re-hit ships or change sink counts", () => {
    const repeatPatrolBoat = ship(2, "Patrol Boat 1");
    expect(board.addShip(repeatPatrolBoat, "A", 0, "right")).toBe("Added");
    expect(board.receiveAttack("A", 0)).toBe("hit");
    expect(board.receiveAttack("A", 0)).toBe("Already visited");
    expect(repeatPatrolBoat.hit()).toBe(2);
    expect(board.visitedCoord).toEqual([["A", 0]]);

    expect(board.receiveAttack("B", 0)).toBe("hit");
    expect(repeatPatrolBoat.isSunk()).toBe(true);
    expect(board.anotherShipSunk).toHaveLength(1);
    expect(board.receiveAttack("B", 0)).toBe("Already visited");
    expect(repeatPatrolBoat.isSunk()).toBe(true);
    expect(board.anotherShipSunk).toHaveLength(1);
    expect(board.visitedCoord).toEqual([
      ["A", 0],
      ["B", 0],
    ]);
  });

  test("clearBoard resets ships and attack history between matches", () => {
    const fleet = createFleet();
    expect(board.addShip(fleet[0], "A", 0, "right")).toBe("Added");
    expect(board.receiveAttack("A", 0)).toBe("hit");
    expect(board.receiveAttack("B", 0)).toBe("hit");
    expect(fleet[0].isSunk()).toBe(true);
    expect(board.anotherShipSunk).toHaveLength(1);

    board.clearBoard(fleet);

    expect(board.visitedCoord).toEqual([]);
    expect(board.anotherShipSunk).toEqual([]);
    expect(board.lastAttack()).toBeNull();
    expect(board.addedCoords).toEqual([]);
    expect(fleet[0].isSunk()).toBe(false);
    expect(fleet[0].notAdded).toBe(true);
  });
});
