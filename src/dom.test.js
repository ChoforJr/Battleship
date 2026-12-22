import { describe, expect, test } from "@jest/globals";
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
});
