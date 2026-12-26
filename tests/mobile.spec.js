import { test, expect } from "@playwright/test";
import {
  activate,
  expectLayoutClean,
  getShotLogEntries,
  placeShipManually,
  playerCell,
  prepareApp,
} from "./helpers.js";

test.beforeEach(async ({ page }, testInfo) => {
  await prepareApp(page, testInfo);
});

test("supports tap placement, rotation, and clean mobile layout states", async ({
  page,
}, testInfo) => {
  const touch = Boolean(testInfo.project.use.hasTouch);
  expect(touch).toBe(true);

  await expectLayoutClean(page, "start");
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

  await placeShipManually(
    page,
    { selector: ".addPatrolBoat", row: "A", column: 0 },
    touch,
  );
  await expect(playerCell(page, "A", 0)).toHaveAttribute("data-state", "ship");
  await expect(playerCell(page, "A", 1)).toHaveAttribute("data-state", "ship");
  await expect(playerCell(page, "B", 0)).toHaveAttribute("data-state", "empty");
  await expectLayoutClean(page, "rotated tap placement");

  await activate(page.locator(".clearBoard"), touch);
  await expect(playerCell(page, "A", 0)).toHaveAttribute("data-state", "empty");
  await expect(page.locator(".gameState")).toHaveText(
    "Add all 10 ships to Begin the Game",
  );
  await expectLayoutClean(page, "cleared placement");

  await activate(rotateButton, touch);
  await activate(page.locator(".random"), touch);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );
  await expectLayoutClean(page, "battle start");

  const targetCell = page.locator(
    '.computerBoard button[data-row="A"][data-column="0"]',
  );
  await targetCell.tap();
  await expect(targetCell).toHaveClass(/pendingShot/);
  await expect(targetCell).toHaveAttribute("data-state", "not targeted");
  await expect(page.locator(".gameState")).toContainText(
    "tap it again to fire",
  );
  await expectLayoutClean(page, "pending touch shot");

  await targetCell.tap();
  await expect(targetCell).not.toHaveClass(/pendingShot/);
  await expect(targetCell).not.toHaveAttribute("data-state", "not targeted");
  await expect
    .poll(async () => (await getShotLogEntries(page)).length)
    .toBeGreaterThanOrEqual(1);
  const entries = await getShotLogEntries(page);
  expect(entries[0]).toMatch(/^Player: (Hit|Miss|Sunk) at A 0$/);
  await expectLayoutClean(page, "resolved touch shot");
});

test("keeps pass-and-play privacy handoff usable on mobile", async ({
  page,
}, testInfo) => {
  const touch = Boolean(testInfo.project.use.hasTouch);
  expect(touch).toBe(true);
  await page.selectOption("#gameModeSelect", "pass-and-play");
  await expectLayoutClean(page, "pass-and-play placement");

  await activate(page.locator(".random"), touch);
  const curtain = page.locator(".privacyCurtain");
  const curtainAction = page.locator(".privacyCurtainAction");
  await expect(curtain).toBeVisible();
  await expectLayoutClean(page, "privacy handoff");

  await activate(curtainAction, touch);
  await expect(curtain).toBeHidden();
  await expect(page.locator(".gameState")).toHaveText(
    "Player 2: place all ships",
  );
  await expectLayoutClean(page, "player two placement");

  await activate(page.locator(".random"), touch);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );
  await expect(page.locator(".gameState")).toHaveText(
    "Player 1: take your shot",
  );
  await expectLayoutClean(page, "pass-and-play battle");
});
