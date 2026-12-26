import { createFeedbackPreferences } from "./feedbackPreferences.js";

export const FEEDBACK_DURATION_MS = 450;
export const FEEDBACK_CLASSES = Object.freeze({
  hit: "feedback-hit",
  miss: "feedback-miss",
  sunk: "feedback-sunk",
});
export const SUNK_SHIP_CLASS = "feedback-sunk-ship";
export const SUNK_STATUS_CLASS = "feedback-sunk-status";

const ALL_CELL_FEEDBACK_CLASSES = Object.freeze([
  ...Object.values(FEEDBACK_CLASSES),
  SUNK_SHIP_CLASS,
]);

function normalizeFeedbackType(result, sunk) {
  if (sunk) return "sunk";
  return result === "hit" || result === "miss" ? result : null;
}

export function markShotCell(cell, { result, sunk = false } = {}) {
  const type = normalizeFeedbackType(result, sunk);
  if (!cell || !type) return null;
  for (const className of Object.values(FEEDBACK_CLASSES)) {
    cell.classList?.remove(className);
  }
  if (cell.dataset) cell.dataset.feedback = type;
  cell.classList?.add(FEEDBACK_CLASSES[type]);
  return type;
}

export function markSunkShipCell(cell) {
  if (!cell) return;
  if (cell.dataset) cell.dataset.feedback = "sunk";
  cell.classList?.add(SUNK_SHIP_CLASS);
}

export function createGameFeedback(options = {}) {
  const preferences = options.preferences || createFeedbackPreferences();
  const win =
    options.window ?? (typeof window !== "undefined" ? window : undefined);
  const nav =
    options.navigator ??
    (typeof navigator !== "undefined" ? navigator : undefined);
  const schedule =
    options.setTimeout || ((callback, delay) => setTimeout(callback, delay));
  const cancel = options.clearTimeout || ((timerId) => clearTimeout(timerId));
  const audioContextFactory = options.audioContextFactory;
  const vibrateOverride = options.vibrate;
  const trackedCells = new Set();
  const trackedStatuses = new Set();
  const activeTimers = new Set();
  let audioContext = null;
  let audioUnavailable = false;

  function scheduleClassRemoval(element, className, delay) {
    const timerId = schedule(() => {
      activeTimers.delete(timerId);
      element.classList?.remove(className);
    }, delay);
    activeTimers.add(timerId);
    return timerId;
  }

  function getAudioContext() {
    if (audioContext) return audioContext;
    if (audioUnavailable) return null;
    try {
      if (typeof audioContextFactory === "function") {
        audioContext = audioContextFactory();
      } else {
        const AudioContextConstructor =
          win && (win.AudioContext || win.webkitAudioContext);
        if (typeof AudioContextConstructor !== "function") {
          audioUnavailable = true;
          return null;
        }
        audioContext = new AudioContextConstructor();
      }
    } catch {
      audioUnavailable = true;
      return null;
    }
    if (!audioContext) {
      audioUnavailable = true;
      return null;
    }
    return audioContext;
  }

  function resumeAudioContext(context) {
    if (context.state !== "suspended" || typeof context.resume !== "function") {
      return;
    }
    try {
      const result = context.resume();
      if (result && typeof result.catch === "function") {
        result.catch(() => {});
      }
    } catch {
      // Audio permission or playback can be blocked; feedback is optional.
    }
  }

  function unlockAudio() {
    if (!preferences.sound) return false;
    const context = getAudioContext();
    if (!context) return false;
    try {
      resumeAudioContext(context);
      return true;
    } catch {
      return false;
    }
  }

  function playSound(type) {
    if (!preferences.sound) return false;
    const context = getAudioContext();
    if (!context) return false;
    try {
      resumeAudioContext(context);
      if (
        typeof context.createOscillator !== "function" ||
        typeof context.createGain !== "function"
      ) {
        return false;
      }
      const tones = {
        hit: { frequency: 520, duration: 0.07, wave: "sine" },
        miss: { frequency: 220, duration: 0.05, wave: "sine" },
        sunk: { frequency: 150, duration: 0.16, wave: "triangle" },
      };
      const tone = tones[type] || tones.hit;
      const now =
        typeof context.currentTime === "number" ? context.currentTime : 0;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      if (!oscillator || !gain) return false;

      oscillator.type = tone.wave;
      if (oscillator.frequency?.setValueAtTime) {
        oscillator.frequency.setValueAtTime(tone.frequency, now);
      } else if (oscillator.frequency) {
        oscillator.frequency.value = tone.frequency;
      }
      if (gain.gain?.setValueAtTime) {
        gain.gain.setValueAtTime(0.04, now);
      } else if (gain.gain) {
        gain.gain.value = 0.04;
      }
      if (gain.gain?.exponentialRampToValueAtTime) {
        gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);
      }
      oscillator.connect?.(gain);
      gain.connect?.(context.destination);
      oscillator.start?.(now);
      oscillator.stop?.(now + tone.duration);
      return true;
    } catch {
      return false;
    }
  }

  function vibrateFor(type) {
    if (!preferences.haptic) return false;
    const patterns = {
      hit: [12],
      miss: [8],
      sunk: [14, 30, 14],
    };
    const pattern = patterns[type] || patterns.hit;
    try {
      if (typeof vibrateOverride === "function") {
        return Boolean(vibrateOverride(pattern));
      }
      if (!nav || typeof nav.vibrate !== "function") return false;
      return Boolean(nav.vibrate(pattern));
    } catch {
      return false;
    }
  }

  function handleShot({
    cell,
    result,
    sunk = false,
    sunkCells = [],
    statusElement,
  } = {}) {
    const type = normalizeFeedbackType(result, sunk);
    if (!type) return null;

    if (cell) {
      markShotCell(cell, { result, sunk });
      trackedCells.add(cell);
      scheduleClassRemoval(cell, FEEDBACK_CLASSES[type], FEEDBACK_DURATION_MS);
    }

    for (const sunkCell of sunkCells) {
      if (!sunkCell) continue;
      markSunkShipCell(sunkCell);
      trackedCells.add(sunkCell);
    }

    if (statusElement) {
      statusElement.classList?.remove(SUNK_STATUS_CLASS);
      if (sunk) {
        statusElement.classList?.add(SUNK_STATUS_CLASS);
        trackedStatuses.add(statusElement);
        scheduleClassRemoval(
          statusElement,
          SUNK_STATUS_CLASS,
          FEEDBACK_DURATION_MS,
        );
      }
    }

    const sound = playSound(type);
    const haptic = vibrateFor(type);
    return { type, visual: Boolean(cell), sound, haptic };
  }

  function cleanup() {
    for (const timerId of activeTimers) {
      cancel(timerId);
    }
    activeTimers.clear();
    for (const cell of trackedCells) {
      for (const className of ALL_CELL_FEEDBACK_CLASSES) {
        cell.classList?.remove(className);
      }
      if (cell.dataset) delete cell.dataset.feedback;
    }
    trackedCells.clear();
    for (const status of trackedStatuses) {
      status.classList?.remove(SUNK_STATUS_CLASS);
    }
    trackedStatuses.clear();
  }

  return {
    handleShot,
    unlockAudio,
    cleanup,
    reset: cleanup,
  };
}
