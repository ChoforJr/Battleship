import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  DIRECTIONS,
  getShipCoordinates,
} from "./boardCoordinates.js";

export const MAX_RANDOM_ATTEMPTS_PER_SHIP = 100;

function coordinateKey([row, column]) {
  return `${row}${column}`;
}

function chooseRandomPlacements(ships, existingCoordinates, random) {
  const occupied = new Set(existingCoordinates.map(coordinateKey));
  const placements = [];

  for (const fleetShip of ships) {
    let placement = null;
    for (
      let attempt = 0;
      attempt < MAX_RANDOM_ATTEMPTS_PER_SHIP;
      attempt += 1
    ) {
      const row = BOARD_ROWS[Math.floor(random() * BOARD_ROWS.length)];
      const column = BOARD_COLUMNS[Math.floor(random() * BOARD_COLUMNS.length)];
      const direction = DIRECTIONS[Math.floor(random() * DIRECTIONS.length)];
      const coordinates = getShipCoordinates(
        fleetShip.length,
        row,
        column,
        direction,
      );

      if (
        coordinates &&
        coordinates.every(
          (coordinate) => !occupied.has(coordinateKey(coordinate)),
        )
      ) {
        placement = { fleetShip, row, column, direction, coordinates };
        coordinates.forEach((coordinate) =>
          occupied.add(coordinateKey(coordinate)),
        );
        break;
      }
    }

    if (!placement) return null;
    placements.push(placement);
  }

  return placements;
}

function createFallbackPlacements(ships, existingCoordinates) {
  if (ships.length > BOARD_COLUMNS.length) return null;

  const occupied = new Set(existingCoordinates.map(coordinateKey));
  const usedColumns = new Set();
  const placements = [];
  for (const fleetShip of ships) {
    let placement = null;
    for (const column of BOARD_COLUMNS) {
      if (usedColumns.has(column)) continue;
      for (const row of BOARD_ROWS) {
        const coordinates = getShipCoordinates(
          fleetShip.length,
          row,
          column,
          "right",
        );
        if (
          coordinates &&
          coordinates.every(
            (coordinate) => !occupied.has(coordinateKey(coordinate)),
          )
        ) {
          placement = {
            fleetShip,
            row,
            column,
            direction: "right",
            coordinates,
          };
          coordinates.forEach((coordinate) =>
            occupied.add(coordinateKey(coordinate)),
          );
          usedColumns.add(column);
          break;
        }
      }
      if (placement) break;
    }
    if (!placement) return null;
    placements.push(placement);
  }
  return placements;
}

export function placeFleetRandomly(board, fleet, random = Math.random) {
  const shipsToPlace = fleet.filter((fleetShip) => fleetShip.notAdded);
  if (shipsToPlace.length === 0) return true;

  const placements =
    chooseRandomPlacements(shipsToPlace, board.addedCoords, random) ||
    createFallbackPlacements(shipsToPlace, board.addedCoords);
  if (!placements) return false;

  for (const placement of placements) {
    const result = board.addShip(
      placement.fleetShip,
      placement.row,
      placement.column,
      placement.direction,
    );
    if (result !== "Added") {
      throw new Error(`Generated fleet placement failed: ${result}`);
    }
  }

  return true;
}
