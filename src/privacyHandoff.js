import { requireElement } from "./dom.js";
import { completePrivacyHandoff } from "./gameState.js";

export function createPrivacyHandoff(gameState, onReveal) {
  const curtain = requireElement(".privacyCurtain");
  const title = requireElement(".privacyCurtainTitle");
  const action = requireElement(".privacyCurtainAction");
  const boards = Array.from(
    document.querySelectorAll(".playerSpace, .computerSpace, .shotLog"),
  );

  function setBoardsHidden(hidden) {
    for (const board of boards) {
      board.hidden = hidden;
    }
  }

  function show(nextPlayer) {
    if (typeof nextPlayer !== "string" || nextPlayer.length === 0) {
      return false;
    }

    title.textContent = `Pass the device to ${nextPlayer}`;
    curtain.hidden = false;
    setBoardsHidden(true);
    action.focus();
    return true;
  }

  function hide() {
    curtain.hidden = true;
    setBoardsHidden(false);
  }

  action.addEventListener("click", () => {
    if (!completePrivacyHandoff(gameState)) {
      return;
    }

    hide();
    if (typeof onReveal === "function") {
      onReveal();
    }
    const activeBoardCell =
      document.querySelector('.attackBoard button[tabindex="0"]') ||
      document.querySelector('.playerBoard button[tabindex="0"]') ||
      document.querySelector('.computerBoard button[tabindex="0"]');
    activeBoardCell?.focus();
  });

  return { show, hide };
}
