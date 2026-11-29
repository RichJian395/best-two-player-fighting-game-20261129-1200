// Cinder Clash — entrypoint (Node 22, standard library only).
// The grader runs `node main.ts` with MAKEFUN_OUTPUT_DIR set: copy game/ and
// screenshots/ from beside this file into the output directory and write
// dossier.json with the vendored make.fun library, so the judge can read the
// game, its screenshots and an outline of its source.
// Deterministic: no timestamps, no randomness, no network — two runs of this
// program over the same repository write identical bytes.
//
// Run it locally the same way (MAKEFUN_OUTPUT_DIR stands in for /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (criteria 1): at most 4 screenshots of 256 KiB each,
// game/ at most 993 files and 48 MiB, paths under game/ at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    for (const line of refusalLines(out)) console.error('  ' + line);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Every refusal buildDossier would make of the output directory, one line
// each, where buildDossier itself stops at the first: a cap with the path
// over it and what was measured, or another rule a file breaks.
function refusalLines(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  try {
    const st = statSync(join(gameDir, 'index.html'));
    if (!st.isFile()) found.push('dossier: game/index.html is a directory, not the page');
    else if (st.size > INDEX_HTML_MAX_BYTES) {
      found.push(`dossier cap: game/index.html is ${st.size} bytes (max ${INDEX_HTML_MAX_BYTES})`);
    }
  } catch {
    found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  }
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots.max, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots.max_bytes, DOSSIER_MAX_BYTES);
  try {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots})`);
    for (const name of shots) {
      const bytes = statSync(join(shotsDir, name)).size;
      if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${bytes} bytes (max ${maxShotBytes})`);
    }
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  }
  return found;
}
