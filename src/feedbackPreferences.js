export const DEFAULT_FEEDBACK_PREFERENCES = Object.freeze({
  sound: false,
  haptic: false,
});

export function createFeedbackPreferences(initial = {}) {
  let sound = initial.sound === true;
  let haptic = initial.haptic === true;
  const listeners = new Set();

  function notify() {
    for (const listener of listeners) {
      listener({ sound, haptic });
    }
  }

  function setPreference(key, enabled) {
    const next = enabled === true;
    if (key === "sound") {
      if (sound === next) return sound;
      sound = next;
      notify();
      return sound;
    }
    if (haptic === next) return haptic;
    haptic = next;
    notify();
    return haptic;
  }

  return {
    get sound() {
      return sound;
    },
    get haptic() {
      return haptic;
    },
    setSound(enabled) {
      return setPreference("sound", enabled);
    },
    setHaptic(enabled) {
      return setPreference("haptic", enabled);
    },
    toggleSound() {
      return setPreference("sound", !sound);
    },
    toggleHaptic() {
      return setPreference("haptic", !haptic);
    },
    subscribe(listener) {
      if (typeof listener !== "function") {
        throw new TypeError("A feedback preference listener is required.");
      }
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
