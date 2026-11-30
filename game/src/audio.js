// Flint & Frost — sound. One job: tiny synthesized effects with WebAudio,
// no audio files. Everything is guarded: no gesture yet, no sound, no crash.

let ctx = null;

export function initAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone(freqFrom, freqTo, duration, type, volume) {
  if (!ctx || ctx.state !== 'running') return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

export function sfx(name) {
  switch (name) {
    case 'punch': tone(190, 90, 0.08, 'square', 0.12); break;
    case 'kick': tone(130, 60, 0.12, 'square', 0.15); break;
    case 'bolt': tone(620, 180, 0.18, 'sawtooth', 0.08); break;
    case 'block': tone(820, 700, 0.06, 'triangle', 0.10); break;
    case 'hit': tone(240, 120, 0.07, 'square', 0.10); break;
    case 'ko': tone(90, 35, 0.5, 'sine', 0.22); break;
    case 'round': tone(440, 660, 0.12, 'triangle', 0.10); break;
    case 'jump': tone(300, 480, 0.09, 'sine', 0.05); break;
    default: break;
  }
}
