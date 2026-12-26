const VALID_VIEWS = ["player", "computer"];

export function createBoardViewControls(root = document) {
  const container = root.querySelector(".container");
  const buttons = Array.from(root.querySelectorAll(".boardSwitchButton"));
  const spaces = {
    player: root.querySelector(".playerSpace"),
    computer: root.querySelector(".computerSpace"),
  };
  let activeView = "player";

  function setActiveView(view) {
    if (!VALID_VIEWS.includes(view)) return;
    activeView = view;
    if (container?.dataset) {
      container.dataset.activeBoard = view;
    }
    for (const button of buttons) {
      const isActive = button.dataset.boardView === view;
      button.classList?.toggle("is-active", isActive);
      button.setAttribute?.("aria-pressed", isActive ? "true" : "false");
    }
  }

  function sync({ view, playerLabel, computerLabel, available = {} } = {}) {
    if (buttons.length === 0) return;
    const resolveAvailable = (key) => {
      if (typeof available[key] === "boolean") return available[key];
      return !spaces[key]?.hidden;
    };

    let nextView = VALID_VIEWS.includes(view) ? view : activeView;
    if (!resolveAvailable(nextView)) {
      const fallback = VALID_VIEWS.find(resolveAvailable);
      if (fallback) nextView = fallback;
    }
    setActiveView(nextView);

    for (const button of buttons) {
      const key = button.dataset.boardView;
      if (!VALID_VIEWS.includes(key)) continue;
      const label = key === "player" ? playerLabel : computerLabel;
      if (label) button.textContent = label;
      button.disabled = !resolveAvailable(key);
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (button.disabled) return;
      setActiveView(button.dataset.boardView);
    });
  }

  return {
    setActiveView,
    sync,
    getActiveView: () => activeView,
  };
}
