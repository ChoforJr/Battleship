import { describe, expect, test } from "@jest/globals";
import {
  createShotLog,
  createShotLogView,
  formatShotLogEntry,
  SHOT_LOG_LIMIT,
} from "./shotLog.js";

describe("shot log state", () => {
  test("formats concise attacker, result, and coordinates", () => {
    const log = createShotLog();
    log.addShot({
      attacker: "Player 1",
      row: "A",
      column: 0,
      result: "hit",
    });
    log.addShot({
      attacker: "Computer",
      row: "B",
      column: 4,
      result: "miss",
    });
    log.addShot({
      attacker: "Player 2",
      row: "C",
      column: 9,
      result: "hit",
      sunk: true,
    });

    expect(log.entries.map(formatShotLogEntry)).toEqual([
      "Player 1: Hit at A 0",
      "Computer: Miss at B 4",
      "Player 2: Sunk at C 9",
    ]);
  });

  test("keeps chronological order and drops the oldest entries at the bound", () => {
    const log = createShotLog(3);

    for (let index = 0; index < 5; index += 1) {
      log.addShot({
        attacker: "Player",
        row: "A",
        column: index,
        result: index % 2 === 0 ? "hit" : "miss",
      });
    }

    expect(SHOT_LOG_LIMIT).toBeGreaterThan(0);
    expect(log.entries.map((entry) => entry.column)).toEqual([2, 3, 4]);
    expect(log.entries.map(formatShotLogEntry)).toEqual([
      "Player: Hit at A 2",
      "Player: Miss at A 3",
      "Player: Hit at A 4",
    ]);
  });

  test("rejects invalid entries and clears match history", () => {
    const log = createShotLog();

    expect(
      log.addShot({ attacker: "", row: "A", column: 0, result: "hit" }),
    ).toBe(null);
    expect(
      log.addShot({ attacker: "Player", row: "Z", column: 0, result: "hit" }),
    ).toBe(null);
    expect(
      log.addShot({ attacker: "Player", row: "A", column: 10, result: "hit" }),
    ).toBe(null);
    expect(
      log.addShot({ attacker: "Player", row: "A", column: 0, result: "sunk" }),
    ).toBe(null);
    expect(log.entries).toEqual([]);

    log.addShot({ attacker: "Player", row: "A", column: 0, result: "hit" });
    log.clear();
    expect(log.entries).toEqual([]);
  });

  test("contains only shot coordinates and outcomes, never fleet details", () => {
    const log = createShotLog();
    const entry = log.addShot({
      attacker: "Player 1",
      row: "D",
      column: 3,
      result: "hit",
      sunk: true,
    });

    expect(Object.keys(entry).sort()).toEqual([
      "attacker",
      "column",
      "result",
      "row",
    ]);
    expect(formatShotLogEntry(entry)).toBe("Player 1: Sunk at D 3");
  });
});

describe("shot log view", () => {
  test("renders entries in order and hides the empty message when populated", () => {
    const list = {
      children: [],
      replaceChildren(...children) {
        this.children = children;
      },
    };
    const empty = { hidden: false };
    const documentRef = {
      createElement() {
        return { textContent: "" };
      },
    };
    const view = createShotLogView(list, empty, documentRef);

    view.render([]);
    expect(list.children).toEqual([]);
    expect(empty.hidden).toBe(false);

    view.render([
      { attacker: "Player", row: "A", column: 0, result: "miss" },
      { attacker: "Computer", row: "B", column: 2, result: "hit" },
    ]);
    expect(list.children.map((item) => item.textContent)).toEqual([
      "Player: Miss at A 0",
      "Computer: Hit at B 2",
    ]);
    expect(empty.hidden).toBe(true);
  });
});
