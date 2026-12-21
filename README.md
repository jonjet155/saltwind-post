# HALCYON RUN

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

*Borrow a wing, beat the squall home.*

A lagoon-mail floatplane game in real-time 3D (Three.js, vendored).
You fly **LAYANG-3** through six squall rings over a bright lagoon,
threading the last gate as the squall lands at **06:48**. Tower keeper
**Nara** talks you home; rigger **Bimo Hart** keeps her flying with
borrowed parts — every borrowed part grounds its donor and leaves a
handling quirk you must fly around.

- **Cover / flight** — volumetric floatplane, cast shadow and water
  reflection, layered clouds, islands, rain shaft, priced decision card.
- **Final approach** — sunset cockpit, empty yoke held 3° right against
  the borrowed-strut lift, landing check, damage chips, and a decision
  priced in minutes and fuel: LAND NOW (−0 min, 31 kg) or GO AROUND
  (−6 min, 24 kg).
- **Campaign** — sortie book with job / hazard / medal per flight, named
  lagoon chart, fleet status, WHAT HAPPENED grade.
- **Turnaround** — pick 1 of 3, priced in minutes: fix it, borrow it
  (donor GROUNDED), or fly it broken (the fault rides tomorrow).

Honest scale, generated in code: 24 sorties × 3 aircraft × 25 days =
1,800 flights · 144 rings · 96 refits · 60 feats.

## Play

Serve `game/` with any static HTTP server and open `index.html`.
Click or press Space to fly; steer with arrows / WASD; keys 1–3 make
the approach and turnaround decisions. Fully offline, no network.

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to the output and writes `dossier.json`.

MIT licensed. Three.js is vendored under `game/vendor/` (MIT).
