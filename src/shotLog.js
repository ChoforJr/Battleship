import { isValidCoordinate, normalizeColumn } from "./boardCoordinates.js";

export const SHOT_LOG_LIMIT = 8;
export const SHOT_LOG_RESULTS = Object.freeze(["hit", "miss", "sunk"]);

const RESULT_LABELS = Object.freeze({
  hit: "Hit",
  miss: "Miss",
  sunk: "Sunk",
});

export function formatShotLogEntry(entry) {
  if (!entry || typeof entry !== "object") return "";
  const label = RESULT_LABELS[entry.result] || "Miss";
  return `${entry.attacker}: ${label} at ${entry.row} ${entry.column}`;
}

export function createShotLog(limit = SHOT_LOG_LIMIT) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new TypeError("Shot log limit must be a positive integer.");
  }

  const entries = [];

  function addShot({ attacker, row, column, result, sunk = false } = {}) {
    if (typeof attacker !== "string" || attacker.trim().length === 0) {
      return null;
    }
    const normalizedColumn = normalizeColumn(column);
    if (!isValidCoordinate(row, normalizedColumn)) return null;
    if (result !== "hit" && result !== "miss") return null;

    const entry = Object.freeze({
      attacker: attacker.trim(),
      row,
      column: normalizedColumn,
      result: sunk ? "sunk" : result,
    });
    entries.push(entry);
    if (entries.length > limit) {
      entries.splice(0, entries.length - limit);
    }
    return entry;
  }

  return {
    get limit() {
      return limit;
    },
    get entries() {
      return entries.slice();
    },
    addShot,
    clear() {
      entries.length = 0;
    },
  };
}

export function createShotLogView(
  listElement,
  emptyElement,
  documentRef = document,
) {
  if (!listElement) {
    throw new TypeError("A shot log list element is required.");
  }

  return {
    render(entries = []) {
      const items = Array.from(entries).map((entry) => {
        const item = documentRef.createElement("li");
        item.textContent = formatShotLogEntry(entry);
        item.classList?.add("shotLogEntry", `shotLogEntry-${entry.result}`);
        return item;
      });
      listElement.replaceChildren(...items);
      if (emptyElement) {
        emptyElement.hidden = items.length > 0;
      }
    },
  };
}
