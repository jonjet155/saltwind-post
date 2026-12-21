# MONSOON POST

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![make.fun rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![make.fun reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

Mail runs over the Lumut delta at dawn, in a patched floatplane with a
borrowed strut. The rain front lands in 0:47. Land now, or go around?

> Borrow a part to beat the rain; skip a fault and it rides tomorrow.

## Play

Open `game/index.html` in a desktop browser — fully offline, no build step.

- **Sortie book**: pick a job (goal, hazard, medal) on the delta map.
- **Ring flight**: ←→ bank against the borrowed strut's constant left pull
  (hold 3° RIGHT, as Bima's note says), ↑↓ climb/dive, SHIFT throttle.
  Stay in the 88–106 KT band, thread 6 rings, watch fuel vs bingo.
- **Decision**: AUTO decides in 7s — LAND NOW (−4 MIN) or GO AROUND
  (+6 MIN, fuel 38 → 21 kg).
- **Turnaround**: FIX −18 MIN, BORROW −0 MIN (donor MANTIS-1 stays
  GROUNDED), or FLY BROKEN −0 MIN. Damage persists into tomorrow;
  the campaign saves in localStorage.

Scale, honest and in the code: 24 sorties × 3 aircraft × 25 days =
1,800 flights, 144 rings, 96 refits, 60 feats — every one generated
in `game/src/data.js` and playable.

## Layout

- `game/src/data.js` — campaign table, places, fleet
- `game/src/paint.js` — palette, delta scenery, the floatplane
- `game/src/scenes.js` — cover decision, sortie book, bamboo dock
- `game/src/cockpit.js` — first-person cockpit, gauges, hands on yoke
- `game/src/flight.js` — playable ring flight and result
- `game/src/audio.js` — synthesized WebAudio engine and chimes
- `game/src/main.js` — state machine and loop

MIT licensed. Original art, names and music, drawn and synthesized in code.
