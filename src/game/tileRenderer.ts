import type { FloorTileType, TileType } from "./types";

const FLOOR_TILES: FloorTileType[] = ["grass", "sand", "dirt", "moss"];

export function isFloorTile(tile: TileType): tile is FloorTileType {
  return FLOOR_TILES.includes(tile as FloorTileType);
}

/** Floor layer visual for a map cell (trees draw moss underneath). */
export function floorVisualType(tile: TileType): FloorTileType | "obstructed" {
  if (tile === "obstructed") {
    return "obstructed";
  }
  if (tile === "tree") {
    return "moss";
  }
  return isFloorTile(tile) ? tile : "grass";
}

export function createTileElement(tileType: FloorTileType | "obstructed"): HTMLDivElement {
  const tile = document.createElement("div");
  tile.className = `tile tile--${tileType}`;
  return tile;
}
