import { describe, expect, test } from "@jest/globals";
import { readFileSync } from "node:fs";
import { requireElement } from "./dom.js";

describe("requireElement", () => {
  test("returns a required element", () => {
    const element = {};
    expect(requireElement(".present", { querySelector: () => element })).toBe(
      element,
    );
  });

  test("throws a clear error when a required element is missing", () => {
    expect(() =>
      requireElement(".missing", { querySelector: () => null }),
    ).toThrow('Required DOM element ".missing" was not found.');
  });

  test("template provides Casual and Tactical AI difficulty choices", () => {
    const template = readFileSync("src/template.html", "utf8");

    expect(template).toContain('id="aiDifficultySelect"');
    expect(template).toContain('value="casual">Casual</option>');
    expect(template).toContain('value="tactical" selected>Tactical</option>');
  });

  test("template provides Computer and pass-and-play mode choices", () => {
    const template = readFileSync("src/template.html", "utf8");

    expect(template).toContain('id="gameModeSelect"');
    expect(template).toContain('value="computer" selected>Computer</option>');
    expect(template).toContain(
      'value="pass-and-play">Two Players (Pass and Play)</option>',
    );
  });

  test("template provides an explicit privacy handoff curtain", () => {
    const template = readFileSync("src/template.html", "utf8");

    expect(template).toContain('class="privacyCurtain"');
    expect(template).toContain('class="privacyCurtainTitle"');
    expect(template).toContain('class="privacyCurtainAction"');
  });

  test("template provides clear board and rotate placement controls", () => {
    const template = readFileSync("src/template.html", "utf8");

    expect(template).toContain('class="clearBoard"');
    expect(template).toContain('class="rotateShip"');
    expect(template).toContain('class="shipPalette"');
    expect(template).toContain("Touch: tap a target twice to fire");
    expect(template).not.toContain('class="confirmPlacement"');
    expect(template).not.toContain('class="confirmShot"');
  });

  test("template does not provide coordinate dropdown ship placement", () => {
    const template = readFileSync("src/template.html", "utf8");

    expect(template).not.toContain("coord1Pat");
    expect(template).not.toContain("coord2Car");
    expect(template).not.toContain('name="dirPat"');
  });

  test("board titles can be updated for local players", () => {
    const template = readFileSync("src/template.html", "utf8");

    expect(template).toContain('class="playerBoardTitle">Player Board</h3>');
    expect(template).toContain(
      'class="computerBoardTitle">Computer Board</h3>',
    );
  });

  test("does not render redundant received-shot text below the boards", () => {
    const template = readFileSync("src/template.html", "utf8");

    expect(template).not.toContain("No shots received");
    expect(template).not.toContain("playerShotHistory");
    expect(template).not.toContain("computerShotHistory");
  });
});
