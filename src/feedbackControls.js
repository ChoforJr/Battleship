import { requireElement } from "./dom.js";

export function bindFeedbackControls(preferences, options = {}) {
  const documentRef = options.documentRef ?? document;
  const soundButton = requireElement(".soundToggle", documentRef);
  const hapticButton = requireElement(".hapticToggle", documentRef);
  const { announce, onSoundEnabled } = options;

  function syncButton(button, name, enabled) {
    button.textContent = `${name}: ${enabled ? "On" : "Off"}`;
    button.setAttribute("aria-pressed", enabled ? "true" : "false");
  }

  function update() {
    syncButton(soundButton, "Sound", preferences.sound);
    syncButton(hapticButton, "Haptic", preferences.haptic);
  }

  soundButton.setAttribute("aria-label", "Sound feedback");
  hapticButton.setAttribute("aria-label", "Haptic feedback");

  soundButton.addEventListener("click", () => {
    preferences.toggleSound();
    update();
    if (preferences.sound && typeof onSoundEnabled === "function") {
      onSoundEnabled();
    }
    if (typeof announce === "function") {
      announce(`Sound feedback ${preferences.sound ? "on" : "off"}`);
    }
  });

  hapticButton.addEventListener("click", () => {
    preferences.toggleHaptic();
    update();
    if (typeof announce === "function") {
      announce(`Haptic feedback ${preferences.haptic ? "on" : "off"}`);
    }
  });

  update();
  return { update, soundButton, hapticButton };
}
