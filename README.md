# HALCYON RUN

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

A bright lagoon-courier flight game. You fly **LAYANG-3**, a cream-and-teal
floatplane, threading lit rings over a turquoise lagoon while a squall wall
counts down to landfall — the same red clock on every screen. Borrow a wing,
beat the squall home.

- **Campaign:** 25 days over the lagoon — sortie book with job, goal, hazard
  and medal per flight; named chart (Tern Cay, Coral Steps, Pelican Shoal,
  Glasswater, Mango Atoll, Salt Lantern, Kite Reef, Low Anchorage); fleet
  status for three aircraft; debrief grade and score-by-sortie.
- **Flight:** pseudo-3D ring threading with parallax coast, banked aircraft,
  speed/altitude tapes, minimap, mission checklist and a full analog
  instrument strip (airspeed, attitude, altimeter, turn coordinator, compass,
  vertical speed, fuel, hull, engine, throttle).
- **Decision:** final approach at sunset — go around (−14 kg, −1:15 of squall
  time) or land now (keep the fuel, take the hard sink on a 64% gear).
- **Turnaround:** pick 1 of 3 priced jobs — refuel, repair the bent float, or
  borrow a strut free and ground the donor aircraft. A borrowed strut lifts
  left, so you hold 3° right on every later flight until it is fixed; faults
  you skip ride tomorrow.
- **Honest scale, generated in code:** 24 sorties × 3 aircraft × 25 days =
  1,800 flights · 144 rings · 96 refits · 60 feats.

## Play

Open `game/index.html` in a desktop browser — fully offline, no network.
Click or press Space to fly; arrow keys steer, W/S throttle; keys 1/2 answer
the landing decision; keys 1/2/3 pick the turnaround job. Progress persists
in `localStorage`; sound is WebAudio.

Screenshots: `?shot=cover`, `?shot=cockpit`, `?shot=campaign`,
`?shot=turnaround` render the four entry shots from the game's own code.

## Hand-in

`node main.ts` (Node standard library only) copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
`dossier.json` via the vendored kit library in `vendor/makefun-game.ts`.
