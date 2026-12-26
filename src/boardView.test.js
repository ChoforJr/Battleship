import { describe, expect, test } from "@jest/globals";
import { createBoardViewControls } from "./boardView.js";

function createMockButton(boardView) {
  const classes = new Set();
  const listeners = {};
  const attributes = {};
  return {
    dataset: { boardView },
    textContent: "",
    disabled: false,
    attributes,
    classList: {
      toggle(name, enabled) {
        if (enabled) classes.add(name);
        else classes.delete(name);
      },
      contains(name) {
        return classes.has(name);
      },
    },
    setAttribute(name, value) {
      attributes[name] = value;
    },
    addEventListener(eventName, listener) {
      listeners[eventName] = listener;
    },
    click() {
      listeners.click?.();
    },
  };
}

function createMockRoot() {
  const container = { dataset: { activeBoard: "player" } };
  const playerButton = createMockButton("player");
  const computerButton = createMockButton("computer");
  const playerSpace = { hidden: false };
  const computerSpace = { hidden: false };
  const root = {
    querySelector(selector) {
      if (selector === ".container") return container;
      if (selector === ".playerSpace") return playerSpace;
      if (selector === ".computerSpace") return computerSpace;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === ".boardSwitchButton") {
        return [playerButton, computerButton];
      }
      return [];
    },
  };
  return {
    root,
    container,
    playerButton,
    computerButton,
    playerSpace,
    computerSpace,
  };
}

describe("createBoardViewControls", () => {
  test("syncs active view, labels, availability, and click selection", () => {
    const { root, container, playerButton, computerButton, computerSpace } =
      createMockRoot();
    const controls = createBoardViewControls(root);

    controls.sync({
      view: "computer",
      playerLabel: "Fleet",
      computerLabel: "Target",
      available: { player: true, computer: true },
    });

    expect(container.dataset.activeBoard).toBe("computer");
    expect(playerButton.textContent).toBe("Fleet");
    expect(computerButton.textContent).toBe("Target");
    expect(playerButton.attributes["aria-pressed"]).toBe("false");
    expect(computerButton.attributes["aria-pressed"]).toBe("true");
    expect(playerButton.classList.contains("is-active")).toBe(false);
    expect(computerButton.classList.contains("is-active")).toBe(true);

    playerButton.click();
    expect(container.dataset.activeBoard).toBe("player");
    expect(playerButton.attributes["aria-pressed"]).toBe("true");

    computerSpace.hidden = true;
    controls.sync({
      view: "computer",
      playerLabel: "Fleet",
      computerLabel: "Opponent",
    });
    expect(computerButton.disabled).toBe(true);
    expect(container.dataset.activeBoard).toBe("player");

    computerButton.click();
    expect(container.dataset.activeBoard).toBe("player");
  });
});
