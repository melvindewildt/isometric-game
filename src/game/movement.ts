import { BOUNCE_RESTITUTION } from "./constants";
import {
  getObstructionBounceNormal,
  isPositionWalkable,
  resolveObstructionOverlap,
} from "./map";
import type { Player } from "./player";
import { circlesOverlap } from "./collision";
import { reflectVelocity, speedOf } from "./physics";

export function applyPlayerMovement(player: Player, dt: number): void {
  if (player.velocity.x === 0 && player.velocity.y === 0) {
    return;
  }

  const startX = player.position.x;
  const startY = player.position.y;
  const nextX = startX + player.velocity.x * dt;
  const nextY = startY + player.velocity.y * dt;

  if (isPositionWalkable(nextX, nextY, player.radius)) {
    player.position.x = nextX;
    player.position.y = nextY;
    return;
  }

  const normal =
    getObstructionBounceNormal(nextX, nextY, player.radius) ??
    getObstructionBounceNormal(startX, startY, player.radius);

  if (!normal) {
    const speed = speedOf(player.velocity);
    if (speed > 0) {
      player.velocity.x *= -BOUNCE_RESTITUTION;
      player.velocity.y *= -BOUNCE_RESTITUTION;
    }
    return;
  }

  reflectVelocity(player.velocity, normal, BOUNCE_RESTITUTION);

  const resolved = resolveObstructionOverlap(startX, startY, player.radius, normal);
  player.position.x = resolved.x;
  player.position.y = resolved.y;
}

export function tryCollectCoin(
  player: Player,
  coinX: number,
  coinY: number,
): boolean {
  return circlesOverlap(
    player.position.x,
    player.position.y,
    player.radius,
    coinX,
    coinY,
    0.3,
  );
}
