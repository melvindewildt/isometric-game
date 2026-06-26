import { LOOT_BOX_RADIUS, MAP_SIZE } from "./constants";
import { Input } from "./input";
import { depthIndex, getMapBounds, objectDepthIndex, worldToScreen } from "./iso";
import { getMapData, getTreeTiles, findRandomCoinLandingTile } from "./map";
import { Player } from "./player";
import { createTileElement, floorVisualType } from "./tileRenderer";
import { injectCharacterDefs } from "./characterRenderer";
import { createTreeElement, injectTreeDefs } from "./treeRenderer";
import { LootManager } from "./loot";
import { createCoinElement, injectLootDefs } from "./lootRenderer";
import {
  resolvePlayerLootCollision,
  resolvePlayerPlayerCollision,
  type KnockoutResult,
} from "./collision";
import { applyPlayerMovement, tryCollectCoin } from "./movement";

export class Game {
  private readonly root: HTMLElement;
  private readonly floorLayer: HTMLDivElement;
  private readonly objectLayer: HTMLDivElement;
  private readonly hud: HTMLDivElement;
  private readonly input: Input;
  private readonly players: Player[];
  private readonly loot: LootManager;
  private lastTime = 0;
  private readonly hudCoinBlue: HTMLSpanElement;
  private readonly hudCoinOrange: HTMLSpanElement;
  private readonly hudKoBlue: HTMLSpanElement;
  private readonly hudKoOrange: HTMLSpanElement;
  private readonly playerScreenCache = new Map<
    string,
    { x: number; y: number; z: number }
  >();

  constructor(root: HTMLElement) {
    this.root = root;
    this.input = new Input();
    this.loot = new LootManager();

    this.floorLayer = document.createElement("div");
    this.floorLayer.id = "floor-layer";

    this.objectLayer = document.createElement("div");
    this.objectLayer.id = "object-layer";

    this.hud = document.createElement("div");
    this.hud.id = "hud";

    this.root.append(this.floorLayer, this.objectLayer, this.hud);

    injectCharacterDefs(this.objectLayer);
    injectTreeDefs(this.objectLayer);
    injectLootDefs(this.objectLayer);

    this.createFloorTiles();
    this.createTrees();
    this.createLootBoxes();

    this.players = [
      new Player({
        id: "player1",
        keys: ["w", "a", "s", "d"],
        startX: 5,
        startY: 5,
        variant: "blue",
      }),
      new Player({
        id: "player2",
        keys: ["arrowup", "arrowdown", "arrowleft", "arrowright"],
        startX: 24,
        startY: 24,
        variant: "orange",
      }),
    ];

    for (const player of this.players) {
      this.objectLayer.append(player.element);
    }

    const hudRefs = this.buildHud();
    this.hudCoinBlue = hudRefs.coinBlue;
    this.hudCoinOrange = hudRefs.coinOrange;
    this.hudKoBlue = hudRefs.koBlue;
    this.hudKoOrange = hudRefs.koOrange;
    this.renderHud();

    this.centerMap();
    window.addEventListener("resize", () => this.centerMap());
  }

  start(): void {
    requestAnimationFrame((time) => this.loop(time));
  }

  private createFloorTiles(): void {
    const mapData = getMapData();

    for (let y = 0; y < MAP_SIZE; y++) {
      for (let x = 0; x < MAP_SIZE; x++) {
        const tileType = mapData[y][x];
        const screen = worldToScreen(x, y);

        const tile = createTileElement(floorVisualType(tileType));
        tile.style.left = `${screen.x}px`;
        tile.style.top = `${screen.y}px`;
        tile.style.zIndex = String(depthIndex(x, y));

        this.floorLayer.append(tile);
      }
    }
  }

  private createTrees(): void {
    for (const [x, y] of getTreeTiles()) {
      const screen = worldToScreen(x, y);
      const tree = createTreeElement(x, y);

      tree.style.left = `${screen.x}px`;
      tree.style.top = `${screen.y}px`;
      tree.style.zIndex = String(objectDepthIndex(x, y, "tree"));

      this.objectLayer.append(tree);
    }
  }

  private createLootBoxes(): void {
    for (const box of this.loot.boxes) {
      const screen = worldToScreen(box.x, box.y);
      box.element.style.left = `${screen.x}px`;
      box.element.style.top = `${screen.y}px`;
      box.element.style.zIndex = String(objectDepthIndex(box.x, box.y, "tree"));
      this.objectLayer.append(box.element);
    }
  }

  private spawnCoinFromLoot(originX: number, originY: number): void {
    const landing = findRandomCoinLandingTile(originX, originY);
    const element = createCoinElement();
    element.classList.add("coin--jumping");

    const startScreen = worldToScreen(originX, originY);
    const endScreen = worldToScreen(landing.x, landing.y);

    element.style.left = `${startScreen.x}px`;
    element.style.top = `${startScreen.y}px`;
    element.style.zIndex = String(objectDepthIndex(landing.x, landing.y, "character"));

    const coin = this.loot.spawnCoin(landing.x, landing.y, element);
    this.objectLayer.append(coin.element);

    requestAnimationFrame(() => {
      element.style.left = `${endScreen.x}px`;
      element.style.top = `${endScreen.y}px`;
    });

    element.addEventListener(
      "transitionend",
      () => {
        element.classList.remove("coin--jumping");
      },
      { once: true },
    );
  }

  private centerMap(): void {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const bounds = getMapBounds(MAP_SIZE);

    const offsetX = viewportWidth / 2 - bounds.centerX;
    const offsetY = viewportHeight / 2 - bounds.centerY;

    this.floorLayer.style.left = `${offsetX}px`;
    this.floorLayer.style.top = `${offsetY}px`;

    this.objectLayer.style.left = `${offsetX}px`;
    this.objectLayer.style.top = `${offsetY}px`;
  }

  private loop(timestamp: number): void {
    if (this.lastTime === 0) {
      this.lastTime = timestamp;
    }

    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.simulate(dt);
    this.renderHud();

    requestAnimationFrame((time) => this.loop(time));
  }

  private simulate(dt: number): void {
    for (const player of this.players) {
      player.updateKo(dt);
    }

    for (const player of this.players) {
      if (!player.isKnockedOut()) {
        player.updateVelocity(dt, this.input);
      }
    }

    const substeps = 4;
    const subDt = dt / substeps;
    let knockout: KnockoutResult | null = null;

    for (let step = 0; step < substeps; step++) {
      for (const player of this.players) {
        if (!player.isKnockedOut()) {
          applyPlayerMovement(player, subDt);
        }
      }

      const hit = resolvePlayerPlayerCollision(this.players[0], this.players[1]);
      if (hit) {
        knockout = hit;
        break;
      }
    }

    if (knockout) {
      knockout.victim.knockOut();
    }

    for (const player of this.players) {
      if (player.isKnockedOut()) {
        continue;
      }

      for (const box of this.loot.boxes) {
        if (box.destroyed || box.coinSpawned) {
          continue;
        }

        const reach = LOOT_BOX_RADIUS + player.radius + 1.5;
        const dx = Math.abs(player.position.x - box.x);
        const dy = Math.abs(player.position.y - box.y);
        if (dx + dy > reach) {
          continue;
        }

        resolvePlayerLootCollision(player, box);

        if (box.destroyed) {
          box.coinSpawned = true;
          box.element.remove();
          this.spawnCoinFromLoot(box.x, box.y);
        }
      }
    }

    for (const player of this.players) {
      if (player.isKnockedOut()) {
        continue;
      }

      for (const coin of this.loot.coins) {
        if (!coin.collected && tryCollectCoin(player, coin.x, coin.y)) {
          coin.collected = true;
          player.coinsCollected += 1;
          coin.element.remove();
        }
      }
    }

    for (const player of this.players) {
      this.syncPlayerDom(player);
    }
  }

  private syncPlayerDom(player: Player): void {
    const screen = worldToScreen(player.position.x, player.position.y);
    const z = objectDepthIndex(player.position.x, player.position.y, "character");
    const cached = this.playerScreenCache.get(player.id);

    if (cached && cached.x === screen.x && cached.y === screen.y && cached.z === z) {
      return;
    }

    this.playerScreenCache.set(player.id, { x: screen.x, y: screen.y, z });
    player.element.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0) translate(-50%, -100%)`;
    player.element.style.zIndex = String(z);
  }

  private buildHud(): {
    coinBlue: HTMLSpanElement;
    coinOrange: HTMLSpanElement;
    koBlue: HTMLSpanElement;
    koOrange: HTMLSpanElement;
  } {
    this.hud.innerHTML = `
      <div class="hud__panel hud__panel--blue">
        <span class="hud__label">Blue</span>
        <span class="hud__coins"></span>
        <span class="hud__ko" hidden></span>
      </div>
      <div class="hud__panel hud__panel--orange">
        <span class="hud__label">Orange</span>
        <span class="hud__coins"></span>
        <span class="hud__ko" hidden></span>
      </div>
    `;

    const panels = this.hud.querySelectorAll<HTMLDivElement>(".hud__panel");
    const [bluePanel, orangePanel] = panels;

    return {
      coinBlue: bluePanel.querySelector(".hud__coins") as HTMLSpanElement,
      coinOrange: orangePanel.querySelector(".hud__coins") as HTMLSpanElement,
      koBlue: bluePanel.querySelector(".hud__ko") as HTMLSpanElement,
      koOrange: orangePanel.querySelector(".hud__ko") as HTMLSpanElement,
    };
  }

  private renderHud(): void {
    const [p1, p2] = this.players;

    this.hudCoinBlue.textContent = `🪙 ${p1.coinsCollected}`;
    this.hudCoinOrange.textContent = `🪙 ${p2.coinsCollected}`;

    this.syncKoHud(p1, this.hudKoBlue);
    this.syncKoHud(p2, this.hudKoOrange);
  }

  private syncKoHud(player: Player, element: HTMLSpanElement): void {
    if (player.isKnockedOut()) {
      element.hidden = false;
      element.textContent = `KO ${player.koTimeLeft.toFixed(1)}s`;
      return;
    }

    element.hidden = true;
  }
}
