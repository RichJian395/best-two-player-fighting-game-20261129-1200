// Flint & Frost — the fight itself. One job: phases, movement, attacks,
// projectiles, particles, rounds and the timer. It reads input, it never
// draws, and it reports sound events through the sfx callback it is given.

import { W, GROUND_Y, GRAVITY, WALK_SPEED, JUMP_VELOCITY, MOVES, ROUND_TIME, ROUNDS_TO_WIN } from './config.js';
import { makeFighter, startAttack, attackBox, bodyBox, boxesOverlap } from './fighters.js';

const INTRO_FRAMES = 100;
const ROUND_END_FRAMES = 130;

export function createMatch(defs) {
  return {
    p1: makeFighter(defs[0], 300, 1),
    p2: makeFighter(defs[1], 660, -1),
    projectiles: [],
    particles: [],
    round: 1,
    phase: 'title', // title | intro | fight | roundEnd | matchEnd
    phaseT: 0,
    timer: ROUND_TIME * 60,
    roundWinner: null,
    winner: null,
    hitStop: 0,
    shake: 0,
    frame: 0,
  };
}

function resetPositions(m) {
  m.p1.x = 300; m.p1.y = GROUND_Y; m.p1.vx = 0; m.p1.vy = 0; m.p1.dir = 1;
  m.p1.hp = 100; m.p1.meter = 0; m.p1.state = 'idle'; m.p1.t = 0;
  m.p1.move = null; m.p1.onGround = true; m.p1.flash = 0;
  m.p2.x = 660; m.p2.y = GROUND_Y; m.p2.vx = 0; m.p2.vy = 0; m.p2.dir = -1;
  m.p2.hp = 100; m.p2.meter = 0; m.p2.state = 'idle'; m.p2.t = 0;
  m.p2.move = null; m.p2.onGround = true; m.p2.flash = 0;
  m.projectiles = [];
  m.particles = [];
  m.timer = ROUND_TIME * 60;
  m.roundWinner = null;
}

export function startMatch(m) {
  m.p1.wins = 0;
  m.p2.wins = 0;
  m.round = 1;
  m.winner = null;
  resetPositions(m);
  m.phase = 'intro';
  m.phaseT = 0;
}

function burst(m, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.8);
    m.particles.push({
      x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 1,
      life: 14 + Math.floor(Math.random() * 10), maxLife: 24, color, size: 2 + Math.random() * 3,
    });
  }
}

function dust(m, x, y) {
  for (let i = 0; i < 5; i++) {
    m.particles.push({
      x: x + (Math.random() - 0.5) * 30, y: y - 2,
      vx: (Math.random() - 0.5) * 2, vy: -0.5 - Math.random(),
      life: 12, maxLife: 12, color: '#9c8e7a', size: 2 + Math.random() * 2,
    });
  }
}

// Resolve one landed strike. Returns true when it connected.
function landHit(m, attacker, defender, move, sfx) {
  const blocking = defender.state === 'block' && defender.dir === -attacker.dir;
  if (blocking) {
    defender.hp = Math.max(1, defender.hp - 1);
    defender.state = 'blockstun';
    defender.t = 0;
    defender.vx = attacker.dir * 2.5;
    burst(m, defender.x + attacker.dir * -20, defender.y - 70, '#93c5fd', 5, 3);
    sfx('block');
    return true;
  }
  defender.hp = Math.max(0, defender.hp - move.damage);
  defender.state = 'hit';
  defender.t = 0;
  defender.move = null;
  defender.vx = attacker.dir * (move.damage >= 8 ? 5 : 3.5);
  defender.vy = 0;
  defender.flash = 6;
  attacker.meter = Math.min(100, attacker.meter + move.meter);
  defender.meter = Math.min(100, defender.meter + 4);
  m.hitStop = move.damage >= 8 ? 5 : 4;
  m.shake = move.damage >= 8 ? 6 : 3;
  burst(m, defender.x, defender.y - 70, attacker.def.color, 9, 5);
  sfx(move.damage >= 8 ? 'kick' : 'punch');
  if (defender.hp <= 0) endRound(m, attacker, sfx);
  return true;
}

function endRound(m, winner, sfx) {
  if (m.phase !== 'fight') return;
  winner.wins += 1;
  winner.state = 'win';
  winner.t = 0;
  const loser = winner === m.p1 ? m.p2 : m.p1;
  loser.state = 'ko';
  loser.t = 0;
  loser.vx = 0;
  m.roundWinner = winner;
  m.phase = 'roundEnd';
  m.phaseT = 0;
  m.projectiles = [];
  sfx('ko');
}

function nextRoundOrEnd(m, sfx) {
  if (m.roundWinner.wins >= ROUNDS_TO_WIN) {
    m.winner = m.roundWinner;
    m.phase = 'matchEnd';
    m.phaseT = 0;
    return;
  }
  m.round += 1;
  resetPositions(m);
  m.phase = 'intro';
  m.phaseT = 0;
  sfx('round');
}

function updateFighter(m, f, foe, keys, sfx) {
  if (f.flash > 0) f.flash -= 1;
  if (f.state === 'ko' || f.state === 'win') { f.t += 1; return; }

  // Face the foe whenever standing free.
  if ((f.state === 'idle' || f.state === 'walk' || f.state === 'block') && f.onGround) {
    f.dir = foe.x >= f.x ? 1 : -1;
  }

  if (f.state === 'hit') {
    f.t += 1;
    f.x += f.vx;
    f.vx *= 0.86;
    if (f.t >= (f.lastHitstun || 12)) { f.state = 'idle'; f.t = 0; f.vx = 0; }
    return;
  }
  if (f.state === 'blockstun') {
    f.t += 1;
    f.x += f.vx;
    f.vx *= 0.86;
    if (f.t >= 8) { f.state = 'idle'; f.t = 0; f.vx = 0; }
    return;
  }
  if (f.state === 'attack') {
    const move = MOVES[f.move];
    f.moveT += 1;
    f.t += 1;
    // Lunge forward through the startup, then plant.
    if (f.moveT <= move.startup) f.x += f.dir * move.lunge;
    // The bolt leaves the hand as its active frames begin.
    if (f.move === 'bolt' && f.moveT === move.startup && !f.hasHit) {
      f.hasHit = true;
      m.projectiles.push({
        x: f.x + f.dir * 34, y: f.y - 72, vx: f.dir * move.speed,
        owner: f, damage: move.damage, hitstun: move.hitstun, blockstun: move.blockstun,
        color: f.def.boltColor, life: 120,
      });
      sfx('bolt');
    }
    // A strike lands once, the first frame its box touches the foe.
    if (f.move !== 'bolt' && !f.hasHit) {
      const box = attackBox(f);
      if (box && boxesOverlap(box, bodyBox(foe))) {
        f.hasHit = true;
        foe.lastHitstun = move.hitstun;
        landHit(m, f, foe, move, sfx);
      }
    }
    if (f.moveT >= move.startup + move.active + move.recovery) {
      f.state = 'idle';
      f.t = 0;
      f.move = null;
    }
    applyGravity(f);
    return;
  }

  // Free on the ground: walk, jump, block, or start a move.
  const wantLeft = keys.left ? -1 : 0;
  const wantRight = keys.right ? 1 : 0;
  const walk = wantLeft + wantRight;
  if (keys.block && f.onGround) {
    f.state = 'block';
    f.vx = 0;
  } else if (walk !== 0 && f.onGround) {
    f.state = 'walk';
    f.vx = walk * WALK_SPEED;
  } else if (f.onGround) {
    f.state = 'idle';
    f.vx = 0;
  }
  if (keys.jump && f.onGround) {
    f.vy = JUMP_VELOCITY;
    f.onGround = false;
    f.state = 'jump';
    sfx('jump');
  }
  if (f.onGround && f.state !== 'block') {
    if (keys.punch) startAttack(f, 'punch');
    else if (keys.kick) startAttack(f, 'kick');
    else if (keys.bolt) startAttack(f, 'bolt');
  }
  applyGravity(f);
  f.t += 1;
}

function applyGravity(f) {
  if (!f.onGround) {
    f.vy += GRAVITY;
    f.y += f.vy;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      f.onGround = true;
      if (f.state === 'jump') f.state = 'idle';
    }
  }
  f.x += f.vx;
  // Walk velocity is applied by the caller through vx; keep the arena bounds.
  if (f.x < 44) f.x = 44;
  if (f.x > W - 44) f.x = W - 44;
}

function separate(m) {
  const a = m.p1;
  const b = m.p2;
  const minGap = 40;
  const overlap = minGap - Math.abs(a.x - b.x);
  if (overlap > 0 && a.onGround && b.onGround) {
    const push = overlap / 2;
    if (a.x < b.x) { a.x -= push; b.x += push; } else { a.x += push; b.x -= push; }
  }
}

function updateProjectiles(m, sfx) {
  for (const p of m.projectiles) {
    p.x += p.vx;
    p.life -= 1;
    if (Math.random() < 0.6) {
      m.particles.push({
        x: p.x, y: p.y, vx: (Math.random() - 0.5), vy: (Math.random() - 0.5),
        life: 8, maxLife: 8, color: p.color, size: 2,
      });
    }
    const foe = p.owner === m.p1 ? m.p2 : m.p1;
    if (foe.state !== 'ko' && Math.abs(p.x - foe.x) < 24 && p.y > foe.y - foe.def.height && p.y < foe.y) {
      foe.lastHitstun = p.hitstun;
      landHit(m, p.owner, foe, { damage: p.damage, hitstun: p.hitstun, blockstun: p.blockstun, meter: 10 }, sfx);
      p.life = 0;
    }
  }
  m.projectiles = m.projectiles.filter((p) => p.life > 0 && p.x > -20 && p.x < W + 20);
}

function updateParticles(m) {
  for (const p of m.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.life -= 1;
  }
  m.particles = m.particles.filter((p) => p.life > 0);
}

// input: { p1, p2, start, restart } — each fighter's keys, plus UI keys.
// sfx: (name) => void.
export function update(m, input, sfx) {
  m.frame += 1;
  if (m.shake > 0) m.shake *= 0.85;
  if (m.shake < 0.3) m.shake = 0;

  if (m.phase === 'title') {
    if (input.start) { startMatch(m); sfx('round'); }
    updateParticles(m);
    return;
  }
  if (m.phase === 'intro') {
    m.phaseT += 1;
    if (m.phaseT >= INTRO_FRAMES) { m.phase = 'fight'; m.phaseT = 0; }
    updateParticles(m);
    return;
  }
  if (m.phase === 'roundEnd') {
    m.phaseT += 1;
    updateParticles(m);
    if (m.phaseT >= ROUND_END_FRAMES) nextRoundOrEnd(m, sfx);
    return;
  }
  if (m.phase === 'matchEnd') {
    m.phaseT += 1;
    updateParticles(m);
    if (input.restart) startMatch(m);
    return;
  }

  // Fight phase.
  if (m.hitStop > 0) {
    m.hitStop -= 1;
    return;
  }
  m.timer -= 1;
  if (m.timer <= 0) {
    if (m.p1.hp === m.p2.hp) {
      // A drawn round is replayed, no win either way.
      resetPositions(m);
      m.phase = 'intro';
      m.phaseT = 0;
    } else {
      endRound(m, m.p1.hp > m.p2.hp ? m.p1 : m.p2, sfx);
    }
    return;
  }
  updateFighter(m, m.p1, m.p2, input.p1, sfx);
  updateFighter(m, m.p2, m.p1, input.p2, sfx);
  separate(m);
  updateProjectiles(m, sfx);
  updateParticles(m);
}
