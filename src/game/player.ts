import {
  KO_DURATION,
  PLAYER_ACCEL_SMOOTH,
  PLAYER_FRICTION,
  PLAYER_MAX_SPEED,
  PLAYER_MIN_SPEED,
  PLAYER_MASS,
  PLAYER_RADIUS,
  PLAYER_SPEED_RAMP,
} from "./constants";
import { Input } from "./input";
import {
  clampSpeed,
  easeVec2Toward,
  normalize,
  speedOf,
  zeroVec2,
} from "./physics";
import type { PlayerId, Vec2 } from "./types";
import {
  type CharacterVariant,
  createCharacterElement,
} from "./characterRenderer";

const SCREEN_DIRECTIONS: Record<string, Vec2> = {
  w: { x: -1, y: -1 },
  arrowup: { x: -1, y: -1 },
  s: { x: 1, y: 1 },
  arrowdown: { x: 1, y: 1 },
  a: { x: -1, y: 1 },
  arrowleft: { x: -1, y: 1 },
  d: { x: 1, y: -1 },
  arrowright: { x: 1, y: -1 },
};

export interface PlayerConfig {
  id: PlayerId;
  keys: string[];
  startX: number;
  startY: number;
  variant: CharacterVariant;
}

export class Player {
  readonly id: PlayerId;
  readonly keys: string[];
  readonly mass = PLAYER_MASS;
  readonly element: HTMLDivElement;

  position: Vec2;
  velocity: Vec2;
  coinsCollected = 0;
  koTimer = 0;

  private holdTime = 0;

  constructor(config: PlayerConfig) {
    this.id = config.id;
    this.keys = config.keys;
    this.position = { x: config.startX, y: config.startY };
    this.velocity = { x: 0, y: 0 };
    this.element = createCharacterElement(config.id, config.variant);
  }

  getInputDirection(input: Input): Vec2 | null {
    let dx = 0;
    let dy = 0;

    for (const key of this.keys) {
      const dir = SCREEN_DIRECTIONS[key];
      if (dir && input.isHeld(key)) {
        dx += dir.x;
        dy += dir.y;
      }
    }

    if (dx === 0 && dy === 0) {
      return null;
    }

    return normalize(dx, dy);
  }

  updateVelocity(dt: number, input: Input): void {
    if (this.isKnockedOut()) {
      return;
    }

    const direction = this.getInputDirection(input);

    if (direction) {
      this.holdTime += dt;
      const ramp = 1 - Math.exp(-this.holdTime * PLAYER_SPEED_RAMP);
      const targetSpeed = PLAYER_MAX_SPEED * ramp;
      const target = {
        x: direction.x * targetSpeed,
        y: direction.y * targetSpeed,
      };
      easeVec2Toward(this.velocity, target, PLAYER_ACCEL_SMOOTH, dt);
      clampSpeed(this.velocity, PLAYER_MAX_SPEED);
      return;
    }

    this.holdTime = 0;
    easeVec2Toward(this.velocity, { x: 0, y: 0 }, PLAYER_FRICTION, dt);

    if (speedOf(this.velocity) < PLAYER_MIN_SPEED) {
      zeroVec2(this.velocity);
    }
  }

  zeroVelocity(): void {
    zeroVec2(this.velocity);
    this.holdTime = 0;
  }

  isKnockedOut(): boolean {
    return this.koTimer > 0;
  }

  knockOut(duration = KO_DURATION): void {
    this.koTimer = duration;
    this.zeroVelocity();
    this.element.classList.add("character--ko");
  }

  updateKo(dt: number): void {
    if (this.koTimer <= 0) {
      return;
    }

    this.koTimer -= dt;
    if (this.koTimer <= 0) {
      this.koTimer = 0;
      this.element.classList.remove("character--ko");
    }
  }

  get koTimeLeft(): number {
    return Math.max(0, this.koTimer);
  }

  get radius(): number {
    return PLAYER_RADIUS;
  }
}
