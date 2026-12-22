import { ship } from "./ship.js";

export const FLEET = Object.freeze([
  Object.freeze({ name: "Patrol Boat", length: 2, quantity: 4 }),
  Object.freeze({ name: "Carrier", length: 5, quantity: 1 }),
  Object.freeze({ name: "Battleship", length: 4, quantity: 2 }),
  Object.freeze({ name: "Destroyer", length: 3, quantity: 2 }),
  Object.freeze({ name: "Submarine", length: 3, quantity: 1 }),
]);

export function createFleet() {
  return FLEET.flatMap(({ name, length, quantity }) =>
    Array.from({ length: quantity }, (_, index) =>
      ship(length, `${name} ${index + 1}`),
    ),
  );
}

export function isFleetPlaced(board, fleet) {
  return (
    fleet.length > 0 &&
    fleet.every((fleetShip) => !fleetShip.notAdded) &&
    board.addedCoords.length ===
      fleet.reduce((total, fleetShip) => total + fleetShip.length, 0)
  );
}
