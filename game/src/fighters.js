// Flint & Frost — fighters. One job: fighter state, starting an attack,
// and the hitboxes an attack and a body occupy. No drawing, no input here.

import { GROUND_Y, MOVES, BOLT_COST } from './config.js';

export function makeFighter(def, x, dir) {
  return {
    def,
    x, y: GROUND_Y, vx: 0, vy: 0, dir,
    hp: 100, meter: 0, wins: 0,
    state: 'idle', // idle | walk | jump | attack | block | blockstun | hit | ko | win
    t: 0, // frames in the current state
    move: null, moveT: 0, hasHit: false,
    onGround: true, flash: 0,
  };
}

// Begin a move. Returns false when the move cannot start (bolt with no meter).
export function startAttack(f, name) {
  const move = MOVES[name];
  if (!move) return false;
  if (name === 'bolt' && f.meter < BOLT_COST) return false;
  if (name === 'bolt') f.meter -= BOLT_COST;
  f.state = 'attack';
  f.move = name;
  f.moveT = 0;
  f.hasHit = false;
  f.t = 0;
  f.vx = 0; // plant the feet: no sliding through the strike
  return true;
}

// The strike zone of a punch or kick while its active frames run, in stage
// coordinates. Null outside the active window, and never for a bolt.
export function attackBox(f) {
  if (f.state !== 'attack' || !f.move || f.move === 'bolt') return null;
  const move = MOVES[f.move];
  if (f.moveT < move.startup || f.moveT >= move.startup + move.active) return null;
  const reach = move.range;
  const x0 = f.dir === 1 ? f.x + 8 : f.x - 8 - reach;
  return { x0, x1: x0 + reach, y0: f.y - 98, y1: f.y - 28 };
}

// The body zone an attack or a projectile must touch to land.
export function bodyBox(f) {
  const half = f.def.width / 2;
  return { x0: f.x - half, x1: f.x + half, y0: f.y - f.def.height, y1: f.y };
}

export function boxesOverlap(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}
