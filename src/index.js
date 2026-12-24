import "./style.css";

import { gameBoardFn } from "./gameBoard.js";
import { createPlayerBoard, createComputerBoard } from "./createBoards.js";
import { addplayerShipsManual } from "./addplayerShipsManual.js";
import { addShipToCompBoard } from "./addShipToCompBoard.js";
import { compAttackPlayer } from "./compAttackPlayer.js";
import { addPlayerShipsRandom } from "./addPlayerShipsRandom.js";
import { createFleet } from "./fleet.js";
import { createGameState } from "./gameState.js";
import { requireElement } from "./dom.js";

const player = gameBoardFn();
const computer = gameBoardFn();
const playerFleet = createFleet();
const computerFleet = createFleet();
const gameState = createGameState();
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
