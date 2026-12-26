import { expect } from "@playwright/test";
import { installDeterministicEnvironment } from "../scripts/playwright-support.cjs";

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

export const MANUAL_FLEET_PLACEMENTS = Object.freeze([
  { selector: ".addPatrolBoat", row: "A", column: 0, length: 2 },
  { selector: ".addPatrolBoat", row: "A", column: 1, length: 2 },
  { selector: ".addPatrolBoat", row: "A", column: 2, length: 2 },
  { selector: ".addPatrolBoat", row: "A", column: 3, length: 2 },
  { selector: ".addSubmarine", row: "A", column: 4, length: 3 },
  { selector: ".addDestroyer", row: "A", column: 5, length: 3 },
  { selector: ".addDestroyer", row: "A", column: 6, length: 3 },
  { selector: ".addBattleship", row: "A", column: 7, length: 4 },
  { selector: ".addBattleship", row: "A", column: 8, length: 4 },
  { selector: ".addCarrier", row: "A", column: 9, length: 5 },
]);

export function isTouchProject(testInfo) {
  return Boolean(testInfo.project.use.hasTouch);
}

export async function prepareApp(page, testInfo) {
  await installDeterministicEnvironment(page, {
    touch: isTouchProject(testInfo),
  });
  await page.goto("/");
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "placement",
  );
}

export function playerCell(page, row, column) {
  return page.locator(
    `.playerBoard button[data-row="${row}"][data-column="${column}"]`,
  );
}

export function computerCell(page, row, column) {
  return page.locator(
    `.computerBoard button[data-row="${row}"][data-column="${column}"]`,
  );
}

export async function activate(locator, touch) {
  await expect(locator).toBeVisible();
  if (touch) {
    await locator.tap();
  } else {
    await locator.click();
  }
}

export async function placeShipManually(
  page,
  placement,
  touch,
  { assertShip = true } = {},
) {
  await activate(page.locator(placement.selector), touch);
  const cell = playerCell(page, placement.row, placement.column);
  await activate(cell, touch);
  if (assertShip) {
    await expect(cell).toHaveAttribute("data-state", "ship");
  }
}

export async function placeFleetManually(page, touch, options = {}) {
  const { assertLastCell = true } = options;
  for (let index = 0; index < MANUAL_FLEET_PLACEMENTS.length; index += 1) {
    const placement = MANUAL_FLEET_PLACEMENTS[index];
    const isLast = index === MANUAL_FLEET_PLACEMENTS.length - 1;
    await placeShipManually(page, placement, touch, {
      assertShip: isLast ? assertLastCell : true,
    });
  }
}

export function getManualFleetShipCells() {
  const cells = [];
  for (const placement of MANUAL_FLEET_PLACEMENTS) {
    const startRowIndex = BOARD_ROWS.indexOf(placement.row);
    for (let offset = 0; offset < placement.length; offset += 1) {
      cells.push([BOARD_ROWS[startRowIndex + offset], placement.column]);
    }
  }
  return cells;
}

export function getManualFleetMissCells() {
  const occupied = new Set(
    getManualFleetShipCells().map(([row, column]) => `${row}${column}`),
  );
  const cells = [];
  for (const row of BOARD_ROWS) {
    for (let column = 0; column < 10; column += 1) {
      if (!occupied.has(`${row}${column}`)) {
        cells.push([row, column]);
      }
    }
  }
  return cells;
}

export function cellKey(row, column) {
  return `${row}${column}`;
}

export async function attackCellOnBoard(
  page,
  boardSelector,
  row,
  column,
  touch,
) {
  const cell = page.locator(
    `${boardSelector} button[data-row="${row}"][data-column="${column}"]`,
  );
  await expect(cell).toBeVisible();
  if (touch) {
    await cell.tap();
    await expect(cell).toHaveClass(/pendingShot/);
    await cell.tap();
  } else {
    await cell.click();
  }
}

export async function getShotLogEntries(page) {
  return page.locator(".shotLogList li").allTextContents();
}

export async function scanComputerBoard(page, { touch, stopOnAllResults }) {
  return page.evaluate(
    ({ touchMode, stopOnAllResultsFlag }) => {
      const board = document.querySelector(".computerBoard");
      if (!board) {
        throw new Error("Computer board not found");
      }
      const cells = Array.from(board.querySelectorAll("button"));
      const isGameOver = () =>
        document.querySelector(".rematchButton")?.hidden === false;

      for (const cell of cells) {
        if (isGameOver()) break;
        const state = cell.dataset.state;
        if (state && state !== "not targeted") continue;
        cell.click();
        if (touchMode && cell.classList.contains("pendingShot")) {
          cell.click();
        }
        if (
          stopOnAllResultsFlag &&
          board.querySelector('[data-state="hit"]') &&
          board.querySelector('[data-state="miss"]') &&
          board.querySelector('[data-state="sunk"]') &&
          board.querySelector('[data-feedback="hit"]')
        ) {
          break;
        }
      }

      return {
        gameOver: isGameOver(),
        entries: Array.from(document.querySelectorAll(".shotLogList li")).map(
          (item) => item.textContent,
        ),
        hasHit: Boolean(board.querySelector('[data-state="hit"]')),
        hasMiss: Boolean(board.querySelector('[data-state="miss"]')),
        hasSunk: Boolean(board.querySelector('[data-state="sunk"]')),
      };
    },
    {
      touchMode: Boolean(touch),
      stopOnAllResultsFlag: Boolean(stopOnAllResults),
    },
  );
}

export async function placeFleetManuallyFast(page, placements) {
  return page.evaluate((placementList) => {
    for (const placement of placementList) {
      const shipButton = document.querySelector(placement.selector);
      if (!shipButton) {
        throw new Error(`Ship button not found: ${placement.selector}`);
      }
      shipButton.click();
      const cell = document.querySelector(
        `.playerBoard button[data-row="${placement.row}"][data-column="${placement.column}"]`,
      );
      if (!cell) {
        throw new Error(
          `Placement cell not found: ${placement.row} ${placement.column}`,
        );
      }
      cell.click();
    }
  }, placements);
}

export async function completeDeterministicPassAndPlayMatch(
  page,
  { shipCells, missCells, touch },
) {
  return page.evaluate(
    ({ playerOneTargets, playerTwoTargets, touchMode }) => {
      const curtain = document.querySelector(".privacyCurtain");
      const curtainAction = document.querySelector(".privacyCurtainAction");
      const rematchButton = document.querySelector(".rematchButton");
      const container = document.querySelector(".container");
      if (!curtain || !curtainAction || !rematchButton || !container) {
        throw new Error("Required match elements are missing");
      }

      const findCell = (boardSelector, [row, column]) =>
        document.querySelector(
          `${boardSelector} button[data-row="${row}"][data-column="${column}"]`,
        );
      const activateCell = (cell) => {
        cell.click();
        if (touchMode && cell.classList.contains("pendingShot")) {
          cell.click();
        }
      };
      const revealCurtain = () => {
        if (curtain.hidden !== false) {
          throw new Error("Expected privacy curtain before handoff reveal");
        }
        curtainAction.click();
      };

      for (let turn = 0; turn < playerOneTargets.length; turn += 1) {
        const target = findCell(".computerBoard", playerOneTargets[turn]);
        if (!target) {
          throw new Error("Player 1 target cell was not found");
        }
        activateCell(target);
        if (curtain.hidden !== false) {
          throw new Error("Expected privacy curtain after Player 1 shot");
        }

        if (turn === playerOneTargets.length - 1) {
          revealCurtain();
          break;
        }

        revealCurtain();
        const missTarget = findCell(".playerBoard", playerTwoTargets[turn]);
        if (!missTarget) {
          throw new Error("Player 2 target cell was not found");
        }
        activateCell(missTarget);
        if (curtain.hidden !== false) {
          throw new Error("Expected privacy curtain after Player 2 shot");
        }
        revealCurtain();
      }

      return {
        phase: container.dataset.phase,
        curtainHidden: curtain.hidden,
        rematchHidden: rematchButton.hidden,
        condition: document.querySelector(".conditionSpace")?.textContent,
        status: document.querySelector(".gameState")?.textContent,
        sunkByPlayerOne: document.querySelector(".sunkShipCounterComp")
          ?.textContent,
      };
    },
    {
      playerOneTargets: shipCells,
      playerTwoTargets: missCells,
      touchMode: Boolean(touch),
    },
  );
}

export async function getLayoutMetrics(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const visibleControls = Array.from(
      document.querySelectorAll("button, select, summary, a[href]"),
    ).filter((element) => {
      const style = window.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") {
        return false;
      }
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    const tooSmall = visibleControls
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          label:
            element.getAttribute("aria-label") ||
            element.textContent.trim().slice(0, 40),
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10,
        };
      })
      .filter((entry) => entry.width < 43.5 || entry.height < 43.5);

    const hasInternalHorizontalScroll = (element) => {
      for (
        let ancestor = element.parentElement;
        ancestor && ancestor !== document.body;
        ancestor = ancestor.parentElement
      ) {
        const overflowX = window.getComputedStyle(ancestor).overflowX;
        if (overflowX === "auto" || overflowX === "scroll") return true;
      }
      return false;
    };
    const outsideViewport = Array.from(document.body.querySelectorAll("*"))
      .filter((element) => {
        if (hasInternalHorizontalScroll(element)) return false;
        const style = window.getComputedStyle(element);
        if (style.display === "none" || style.visibility === "hidden") {
          return false;
        }
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        return rect.left < -1 || rect.right > window.innerWidth + 1;
      })
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          className: String(element.className || "").slice(0, 60),
          left: Math.round(rect.left * 10) / 10,
          right: Math.round(rect.right * 10) / 10,
          width: Math.round(rect.width * 10) / 10,
        };
      });

    return {
      scrollWidth: doc.scrollWidth,
      innerWidth: window.innerWidth,
      overflow:
        doc.scrollWidth > window.innerWidth + 1
          ? doc.scrollWidth - window.innerWidth
          : 0,
      outsideViewport,
      tooSmall,
    };
  });
}

export async function expectLayoutClean(page, label) {
  const metrics = await getLayoutMetrics(page);
  expect(
    metrics.overflow,
    `${label}: horizontal overflow (${metrics.scrollWidth} > ${metrics.innerWidth})`,
  ).toBe(0);
  expect(
    metrics.outsideViewport,
    `${label}: elements outside viewport`,
  ).toEqual([]);
  expect(metrics.tooSmall, `${label}: interactive targets below 44px`).toEqual(
    [],
  );
}
