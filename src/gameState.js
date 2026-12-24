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
    placementPlayer:
      gameMode === GAME_MODES.PASS_AND_PLAY ? "player-one" : "player",
    privacy: {
      active: false,
      nextPlayer: null,
      returnToPhase: null,
    },
  };
}

export function setGameMode(gameState, mode) {
  if (!gameState || !Object.values(GAME_MODES).includes(mode)) {
    return false;
  }
  gameState.mode = mode;
  gameState.phase = GAME_PHASES.PLACEMENT;
  gameState.turn = null;
  gameState.placementPlayer =
    mode === GAME_MODES.PASS_AND_PLAY ? "player-one" : "player";
  gameState.privacy.active = false;
  gameState.privacy.nextPlayer = null;
  gameState.privacy.returnToPhase = null;
  return true;
}

export function setPlacementPlayer(gameState, playerId) {
  if (
    !gameState ||
    gameState.phase !== GAME_PHASES.PLACEMENT ||
    typeof playerId !== "string" ||
    playerId.length === 0
  ) {
    return false;
  }
  gameState.placementPlayer = playerId;
  return true;
}

export function isActivePlacementPlayer(gameState, playerId) {
  return (
    gameState?.phase === GAME_PHASES.PLACEMENT &&
    gameState?.placementPlayer === playerId
  );
}

export function enterPrivacyHandoff(gameState, nextPlayer) {
  if (
    !gameState ||
    gameState.mode !== GAME_MODES.PASS_AND_PLAY ||
    typeof nextPlayer !== "string" ||
    nextPlayer.length === 0
  ) {
    return false;
  }

  const returnToPhase = gameState.phase;
  gameState.phase = GAME_PHASES.PASS_DEVICE;
  gameState.turn = null;
  gameState.privacy.active = true;
  gameState.privacy.nextPlayer = nextPlayer;
  gameState.privacy.returnToPhase = returnToPhase;
  return true;
}

export function completePrivacyHandoff(gameState) {
  if (
    !gameState ||
    gameState.mode !== GAME_MODES.PASS_AND_PLAY ||
    gameState.phase !== GAME_PHASES.PASS_DEVICE ||
    !gameState.privacy.active
  ) {
    return false;
  }

  const nextPlayer = gameState.privacy.nextPlayer;
  const returnToPhase = gameState.privacy.returnToPhase;
  if (returnToPhase === GAME_PHASES.PLACEMENT) {
    gameState.phase = GAME_PHASES.PLACEMENT;
    gameState.turn = null;
    gameState.placementPlayer =
      nextPlayer === "Player 2" ? "player-two" : "player-one";
  } else {
    gameState.phase = GAME_PHASES.BATTLE;
    gameState.turn =
      nextPlayer === "Player 2" ? GAME_TURNS.COMPUTER : GAME_TURNS.PLAYER;
  }
  gameState.privacy.active = false;
  gameState.privacy.nextPlayer = null;
  gameState.privacy.returnToPhase = null;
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
  gameState.privacy.active = false;
  gameState.privacy.nextPlayer = null;
  gameState.privacy.returnToPhase = null;
  return true;
}
