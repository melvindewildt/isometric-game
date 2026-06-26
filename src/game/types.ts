export type FloorTileType = "grass" | "sand" | "dirt" | "moss";

export type TileType = FloorTileType | "obstructed" | "tree";

export interface Vec2 {
  x: number;
  y: number;
}

export type PlayerId = "player1" | "player2";

export interface LootBoxState {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
}

export interface CoinState {
  id: string;
  x: number;
  y: number;
  collected: boolean;
}
