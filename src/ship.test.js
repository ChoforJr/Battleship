import { beforeEach, describe, expect, test } from "@jest/globals";
import { ship } from "./ship.js";

describe("ship", () => {
  let testShip;

  beforeEach(() => {
    testShip = ship(3);
  });

  test("records the first hit without sinking", () => {
    expect(testShip.hit()).toBe(1);
    expect(testShip.isSunk()).toBe(false);
  });

  test("records consecutive hits until the ship sinks", () => {
    expect(testShip.hit()).toBe(1);
    expect(testShip.hit()).toBe(2);
    expect(testShip.isSunk()).toBe(false);
    expect(testShip.hit()).toBe(3);
    expect(testShip.isSunk()).toBe(true);
  });

  test("resetPlacement clears hits and restores placement state", () => {
    testShip.hit();
    testShip.hit();
    testShip.addedFn();

    testShip.resetPlacement();

    expect(testShip.notAdded).toBe(true);
    expect(testShip.isSunk()).toBe(false);
    expect(testShip.hit()).toBe(1);
  });
});
