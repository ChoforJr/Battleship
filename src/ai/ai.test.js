import { beforeEach, describe, expect, test } from "@jest/globals";
import {
  AI_DIFFICULTIES,
  chooseNextShot,
  createAIState,
  normalizeDifficulty,
  recordShotResult,
} from "./index.js";

describe("computer AI", () => {
  let ai;

  beforeEach(() => {
    ai = createAIState(() => 0);
  });

  test("hunt mode uses parity and never repeats shots", () => {
    const first = chooseNextShot(ai);
    expect(first).toEqual(["A", 0]);

    const second = chooseNextShot(ai);
    expect(second).toEqual(["A", 2]);
  });

  test("hunt mode falls back to all cells after parity cells are exhausted", () => {
    ai.visitedCoordinates = [];
    for (let rowIndex = 0; rowIndex < 10; rowIndex += 1) {
      const row = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"][rowIndex];
      for (let column = 0; column < 10; column += 1) {
        if ((rowIndex + column) % 2 === 0) {
          ai.visitedCoordinates.push([row, column]);
        }
      }
    }

    expect(chooseNextShot(ai)).toEqual(["A", 1]);
  });

  test("defaults to tactical difficulty", () => {
    expect(ai.difficulty).toBe(AI_DIFFICULTIES.TACTICAL);
  });

  test("normalizes unknown difficulty values to tactical", () => {
    expect(normalizeDifficulty("unknown")).toBe(AI_DIFFICULTIES.TACTICAL);
  });

  test("casual and tactical hunt modes differ with controlled random sources", () => {
    const tactical = createAIState(() => 0.33, AI_DIFFICULTIES.TACTICAL);
    const casual = createAIState(() => 0.75, AI_DIFFICULTIES.CASUAL);

    expect(tactical.difficulty).toBe(AI_DIFFICULTIES.TACTICAL);
    expect(casual.difficulty).toBe(AI_DIFFICULTIES.CASUAL);
    expect(chooseNextShot(casual)).not.toEqual(chooseNextShot(tactical));
  });

  test("casual difficulty keeps target mode ahead of hunt fallback", () => {
    const casual = createAIState(() => 0.75, AI_DIFFICULTIES.CASUAL);
    recordShotResult(casual, ["E", 5], { result: "hit", sunk: false });

    expect(chooseNextShot(casual)).toEqual(["E", 6]);
  });

  test("throws when no board coordinates remain", () => {
    for (let rowIndex = 0; rowIndex < 10; rowIndex += 1) {
      const row = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"][rowIndex];
      for (let column = 0; column < 10; column += 1) {
        ai.visitedCoordinates.push([row, column]);
      }
    }

    expect(() => chooseNextShot(ai)).toThrow(
      "The computer has no available coordinates to attack.",
    );
  });

  test("a hit stacks orthogonal neighbors and target mode uses them", () => {
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });

    expect(ai.unsunkHits).toContainEqual(["E", 5]);
    expect(ai.targetCandidates).toContainEqual(["E", 6]);
    expect(ai.targetCandidates).toContainEqual(["F", 5]);

    const next = chooseNextShot(ai);
    expect(next).toEqual(["E", 6]);
  });

  test("a miss preserves unsunk-hit target candidates", () => {
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    const candidate = chooseNextShot(ai);
    recordShotResult(ai, candidate, { result: "miss", sunk: false });

    expect(ai.unsunkHits).toContainEqual(["E", 5]);
    expect(ai.targetCandidates.length).toBeGreaterThan(0);
  });

  test("sinking a ship rebuilds candidates from remaining unsunk hits", () => {
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    recordShotResult(ai, ["E", 6], { result: "hit", sunk: false });
    recordShotResult(ai, ["E", 6], {
      result: "hit",
      sunk: true,
      sunkCoordinates: [
        ["E", 5],
        ["E", 6],
      ],
    });

    expect(ai.unsunkHits).toEqual([]);
    expect(ai.targetCandidates).not.toContainEqual(["E", 5]);
    expect(ai.targetCandidates).not.toContainEqual(["E", 6]);
  });

  test("a sunk ship can reveal a neighboring unsunk hit for recovery", () => {
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    recordShotResult(ai, ["F", 5], { result: "hit", sunk: false });
    recordShotResult(ai, ["E", 5], {
      result: "hit",
      sunk: true,
      sunkCoordinates: [["E", 5]],
    });

    expect(ai.unsunkHits).toContainEqual(["F", 5]);
    expect(ai.targetCandidates).toContainEqual(["F", 6]);
    expect(ai.targetCandidates).toContainEqual(["G", 5]);
  });

  test("sinking a ship reverses to another end of an adjacent line", () => {
    recordShotResult(ai, ["D", 5], { result: "hit", sunk: false });
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    recordShotResult(ai, ["F", 5], { result: "hit", sunk: false });

    recordShotResult(ai, ["F", 5], {
      result: "hit",
      sunk: true,
      sunkCoordinates: [["F", 5]],
    });

    expect(ai.unsunkHits).toContainEqual(["D", 5]);
    expect(ai.unsunkHits).toContainEqual(["E", 5]);
    expect(ai.targetCandidates).toContainEqual(["C", 5]);
  });
});
