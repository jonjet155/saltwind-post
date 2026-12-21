// The four judged scenes plus the live chase view. Panels live in corners
// and strips; the scene, the plane and the front clock read first.
import { dawnSky, cloudLayers, farHills, rainFront, paddyDelta, targetRing,
  floatplane, planeShadow, rainStreaks, cloud } from './art.js';
import { panel, text, wrapText, chip, bar, gauge, lamp, avatar,
  INK, DIM, AMBER, RED, TEAL } from './ui.js';
import { FINAL, SCALE, CREW, SORTIES, AIRCRAFT, FEATS, REFITS } from './data.js';

export const W = 1280, H = 720;
const scaleLine = () =>
  `${SCALE.flights.toLocaleString('en-US')} flights = 24 sorties × 3 aircraft × 25 days · ` +
  `${SCALE.rings} rings · ${SCALE.refits} refits · ${SCALE.feats} feats`;

function world(c, t, horizon, boltX = 215) {
  dawnSky(c, W, H, horizon);
  cloudLayers(c, W, horizon, t);
  farHills(c, W, horizon);
  rainFront(c, W, horizon, t, boltX);
  paddyDelta(c, W, H, horizon, t);
}

export function drawCover(c, t, s = FINAL) {
  const horizon = 452;
  world(c, t, horizon);
  planeShadow(c, 700, 548, 560, .42);
  targetRing(c, 712, 292, 208, t);
  floatplane(c, 688, 318 + Math.sin(t * 1.6) * 5, 1.06, -0.055 + Math.sin(t * .9) * .012, t);
  rainStreaks(c, 520, 520, t, 60, .3);
  // title over the dark front, clear of the bolt
  text(c, 'MONSOON POST', 28, 62, 56, INK, 'left', 900);
  text(c, 'mail runs over the Sungai Lumut delta', 30, 96, 21, '#ffd9a0', 'left', 700);
  text(c, 'SORTIE 24/24 · RING 6/6 · clinic vials aboard', 30, 126, 19, DIM, 'left', 700);
  // giant front clock, top right
  text(c, 'RAIN FRONT HITS THE DOCK IN', 1252, 52, 20, '#ffd9a0', 'right', 800);
  text(c, s.frontClock, 1256, 146, 104, '#ffffff', 'right', 900);
  text(c, '96 KT IN BAND · 1,240 FT · HDG 118°', 1252, 182, 21, TEAL, 'right', 800);
  // instrument strip, right side only, above the decision band
  panel(c, 648, 500, 608, 44, 12, .82);
  text(c, 'FUEL 38 KG', 672, 530, 24, AMBER, 'left', 900);
  bar(c, 812, 518, 150, 38 / 80, AMBER);
  text(c, 'BINGO +19 KG KEPT', 982, 530, 22, TEAL, 'left', 800);
  // decision band
  const y = 556, hh = 148;
  panel(c, 24, y, 302, hh);
  text(c, '1 · LAND NOW', 44, y + 42, 32, TEAL, 'left', 900);
  text(c, '4 MIN to the water strip', 44, y + 78, 21, INK, 'left', 700);
  text(c, 'lands with bingo +19 kg', 44, y + 108, 20, DIM, 'left', 600);
  text(c, 'front still 0:47 out', 44, y + 134, 20, DIM, 'left', 600);
  panel(c, 338, y, 302, hh);
  text(c, '2 · GO AROUND', 358, y + 42, 32, AMBER, 'left', 900);
  text(c, '11 MIN · burns 31 kg', 358, y + 78, 21, INK, 'left', 700);
  text(c, 'bingo gone, front on top', 358, y + 108, 20, DIM, 'left', 600);
  text(c, 'AUTO DECIDES IN 7s', 358, y + 134, 20, RED, 'left', 900);
  panel(c, 652, y, 318, hh);
  text(c, 'DAMAGE CARRIED', 672, y + 36, 20, '#ffd9a0', 'left', 900);
  const dmg = [['LEFT STRUT', 'borrowed · hold 3° R'], ['RIGHT FLOAT', 'dented · +4 kg drag'],
    ['PROP', 'nicked · −3 kt top'], ['RADIO', 'crackles · range ½']];
  dmg.forEach((d, i) => {
    text(c, d[0], 672, y + 62 + i * 23, 17, INK, 'left', 800);
    text(c, d[1], 800, y + 62 + i * 23, 17, i === 0 ? AMBER : DIM, 'left', 700);
  });
  panel(c, 982, y, 274, hh);
  avatar(c, 1032, y + 52, 36, 'laras');
  text(c, 'LARAS', 1082, y + 44, 24, INK, 'left', 900);
  text(c, 'dock radio', 1082, y + 70, 18, DIM, 'left', 600);
  wrapText(c, CREW.radio.quote, 1002, y + 112, 238, 18, '#ffe2b0', 23);
}

function pfd(c, x, y, w, h, t, bankDeg) {
  panel(c, x, y, w, h, 16, .96);
  const cx = x + w / 2, cy = y + h / 2 + 6, r = h * .4;
  c.save();
  c.beginPath(); c.roundRect(x + 52, y + 34, w - 104, h - 52, 12); c.clip();
  c.translate(cx, cy); c.rotate(bankDeg * Math.PI / 180);
  const sky = c.createLinearGradient(0, -r * 1.6, 0, 0);
  sky.addColorStop(0, '#2e6a9a'); sky.addColorStop(1, '#7fc4de');
  c.fillStyle = sky; c.fillRect(-w, -h, w * 2, h);
  const gnd = c.createLinearGradient(0, 0, 0, r * 1.6);
  gnd.addColorStop(0, '#8a6a3a'); gnd.addColorStop(1, '#4c3a20');
  c.fillStyle = gnd; c.fillRect(-w, 0, w * 2, h);
  c.fillStyle = '#ffffff'; c.fillRect(-w, -2, w * 2, 4);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5;
  for (const p of [-20, -10, 10, 20]) {
    const py = -p * 2.4, pw = p % 20 === 0 ? 52 : 32;
    c.beginPath(); c.moveTo(-pw, py); c.lineTo(-14, py);
    c.moveTo(14, py); c.lineTo(pw, py); c.stroke();
    text(c, String(Math.abs(p)), -pw - 8, py + 6, 15, INK, 'right', 700);
  }
  c.restore();
  // fixed aircraft symbol + bank pointer
  c.strokeStyle = AMBER; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - 62, cy); c.lineTo(cx - 20, cy); c.lineTo(cx - 12, cy + 12);
  c.moveTo(cx + 62, cy); c.lineTo(cx + 20, cy); c.lineTo(cx + 12, cy + 12); c.stroke();
  c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fillStyle = AMBER; c.fill();
  const ba = (-90 + bankDeg) * Math.PI / 180;
  c.beginPath();
  c.moveTo(cx + Math.cos(ba) * (r + 9), cy + Math.sin(ba) * (r + 9));
  c.lineTo(cx + Math.cos(ba + .12) * (r + 2), cy + Math.sin(ba + .12) * (r + 2));
  c.lineTo(cx + Math.cos(ba - .12) * (r + 2), cy + Math.sin(ba - .12) * (r + 2));
  c.closePath(); c.fillStyle = AMBER; c.fill();
  // speed + altitude tapes, values riding the tape
  const tape = (tx, value, label, step, color) => {
    c.save(); c.beginPath(); c.roundRect(tx, y + 34, 46, h - 52, 8); c.clip();
    c.fillStyle = 'rgba(6,16,22,.92)'; c.fillRect(tx, y + 34, 46, h - 52);
    for (let i = -4; i <= 4; i++) {
      const v = value + i * step, ty = cy - i * 30 + Math.sin(t * 2.2) * 2;
      text(c, String(v), tx + 23, ty + 6, 16, DIM, 'center', 700);
      c.fillStyle = DIM; c.fillRect(tx + 36, ty - 1, 8, 2);
    }
    c.restore();
    panel(c, tx - 3, cy - 19, 52, 38, 8, .97);
    text(c, String(value), tx + 23, cy + 9, 24, color, 'center', 900);
    text(c, label, tx + 23, y + 26, 16, DIM, 'center', 800);
  };
  tape(x + 4, 96, 'KT', 10, TEAL);
  tape(x + w - 50, 1240, 'FT', 100, INK);
  text(c, 'HDG 118°', cx + 74, y + 26, 19, INK, 'center', 900);
  text(c, 'BANK 8° L · holding 3° R', cx, y + h - 8, 16, AMBER, 'center', 800);
}

function hsi(c, x, y, r, t) {
  const g = c.createRadialGradient(x - r * .4, y - r * .4, r * .15, x, y, r);
  g.addColorStop(0, '#2c4a52'); g.addColorStop(1, '#08161c');
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
  c.strokeStyle = '#d9b878'; c.lineWidth = 3; c.stroke();
  c.save(); c.translate(x, y); c.rotate(-118 * Math.PI / 180 + Math.sin(t * .7) * .01);
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18, big = i % 9 === 0;
    c.strokeStyle = big ? INK : DIM; c.lineWidth = big ? 3.5 : 2;
    c.beginPath();
    c.moveTo(Math.cos(a) * r * .82, Math.sin(a) * r * .82);
    c.lineTo(Math.cos(a) * r * .94, Math.sin(a) * r * .94); c.stroke();
    if (i % 3 === 0) text(c, String(i * 10).padStart(2, '0'),
      Math.cos(a) * r * .66, Math.sin(a) * r * .66 + 6, 16, INK, 'center', 800);
  }
  c.restore();
  // course needle to the dock + deviation bar
  c.strokeStyle = TEAL; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y + r * .55); c.lineTo(x, y - r * .62); c.stroke();
  c.beginPath(); c.moveTo(x - 11, y - r * .48); c.lineTo(x, y - r * .66); c.lineTo(x + 11, y - r * .48); c.stroke();
  c.fillStyle = AMBER; c.fillRect(x + 14, y - r * .3, 6, r * .6);
  c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x - 13, y + 14); c.lineTo(x + 13, y + 14);
  c.closePath(); c.fillStyle = INK; c.fill();
  text(c, 'DOCK 118° · 6.2 NM', x, y + r + 24, 17, TEAL, 'center', 800);
}

export function drawCockpit(c, t, s = FINAL) {
  const horizon = 398, vib = Math.sin(t * 31) * 1.3;
  world(c, t, horizon, 150);
  // water runway ahead, buoys converging, dawn reflection
  c.beginPath();
  c.moveTo(560, horizon); c.lineTo(760, horizon); c.lineTo(900, 540); c.lineTo(420, 540);
  c.closePath();
  const wg = c.createLinearGradient(0, horizon, 0, 540);
  wg.addColorStop(0, '#e8b07c'); wg.addColorStop(1, '#3f7268');
  c.fillStyle = wg; c.fill();
  c.strokeStyle = 'rgba(255,244,205,.9)'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const yy = horizon + 16 + i * 24, ww = 16 + i * 26;
    c.beginPath(); c.moveTo(660 - ww, yy); c.lineTo(660 + ww, yy); c.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const f = i / 4, yy = horizon + 8 + f * 128, spread = 96 + f * 150;
    for (const sx of [660 - spread, 660 + spread]) {
      c.beginPath(); c.arc(sx, yy, 4 + f * 7, 0, 7);
      c.fillStyle = i % 2 ? '#ff6b57' : '#ffd98c'; c.fill();
    }
  }
  targetRing(c, 660, 252, 118, t);
  // windshield frame: brow, pillars, glareshield
  const frame = c.createLinearGradient(0, 0, 0, H);
  frame.addColorStop(0, '#1c2c30'); frame.addColorStop(1, '#0a161a');
  c.fillStyle = frame;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 44);
  c.quadraticCurveTo(640, 84, 0, 44); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(86, 0); c.lineTo(150, 500); c.lineTo(0, 560); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W, 0); c.lineTo(1194, 0); c.lineTo(1130, 500); c.lineTo(W, 560); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,214,150,.5)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(86, 0); c.lineTo(150, 500); c.stroke();
  c.beginPath(); c.moveTo(1194, 0); c.lineTo(1130, 500); c.stroke();
  // cracked glass top-right, dawn glint along the fractures
  const kx = 1010, ky = 128;
  c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = i * .72 + .4, len = 46 + (i % 4) * 30;
    c.strokeStyle = 'rgba(230,248,255,.75)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(kx, ky);
    c.lineTo(kx + Math.cos(a) * len * .55, ky + Math.sin(a) * len * .55 + 6);
    c.lineTo(kx + Math.cos(a + .14) * len, ky + Math.sin(a + .14) * len); c.stroke();
    c.strokeStyle = 'rgba(255,205,140,.55)';
    c.beginPath(); c.moveTo(kx + 2, ky + 2);
    c.lineTo(kx + Math.cos(a) * len * .55 + 2, ky + Math.sin(a) * len * .55 + 8); c.stroke();
  }
  for (const rr of [26, 52, 84]) {
    c.beginPath(); c.arc(kx, ky, rr, .3, 2.4);
    c.strokeStyle = 'rgba(230,248,255,.5)'; c.lineWidth = 1.8; c.stroke();
  }
  c.beginPath(); c.arc(kx, ky, 5, 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
  rainStreaks(c, W, 500, t, 120, .34);
  // droplets crawling down the glass
  for (let i = 0; i < 46; i++) {
    const dx = 130 + (i * 211.7) % 1020;
    const dy = 70 + ((i * 157.3 + t * (26 + (i % 5) * 13)) % 400);
    const dg = c.createRadialGradient(dx - 1, dy - 1, .5, dx, dy, 5);
    dg.addColorStop(0, 'rgba(255,255,255,.95)'); dg.addColorStop(1, 'rgba(170,215,235,.25)');
    c.fillStyle = dg; c.beginPath(); c.ellipse(dx, dy, 3.4, 5, .3, 0, 7); c.fill();
    c.strokeStyle = 'rgba(200,232,248,.4)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(dx + 3, dy - 16); c.lineTo(dx, dy - 4); c.stroke();
  }
  // clock + sortie, top-left corner over the pillar
  panel(c, 24, 56, 252, 104);
  text(c, 'FRONT IN', 44, 90, 19, '#ffd9a0', 'left', 800);
  text(c, s.frontClock, 42, 146, 58, '#ffffff', 'left', 900);
  text(c, 'SORTIE 24/24', 168, 104, 19, TEAL, 'left', 800);
  text(c, 'RING 6/6', 168, 132, 19, TEAL, 'left', 800);
  // checklist on the left pillar
  panel(c, 24, 176, 252, 216);
  text(c, 'FINAL CHECKS', 44, 208, 20, '#ffd9a0', 'left', 900);
  const checks = [['gear = floats', true], ['fuel 38 kg ✓ bingo', true],
    ['strut: hold 3° R', false], ['radio: Laras live', true],
    ['front 0:47 — decide', false]];
  checks.forEach((ch, i) => {
    const yy = 240 + i * 30;
    c.strokeStyle = ch[1] ? TEAL : AMBER; c.lineWidth = 2.5;
    c.strokeRect(44, yy - 15, 17, 17);
    if (ch[1]) {
      c.beginPath(); c.moveTo(47, yy - 7); c.lineTo(52, yy - 1); c.lineTo(60, yy - 14); c.stroke();
    }
    text(c, ch[0], 72, yy, 18, ch[1] ? DIM : INK, 'left', 700);
  });
  // decision card, right pillar
  panel(c, 1004, 196, 252, 196);
  text(c, 'DECIDE — AUTO 7s', 1024, 230, 20, RED, 'left', 900);
  text(c, '1 LAND NOW', 1024, 268, 27, TEAL, 'left', 900);
  text(c, '4 min · bingo kept', 1024, 296, 19, INK, 'left', 600);
  text(c, '2 GO AROUND', 1024, 334, 27, AMBER, 'left', 900);
  text(c, '11 min · bingo gone', 1024, 362, 19, INK, 'left', 600);
  // dashboard with live vibration
  c.save(); c.translate(0, vib);
  const dash = c.createLinearGradient(0, 472, 0, H);
  dash.addColorStop(0, '#27424a'); dash.addColorStop(.12, '#16282e'); dash.addColorStop(1, '#08141a');
  c.fillStyle = dash;
  c.beginPath(); c.moveTo(0, 512); c.quadraticCurveTo(640, 452, W, 512);
  c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,214,150,.55)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 512); c.quadraticCurveTo(640, 452, W, 512); c.stroke();
  pfd(c, 150, 496, 330, 206, t, -8 + Math.sin(t * 1.3) * 1.6);
  hsi(c, 600, 596, 82, t);
  gauge(c, 756, 560, 44, 'RPM', '2,150', '', .72 + Math.sin(t * 9) * .012);
  gauge(c, 862, 560, 44, 'FUEL', '38', 'KG', 38 / 80, AMBER);
  gauge(c, 968, 560, 44, 'TEMP', '96°', '', .8, RED);
  lamp(c, 724, 656, 'STRUT LIFT', true, AMBER);
  lamp(c, 724, 690, 'FRONT 0:47', true, RED);
  lamp(c, 902, 656, 'BINGO +19', false, TEAL);
  lamp(c, 902, 690, 'RADIO OK', false, TEAL);
  // yoke, turned by the 3° correction, nobody holding it
  c.save(); c.translate(1096, 626); c.rotate((3 + Math.sin(t * 2.1) * 1.4) * Math.PI / 180);
  c.fillStyle = '#101c20'; c.fillRect(-13, -6, 26, 66);
  c.strokeStyle = '#060f13'; c.lineWidth = 26; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-74, -34); c.quadraticCurveTo(0, 4, 74, -34); c.stroke();
  c.strokeStyle = 'rgba(255,220,170,.55)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-74, -42); c.quadraticCurveTo(0, -4, 74, -42); c.stroke();
  c.beginPath(); c.arc(0, -6, 21, 0, 7); c.fillStyle = '#1c3038'; c.fill();
  c.strokeStyle = '#d9b878'; c.lineWidth = 3; c.stroke();
  text(c, 'K2', 0, 2, 19, AMBER, 'center', 900);
  c.restore();
  text(c, 'YOKE 3° R', 1096, 706, 17, AMBER, 'center', 800);
  // Bima's sticky note stuck to the dash
  c.save(); c.translate(76, 622); c.rotate(-.05);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-58, -38, 124, 96);
  const ng = c.createLinearGradient(0, -44, 0, 54);
  ng.addColorStop(0, '#ffe98a'); ng.addColorStop(1, '#f2c94c');
  c.fillStyle = ng; c.fillRect(-62, -44, 124, 96);
  c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-62, -44, 124, 14);
  c.font = '700 16px "Comic Sans MS", "Trebuchet MS", sans-serif';
  c.fillStyle = '#4a3410'; c.textAlign = 'left';
  c.fillText('Sari — strut is', -52, -8);
  c.fillText('MANTIS-1’s.', -52, 14);
  c.fillText('Lifts left, 3° R!', -52, 36);
  c.fillText('— Bima', 6, 50);
  c.restore();
  c.restore();
}

export function drawCampaign(c, t) {
  const horizon = 300;
  dawnSky(c, W, H, horizon + 120);
  cloudLayers(c, W, horizon + 120, t);
  paddyDelta(c, W, H, horizon + 120, t);
  c.fillStyle = 'rgba(8,20,26,.55)'; c.fillRect(0, 0, W, H);
  text(c, 'SORTIE BOOK', 28, 58, 48, INK, 'left', 900);
  text(c, 'day 25 of 25 · the front ends the season tonight', 30, 90, 20, '#ffd9a0', 'left', 700);
  text(c, '0:47', 1252, 66, 62, '#ffffff', 'right', 900);
  text(c, 'FRONT AT THE DOCK', 1252, 94, 18, '#ffd9a0', 'right', 800);
  // delta map, named places, today's route
  panel(c, 24, 112, 392, 430);
  text(c, 'SUNGAI LUMUT DELTA', 44, 146, 21, '#ffd9a0', 'left', 900);
  c.save(); c.beginPath(); c.roundRect(36, 158, 368, 348, 10); c.clip();
  for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 8; gx++) {
    c.fillStyle = (gx * 3 + gy * 5) % 4 === 0 ? 'rgba(87,184,201,.28)'
      : (gx + gy) % 2 ? 'rgba(111,166,83,.30)' : 'rgba(78,138,76,.30)';
    c.fillRect(36 + gx * 46, 158 + gy * 44, 44, 42);
  }
  c.restore();
  const river = [[90, 492], [150, 418], [120, 344], [210, 288], [196, 206], [282, 172]];
  c.strokeStyle = '#57b8c9'; c.lineWidth = 13; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(river[0][0], river[0][1]);
  for (const p of river.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
  c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(river[0][0], river[0][1]);
  for (const p of river.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
  const places = [['Dermaga Fajar', 90, 492, ''], ['Kuala Padi', 150, 418, ''],
    ['Tanjung Sagu', 120, 344, ''], ['Muara Kecil', 210, 288, 'clinic'],
    ['Bukit Rumbia', 196, 206, ''], ['Kampung Nipah', 282, 172, '']];
  for (const [name, px, py, tag] of places) {
    c.beginPath(); c.arc(px, py, 8, 0, 7); c.fillStyle = AMBER; c.fill();
    c.strokeStyle = '#fff3d6'; c.lineWidth = 2.5; c.stroke();
    if (name === 'Kampung Nipah') text(c, name, 398, 184, 18, INK, 'right', 700);
    else text(c, name, px + 16, py + 6, 18, INK, 'left', 700);
    if (tag) text(c, tag, px + 16, py + 28, 16, TEAL, 'left', 700);
  }
  c.setLineDash([8, 8]); c.strokeStyle = RED; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(90, 492); c.quadraticCurveTo(320, 360, 282, 172); c.stroke();
  c.setLineDash([]);
  text(c, 'today: 24 → clinic, then home', 44, 530, 18, DIM, 'left', 700);
  // job list: goal, hazard, medal, pay — every line a decision
  panel(c, 432, 112, 452, 430);
  text(c, 'JOBS — PICK THE NEXT SORTIE', 452, 146, 21, '#ffd9a0', 'left', 900);
  SORTIES.slice(20).forEach((job, i) => {
    const yy = 162 + i * 92;
    if (job.n === 24) {
      c.fillStyle = 'rgba(255,179,71,.16)';
      c.beginPath(); c.roundRect(446, yy - 4, 424, 84, 12); c.fill();
      c.strokeStyle = AMBER; c.lineWidth = 2.5; c.stroke();
    }
    text(c, `${job.n}. ${job.from} → ${job.to}`, 460, yy + 26, 20, INK, 'left', 800);
    text(c, `${job.cargo} · ${job.minutes} min · ${job.pay} cr`, 460, yy + 52, 18, DIM, 'left', 600);
    text(c, `hazard: ${job.hazard}`, 460, yy + 76, 18, job.n === 24 ? RED : DIM, 'left', 700);
    text(c, job.medal, 856, yy + 52, 19, job.medal === 'GOLD' ? AMBER : DIM, 'right', 900);
  });
  // fleet states + feats/refits grid
  panel(c, 900, 112, 356, 430);
  text(c, 'FLEET', 920, 146, 21, '#ffd9a0', 'left', 900);
  AIRCRAFT.forEach((a, i) => {
    const yy = 160 + i * 62;
    const col = a.state === 'SOUND' ? TEAL : a.state === 'PATCHED' ? AMBER : RED;
    text(c, a.id, 920, yy + 24, 22, INK, 'left', 900);
    text(c, a.state, 1236, yy + 24, 19, col, 'right', 900);
    text(c, a.note, 920, yy + 48, 17, DIM, 'left', 600);
  });
  text(c, `FEATS ${FEATS.length} · REFITS ${REFITS.length}`, 920, 376, 20, '#ffd9a0', 'left', 900);
  for (let i = 0; i < 24; i++) {
    const gx = 920 + (i % 8) * 41, gy = 390 + Math.floor(i / 8) * 41;
    c.beginPath(); c.roundRect(gx, gy, 34, 34, 8);
    c.fillStyle = i < 17 ? 'rgba(87,230,201,.85)' : 'rgba(255,255,255,.14)'; c.fill();
    text(c, i < 17 ? '★' : '·', gx + 17, gy + 25, 19, i < 17 ? '#08302a' : DIM, 'center', 900);
  }
  text(c, 'next: Front Beater 6 · 17 earned', 920, 522, 16, DIM, 'left', 600);
  text(c, '★ Ring Runner · ★ Bingo Keeper', 920, 540, 16, TEAL, 'left', 700);
  // divert vs push + honest scale footer
  panel(c, 24, 558, 612, 104);
  text(c, 'DIVERT to Kuala Padi', 44, 596, 26, TEAL, 'left', 900);
  text(c, 'safe water, clinic vials 40 min late', 44, 628, 19, DIM, 'left', 600);
  panel(c, 652, 558, 604, 104);
  text(c, 'PUSH for Dermaga Fajar', 672, 596, 26, AMBER, 'left', 900);
  text(c, 'beat the front by 0:47 · fuel 38 kg, bingo +19', 672, 628, 19, DIM, 'left', 600);
  text(c, scaleLine(), 640, 700, 19, '#ffe2b0', 'center', 800);
}

export function drawDock(c, t) {
  // hangar interior: arched roof, dawn door, light shaft, wet floor
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#14242c'); bg.addColorStop(.55, '#1d3438'); bg.addColorStop(1, '#0c1a1e');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const door = c.createLinearGradient(0, 90, 0, 560);
  door.addColorStop(0, '#f7b267'); door.addColorStop(.6, '#e89a58'); door.addColorStop(1, '#7fae62');
  c.beginPath();
  c.moveTo(120, 560); c.lineTo(120, 230); c.quadraticCurveTo(430, 60, 740, 230);
  c.lineTo(740, 560); c.closePath(); c.fillStyle = door; c.fill();
  c.save(); c.clip();
  cloud(c, 620, 210, 300, ['#fff0d8', '#e0a878', 'rgba(160,100,85,0)'], 71);
  cloud(c, 250, 170, 270, ['#5a708c', '#33465e', 'rgba(24,36,54,0)'], 73);
  c.fillStyle = '#5e8a4c'; c.fillRect(100, 452, 680, 120);
  c.fillStyle = '#7fae62';
  for (let i = 0; i < 6; i++) c.fillRect(100, 452 + i * 20, 680, 9);
  c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    c.beginPath(); c.moveTo(430 + i * 26, 466 + i * 20); c.lineTo(560 + i * 30, 466 + i * 20); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#0a161a'; c.lineWidth = 16;
  c.beginPath(); c.moveTo(120, 560); c.lineTo(120, 230);
  c.quadraticCurveTo(430, 60, 740, 230); c.lineTo(740, 560); c.stroke();
  c.fillStyle = 'rgba(10,22,26,.8)'; // hangar columns flanking the door
  c.fillRect(84, 300, 26, 260); c.fillRect(750, 300, 26, 260);
  c.fillStyle = 'rgba(255,214,150,.35)';
  c.fillRect(84, 300, 4, 260); c.fillRect(772, 300, 4, 260);
  const shaft = c.createLinearGradient(160, 200, 760, 640);
  shaft.addColorStop(0, 'rgba(255,205,140,.30)'); shaft.addColorStop(1, 'rgba(255,205,140,0)');
  c.fillStyle = shaft;
  c.beginPath(); c.moveTo(150, 240); c.lineTo(720, 240); c.lineTo(900, 680); c.lineTo(300, 680);
  c.closePath(); c.fill();
  // wet floor with plane reflection
  const floor = c.createLinearGradient(0, 548, 0, H);
  floor.addColorStop(0, '#2c4a4c'); floor.addColorStop(1, '#10222a');
  c.fillStyle = floor; c.fillRect(0, 548, W, H - 548);
  c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = 2.5;
  for (let i = 0; i < 7; i++) {
    const yy = 566 + i * 22;
    c.beginPath(); c.moveTo(90 + i * 30, yy); c.lineTo(760 - i * 18, yy); c.stroke();
  }
  planeShadow(c, 440, 612, 620, .5);
  floatplane(c, 424, 404 + Math.sin(t * 1.2) * 2, .86, -0.02, t);
  // donor MANTIS-1 silhouette, grounded, missing its strut
  c.save(); c.globalAlpha = .82;
  floatplane(c, 1010, 300, .52, 0.03, t + 2, 'MANTIS-1');
  c.restore();
  panel(c, 884, 392, 252, 58, 12, .9);
  text(c, 'MANTIS-1 · GROUNDED', 1010, 420, 20, RED, 'center', 900);
  text(c, 'donor: strut now on KESTREL-2', 1010, 442, 16, DIM, 'center', 600);
  // title + clock
  text(c, 'TURNAROUND DOCK', 28, 58, 44, INK, 'left', 900);
  text(c, 'Dermaga Fajar · sortie 24/24 done, ring 6/6', 30, 90, 20, '#ffd9a0', 'left', 700);
  text(c, '0:47', 1252, 66, 62, '#ffffff', 'right', 900);
  text(c, 'FRONT AT THE DOCK', 1252, 94, 18, '#ffd9a0', 'right', 800);
  c.strokeStyle = '#ff7a2e'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(468, 486); c.lineTo(560, 446); c.stroke();
  panel(c, 556, 414, 252, 40, 10, .92);
  text(c, 'borrowed strut — lifts left', 682, 440, 17, '#ffb347', 'center', 800);
  // three turnaround choices, minutes priced
  const choices = [
    ['FIX IT', '18 MIN', 'new strut, front arrives first', TEAL],
    ['BORROW AGAIN', '6 MIN', 'HERON-3 grounded, fly true', AMBER],
    ['FLY BROKEN', '0 MIN', 'hold 3° right, bingo +19 kept', RED],
  ];
  choices.forEach((ch, i) => {
    const yy = 470 + i * 80;
    panel(c, 884, yy, 372, 68);
    text(c, `${i + 1} · ${ch[0]}`, 904, yy + 32, 25, ch[3], 'left', 900);
    text(c, ch[1], 1236, yy + 32, 25, INK, 'right', 900);
    text(c, ch[2], 904, yy + 56, 17, DIM, 'left', 600);
  });
  // debrief: what happened, grade, score by sortie
  panel(c, 24, 470, 560, 226);
  text(c, 'WHAT HAPPENED — DEBRIEF', 44, 506, 22, '#ffd9a0', 'left', 900);
  text(c, 'A−', 540, 516, 52, TEAL, 'right', 900);
  wrapText(c, 'Threaded ring 6/6 at 96 KT in band, landed 4 min ahead ' +
    'of the front. Borrowed strut lifted left the whole way home.',
    44, 540, 470, 19, INK, 26);
  const scores = [62, 71, 68, 80, 76, 88, 84, 92];
  scores.forEach((sc, i) => {
    const bx = 52 + i * 56, bh = sc * .62;
    c.fillStyle = i === 7 ? TEAL : 'rgba(255,217,160,.75)';
    c.beginPath(); c.roundRect(bx, 678 - bh, 38, bh, 6); c.fill();
    text(c, String(sc), bx + 19, 672 - bh, 16, INK, 'center', 800);
  });
  text(c, 'score by sortie 17→24', 44, 694, 16, DIM, 'left', 600);
  // mechanic profile card
  panel(c, 604, 548, 252, 148);
  avatar(c, 650, 600, 34, 'bima');
  text(c, 'BIMA', 696, 592, 24, INK, 'left', 900);
  text(c, 'mechanic', 696, 618, 17, DIM, 'left', 600);
  wrapText(c, '“She’ll fly. Just hold her 3° right.”', 624, 650, 216, 17, '#ffe2b0', 22);
}

// Live chase view for actual play: rings approach, HUD pays decisions.
export function drawFlight(c, t, g) {
  const horizon = 440;
  world(c, t, horizon, 190);
  planeShadow(c, g.px, 566, 430, .38);
  for (const ring of g.rings) {
    if (ring.z > 0.04) targetRing(c, ring.x, ring.y, 26 + (1 - ring.z) * 190, t, ring.passed);
  }
  floatplane(c, g.px, g.py + Math.sin(t * 2) * 4, .92, g.bank, t);
  rainStreaks(c, W, H, t, 70, .26);
  panel(c, 24, 24, 330, 96);
  chip(c, 44, 58, 'SPEED', `${Math.round(g.speed)} KT`, Math.abs(g.speed - 96) <= 8 ? TEAL : RED);
  chip(c, 196, 58, 'ALTITUDE', `${Math.round(g.alt).toLocaleString('en-US')} FT`, INK);
  panel(c, 926, 24, 330, 96);
  chip(c, 946, 58, 'FRONT IN', g.clock, RED);
  chip(c, 1108, 58, 'RING', `${g.ringDone}/6`, AMBER);
  panel(c, 24, 616, 430, 80);
  text(c, `FUEL ${Math.round(g.fuel)} KG · BINGO +19`, 44, 650, 22, AMBER, 'left', 900);
  bar(c, 44, 664, 380, g.fuel / 80, AMBER);
  panel(c, 826, 616, 430, 80);
  text(c, '←→ bank · ↑↓ climb · W/S throttle', 846, 650, 20, INK, 'left', 700);
  text(c, 'hold 3° right — borrowed strut', 846, 680, 19, DIM, 'left', 600);
  if (g.decision) {
    panel(c, 340, 250, 600, 190);
    text(c, `DECIDE — AUTO IN ${Math.ceil(g.decision)}s`, 640, 300, 30, RED, 'center', 900);
    text(c, '1 · LAND NOW — 4 min, bingo kept', 640, 350, 26, TEAL, 'center', 800);
    text(c, '2 · GO AROUND — 11 min, bingo gone', 640, 396, 26, AMBER, 'center', 800);
  }
}
