import { describe, expect, jest, test } from "@jest/globals";
import { BOARD_COLUMNS, BOARD_ROWS } from "./boardCoordinates.js";
import { setupBoardKeyboardNavigation } from "./boardKeyboardNavigation.js";

function createBoard() {
  const listeners = {};
  const cells = BOARD_ROWS.flatMap((row) =>
    BOARD_COLUMNS.map((column) => {
      const cell = {
        dataset: { row, column: `${column}` },
        focus: jest.fn(),
      };
      return cell;
    }),
  );
  const board = {
    addEventListener(name, listener) {
      listeners[name] = listener;
    },
    querySelectorAll: () => cells,
    dispatch(name, event) {
      listeners[name](event);
    },
  };
  return { board, cells };
}

function keyEvent(key, target) {
  return { key, target, preventDefault: jest.fn() };
}

describe("board keyboard navigation", () => {
  test("keeps exactly one cell tabbable and moves without wrapping", () => {
    const { board, cells } = createBoard();
    setupBoardKeyboardNavigation(board);

    expect(cells.filter((cell) => cell.tabIndex === 0)).toEqual([cells[0]]);

    const down = keyEvent("ArrowDown", cells[0]);
    board.dispatch("keydown", down);
    expect(cells[10].focus).toHaveBeenCalledTimes(1);
    expect(cells[10].tabIndex).toBe(0);
    expect(cells.filter((cell) => cell.tabIndex === 0)).toHaveLength(1);
    expect(down.preventDefault).toHaveBeenCalledTimes(1);

    const rightEdge = keyEvent("ArrowRight", cells[9]);
    board.dispatch("keydown", rightEdge);
    expect(rightEdge.preventDefault).not.toHaveBeenCalled();
    expect(cells[9].focus).not.toHaveBeenCalled();

    const bottomEdge = keyEvent("ArrowDown", cells[99]);
    board.dispatch("keydown", bottomEdge);
    expect(bottomEdge.preventDefault).not.toHaveBeenCalled();
  });

  test("stops at all four corners and both edges through the middle", () => {
    const { board, cells } = createBoard();
    setupBoardKeyboardNavigation(board);
    const boundaries = [
      [0, "ArrowUp"],
      [0, "ArrowLeft"],
      [9, "ArrowUp"],
      [9, "ArrowRight"],
      [40, "ArrowLeft"],
      [49, "ArrowRight"],
      [4, "ArrowUp"],
      [94, "ArrowDown"],
      [90, "ArrowDown"],
      [90, "ArrowLeft"],
      [99, "ArrowDown"],
      [99, "ArrowRight"],
    ];

    for (const [index, key] of boundaries) {
      const event = keyEvent(key, cells[index]);
      board.dispatch("keydown", event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    }
  });

  test("supports middle-board movement and preserves unrelated keys", () => {
    const { board, cells } = createBoard();
    setupBoardKeyboardNavigation(board);

    const left = keyEvent("ArrowLeft", cells[55]);
    board.dispatch("keydown", left);
    expect(cells[54].focus).toHaveBeenCalledTimes(1);

    const up = keyEvent("ArrowUp", cells[44]);
    board.dispatch("keydown", up);
    expect(cells[34].focus).toHaveBeenCalledTimes(1);

    const unrelated = keyEvent("Enter", cells[44]);
    board.dispatch("keydown", unrelated);
    expect(unrelated.preventDefault).not.toHaveBeenCalled();
    expect(cells[44].tabIndex).toBe(-1);
  });

  test("leaves Enter and Space to native button activation", () => {
    const { board, cells } = createBoard();
    setupBoardKeyboardNavigation(board);

    for (const key of ["Enter", " "]) {
      const event = keyEvent(key, cells[0]);
      board.dispatch("keydown", event);
      expect(event.preventDefault).not.toHaveBeenCalled();
    }
  });

  test("reinitializes roving tabindex when a board is replaced", () => {
    const { board, cells } = createBoard();
    cells.forEach((cell) => {
      cell.tabIndex = 0;
    });

    setupBoardKeyboardNavigation(board);
    expect(cells[0].tabIndex).toBe(0);
    expect(cells.slice(1).every((cell) => cell.tabIndex === -1)).toBe(true);
  });
});
