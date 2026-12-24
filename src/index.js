import "./style.css";

import { createPlayerBoard, createComputerBoard } from "./createBoards.js";
import { addplayerShipsManual } from "./addplayerShipsManual.js";
import { addShipToCompBoard } from "./addShipToCompBoard.js";
import { compAttackPlayer } from "./compAttackPlayer.js";
import { addPlayerShipsRandom } from "./addPlayerShipsRandom.js";
import {
  createGameState,
  enterPrivacyHandoff,
  GAME_MODES,
  GAME_TURNS,
  setGameMode,
} from "./gameState.js";
import { requireElement } from "./dom.js";
import { createMatchState } from "./playerState.js";
import { createPrivacyHandoff } from "./privacyHandoff.js";

const gameModeSelect = requireElement("#gameModeSelect");
const selectedMode =
  gameModeSelect.value === GAME_MODES.PASS_AND_PLAY
    ? GAME_MODES.PASS_AND_PLAY
    : GAME_MODES.COMPUTER;
const gameState = createGameState(selectedMode);
let matchState = createMatchState(selectedMode);

gameModeSelect.addEventListener("change", () => {
  const nextMode =
    gameModeSelect.value === GAME_MODES.PASS_AND_PLAY
      ? GAME_MODES.PASS_AND_PLAY
      : GAME_MODES.COMPUTER;
  setGameMode(gameState, nextMode);
  matchState = createMatchState(nextMode);
  privacyHandoff.hide();
});

const player =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerOne.board
    : matchState.players.player.board;
const computer =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerTwo.board
    : matchState.players.computer.board;
const playerFleet =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerOne.fleet
    : matchState.players.player.fleet;
const computerFleet =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerTwo.fleet
    : matchState.players.computer.fleet;
const gameStatus = requireElement(".gameState");
const conditionSpace = requireElement(".conditionSpace");
const sunkShipCounterComp = requireElement(".sunkShipCounterComp");
const sunkShipCounterPl = requireElement(".sunkShipCounterPl");
const aiDifficultySelect = requireElement("#aiDifficultySelect");
const aiDifficulty = aiDifficultySelect.value;

const privacyHandoff = createPrivacyHandoff(gameState, () => {
  gameStatus.textContent = "Game Start";
  conditionSpace.textContent = "Players' Turn";
  if (
    gameState.mode === GAME_MODES.PASS_AND_PLAY &&
    gameState.turn === GAME_TURNS.COMPUTER &&
    typeof takeComputerTurn === "function"
  ) {
    takeComputerTurn();
  }
});

function onFleetPlaced() {
  if (gameState.mode !== GAME_MODES.PASS_AND_PLAY) {
    return false;
  }

  if (
    enterPrivacyHandoff(gameState, "Player 1") &&
    privacyHandoff.show("Player 1")
  ) {
    gameStatus.textContent = "Pass the device to begin battle";
    conditionSpace.textContent = "Privacy handoff";
    return true;
  }

  return false;
}

createPlayerBoard(player.gameBoard);

addShipToCompBoard(computer, computerFleet);

const takeComputerTurn = compAttackPlayer(
  player,
  sunkShipCounterPl,
  gameState,
  gameStatus,
  conditionSpace,
  aiDifficulty,
  (nextPlayer) => {
    if (
      enterPrivacyHandoff(gameState, nextPlayer) &&
      privacyHandoff.show(nextPlayer)
    ) {
      gameStatus.textContent = "Pass the device to continue";
      conditionSpace.textContent = "Privacy handoff";
    }
  },
);

createComputerBoard(
  computer,
  sunkShipCounterComp,
  gameState,
  gameStatus,
  conditionSpace,
  takeComputerTurn,
  (nextPlayer) => {
    if (
      enterPrivacyHandoff(gameState, nextPlayer) &&
      privacyHandoff.show(nextPlayer)
    ) {
      gameStatus.textContent = "Pass the device to continue";
      conditionSpace.textContent = "Privacy handoff";
    }
  },
);

addplayerShipsManual(
  player,
  playerFleet,
  gameState,
  gameStatus,
  conditionSpace,
  onFleetPlaced,
);

addPlayerShipsRandom(
  player,
  playerFleet,
  gameState,
  gameStatus,
  conditionSpace,
  onFleetPlaced,
);
