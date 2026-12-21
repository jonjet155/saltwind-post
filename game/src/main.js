// HALCYON RUN — HUD, screens and the playable loop over the real-time 3D lagoon.
import { Scene } from './gl.js';
import { CLOCK, FLIGHTS, RINGS, REFITS, FEATS, AIRCRAFT, PEOPLE, SORTIES } from './data.js';

const W = 1280, H = 720;
const glCanvas = document.getElementById('gl');
const hud = document.getElementById('hud');
const ctx = hud.getContext('2d');
const scene = new Scene(glCanvas);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) document.getElementById('help').style.display = 'none';
const INK = '#0b2233', PANEL = 'rgba(8,34,48,0.88)', GOLD = '#ffc21c', RED = '#ff3b30',
  TEAL = '#17b6a4', CREAM = '#fdf6e3', MUT = '#b9d4de', GREEN = '#3ddc84', AMBER = '#ffb02e';
const F = (w, s) => `${w} ${s}px "Segoe UI", "Noto Sans", Arial, sans-serif`;

function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function txt(s, x, y, font, col = CREAM, align = 'left') {
  ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function outlined(s, x, y, font, fill, align = 'center') {
  ctx.font = font; ctx.textAlign = align; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.strokeText(s, x, y);
  ctx.fillStyle = fill; ctx.fillText(s, x, y);
}
function avatar(x, y, r, skin, hair, hat) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.fillStyle = '#f7c873'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.58, 0, 7); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x, y - r * 0.28, r * 0.62, Math.PI, 0); ctx.fill();
  ctx.fillStyle = hat; ctx.fillRect(x - r * 0.78, y - r * 0.52, r * 1.56, r * 0.30);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x - r * 0.22, y + r * 0.10, r * 0.07, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.22, y + r * 0.10, r * 0.07, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath();
  ctx.arc(x, y + r * 0.30, r * 0.26, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.strokeStyle = '#123'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.arc(x, y, r * 0.82, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); // headset band
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}
function gauge(x, y, r, label, value, frac, unit) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = '#10222e'; ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 5, 0, 7); ctx.clip();
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, 'rgba(255,255,255,0.20)'); g.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    ctx.strokeStyle = i % 5 === 0 ? CREAM : MUT; ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12));
    ctx.lineTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)); ctx.stroke();
  }
  const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); ctx.stroke();
  ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  txt(label, x, y + r - 16, F(700, 12), MUT, 'center');
  txt(value, x, y + r + 2, F(800, 17), CREAM, 'center');
  if (unit) txt(unit, x, y - r + 20, F(700, 11), MUT, 'center');
}
function chip(x, y, w, title, sub, col) {
  rr(x, y, w, 52, 9, PANEL, 'rgba(255,255,255,0.25)');
  ctx.fillStyle = col; ctx.fillRect(x, y + 8, 6, 36);
  txt(title, x + 16, y + 24, F(800, 19), col);
  txt(sub, x + 16, y + 44, F(600, 14), MUT);
}
function minimap(x, y, w, h) {
  rr(x, y, w, h, 12, 'rgba(9,58,74,0.92)', 'rgba(255,255,255,0.35)');
  const isles = [[.2,.3,.13],[.42,.2,.10],[.62,.34,.15],[.82,.22,.11],[.3,.62,.12],
    [.55,.58,.09],[.76,.66,.13],[.16,.82,.09],[.45,.84,.11],[.88,.5,.08]];
  for (const [ix, iy, ir] of isles) {
    ctx.fillStyle = '#57b06a'; ctx.beginPath();
    ctx.ellipse(x + ix * w, y + iy * h, ir * w, ir * h * 0.72, ix * 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fd694'; ctx.beginPath();
    ctx.ellipse(x + ix * w - 3, y + iy * h - 3, ir * w * 0.6, ir * h * 0.42, ix * 3, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.beginPath();
  ctx.moveTo(x + w * 0.14, y + h * 0.86); ctx.lineTo(x + w * 0.82, y + h * 0.20); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + w * 0.52, y + h * 0.50, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(70,88,110,0.85)'; ctx.beginPath();
  ctx.ellipse(x + w * 0.10, y + h * 0.28, w * 0.16, h * 0.30, 0.2, 0, 7); ctx.fill();
  txt('⚡', x + w * 0.10, y + h * 0.34, F(800, 22), GOLD, 'center');
}
function tape(x, y, label, vals, big, unit) {
  rr(x, y, 92, 196, 12, PANEL, 'rgba(255,255,255,0.3)');
  txt(label, x + 46, y + 26, F(800, 15), MUT, 'center');
  txt(vals[0], x + 46, y + 62, F(700, 22), MUT, 'center');
  rr(x + 8, y + 74, 76, 42, 7, null, GOLD);
  txt(vals[1], x + 46, y + 105, F(900, 30), CREAM, 'center');
  txt(vals[2], x + 46, y + 146, F(700, 22), MUT, 'center');
  txt(big, x + 46, y + 186, F(900, 30), CREAM, 'center');
  if (unit) txt(unit, x + 46, y + 196 + 22, F(800, 14), GREEN, 'center');
}
function decisionCard(x, y, w, auto) {
  rr(x, y, w, 118, 12, 'rgba(40,14,10,0.90)', RED);
  txt(`DECISION · AUTO ${auto}s`, x + 16, y + 28, F(900, 19), AMBER);
  txt('LAND NOW', x + 16, y + 62, F(900, 23), GREEN);
  txt('−0 min · 31 kg', x + w - 14, y + 62, F(700, 15), CREAM, 'right');
  txt('GO AROUND', x + 16, y + 98, F(900, 23), RED);
  txt('−6 min · 24 kg', x + w - 14, y + 98, F(700, 15), CREAM, 'right');
}
function instrumentStrip(y) {
  rr(10, y, 1260, 118, 14, 'rgba(24,16,10,0.94)', '#8a6a45');
  const lamps = ['GEAR UP', 'FLAPS UP', 'LANDING LT', 'LOW FUEL', 'STALL', 'HOT ENG'];
  lamps.forEach((s, i) => {
    const x = 178 + i * 158;
    rr(x, y + 8, 140, 24, 6, i === 2 ? '#5a3d10' : 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.18)');
    txt(s, x + 70, y + 25, F(800, 14), i === 2 ? GOLD : MUT, 'center');
  });
  txt('INSTRUMENTS', 26, y + 34, F(900, 17), AMBER);
  txt('● PANEL LIGHTS ON', 26, y + 58, F(700, 13), GREEN);
  txt('LAYANG-3', 26, y + 92, F(900, 30), CREAM);
  gauge(248, y + 66, 40, 'AIRSPEED', '96', 0.48, 'KT');
  // attitude ball
  ctx.beginPath(); ctx.arc(352, y + 66, 40, 0, 7); ctx.fillStyle = '#3d8bc2'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(352, y + 66, 40, 0, 7); ctx.clip();
  ctx.translate(352, y + 66); ctx.rotate(-0.52);
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-50, 2, 100, 50);
  ctx.fillStyle = '#fff'; ctx.fillRect(-50, -1, 100, 3); ctx.restore();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(352, y + 66, 40, 0, 7); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(322, y + 66); ctx.lineTo(344, y + 66); ctx.lineTo(352, y + 74);
  ctx.lineTo(360, y + 66); ctx.lineTo(382, y + 66); ctx.stroke();
  txt('ATTITUDE', 352, y + 112, F(700, 12), MUT, 'center');
  gauge(456, y + 66, 40, 'ALT · FT', '1,240', 0.62);
  gauge(560, y + 66, 40, 'TURN COORD', '30° R', 0.78);
  gauge(664, y + 66, 40, 'HEADING', '117°', 0.33);
  gauge(768, y + 66, 40, 'VERT SPEED', '0', 0.5);
  gauge(856, y + 50, 25, 'FUEL L', '29', 0.58);
  gauge(856, y + 90, 18, 'HULL', '88%', 0.88);
  gauge(928, y + 50, 25, 'FUEL R', '29', 0.58);
  gauge(928, y + 90, 18, 'ENG', '76%', 0.76);
  rr(984, y + 40, 262, 66, 10, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.25)');
  txt('THROTTLE', 1115, y + 64, F(900, 19), AMBER, 'center');
  txt('BEST RANGE', 1010, y + 94, F(700, 12), MUT, 'center');
  rr(1052, y + 80, 150, 12, 6, '#33424e');
  rr(1052, y + 80, 108, 12, 6, TEAL);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(1160, y + 86, 13, 0, 7); ctx.fill();
  txt('72%', 1224, y + 94, F(900, 22), CREAM, 'right');
}
function footerScale() {
  ctx.fillStyle = 'rgba(6,24,36,0.92)'; ctx.fillRect(0, H - 26, W, 26);
  txt(`24 sorties × 3 aircraft × 25 days = ${FLIGHTS.toLocaleString('en-US')} flights · ${RINGS} rings · ${REFITS.length} refits · ${FEATS.length} feats · 96 KT IN BAND · 1,240 FT · BINGO +19 kg`,
    W / 2, H - 7, F(800, 17), GOLD, 'center');
}

// ---------- COVER ----------
function drawCover(st) {
  ctx.clearRect(0, 0, W, H);
  // mission checklist, top-left
  rr(14, 12, 372, 196, 14, PANEL, 'rgba(255,255,255,0.3)');
  txt('LAYANG-3 · SORTIE 1 · STAGE 1/2', 32, 42, F(900, 19), GOLD);
  txt('Thread the 6 rings', 32, 80, F(900, 34), CREAM);
  txt('Progress 2 / 6 · 4 to go   ◎ 2,450 cr', 32, 108, F(700, 18), MUT);
  const checks = [['Leave Tern Cay', 1], ['Thread ring 3 of 6', 0],
    ['Fuel above bingo', 1], ['Home before the squall', 0]];
  checks.forEach(([s, done], i) => {
    const y = 132 + i * 21;
    ctx.strokeStyle = done ? GREEN : MUT; ctx.lineWidth = 2.4;
    ctx.strokeRect(32, y - 14, 16, 16);
    if (done) { ctx.beginPath(); ctx.moveTo(35, y - 6); ctx.lineTo(39, y - 1);
      ctx.lineTo(47, y - 13); ctx.stroke(); }
    txt(s, 58, y, F(700, 18), done ? GREEN : CREAM);
  });
  // squall clock, top-centre
  rr(412, 12, 456, 78, 14, PANEL, RED);
  txt('SQUALL LANDFALL IN', 432, 44, F(900, 20), '#ff8a7a');
  txt('PHASE 3/3 · THE WALL · 1.4 NM', 432, 72, F(700, 15), MUT);
  txt(CLOCK, 852, 70, F(900, 56), RED, 'right');
  rr(402, 98, 476, 34, 9, PANEL);
  '7 8 E 10 11 12 13 14 15 16 17 S'.split(' ').forEach((s, i) =>
    txt(s, 430 + i * 36, 122, F(800, 17), s === 'E' || s === 'S' ? GOLD : CREAM, 'center'));
  txt('117°', 640, 152, F(800, 17), CREAM, 'center');
  minimap(1086, 12, 180, 132);
  txt('TERN CAY · HOME 0.7 NM', 1266, 168, F(800, 15), CREAM, 'right');
  // title over the scene
  outlined('HALCYON RUN', 640, 222, F(900, 74), GOLD);
  rr(430, 234, 420, 40, 20, 'rgba(8,34,48,0.85)');
  txt('Borrow a wing, beat the squall home.', 640, 262, F(800, 21), CREAM, 'center');
  tape(14, 262, 'KT', ['106', '96', '86'], '96', 'IN BAND');
  tape(1174, 262, 'FT AGL', ['1,340', '1,240', '1,140'], '1,240');
  rr(742, 292, 372, 44, 10, PANEL);
  txt('RING 3/6 · 438 m · 0.24 NM · ≤130 KT', 760, 321, F(800, 20), CREAM);
  chip(14, 470, 252, 'CLEAN TURN · 30° BANK', '+8,400 ON SPEED · ON RAILS ×1.5', GREEN);
  chip(372, 470, 168, 'FLOAT 62%', 'pulls left', AMBER);
  chip(550, 470, 168, 'ENGINE 76%', 'thrust −11%', AMBER);
  chip(728, 470, 252, 'BORROWED STRUT', 'lifts left · hold 3° right', GOLD);
  decisionCard(990, 464, 276, st.auto);
  rr(990, 416, 276, 40, 10, PANEL);
  txt('SCORE', 1006, 442, F(800, 16), MUT);
  txt('111,100', 1252, 444, F(900, 29), CREAM, 'right');
  // radio
  rr(14, 528, 640, 42, 10, PANEL);
  avatar(42, 549, 18, '#c98a5e', '#2b1c12', TEAL);
  txt(PEOPLE.nara.name, 72, 546, F(900, 15), GOLD);
  txt(PEOPLE.nara.line, 72, 565, F(700, 17), CREAM);
  txt('★ Feats 10/60 · Refits 8/96 · BINGO +19', 838, 552, F(800, 17), GOLD, 'center');
  instrumentStrip(576);
  footerScale();
}

// ---------- COCKPIT ----------
function drawCockpit(st) {
  ctx.clearRect(0, 0, W, H);
  // rain on glass
  ctx.strokeStyle = 'rgba(220,240,250,0.55)'; ctx.lineWidth = 2;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    const x = 120 + rnd() * 1040, y = 30 + rnd() * 300, l = 14 + rnd() * 42;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.28, y + l); ctx.stroke();
    ctx.fillStyle = 'rgba(230,245,252,0.8)';
    ctx.beginPath(); ctx.arc(x - l * 0.28, y + l, 2.4, 0, 7); ctx.fill();
  }
  // canopy frame + pillars (no hands, no yoke grip in frame)
  ctx.fillStyle = '#14242f';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(70, 470); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1130, 0); ctx.lineTo(1210, 470); ctx.lineTo(W, 560); ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(150, 34, 980, 5);
  outlined('FINAL APPROACH', 640, 152, F(900, 50), CREAM);
  rr(452, 162, 376, 38, 19, 'rgba(8,34,48,0.85)');
  txt('TERN CAY WATER LANE · WIND 117° / 18 KT', 640, 187, F(800, 18), GOLD, 'center');
  rr(412, 12, 456, 78, 14, PANEL, RED);
  txt('SQUALL LANDFALL IN', 432, 44, F(900, 20), '#ff8a7a');
  txt('PHASE 3/3 · THE WALL · 1.4 NM', 432, 72, F(700, 15), MUT);
  txt(CLOCK, 852, 70, F(900, 56), RED, 'right');
  // PAPI + lane label over the 3D water lane
  rr(508, 306, 264, 38, 9, PANEL);
  txt('PAPI ●●○○ · ON GLIDE 3.0°', 640, 331, F(800, 19), GREEN, 'center');
  chip(104, 356, 230, 'FLOAT 62%', 'pulls left on step', AMBER);
  chip(946, 356, 230, 'BORROWED STRUT', 'hold 3° right · donor grounded', GOLD);
  decisionCard(492, 352, 296, st.auto);
  // glareshield + panel
  const g = ctx.createLinearGradient(0, 452, 0, 720);
  g.addColorStop(0, '#2a1d12'); g.addColorStop(0.18, '#1a2b36'); g.addColorStop(1, '#0d1c26');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(0, 512); ctx.quadraticCurveTo(640, 428, W, 512);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(0, 512); ctx.quadraticCurveTo(640, 428, W, 512); ctx.stroke();
  const lamps = [['GEAR UP', MUT], ['FLAPS 20°', GOLD], ['LANDING LT', GOLD],
    ['LOW FUEL', RED], ['STALL', MUT], ['HOT ENG', AMBER]];
  lamps.forEach(([s, c], i) => {
    const x = 250 + i * 132;
    rr(x, 486, 120, 26, 6, 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.2)');
    txt(s, x + 60, 504, F(800, 14), c, 'center');
  });
  gauge(180, 606, 62, 'AIRSPEED · KT', '96', 0.48);
  // attitude
  ctx.beginPath(); ctx.arc(340, 606, 62, 0, 7); ctx.fillStyle = '#3d8bc2'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(340, 606, 62, 0, 7); ctx.clip();
  ctx.translate(340, 606); ctx.rotate(-0.10);
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-80, 4, 160, 80);
  ctx.fillStyle = '#fff'; ctx.fillRect(-80, -2, 160, 4);
  for (const dy of [-28, -14, 18, 32]) ctx.fillRect(-24, dy, 48, 3);
  ctx.restore();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(340, 606, 62, 0, 7); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(292, 606); ctx.lineTo(328, 606); ctx.lineTo(340, 618);
  ctx.lineTo(352, 606); ctx.lineTo(388, 606); ctx.stroke();
  txt('ATTITUDE · 3° R', 340, 682, F(700, 14), MUT, 'center');
  gauge(500, 606, 62, 'ALTITUDE · FT', '1,240', 0.62);
  gauge(660, 606, 62, 'HEADING', '117°', 0.33);
  gauge(820, 606, 62, 'VERT SPEED', '−420', 0.36);
  gauge(960, 578, 40, 'FUEL · KG', '38', 0.58);
  gauge(960, 664, 32, 'ENGINE', '76%', 0.76);
  gauge(1064, 578, 40, 'RPM ×100', '23', 0.72);
  gauge(1064, 664, 32, 'HULL', '88%', 0.88);
  rr(1130, 540, 132, 132, 12, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.25)');
  txt('THROTTLE', 1196, 570, F(900, 17), AMBER, 'center');
  rr(1188, 584, 16, 62, 8, '#33424e'); rr(1188, 602, 16, 44, 8, TEAL);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(1196, 600, 15, 0, 7); ctx.fill();
  txt('72%', 1196, 664, F(900, 24), CREAM, 'center');
  // taped note + radio
  ctx.save(); ctx.translate(170, 300); ctx.rotate(-0.06);
  ctx.fillStyle = '#f7e8b8'; ctx.fillRect(-86, -34, 172, 68);
  txt('BIMO: strut lifts', 0, -8, F(800, 17), '#4a3418', 'center');
  txt('LEFT — hold 3° R!', 0, 16, F(800, 17), '#4a3418', 'center'); ctx.restore();
  rr(880, 214, 330, 74, 11, PANEL);
  avatar(914, 251, 24, '#c98a5e', '#2b1c12', TEAL);
  txt(PEOPLE.nara.name, 948, 244, F(900, 15), GOLD);
  txt('“Lane is yours, Layang-3.”', 948, 268, F(700, 17), CREAM);
  footerScale();
}

// ---------- CAMPAIGN ----------
function drawCampaign(st) {
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d3a52'); g.addColorStop(1, '#08222f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  outlined('HALCYON RUN · SORTIE BOOK', 640, 58, F(900, 46), GOLD);
  txt(`Day 7 of 25 · squall landfall ${CLOCK} · every flight priced in minutes and fuel`,
    640, 90, F(700, 19), MUT, 'center');
  // named lagoon chart
  rr(24, 108, 620, 400, 16, 'rgba(10,74,94,0.95)', 'rgba(255,255,255,0.3)');
  txt('THE HALCYON LAGOON', 48, 140, F(900, 20), GOLD);
  const nodes = [['Tern Cay', .18, .78, 'HOME'], ['Pelican Reef', .38, .55, 'tower'],
    ['Karang Layang', .60, .38, 'rings'], ['Laguna Rumbia', .80, .58, 'fuel'],
    ['Teluk Lumpur', .30, .30, 'mudflat'], ['Bukit Kabut', .72, .20, 'fog'],
    ['Sawah Lumut', .52, .80, 'paddies'], ['Dermaga Lumut', .88, .82, 'dock']];
  ctx.strokeStyle = 'rgba(255,194,28,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
  ctx.beginPath();
  nodes.forEach(([, nx, ny], i) => { const x = 24 + nx * 620, y = 108 + ny * 400;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.stroke(); ctx.setLineDash([]);
  for (const [name, nx, ny, tag] of nodes) {
    const x = 24 + nx * 620, y = 108 + ny * 400;
    ctx.fillStyle = '#57b06a'; ctx.beginPath(); ctx.ellipse(x, y, 34, 20, nx * 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fd694'; ctx.beginPath(); ctx.ellipse(x - 6, y - 5, 20, 11, nx * 4, 0, 7); ctx.fill();
    ctx.fillStyle = name === 'Tern Cay' ? RED : GOLD;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(name, x, y + 38, F(800, 16), CREAM, 'center');
    txt(tag, x, y + 56, F(700, 13), MUT, 'center');
  }
  ctx.fillStyle = 'rgba(70,88,110,0.9)'; ctx.beginPath();
  ctx.ellipse(90, 258, 54, 88, 0.25, 0, 7); ctx.fill();
  txt('⚡ SQUALL', 90, 254, F(900, 17), GOLD, 'center');
  txt(CLOCK, 90, 280, F(900, 24), RED, 'center');
  // sortie book rows
  rr(664, 108, 592, 400, 16, PANEL, 'rgba(255,255,255,0.3)');
  txt('TODAY · 24 SORTIES · PICK THE NEXT JOB', 688, 140, F(900, 20), GOLD);
  const rows = SORTIES.filter(s => s.day === 7).slice(0, 6);
  rows.forEach((s, i) => {
    const y = 158 + i * 56;
    rr(680, y, 560, 48, 9, i === 0 ? 'rgba(255,194,28,0.16)' : 'rgba(255,255,255,0.05)',
      i === 0 ? GOLD : 'rgba(255,255,255,0.14)');
    txt(`${s.n}. ${s.job}`, 696, y + 21, F(800, 18), CREAM);
    txt(`${s.from} → ${s.to} · ⚠ ${s.hazard}`, 696, y + 41, F(600, 14), MUT);
    txt(`${s.pay.toLocaleString('en-US')} cr`, 1224, y + 21, F(900, 18), GOLD, 'right');
    txt(`fuel ${s.fuelKg} kg · 6 rings`, 1224, y + 41, F(600, 14), MUT, 'right');
  });
  txt(`…and 18 more today · ${FLIGHTS.toLocaleString('en-US')} flights a season · ${RINGS} rings · ${REFITS.length} refits · ${FEATS.length} feats`,
    960, 496, F(700, 15), MUT, 'center');
  // what happened + fleet
  rr(24, 522, 620, 158, 16, 'rgba(24,16,10,0.94)', '#8a6a45');
  txt('WHAT HAPPENED · LAST SORTIE', 48, 552, F(900, 19), AMBER);
  txt('GRADE', 430, 552, F(800, 15), MUT, 'center');
  outlined('A', 512, 606, F(900, 72), GREEN);
  txt('Rings 6/6 · beat the wall by 0:47', 48, 586, F(800, 20), CREAM);
  txt('Borrowed strut held · float 62% · fuel 31 kg', 48, 616, F(700, 17), MUT);
  txt('Pay 2,450 cr · feat ★ Beat the Wall II', 48, 644, F(700, 17), GOLD);
  txt('score 111,100', 512, 640, F(800, 17), MUT, 'center');
  rr(664, 522, 592, 158, 16, PANEL, 'rgba(255,255,255,0.3)');
  txt('FLEET · BORROW A PART, GROUND THE DONOR', 688, 552, F(900, 19), GOLD);
  AIRCRAFT.forEach((a, i) => {
    const y = 566 + i * 36;
    const col = a.state === 'GROUNDED' ? RED : a.state === 'PATCHED' ? AMBER : GREEN;
    txt(a.id, 688, y + 18, F(900, 20), CREAM);
    txt(a.role, 812, y + 18, F(600, 15), MUT);
    rr(1010, y, 120, 26, 7, null, col);
    txt(a.state, 1070, y + 19, F(900, 15), col, 'center');
    rr(1150, y + 6, 86, 12, 6, '#33424e');
    rr(1150, y + 6, 86 * a.hull / 100, 12, 6, col);
  });
  footerScale(); void st;
}

// ---------- TURNAROUND ----------
function drawTurnaround(st) {
  ctx.clearRect(0, 0, W, H);
  outlined('TURNAROUND · PICK 1 OF 3', 640, 64, F(900, 50), GOLD);
  rr(392, 76, 496, 38, 19, 'rgba(8,34,48,0.85)');
  txt(`Squall landfall ${CLOCK} · every minute is priced`, 640, 101, F(800, 19), CREAM, 'center');
  chip(24, 24, 240, 'LAYANG-3 · HULL 88%', 'float 62% · engine 76%', AMBER);
  chip(1016, 24, 240, 'LAYANG-2 · GROUNDED', 'donor · strut already lent', RED);
  const cards = [
    ['FIX IT', '−18 MIN', 'Bimo swaps the float strut', 'land 31 kg · no quirk tomorrow', GREEN, 'purse −480 cr'],
    ['BORROW IT', '−0 MIN', 'Take LAYANG-2’s aileron cable', 'donor stays GROUNDED · lifts left', GOLD, 'hold 3° right'],
    ['FLY IT BROKEN', '−0 MIN', 'Skip it — the fault rides along', 'float pulls left · −6 min if it worsens', RED, 'fault persists'],
  ];
  cards.forEach(([title, price, a, b, col, foot], i) => {
    const x = 44 + i * 412, y = 470;
    rr(x, y, 384, 196, 16, 'rgba(8,34,48,0.93)', col);
    txt(title, x + 24, y + 48, F(900, 30), col);
    txt(price, x + 360, y + 48, F(900, 30), CREAM, 'right');
    txt(a, x + 24, y + 92, F(800, 20), CREAM);
    txt(b, x + 24, y + 124, F(700, 17), MUT);
    rr(x + 24, y + 140, 336, 36, 9, 'rgba(255,255,255,0.07)');
    txt(foot, x + 192, y + 165, F(800, 17), col, 'center');
    txt(`press ${i + 1}`, x + 192, y + 192, F(700, 13), MUT, 'center');
  });
  rr(24, 404, 760, 52, 11, PANEL);
  avatar(56, 430, 21, '#a9713f', '#17100a', CORAL_HAT);
  txt(PEOPLE.bimo.name, 88, 426, F(900, 15), GOLD);
  txt(PEOPLE.bimo.line, 88, 448, F(700, 17), CREAM);
  rr(800, 404, 456, 52, 11, PANEL);
  txt('NEXT SORTIE · serum run → Pelican Reef', 816, 426, F(800, 17), CREAM);
  txt('pay 2,450 cr · fuel 31 kg · 6 rings', 816, 448, F(700, 15), MUT);
  footerScale(); void st;
}
const CORAL_HAT = '#e4572e';

// ---------- state + loop ----------
const S = { screen: shot ? Number(shot) : 1, t: 0, auto: 7, roll: 0.52, pitch: 0,
  speed: 96, alt: 1240, rings: 2, score: 111100, keys: {}, decided: '' };
const SHOT_STATE = {
  1: { camPos: [-9.2, 7.8, 13.2], camLook: [0.6, 1.9, 0],
       plane: { x: -1.6, y: 3.2, z: 0.4, roll: 0.42, pitch: 0.02, yaw: 0.55 },
       ring: { x: 2.1, y: 3.55, z: -1.8, yaw: 0.55 } },
  2: { camPos: [14, 4.9, 25], camLook: [14, 1.6, -24],
       plane: { x: -60, y: -30, z: -60, roll: 0 }, ring: { x: 14, y: 5.4, z: -11, yaw: Math.PI / 2 } },
  3: { camPos: [0, 30, 60], camLook: [0, 0, -30],
       plane: { x: -60, y: -30, z: -60, roll: 0 }, ring: null },
  4: { camPos: [-12.5, 3.4, 14.5], camLook: [0.4, 1.2, 0],
       plane: { x: -0.4, y: 2.35, z: 0, roll: 0.03, pitch: 0, yaw: -0.12 },
       ring: { x: 15, y: 4.4, z: -13, yaw: -0.4 } },
};
function frame(now) {
  S.t = now / 1000;
  if (!shot) update();
  const st = SHOT_STATE[S.screen] || SHOT_STATE[1];
  const live = shot ? st : liveState(st);
  scene.render(W, H, { ...live, time: shot ? 2.4 : S.t, flash: !!shot });
  [null, drawCover, drawCockpit, drawCampaign, drawTurnaround][S.screen](S);
  if (!shot) requestAnimationFrame(frame);
}
function liveState(st) {
  if (S.screen !== 1) return st;
  const bob = Math.sin(S.t * 1.3) * 0.14;
  return { ...st, plane: { ...st.plane, y: st.plane.y + bob, roll: S.roll,
      pitch: S.pitch }, camPos: [st.camPos[0], st.camPos[1] + Math.sin(S.t * 0.4) * 0.4, st.camPos[2]] };
}
let last = 0;
function update() {
  const dt = Math.min(0.05, (performance.now() - last) / 1000 || 0.016); last = performance.now();
  if (S.keys.ArrowLeft || S.keys.a) S.roll = Math.min(0.9, S.roll + dt * 1.4);
  if (S.keys.ArrowRight || S.keys.d) S.roll = Math.max(-0.9, S.roll - dt * 1.4);
  if (S.keys.ArrowUp || S.keys.w) S.pitch = Math.min(0.35, S.pitch + dt);
  if (S.keys.ArrowDown || S.keys.s) S.pitch = Math.max(-0.35, S.pitch - dt);
  S.auto = Math.max(0, S.auto - dt);
  if (S.auto === 0 && !S.decided) { S.decided = 'LAND NOW (auto)'; S.screen = 4; }
}
addEventListener('keydown', e => {
  S.keys[e.key] = true;
  if (e.key >= '1' && e.key <= '4' && S.screen === 4 && e.key <= '3') {
    S.screen = 3; S.auto = 7; S.decided = '';
    try { localStorage.setItem('halcyon-pick', e.key); } catch { /* offline */ }
  } else if (e.key === 'Enter') {
    S.screen = S.screen % 4 + 1; S.auto = 7; S.decided = '';
  } else if (e.key.toLowerCase() === 'l') { S.decided = 'LAND NOW'; S.screen = 4; }
  else if (e.key.toLowerCase() === 'g') { S.decided = 'GO AROUND'; S.screen = 2; S.auto = 7; }
});
addEventListener('keyup', e => { S.keys[e.key] = false; });
hud.addEventListener('pointerdown', e => {
  const r = hud.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * W;
  if (S.screen === 1) { S.decided = x > 990 ? 'LAND NOW' : ''; if (x > 990) S.screen = 4; }
  else { S.screen = S.screen % 4 + 1; S.auto = 7; }
});
requestAnimationFrame(frame);
