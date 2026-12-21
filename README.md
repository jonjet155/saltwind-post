# HALCYON RUN

[![competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

**Borrow a wing, beat the squall home.**

A dawn floatplane courier game over the Halcyon Lagoon, rendered in real-time
3D (a hand-written WebGL scene: lathe-built fuselage, airfoil wings, glasshouse,
floats and struts, specular lagoon with reflection, palm cays, volumetric-feeling
clouds and a squall wall with lightning) under a priced-decision HUD.

You fly **LAYANG-3**. Her borrowed strut came off **LAYANG-2**, who now sits
GROUNDED on the dock — every borrowed part grounds its donor and lends you its
quirk (*lifts left · hold 3° right*). The squall makes landfall at **06:48**;
every choice is priced in minutes and fuel: LAND NOW (−0 min · land 31 kg) or
GO AROUND (−6 min · land 24 kg), and the decision card auto-fires in 7 seconds.

- 24 sorties × 3 aircraft × 25 days = **1,800 flights** · **144 rings** ·
  **96 refits** · **60 feats** — all generated in code, not typed.
- Thread 6 rings a sortie at 96 KT IN BAND, 1,240 FT, bingo +19 kg.
- Turnaround: FIX IT (−18 min), BORROW IT (−0, donor grounded), or
  FLY IT BROKEN (−0, the fault rides tomorrow).
- Nara on Pelican Tower talks you home; Bimo Hart prices every repair.

## Play

Open `game/index.html` in a browser (fully offline, no network, no library).
← → bank · ↑ ↓ pitch · **L** land now · **G** go around · **Enter** next
screen · **1–3** turnaround pick. Screenshots: `?shot=1` … `?shot=4`.

## Hand-in

`node main.ts` (Node standard library only) copies `game/` and `screenshots/`
to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json` with the
kit's vendored `vendor/makefun-game.ts`, unchanged.

MIT licensed — see `LICENSE`.
