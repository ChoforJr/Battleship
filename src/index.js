import "./style.css";

import {
  createPlayerBoard,
  createComputerBoard,
  createOwnBoard,
  renderFleetOnBoard,
  renderShotsOnBoard,
  updateBoardCellState,
} from "./createBoards.js";
import { addplayerShipsManual } from "./addplayerShipsManual.js";
import { addShipToCompBoard } from "./addShipToCompBoard.js";
import { compAttackPlayer } from "./compAttackPlayer.js";
import { addPlayerShipsRandom } from "./addPlayerShipsRandom.js";
import {
  createGameState,
  enterPrivacyHandoff,
  GAME_MODES,
  GAME_PHASES,
  GAME_TURNS,
  beginBattle,
  setPlacementPlayer,
  setGameMode,
} from "./gameState.js";
import { requireElement } from "./dom.js";
import { createMatchState } from "./playerState.js";
import { createPrivacyHandoff } from "./privacyHandoff.js";
import { createTouchInteractionState } from "./touchInteraction.js";
import { getShipCoordinates } from "./boardCoordinates.js";
import { isFleetPlaced } from "./fleet.js";

const gameModeSelect = requireElement("#gameModeSelect");
const selectedMode =
  gameModeSelect.value === GAME_MODES.PASS_AND_PLAY
    ? GAME_MODES.PASS_AND_PLAY
    : GAME_MODES.COMPUTER;
const gameState = createGameState(selectedMode);
let matchState = createMatchState(selectedMode);

let activePlacementId =
  selectedMode === GAME_MODES.PASS_AND_PLAY ? "player-one" : "player";

function getPlayerPlacement() {
  if (gameState.mode === GAME_MODES.PASS_AND_PLAY) {
    if (activePlacementId === "player-one") {
      return {
        board: matchState.players.playerOne.board,
        fleet: matchState.players.playerOne.fleet,
      };
    }
    return {
      board: matchState.players.playerTwo.board,
      fleet: matchState.players.playerTwo.fleet,
    };
  }
  return {
    board: matchState.players.player.board,
    fleet: matchState.players.player.fleet,
  };
}

let player =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerOne.board
    : matchState.players.player.board;
let computer =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerTwo.board
    : matchState.players.computer.board;
let playerFleet =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerOne.fleet
    : matchState.players.player.fleet;
let computerFleet =
  selectedMode === GAME_MODES.PASS_AND_PLAY
    ? matchState.players.playerTwo.fleet
    : matchState.players.computer.fleet;
const gameStatus = requireElement(".gameState");
const conditionSpace = requireElement(".conditionSpace");
const sunkShipCounterComp = requireElement(".sunkShipCounterComp");
const sunkShipCounterPl = requireElement(".sunkShipCounterPl");
const aiDifficultySelect = requireElement("#aiDifficultySelect");
const aiDifficulty = aiDifficultySelect.value;
const touchInteraction = createTouchInteractionState();
let rotateDirection = "right";
let updateManualShipButtons = () => {};

function setBoardTitles(playerTitle, otherTitle) {
  requireElement(".playerBoardTitle").textContent = playerTitle;
  requireElement(".computerBoardTitle").textContent = otherTitle;
}

function onPassAndPlayBattleAttack(nextPlayer, pendingWinner) {
  if (
    enterPrivacyHandoff(gameState, nextPlayer, pendingWinner) &&
    privacyHandoff.show(nextPlayer)
  ) {
    gameStatus.textContent = pendingWinner
      ? "Match won"
      : `Pass the device to ${nextPlayer}`;
    conditionSpace.textContent = "Privacy handoff";
  }
}

function setupPassAndPlayBattleBoard() {
  if (gameState.mode !== GAME_MODES.PASS_AND_PLAY) return;

  requireElement(".playerSpace").hidden = false;
  requireElement(".computerSpace").hidden = false;

  if (gameState.turn === GAME_TURNS.PLAYER) {
    const playerOne = matchState.players.playerOne;
    const playerTwo = matchState.players.playerTwo;
    createOwnBoard(playerOne.board.gameBoard, ".playerBoard");
    renderFleetOnBoard(playerOne.board.gameBoard, ".playerBoard");
    createComputerBoard(
      playerTwo.board,
      sunkShipCounterComp,
      gameState,
      gameStatus,
      conditionSpace,
      () => {},
      onPassAndPlayBattleAttack,
      {
        boardSelector: ".computerBoard",
        expectedTurn: GAME_TURNS.PLAYER,
        nextPlayer: "Player 2",
        attackingPlayer: playerOne,
        defendingPlayer: playerTwo,
        touchState: touchInteraction,
      },
    );
    renderShotsOnBoard(playerTwo.shotHistory, ".playerBoard");
    renderShotsOnBoard(playerOne.shotHistory, ".computerBoard");
    sunkShipCounterPl.textContent = `${playerOne.board.anotherShipSunk.length}`;
    sunkShipCounterComp.textContent = `${playerTwo.board.anotherShipSunk.length}`;
    setBoardTitles("Player 1 Board", "Player 2 Board");
    gameStatus.textContent = "Player 1: take your shot";
    conditionSpace.textContent = "Player 1's Turn";
    return;
  }

  if (gameState.turn === GAME_TURNS.COMPUTER) {
    const playerOne = matchState.players.playerOne;
    const playerTwo = matchState.players.playerTwo;
    createOwnBoard(playerTwo.board.gameBoard, ".computerBoard");
    renderFleetOnBoard(playerTwo.board.gameBoard, ".computerBoard");
    createComputerBoard(
      playerOne.board,
      sunkShipCounterPl,
      gameState,
      gameStatus,
      conditionSpace,
      () => {},
      onPassAndPlayBattleAttack,
      {
        boardSelector: ".playerBoard",
        expectedTurn: GAME_TURNS.COMPUTER,
        nextPlayer: "Player 1",
        attackingPlayer: playerTwo,
        defendingPlayer: playerOne,
        touchState: touchInteraction,
      },
    );
    renderShotsOnBoard(playerTwo.shotHistory, ".playerBoard");
    renderShotsOnBoard(playerOne.shotHistory, ".computerBoard");
    sunkShipCounterPl.textContent = `${playerOne.board.anotherShipSunk.length}`;
    sunkShipCounterComp.textContent = `${playerTwo.board.anotherShipSunk.length}`;
    setBoardTitles("Player 1 Board", "Player 2 Board");
    gameStatus.textContent = "Player 2: take your shot";
    conditionSpace.textContent = "Player 2's Turn";
  }
}

function clearPlacementPreview(clearSelection = true) {
  requireElement(".playerBoard")
    .querySelectorAll(".placementPreviewValid, .placementPreviewInvalid")
    .forEach((cell) =>
      cell.classList.remove("placementPreviewValid", "placementPreviewInvalid"),
    );
  if (clearSelection) touchInteraction.clearPlacement();
}

function clearPendingShot() {
  touchInteraction.clearShot();
  for (const selector of [".playerBoard", ".computerBoard"]) {
    requireElement(selector)
      .querySelectorAll(".pendingShot")
      .forEach((cell) => cell.classList.remove("pendingShot"));
  }
}

function commitPlacement(row, column, direction) {
  if (gameState.phase !== GAME_PHASES.PLACEMENT) return false;
  const placement = touchInteraction.getPlacement();
  const active = getPlayerPlacement();
  const fleetShip = placement?.ship;
  if (!fleetShip) {
    gameStatus.textContent = "Drag or select a ship, then choose a board cell";
    return false;
  }

  const result = active.board.addShip(fleetShip, row, column, direction);
  if (result !== "Added") {
    gameStatus.textContent =
      result === "Invalid Direction"
        ? "Ship does not fit in that direction"
        : result;
    return false;
  }

  for (const [shipRow, shipColumn] of active.board.recentlyAddedCoords) {
    requireElement(`.${shipRow}${shipColumn}player`).style.backgroundColor =
      "black";
    updateBoardCellState(shipRow, shipColumn, ".playerBoard", "ship");
  }
  updateManualShipButtons();
  gameStatus.textContent = `${fleetShip.name} placed`;
  conditionSpace.textContent = "Placement";
  clearPlacementPreview();

  if (isFleetPlaced(active.board, active.fleet)) {
    if (
      typeof onFleetPlaced === "function" &&
      onFleetPlaced(active.board, active.fleet)
    ) {
      return true;
    }
    if (beginBattle(gameState)) {
      gameStatus.textContent = "Game Start";
      conditionSpace.textContent = "Players' Turn";
    }
  }
  return true;
}

function previewPlacement(row, column) {
  const placement = touchInteraction.getPlacement();
  if (!placement?.ship) return false;
  const nextPlacement = {
    ...placement,
    row,
    column,
    direction: rotateDirection,
  };
  const active = getPlayerPlacement();
  const coordinates = getShipCoordinates(
    nextPlacement.ship.length,
    nextPlacement.row,
    nextPlacement.column,
    nextPlacement.direction,
  );
  const boardElement = requireElement(".playerBoard");

  boardElement
    .querySelectorAll(".placementPreviewValid, .placementPreviewInvalid")
    .forEach((cell) =>
      cell.classList.remove("placementPreviewValid", "placementPreviewInvalid"),
    );

  const occupied = new Set(
    active.board.addedCoords.map(
      ([occupiedRow, occupiedColumn]) => `${occupiedRow}${occupiedColumn}`,
    ),
  );
  const isValid =
    coordinates &&
    coordinates.every(
      ([coordinateRow, coordinateColumn]) =>
        !occupied.has(`${coordinateRow}${coordinateColumn}`),
    );

  if (coordinates) {
    for (const [coordinateRow, coordinateColumn] of coordinates) {
      const cell = boardElement.querySelector(
        `.${coordinateRow}${coordinateColumn}player`,
      );
      if (cell) {
        cell.classList.add(
          isValid ? "placementPreviewValid" : "placementPreviewInvalid",
        );
      }
    }
  }

  touchInteraction.setPlacement({
    ...nextPlacement,
    valid: Boolean(isValid),
  });
  return Boolean(isValid);
}

function setupPlacementBoardListeners() {
  if (gameState.phase !== GAME_PHASES.PLACEMENT) return;
  const boardElement = requireElement(".playerBoard");
  for (const button of boardElement.querySelectorAll("button")) {
    button.addEventListener("dragover", (event) => {
      event.preventDefault();
      previewPlacement(button.dataset.row, Number(button.dataset.column));
    });

    button.addEventListener("drop", (event) => {
      event.preventDefault();
      commitPlacement(
        button.dataset.row,
        Number(button.dataset.column),
        rotateDirection,
      );
    });

    button.addEventListener("click", () => {
      if (!touchInteraction.getPlacement()?.ship) {
        gameStatus.textContent = "Select a ship, then choose a board cell";
        return;
      }
      if (previewPlacement(button.dataset.row, Number(button.dataset.column))) {
        const placement = touchInteraction.getPlacement();
        commitPlacement(placement.row, placement.column, placement.direction);
      }
    });
  }
}

const privacyHandoff = createPrivacyHandoff(gameState, () => {
  clearPendingShot();
  clearPlacementPreview();
  if (
    gameState.mode === GAME_MODES.PASS_AND_PLAY &&
    gameState.phase === GAME_PHASES.PLACEMENT
  ) {
    activePlacementId = "player-two";
    setPlacementPlayer(gameState, "player-two");
    player = matchState.players.playerTwo.board;
    playerFleet = matchState.players.playerTwo.fleet;
    createPlayerBoard(player.gameBoard);
    setupPlacementBoardListeners();
    updateManualShipButtons();
    setBoardTitles("Player 2 Board", "Player 2 Board");
    requireElement(".computerSpace").hidden = true;
    gameStatus.textContent = "Player 2: place all ships";
    conditionSpace.textContent = "Placement";
    return;
  }

  if (
    gameState.mode === GAME_MODES.PASS_AND_PLAY &&
    gameState.phase === GAME_PHASES.GAME_OVER
  ) {
    requireElement(".playerSpace").hidden = false;
    requireElement(".computerSpace").hidden = false;
    conditionSpace.textContent =
      gameState.winner === "Player 1"
        ? "Player 1 is the Winner"
        : "Player 2 is the Winner";
    gameStatus.textContent = "GameOver Reload page to start new Game";
    return;
  }

  if (gameState.mode === GAME_MODES.PASS_AND_PLAY) {
    setupPassAndPlayBattleBoard();
    return;
  }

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

  if (activePlacementId === "player-one") {
    if (
      enterPrivacyHandoff(gameState, "Player 2") &&
      privacyHandoff.show("Player 2")
    ) {
      requireElement(".playerSpace").hidden = true;
      requireElement(".computerSpace").hidden = true;
      gameStatus.textContent = "Pass the device to Player 2";
      conditionSpace.textContent = "Privacy handoff";
      return true;
    }
    return false;
  }

  if (beginBattle(gameState)) {
    gameStatus.textContent = "Game Start";
    conditionSpace.textContent = "Players' Turn";
    requireElement(".playerSpace").hidden = false;
    requireElement(".computerSpace").hidden = false;
    setupPassAndPlayBattleBoard();
    return true;
  }
  return false;
}

createPlayerBoard(player.gameBoard);
setupPlacementBoardListeners();

if (gameState.mode === GAME_MODES.COMPUTER) {
  addShipToCompBoard(computer, computerFleet);
}

let takeComputerTurn = compAttackPlayer(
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
  { touchState: touchInteraction },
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
  { touchState: touchInteraction },
);

function resetComputerBoard() {
  requireElement(".computerBoard").replaceChildren();
  if (gameState.mode === GAME_MODES.COMPUTER) {
    addShipToCompBoard(computer, computerFleet);
  }
  takeComputerTurn = compAttackPlayer(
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
    { touchState: touchInteraction },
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
    { touchState: touchInteraction },
  );
}

updateManualShipButtons = addplayerShipsManual(
  player,
  playerFleet,
  gameState,
  getPlayerPlacement,
  (_name, fleetShip) => {
    touchInteraction.clearPlacement();
    touchInteraction.setPlacement({
      ship: fleetShip,
      direction: rotateDirection,
      valid: false,
    });
    gameStatus.textContent = `Selected ${fleetShip.name}; choose a board cell`;
  },
  (row, column) => {
    commitPlacement(row, column, rotateDirection);
  },
  (row, column) => {
    previewPlacement(row, column);
  },
);

addPlayerShipsRandom(
  player,
  playerFleet,
  gameState,
  gameStatus,
  conditionSpace,
  onFleetPlaced,
  getPlayerPlacement,
  () => updateManualShipButtons(),
);

if (gameState.mode === GAME_MODES.PASS_AND_PLAY) {
  requireElement(".computerSpace").hidden = true;
  setBoardTitles("Player 1 Board", "Player 2 Board");
  gameStatus.textContent = "Player 1: place all ships";
}

const clearBoardButton = requireElement(".clearBoard");
clearBoardButton.addEventListener("click", () => {
  if (gameState.phase !== GAME_PHASES.PLACEMENT) return;
  const active = getPlayerPlacement();
  active.board.clearBoard(active.fleet);
  createPlayerBoard(active.board.gameBoard);
  updateManualShipButtons();
  clearPlacementPreview();
  setupPlacementBoardListeners();
  gameStatus.textContent =
    gameState.mode === GAME_MODES.PASS_AND_PLAY
      ? `${activePlacementId === "player-one" ? "Player 1" : "Player 2"}: place all ships`
      : "Add all 10 ships to Begin the Game";
  conditionSpace.textContent = "Placement";
});

const rotateShipButton = requireElement(".rotateShip");
rotateShipButton.addEventListener("click", () => {
  if (gameState.phase !== GAME_PHASES.PLACEMENT) return;
  rotateDirection = rotateDirection === "right" ? "down" : "right";
  rotateShipButton.textContent =
    rotateDirection === "right" ? "Rotate: Horizontal" : "Rotate: Vertical";
  rotateShipButton.setAttribute(
    "aria-label",
    `Rotate ship ${rotateDirection === "right" ? "horizontally" : "vertically"}`,
  );
  const placement = touchInteraction.getPlacement();
  if (placement?.ship) {
    touchInteraction.setPlacement({
      ...placement,
      direction: rotateDirection,
      valid: false,
    });
    clearPlacementPreview(false);
  }
});

gameModeSelect.addEventListener("change", () => {
  const nextMode =
    gameModeSelect.value === GAME_MODES.PASS_AND_PLAY
      ? GAME_MODES.PASS_AND_PLAY
      : GAME_MODES.COMPUTER;
  setGameMode(gameState, nextMode);
  matchState = createMatchState(nextMode);
  activePlacementId =
    nextMode === GAME_MODES.PASS_AND_PLAY ? "player-one" : "player";
  privacyHandoff.hide();

  if (nextMode === GAME_MODES.PASS_AND_PLAY) {
    player = matchState.players.playerOne.board;
    playerFleet = matchState.players.playerOne.fleet;
    computer = matchState.players.playerTwo.board;
    computerFleet = matchState.players.playerTwo.fleet;
    requireElement(".computerBoard").replaceChildren();
    requireElement(".computerSpace").hidden = true;
    gameStatus.textContent = "Player 1: place all ships";
    setBoardTitles("Player 1 Board", "Player 2 Board");
  } else {
    player = matchState.players.player.board;
    playerFleet = matchState.players.player.fleet;
    computer = matchState.players.computer.board;
    computerFleet = matchState.players.computer.fleet;
    computerFleet.forEach((fleetShip) => fleetShip.resetPlacement());
    resetComputerBoard();
    requireElement(".computerSpace").hidden = false;
    gameStatus.textContent = "Add all 10 ships to Begin the Game";
    setBoardTitles("Player Board", "Computer Board");
  }

  createPlayerBoard(player.gameBoard);
  updateManualShipButtons();
  clearPlacementPreview();
  clearPendingShot();
  setupPlacementBoardListeners();
  conditionSpace.textContent = "Placement";
});
