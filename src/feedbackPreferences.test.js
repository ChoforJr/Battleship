import { describe, expect, jest, test } from "@jest/globals";
import {
  createFeedbackPreferences,
  DEFAULT_FEEDBACK_PREFERENCES,
} from "./feedbackPreferences.js";

describe("feedback preferences", () => {
  test("defaults both sound and haptic to off", () => {
    const preferences = createFeedbackPreferences();

    expect(DEFAULT_FEEDBACK_PREFERENCES).toEqual({
      sound: false,
      haptic: false,
    });
    expect(preferences.sound).toBe(false);
    expect(preferences.haptic).toBe(false);
  });

  test("toggles preferences independently and notifies listeners", () => {
    const preferences = createFeedbackPreferences();
    const listener = jest.fn();
    const unsubscribe = preferences.subscribe(listener);

    expect(preferences.toggleSound()).toBe(true);
    expect(preferences.toggleHaptic()).toBe(true);
    expect(preferences.sound).toBe(true);
    expect(preferences.haptic).toBe(true);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith({ sound: true, haptic: true });

    expect(preferences.setSound(false)).toBe(false);
    expect(preferences.toggleSound()).toBe(true);
    expect(preferences.setHaptic(false)).toBe(false);
    expect(preferences.haptic).toBe(false);
    expect(listener).toHaveBeenCalledTimes(5);

    unsubscribe();
    preferences.toggleSound();
    expect(listener).toHaveBeenCalledTimes(5);
  });

  test("accepts only boolean true as an initial enabled preference", () => {
    const preferences = createFeedbackPreferences({
      sound: "yes",
      haptic: true,
    });

    expect(preferences.sound).toBe(false);
    expect(preferences.haptic).toBe(true);
  });
});
