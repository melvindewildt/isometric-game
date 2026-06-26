import type { Vec2 } from "./types";

export function vec2(x = 0, y = 0): Vec2 {
  return { x, y };
}

export function copyVec2(v: Vec2): Vec2 {
  return { x: v.x, y: v.y };
}

export function zeroVec2(v: Vec2): void {
  v.x = 0;
  v.y = 0;
}

export function hypot(x: number, y: number): number {
  return Math.hypot(x, y);
}

export function speedOf(v: Vec2): number {
  return hypot(v.x, v.y);
}

export function normalize(x: number, y: number): Vec2 {
  const len = hypot(x, y);
  if (len === 0) {
    return { x: 0, y: 0 };
  }
  return { x: x / len, y: y / len };
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function scaleVec2(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s };
}

export function clampSpeed(v: Vec2, maxSpeed: number): void {
  const speed = speedOf(v);
  if (speed > maxSpeed) {
    const scale = maxSpeed / speed;
    v.x *= scale;
    v.y *= scale;
  }
}

/** Exponential ease toward a target — used for buttery accel/decel. */
export function easeToward(current: number, target: number, rate: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

export function easeVec2Toward(current: Vec2, target: Vec2, rate: number, dt: number): void {
  current.x = easeToward(current.x, target.x, rate, dt);
  current.y = easeToward(current.y, target.y, rate, dt);
}

/**
 * 1D elastic collision along a normal (conserves momentum: m1*v1 + m2*v2).
 * Returns [newV1, newV2] velocity components along the normal.
 */
export function elasticAlongNormal(
  v1: number,
  v2: number,
  m1: number,
  m2: number,
): [number, number] {
  const newV1 = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
  const newV2 = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
  return [newV1, newV2];
}

export function reflectVelocity(v: Vec2, normal: Vec2, restitution: number): void {
  const vn = dot(v, normal);
  if (vn >= 0) {
    return;
  }

  const bounce = 1 + restitution;
  v.x -= bounce * vn * normal.x;
  v.y -= bounce * vn * normal.y;
}

export function boostVelocity(v: Vec2, multiplier: number): void {
  v.x *= multiplier;
  v.y *= multiplier;
}

export function distanceSq(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}
