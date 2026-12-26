import { describe, expect, jest, test } from "@jest/globals";
import { createFeedbackPreferences } from "./feedbackPreferences.js";
import { bindFeedbackControls } from "./feedbackControls.js";

function createButtonMock() {
  const listeners = {};
  return {
    textContent: "",
    attributes: {},
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    addEventListener(eventName, listener) {
      listeners[eventName] = listener;
    },
    click() {
      listeners.click();
    },
  };
}

describe("bindFeedbackControls", () => {
  test("starts both toggles off with labels and pressed state", () => {
    const soundButton = createButtonMock();
    const hapticButton = createButtonMock();
    const documentRef = {
      querySelector(selector) {
        if (selector === ".soundToggle") return soundButton;
        if (selector === ".hapticToggle") return hapticButton;
        return null;
      },
    };
    const preferences = createFeedbackPreferences();

    bindFeedbackControls(preferences, { documentRef });

    expect(soundButton.textContent).toBe("Sound: Off");
    expect(soundButton.attributes["aria-pressed"]).toBe("false");
    expect(soundButton.attributes["aria-label"]).toBe("Sound feedback");
    expect(hapticButton.textContent).toBe("Haptic: Off");
    expect(hapticButton.attributes["aria-pressed"]).toBe("false");
    expect(hapticButton.attributes["aria-label"]).toBe("Haptic feedback");
  });

  test("toggles preferences, announces changes, and unlocks sound on enable", () => {
    const soundButton = createButtonMock();
    const hapticButton = createButtonMock();
    const documentRef = {
      querySelector(selector) {
        if (selector === ".soundToggle") return soundButton;
        if (selector === ".hapticToggle") return hapticButton;
        return null;
      },
    };
    const preferences = createFeedbackPreferences();
    const announce = jest.fn();
    const onSoundEnabled = jest.fn();

    bindFeedbackControls(preferences, {
      documentRef,
      announce,
      onSoundEnabled,
    });

    soundButton.click();
    expect(preferences.sound).toBe(true);
    expect(soundButton.textContent).toBe("Sound: On");
    expect(soundButton.attributes["aria-pressed"]).toBe("true");
    expect(onSoundEnabled).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenLastCalledWith("Sound feedback on");

    soundButton.click();
    expect(preferences.sound).toBe(false);
    expect(soundButton.textContent).toBe("Sound: Off");
    expect(onSoundEnabled).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenLastCalledWith("Sound feedback off");

    hapticButton.click();
    expect(preferences.haptic).toBe(true);
    expect(hapticButton.textContent).toBe("Haptic: On");
    expect(hapticButton.attributes["aria-pressed"]).toBe("true");
    expect(announce).toHaveBeenLastCalledWith("Haptic feedback on");
  });
});
