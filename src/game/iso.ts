import { TILE_HEIGHT, TILE_WIDTH } from "./constants";
import type { Vec2 } from "./types";

export interface MapBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

export function worldToScreen(x: number, y: number): Vec2 {
  return {
    x: (x - y) * (TILE_WIDTH / 2),
    y: (x + y) * (TILE_HEIGHT / 2),
  };
}

export function getMapBounds(mapSize: number): MapBounds {
  const corners = [
    worldToScreen(0, 0),
    worldToScreen(mapSize - 1, 0),
    worldToScreen(0, mapSize - 1),
    worldToScreen(mapSize - 1, mapSize - 1),
  ];

  const halfW = TILE_WIDTH / 2;
  const halfH = TILE_HEIGHT / 2;
  const minX = Math.min(...corners.map((c) => c.x)) - halfW;
  const maxX = Math.max(...corners.map((c) => c.x)) + halfW;
  const minY = Math.min(...corners.map((c) => c.y)) - halfH;
  const maxY = Math.max(...corners.map((c) => c.y)) + halfH;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
  };
}

export function depthIndex(x: number, y: number): number {
  return Math.floor(x + y);
}

/** Depth sort for characters, trees, and other standing objects. */
export function objectDepthIndex(
  x: number,
  y: number,
  layer: "floor" | "character" | "tree" = "character",
): number {
  const layerBoost = layer === "tree" ? 30 : layer === "character" ? 0 : -50;
  return Math.round((x + y) * 100) + Math.round(x) + layerBoost;
}
