import { GAME_PHASES, beginBattle } from "./gameState.js";
import { isFleetPlaced } from "./fleet.js";
import { requireElement } from "./dom.js";
import { updateBoardCellState } from "./createBoards.js";
import { placeFleetRandomly } from "./placeFleetRandomly.js";

export function addPlayerShipsRandom(
  player,
  fleet,
  gameState,
  gameStatus,
  conditionSpace,
  onFleetPlaced,
  getActivePlacement,
  onFleetChanged,
) {
  const randomButton = requireElement(".random");
  randomButton.addEventListener("click", () => {
    if (gameState.phase !== GAME_PHASES.PLACEMENT) {
      return alert("Reload Page If You Want To Reset Your Ships");
    }
    const activePlayer =
      typeof getActivePlacement === "function"
        ? getActivePlacement()
        : { board: player, fleet };
    const activeBoard = activePlayer.board;
    const activeFleet = activePlayer.fleet;

    const firstNewCoordinateIndex = activeBoard.addedCoords.length;
    if (!placeFleetRandomly(activeBoard, activeFleet)) {
      return alert(
        "Unable to place the remaining ships automatically. Continue manual placement.",
      );
    }

    const newCoordinates = activeBoard.addedCoords.slice(
      firstNewCoordinateIndex,
    );
    for (const [row, column] of newCoordinates) {
      requireElement(`.${row}${column}player`).style.backgroundColor = "black";
      updateBoardCellState(row, column, ".playerBoard", "ship");
    }
    if (typeof onFleetChanged === "function") onFleetChanged();
    if (isFleetPlaced(activeBoard, activeFleet)) {
      if (
        typeof onFleetPlaced === "function" &&
        onFleetPlaced(activeBoard, activeFleet)
      ) {
        return;
      }
      if (beginBattle(gameState)) {
        gameStatus.textContent = "Game Start";
        conditionSpace.textContent = "Players' Turn";
      }
    }
  });
}
