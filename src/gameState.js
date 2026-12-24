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

export const GAME_MODES = Object.freeze({
  COMPUTER: "computer",
  PASS_AND_PLAY: "pass-and-play",
});

export function createGameState(mode = GAME_MODES.COMPUTER) {
  const gameMode = Object.values(GAME_MODES).includes(mode)
    ? mode
    : GAME_MODES.COMPUTER;
  return {
    phase: GAME_PHASES.PLACEMENT,
    turn: null,
    mode: gameMode,
  };
}

export function setGameMode(gameState, mode) {
  if (!gameState || !Object.values(GAME_MODES).includes(mode)) {
    return false;
  }
  gameState.mode = mode;
  return true;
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
