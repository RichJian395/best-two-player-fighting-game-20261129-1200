// Flint & Frost — shared constants: arena, fighters, moves and controls.
// One job: the numbers every other module agrees on.

export const W = 960;
export const H = 540;
export const GROUND_Y = 470;
export const GRAVITY = 0.7;
export const WALK_SPEED = 3.2;
export const JUMP_VELOCITY = -13;
export const ROUND_TIME = 60; // seconds per round
export const ROUNDS_TO_WIN = 2;

// A move: frames of startup / active / recovery, reach in pixels, damage,
// stun on hit / on block, meter gained on hit, forward lunge during startup.
export const MOVES = {
  punch: { startup: 3, active: 3, recovery: 7, range: 62, damage: 5, hitstun: 12, blockstun: 8, meter: 8, lunge: 2.0, speed: 0 },
  kick: { startup: 6, active: 4, recovery: 11, range: 88, damage: 8, hitstun: 16, blockstun: 10, meter: 12, lunge: 3.0, speed: 0 },
  bolt: { startup: 8, active: 2, recovery: 13, range: 0, damage: 7, hitstun: 14, blockstun: 9, meter: -25, lunge: 0, speed: 7 },
};
export const BOLT_COST = 25;

// Keyboard layout. Player 1 on the left hand, Player 2 on the arrows.
export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', bolt: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL', bolt: 'KeyO' },
};

// The two fighters: distinct silhouettes, colours and names. All original.
export const FIGHTER_DEFS = {
  flint: {
    id: 'flint', name: 'FLINT', title: 'the Ember Brawler',
    color: '#ff7a1a', dark: '#b34700', light: '#fdba74', skin: '#f2c89b',
    height: 112, width: 44, boltColor: '#ffb347', boltName: 'Emberbolt',
  },
  frost: {
    id: 'frost', name: 'FROST', title: 'the Glacial Striker',
    color: '#22d3ee', dark: '#0e7490', light: '#a5f3fc', skin: '#dbeafe',
    height: 102, width: 40, boltColor: '#7dd3fc', boltName: 'Icebolt',
  },
};
