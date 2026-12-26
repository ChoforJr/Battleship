import { createFleet } from "./fleet.js";
import { gameBoardFn } from "./gameBoard.js";
import { GAME_MODES } from "./gameState.js";
import { createShotLog } from "./shotLog.js";

export function createPlayerState(id, name) {
  if (typeof id !== "string" || id.length === 0) {
    throw new TypeError("A player id is required.");
  }

  const board = gameBoardFn();
  const fleet = createFleet();
  const shotHistory = [];
  function isDuplicateShot(row, column) {
    return shotHistory.some(
      (shot) => shot.row === row && shot.column === column,
    );
  }

  return {
    id,
    name: name || id,
    board,
    fleet,
    shotHistory,
    get remainingShipCount() {
      return fleet.filter((ship) => !ship.isSunk()).length;
    },
    isDuplicateShot,
    recordShot(row, column, result, metadata) {
      if (
        typeof row !== "string" ||
        typeof column !== "number" ||
        (result !== "hit" && result !== "miss") ||
        isDuplicateShot(row, column)
      ) {
        return false;
      }
      const shot = { row, column, result };
      if (metadata?.sunk === true) {
        shot.sunk = true;
        if (Array.isArray(metadata.sunkCoordinates)) {
          shot.sunkCoordinates = metadata.sunkCoordinates.map(
            ([sunkRow, sunkColumn]) => [sunkRow, sunkColumn],
          );
        }
      }
      shotHistory.push(shot);
      return shotHistory.at(-1);
    },
  };
}

export function createMatchState(mode = GAME_MODES.COMPUTER) {
  if (mode === GAME_MODES.PASS_AND_PLAY) {
    return {
      mode,
      players: {
        playerOne: createPlayerState("player-one", "Player 1"),
        playerTwo: createPlayerState("player-two", "Player 2"),
      },
      shotLog: createShotLog(),
    };
  }

  return {
    mode: GAME_MODES.COMPUTER,
    players: {
      player: createPlayerState("player", "Player"),
      computer: createPlayerState("computer", "Computer"),
    },
    shotLog: createShotLog(),
  };
}
