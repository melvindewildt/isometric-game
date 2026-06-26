import {
  BOUNCE_RESTITUTION,
  KO_MIN_CHARGE,
  KO_MIN_IMPACT,
  LOOT_BOX_RADIUS,
  PLAYER_COLLISION_RADIUS,
  PLAYER_RADIUS,
} from "./constants";
import {
  distanceSq,
  dot,
  normalize,
  reflectVelocity,
} from "./physics";
import type { Player } from "./player";
import type { LootBox } from "./loot";

export interface KnockoutResult {
  attacker: Player;
  victim: Player;
}

export function circlesOverlap(
  ax: number,
  ay: number,
  ar: number,
  bx: number,
  by: number,
  br: number,
): boolean {
  const r = ar + br;
  return distanceSq(ax, ay, bx, by) < r * r;
}

/** How directly a player is charging toward another (dot of velocity & toward-target). */
export function collisionCourseScore(player: Player, target: Player): number {
  const dx = target.position.x - player.position.x;
  const dy = target.position.y - player.position.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) {
    return 0;
  }

  const toTarget = normalize(dx, dy);
  return dot(player.velocity, toTarget);
}

function determineKnockout(
  a: Player,
  b: Player,
  closingSpeed: number,
  chargeA: number,
  chargeB: number,
): KnockoutResult | null {
  if (a.isKnockedOut() || b.isKnockedOut()) {
    return null;
  }

  if (closingSpeed < KO_MIN_IMPACT) {
    return null;
  }

  const bestCharge = Math.max(chargeA, chargeB);

  if (bestCharge < KO_MIN_CHARGE) {
    return null;
  }

  if (chargeA > chargeB) {
    return { attacker: a, victim: b };
  }

  if (chargeB > chargeA) {
    return { attacker: b, victim: a };
  }

  return null;
}

export function resolvePlayerPlayerCollision(a: Player, b: Player): KnockoutResult | null {
  const dx = b.position.x - a.position.x;
  const dy = b.position.y - a.position.y;
  const dist = Math.hypot(dx, dy);
  const minDist = PLAYER_COLLISION_RADIUS * 2;

  if (dist === 0 || dist >= minDist) {
    return null;
  }

  const normal = normalize(dx, dy);

  const relVx = a.velocity.x - b.velocity.x;
  const relVy = a.velocity.y - b.velocity.y;
  const closingSpeed = relVx * normal.x + relVy * normal.y;
  const chargeA = collisionCourseScore(a, b);
  const chargeB = collisionCourseScore(b, a);

  reflectVelocity(a.velocity, { x: -normal.x, y: -normal.y }, BOUNCE_RESTITUTION);
  reflectVelocity(b.velocity, normal, BOUNCE_RESTITUTION);

  const overlap = minDist - dist;
  a.position.x -= normal.x * overlap * 0.5;
  a.position.y -= normal.y * overlap * 0.5;
  b.position.x += normal.x * overlap * 0.5;
  b.position.y += normal.y * overlap * 0.5;

  return determineKnockout(a, b, closingSpeed, chargeA, chargeB);
}

export function resolvePlayerLootCollision(player: Player, loot: LootBox): boolean {
  if (loot.destroyed || player.isKnockedOut()) {
    return false;
  }

  const dx = player.position.x - loot.x;
  const dy = player.position.y - loot.y;
  const dist = Math.hypot(dx, dy);
  const minDist = PLAYER_RADIUS + LOOT_BOX_RADIUS;

  if (dist >= minDist) {
    return false;
  }

  const toLoot = normalize(loot.x - player.position.x, loot.y - player.position.y);
  const impactSpeed = dot(player.velocity, toLoot);

  if (impactSpeed >= KO_MIN_IMPACT) {
    loot.takeDamage(impactSpeed);
  }

  if (dist > 0.001) {
    const surfaceNormal = normalize(dx, dy);
    reflectVelocity(player.velocity, surfaceNormal, BOUNCE_RESTITUTION);

    const overlap = minDist - dist;
    player.position.x += surfaceNormal.x * overlap;
    player.position.y += surfaceNormal.y * overlap;
  }

  return true;
}
