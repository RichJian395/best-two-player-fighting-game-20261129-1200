// Flint & Frost — bootstrap. One job: wire the canvas, the loop and the
// input together, and pose the game for screenshots when ?shot= is given.

import { KEYS, FIGHTER_DEFS } from './config.js';
import { initInput, isDown, wasPressed, endInputFrame } from './input.js';
import { createMatch, update } from './engine.js';
import { draw } from './render.js';
import { initAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const match = createMatch([FIGHTER_DEFS.flint, FIGHTER_DEFS.frost]);
initInput();
window.addEventListener('keydown', initAudio);
window.addEventListener('mousedown', initAudio);

function readFighterKeys(which) {
  const k = KEYS[which];
  return {
    left: isDown(k.left),
    right: isDown(k.right),
    jump: wasPressed(k.jump),
    block: isDown(k.block),
    punch: wasPressed(k.punch),
    kick: wasPressed(k.kick),
    bolt: wasPressed(k.bolt),
  };
}

// Screenshot poses: fixed, readable scenes of the game itself, so the
// cover and the other shots each show the fight at its best. Posed scenes
// never advance: they render the same frame every time.
function applyShot(shot) {
  const m = match;
  if (shot === 'start') {
    m.phase = 'title';
    return true;
  }
  if (shot === 'fight') {
    m.phase = 'fight';
    m.p1.x = 390; m.p1.hp = 62; m.p1.meter = 55;
    m.p2.x = 570; m.p2.hp = 71; m.p2.meter = 40;
    m.p1.state = 'attack'; m.p1.move = 'punch'; m.p1.moveT = 4; m.p1.dir = 1;
    m.p2.state = 'hit'; m.p2.t = 3; m.p2.dir = -1; m.p2.flash = 0;
    m.p2.lastHitstun = 12;
    m.projectiles = [{ x: 660, y: 398, vx: 7, owner: m.p1, damage: 7, hitstun: 14, blockstun: 9, color: m.p1.def.boltColor, life: 120 }];
    m.particles = [
      { x: 545, y: 400, vx: 2, vy: -2, life: 20, maxLife: 24, color: '#ff7a1a', size: 4 },
      { x: 555, y: 390, vx: -2, vy: -3, life: 18, maxLife: 24, color: '#fde68a', size: 3 },
      { x: 535, y: 410, vx: 1, vy: -1, life: 16, maxLife: 24, color: '#fdba74', size: 3 },
    ];
    m.timer = 43 * 60;
    return true;
  }
  if (shot === 'special') {
    m.phase = 'fight';
    m.p1.x = 340; m.p1.hp = 100; m.p1.meter = 40;
    m.p2.x = 660; m.p2.hp = 34; m.p2.meter = 80;
    m.p1.state = 'attack'; m.p1.move = 'bolt'; m.p1.moveT = 9; m.p1.dir = 1; m.p1.hasHit = true;
    m.p2.state = 'hit'; m.p2.t = 5; m.p2.dir = -1; m.p2.flash = 0;
    m.p2.lastHitstun = 14;
    m.projectiles = [{ x: 590, y: 398, vx: 7, owner: m.p1, damage: 7, hitstun: 14, blockstun: 9, color: m.p1.def.boltColor, life: 120 }];
    m.particles = [
      { x: 620, y: 395, vx: 3, vy: -2, life: 20, maxLife: 24, color: '#ff7a1a', size: 5 },
      { x: 630, y: 405, vx: -2, vy: -3, life: 18, maxLife: 24, color: '#fde68a', size: 4 },
      { x: 610, y: 385, vx: 2, vy: -1, life: 16, maxLife: 24, color: '#ffb347', size: 3 },
    ];
    m.timer = 31 * 60;
    return true;
  }
  if (shot === 'ko') {
    m.phase = 'matchEnd';
    m.phaseT = 40;
    m.p1.wins = 2; m.p2.wins = 0;
    m.p1.x = 420; m.p1.hp = 48; m.p1.state = 'win'; m.p1.dir = 1;
    m.p2.x = 620; m.p2.hp = 0; m.p2.state = 'ko'; m.p2.dir = -1;
    m.winner = m.p1;
    m.roundWinner = m.p1;
    m.timer = 0;
    return true;
  }
  return false;
}

const params = new URLSearchParams(window.location.search);
const posed = applyShot(params.get('shot'));

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  last = now;
  if (!posed) {
    update(match, {
      p1: readFighterKeys('p1'),
      p2: readFighterKeys('p2'),
      start: wasPressed('Enter'),
      restart: wasPressed('KeyR'),
    }, sfx);
  }
  draw(ctx, match);
  endInputFrame();
}
requestAnimationFrame(frame);
