export const GAME_PHASES = Object.freeze({
  PLACEMENT: "placement",
  PASS_DEVICE: "pass-device",
  BATTLE: "battle",
  GAME_OVER: "game-over",
});

export const GAME_TURNS = Object.freeze({
  PLAYER: "player",
  COMPUTER: "computer",
});

export function createGameState() {
  return { phase: GAME_PHASES.PLACEMENT, turn: null };
}

export function beginBattle(gameState) {
  if (!gameState || gameState.phase !== GAME_PHASES.PLACEMENT) return false;
  gameState.phase = GAME_PHASES.BATTLE;
  gameState.turn = GAME_TURNS.PLAYER;
  return true;
}

export function setGameTurn(gameState, turn) {
  if (
    !gameState ||
    gameState.phase !== GAME_PHASES.BATTLE ||
    !Object.values(GAME_TURNS).includes(turn)
  ) {
    return false;
  }
  gameState.turn = turn;
  return true;
}

export function endGame(gameState) {
  if (!gameState) return false;
  gameState.phase = GAME_PHASES.GAME_OVER;
  gameState.turn = null;
  return true;
}
