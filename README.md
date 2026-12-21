# HALCYON RUN

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

**Borrow a wing, beat the squall home.**

A lagoon mail-run flight game. You fly LAYANG-3, a cream floatplane kept
airworthy with a borrowed strut from the grounded donor LAYANG-2 — it lifts
left, so hold 3° right. Tower Nara talks you home ahead of the squall:
06:48 to landfall, 96 KT in band, 1,240 FT, bingo +19.

## How to play

- **Campaign chart** — 24 sorties over 25 days, every job priced in
  minutes, kilos and weather. Press Enter or click to fly.
- **Ring flight** — steer with ← → ↑ ↓ (or WASD), Shift for throttle.
  Thread the 6 lit rings centred and on speed before the squall clock
  runs out. The borrowed strut pulls; the float pulls left too.
- **Decision** — land now, or go around for −6 minutes and −14 kg.
- **Final approach** — sunset, rain on the glass, 18 lamps lit. Keys
  1 = go around, 2 = land now.
- **Turnaround** — Bimo Hart the rigger gives you one job: pick 1 of 3
  (refuel, repair float, borrow strut), each priced in squall minutes.
  The other two do not happen. Your choice persists (localStorage).

Scale, computed in code: 24 sorties × 3 aircraft × 25 days = 1,800
flights · 144 rings · 96 refits · 60 feats.

## Tech

Offline static game under `game/` — no build step, no network, no
library. The floatplane is real software-3D geometry (lathe fuselage and
floats, airfoil wing with thickness, taper, dihedral and ailerons,
extruded tail, cylinder struts) projected and shaded per facet on
Canvas 2D: sun specular, warm rim light, teal lagoon bounce, prop-blur
disc, cast shadow and water reflection. Analog instruments are drawn
with metal bezels, screws, glass reflections and sharp needles.
WebAudio engine hum and chimes; progress in localStorage.

Run locally: `node serve.ts`, then open http://127.0.0.1:8080.
Hand in: `MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. Original names, art, characters and sounds.
