// Flint & Frost — drawing. One job: everything the eye sees, on one canvas.
// Stage, fighters with distinct silhouettes and poses, projectiles, sparks,
// HUD and banners. It never changes game state.

import { W, H, GROUND_Y, ROUND_TIME } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStage(ctx, frame) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#1b2347');
  sky.addColorStop(0.55, '#4a2b5c');
  sky.addColorStop(1, '#8a4a3c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y + 2);
  // Moon.
  ctx.fillStyle = '#f5e9c8';
  ctx.beginPath();
  ctx.arc(790, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3d3a4';
  ctx.beginPath();
  ctx.arc(778, 84, 7, 0, Math.PI * 2);
  ctx.arc(800, 100, 5, 0, Math.PI * 2);
  ctx.fill();
  // Far mountains, then near hills.
  ctx.fillStyle = '#2c2a52';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(140, 300); ctx.lineTo(300, GROUND_Y);
  ctx.lineTo(430, 330); ctx.lineTo(600, GROUND_Y);
  ctx.lineTo(760, 310); ctx.lineTo(960, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e1c3d';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(220, 380); ctx.lineTo(480, GROUND_Y);
  ctx.lineTo(700, 400); ctx.lineTo(960, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(255, 220, 200, 0.14)';
  for (let i = 0; i < 3; i++) {
    const cx = ((frame * 0.15 + i * 340) % 1200) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, 70 + i * 36, 70, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stone floor.
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  floor.addColorStop(0, '#3a3348');
  floor.addColorStop(1, '#241f30');
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    const y = GROUND_Y + 10 + i * 10;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Braziers at the arena edges, flame flicker by frame.
  for (const bx of [52, W - 52]) {
    ctx.fillStyle = '#171226';
    ctx.fillRect(bx - 8, GROUND_Y - 34, 16, 34);
    const flick = Math.sin(frame * 0.35 + bx) * 3;
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.ellipse(bx, GROUND_Y - 42 + flick * 0.3, 9, 13 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.ellipse(bx, GROUND_Y - 40, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFighter(ctx, f, frame) {
  const def = f.def;
  const dir = f.dir;
  const flash = f.flash > 0 && (frame % 2 === 0);
  const body = flash ? '#ffffff' : def.color;
  const dark = flash ? '#ffffff' : def.dark;

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 8, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y);

  // Knocked out: lying flat on the ground.
  if (f.state === 'ko') {
    ctx.fillStyle = body;
    roundRect(ctx, -46, -16, 92, 16, 8);
    ctx.fill();
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(dir * 52, -8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dir * 46, -14);
    ctx.lineTo(dir * 58, -2);
    ctx.moveTo(dir * 58, -14);
    ctx.lineTo(dir * 46, -2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const lean = f.state === 'hit' ? -dir * 0.14 : f.state === 'attack' ? dir * 0.06 : 0;
  ctx.rotate(lean);
  const bob = f.state === 'idle' ? Math.sin(frame * 0.08 + f.x) * 1.5 : 0;
  const hipY = -52 + bob * 0.4;
  const headY = -def.height - 4 + bob;

  // Legs.
  ctx.fillStyle = dark;
  const walking = f.state === 'walk';
  const swing = walking ? Math.sin(frame * 0.35) * 9 : 0;
  roundRect(ctx, -14 + swing * 0.4, hipY, 11, 52 - bob * 0.4, 4);
  ctx.fill();
  roundRect(ctx, 3 - swing * 0.4, hipY, 11, 52 - bob * 0.4, 4);
  ctx.fill();
  // A kick extends the front leg.
  if (f.state === 'attack' && f.move === 'kick' && f.moveT >= 6 && f.moveT < 10) {
    ctx.fillStyle = dark;
    roundRect(ctx, dir > 0 ? 4 : -72, hipY - 14, 68, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(dir * 72, hipY - 8, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torso.
  ctx.fillStyle = body;
  roundRect(ctx, -21, headY + 16, 42, 44, 9);
  ctx.fill();
  // Belt.
  ctx.fillStyle = dark;
  ctx.fillRect(-21, hipY - 6, 42, 8);
  // Chest mark: a flame for Flint, a shard for Frost.
  ctx.fillStyle = def.light;
  if (def.id === 'flint') {
    ctx.beginPath();
    ctx.moveTo(0, headY + 24);
    ctx.lineTo(-6, headY + 38);
    ctx.lineTo(6, headY + 38);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, headY + 22);
    ctx.lineTo(6, headY + 32);
    ctx.lineTo(0, headY + 42);
    ctx.lineTo(-6, headY + 32);
    ctx.closePath();
    ctx.fill();
  }

  // Head.
  ctx.fillStyle = flash ? '#ffffff' : def.skin;
  ctx.beginPath();
  ctx.arc(0, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  if (def.id === 'flint') {
    // Spiky ember hair.
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-13, headY - 4);
    ctx.lineTo(-16, headY - 22);
    ctx.lineTo(-7, headY - 12);
    ctx.lineTo(-2, headY - 24);
    ctx.lineTo(4, headY - 12);
    ctx.lineTo(11, headY - 20);
    ctx.lineTo(13, headY - 4);
    ctx.closePath();
    ctx.fill();
  } else {
    // Hood.
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = def.light;
    ctx.beginPath();
    ctx.moveTo(0, headY - 20);
    ctx.lineTo(4, headY - 13);
    ctx.lineTo(0, headY - 8);
    ctx.lineTo(-4, headY - 13);
    ctx.closePath();
    ctx.fill();
  }
  // Eye.
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(dir * 5, headY - 1, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Arms.
  const armY = headY + 26;
  if (f.state === 'block' || f.state === 'blockstun') {
    // Guard: both forearms up in front, with a shimmer.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 6, armY);
    ctx.lineTo(dir * 26, armY - 22);
    ctx.moveTo(dir * -4, armY + 4);
    ctx.lineTo(dir * 20, armY - 12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dir * 30, armY - 8, 20, -1.2, 1.2);
    ctx.stroke();
  } else if (f.state === 'attack' && f.move === 'punch' && f.moveT >= 3 && f.moveT < 6) {
    // Extended punch.
    ctx.strokeStyle = body;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 8, armY);
    ctx.lineTo(dir * 56, armY - 4);
    ctx.stroke();
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(dir * 58, armY - 4, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'attack' && f.move === 'bolt') {
    // Both palms forward, channelling.
    ctx.strokeStyle = body;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 8, armY);
    ctx.lineTo(dir * 34, armY - 6);
    ctx.moveTo(dir * 6, armY + 8);
    ctx.lineTo(dir * 30, armY + 2);
    ctx.stroke();
    ctx.fillStyle = def.boltColor;
    ctx.beginPath();
    ctx.arc(dir * 38, armY - 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'win') {
    // Raised fist.
    ctx.strokeStyle = body;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 8, armY);
    ctx.lineTo(dir * 14, armY - 34);
    ctx.stroke();
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(dir * 14, armY - 38, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Guard at the sides, with an idle sway.
    const sway = Math.sin(frame * 0.08 + f.x) * 2;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dir * 8, armY);
    ctx.lineTo(dir * 16, armY + 16 + sway);
    ctx.moveTo(dir * -8, armY);
    ctx.lineTo(dir * -14, armY + 14 - sway);
    ctx.stroke();
  }
  ctx.restore();
}

function drawProjectiles(ctx, m) {
  for (const p of m.projectiles) {
    ctx.save();
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 16;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawParticles(ctx, m) {
  for (const p of m.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, x, y, w, h, frac, color, alignRight) {
  ctx.fillStyle = '#3f0d0d';
  ctx.fillRect(x, y, w, h);
  const fillW = Math.max(0, w * frac);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#fde68a');
  ctx.fillStyle = grad;
  if (alignRight) ctx.fillRect(x + w - fillW, y, fillW, h);
  else ctx.fillRect(x, y, fillW, h);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function drawHUD(ctx, m) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(m.p1.def.name, 30, 18);
  ctx.textAlign = 'right';
  ctx.fillText(m.p2.def.name, W - 30, 18);
  ctx.textAlign = 'left';
  // Health.
  healthBar(ctx, 28, 26, 400, 22, m.p1.hp / 100, m.p1.def.color, false);
  healthBar(ctx, W - 428, 26, 400, 22, m.p2.hp / 100, m.p2.def.color, true);
  // Meters.
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(28, 52, 400, 7);
  ctx.fillRect(W - 428, 52, 400, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(28, 52, 400 * (m.p1.meter / 100), 7);
  ctx.fillRect(W - 428 + 400 * (1 - m.p2.meter / 100), 52, 400 * (m.p2.meter / 100), 7);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < m.p1.wins ? '#facc15' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(40 + i * 22, 72, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < m.p2.wins ? '#facc15' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(W - 40 - i * 22, 72, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Timer.
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(W / 2, 38, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(m.timer / 60))), W / 2, 46);
  ctx.textAlign = 'left';
}

function banner(ctx, text, sub, y) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, y - 78, W, 150);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 64px "Arial Black", sans-serif';
  ctx.fillText(text, W / 2, y);
  if (sub) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(sub, W / 2, y + 44);
  }
  ctx.textAlign = 'left';
}

function drawTitle(ctx, m) {
  ctx.fillStyle = 'rgba(5, 8, 24, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fb923c';
  ctx.font = 'bold 76px "Arial Black", sans-serif';
  ctx.fillText('FLINT & FROST', W / 2, 150);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('A TWO-PLAYER FIGHTING GAME', W / 2, 192);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('FLINT  —  A/D move · W jump · S block · F punch · G kick · H emberbolt', W / 2, 250);
  ctx.fillText('FROST  —  ←/→ move · ↑ jump · ↓ block · K punch · L kick · O icebolt', W / 2, 278);
  ctx.fillText('Best of 3 rounds · 60 second timer · Bolts cost 25 meter · Blocking cuts a hit to 1 chip damage', W / 2, 306);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 26px sans-serif';
  const blink = Math.sin(m.frame * 0.08) > -0.2;
  if (blink) ctx.fillText('PRESS ENTER TO START', W / 2, 380);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px sans-serif';
  ctx.fillText('First to 2 rounds takes the match. Mind the meter — a bolt can turn a round.', W / 2, 440);
  ctx.textAlign = 'left';
}

export function draw(ctx, m) {
  ctx.save();
  if (m.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * m.shake, (Math.random() - 0.5) * m.shake);
  }
  drawStage(ctx, m.frame);
  drawProjectiles(ctx, m);
  drawFighter(ctx, m.p2, m.frame);
  drawFighter(ctx, m.p1, m.frame);
  drawParticles(ctx, m);
  ctx.restore();

  if (m.phase === 'title') {
    drawTitle(ctx, m);
    return;
  }
  drawHUD(ctx, m);
  if (m.phase === 'intro') {
    if (m.phaseT < 55) banner(ctx, `ROUND ${m.round}`, `${m.p1.def.name}  vs  ${m.p2.def.name}`, 260);
    else banner(ctx, 'FIGHT!', '', 260);
  } else if (m.phase === 'roundEnd') {
    const w = m.roundWinner;
    banner(ctx, 'K.O.!', `${w.def.name} TAKES ROUND ${m.round}`, 260);
  } else if (m.phase === 'matchEnd') {
    const w = m.winner;
    banner(ctx, `${w.def.name} WINS!`, 'Press R for a rematch', 260);
  }
}
