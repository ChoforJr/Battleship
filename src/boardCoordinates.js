export const BOARD_ROWS = Object.freeze([
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
]);
export const BOARD_COLUMNS = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
export const DIRECTIONS = Object.freeze(["up", "down", "left", "right"]);

export function normalizeColumn(column) {
  if (Number.isInteger(column)) return column;
  if (typeof column === "string" && /^\d+$/.test(column)) {
    return Number(column);
  }
  return NaN;
}

export function isValidCoordinate(row, column) {
  const normalizedColumn = normalizeColumn(column);
  return BOARD_ROWS.includes(row) && BOARD_COLUMNS.includes(normalizedColumn);
}

export function getShipCoordinates(length, startRow, startColumn, direction) {
  const normalizedColumn = normalizeColumn(startColumn);
  if (
    !Number.isInteger(length) ||
    length < 1 ||
    !isValidCoordinate(startRow, normalizedColumn) ||
    !DIRECTIONS.includes(direction)
  ) {
    return null;
  }

  const startRowIndex = BOARD_ROWS.indexOf(startRow);
  const coordinates = [];

  for (let offset = 0; offset < length; offset += 1) {
    let rowIndex = startRowIndex;
    let column = normalizedColumn;

    if (direction === "up") column -= length - 1 - offset;
    if (direction === "down") column += offset;
    if (direction === "left") rowIndex -= length - 1 - offset;
    if (direction === "right") rowIndex += offset;

    const row = BOARD_ROWS[rowIndex];
    if (!isValidCoordinate(row, column)) return null;
    coordinates.push([row, column]);
  }

  return coordinates;
}

export function getUnvisitedCoordinates(visitedCoordinates) {
  return BOARD_ROWS.flatMap((row) =>
    BOARD_COLUMNS.filter(
      (column) =>
        !visitedCoordinates.some(
          ([visitedRow, visitedColumn]) =>
            visitedRow === row && normalizeColumn(visitedColumn) === column,
        ),
    ).map((column) => [row, column]),
  );
}
