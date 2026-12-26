import {
  GAME_PHASES,
  GAME_MODES,
  GAME_TURNS,
  endGame,
  setGameTurn,
} from "./gameState.js";
import { requireElement } from "./dom.js";
import { chooseNextShot, createAIState, recordShotResult } from "./ai/index.js";

export function compAttackPlayer(
  player,
  sunkShipCounterPl,
  gameState,
  gameStatus,
  conditionSpace,
  difficulty,
  onPassTurn,
) {
  const aiState = createAIState(Math.random, difficulty);

  return function takeComputerTurn() {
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
    recordShotResult(aiState, [row, column], {
      result,
      sunk: lastAttack?.sunk === true,
      sunkCoordinates: lastAttack?.sunkCoordinates,
    });

    const cell = requireElement(`.${row}${column}player`);
    cell.style.backgroundColor = result === "hit" ? "red" : "white";
    cell.dataset.state = result;
    cell.setAttribute(
      "aria-label",
      `${cell.dataset.boardLabel}, ${row} ${column}, ${result}`,
    );
    gameStatus.textContent = `Computer ${result} at ${row} ${column}`;

    if (result === "hit") {
      sunkShipCounterPl.textContent = `${player.anotherShipSunk.length}`;
      if (player.anotherShipSunk.length === 10) {
        endGame(gameState);
        conditionSpace.textContent = "Computer is the Winner";
        gameStatus.textContent =
          "Computer is the winner. Reload to start a new game.";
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
    gameStatus.textContent = `Your turn. Computer ${result} at ${row} ${column}.`;
  };
}
