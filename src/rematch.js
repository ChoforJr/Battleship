import { createMatchState } from "./playerState.js";
import { GAME_MODES, setGameMode } from "./gameState.js";

export function resetMatchForRematch({
  gameState,
  mode = gameState?.mode,
  touchInteraction,
} = {}) {
  const nextMode =
    mode === GAME_MODES.PASS_AND_PLAY
      ? GAME_MODES.PASS_AND_PLAY
      : GAME_MODES.COMPUTER;

  if (!setGameMode(gameState, nextMode)) return null;

  if (touchInteraction) {
    touchInteraction.clearPlacement();
    touchInteraction.clearShot();
  }

  const matchState = createMatchState(nextMode);
  return {
    mode: nextMode,
    gameState,
    matchState,
    activePlacementId:
      nextMode === GAME_MODES.PASS_AND_PLAY ? "player-one" : "player",
  };
}
