# MONSOON POST

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![make.fun rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![make.fun reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

Dawn floatplane courier over the Lumut rice-paddy delta. Thread six rings
home ahead of a tropical rain wall, decide LAND NOW or GO AROUND against an
AUTO 7s clock, then fix it, borrow it, or fly it broken: a borrowed strut is
free and instant, but the donor aircraft stays grounded and the part brings
its own handling quirk. Faults you skip ride tomorrow, worse.

*Borrow a part to beat the rain; skip a fault and it rides tomorrow.*

## Scale (real in code)

24 sorties × 3 aircraft × 25 days = **1,800 flights** · 144 rings ·
96 refits (24 parts × 4 tiers) · 60 feats (10 × 6). Job variety: medevac,
post, rescue, survey, ferry, seed run, vaccine, night mail — each with a
measurable goal, a hazard, and medals.

## Play

Open `game/index.html` in any browser — fully offline, no build step.

- Campaign map: **Enter/F** to fly the selected sortie.
- Flight: **arrows/WASD** steer through the rings (the borrowed strut lifts
  left — hold 3° right). Ring 6/6 opens the final-approach decision.
- Decision: **1** LAND NOW (−0:00, land 31 kg, stuck leg drags the rollout)
  or **2** GO AROUND (−6:00, front → 0:41, land 24 kg, burn 14 kg).
  No answer in 7 seconds and AUTO lands you.
- Turnaround: **1** FIX IT (−18 min, 480 cr), **2** BORROW IT (−0 min,
  MANTIS-1 donor grounded, lifts left — hold 3° right), **3** FLY IT BROKEN
  (−0 min, fault worsens).
- Damage persists between sorties; progress saves in `localStorage`.
  **M** toggles WebAudio sound.

## Screenshots

`screenshots/` holds the four 1280×720 shots (cover decision moment,
first-person cockpit, campaign delta map, bamboo-dock turnaround), each
rendered from the game itself via `game/index.html?shot=1..4`.

## License

MIT — see `LICENSE`.
