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
} from "./gameState.js";
import { requireElement } from "./dom.js";
import { createBoardViewControls } from "./boardView.js";
import { createMatchState } from "./playerState.js";
import { createPrivacyHandoff } from "./privacyHandoff.js";
import { createTouchInteractionState } from "./touchInteraction.js";
import { getShipCoordinates } from "./boardCoordinates.js";
import { isFleetPlaced } from "./fleet.js";
import { createFeedbackPreferences } from "./feedbackPreferences.js";
import { createGameFeedback } from "./feedback.js";
import { createShotLogView } from "./shotLog.js";
import { bindFeedbackControls } from "./feedbackControls.js";
import { resetMatchForRematch } from "./rematch.js";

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

const container = requireElement(".container");
const boardViewControls = createBoardViewControls();
const shipButtonSelectors = {
  "Patrol Boat": ".addPatrolBoat",
  Submarine: ".addSubmarine",
  Destroyer: ".addDestroyer",
  Battleship: ".addBattleship",
  Carrier: ".addCarrier",
};
const gameStatus = requireElement(".gameState");
const conditionSpace = requireElement(".conditionSpace");
const sunkShipCounterComp = requireElement(".sunkShipCounterComp");
const sunkShipCounterPl = requireElement(".sunkShipCounterPl");
const aiDifficultySelect = requireElement("#aiDifficultySelect");
const clearBoardButton = requireElement(".clearBoard");
const rotateShipButton = requireElement(".rotateShip");
const rematchButton = requireElement(".rematchButton");
const touchInteraction = createTouchInteractionState();
const feedbackPreferences = createFeedbackPreferences();
const gameFeedback = createGameFeedback({ preferences: feedbackPreferences });
const shotLogView = createShotLogView(
  requireElement(".shotLogList"),
  requireElement(".shotLogEmpty"),
);
let rotateDirection = "right";
let updateManualShipButtons = () => {};
let takeComputerTurn = () => {};

function setBoardTitles(playerTitle, otherTitle) {
  requireElement(".playerBoardTitle").textContent = playerTitle;
  requireElement(".computerBoardTitle").textContent = otherTitle;
}

function markSelectedShip(shipName) {
  for (const [name, selector] of Object.entries(shipButtonSelectors)) {
    const button = document.querySelector(selector);
    if (!button) continue;
    const isSelected = name === shipName;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
  }
}

function syncBoardView() {
  const phase = gameState.phase;
  const inPlacement =
    phase === GAME_PHASES.PLACEMENT || phase === GAME_PHASES.PASS_DEVICE;
  const playerBoard = requireElement(".playerBoard");
  const computerBoard = requireElement(".computerBoard");
  const playerIsTarget =
    !inPlacement && playerBoard.classList.contains("attackBoard");
  const computerIsTarget =
    !inPlacement && computerBoard.classList.contains("attackBoard");
  const playerSpace = requireElement(".playerSpace");
  const computerSpace = requireElement(".computerSpace");

  container.dataset.phase = phase;
  boardViewControls.sync({
    view: inPlacement ? "player" : playerIsTarget ? "player" : "computer",
    playerLabel: playerIsTarget ? "Target" : "Fleet",
    computerLabel: computerIsTarget ? "Target" : "Opponent",
    available: {
      player: !playerSpace.hidden,
      computer: !computerSpace.hidden && !inPlacement,
    },
  });
}

function showRematchAction(winnerName) {
  const winner = winnerName || "Player";
  container.classList.add("is-game-over");
  rematchButton.hidden = false;
  conditionSpace.textContent = `${winner} is the Winner`;
  gameStatus.textContent = `${winner} is the winner. Play again to start a new match.`;
  syncBoardView();
}

function handleShotResult(payload) {
  const attacker = payload.attacker || "Player";
  matchState.shotLog.addShot({
    attacker,
    row: payload.row,
    column: payload.column,
    result: payload.result,
    sunk: payload.sunk,
  });
  shotLogView.render(matchState.shotLog.entries);
  gameFeedback.handleShot(payload);
}

function handleGameOver({ winner } = {}) {
  showRematchAction(winner);
}

function handlePassTurn(nextPlayer) {
  if (
    enterPrivacyHandoff(gameState, nextPlayer) &&
    privacyHandoff.show(nextPlayer)
  ) {
    gameStatus.textContent = "Pass the device to continue";
    conditionSpace.textContent = "Privacy handoff";
  }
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
        onShotResult: handleShotResult,
        onGameOver: handleGameOver,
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
        onShotResult: handleShotResult,
        onGameOver: handleGameOver,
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
  if (clearSelection) {
    touchInteraction.clearPlacement();
    markSelectedShip(null);
  }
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
    const placedShip = active.board.gameBoard[shipRow][shipColumn];
    updateBoardCellState(
      shipRow,
      shipColumn,
      ".playerBoard",
      "ship",
      placedShip?.name,
    );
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
      syncBoardView();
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
    syncBoardView();
    return;
  }

  if (
    gameState.mode === GAME_MODES.PASS_AND_PLAY &&
    gameState.phase === GAME_PHASES.GAME_OVER
  ) {
    requireElement(".playerSpace").hidden = false;
    requireElement(".computerSpace").hidden = false;
    showRematchAction(gameState.winner);
    syncBoardView();
    return;
  }

  if (gameState.mode === GAME_MODES.PASS_AND_PLAY) {
    setupPassAndPlayBattleBoard();
    syncBoardView();
    return;
  }

  gameStatus.textContent = "Game Start";
  conditionSpace.textContent = "Players' Turn";
  syncBoardView();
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
    queueMicrotask(syncBoardView);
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
      syncBoardView();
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
    syncBoardView();
    return true;
  }
  return false;
}

function setupComputerController() {
  const computerAttacker =
    gameState.mode === GAME_MODES.COMPUTER
      ? matchState.players.computer
      : undefined;
  takeComputerTurn = compAttackPlayer(
    player,
    sunkShipCounterPl,
    gameState,
    gameStatus,
    conditionSpace,
    aiDifficultySelect.value,
    handlePassTurn,
    {
      attackingPlayer: computerAttacker,
      onShotResult: handleShotResult,
      onGameOver: handleGameOver,
    },
  );
  createComputerBoard(
    computer,
    sunkShipCounterComp,
    gameState,
    gameStatus,
    conditionSpace,
    takeComputerTurn,
    handlePassTurn,
    {
      touchState: touchInteraction,
      attackingPlayer:
        gameState.mode === GAME_MODES.PASS_AND_PLAY
          ? matchState.players.playerOne
          : matchState.players.player,
      onShotResult: handleShotResult,
      onGameOver: handleGameOver,
    },
  );
}

function startMatch(mode) {
  gameFeedback.cleanup();
  clearPlacementPreview();
  clearPendingShot();
  privacyHandoff.hide();
  container.classList.remove("is-game-over");

  const reset = resetMatchForRematch({
    gameState,
    mode,
    touchInteraction,
  });
  if (!reset) return;

  matchState = reset.matchState;
  activePlacementId = reset.activePlacementId;
  rematchButton.hidden = true;
  shotLogView.render(matchState.shotLog.entries);

  if (gameState.mode === GAME_MODES.PASS_AND_PLAY) {
    player = matchState.players.playerOne.board;
    playerFleet = matchState.players.playerOne.fleet;
    computer = matchState.players.playerTwo.board;
    computerFleet = matchState.players.playerTwo.fleet;
    requireElement(".computerSpace").hidden = true;
    setBoardTitles("Player 1 Board", "Player 2 Board");
    gameStatus.textContent = "Player 1: place all ships";
  } else {
    player = matchState.players.player.board;
    playerFleet = matchState.players.player.fleet;
    computer = matchState.players.computer.board;
    computerFleet = matchState.players.computer.fleet;
    addShipToCompBoard(computer, computerFleet);
    requireElement(".computerSpace").hidden = false;
    setBoardTitles("Player Board", "Computer Board");
    gameStatus.textContent = "Add all 10 ships to Begin the Game";
  }

  conditionSpace.textContent = "No Winner";
  sunkShipCounterComp.textContent = "0";
  sunkShipCounterPl.textContent = "0";
  rotateDirection = "right";
  rotateShipButton.textContent = "Rotate Ship";
  rotateShipButton.setAttribute("aria-label", "Rotate ship horizontally");

  createPlayerBoard(player.gameBoard);
  updateManualShipButtons();
  setupPlacementBoardListeners();
  setupComputerController();
  clearPlacementPreview();
  clearPendingShot();
  syncBoardView();
}

bindFeedbackControls(feedbackPreferences, {
  announce: (message) => {
    gameStatus.textContent = message;
  },
  onSoundEnabled: () => {
    gameFeedback.unlockAudio();
  },
});

rematchButton.addEventListener("click", () => {
  startMatch(gameState.mode);
  document.querySelector('.playerBoard button[tabindex="0"]')?.focus();
});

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
  syncBoardView();
});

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
  startMatch(nextMode);
});

startMatch(selectedMode);

updateManualShipButtons = addplayerShipsManual(
  player,
  playerFleet,
  gameState,
  getPlayerPlacement,
  (name, fleetShip) => {
    touchInteraction.clearPlacement();
    touchInteraction.setPlacement({
      ship: fleetShip,
      direction: rotateDirection,
      valid: false,
    });
    markSelectedShip(name);
    gameStatus.textContent = `Selected ${fleetShip.name}; choose a board cell`;
  },
  (row, column) => {
    commitPlacement(row, column, rotateDirection);
  },
  (row, column) => {
    previewPlacement(row, column);
  },
);
updateManualShipButtons();

addPlayerShipsRandom(
  player,
  playerFleet,
  gameState,
  gameStatus,
  conditionSpace,
  onFleetPlaced,
  getPlayerPlacement,
  () => {
    markSelectedShip(null);
    updateManualShipButtons();
  },
);
