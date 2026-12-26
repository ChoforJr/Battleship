import { describe, expect, jest, test } from "@jest/globals";
import {
  createGameFeedback,
  FEEDBACK_CLASSES,
  FEEDBACK_DURATION_MS,
  markShotCell,
  markSunkShipCell,
  SUNK_SHIP_CLASS,
  SUNK_STATUS_CLASS,
} from "./feedback.js";
import { createFeedbackPreferences } from "./feedbackPreferences.js";

function createElementMock() {
  const classes = new Set();
  return {
    dataset: {},
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
    },
  };
}

function createTimers() {
  let nextId = 0;
  const pending = new Map();
  const cleared = [];
  return {
    pending,
    cleared,
    setTimeout(callback, delay) {
      const id = ++nextId;
      pending.set(id, { callback, delay });
      return id;
    },
    clearTimeout(id) {
      cleared.push(id);
      pending.delete(id);
    },
  };
}

function createAudioContextMock() {
  const oscillators = [];
  const gains = [];
  return {
    oscillators,
    gains,
    context: {
      state: "suspended",
      currentTime: 2,
      destination: {},
      resume: jest.fn(() => Promise.resolve()),
      createOscillator() {
        const oscillator = {
          type: "",
          frequency: { setValueAtTime: jest.fn() },
          connect: jest.fn(),
          start: jest.fn(),
          stop: jest.fn(),
        };
        oscillators.push(oscillator);
        return oscillator;
      },
      createGain() {
        const gain = {
          gain: {
            setValueAtTime: jest.fn(),
            exponentialRampToValueAtTime: jest.fn(),
          },
          connect: jest.fn(),
        };
        gains.push(gain);
        return gain;
      },
    },
  };
}

describe("combat feedback markers", () => {
  test("marks one cell with the correct hit, miss, or sunk feedback state", () => {
    const cell = createElementMock();

    expect(markShotCell(cell, { result: "hit" })).toBe("hit");
    expect(cell.dataset.feedback).toBe("hit");
    expect(cell.classList.contains(FEEDBACK_CLASSES.hit)).toBe(true);

    markShotCell(cell, { result: "miss" });
    expect(cell.dataset.feedback).toBe("miss");
    expect(cell.classList.contains(FEEDBACK_CLASSES.hit)).toBe(false);
    expect(cell.classList.contains(FEEDBACK_CLASSES.miss)).toBe(true);

    markShotCell(cell, { result: "hit", sunk: true });
    expect(cell.dataset.feedback).toBe("sunk");
    expect(cell.classList.contains(FEEDBACK_CLASSES.sunk)).toBe(true);
    expect(cell.classList.contains(FEEDBACK_CLASSES.miss)).toBe(false);

    markSunkShipCell(cell);
    expect(cell.classList.contains(SUNK_SHIP_CLASS)).toBe(true);
  });
});

describe("createGameFeedback", () => {
  test("suppresses sound and vibration while preferences are off", () => {
    const preferences = createFeedbackPreferences();
    const timers = createTimers();
    const audio = createAudioContextMock();
    const audioFactory = jest.fn(() => audio.context);
    const vibrate = jest.fn(() => true);
    const cell = createElementMock();
    const feedback = createGameFeedback({
      preferences,
      audioContextFactory: audioFactory,
      vibrate,
      setTimeout: timers.setTimeout,
      clearTimeout: timers.clearTimeout,
    });

    const result = feedback.handleShot({ cell, result: "hit" });

    expect(result).toEqual({
      type: "hit",
      visual: true,
      sound: false,
      haptic: false,
    });
    expect(audioFactory).not.toHaveBeenCalled();
    expect(vibrate).not.toHaveBeenCalled();
    expect(cell.dataset.feedback).toBe("hit");
    expect(cell.classList.contains(FEEDBACK_CLASSES.hit)).toBe(true);
    expect(timers.pending.size).toBe(1);
  });

  test("plays short sound and vibration patterns when preferences are on", () => {
    const preferences = createFeedbackPreferences({
      sound: true,
      haptic: true,
    });
    const timers = createTimers();
    const audio = createAudioContextMock();
    const vibrate = jest.fn(() => true);
    const feedback = createGameFeedback({
      preferences,
      audioContextFactory: () => audio.context,
      vibrate,
      setTimeout: timers.setTimeout,
      clearTimeout: timers.clearTimeout,
    });

    const hitResult = feedback.handleShot({
      cell: createElementMock(),
      result: "hit",
    });
    const missResult = feedback.handleShot({
      cell: createElementMock(),
      result: "miss",
    });
    const sunkResult = feedback.handleShot({
      cell: createElementMock(),
      result: "hit",
      sunk: true,
    });

    expect(hitResult.sound).toBe(true);
    expect(hitResult.haptic).toBe(true);
    expect(missResult.sound).toBe(true);
    expect(sunkResult.sound).toBe(true);
    expect(vibrate).toHaveBeenNthCalledWith(1, [12]);
    expect(vibrate).toHaveBeenNthCalledWith(2, [8]);
    expect(vibrate).toHaveBeenNthCalledWith(3, [14, 30, 14]);
    expect(audio.context.resume).toHaveBeenCalled();
    expect(audio.oscillators).toHaveLength(3);
    expect(audio.oscillators[2].stop).toHaveBeenCalledWith(2 + 0.16);
  });

  test("falls back silently when audio or haptic APIs are unavailable", () => {
    const preferences = createFeedbackPreferences({
      sound: true,
      haptic: true,
    });
    const timers = createTimers();
    const feedback = createGameFeedback({
      preferences,
      window: {},
      navigator: {},
      setTimeout: timers.setTimeout,
      clearTimeout: timers.clearTimeout,
    });

    expect(() =>
      feedback.handleShot({ cell: createElementMock(), result: "miss" }),
    ).not.toThrow();
    expect(feedback.unlockAudio()).toBe(false);

    const throwingFeedback = createGameFeedback({
      preferences,
      audioContextFactory: () => {
        throw new Error("blocked");
      },
      vibrate: () => {
        throw new Error("unsupported");
      },
      setTimeout: timers.setTimeout,
      clearTimeout: timers.clearTimeout,
    });

    const result = throwingFeedback.handleShot({
      cell: createElementMock(),
      result: "hit",
    });
    expect(result.sound).toBe(false);
    expect(result.haptic).toBe(false);
  });

  test("unlocks audio only on request when sound is enabled", () => {
    const preferences = createFeedbackPreferences();
    const audio = createAudioContextMock();
    const audioFactory = jest.fn(() => audio.context);
    const feedback = createGameFeedback({
      preferences,
      audioContextFactory: audioFactory,
    });

    expect(feedback.unlockAudio()).toBe(false);
    expect(audioFactory).not.toHaveBeenCalled();

    preferences.setSound(true);
    expect(feedback.unlockAudio()).toBe(true);
    expect(audioFactory).toHaveBeenCalledTimes(1);
    expect(audio.context.resume).toHaveBeenCalledTimes(1);
  });

  test("highlights sunk ships and status without blocking play", () => {
    const timers = createTimers();
    const feedback = createGameFeedback({
      preferences: createFeedbackPreferences(),
      setTimeout: timers.setTimeout,
      clearTimeout: timers.clearTimeout,
    });
    const targetCell = createElementMock();
    const hullCell = createElementMock();
    const status = createElementMock();

    const result = feedback.handleShot({
      cell: targetCell,
      result: "hit",
      sunk: true,
      sunkCells: [targetCell, hullCell],
      statusElement: status,
    });

    expect(result.visual).toBe(true);
    expect(targetCell.dataset.feedback).toBe("sunk");
    expect(targetCell.classList.contains(FEEDBACK_CLASSES.sunk)).toBe(true);
    expect(hullCell.classList.contains(SUNK_SHIP_CLASS)).toBe(true);
    expect(status.classList.contains(SUNK_STATUS_CLASS)).toBe(true);
    expect(
      [...timers.pending.values()].every(
        (timer) => timer.delay === FEEDBACK_DURATION_MS,
      ),
    ).toBe(true);

    for (const timer of timers.pending.values()) {
      timer.callback();
    }
    expect(targetCell.classList.contains(FEEDBACK_CLASSES.sunk)).toBe(false);
    expect(targetCell.dataset.feedback).toBe("sunk");
    expect(hullCell.classList.contains(SUNK_SHIP_CLASS)).toBe(true);
    expect(status.classList.contains(SUNK_STATUS_CLASS)).toBe(false);
  });

  test("cleanup cancels pending timers and clears tracked feedback", () => {
    const timers = createTimers();
    const feedback = createGameFeedback({
      preferences: createFeedbackPreferences(),
      setTimeout: timers.setTimeout,
      clearTimeout: timers.clearTimeout,
    });
    const cell = createElementMock();
    const hullCell = createElementMock();
    const status = createElementMock();

    feedback.handleShot({
      cell,
      result: "hit",
      sunk: true,
      sunkCells: [hullCell],
      statusElement: status,
    });
    expect(timers.pending.size).toBe(2);

    feedback.cleanup();

    expect(timers.cleared).toHaveLength(2);
    expect(timers.pending.size).toBe(0);
    expect(cell.classList.contains(FEEDBACK_CLASSES.sunk)).toBe(false);
    expect(cell.dataset.feedback).toBeUndefined();
    expect(hullCell.classList.contains(SUNK_SHIP_CLASS)).toBe(false);
    expect(status.classList.contains(SUNK_STATUS_CLASS)).toBe(false);
  });
});
