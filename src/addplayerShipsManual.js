import { GAME_PHASES, beginBattle } from "./gameState.js";
import { isFleetPlaced } from "./fleet.js";
import { requireElement } from "./dom.js";

const manualControls = [
  {
    name: "Patrol Boat",
    button: ".addPatrolBoat",
    row: "#coord1Pat",
    column: "#coord2Pat",
    direction: "#dirPat",
  },
  {
    name: "Submarine",
    button: ".addSubmarine",
    row: "#coord1Sub",
    column: "#coord2Sub",
    direction: "#dirSub",
  },
  {
    name: "Destroyer",
    button: ".addDestroyer",
    row: "#coord1Des",
    column: "#coord2Des",
    direction: "#dirDes",
  },
  {
    name: "Battleship",
    button: ".addBattleship",
    row: "#coord1Bat",
    column: "#coord2Bat",
    direction: "#dirBat",
  },
  {
    name: "Carrier",
    button: ".addCarrier",
    row: "#coord1Car",
    column: "#coord2Car",
    direction: "#dirCar",
  },
];

export function addplayerShipsManual(
  player,
  fleet,
  gameState,
  gameStatus,
  conditionSpace,
  onFleetPlaced,
  getActivePlacement,
) {
  for (const control of manualControls) {
    const button = requireElement(control.button);
    const row = requireElement(control.row);
    const column = requireElement(control.column);
    const direction = requireElement(control.direction);

    button.addEventListener("click", () => {
      if (gameState.phase !== GAME_PHASES.PLACEMENT) {
        return alert("Reload Page If You Want To Reset Your Ships");
      }
      const activePlayer =
        typeof getActivePlacement === "function"
          ? getActivePlacement()
          : { board: player, fleet };
      const activeBoard = activePlayer.board;
      const activeFleet = activePlayer.fleet;

      const fleetShip = activeFleet.find(
        (candidate) =>
          candidate.notAdded && candidate.name.startsWith(`${control.name} `),
      );
      if (!fleetShip) return alert(`Maximum ${control.name} Added`);

      const result = activeBoard.addShip(
        fleetShip,
        row.value,
        column.value,
        direction.value,
      );
      if (result !== "Added") {
        if (result === "Already Added") return alert("Already Added");
        return alert(result);
      }

      for (const [shipRow, shipColumn] of activeBoard.recentlyAddedCoords) {
        requireElement(`.${shipRow}${shipColumn}player`).style.backgroundColor =
          "black";
      }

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
}
