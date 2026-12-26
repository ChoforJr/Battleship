import { test, expect } from "@playwright/test";
import {
  activate,
  attackCellOnBoard,
  completeDeterministicPassAndPlayMatch,
  expectLayoutClean,
  getManualFleetMissCells,
  getManualFleetShipCells,
  getShotLogEntries,
  isTouchProject,
  MANUAL_FLEET_PLACEMENTS,
  placeFleetManuallyFast,
  prepareApp,
} from "./helpers.js";

test.beforeEach(async ({ page }, testInfo) => {
  await prepareApp(page, testInfo);
});

test("gates placement and battle turns behind privacy handoffs", async ({
  page,
}, testInfo) => {
  const touch = isTouchProject(testInfo);
  await page.selectOption("#gameModeSelect", "pass-and-play");
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "placement",
  );
  await expect(page.locator(".playerSpace")).toBeVisible();
  await expect(page.locator(".computerSpace")).toBeHidden();
  await expect(page.locator(".playerBoardTitle")).toHaveText("Player 1 Board");
  await expect(page.locator(".gameState")).toHaveText(
    "Player 1: place all ships",
  );

  await activate(page.locator(".random"), touch);
  const curtain = page.locator(".privacyCurtain");
  const curtainAction = page.locator(".privacyCurtainAction");
  await expect(curtain).toBeVisible();
  await expect(page.locator(".privacyCurtainTitle")).toHaveText(
    "Pass the device to Player 2",
  );
  await expect(page.locator(".playerSpace")).toBeHidden();
  await expect(page.locator(".computerSpace")).toBeHidden();
  await expect(page.locator(".shotLog")).toBeHidden();
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "pass-device",
  );
  if (touch) {
    await expectLayoutClean(page, "placement privacy handoff");
  }

  await activate(curtainAction, touch);
  await expect(curtain).toBeHidden();
  await expect(page.locator(".playerSpace")).toBeVisible();
  await expect(page.locator(".gameState")).toHaveText(
    "Player 2: place all ships",
  );
  await expect(
    page.locator(".playerBoard button[data-state='ship']"),
  ).toHaveCount(0);

  await activate(page.locator(".random"), touch);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );
  await expect(page.locator(".gameState")).toHaveText(
    "Player 1: take your shot",
  );
  await expect(page.locator(".conditionSpace")).toHaveText("Player 1's Turn");
  await expect(
    page.locator(".computerBoard button[data-state='ship']"),
  ).toHaveCount(0);
  await expect(
    page.locator(".playerBoard button[data-state='ship']"),
  ).toHaveCount(30);

  await attackCellOnBoard(page, ".computerBoard", "A", 0, touch);
  await expect(curtain).toBeVisible();
  await expect(page.locator(".privacyCurtainTitle")).toHaveText(
    "Pass the device to Player 2",
  );
  await expect(page.locator(".playerSpace")).toBeHidden();
  await expect(page.locator(".computerSpace")).toBeHidden();
  await expect(page.locator(".shotLog")).toBeHidden();
  await expect(page.locator(".conditionSpace")).toHaveText("Privacy handoff");
  if (touch) {
    await expectLayoutClean(page, "battle privacy handoff");
  }

  await activate(curtainAction, touch);
  await expect(curtain).toBeHidden();
  await expect(page.locator(".gameState")).toHaveText(
    "Player 2: take your shot",
  );
  await expect(page.locator(".conditionSpace")).toHaveText("Player 2's Turn");
  await expect(
    page.locator(".playerBoard button[data-state='ship']"),
  ).toHaveCount(0);
  await expect(
    page.locator(".computerBoard button[data-state='ship']"),
  ).toHaveCount(30);

  await attackCellOnBoard(page, ".playerBoard", "A", 0, touch);
  await expect(curtain).toBeVisible();
  await expect(page.locator(".privacyCurtainTitle")).toHaveText(
    "Pass the device to Player 1",
  );
  await activate(curtainAction, touch);
  await expect(curtain).toBeHidden();
  await expect(page.locator(".gameState")).toHaveText(
    "Player 1: take your shot",
  );
  await expect(page.locator(".conditionSpace")).toHaveText("Player 1's Turn");

  const entries = await getShotLogEntries(page);
  expect(entries).toHaveLength(2);
  expect(entries[0]).toMatch(/^Player 1: (Hit|Miss|Sunk) at A 0$/);
  expect(entries[1]).toMatch(/^Player 2: (Hit|Miss|Sunk) at A 0$/);
});

test("completes a deterministic pass-and-play match and resets on rematch", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const touch = isTouchProject(testInfo);
  await page.selectOption("#gameModeSelect", "pass-and-play");
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "placement",
  );

  await placeFleetManuallyFast(page, MANUAL_FLEET_PLACEMENTS);
  const curtain = page.locator(".privacyCurtain");
  const curtainAction = page.locator(".privacyCurtainAction");
  await expect(curtain).toBeVisible();
  await expect(page.locator(".privacyCurtainTitle")).toHaveText(
    "Pass the device to Player 2",
  );
  await activate(curtainAction, touch);
  await expect(curtain).toBeHidden();

  await placeFleetManuallyFast(page, MANUAL_FLEET_PLACEMENTS);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "battle",
  );
  await expect(page.locator(".gameState")).toHaveText(
    "Player 1: take your shot",
  );

  const shipCells = getManualFleetShipCells();
  const missCells = getManualFleetMissCells();
  const result = await completeDeterministicPassAndPlayMatch(page, {
    shipCells,
    missCells,
    touch,
  });

  expect(result.phase).toBe("game-over");
  expect(result.curtainHidden).toBe(true);
  expect(result.rematchHidden).toBe(false);
  expect(result.condition).toBe("Player 1 is the Winner");
  expect(result.status).toBe(
    "Player 1 is the winner. Play again to start a new match.",
  );
  expect(result.sunkByPlayerOne).toBe("10");

  await expect(curtain).toBeHidden();
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "game-over",
  );
  await expect(page.locator(".conditionSpace")).toHaveText(
    "Player 1 is the Winner",
  );
  await expect(page.locator(".gameState")).toHaveText(
    "Player 1 is the winner. Play again to start a new match.",
  );
  await expect(page.locator(".rematchButton")).toBeVisible();
  await expect(page.locator(".sunkShipCounterComp")).toHaveText("10");
  if (touch) {
    await expectLayoutClean(page, "pass-and-play game over");
  }

  await activate(page.locator(".rematchButton"), touch);
  await expect(page.locator(".container")).toHaveAttribute(
    "data-phase",
    "placement",
  );
  await expect(page.locator(".rematchButton")).toBeHidden();
  await expect(page.locator(".gameState")).toHaveText(
    "Player 1: place all ships",
  );
  await expect(page.locator(".conditionSpace")).toHaveText("No Winner");
  await expect(page.locator(".sunkShipCounterComp")).toHaveText("0");
  await expect(page.locator(".sunkShipCounterPl")).toHaveText("0");
  await expect(page.locator(".shotLogList li")).toHaveCount(0);
  await expect(page.locator(".shotLogEmpty")).toBeVisible();
  await expect(
    page.locator(".playerBoard button[data-state='ship']"),
  ).toHaveCount(0);
  await expect(page.locator(".computerSpace")).toBeHidden();

  await activate(page.locator(".random"), touch);
  await expect(curtain).toBeVisible();
  await expect(page.locator(".privacyCurtainTitle")).toHaveText(
    "Pass the device to Player 2",
  );
});
