import "./style.css";

import { createPlayerBoard, createComputerBoard } from "./createBoards.js";
import { addplayerShipsManual } from "./addplayerShipsManual.js";
import { addShipToCompBoard } from "./addShipToCompBoard.js";
import { compAttackPlayer } from "./compAttackPlayer.js";
import { addPlayerShipsRandom } from "./addPlayerShipsRandom.js";
import { createGameState, GAME_MODES, setGameMode } from "./gameState.js";
import { requireElement } from "./dom.js";
import { createMatchState } from "./playerState.js";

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

createPlayerBoard(player.gameBoard);

addShipToCompBoard(computer, computerFleet);

const takeComputerTurn = compAttackPlayer(
  player,
  sunkShipCounterPl,
  gameState,
  gameStatus,
  conditionSpace,
  aiDifficulty,
);

createComputerBoard(
  computer,
  sunkShipCounterComp,
  gameState,
  gameStatus,
  conditionSpace,
  takeComputerTurn,
);

addplayerShipsManual(
  player,
  playerFleet,
  gameState,
  gameStatus,
  conditionSpace,
);

addPlayerShipsRandom(
  player,
  playerFleet,
  gameState,
  gameStatus,
  conditionSpace,
);
