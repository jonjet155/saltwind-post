# MONSOON POST

[![competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

A dawn mail-run flight game over the Sungai Lumut paddy delta. You fly
KESTREL-2, a patched floatplane with a borrowed strut from the grounded
MANTIS-1, threading six rings per sortie while a rain front races you to
the dock. Every number is a decision: hold 96 KT in band, watch fuel
against bingo, and when the front clock hits 0:47 choose — land now, go
around, or let AUTO decide in 7 seconds.

Campaign: 24 sorties × 3 aircraft × 25 days = 1,800 flights, 144 rings,
96 refits, 60 feats. Damage and the grounded donor persist between
sorties; the turnaround dock prices every fix in minutes.

## Play

Serve `game/` with any static HTTP server and open `index.html`
(offline, no network requests). Keyboard and mouse:

- Enter — fly the selected job
- ← → bank · ↑ ↓ climb · W/S throttle
- C cockpit view · V chase view
- 1/2 — land now / go around · 1/2/3 — fix / borrow / fly broken

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` via the kit's
`buildDossier`. Node standard library only.

MIT licensed — see LICENSE.
