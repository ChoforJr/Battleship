import { test, expect } from "@playwright/test";
import {
  activate,
  expectLayoutClean,
  getShotLogEntries,
  isTouchProject,
  placeFleetManually,
  playerCell,
  prepareApp,
  scanComputerBoard,
} from "./helpers.js";

test.beforeEach(async ({ page }, testInfo) => {
  await prepareApp(page, testInfo);
});

test("starts in computer mode and supports rotate, clear, and manual placement", async ({
  page,
}, testInfo) => {
  const touch = isTouchProject(testInfo);
  await expect(page.locator("#gameModeSelect")).toHaveValue("computer");
  await expect(page.locator("#aiDifficultySelect")).toHaveValue("tactical");
  await expect(page.locator(".computerBoardTitle")).toHaveText(
    "Computer Board",
  );

  const rotateButton = page.locator(".rotateShip");
  await expect(rotateButton).toHaveAttribute(
    "aria-label",
    "Rotate ship horizontally",
  );
  await activate(rotateButton, touch);
  await expect(rotateButton).toHaveAttribute(
    "aria-label",
    "Rotate ship vertically",
  );
  await expect(rotateButton).toHaveText("Rotate: Vertical");

  await activate(page.locator(".addDestroyer"), touch);
  await activate(playerCell(page, "A", 0), touch);
  await expect(playerCell(page, "A", 0)).toHaveAttribute("data-state", "ship");
  await expect(playerCell(page, "A", 1)).toHaveAttribute("data-state", "ship");
  await expect(playerCell(page, "A", 2)).toHaveAttribute("data-state", "ship");

  await activate(page.locator(".clearBoard"), touch);
  await expect(playerCell(page, "A", 0)).toHaveAttribute("data-state", "empty");
  await expect(page.locator(".gameState")).toHaveText(
    "Add all 10 ships to Begin the Game",
  );

  await activate(rotateButton, touch);
  await expect(rotateButton).toHaveAttribute(
    "aria-label",
    "Rotate ship horizontally",
  );
  await placeFleetManually(page, touch);

  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );
  await expect(page.locator(".gameState")).toContainText("Game Start");
  await expect(page.locator(".conditionSpace")).toHaveText("Players' Turn");
  await expect(
    page.locator(".playerBoard button[data-state='ship']"),
  ).toHaveCount(30);
  await expect(page.locator(".computerBoard button")).toHaveCount(100);
  await expect(page.locator(".computerBoard")).toHaveClass(/attackBoard/);
});

test("random placement supports attack feedback and shot history", async ({
  page,
}, testInfo) => {
  const touch = isTouchProject(testInfo);
  await activate(page.locator(".random"), touch);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );
  await expect(
    page.locator(".playerBoard button[data-state='ship']"),
  ).toHaveCount(30);

  const summary = await scanComputerBoard(page, {
    touch,
    stopOnAllResults: true,
  });

  expect(summary.hasHit).toBe(true);
  expect(summary.hasMiss).toBe(true);
  expect(summary.hasSunk).toBe(true);
  expect(summary.gameOver).toBe(false);
  expect(summary.entries.length).toBeGreaterThan(0);
  expect(summary.entries.some((entry) => entry.startsWith("Player:"))).toBe(
    true,
  );
  expect(summary.entries.some((entry) => entry.startsWith("Computer:"))).toBe(
    true,
  );
  summary.entries.forEach((entry) => {
    expect(entry).toMatch(/^(Player|Computer): (Hit|Miss|Sunk) at [A-J] \d$/);
  });

  await expect(
    page.locator(".computerBoard [data-state='hit']"),
  ).not.toHaveCount(0);
  await expect(
    page.locator(".computerBoard [data-state='miss']"),
  ).not.toHaveCount(0);
  await expect(
    page.locator(".computerBoard [data-state='sunk']"),
  ).not.toHaveCount(0);
  await expect(
    page.locator(".computerBoard [data-state='hit'][data-feedback='hit']"),
  ).not.toHaveCount(0);
  await expect(
    page.locator(".computerBoard [data-state='miss'][data-feedback='miss']"),
  ).not.toHaveCount(0);
  await expect(
    page.locator(".computerBoard [data-state='sunk'][data-feedback='sunk']"),
  ).not.toHaveCount(0);

  const visibleEntries = await getShotLogEntries(page);
  expect(visibleEntries.length).toBeGreaterThan(0);
  expect(visibleEntries.length).toBeLessThanOrEqual(8);
  await expect(page.locator(".shotLogEmpty")).toBeHidden();
  if (touch) {
    await expectLayoutClean(page, "battle feedback");
  }
});

test("reaches game over and rematch clears the match state", async ({
  page,
}, testInfo) => {
  const touch = isTouchProject(testInfo);
  await activate(page.locator(".random"), touch);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );

  const summary = await scanComputerBoard(page, {
    touch,
    stopOnAllResults: false,
  });
  expect(summary.gameOver).toBe(true);
  const rematchButton = page.locator(".rematchButton");
  await expect(rematchButton).toBeVisible();
  await expect(page.locator(".conditionSpace")).toHaveText(
    /(Player|Computer) is the Winner/,
  );
  await expect(page.locator(".gameState")).toContainText("is the winner");
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "game-over",
  );
  expect((await getShotLogEntries(page)).length).toBeGreaterThan(0);
  if (touch) {
    await expectLayoutClean(page, "game over");
  }

  await activate(rematchButton, touch);

  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "placement",
  );
  await expect(rematchButton).toBeHidden();
  await expect(page.locator(".privacyCurtain")).toBeHidden();
  await expect(page.locator(".conditionSpace")).toHaveText("No Winner");
  await expect(page.locator(".gameState")).toHaveText(
    "Add all 10 ships to Begin the Game",
  );
  await expect(page.locator(".sunkShipCounterComp")).toHaveText("0");
  await expect(page.locator(".sunkShipCounterPl")).toHaveText("0");
  await expect(page.locator(".shotLogList li")).toHaveCount(0);
  await expect(page.locator(".shotLogEmpty")).toBeVisible();
  await expect(
    page.locator(".playerBoard button[data-state='ship']"),
  ).toHaveCount(0);
  await expect(
    page.locator(".playerBoard button[data-state='empty']"),
  ).toHaveCount(100);
  await expect(
    page.locator(".computerBoard button[data-state='not targeted']"),
  ).toHaveCount(100);
  await expect(page.locator(".rotateShip")).toHaveText("Rotate Ship");
  await expect(page.locator(".rotateShip")).toHaveAttribute(
    "aria-label",
    "Rotate ship horizontally",
  );
  if (touch) {
    await expectLayoutClean(page, "rematch");
  }

  await activate(page.locator(".random"), touch);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );
});
