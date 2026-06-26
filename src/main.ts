import { Game } from "./game/game";

const root = document.getElementById("game-root");
if (!root) {
  throw new Error("Missing #game-root element");
}

const game = new Game(root);
game.start();
