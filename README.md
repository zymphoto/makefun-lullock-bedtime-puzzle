# makefun-lullock-bedtime-puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zymphoto/makefun-lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zymphoto/makefun-lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

**Lullock — the bedtime puzzle that dims you to sleep.** A complete, original, playable web app that opens in desktop Chrome with no install and no network. One slow rotating puzzle: turn the three rings of the Moon Dial until each gap meets the moonbeam. As the rings settle, the night deepens, the stars come out and the lullaby quiets — and the session closes on a short breathing cue. No score, no timer, no fail state, no fast action: the whole point is a calm wind down.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network requests, no libraries. All art is drawn in code and all sound is synthesised with WebAudio.

- **Drag a ring** — turn it slowly (the turn is capped, so it can never hurry)
- **1 / 2 / 3** — pick a ring, **← / →** — turn it gently, **Tab** — cycle rings
- **Space / click** — begin, or begin again · **M** — mute

## How it is built

- `game/index.html` + `game/src/*.js` — the app (canvas, ES modules, no dependencies)
  - `world.js` — the puzzle state: ring angles, settling, dimming, the breathing cue
  - `render.js` — all visuals drawn in code: night sky, stars, moonbeam, the dial, the breathing moon
  - `audio.js` — a soft synthesised pad, music-box chimes, a breath swell
  - `shots.js` — stages the screenshot scenes from the real rules
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json` (Node 22, standard library only)
- `vendor/makefun-game.ts` — copied from the kit unchanged
- `screenshots/` — real renders of the app running in headless Chrome: the opening, one ring settled, the night deepened, the breathing cue

## Screenshots

`?shot=start|play|dim|breath&seed=N` stages a scene deterministically (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=7ywqr6a5&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
