import { beforeEach, describe, expect, test } from "@jest/globals";
import {
  AI_DIFFICULTIES,
  chooseNextShot,
  createAIState,
  normalizeDifficulty,
  recordShotResult,
} from "./index.js";
import { BOARD_ROWS } from "../boardCoordinates.js";

function createSeededRandom(initialSeed) {
  let seed = initialSeed >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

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

  test("parity hunt selects every parity cell without repeats before falling back", () => {
    const parityAI = createAIState(createSeededRandom(0x1234));
    const shots = Array.from({ length: 50 }, () => chooseNextShot(parityAI));
    const uniqueShots = new Set(
      shots.map(([row, column]) => `${row}${column}`),
    );

    expect(uniqueShots.size).toBe(50);
    shots.forEach(([row, column]) => {
      expect((BOARD_ROWS.indexOf(row) + column) % 2).toBe(0);
    });

    const fallbackShot = chooseNextShot(parityAI);
    expect((BOARD_ROWS.indexOf(fallbackShot[0]) + fallbackShot[1]) % 2).toBe(1);
    expect(uniqueShots.has(`${fallbackShot[0]}${fallbackShot[1]}`)).toBe(false);
  });

  test("parity hunt ignores invalid and already visited coordinates", () => {
    const parityAI = createAIState(() => 0);
    parityAI.visitedCoordinates = [
      ["A", 0],
      ["A", 2],
      ["Z", 4],
    ];

    expect(chooseNextShot(parityAI)).toEqual(["A", 4]);
    expect(parityAI.visitedCoordinates).toContainEqual(["A", 4]);
  });

  test("axis lock continues in a line after consecutive hits", () => {
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    expect(chooseNextShot(ai)).toEqual(["E", 6]);
    recordShotResult(ai, ["E", 6], { result: "hit", sunk: false });

    const third = chooseNextShot(ai);
    expect(third).toEqual(["E", 7]);
    recordShotResult(ai, third, { result: "hit", sunk: false });

    expect(chooseNextShot(ai)).toEqual(["E", 8]);
  });

  test("axis lock reverses after a miss at the locked end", () => {
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    expect(chooseNextShot(ai)).toEqual(["E", 6]);
    recordShotResult(ai, ["E", 6], { result: "hit", sunk: false });
    expect(chooseNextShot(ai)).toEqual(["E", 7]);

    recordShotResult(ai, ["E", 7], { result: "miss", sunk: false });

    expect(chooseNextShot(ai)).toEqual(["E", 4]);
  });

  test("axis lock reverses when the locked direction is out of bounds", () => {
    recordShotResult(ai, ["A", 8], { result: "hit", sunk: false });
    expect(chooseNextShot(ai)).toEqual(["A", 9]);
    recordShotResult(ai, ["A", 9], { result: "hit", sunk: false });

    expect(chooseNextShot(ai)).toEqual(["A", 7]);
  });

  test("axis lock reverses when the locked end was already visited", () => {
    recordShotResult(ai, ["E", 7], { result: "miss", sunk: false });
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    expect(chooseNextShot(ai)).toEqual(["E", 6]);
    recordShotResult(ai, ["E", 6], { result: "hit", sunk: false });

    expect(chooseNextShot(ai)).toEqual(["E", 4]);
  });

  test("axis lock follows and reverses vertical hit lines", () => {
    recordShotResult(ai, ["E", 9], { result: "hit", sunk: false });
    expect(chooseNextShot(ai)).toEqual(["F", 9]);
    recordShotResult(ai, ["F", 9], { result: "hit", sunk: false });
    expect(chooseNextShot(ai)).toEqual(["G", 9]);

    recordShotResult(ai, ["G", 9], { result: "miss", sunk: false });

    expect(chooseNextShot(ai)).toEqual(["D", 9]);
  });

  test("sink recovery removes only sunk coordinates and keeps adjacent ship hits", () => {
    recordShotResult(ai, ["E", 5], { result: "hit", sunk: false });
    recordShotResult(ai, ["F", 5], { result: "hit", sunk: false });
    recordShotResult(ai, ["G", 5], { result: "hit", sunk: false });

    recordShotResult(ai, ["E", 5], {
      result: "hit",
      sunk: true,
      sunkCoordinates: [
        ["E", 5],
        ["E", 4],
      ],
    });

    expect(ai.unsunkHits).toEqual([
      ["F", 5],
      ["G", 5],
    ]);
    expect(ai.targetCandidates).toContainEqual(["H", 5]);
    expect(ai.targetCandidates).not.toContainEqual(["D", 5]);
    expect(chooseNextShot(ai)).toEqual(["H", 5]);
  });
});
