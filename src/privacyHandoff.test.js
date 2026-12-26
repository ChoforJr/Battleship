import { afterEach, expect, jest, test } from "@jest/globals";
import { createPrivacyHandoff } from "./privacyHandoff.js";
import {
  beginBattle,
  createGameState,
  enterPrivacyHandoff,
  GAME_MODES,
  GAME_PHASES,
  GAME_TURNS,
} from "./gameState.js";

const originalDocument = globalThis.document;

afterEach(() => {
  if (originalDocument === undefined) {
    delete globalThis.document;
  } else {
    globalThis.document = originalDocument;
  }
});

test("privacy handoff reveals and focuses the next player's board only on request", () => {
  const listeners = {};
  const action = {
    focus: jest.fn(),
    addEventListener: (name, listener) => {
      listeners[name] = listener;
    },
  };
  const curtain = { hidden: true };
  const title = { textContent: "" };
  const playerSpace = { hidden: false };
  const computerSpace = { hidden: false };
  const shotLog = { hidden: false };
  const targetCell = { focus: jest.fn() };
  const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
  enterPrivacyHandoff(gameState, "Player 2");
  globalThis.document = {
    querySelector(selector) {
      if (selector === ".privacyCurtain") return curtain;
      if (selector === ".privacyCurtainTitle") return title;
      if (selector === ".privacyCurtainAction") return action;
      if (selector === '.attackBoard button[tabindex="0"]') return targetCell;
      return null;
    },
    querySelectorAll: () => [playerSpace, computerSpace, shotLog],
  };

  const onReveal = jest.fn();
  const handoff = createPrivacyHandoff(gameState, onReveal);
  expect(handoff.show("Player 2")).toBe(true);
  expect(title.textContent).toBe("Pass the device to Player 2");
  expect(curtain.hidden).toBe(false);
  expect(playerSpace.hidden).toBe(true);
  expect(computerSpace.hidden).toBe(true);
  expect(shotLog.hidden).toBe(true);
  expect(action.focus).toHaveBeenCalledTimes(1);
  expect(targetCell.focus).not.toHaveBeenCalled();

  listeners.click();

  expect(onReveal).toHaveBeenCalledTimes(1);
  expect(playerSpace.hidden).toBe(false);
  expect(computerSpace.hidden).toBe(false);
  expect(shotLog.hidden).toBe(false);
  expect(targetCell.focus).toHaveBeenCalledTimes(1);
});

test("battle handoff keeps the turn gated until the next player reveals the board", () => {
  const listeners = {};
  const action = {
    focus: jest.fn(),
    addEventListener: (name, listener) => {
      listeners[name] = listener;
    },
  };
  const curtain = { hidden: true };
  const title = { textContent: "" };
  const playerSpace = { hidden: false };
  const computerSpace = { hidden: false };
  const shotLog = { hidden: false };
  const targetCell = { focus: jest.fn() };
  const gameState = createGameState(GAME_MODES.PASS_AND_PLAY);
  beginBattle(gameState);
  enterPrivacyHandoff(gameState, "Player 2");
  globalThis.document = {
    querySelector(selector) {
      if (selector === ".privacyCurtain") return curtain;
      if (selector === ".privacyCurtainTitle") return title;
      if (selector === ".privacyCurtainAction") return action;
      if (selector === '.attackBoard button[tabindex="0"]') return targetCell;
      return null;
    },
    querySelectorAll: () => [playerSpace, computerSpace, shotLog],
  };

  const onReveal = jest.fn();
  const handoff = createPrivacyHandoff(gameState, onReveal);
  expect(handoff.show("Player 2")).toBe(true);

  expect(gameState.phase).toBe(GAME_PHASES.PASS_DEVICE);
  expect(gameState.turn).toBeNull();
  expect(gameState.privacy.active).toBe(true);
  expect(title.textContent).toBe("Pass the device to Player 2");
  expect(playerSpace.hidden).toBe(true);
  expect(computerSpace.hidden).toBe(true);
  expect(shotLog.hidden).toBe(true);
  expect(onReveal).not.toHaveBeenCalled();

  listeners.click();

  expect(gameState.phase).toBe(GAME_PHASES.BATTLE);
  expect(gameState.turn).toBe(GAME_TURNS.COMPUTER);
  expect(gameState.privacy.active).toBe(false);
  expect(onReveal).toHaveBeenCalledTimes(1);
  expect(playerSpace.hidden).toBe(false);
  expect(computerSpace.hidden).toBe(false);
  expect(shotLog.hidden).toBe(false);
  expect(targetCell.focus).toHaveBeenCalledTimes(1);
});
