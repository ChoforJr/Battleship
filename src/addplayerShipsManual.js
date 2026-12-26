import { GAME_PHASES } from "./gameState.js";
import { requireElement } from "./dom.js";

const manualControls = [
  { name: "Patrol Boat", button: ".addPatrolBoat" },
  { name: "Submarine", button: ".addSubmarine" },
  { name: "Destroyer", button: ".addDestroyer" },
  { name: "Battleship", button: ".addBattleship" },
  { name: "Carrier", button: ".addCarrier" },
];

export function addplayerShipsManual(
  player,
  fleet,
  gameState,
  getActivePlacement,
  onShipSelected,
  onShipPointerDrop,
  onShipPointerPreview,
) {
  const buttons = [];
  for (const control of manualControls) {
    const button = requireElement(control.button);
    button.setAttribute("aria-label", `Select ${control.name} to place`);
    buttons.push({ button, name: control.name });

    const getAvailableShip = () => {
      const activePlayer =
        typeof getActivePlacement === "function"
          ? getActivePlacement()
          : { board: player, fleet };
      const activeFleet = activePlayer.fleet;
      return activeFleet.find(
        (candidate) =>
          candidate.notAdded && candidate.name.startsWith(`${control.name} `),
      );
    };

    button.draggable = true;
    button.addEventListener("dragstart", (event) => {
      if (gameState.phase !== GAME_PHASES.PLACEMENT) {
        event.preventDefault();
        return;
      }
      const fleetShip = getAvailableShip();
      if (!fleetShip) {
        event.preventDefault();
        return;
      }
      event.dataTransfer?.setData("text/plain", fleetShip.name);
      if (typeof onShipSelected === "function") {
        onShipSelected(control.name, fleetShip);
      }
    });

    button.addEventListener("pointerdown", (event) => {
      if (
        event.pointerType === "mouse" ||
        event.button !== 0 ||
        gameState.phase !== GAME_PHASES.PLACEMENT
      ) {
        return;
      }
      const fleetShip = getAvailableShip();
      if (!fleetShip) return;
      if (typeof onShipSelected === "function") {
        onShipSelected(control.name, fleetShip);
      }

      const pointerId = event.pointerId;
      const startX = event.clientX;
      const startY = event.clientY;
      let moved = false;

      const getBoardCell = (pointerEvent) => {
        const target =
          typeof document.elementFromPoint === "function"
            ? document.elementFromPoint(
                pointerEvent.clientX,
                pointerEvent.clientY,
              )
            : null;
        return target?.closest?.(".playerBoard button") || null;
      };

      const handlePointerMove = (pointerEvent) => {
        if (pointerEvent.pointerId !== pointerId) return;
        if (
          Math.hypot(
            pointerEvent.clientX - startX,
            pointerEvent.clientY - startY,
          ) > 5
        ) {
          moved = true;
        }
        if (!moved) return;
        pointerEvent.preventDefault();
        const cell = getBoardCell(pointerEvent);
        if (cell && typeof onShipPointerPreview === "function") {
          onShipPointerPreview(cell.dataset.row, Number(cell.dataset.column));
        }
      };

      const handlePointerUp = (pointerEvent) => {
        if (pointerEvent.pointerId !== pointerId) return;
        document.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerup", handlePointerUp);
        document.removeEventListener("pointercancel", handlePointerCancel);
        const cell = moved ? getBoardCell(pointerEvent) : null;
        if (cell && typeof onShipPointerDrop === "function") {
          onShipPointerDrop(cell.dataset.row, Number(cell.dataset.column));
        }
      };

      const handlePointerCancel = (pointerEvent) => {
        if (pointerEvent.pointerId !== pointerId) return;
        document.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerup", handlePointerUp);
        document.removeEventListener("pointercancel", handlePointerCancel);
      };

      document.addEventListener("pointermove", handlePointerMove, {
        passive: false,
      });
      document.addEventListener("pointerup", handlePointerUp);
      document.addEventListener("pointercancel", handlePointerCancel);
    });

    button.addEventListener("click", () => {
      if (gameState.phase !== GAME_PHASES.PLACEMENT) {
        return alert("Reload Page If You Want To Reset Your Ships");
      }
      const fleetShip = getAvailableShip();
      if (!fleetShip) return alert(`Maximum ${control.name} Added`);
      if (typeof onShipSelected === "function") {
        onShipSelected(control.name, fleetShip);
      }
    });
  }

  const updateButtonAvailability = () => {
    const activePlayer =
      typeof getActivePlacement === "function"
        ? getActivePlacement()
        : { board: player, fleet };
    for (const { button, name } of buttons) {
      const hasShipRemaining = activePlayer.fleet.some(
        (candidate) =>
          candidate.notAdded && candidate.name.startsWith(`${name} `),
      );
      button.disabled = !hasShipRemaining;
      button.title = hasShipRemaining
        ? `Drag to place a ${name}`
        : `All ${name} ships have been placed`;
    }
  };

  updateButtonAvailability();
  return updateButtonAvailability;
}
