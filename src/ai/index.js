import {
  BOARD_COLUMNS,
  BOARD_ROWS,
  isValidCoordinate,
  normalizeColumn,
} from "../boardCoordinates.js";

function normalizeCoordinate(coordinate) {
  if (Array.isArray(coordinate)) {
    return [coordinate[0], normalizeColumn(coordinate[1])];
  }
  if (coordinate && typeof coordinate === "object") {
    return [
      coordinate.row ?? coordinate.rowIndex,
      normalizeColumn(coordinate.column ?? coordinate.col),
    ];
  }
  return [undefined, NaN];
}

function normalizeVisitedCoordinates(visitedCoordinates) {
  if (!Array.isArray(visitedCoordinates)) return [];
  return visitedCoordinates
    .map(normalizeCoordinate)
    .filter(([row, column]) => isValidCoordinate(row, column));
}

function addUnique(coordinates, row, column) {
  if (!isValidCoordinate(row, column)) return;
  if (
    coordinates.some(
      ([existingRow, existingColumn]) =>
        existingRow === row && existingColumn === column,
    )
  ) {
    return;
  }
  coordinates.push([row, column]);
}

export const AI_DIFFICULTIES = Object.freeze({
  CASUAL: "casual",
  TACTICAL: "tactical",
});

export function normalizeDifficulty(difficulty) {
  return difficulty === AI_DIFFICULTIES.CASUAL
    ? AI_DIFFICULTIES.CASUAL
    : AI_DIFFICULTIES.TACTICAL;
}

function getNeighbors(row, column) {
  const rowIndex = BOARD_ROWS.indexOf(row);
  return [
    [row, column + 1],
    [
      rowIndex < BOARD_ROWS.length - 1 ? BOARD_ROWS[rowIndex + 1] : undefined,
      column,
    ],
    [row, column - 1],
    [rowIndex > 0 ? BOARD_ROWS[rowIndex - 1] : undefined, column],
  ].filter(([neighborRow, neighborColumn]) =>
    isValidCoordinate(neighborRow, neighborColumn),
  );
}

export function createAIState(
  random = Math.random,
  difficulty = AI_DIFFICULTIES.TACTICAL,
) {
  const targetStack = [];
  return {
    visitedCoordinates: [],
    unsunkHits: [],
    targetCandidates: targetStack,
    targetStack,
    random: typeof random === "function" ? random : Math.random,
    difficulty: normalizeDifficulty(difficulty),
  };
}

export function createAI(
  random = Math.random,
  difficulty = AI_DIFFICULTIES.TACTICAL,
) {
  return createAIState(random, difficulty);
}

function mergeVisitedCoordinates(state, visitedCoordinates) {
  normalizeVisitedCoordinates(visitedCoordinates).forEach(([row, column]) => {
    if (
      !state.visitedCoordinates.some(
        ([visitedRow, visitedColumn]) =>
          visitedRow === row && visitedColumn === column,
      )
    ) {
      state.visitedCoordinates.push([row, column]);
    }
  });
}

function getStateAndVisited(stateOrVisited, visitedOrRandom) {
  if (
    stateOrVisited &&
    typeof stateOrVisited === "object" &&
    !Array.isArray(stateOrVisited)
  ) {
    if (!stateOrVisited.targetStack && !stateOrVisited.targetCandidates) {
      if (Array.isArray(stateOrVisited.visitedCoord)) {
        const state = createAIState(
          typeof visitedOrRandom === "function" ? visitedOrRandom : Math.random,
        );
        mergeVisitedCoordinates(state, stateOrVisited.visitedCoord);
        return { state, visitedCoordinates: state.visitedCoordinates };
      }
    }

    const state =
      stateOrVisited.targetStack || stateOrVisited.targetCandidates
        ? stateOrVisited
        : createAIState(
            typeof visitedOrRandom === "function"
              ? visitedOrRandom
              : Math.random,
          );
    if (!state.difficulty) {
      state.difficulty = AI_DIFFICULTIES.TACTICAL;
    }
    const externalVisited = Array.isArray(visitedOrRandom)
      ? visitedOrRandom
      : Array.isArray(state.visitedCoord)
        ? state.visitedCoord
        : stateOrVisited.visitedCoordinates;
    mergeVisitedCoordinates(state, externalVisited);
    return { state, visitedCoordinates: state.visitedCoordinates };
  }

  const state = createAIState(
    typeof visitedOrRandom === "function" ? visitedOrRandom : Math.random,
  );
  mergeVisitedCoordinates(state, stateOrVisited);
  return { state, visitedCoordinates: state.visitedCoordinates };
}

function isVisited(state, row, column) {
  return state.visitedCoordinates.some(
    ([visitedRow, visitedColumn]) =>
      visitedRow === row && visitedColumn === column,
  );
}

function addTargetCandidate(state, row, column) {
  if (!isValidCoordinate(row, column)) return;
  if (isVisited(state, row, column)) return;
  if (
    state.targetCandidates.some(
      ([candidateRow, candidateColumn]) =>
        candidateRow === row && candidateColumn === column,
    )
  ) {
    return;
  }
  state.targetCandidates.push([row, column]);
}

function getAxisExtensionCandidates(state) {
  const hits = state.unsunkHits;
  if (hits.length < 2) return [];

  const [latestRow, latestColumn] = hits[hits.length - 1];
  for (let index = hits.length - 2; index >= 0; index -= 1) {
    const [previousRow, previousColumn] = hits[index];
    const sameRow = previousRow === latestRow;
    const sameColumn = previousColumn === latestColumn;
    const rowDifference =
      BOARD_ROWS.indexOf(latestRow) - BOARD_ROWS.indexOf(previousRow);
    const columnDifference = latestColumn - previousColumn;

    if (sameRow && Math.abs(columnDifference) === 1) {
      const direction = Math.sign(columnDifference);
      const hitColumns = new Set(
        hits.filter(([row]) => row === latestRow).map(([, column]) => column),
      );
      let startColumn = latestColumn;
      let endColumn = latestColumn;
      while (hitColumns.has(startColumn - 1)) startColumn -= 1;
      while (hitColumns.has(endColumn + 1)) endColumn += 1;
      const preferredColumn = direction > 0 ? endColumn + 1 : startColumn - 1;
      const oppositeColumn = direction > 0 ? startColumn - 1 : endColumn + 1;
      return [
        [latestRow, preferredColumn],
        [latestRow, oppositeColumn],
      ];
    }

    if (sameColumn && Math.abs(rowDifference) === 1) {
      const direction = Math.sign(rowDifference);
      const hitRows = new Set(
        hits
          .filter(([, column]) => column === latestColumn)
          .map(([row]) => BOARD_ROWS.indexOf(row)),
      );
      const latestRowIndex = BOARD_ROWS.indexOf(latestRow);
      let startRowIndex = latestRowIndex;
      let endRowIndex = latestRowIndex;
      while (hitRows.has(startRowIndex - 1)) startRowIndex -= 1;
      while (hitRows.has(endRowIndex + 1)) endRowIndex += 1;
      const preferredRowIndex =
        direction > 0 ? endRowIndex + 1 : startRowIndex - 1;
      const oppositeRowIndex =
        direction > 0 ? startRowIndex - 1 : endRowIndex + 1;
      return [
        [BOARD_ROWS[preferredRowIndex], latestColumn],
        [BOARD_ROWS[oppositeRowIndex], latestColumn],
      ];
    }
  }

  return [];
}

function rebuildTargetCandidates(state) {
  state.targetCandidates.length = 0;
  state.targetStack.length = 0;

  getAxisExtensionCandidates(state).forEach(([row, column]) => {
    addTargetCandidate(state, row, column);
  });

  state.unsunkHits.forEach(([row, column]) => {
    getNeighbors(row, column).forEach(([neighborRow, neighborColumn]) => {
      addTargetCandidate(state, neighborRow, neighborColumn);
    });
  });
}

export function chooseNextShot(stateOrVisited, visitedOrRandom) {
  const { state, visitedCoordinates } = getStateAndVisited(
    stateOrVisited,
    visitedOrRandom,
  );

  const availableTargetCandidates = state.targetCandidates.filter(
    ([row, column]) =>
      isValidCoordinate(row, column) &&
      !visitedCoordinates.some(
        ([visitedRow, visitedColumn]) =>
          visitedRow === row && visitedColumn === column,
      ),
  );
  state.targetCandidates.length = 0;
  state.targetCandidates.push(...availableTargetCandidates);
  state.targetStack.length = 0;
  state.targetStack.push(...availableTargetCandidates);

  if (availableTargetCandidates.length > 0) {
    const [row, column] = state.targetCandidates.shift();
    if (state.targetStack !== state.targetCandidates) {
      state.targetStack.splice(0, 1);
    }
    state.visitedCoordinates.push([row, column]);
    return [row, column];
  }

  const availableCoordinates = [];
  BOARD_ROWS.forEach((row) => {
    BOARD_COLUMNS.forEach((column) => {
      if (
        !visitedCoordinates.some(
          ([visitedRow, visitedColumn]) =>
            visitedRow === row && visitedColumn === column,
        )
      ) {
        availableCoordinates.push([row, column]);
      }
    });
  });

  if (availableCoordinates.length === 0) {
    throw new Error("The computer has no available coordinates to attack.");
  }

  const parityCandidates = availableCoordinates.filter(([row, column]) => {
    return (BOARD_ROWS.indexOf(row) + column) % 2 === 0;
  });
  const randomValue = state.random();
  const useAllCoordinates =
    state.difficulty === AI_DIFFICULTIES.CASUAL &&
    Number.isFinite(randomValue) &&
    randomValue >= 0.5;
  const candidates =
    state.difficulty === AI_DIFFICULTIES.CASUAL && useAllCoordinates
      ? availableCoordinates
      : parityCandidates.length > 0
        ? parityCandidates
        : availableCoordinates;
  const safeIndex = Number.isFinite(randomValue)
    ? Math.max(
        0,
        Math.min(
          candidates.length - 1,
          Math.floor(randomValue * candidates.length),
        ),
      )
    : 0;
  const [row, column] = candidates[safeIndex];
  state.visitedCoordinates.push([row, column]);
  return [row, column];
}

export function recordShotResult(
  state,
  coordinateOrRow,
  columnOrResult,
  resultOrSunk,
  sunkArg,
) {
  let row;
  let column;
  let result;
  let sunk;

  if (typeof coordinateOrRow === "object") {
    [row, column] = normalizeCoordinate(coordinateOrRow);
  } else {
    row = coordinateOrRow;
  }

  if (row !== undefined && typeof columnOrResult === "number") {
    column = normalizeColumn(columnOrResult);
    result = resultOrSunk;
    sunk = sunkArg;
  } else if (typeof coordinateOrRow === "object") {
    result = columnOrResult;
    sunk =
      typeof resultOrSunk === "boolean"
        ? resultOrSunk
        : resultOrSunk?.sunk === true;
  } else {
    column = normalizeColumn(columnOrResult);
  }

  if (typeof columnOrResult === "string" && row === undefined) {
    return state;
  }

  const objectOptions =
    typeof columnOrResult === "object" ? columnOrResult : undefined;
  if (objectOptions) {
    result = objectOptions.result;
    sunk = objectOptions.sunk === true;
    if (Array.isArray(objectOptions.sunkCoordinates)) {
      objectOptions.sunkCoordinates.forEach(([hitRow, hitColumn]) => {
        state.unsunkHits = state.unsunkHits.filter(
          ([existingRow, existingColumn]) =>
            !(existingRow === hitRow && existingColumn === hitColumn),
        );
      });
      rebuildTargetCandidates(state);
      return state;
    }
  }

  if (typeof result !== "string" && typeof columnOrResult === "string") {
    result = columnOrResult;
  }

  const normalizedColumn = normalizeColumn(column);
  if (!isValidCoordinate(row, normalizedColumn)) {
    return state;
  }

  if (
    !state.visitedCoordinates.some(
      ([visitedRow, visitedColumn]) =>
        visitedRow === row && visitedColumn === normalizedColumn,
    )
  ) {
    state.visitedCoordinates.push([row, normalizedColumn]);
  }

  if (result === "miss") {
    return state;
  }

  if (result === "hit") {
    if (sunk) {
      state.unsunkHits = state.unsunkHits.filter(
        ([hitRow, hitColumn]) =>
          !(hitRow === row && hitColumn === normalizedColumn),
      );
    } else {
      addUnique(state.unsunkHits, row, normalizedColumn);
    }
  }

  rebuildTargetCandidates(state);
  return state;
}
