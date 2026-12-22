import { getUnvisitedCoordinates } from "./boardCoordinates.js";
import { GAME_PHASES, GAME_TURNS, endGame, setGameTurn } from "./gameState.js";
import { requireElement } from "./dom.js";

export function compAttackPlayer(
  player,
  sunkShipCounterPl,
  gameState,
  gameStatus,
  conditionSpace,
) {
  return function takeComputerTurn() {
    if (
      gameState.phase !== GAME_PHASES.BATTLE ||
      gameState.turn !== GAME_TURNS.COMPUTER
    ) {
      return;
    }

    const availableCoordinates = getUnvisitedCoordinates(player.visitedCoord);
    if (availableCoordinates.length === 0) {
      throw new Error("The computer has no available coordinates to attack.");
    }
    const [row, column] =
      availableCoordinates[
        Math.floor(Math.random() * availableCoordinates.length)
      ];
    const result = player.receiveAttack(row, column);
    if (result !== "miss" && result !== "hit") {
      throw new Error(`Unexpected computer attack result: ${result}`);
    }

    const cell = requireElement(`.${row}${column}player`);
    cell.style.backgroundColor = result === "hit" ? "red" : "white";

    if (result === "hit") {
      sunkShipCounterPl.textContent = `${player.anotherShipSunk.length}`;
      if (player.anotherShipSunk.length === 10) {
        endGame(gameState);
        conditionSpace.textContent = "Computer is the Winner";
        gameStatus.textContent = "GameOver Reload page to start new Game";
        return;
      }
    }

    setGameTurn(gameState, GAME_TURNS.PLAYER);
    conditionSpace.textContent = "Players' Turn";
  };
}
