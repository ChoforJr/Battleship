import { describe, expect, test } from "@jest/globals";
import {
  getShipCoordinates,
  getUnvisitedCoordinates,
  isValidCoordinate,
} from "./boardCoordinates.js";

describe("board coordinates", () => {
  test("validates rows and integer columns, including numeric strings", () => {
    expect(isValidCoordinate("A", 0)).toBe(true);
    expect(isValidCoordinate("J", "9")).toBe(true);
    expect(isValidCoordinate("toString", 0)).toBe(false);
    expect(isValidCoordinate("A", "1x")).toBe(false);
    expect(isValidCoordinate("A", 10)).toBe(false);
  });

  test("returns coordinates for each direction and rejects out-of-bounds ships", () => {
    expect(getShipCoordinates(2, "G", 4, "up")).toEqual([
      ["G", 3],
      ["G", 4],
    ]);
    expect(getShipCoordinates(2, "G", 4, "down")).toEqual([
      ["G", 4],
      ["G", 5],
    ]);
    expect(getShipCoordinates(2, "G", 4, "left")).toEqual([
      ["F", 4],
      ["G", 4],
    ]);
    expect(getShipCoordinates(2, "G", 4, "right")).toEqual([
      ["G", 4],
      ["H", 4],
    ]);
    expect(getShipCoordinates(2, "A", 0, "up")).toBeNull();
  });

  test("rebuilds available targets from unvisited cells", () => {
    const coordinates = getUnvisitedCoordinates([
      ["A", 0],
      ["J", "9"],
    ]);
    expect(coordinates).toHaveLength(98);
    expect(coordinates).not.toContainEqual(["A", 0]);
    expect(coordinates).not.toContainEqual(["J", 9]);
  });
});
