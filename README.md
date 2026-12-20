# SALTWIND POST

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/jonjet155/saltwind-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

A dusk mail-flight game over a salt archipelago. You fly letters between
twelve salt-pan islands while a weather front rolls in from the east — every
sortie is a race against the front clock, and every decision on the way has a
price written on it before you commit.

## Scale

**24 sorties × 3 aircraft × 25 days = 1,800 flights · 144 rings · 96 refits · 60 feats**

- **24 named sorties** between named islands (Veyra Quay, Pellmarsh,
  Lastlight Cay…), each with distance, front condition, cargo, pay, and
  6 target rings to thread.
- **3 mail planes** — SP-1 Salt Tern, SP-2 Brine Heron, SP-3 Gale
  Albatross — with real speed / climb / fuel / cargo / handling stats.
- **25-day season**: the front clock and fuel price move every day.
- **96 refits** (8 systems × 12 named tiers) with real effects and prices,
  bought in the shop between sorties.
- **60 feats** checked against live campaign state.
- Per-part damage (engine, wing, gear, radio, fuel system, avionics) with
  written consequences; a named tower operator (Mira Solace) and chief
  mechanic (Tomas Rook); priced front decisions (bingo fuel / go-around /
  push through) and a turnaround pick-1-of-3 paid in front-clock minutes.

## How to play

Open `game/index.html` in a browser (fully offline, no network requests).

- **Campaign map**: ←/→ choose a sortie, A/S/D select or buy a plane,
  R opens the refit shop, Enter starts the turnaround, N starts a new
  campaign. Progress saves in `localStorage`.
- **Turnaround**: pick exactly 1 of 3 services (refuel / repair / reroute)
  with keys 1/2/3 — each pays minutes off the front clock.
- **Flight**: ↑/↓ pitch, ←/→ roll, +/− throttle. Thread the gold ring,
  watch ALT/SPD/HDG on the HUD and the glass cockpit (PFD, HSI, tapes,
  engine gauges). C opens the cockpit view, M mutes the synthesized
  engine/wind audio, Esc returns to the map.
- **Front decision**: mid-sortie a priced card appears — bingo fuel,
  go-around, or push through — each stating its cost in minutes, credits,
  and consequence. Choose with 1/2/3.
- **Debrief**: grade, score, altitude/fuel graph, decisions and what they
  cost, new feats, final damage and the repair bill.

## Layout

- `game/` — the static game (`index.html` + ES modules in `game/src/`:
  `data.js`, `flight.js`, `render.js`, `cockpit.js`, `campaign.js`,
  `debrief.js`, `audio.js`, `main.js`).
- `screenshots/` — four 1280×720 shots rendered from the game itself
  (`?shot=cover|cockpit|campaign|debrief`).
- `main.ts` — Node standard-library entry that copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` via
  `vendor/makefun-game.ts`.
