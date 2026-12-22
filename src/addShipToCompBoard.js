import { placeFleetRandomly } from "./placeFleetRandomly.js";

export function addShipToCompBoard(computer, fleet) {
  if (!placeFleetRandomly(computer, fleet)) {
    throw new Error("Unable to create a valid computer fleet.");
  }
}
