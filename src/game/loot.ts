import {
  KO_MIN_IMPACT,
  LOOT_BOX_HP,
  LOOT_BOX_RADIUS,
  LOOT_DAMAGE_PER_SPEED,
} from "./constants";
import { createLootBoxElement } from "./lootRenderer";
import { getLootSpawns } from "./map";

export class LootBox {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly maxHp: number;
  readonly impactThreshold = KO_MIN_IMPACT;
  readonly element: HTMLDivElement;
  readonly hpBar: HTMLDivElement;

  hp: number;
  destroyed = false;
  coinSpawned = false;

  constructor(id: string, x: number, y: number) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.maxHp = LOOT_BOX_HP;
    this.hp = LOOT_BOX_HP;
    this.element = createLootBoxElement();
    this.hpBar = this.element.querySelector(".loot-box__hp") as HTMLDivElement;
    this.syncHpBar();
  }

  takeDamage(impactSpeed: number): void {
    if (this.destroyed) {
      return;
    }

    const effectiveSpeed = Math.max(0, impactSpeed - this.impactThreshold);
    this.hp -= effectiveSpeed * LOOT_DAMAGE_PER_SPEED;
    this.syncHpBar();

    if (this.hp <= 0) {
      this.destroyed = true;
      this.element.classList.add("loot-box--destroyed");
    }
  }

  private syncHpBar(): void {
    const pct = Math.max(0, (this.hp / this.maxHp) * 100);
    this.hpBar.style.width = `${pct}%`;
  }

  get radius(): number {
    return LOOT_BOX_RADIUS;
  }
}

export class Coin {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly element: HTMLDivElement;
  collected = false;

  constructor(id: string, x: number, y: number, element: HTMLDivElement) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.element = element;
  }
}

export class LootManager {
  readonly boxes: LootBox[] = [];
  readonly coins: Coin[] = [];
  private coinCounter = 0;

  constructor() {
    for (const [index, [x, y]] of getLootSpawns().entries()) {
      this.boxes.push(new LootBox(`loot-${index}`, x, y));
    }
  }

  spawnCoin(x: number, y: number, element: HTMLDivElement): Coin {
    const coin = new Coin(`coin-${this.coinCounter++}`, x, y, element);
    this.coins.push(coin);
    return coin;
  }

  activeBoxes(): LootBox[] {
    return this.boxes.filter((box) => !box.destroyed);
  }

  activeCoins(): Coin[] {
    return this.coins.filter((coin) => !coin.collected);
  }
}
