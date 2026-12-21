// Cover decision moment, sortie book, and the bamboo-dock turnaround.
import { C, panel, text, chip, deltaScene, floatplane, ringGate, rr } from "./paint.js";
import { PLACES, FLEET, CAMPAIGN, CANON, JOBS } from "./data.js";

export function drawCover(g, W, H, st) {
  deltaScene(g, W, H, st.t);
  ringGate(g, 905, 215, 62, true); ringGate(g, 1065, 150, 40, false);
  floatplane(g, 640, 300, 1.25, { borrowed: true, bank: -0.05 + Math.sin(st.t * 2) * 0.012 });
  text(g, "borrowed strut — lifts LEFT", 742, 392, 17, C.cream, 800, "center");
  // title, readable at thumbnail size
  g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 14;
  text(g, "MONSOON POST", 44, 92, 76, C.cream, 900);
  text(g, "mail runs over the Lumut delta — beat the rain, mind the patch", 47, 128, 21, "#ffe9b8", 700);
  g.restore();
  // front timer panel, top right edge
  panel(g, 1006, 34, 240, 150);
  text(g, "RAIN FRONT", 1126, 68, 18, C.amber, 900, "center");
  text(g, CANON.front, 1126, 132, 64, C.cream, 900, "center");
  text(g, `AUTO DECIDES IN ${Math.max(0, Math.ceil(st.auto))}s`, 1126, 164, 18, C.red, 900, "center");
  // HUD chips along the left edge
  let cx = 44; const cy = 152;
  for (const s of [`SORTIE ${CANON.sortie}`, `RING ${CANON.ring}`, CANON.speed, CANON.alt])
    cx += chip(g, s, cx, cy) + 10;
  chip(g, `FUEL ${CANON.fuel} · BINGO ${CANON.bingo}`, 44, 194, C.lime);
  // decision cards, bottom edge — quantified consequences
  const cards = [
    { x: 44, head: "LAND NOW  [1]", lines: ["−4 MIN · splash down at Dermaga Lumut",
      "fuel lands at 34 kg · mail dry, medal safe"], col: C.lime },
    { x: 660, head: "GO AROUND  [2]", lines: ["+6 MIN · one more circuit past the front",
      "fuel 38 → 21 kg · bingo +2 kg, strut stressed"], col: C.amber },
  ];
  st.cards = [];
  for (const c of cards) {
    panel(g, c.x, 548, 576, 118);
    g.fillStyle = c.col; rr(g, c.x, 548, 10, 118, 5); g.fill();
    text(g, c.head, c.x + 28, 590, 30, c.col, 900);
    text(g, c.lines[0], c.x + 28, 622, 20, C.cream, 700);
    text(g, c.lines[1], c.x + 28, 648, 20, "#d8cfae", 700);
    st.cards.push({ x: c.x, y: 548, w: 576, h: 118 });
  }
  g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 8;
  text(g, "“Borrow a part to beat the rain; skip a fault and it rides tomorrow.”",
    W / 2, 530, 23, C.cream, 800, "center");
  text(g, `24 sorties × 3 aircraft × 25 days = ${CAMPAIGN.scale} — every one playable`,
    W / 2, 700, 17, "#ffe9b8", 700, "center");
  g.restore();
}

export function drawBook(g, W, H, st) {
  g.fillStyle = "#20301f"; g.fillRect(0, 0, W, H);
  deltaScene(g, W, H, 0, 0.16);
  g.fillStyle = "rgba(16,22,15,0.55)"; g.fillRect(0, 0, W, H);
  text(g, "SORTIE BOOK — DAY 25", 44, 70, 44, C.cream, 900);
  text(g, `sortie ${CANON.sortie} · front lands in ${CANON.front} · pick a job, then fly the rings`,
    46, 104, 20, "#ffe9b8", 700);
  // delta map, left
  panel(g, 44, 128, 560, 420, "rgba(239,227,194,0.96)");
  text(g, "SUNGAI LUMUT DELTA", 70, 166, 20, C.deep, 900);
  const mx = p => 44 + (0.06 + p.x * 0.66) * 560, my = p => 128 + p.y * 420;
  g.strokeStyle = "#7fa8a0"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath();
  PLACES.forEach((p, i) => { const x = mx(p), y = my(p);
    i === 0 ? g.moveTo(x, y) : g.quadraticCurveTo(x - 40, y + 30, x, y); });
  g.stroke();
  g.setLineDash([7, 7]); g.strokeStyle = C.red; g.lineWidth = 3; g.beginPath();
  PLACES.forEach((p, i) => { const x = mx(p), y = my(p);
    i === 0 ? g.moveTo(x, y) : g.lineTo(x, y); });
  g.stroke(); g.setLineDash([]);
  PLACES.forEach((p, i) => {
    const x = mx(p), y = my(p);
    g.fillStyle = i === 0 ? C.red : C.deep; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
    text(g, p.name, x + 14, y + 6, 18, C.ink, 800);
  });
  text(g, "ring route 6/6 · water runway at Dermaga Lumut", 70, 528, 17, "#4a5a3a", 700);
  // job cards, right — varied goal + hazard + medal
  const jobs = JOBS;
  st.cards = [];
  jobs.forEach((j, i) => {
    const y = 128 + i * 146;
    panel(g, 632, y, 604, 132);
    text(g, `JOB ${i + 1} — ${j.aircraft}`, 660, y + 38, 22, C.amber, 900);
    text(g, j.goal, 660, y + 72, 21, C.cream, 800);
    text(g, `hazard: ${j.hazard}`, 660, y + 100, 18, "#e8b4a0", 700);
    text(g, `medal: ${j.medal}`, 1208, y + 38, 18, C.lime, 900, "right");
    text(g, "38 kg", 1208, y + 100, 18, "#d8cfae", 700, "right");
    st.cards.push({ x: 632, y, w: 604, h: 132 });
  });
  // fleet strip, bottom
  FLEET.forEach((f, i) => {
    const x = 44 + i * 408;
    panel(g, x, 572, 392, 104);
    const col = f.state === "SOUND" ? C.lime : f.state === "PATCHED" ? C.amber : C.red;
    text(g, f.id, x + 24, 614, 26, C.cream, 900);
    text(g, f.state, x + 368, 614, 22, col, 900, "right");
    text(g, f.note, x + 24, 648, 18, "#d8cfae", 700);
  });
  text(g, "click a job (or press 1–3) to fly · campaign saves on this device",
    W / 2, 706, 17, "#ffe9b8", 700, "center");
}

export function drawDock(g, W, H, st) {
  deltaScene(g, W, H, st.t, 0.34);
  g.fillStyle = "rgba(46,111,106,0.55)"; g.fillRect(0, 470, W, H - 470); // lagoon water
  g.strokeStyle = "rgba(246,236,212,0.5)"; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const y = 492 + i * 16;
    g.beginPath(); g.moveTo((i * 173) % W, y); g.lineTo((i * 173) % W + 90, y); g.stroke(); }
  // bamboo dock planks
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? "#b99a5e" : "#cbb073";
    g.fillRect(i * 82, 520 + (i % 3) * 4, 76, 190);
    g.strokeStyle = "rgba(90,70,40,0.6)"; g.lineWidth = 2; g.strokeRect(i * 82, 520 + (i % 3) * 4, 76, 190);
  }
  floatplane(g, 430, 420, 1.15, { borrowed: true });              // LUMUT-07 at the dock
  floatplane(g, 1010, 452, 0.8, { label: "MANTIS-1", body: "#cfc8ae", trim: "#5a4a3a" });
  chip(g, "MANTIS-1 · GROUNDED donor", 884, 356, C.red);
  chip(g, "LUMUT-07 · PATCHED", 300, 300, C.amber);
  g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 12;
  text(g, "TURNAROUND — PICK ONE", 44, 84, 48, C.cream, 900);
  text(g, `front in ${CANON.front} · fuel ${CANON.fuel} · bingo ${CANON.bingo} · the fault you skip rides tomorrow`,
    46, 120, 20, "#ffe9b8", 700);
  g.restore();
  const opts = [
    { head: "FIX  −18 MIN", col: C.lime, lines: ["proper strut fitted by Bima",
      "front catches you: +9 min rain delay", "tomorrow: SOUND, no pull"] },
    { head: "BORROW  −0 MIN", col: C.amber, lines: ["MANTIS-1 gives another part",
      "away now, beat the front", "donor stays GROUNDED · lift-left stays"] },
    { head: "FLY BROKEN  −0 MIN", col: C.red, lines: ["no part, no delay, no mercy",
      "strut may fold in the gusts", "damage persists into tomorrow"] },
  ];
  st.cards = [];
  opts.forEach((o, i) => {
    const x = 44 + i * 408;
    panel(g, x, 560, 392, 132);
    g.fillStyle = o.col; rr(g, x, 560, 10, 132, 5); g.fill();
    text(g, `${o.head}  [${i + 1}]`, x + 26, 602, 26, o.col, 900);
    o.lines.forEach((l, j) => text(g, l, x + 26, 632 + j * 24, 18, j ? "#d8cfae" : C.cream, 700));
    st.cards.push({ x, y: 560, w: 392, h: 132 });
  });
}
