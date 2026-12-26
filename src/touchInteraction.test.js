import { describe, expect, jest, test } from "@jest/globals";
import { createTouchInteractionState } from "./touchInteraction.js";

describe("createTouchInteractionState", () => {
  test("stores placement and clears it after use", () => {
    const state = createTouchInteractionState();
    state.setPlacement({
      ship: { name: "Patrol Boat 1", length: 2 },
      row: "A",
      column: 0,
      direction: "right",
      valid: true,
    });

    expect(state.getPlacement()?.row).toBe("A");
    state.clearPlacement();
    expect(state.getPlacement()).toBeNull();
  });

  test("does not confirm twice and clears a shot after confirmation", () => {
    const state = createTouchInteractionState();
    const commit = jest.fn();
    state.setShot("B", 3, commit);

    expect(state.confirmShot()).toBe(true);
    expect(commit).toHaveBeenCalledWith("B", 3);
    expect(state.confirmShot()).toBe(false);
  });
});
