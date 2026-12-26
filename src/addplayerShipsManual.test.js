import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { addplayerShipsManual } from "./addplayerShipsManual.js";
import { createFleet } from "./fleet.js";
import { GAME_PHASES } from "./gameState.js";

const originalDocument = globalThis.document;

function createButton() {
  const listeners = {};
  return {
    attributes: {},
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    addEventListener(eventName, listener) {
      listeners[eventName] = listener;
    },
    listeners,
  };
}

afterEach(() => {
  if (originalDocument === undefined) {
    delete globalThis.document;
  } else {
    globalThis.document = originalDocument;
  }
});

describe("addplayerShipsManual", () => {
  test("starts a native drag with the selected fleet ship as its payload", () => {
    const controls = new Map();
    globalThis.document = {
      querySelector(selector) {
        if (!controls.has(selector)) controls.set(selector, createButton());
        return controls.get(selector);
      },
    };
    const fleet = createFleet();
    const selected = jest.fn();

    addplayerShipsManual(
      {},
      fleet,
      { phase: GAME_PHASES.PLACEMENT },
      () => ({ fleet }),
      selected,
      jest.fn(),
      jest.fn(),
    );

    const dataTransfer = { setData: jest.fn() };
    controls.get(".addPatrolBoat").listeners.dragstart({
      preventDefault: jest.fn(),
      dataTransfer,
    });

    expect(dataTransfer.setData).toHaveBeenCalledWith(
      "text/plain",
      "Patrol Boat 1",
    );
    expect(selected).toHaveBeenCalledWith("Patrol Boat", fleet[0]);
    expect(controls.get(".addPatrolBoat").attributes["aria-label"]).toBe(
      "Select Patrol Boat to place",
    );
  });

  test("disables a ship type when its remaining fleet quota is empty", () => {
    const controls = new Map();
    globalThis.document = {
      querySelector(selector) {
        if (!controls.has(selector)) controls.set(selector, createButton());
        return controls.get(selector);
      },
    };
    const fleet = createFleet();

    const updateAvailability = addplayerShipsManual(
      {},
      fleet,
      { phase: GAME_PHASES.PLACEMENT },
      () => ({ fleet }),
      jest.fn(),
      jest.fn(),
      jest.fn(),
    );
    const patrolBoats = fleet.filter((ship) =>
      ship.name.startsWith("Patrol Boat "),
    );

    expect(controls.get(".addPatrolBoat").disabled).toBe(false);
    patrolBoats.forEach((ship) => {
      ship.addedFn();
    });
    updateAvailability();
    expect(controls.get(".addPatrolBoat").disabled).toBe(true);
    expect(controls.get(".addSubmarine").disabled).toBe(false);

    patrolBoats[0].resetPlacement();
    updateAvailability();
    expect(controls.get(".addPatrolBoat").disabled).toBe(false);
  });
});
