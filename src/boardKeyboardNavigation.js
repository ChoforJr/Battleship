import { BOARD_COLUMNS, BOARD_ROWS } from "./boardCoordinates.js";

const arrowDeltas = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};
const initializedBoards = new WeakSet();

export function setupBoardKeyboardNavigation(board) {
  const getCells = () => Array.from(board.querySelectorAll("button"));
  const cells = getCells();
  if (cells.length === 0) return;

  cells.forEach((cell, index) => {
    cell.tabIndex = index === 0 ? 0 : -1;
  });
  if (initializedBoards.has(board)) return;
  initializedBoards.add(board);

  const setActiveCell = (activeCell, moveFocus = false) => {
    for (const cell of getCells()) {
      cell.tabIndex = cell === activeCell ? 0 : -1;
    }
    if (moveFocus) activeCell.focus();
  };

  board.addEventListener("focusin", (event) => {
    if (getCells().includes(event.target)) setActiveCell(event.target);
  });

  board.addEventListener("keydown", (event) => {
    const delta = arrowDeltas[event.key];
    const currentCell = event.target;
    if (!delta || !getCells().includes(currentCell)) return;

    const rowIndex = BOARD_ROWS.indexOf(currentCell.dataset.row);
    const columnIndex = Number(currentCell.dataset.column);
    const nextRow = rowIndex + delta[0];
    const nextColumn = columnIndex + delta[1];
    if (
      rowIndex < 0 ||
      !BOARD_COLUMNS.includes(columnIndex) ||
      !BOARD_ROWS[nextRow] ||
      !BOARD_COLUMNS.includes(nextColumn)
    ) {
      return;
    }

    const nextCell = getCells().find(
      (cell) =>
        cell.dataset.row === BOARD_ROWS[nextRow] &&
        Number(cell.dataset.column) === nextColumn,
    );
    if (!nextCell) return;
    event.preventDefault();
    setActiveCell(nextCell, true);
  });
}
