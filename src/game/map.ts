import { MAP_SIZE, LOOT_BOX_COUNT, LOOT_MIN_SPACING } from "./constants";
import type { TileType, Vec2 } from "./types";

function rect(x1: number, y1: number, x2: number, y2: number): [number, number][] {
  const tiles: [number, number][] = [];
  for (let y = y1; y <= y2; y++) {
    for (let x = x1; x <= x2; x++) {
      tiles.push([x, y]);
    }
  }
  return tiles;
}

function inBounds(x: number, y: number): boolean {
  return x > 0 && y > 0 && x < MAP_SIZE - 1 && y < MAP_SIZE - 1;
}

function scatter(
  coords: [number, number][],
  skip: Set<string>,
): [number, number][] {
  return coords.filter(([x, y]) => inBounds(x, y) && !skip.has(`${x},${y}`));
}

const PLAYER_SPAWN_ZONES: [number, number][] = [
  ...rect(3, 3, 9, 9),
  ...rect(20, 20, 26, 26),
];

const PROTECTED_TILES = new Set(
  PLAYER_SPAWN_ZONES.map(([x, y]) => `${x},${y}`),
);

function isFloorTile(tile: TileType): boolean {
  return tile !== "obstructed" && tile !== "tree";
}

function isInSpawnZone(x: number, y: number): boolean {
  return PLAYER_SPAWN_ZONES.some(([sx, sy]) => sx === x && sy === y);
}

function manhattan(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateLootSpawns(tiles: TileType[][]): [number, number][] {
  const candidates: [number, number][] = [];

  for (let y = 1; y < MAP_SIZE - 1; y++) {
    for (let x = 1; x < MAP_SIZE - 1; x++) {
      if (isFloorTile(tiles[y][x]) && !isInSpawnZone(x, y)) {
        candidates.push([x, y]);
      }
    }
  }

  const spawns: [number, number][] = [];

  for (const [x, y] of shuffle(candidates)) {
    if (spawns.length >= LOOT_BOX_COUNT) {
      break;
    }

    const tooClose = spawns.some(
      ([sx, sy]) => manhattan(x, y, sx, sy) < LOOT_MIN_SPACING,
    );
    if (tooClose) {
      continue;
    }

    spawns.push([x, y]);
  }

  return spawns;
}

/** Sparse rock clusters — kept away from loot corridors. */
const ROCK_OBSTACLES: [number, number][] = scatter(
  [
    // Northwest mesa
    ...rect(3, 3, 4, 4),
    [5, 3],
    [3, 5],

    // Northeast outcrop
    ...rect(25, 3, 26, 4),
    [24, 3],
    [27, 5],

    // Southwest stones
    ...rect(3, 25, 4, 26),
    [5, 27],
    [3, 24],

    // Southeast stones
    ...rect(25, 25, 26, 26),
    [27, 24],
    [24, 27],

    // Off-trail boulders
    [10, 10],
    [19, 10],
    [10, 19],
    [19, 19],
    [7, 7],
    [22, 7],
    [7, 22],
    [22, 22],
    [11, 17],
    [17, 11],
  ],
  PROTECTED_TILES,
);

/** Corner forests — decorative density without blocking highways. */
const TREE_CLUSTERS: [number, number][] = scatter(
  [
    // Northwest woods
    ...rect(2, 2, 5, 5),
    [6, 2],
    [2, 6],

    // Northeast woods
    ...rect(24, 2, 27, 5),
    [23, 3],
    [28, 4],

    // Southwest grove
    ...rect(2, 24, 5, 27),
    [6, 26],
    [3, 23],

    // Southeast grove
    ...rect(24, 24, 27, 27),
    [23, 25],
    [28, 26],

    // Small off-path copses
    ...rect(9, 3, 10, 4),
    ...rect(19, 3, 20, 4),
    ...rect(9, 25, 10, 26),
    ...rect(19, 25, 20, 26),
    [6, 10],
    [23, 10],
    [6, 19],
    [23, 19],
  ],
  PROTECTED_TILES,
);

const SAND_PATCHES: [number, number][] = scatter(
  [
    ...rect(2, 7, 5, 9),
    ...rect(24, 7, 27, 9),
    ...rect(2, 20, 5, 22),
    ...rect(24, 20, 27, 22),
  ],
  PROTECTED_TILES,
);

const DIRT_PATHS: [number, number][] = [
  ...rect(12, 6, 16, 24),
  ...rect(6, 12, 24, 16),
  ...rect(5, 5, 11, 11),
  ...rect(18, 18, 24, 24),
];

const MOSS_PATCHES: [number, number][] = scatter(
  [
    ...rect(8, 8, 9, 9),
    ...rect(20, 8, 21, 9),
    ...rect(8, 20, 9, 21),
    ...rect(20, 20, 21, 21),
    [7, 12],
    [22, 12],
    [7, 17],
    [22, 17],
  ],
  PROTECTED_TILES,
);

function createMapData(): {
  tiles: TileType[][];
  lootSpawns: [number, number][];
} {
  const tiles: TileType[][] = [];

  for (let y = 0; y < MAP_SIZE; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < MAP_SIZE; x++) {
      const isBorder =
        x === 0 || y === 0 || x === MAP_SIZE - 1 || y === MAP_SIZE - 1;
      row.push(isBorder ? "obstructed" : "grass");
    }
    tiles.push(row);
  }

  for (const [x, y] of SAND_PATCHES) {
    tiles[y][x] = "sand";
  }

  for (const [x, y] of DIRT_PATHS) {
    if (tiles[y][x] !== "obstructed") {
      tiles[y][x] = "dirt";
    }
  }

  for (const [x, y] of MOSS_PATCHES) {
    if (tiles[y][x] === "grass" || tiles[y][x] === "sand") {
      tiles[y][x] = "moss";
    }
  }

  for (const [x, y] of ROCK_OBSTACLES) {
    tiles[y][x] = "obstructed";
  }

  for (const [x, y] of TREE_CLUSTERS) {
    tiles[y][x] = "tree";
  }

  const lootSpawns = generateLootSpawns(tiles);

  for (const [x, y] of lootSpawns) {
    tiles[y][x] = "dirt";
  }

  return { tiles, lootSpawns };
}

const { tiles: mapData, lootSpawns: LOOT_SPAWNS } = (() => {
  const result = createMapData();
  return { tiles: result.tiles, lootSpawns: result.lootSpawns };
})();

export function getTile(x: number, y: number): TileType | null {
  if (x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE) {
    return null;
  }
  return mapData[y][x];
}

export function isWalkable(x: number, y: number): boolean {
  const tile = getTile(x, y);
  return tile !== null && tile !== "obstructed" && tile !== "tree";
}

export function getMapData(): readonly (readonly TileType[])[] {
  return mapData;
}

export function getLootSpawns(): readonly [number, number][] {
  return LOOT_SPAWNS;
}

export function getTreeTiles(): [number, number][] {
  return TREE_CLUSTERS;
}

/** Pick a walkable tile 1–2 steps from origin for a coin to land on. */
export function findRandomCoinLandingTile(
  originX: number,
  originY: number,
): { x: number; y: number } {
  const candidates: [number, number][] = [];

  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx === 0 && dy === 0) {
        continue;
      }

      const dist = Math.abs(dx) + Math.abs(dy);
      if (dist < 1 || dist > 2) {
        continue;
      }

      const x = originX + dx;
      const y = originY + dy;
      if (isWalkable(x, y)) {
        candidates.push([x, y]);
      }
    }
  }

  if (candidates.length === 0) {
    return { x: originX, y: originY };
  }

  const [x, y] = candidates[Math.floor(Math.random() * candidates.length)];
  return { x, y };
}

/** Isometric tile footprint: rhombus centered on integer grid coords. */
export function circleOverlapsTileDiamond(
  cx: number,
  cy: number,
  radius: number,
  tx: number,
  ty: number,
): boolean {
  const dx = Math.abs(cx - tx);
  const dy = Math.abs(cy - ty);
  return dx + dy <= 0.5 + radius;
}

export function isPositionWalkable(
  cx: number,
  cy: number,
  radius: number,
): boolean {
  const minTx = Math.floor(cx - 0.5 - radius);
  const maxTx = Math.ceil(cx + 0.5 + radius);
  const minTy = Math.floor(cy - 0.5 - radius);
  const maxTy = Math.ceil(cy + 0.5 + radius);

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      if (!circleOverlapsTileDiamond(cx, cy, radius, tx, ty)) {
        continue;
      }

      if (!isWalkable(tx, ty)) {
        return false;
      }
    }
  }

  return true;
}

/** Outward-facing normal for bouncing off obstructed isometric tiles. */
export function getObstructionBounceNormal(
  cx: number,
  cy: number,
  radius: number,
): Vec2 | null {
  const minTx = Math.floor(cx - 0.5 - radius);
  const maxTx = Math.ceil(cx + 0.5 + radius);
  const minTy = Math.floor(cy - 0.5 - radius);
  const maxTy = Math.ceil(cy + 0.5 + radius);

  let bestNormal: Vec2 | null = null;
  let deepestPenetration = 0;

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      if (isWalkable(tx, ty)) {
        continue;
      }

      if (!circleOverlapsTileDiamond(cx, cy, radius, tx, ty)) {
        continue;
      }

      const dx = cx - tx;
      const dy = cy - ty;
      const penetration = 0.5 + radius - (Math.abs(dx) + Math.abs(dy));

      if (penetration > deepestPenetration) {
        deepestPenetration = penetration;
        const nx = dx === 0 ? 0 : Math.sign(dx);
        const ny = dy === 0 ? 0 : Math.sign(dy);
        const len = Math.hypot(nx, ny) || 1;
        bestNormal = { x: nx / len, y: ny / len };
      }
    }
  }

  return bestNormal;
}

/** Nudge a position out of obstructed tiles after a bounce. */
export function resolveObstructionOverlap(
  cx: number,
  cy: number,
  radius: number,
  normal?: Vec2 | null,
): Vec2 {
  let x = cx;
  let y = cy;

  for (let i = 0; i < 3; i++) {
    const bounceNormal = normal ?? getObstructionBounceNormal(x, y, radius);
    if (!bounceNormal) {
      break;
    }
    x += bounceNormal.x * 0.05;
    y += bounceNormal.y * 0.05;
    normal = null;
  }

  return { x, y };
}
