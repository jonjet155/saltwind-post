// First-person cockpit: cracked glass, slanted rain, live gauges, hands on the yoke.
import { C, panel, text, chip, deltaScene, ringGate, rr } from "./paint.js";
import { CANON } from "./data.js";

function gauge(g, x, y, r, label, value, frac, redFrom) {
  g.fillStyle = "#0d120c"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = C.brass; g.lineWidth = 4; g.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    g.strokeStyle = i / 10 >= redFrom ? C.red : C.cream; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12));
    g.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)); g.stroke();
  }
  const a = Math.PI * 0.75 + Math.min(1, Math.max(0, frac)) * Math.PI * 1.5;
  g.strokeStyle = C.amber; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16)); g.stroke();
  g.fillStyle = C.brass; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
  text(g, label, x, y + r - 14, 16, "#d8cfae", 800, "center");
  text(g, value, x, y + 30, 19, C.cream, 900, "center");
}
function hand(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(flip * s, s);
  g.fillStyle = "#b97e56"; // palm wrapped over the yoke grip
  g.beginPath(); g.ellipse(0, 0, 44, 34, -0.4, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) { // fingers curled round the grip
    g.beginPath(); g.ellipse(-30 + i * 17, -26 - (i % 2) * 5, 11, 20, 0.5, 0, 7); g.fill();
  }
  g.beginPath(); g.ellipse(38, 12, 13, 24, -0.9, 0, 7); g.fill(); // thumb
  g.fillStyle = "rgba(0,0,0,0.18)";
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-30 + i * 17, -14, 9, 5, 0.5, 0, 7); g.fill(); }
  g.fillStyle = "#2e4d3a"; rr(g, -16, 26, 74, 60, 12); g.fill(); // sleeve cuff
  g.fillStyle = C.brass; g.fillRect(-16, 26, 74, 8);
  g.restore();
}
export function drawCockpit(g, W, H, st) {
  const shake = st.frozen ? 0 : Math.sin(st.t * 31) * 2.2;
  g.save(); g.translate(shake, shake * 0.6);
  deltaScene(g, W, H, st.t, 0.46);
  // water runway ahead, buoys converging
  g.fillStyle = "rgba(159,196,189,0.9)";
  g.beginPath(); g.moveTo(430, H); g.lineTo(606, 340); g.lineTo(676, 340); g.lineTo(880, H); g.fill();
  g.fillStyle = C.amber;
  for (let i = 0; i < 6; i++) { const p = i / 6, y = 352 + p * p * 340, spread = 26 + p * 200;
    g.beginPath(); g.arc(641 - spread, y, 4 + p * 8, 0, 7); g.arc(641 + spread, y, 4 + p * 8, 0, 7); g.fill(); }
  ringGate(g, 641, 268, 74, false);
  text(g, "RING 6/6", 540, 200, 20, C.cream, 900, "center");
  // windshield frame + cracked glass
  g.strokeStyle = "#141a12"; g.lineWidth = 34;
  g.beginPath(); g.moveTo(-10, H); g.lineTo(150, 60); g.lineTo(1130, 60); g.lineTo(W + 10, H); g.stroke();
  g.lineWidth = 20; g.beginPath(); g.moveTo(640, 52); g.lineTo(640, 300); g.stroke();
  g.strokeStyle = "rgba(240,248,245,0.75)"; g.lineWidth = 2;
  const cx = 930, cy = 190;
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.4;
    g.beginPath(); g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * (46 + (i % 3) * 30), cy + Math.sin(a) * (40 + (i % 4) * 22)); g.stroke(); }
  for (const r of [26, 52, 84]) { g.beginPath(); g.arc(cx, cy, r, 0.3, 4.6); g.stroke(); }
  // slanted rain on the glass
  g.strokeStyle = "rgba(225,240,238,0.55)"; g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = (i * 173 + st.t * 500) % W, y = (i * 97 + st.t * 760) % 470;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 16, y + 42); g.stroke();
  }
  // dashboard, obsidian + brass
  const dash = g.createLinearGradient(0, 470, 0, H);
  dash.addColorStop(0, "#232b1e"); dash.addColorStop(1, "#10160f");
  g.fillStyle = dash; g.beginPath();
  g.moveTo(0, H); g.lineTo(0, 540); g.quadraticCurveTo(W / 2, 452, W, 540); g.lineTo(W, H); g.fill();
  g.strokeStyle = C.brass; g.lineWidth = 4; g.beginPath();
  g.moveTo(0, 540); g.quadraticCurveTo(W / 2, 452, W, 540); g.stroke();
  const wob = st.frozen ? 0 : Math.sin(st.t * 7) * 0.012;
  gauge(g, 252, 592, 74, "KNOTS", "96", 0.78 + wob, 0.82);
  gauge(g, 428, 574, 60, "FEET", "1,240", 0.42 + wob, 1.1);
  gauge(g, 852, 574, 60, "FUEL KG", "38", 0.36, 0.0);
  gauge(g, 1028, 592, 74, "HEADING", "127°", 0.35, 1.1);
  text(g, "IN BAND", 252, 700, 17, C.lime, 900, "center");
  text(g, "BINGO +19", 852, 682, 17, C.amber, 900, "center");
  // yoke + big hands
  g.strokeStyle = "#0d120c"; g.lineWidth = 26; g.lineCap = "round";
  g.beginPath(); g.moveTo(640, 720); g.lineTo(640, 618); g.stroke();
  g.lineWidth = 22; g.beginPath(); g.moveTo(496, 606); g.quadraticCurveTo(640, 560, 784, 606); g.stroke();
  g.fillStyle = C.brass; g.beginPath(); g.arc(640, 600, 20, 0, 7); g.fill();
  text(g, "M", 640, 608, 20, C.ink, 900, "center");
  hand(g, 528, 640, 1.0, 1); hand(g, 752, 640, 1.0, -1);
  // Bima's sticky note
  g.save(); g.translate(1046, 446); g.rotate(0.06);
  g.fillStyle = "#f7d774"; g.fillRect(-98, -58, 196, 116);
  g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(-98, 44, 196, 14);
  text(g, "Bima: strut lifts LEFT —", 0, -22, 18, "#4a3a10", 800, "center");
  text(g, "hold 3° RIGHT, always.", 0, 6, 18, "#4a3a10", 800, "center");
  text(g, "donor MANTIS-1 GROUNDED", 0, 36, 15, "#7a5a10", 800, "center");
  g.restore();
  // HUD chips
  let hx = 44;
  for (const s of [`FRONT ${CANON.front}`, `SORTIE ${CANON.sortie}`, CANON.speed, CANON.alt])
    hx += chip(g, s, hx, 36) + 10;
  chip(g, `FUEL ${CANON.fuel} · BINGO ${CANON.bingo}`, 950, 36, C.lime);
  g.restore();
}
