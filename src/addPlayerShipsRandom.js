import { GAME_PHASES, beginBattle } from "./gameState.js";
import { isFleetPlaced } from "./fleet.js";
import { requireElement } from "./dom.js";
import { placeFleetRandomly } from "./placeFleetRandomly.js";

export function addPlayerShipsRandom(
  player,
  fleet,
  gameState,
  gameStatus,
  conditionSpace,
  onFleetPlaced,
) {
  const randomButton = requireElement(".random");
  randomButton.addEventListener("click", () => {
    if (gameState.phase !== GAME_PHASES.PLACEMENT) {
      return alert("Reload Page If You Want To Reset Your Ships");
    }

    const firstNewCoordinateIndex = player.addedCoords.length;
    if (!placeFleetRandomly(player, fleet)) {
      return alert(
        "Unable to place the remaining ships automatically. Continue manual placement.",
      );
    }

    const newCoordinates = player.addedCoords.slice(firstNewCoordinateIndex);
    for (const [row, column] of newCoordinates) {
      requireElement(`.${row}${column}player`).style.backgroundColor = "black";
    }
    if (isFleetPlaced(player, fleet)) {
      if (typeof onFleetPlaced === "function" && onFleetPlaced()) {
        return;
      }
      if (beginBattle(gameState)) {
        gameStatus.textContent = "Game Start";
        conditionSpace.textContent = "Players' Turn";
      }
    }
  });
}
