# MONSOON POST

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

**Borrow a part to beat the rain; skip a fault and it rides tomorrow.**

You fly LUMUT-07, a patched floatplane running mail, serum and seed sacks
across the paddy delta of the Sungai Lumut, one monsoon front ahead of the
rain. Every sortie ends in a priced decision, and every fault you skip is
still on the airframe tomorrow.

## The loop

1. **Sortie book** — a named delta map (Dermaga Lumut, Sawah Lumut, Karang
   Layang, Laguna Rumbia, Teluk Lumpur, Bukit Kabut), today's jobs with
   goal, hazard and medal price, the fleet (LUMUT-07 PATCHED, ORIOLE-5
   SOUND, MANTIS-1 GROUNDED), and the fork: DIVERT −8 MIN or PUSH −0 MIN.
2. **Ring flight** — pseudo-3D chase or first-person cockpit over layered
   parallax paddy, river and rain wall. Thread 6 rings in the 88–104 kt
   band while the borrowed strut from the grounded MANTIS-1 lifts your
   left wing and Bima's note tells you to hold 3° right.
3. **The decision** — front at 0:47, AUTO 7s: LAND NOW (−0:00, land with
   31 kg) or GO AROUND (−6:00, front falls to 0:41, burn 14 kg). No pick
   means you land. Dewi on Lumut tower has lit the 18 lamps either way.
4. **Bamboo dock turnaround** — FIX IT (−18 MIN), BORROW (−0 MIN, the donor
   stays grounded) or FLY BROKEN (−0 MIN, the fault rides tomorrow,
   worse). Damage per part persists; so does the donor.

The scale is real in code, not just printed: the campaign generator deals
24 sorties × 3 aircraft × 25 days = 1,800 flights, 144 rings, 96 refits
and 60 feats.

## Controls

- Arrow keys / WASD — steer (the strut pulls left; hold right)
- Shift / Control — throttle up / down (band is 88–104 kt)
- C — toggle cockpit / chase view
- 1 / 2 — land now / go around; 1 / 2 / 3 — turnaround pick
- Mouse — click to steer, click cards to choose
- Enter — launch from the sortie book

Progress (sortie, score, per-part damage, grounded donor) saves in
localStorage. Sound is synthesized WebAudio: engine, rain, ring chime.

## Run it

Static files, no build step, no network: open `game/index.html` in a
desktop browser, or serve the folder with any static HTTP server.
Screenshots in `screenshots/` are renders of the game itself
(`?shot=cover|cockpit|campaign|dock`).

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` out and writes `dossier.json` with the kit's
vendored library.

MIT licensed. An original game: its own delta, aircraft, people and rain.
