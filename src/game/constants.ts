export const MAP_SIZE = 30;

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;

export const CHARACTER_WIDTH = 24;
export const CHARACTER_HEIGHT = 36;

export const TREE_WIDTH = 48;
export const TREE_HEIGHT = 64;

export const LOOT_BOX_WIDTH = TILE_WIDTH;
/** Taller than a floor tile so the crate reads as a standing object. */
export const LOOT_BOX_HEIGHT = 56;

export const PLAYER_RADIUS = 0.18;
export const PLAYER_MASS = 1;
/** Larger radius used only for player-vs-player collision. */
export const PLAYER_COLLISION_RADIUS = 0.42;

/** Fraction of speed retained after bouncing off any surface or object (0–1). */
export const BOUNCE_RESTITUTION = 0.95;

/** Top speed after holding movement keys. */
export const PLAYER_MAX_SPEED = 26;
/** How quickly held input ramps toward max speed (higher = faster ramp). */
export const PLAYER_SPEED_RAMP = 1.1;
/** Smoothing when steering velocity toward the input direction. */
export const PLAYER_ACCEL_SMOOTH = 6;
/** Ease-out decay when keys are released (higher = quicker stop). */
export const PLAYER_FRICTION = 5;
/** Velocities below this are zeroed. */
export const PLAYER_MIN_SPEED = 0.04;

export const LOOT_BOX_HP = 900;
/** HP removed per unit of impact speed above the minimum impact threshold. */
export const LOOT_DAMAGE_PER_SPEED = 22;

export const LOOT_BOX_RADIUS = 0.35;
export const LOOT_BOX_COUNT = 17;
/** Minimum Manhattan distance between loot box spawns. */
export const LOOT_MIN_SPACING = 4;

/** How long a knocked-out player stays down (seconds). */
export const KO_DURATION = 5;
/** Minimum closing speed along the collision normal to allow a knockout or loot damage. */
export const KO_MIN_IMPACT = 8;
/** Minimum dot(velocity, toward-opponent) for the attacker to win a knockout. */
export const KO_MIN_CHARGE = 2.5;
