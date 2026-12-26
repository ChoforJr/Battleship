import {
  GAME_PHASES,
  GAME_MODES,
  GAME_TURNS,
  endGame,
  setGameTurn,
} from "./gameState.js";
import { requireElement } from "./dom.js";
import { chooseNextShot, createAIState, recordShotResult } from "./ai/index.js";
import { markShotCell, markSunkShipCell } from "./feedback.js";

export function compAttackPlayer(
  player,
  sunkShipCounterPl,
  gameState,
  gameStatus,
  conditionSpace,
  difficulty,
  onPassTurn,
  options = {},
) {
  const aiState = createAIState(options.random || Math.random, difficulty);

  function takeComputerTurn() {
    if (
      gameState.phase !== GAME_PHASES.BATTLE ||
      gameState.turn !== GAME_TURNS.COMPUTER
    ) {
      return;
    }

    const [row, column] = chooseNextShot(aiState, player.visitedCoord);
    const result = player.receiveAttack(row, column);
    if (result !== "miss" && result !== "hit") {
      throw new Error(`Unexpected computer attack result: ${result}`);
    }
    const lastAttack = player.lastAttack();
    const sunk = result === "hit" && lastAttack?.sunk === true;
    const sunkCoordinates =
      sunk && Array.isArray(lastAttack?.sunkCoordinates)
        ? lastAttack.sunkCoordinates
        : undefined;
    recordShotResult(aiState, [row, column], {
      result,
      sunk,
      sunkCoordinates,
    });

    if (
      options.attackingPlayer &&
      typeof options.attackingPlayer.recordShot === "function"
    ) {
      if (sunk) {
        options.attackingPlayer.recordShot(row, column, result, {
          sunk: true,
          sunkCoordinates,
        });
      } else {
        options.attackingPlayer.recordShot(row, column, result);
      }
    }

    const cell = requireElement(`.${row}${column}player`);
    const cellState = sunk ? "sunk" : result;
    cell.style.backgroundColor = result === "hit" ? "red" : "white";
    cell.dataset.state = cellState;
    cell.setAttribute(
      "aria-label",
      `${cell.dataset.boardLabel}, ${row} ${column}, ${cellState}`,
    );
    markShotCell(cell, { result, sunk });
    const sunkCells =
      sunk && sunkCoordinates
        ? sunkCoordinates
            .map(([sunkRow, sunkColumn]) => {
              try {
                return document.querySelector(`.${sunkRow}${sunkColumn}player`);
              } catch {
                return null;
              }
            })
            .filter(Boolean)
        : [];
    for (const sunkCell of sunkCells) {
      markSunkShipCell(sunkCell);
    }

    const attackerName = options.attackingPlayer?.name || "Computer";
    const resultLabel = sunk ? "sunk a ship" : result;
    gameStatus.textContent = `${attackerName} ${resultLabel} at ${row} ${column}`;
    options.onShotResult?.({
      attacker: attackerName,
      row,
      column,
      result,
      sunk,
      sunkCoordinates,
      cell,
      sunkCells,
      statusElement: conditionSpace,
      gameStatus,
    });

    if (result === "hit") {
      sunkShipCounterPl.textContent = `${player.anotherShipSunk.length}`;
      if (player.anotherShipSunk.length === 10) {
        endGame(gameState);
        conditionSpace.textContent = "Computer is the Winner";
        gameStatus.textContent =
          "Computer is the winner. Play again to start a new match.";
        options.onGameOver?.({ winner: "Computer", gameState });
        return;
      }
    }

    if (
      gameState.mode === GAME_MODES.PASS_AND_PLAY &&
      typeof onPassTurn === "function"
    ) {
      onPassTurn("Player 1");
      return;
    }

    setGameTurn(gameState, GAME_TURNS.PLAYER);
    conditionSpace.textContent = "Players' Turn";
    gameStatus.textContent = `Your turn. Computer ${resultLabel} at ${row} ${column}.`;
  }

  takeComputerTurn.getAIState = () => aiState;
  return takeComputerTurn;
}
