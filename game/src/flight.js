// Playable ring flight: throttle + turn discipline, borrowed-strut pull, fuel burn.
import { C, text, chip, deltaScene, floatplane, ringGate, panel, rr } from "./paint.js";
export function newFlight(job) {
  return { job, x: 0, y: 0, vx: 0, vy: 0, speed: 96, alt: 1240, fuel: 38,
    ring: 0, rings: Array.from({ length: 6 }, (_, i) => ({ x: (i % 3 - 1) * 0.45, y: (i % 2) * 0.5 - 0.25, z: 1 })),
    front: 47, msg: "thread ring 1 — the borrowed strut pulls LEFT, hold 3° RIGHT" };
}
export function stepFlight(f, keys, dt) {
  const pull = -0.16; // donor strut lift: constant left roll to fight
  if (keys.ArrowLeft || keys.a) f.vx -= 1.7 * dt;
  if (keys.ArrowRight || keys.d) f.vx += 1.7 * dt;
  if (keys.ArrowUp || keys.w) { f.vy += 1.4 * dt; f.speed -= 9 * dt; }
  if (keys.ArrowDown || keys.s) { f.vy -= 1.4 * dt; f.speed += 11 * dt; }
  if (keys.Shift) f.speed += 14 * dt;
  f.vx += pull * dt; f.vx *= 0.94; f.vy *= 0.94;
  f.x += f.vx * dt; f.y += f.vy * dt;
  f.speed += (96 - f.speed) * 0.25 * dt; f.alt = Math.max(120, 1240 + f.y * 900);
  f.fuel -= dt * (f.speed > 108 ? 0.55 : 0.3); f.front -= dt;
  const r = f.rings[f.ring];
  if (r) { r.z -= dt * f.speed / 130;
    if (r.z <= 0.12) {
      const hit = Math.abs(f.x - r.x) < 0.34 && Math.abs(f.y - r.y) < 0.34;
      f.msg = hit ? `ring ${f.ring + 1}/6 clean — mail still dry` : `ring ${f.ring + 1}/6 missed — front closer`;
      f.ring++; if (!hit) f.fuel -= 1.5;
    } }
  return f.ring >= 6 || f.fuel <= 19 || f.front <= 0;
}
export function drawFlight(g, W, H, st) {
  const f = st.flight;
  deltaScene(g, W, H, st.t, 0.44);
  const r = f.rings[f.ring];
  if (r) ringGate(g, W / 2 + (r.x - f.x) * 520, 300 - (r.y - f.y) * 380, 40 + (1 - r.z) * 130, false);
  floatplane(g, W / 2 + f.x * 60, 430 - f.y * 90, 1.05,
    { borrowed: true, bank: Math.max(-0.4, Math.min(0.4, f.vx * 0.7)) });
  let hx = 44;
  const band = f.speed >= 88 && f.speed <= 106 ? "IN BAND" : f.speed > 106 ? "HOT!" : "SLOW!";
  for (const s of [`FRONT 0:${String(Math.max(0, Math.ceil(f.front))).padStart(2, "0")}`,
      `RING ${Math.min(6, f.ring + 1)}/6`, `${Math.round(f.speed)} KT ${band}`,
      `${Math.round(f.alt).toLocaleString("en-US")} ft`]) hx += chip(g, s, hx, 36) + 10;
  chip(g, `FUEL ${f.fuel.toFixed(0)} kg · BINGO +${Math.max(0, f.fuel - 19).toFixed(0)} kg`, 930, 36,
    f.fuel < 24 ? C.red : C.lime);
  panel(g, 290, 640, 700, 52);
  text(g, f.msg, W / 2, 674, 20, C.cream, 800, "center");
  text(g, "←→ bank (fight the left pull) · ↑↓ climb/dive · SHIFT throttle", W / 2, 716, 17, "#ffe9b8", 700, "center");
}
export function drawResult(g, W, H, st) {
  deltaScene(g, W, H, st.t, 0.4);
  floatplane(g, 640, 330, 1.2, { borrowed: st.damage > 0 });
  panel(g, 340, 470, 600, 170);
  text(g, st.result.head, W / 2, 530, 34, C.amber, 900, "center");
  st.result.lines.forEach((l, i) => text(g, l, W / 2, 570 + i * 28, 20, C.cream, 700, "center"));
  text(g, "press ENTER for the next sortie", W / 2, 700, 18, "#ffe9b8", 800, "center");
}
