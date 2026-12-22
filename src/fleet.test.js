import { describe, expect, test } from "@jest/globals";
import { createFleet } from "./fleet.js";

describe("createFleet", () => {
  test("creates independent ship instances for each game", () => {
    const firstFleet = createFleet();
    const secondFleet = createFleet();
    expect(firstFleet).toHaveLength(10);
    expect(firstFleet[0]).not.toBe(secondFleet[0]);
    firstFleet[0].addedFn();
    expect(secondFleet[0].notAdded).toBe(true);
  });
});
