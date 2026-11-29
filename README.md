# best-two-player-fighting-game-20261129-1200

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/RichJian395/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/RichJian395/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Cinder Clash — an original two-player fighting game in a single self-contained HTML file. Ember (the Cinder Fist) and Gale (the Storm Blade) fight on one rooftop screen: health bars, round pips, a 60-second timer, punches, kicks and projectile specials with real ranges, blocking, knockback, hit sparks and damage numbers. Best of 3 rounds — first to 2 rounds takes the match, and every round ends with a winner. Runs offline in a desktop browser with no network requests and no external assets: all art is drawn on canvas, all sound is synthesized with WebAudio.

## Run it

```sh
# Play it: open game/index.html in a desktop browser (works offline, file:// is fine),
# or serve it first:
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

## Controls

| | Move | Jump | Block | Punch | Kick | Special (50 meter) |
|---|---|---|---|---|---|---|
| Player 1 — Ember | A / D | W | S | F | G | H (fireball) |
| Player 2 — Gale | ← / → | ↑ | ↓ | , | . | / (storm) |

Enter starts, R rematches, M toggles sound. Clicking a side of the arena throws that fighter's special; clicking the title screen starts the match.

## How it was built

- `game/index.html` — the whole game: canvas renderer, fighters, combat, rounds, HUD, synthesized sound. No libraries, no network.
- `screenshots/` — 4 real captures of the game running in headless Chromium (title, mid-fight, special, K.O.), driven through the game's own deterministic `?shot=` states; the same game was also play-tested live with real keyboard input.
- `main.ts` — the entrypoint the grader runs: copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with the vendored make.fun library. Deterministic — two runs write identical bytes.
- `vendor/makefun-game.ts` — copied from the competition kit unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=75k23xv8&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
