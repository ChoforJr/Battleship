import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  getShipCoordinates,
  isValidCoordinate,
  normalizeColumn,
} from "./boardCoordinates.js";

export const gameBoardFn = () => {
  const gameBoard = Object.fromEntries(
    BOARD_ROWS.map((row) => [row, [...BOARD_COLUMNS]]),
  );
  const addedCoords = [];
  const recentlyAddedCoords = [];
  const patrolBoatStorage = [];
  const submarineStorage = [];
  const destroyerStorage = [];
  const battleshipStorage = [];
  const carrierStorage = [];
  const visitedCoord = [];
  const visitedCondition = [];
  const anotherShipSunk = [];
  let lastAttack = null;
  const shipCoordinates = new WeakMap();

  function hasCoordinate(coordinates, row, column) {
    return coordinates.some(
      ([existingRow, existingColumn]) =>
        existingRow === row && existingColumn === column,
    );
  }

  function addShip(theShip, coord1, coord2, direction) {
    recentlyAddedCoords.length = 0;
    const column = normalizeColumn(coord2);
    if (!isValidCoordinate(coord1, column)) return "Invalid Coordinates";
    if (
      !theShip ||
      !Number.isInteger(theShip.length) ||
      typeof theShip.addedFn !== "function" ||
      theShip.notAdded !== true
    ) {
      return "Invalid Ship";
    }

    const coordinates = getShipCoordinates(
      theShip.length,
      coord1,
      column,
      direction,
    );
    if (!coordinates) return "Invalid Direction";
    if (
      coordinates.some((coordinate) =>
        hasCoordinate(addedCoords, coordinate[0], coordinate[1]),
      )
    ) {
      return "Already Added";
    }

    recentlyAddedCoords.push(...coordinates);
    coordinates.forEach(([row, cellColumn]) => {
      addedCoords.push([row, cellColumn]);
      gameBoard[row][cellColumn] = theShip;

      if (theShip.name?.startsWith("Patrol Boat ")) {
        patrolBoatStorage.push([row, cellColumn]);
      } else if (theShip.name?.startsWith("Submarine ")) {
        submarineStorage.push([row, cellColumn]);
      } else if (theShip.name?.startsWith("Destroyer ")) {
        destroyerStorage.push([row, cellColumn]);
      } else if (theShip.name?.startsWith("Battleship ")) {
        battleshipStorage.push([row, cellColumn]);
      } else if (theShip.name?.startsWith("Carrier ")) {
        carrierStorage.push([row, cellColumn]);
      }
    });
    shipCoordinates.set(
      theShip,
      coordinates.map(([row, column]) => [row, column]),
    );
    theShip.addedFn();
    return "Added";
  }

  function receiveAttack(coord1, coord2) {
    const column = normalizeColumn(coord2);
    if (!isValidCoordinate(coord1, column)) {
      lastAttack = null;
      return "Invalid Coordinates";
    }
    if (hasCoordinate(visitedCoord, coord1, column)) {
      lastAttack = null;
      return "Already visited";
    }
    visitedCoord.push([coord1, column]);

    const target = gameBoard[coord1][column];
    if (typeof target === "number") {
      visitedCondition.unshift("miss");
      lastAttack = { row: coord1, column, result: "miss", sunk: false };
      return "miss";
    }

    visitedCondition.unshift("hit");
    target.hit();
    const sunk = target.isSunk();
    if (sunk) anotherShipSunk.push("Sunk");
    lastAttack = {
      row: coord1,
      column,
      result: "hit",
      sunk,
      sunkCoordinates: sunk ? shipCoordinates.get(target) : undefined,
    };
    return "hit";
  }

  function clearBoard(fleet = []) {
    for (const row of BOARD_ROWS) {
      for (const column of BOARD_COLUMNS) {
        gameBoard[row][column] = column;
      }
    }
    addedCoords.length = 0;
    recentlyAddedCoords.length = 0;
    patrolBoatStorage.length = 0;
    submarineStorage.length = 0;
    destroyerStorage.length = 0;
    battleshipStorage.length = 0;
    carrierStorage.length = 0;
    visitedCoord.length = 0;
    visitedCondition.length = 0;
    anotherShipSunk.length = 0;
    lastAttack = null;
    for (const fleetShip of fleet) {
      if (typeof fleetShip.resetPlacement === "function") {
        fleetShip.resetPlacement();
      }
    }
  }

  return {
    gameBoard,
    receiveAttack,
    addShip,
    anotherShipSunk,
    visitedCoord,
    visitedCondition,
    addedCoords,
    recentlyAddedCoords,
    patrolBoatStorage,
    submarineStorage,
    destroyerStorage,
    battleshipStorage,
    carrierStorage,
    clearBoard,
    lastAttack: () => lastAttack,
  };
};
