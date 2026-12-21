'use strict';
/* HALCYON RUN — lagoon mail floatplane game.
   Borrow a wing, beat the squall home.
   Offline, no assets: every scene is drawn live on canvas with layered
   shading, parallax depth, cast shadow and water reflection so the
   aircraft reads as a solid 3D volume even in a still frame. */
import { initCover3D } from './scene3d.js';
const cv = document.getElementById('game');
const glCv = document.getElementById('gl');
const ctx = cv.getContext('2d');
const W = 1280, H = 720;
const TAU = Math.PI * 2;

/* ---------- honest scale, generated for real ---------- */
const AIRCRAFT = [
  { id: 'LAYANG-3', role: 'you fly her', state: 'PATCHED' },
  { id: 'LAYANG-1', role: 'reserve', state: 'SOUND' },
  { id: 'LAYANG-2', role: 'donor', state: 'GROUNDED' },
];
const DAYS = 25, SORTIES_PER_DAY = 24;
const ISLES = ['Nara Atoll', 'Karang Layang', 'Laguna Rumbia', 'Teluk Lumpur',
  'Bukit Kabut', 'Dermaga Lumut', 'Sawah Lumut', 'Pulau Cermin'];
const JOBS = ['mail sacks', 'medevac nurse', 'reef survey', 'ferry mechanic',
  'storm gauges', 'seed rice', 'radio valves', 'wedding cake'];
const HAZARDS = ['squall wall', 'crosswind 18 kt', 'reef glare', 'low cloud base',
  'spray on step', 'gull flock', 'tide race', 'rain shaft'];
const MEDALS = ['Gold Wake', 'Silver Ring', 'Bronze Squall', 'Clean Step'];
const SORTIES = [];
for (let d = 1; d <= DAYS; d++)
  for (let s = 1; s <= SORTIES_PER_DAY; s++)
    for (let a = 0; a < AIRCRAFT.length; a++)
      SORTIES.push({ day: d, sortie: s, craft: AIRCRAFT[a].id,
        from: ISLES[(d + s + a) % ISLES.length],
        to: ISLES[(d * 3 + s + a + 1) % ISLES.length],
        job: JOBS[(d + s * 2 + a) % JOBS.length],
        hazard: HAZARDS[(d * 2 + s + a) % HAZARDS.length],
        medal: MEDALS[(d + s + a) % MEDALS.length] });
const RINGS = [];
for (let i = 0; i < SORTIES_PER_DAY * 6; i++)
  RINGS.push({ n: i + 1, isle: ISLES[i % ISLES.length], gate: (i % 6) + 1 });
const REFITS = [];
for (let i = 0; i < 96; i++)
  REFITS.push({ n: i + 1, part: ['float strut', 'prop blade', 'magneto', 'wing rib',
    'rudder cable', 'fuel pump', 'canopy seal', 'step plate'][i % 8],
    minutes: 4 + (i * 7) % 26, credits: 40 + (i * 53) % 420 });
const FEATS = [];
for (let i = 0; i < 60; i++)
  FEATS.push({ n: i + 1, name: ['Thread the squall gate', 'Grease the step',
    'Beat landfall by a minute', 'Borrow, never beg', 'Ring six, clean',
    'Land on the mirror', 'Outrun the rain shaft', 'Full sacks, dry mail'][i % 8] +
    ' ' + (Math.floor(i / 8) + 1) });
const SCALE_LINE = SORTIES_PER_DAY + ' sorties × ' + AIRCRAFT.length + ' aircraft × ' +
  DAYS + ' days = ' + SORTIES.length.toLocaleString('en-US') + ' flights · ' +
  RINGS.length + ' rings · ' + REFITS.length + ' refits · ' + FEATS.length + ' feats';
const MANTRA = 'Borrow a wing, beat the squall home.';
const CLOCK = '06:48';

/* ---------- tiny drawing kit ---------- */
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(x, y, w, h, title) {
  ctx.save();
  ctx.shadowColor = 'rgba(4,20,28,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(10,38,52,.88)'); g.addColorStop(1, 'rgba(6,24,36,.92)');
  rr(x, y, w, h, 12); ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  rr(x, y, w, h, 12); ctx.strokeStyle = 'rgba(255,214,120,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  rr(x + 3, y + 3, w - 6, h - 6, 9);
  ctx.strokeStyle = 'rgba(140,220,235,.18)'; ctx.lineWidth = 1; ctx.stroke();
  if (title) {
    ctx.fillStyle = '#ffd678'; ctx.font = '700 15px system-ui,sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 14, y + 18);
    ctx.fillStyle = 'rgba(255,214,120,.5)'; ctx.fillRect(x + 14, y + 29, w - 28, 1.4);
  }
}
function txt(s, x, y, size, color, align, weight, italic) {
  ctx.fillStyle = color || '#eaf6f8';
  ctx.font = (italic ? 'italic ' : '') + (weight || 600) + ' ' + size +
    'px system-ui,sans-serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function chip(x, y, label, value, color) {
  const w = 38 + label.length * 8.2 + String(value).length * 9.6;
  rr(x, y, w, 30, 8); ctx.fillStyle = 'rgba(6,26,38,.82)'; ctx.fill();
  ctx.strokeStyle = color || 'rgba(140,220,235,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
  txt(label, x + 11, y + 16, 13, '#9fd8e4', 'left', 700);
  txt(String(value), x + w - 10, y + 16, 16, '#ffffff', 'right', 800);
  return w;
}
function avatar(x, y, r, skin, hair, shirt) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  g.addColorStop(0, '#ffe3b3'); g.addColorStop(1, '#f7a56b');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = shirt;
  ctx.beginPath(); ctx.ellipse(x, y + r * 1.05, r * .82, r * .62, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(x, y - r * .08, r * .52, r * .62, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.ellipse(x, y - r * .52, r * .56, r * .34, 0, Math.PI, TAU); ctx.fill();
  ctx.fillRect(x - r * .56, y - r * .55, r * .2, r * .8);
  ctx.fillRect(x + r * .36, y - r * .55, r * .2, r * .8);
  ctx.fillStyle = '#26313a';
  ctx.beginPath(); ctx.arc(x - r * .2, y - r * .08, r * .055, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * .2, y - r * .08, r * .055, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8a4b2d'; ctx.lineWidth = Math.max(1.6, r * .06);
  ctx.beginPath(); ctx.arc(x, y + r * .16, r * .22, .25, Math.PI - .25); ctx.stroke();
  ctx.strokeStyle = '#26313a'; ctx.lineWidth = Math.max(2, r * .09);
  ctx.beginPath(); ctx.arc(x, y - r * .2, r * .62, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.fillStyle = '#26313a'; rr(x - r * .78, y - r * .3, r * .26, r * .5, r * .1); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.strokeStyle = '#ffd678'; ctx.lineWidth = 2.4; ctx.stroke();
}
function gauge(x, y, r, label, value, frac, color) {
  const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .15, x, y, r);
  g.addColorStop(0, '#33566b'); g.addColorStop(.75, '#122c3e'); g.addColorStop(1, '#081a28');
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(x, y, r - 4, 0, TAU); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * .75 + i * Math.PI * 1.5 / 10;
    ctx.strokeStyle = i % 5 === 0 ? '#ffe9b0' : 'rgba(220,240,245,.65)';
    ctx.lineWidth = i % 5 === 0 ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - (i % 5 === 0 ? 17 : 14)),
               y + Math.sin(a) * (r - (i % 5 === 0 ? 17 : 14)));
    ctx.stroke();
  }
  const na = Math.PI * .75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = color || '#ffcf4d'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - Math.cos(na) * r * .18, y - Math.sin(na) * r * .18);
  ctx.lineTo(x + Math.cos(na) * (r - 15), y + Math.sin(na) * (r - 15)); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fillStyle = '#e8eef2'; ctx.fill();
  ctx.strokeStyle = '#5a6a74'; ctx.lineWidth = 1.4; ctx.stroke();
  txt(label, x, y + r * .52, 11.5, '#9fd8e4', 'center', 700);
  txt(value, x, y - r * .48, 14, '#ffffff', 'center', 800);
}
function clockBadge(x, y, big) {
  const w = big ? 252 : 196, h = big ? 86 : 66;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  rr(x, y, w, h, 12); ctx.fillStyle = 'rgba(58,8,10,.88)'; ctx.fill();
  ctx.restore();
  rr(x, y, w, h, 12); ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 2.2; ctx.stroke();
  txt('SQUALL LANDFALL', x + w / 2, y + (big ? 20 : 16), big ? 16 : 13.5, '#ffb3a7', 'center', 800);
  txt(CLOCK, x + w / 2, y + (big ? 56 : 44), big ? 46 : 34, '#ff4538', 'center', 900);
}
function footerScale(y) {
  txt(SCALE_LINE, W / 2, y, 15.5, 'rgba(234,246,248,.92)', 'center', 700);
}

/* ---------- layered 3D-depth scenery ---------- */
function cloud(x, y, s, tone, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  const puffs = [[0, 0, 46], [-42, 8, 34], [44, 7, 36], [-16, -16, 32], [20, -14, 30], [0, 12, 40]];
  for (const p of puffs) {
    const g = ctx.createRadialGradient(x + (p[0] - 8) * s, y + (p[1] - 12) * s, 4,
      x + p[0] * s, y + p[1] * s, p[2] * s);
    g.addColorStop(0, tone[0]); g.addColorStop(.62, tone[1]); g.addColorStop(1, tone[2]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x + p[0] * s, y + p[1] * s, p[2] * s, p[2] * .58 * s, 0, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = alpha * .5; ctx.fillStyle = '#7d93a8';
  ctx.beginPath(); ctx.ellipse(x, y + 22 * s, 62 * s, 13 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function island(x, y, w, h, cTop, cSide, palms) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y - h, x, y + 14);
  g.addColorStop(0, cTop); g.addColorStop(1, cSide);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x - w / 2, y + 10);
  ctx.quadraticCurveTo(x - w * .28, y - h, x, y - h * .92);
  ctx.quadraticCurveTo(x + w * .34, y - h * .8, x + w / 2, y + 10);
  ctx.quadraticCurveTo(x, y + 26, x - w / 2, y + 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y + 12, w * .52, 11, 0, .1, Math.PI - .1); ctx.stroke();
  if (palms) for (let i = 0; i < palms; i++) {
    const px = x - w * .32 + i * w * .64 / Math.max(1, palms - 1) + (i % 2) * 9;
    const py = y - h * (.55 + (i % 3) * .13), ph = 34 + (i % 3) * 9;
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + 7, py - ph * .6, px + 15, py - ph); ctx.stroke();
    ctx.strokeStyle = '#1e6b46'; ctx.lineWidth = 3.4;
    for (let f = 0; f < 6; f++) {
      const a = -Math.PI * .92 + f * Math.PI * .34;
      ctx.beginPath(); ctx.moveTo(px + 15, py - ph);
      ctx.quadraticCurveTo(px + 15 + Math.cos(a) * 22, py - ph + Math.sin(a) * 16 - 7,
        px + 15 + Math.cos(a) * 34, py - ph + Math.sin(a) * 22 + 9); ctx.stroke();
    }
  }
  ctx.restore();
}
function lagoonScene(t, horizon, warm) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 60);
  if (warm) { sky.addColorStop(0, '#2c4a7d'); sky.addColorStop(.45, '#c65f7e');
    sky.addColorStop(.78, '#ff9e5e'); sky.addColorStop(1, '#ffd98a'); }
  else { sky.addColorStop(0, '#3d8fc4'); sky.addColorStop(.42, '#8fd0e8');
    sky.addColorStop(.76, '#ffe3ae'); sky.addColorStop(1, '#fff3cf'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon + 2);
  const sunX = 1005, sunY = horizon - 128;
  const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 330);
  sg.addColorStop(0, 'rgba(255,252,225,.98)'); sg.addColorStop(.16, 'rgba(255,214,130,.85)');
  sg.addColorStop(.5, 'rgba(255,170,90,.28)'); sg.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sg; ctx.fillRect(sunX - 340, sunY - 340, 680, 680);
  ctx.beginPath(); ctx.arc(sunX, sunY, 37, 0, TAU);
  ctx.fillStyle = '#fffbe8'; ctx.fill();
  /* far cloud layer (small, pale) then near layer (large, shaded) = parallax */
  const drift = (t * 6) % 1400;
  cloud(190 - drift * .22, 118, .72, ['#ffffff', '#eaf4fb', 'rgba(210,228,242,0)'], .8);
  cloud(660 - drift * .18, 82, .6, ['#ffffff', '#e8f2fa', 'rgba(205,226,240,0)'], .75);
  cloud(1130 - drift * .25, 150, .8, ['#fff6e8', '#f2e2cc', 'rgba(230,205,180,0)'], .8);
  /* rain shaft + squall wall far left */
  const rg = ctx.createLinearGradient(0, 90, 300, horizon);
  rg.addColorStop(0, 'rgba(44,66,92,.88)'); rg.addColorStop(1, 'rgba(70,104,128,.18)');
  ctx.fillStyle = rg; ctx.beginPath();
  ctx.moveTo(0, 70); ctx.lineTo(215, 96); ctx.lineTo(300, horizon); ctx.lineTo(0, horizon);
  ctx.closePath(); ctx.fill();
  cloud(88, 92, 1.25, ['#8fa8bd', '#5d7d99', 'rgba(70,100,130,0)'], .95);
  ctx.strokeStyle = 'rgba(200,230,245,.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    const rx = (i * 53 + t * 190) % 285, ry = 130 + ((i * 97 + t * 330) % (horizon - 150));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 24); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,240,170,.95)'; ctx.lineWidth = 3.4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(150, 150); ctx.lineTo(126, 218); ctx.lineTo(148, 220);
  ctx.lineTo(118, 296); ctx.stroke();
  /* distant isles in fog, then mid isles */
  island(430, horizon - 6, 330, 52, 'rgba(96,150,160,.75)', 'rgba(70,120,138,.75)', 0);
  island(900, horizon - 2, 420, 64, 'rgba(84,142,140,.8)', 'rgba(58,112,118,.8)', 0);
  const fog = ctx.createLinearGradient(0, horizon - 92, 0, horizon + 26);
  fog.addColorStop(0, 'rgba(255,244,214,0)'); fog.addColorStop(1, 'rgba(255,244,214,.5)');
  ctx.fillStyle = fog; ctx.fillRect(0, horizon - 92, W, 118);
  /* lagoon water with perspective texture */
  const wg = ctx.createLinearGradient(0, horizon, 0, H);
  wg.addColorStop(0, warm ? '#e88a63' : '#7fd4d9');
  wg.addColorStop(.35, warm ? '#7d6a8e' : '#2fa8b8');
  wg.addColorStop(1, warm ? '#2c3e63' : '#0f6d8c');
  ctx.fillStyle = wg; ctx.fillRect(0, horizon, W, H - horizon);
  for (let i = 0; i < 90; i++) {
    const yy = horizon + 8 + Math.pow((i * 37 % 100) / 100, 1.6) * (H - horizon - 18);
    const len = 14 + (yy - horizon) * .55, xx = (i * 173 + t * (14 + i % 5 * 7)) % (W + 120) - 60;
    ctx.strokeStyle = 'rgba(255,246,214,' + (.16 + (yy - horizon) / (H - horizon) * .4) + ')';
    ctx.lineWidth = 1.4 + (yy - horizon) / 90;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
  }
  /* sun glitter path */
  for (let i = 0; i < 42; i++) {
    const yy = horizon + 6 + i * (H - horizon) / 42;
    const spread = 26 + i * 3.4, xx = sunX + Math.sin(i * 2.7 + t * 2.2) * spread * .55;
    ctx.strokeStyle = 'rgba(255,232,160,.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(xx - spread * .4, yy); ctx.lineTo(xx + spread * .4, yy); ctx.stroke();
  }
  island(150, horizon + 66, 360, 74, '#3f9e63', '#1d5c46', 5);
  island(1148, horizon + 88, 400, 86, '#46a86a', '#1d5c46', 6);
  cloud(330 - drift * .5, 196, 1.05, ['#ffffff', '#dceef8', 'rgba(190,216,235,0)'], .92);
  cloud(1185 - drift * .42, 268, 1.2, ['#fffaf0', '#f0e4d2', 'rgba(225,205,185,0)'], .9);
}
function ringTorus(cx, cy, rx, ry, half, t) {
  /* thick elliptical torus, lit segment by segment; half = 'back'|'front' */
  const steps = 64;
  for (let i = 0; i < steps; i++) {
    const a0 = i / steps * TAU, a1 = (i + 1.15) / steps * TAU;
    const mid = (a0 + a1) / 2;
    const isFront = Math.sin(mid) > 0; /* lower half passes in front of the plane */
    if ((half === 'front') !== isFront) continue;
    const lit = .5 + .5 * Math.cos(mid + 2.25); /* sun from upper right */
    const rC = Math.round(150 + lit * 105), gC = Math.round(74 + lit * 118),
          bC = Math.round(28 + lit * 52);
    ctx.strokeStyle = 'rgb(' + rC + ',' + gC + ',' + bC + ')';
    ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, a0, a1); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,205,' + (.25 + lit * .65) + ')';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx - 11, ry - 11, 0, a0, a1); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,32,10,.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + 13, ry + 13, 0, a0, a1); ctx.stroke();
  }
  if (half === 'front') {
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      if (Math.sin(a) <= 0) continue;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 4.6, 0, TAU);
      ctx.fillStyle = '#fff2c4'; ctx.fill();
      ctx.strokeStyle = '#8a4d16'; ctx.lineWidth = 1.4; ctx.stroke();
    }
    const pulse = .5 + .5 * Math.sin(t * 3.2);
    ctx.strokeStyle = 'rgba(255,214,110,' + (.25 + pulse * .3) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + 26, ry + 26, 0, .15, Math.PI - .15); ctx.stroke();
  }
}

/* ---------- shared HUD pieces ---------- */
function instrumentStrip(t, spd, alt, hdg, fuel) {
  const y = H - 112;
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, 'rgba(8,30,44,.94)'); g.addColorStop(1, 'rgba(4,18,28,.97)');
  ctx.fillStyle = g; ctx.fillRect(0, y, W, 112);
  ctx.fillStyle = '#c8a24e'; ctx.fillRect(0, y, W, 2.4);
  gauge(86, y + 52, 40, 'KT', spd, spd / 160);
  gauge(196, y + 52, 40, 'FT', alt.toLocaleString('en-US'), alt / 3000);
  gauge(306, y + 52, 40, 'HDG', hdg + '°', hdg / 360);
  gauge(416, y + 52, 40, 'VSI', '-200', .42, '#7fe0a8');
  gauge(526, y + 52, 40, 'FUEL KG', fuel, fuel / 80, fuel < 30 ? '#ff5a4d' : '#ffcf4d');
  gauge(636, y + 52, 40, 'RPM', '2,350', .78 + Math.sin(t * 9) * .012);
  /* warning lamps */
  const lamps = [['SQUALL', '#ff4538'], ['BORROWED', '#ffb02e'], ['STEP', '#7fe0a8']];
  lamps.forEach((l, i) => {
    const lx = 712 + i * 92;
    rr(lx, y + 22, 84, 30, 7); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
    ctx.strokeStyle = l[1]; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(lx + 15, y + 37, 6, 0, TAU);
    ctx.fillStyle = l[1]; ctx.globalAlpha = .65 + .35 * Math.sin(t * 5 + i); ctx.fill();
    ctx.globalAlpha = 1;
    txt(l[0], lx + 50, y + 38, 11.5, '#eaf6f8', 'center', 800);
  });
  txt('LAYANG-3 · NARA ATOLL · borrowed strut lifts left, hold 3°R', 712, y + 76, 13.5, '#ffd678', 'left', 700);
  footerScale(H - 14);
}
function minimap(x, y, w, h, prog) {
  panel(x, y, w, h, 'LAGOON CHART');
  const pts = [[.14, .78], [.3, .6], [.44, .68], [.58, .44], [.72, .52], [.88, .3]];
  ctx.save(); rr(x + 8, y + 36, w - 16, h - 46, 8); ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#1b7f96'); g.addColorStop(1, '#0d546e');
  ctx.fillStyle = g; ctx.fillRect(x + 8, y + 36, w - 16, h - 46);
  for (const q of [[.2, .3, 26], [.62, .78, 32], [.85, .62, 22], [.4, .22, 18]]) {
    ctx.fillStyle = '#2c9957';
    ctx.beginPath(); ctx.ellipse(x + q[0] * w, y + 36 + q[1] * (h - 46), q[2], q[2] * .42, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#f2d492'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  ctx.strokeStyle = '#ffd678'; ctx.lineWidth = 2.6; ctx.setLineDash([6, 5]);
  ctx.beginPath();
  pts.forEach((q, i) => { const px = x + q[0] * w, py = y + 36 + q[1] * (h - 46);
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke(); ctx.setLineDash([]);
  pts.forEach((q, i) => {
    ctx.beginPath(); ctx.arc(x + q[0] * w, y + 36 + q[1] * (h - 46), 7, 0, TAU);
    ctx.fillStyle = i < 6 ? '#ffb02e' : '#5d7d99'; ctx.fill();
    txt(String(i + 1), x + q[0] * w, y + 37 + q[1] * (h - 46), 10.5, '#122c3e', 'center', 900);
  });
  const mx = x + (.14 + prog * .74) * w, my = y + 36 + (.78 - prog * .48) * (h - 46);
  ctx.save(); ctx.translate(mx, my); ctx.rotate(-.5);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-8, 6); ctx.lineTo(-4, 0); ctx.lineTo(-8, -6);
  ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.restore();
  txt('Nara tower ◆', x + w - 12, y + h - 14, 12.5, '#ffe9b0', 'right', 700);
}
function checklist(x, y, rows, title) {
  panel(x, y, 252, 40 + rows.length * 27, title || 'SORTIE 24 / 24');
  rows.forEach((r, i) => {
    const ry = y + 52 + i * 27;
    ctx.beginPath(); ctx.arc(x + 22, ry, 8, 0, TAU);
    ctx.fillStyle = r[2] ? '#ffb02e' : '#2c9957'; ctx.fill();
    txt(r[2] ? '!' : '✓', x + 22, ry + 1, 12, '#ffffff', 'center', 900);
    txt(r[0], x + 40, ry, 14.5, '#cfe8ee', 'left', 600);
    txt(r[1], x + 238, ry, 15, '#ffffff', 'right', 800);
  });
}
function radioCard(x, y, name, role, quote, skin, hair, shirt) {
  panel(x, y, 372, 76);
  avatar(x + 42, y + 38, 27, skin, hair, shirt);
  txt(name + ' · ' + role, x + 82, y + 22, 15, '#ffd678', 'left', 800);
  txt('“' + quote + '”', x + 82, y + 48, 15.5, '#ffffff', 'left', 600, true);
}
/* ---------- COVER (3D scene under this HUD) ---------- */
function drawCoverHUD(t, state) {
  ctx.clearRect(0, 0, W, H);
  /* title block */
  ctx.save();
  ctx.shadowColor = 'rgba(6,30,44,.65)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  txt('HALCYON RUN', 34, 58, 66, '#ffd21f', 'left', 900);
  ctx.restore();
  ctx.strokeStyle = 'rgba(122,60,0,.85)'; ctx.lineWidth = 1.6;
  ctx.font = '900 66px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.strokeText('HALCYON RUN', 34, 58);
  txt(MANTRA, 37, 102, 21, '#ffffff', 'left', 700, true);
  txt('Lagoon mail in LAYANG-3 — thread ring 6 before landfall.', 37, 128, 16.5, '#eaf6f8', 'left', 600);
  clockBadge(W - 286, 22, true);
  let cx = 540;
  cx += chip(cx, 24, 'SPEED', '96 KT IN BAND', '#7fe0a8') + 10;
  chip(cx, 62, 'ALT', '1,240 FT');
  checklist(20, 196, [
    ['Ring gate', '6 / 6'], ['Mail sacks', '9 dry'], ['Fuel', '38 kg'],
    ['Borrowed strut', 'QUIRK', 1], ['Donor LAYANG-2', 'GROUNDED', 1],
  ]);
  minimap(W - 248, 196, 228, 178, state ? state.prog : .92);
  radioCard(20, H - 202, 'Nara', 'tower', 'Squall at the reef, Layang. Come home.',
    '#c98a5e', '#2b1c14', '#14707e');
  /* decision price tag near the ring */
  panel(880, 402, 252, 92, 'DECISION · AUTO 7s');
  txt('LAND NOW', 896, 448, 17, '#7fe0a8', 'left', 900);
  txt('−0 min · 31 kg', 1116, 448, 16, '#ffffff', 'right', 800);
  txt('GO AROUND', 896, 476, 17, '#ffb02e', 'left', 900);
  txt('−6 min · 24 kg', 1116, 476, 16, '#ffffff', 'right', 800);
  instrumentStrip(t, 96, 1240, 128, 38);
}

/* ---------- SHOT 2 · cockpit, final approach at sunset ---------- */
function drawCockpit(t) {
  lagoonScene(t, 430, true);
  /* runway strip on the water ahead, perspective */
  ctx.fillStyle = 'rgba(20,52,66,.85)';
  ctx.beginPath(); ctx.moveTo(560, 430); ctx.lineTo(720, 430);
  ctx.lineTo(860, 608); ctx.lineTo(420, 608); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const yy = 442 + i * 26, ww = 8 + i * 7;
    ctx.fillStyle = i % 2 ? '#ffe9b0' : '#ffffff';
    ctx.fillRect(640 - ww / 2, yy, ww, 5 + i * 1.6);
    ctx.beginPath(); ctx.arc(640 - 78 - i * 26, yy + 4, 4.5, 0, TAU);
    ctx.fillStyle = '#ffd21f'; ctx.fill();
    ctx.beginPath(); ctx.arc(640 + 78 + i * 26, yy + 4, 4.5, 0, TAU); ctx.fill();
  }
  ringTorus(640, 300, 128, 158, 'back', t);
  ringTorus(640, 300, 128, 158, 'front', t);
  /* rain streaks on the glass */
  ctx.strokeStyle = 'rgba(230,246,252,.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const rx = (i * 167 + t * 60) % W, ry = (i * 89 + t * 260) % 470;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 30 + (i % 4) * 9); ctx.stroke();
  }
  /* canopy frame + glareshield (no hands, empty yoke) */
  ctx.fillStyle = '#10242f';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 54);
  ctx.quadraticCurveTo(640, 118, 0, 54); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(66, 608); ctx.lineTo(0, 608);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1130, 0); ctx.lineTo(1214, 608); ctx.lineTo(W, 608);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(66, 608); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1130, 0); ctx.lineTo(1214, 608); ctx.stroke();
  const dash = ctx.createLinearGradient(0, 520, 0, 608);
  dash.addColorStop(0, '#1b3a4c'); dash.addColorStop(1, '#0a1f2c');
  ctx.fillStyle = dash; ctx.fillRect(0, 520, W, 88);
  ctx.fillStyle = '#c8a24e'; ctx.fillRect(0, 520, W, 2.4);
  /* yoke, empty, turned 3° right against the borrowed-strut lift */
  ctx.save(); ctx.translate(640, 612); ctx.rotate(.052 + Math.sin(t * 7) * .006);
  ctx.strokeStyle = '#0a141c'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-118, -34); ctx.quadraticCurveTo(0, 26, 118, -34); ctx.stroke();
  ctx.strokeStyle = '#33566b'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-118, -36); ctx.quadraticCurveTo(0, 22, 118, -36); ctx.stroke();
  ctx.fillStyle = '#122c3e'; rr(-34, -30, 68, 44, 10); ctx.fill();
  ctx.strokeStyle = '#c8a24e'; ctx.lineWidth = 2; rr(-34, -30, 68, 44, 10); ctx.stroke();
  txt('3°R', 0, -8, 17, '#ffd678', 'center', 900);
  ctx.restore();
  txt('FINAL APPROACH · NARA ATOLL', 640, 40, 30, '#ffd21f', 'center', 900);
  clockBadge(28, 128, false);
  checklist(28, 212, [
    ['Gear / step', 'DOWN'], ['Flaps', 'FULL'], ['Mail sacks', '9 dry'],
    ['Crosswind', '18 KT', 1], ['Borrowed strut', '3°R', 1],
  ], 'LANDING CHECK');
  /* PFD */
  panel(300, 396, 196, 112, 'PFD');
  ctx.save(); rr(310, 432, 176, 66, 8); ctx.clip();
  ctx.fillStyle = '#3d8fc4'; ctx.fillRect(310, 432, 176, 33);
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(310, 465, 176, 33);
  ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(348, 465); ctx.lineTo(386, 465); ctx.lineTo(398, 476);
  ctx.lineTo(410, 465); ctx.lineTo(448, 465); ctx.stroke(); ctx.restore();
  txt('96 KT', 322, 448, 15, '#ffffff', 'left', 800);
  txt('1,240', 474, 448, 15, '#ffffff', 'right', 800);
  /* decision card, priced in minutes and fuel */
  panel(872, 150, 380, 196, 'DECISION · AUTO 7s · ' + CLOCK);
  rr(890, 196, 344, 62, 10); ctx.fillStyle = 'rgba(44,153,87,.32)'; ctx.fill();
  ctx.strokeStyle = '#7fe0a8'; ctx.lineWidth = 2; rr(890, 196, 344, 62, 10); ctx.stroke();
  txt('1 · LAND NOW', 906, 218, 21, '#ffffff', 'left', 900);
  txt('−0 min · 31 kg', 1218, 218, 17, '#7fe0a8', 'right', 800);
  txt('crosswind 18 kt, spray on the step', 906, 242, 14.5, '#cfe8ee', 'left', 600);
  rr(890, 268, 344, 62, 10); ctx.fillStyle = 'rgba(245,155,35,.26)'; ctx.fill();
  ctx.strokeStyle = '#ffb02e'; rr(890, 268, 344, 62, 10); ctx.stroke();
  txt('2 · GO AROUND', 906, 290, 21, '#ffffff', 'left', 900);
  txt('−6 min · 24 kg', 1218, 290, 17, '#ffb02e', 'right', 800);
  txt('squall lands ' + CLOCK + ' — you land after it', 906, 314, 14.5, '#ffe9b0', 'left', 600);
  /* damage chips */
  let dx = 872;
  dx += chip(dx, 362, 'FLOAT', '62%', '#ffb02e') + 10;
  dx += chip(dx, 362, 'WING', '84%') + 10;
  chip(dx, 362, 'ENGINE', '78%');
  radioCard(872, 410, 'Nara', 'tower', 'Wind is yours, Layang. Bring her home.',
    '#c98a5e', '#2b1c14', '#14707e');
  instrumentStrip(t, 96, 1240, 128, 38);
}
/* ---------- SHOT 3 · campaign sortie book ---------- */
function drawCampaign(t) {
  lagoonScene(t, 470, false);
  ctx.fillStyle = 'rgba(6,26,38,.45)'; ctx.fillRect(0, 0, W, H);
  txt('HALCYON RUN · CAMPAIGN', 34, 46, 40, '#ffd21f', 'left', 900);
  txt('Day 25 of 25 · sortie 24 of 24 · squall landfall ' + CLOCK, 36, 82, 17, '#ffffff', 'left', 700);
  clockBadge(W - 252, 20, false);
  minimap(28, 112, 430, 330, .92);
  /* fleet status */
  panel(28, 458, 430, 140, 'FLEET · BORROWED PARTS');
  AIRCRAFT.forEach((a, i) => {
    const ry = 498 + i * 34;
    txt(a.id, 48, ry, 17, '#ffffff', 'left', 900);
    txt(a.role, 168, ry, 14.5, '#9fd8e4', 'left', 600);
    const col = a.state === 'GROUNDED' ? '#ff5a4d' : a.state === 'PATCHED' ? '#ffb02e' : '#7fe0a8';
    rr(330, ry - 14, 112, 28, 7); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    txt(a.state, 386, ry, 14, col, 'center', 900);
  });
  /* sortie book */
  panel(482, 112, 770, 330, 'SORTIE BOOK · JOB / HAZARD / MEDAL');
  const rows = SORTIES.filter(s => s.day === 25 && s.craft === 'LAYANG-3').slice(17, 24);
  txt('SORTIE', 506, 156, 13, '#9fd8e4', 'left', 800);
  txt('ROUTE', 590, 156, 13, '#9fd8e4', 'left', 800);
  txt('JOB', 836, 156, 13, '#9fd8e4', 'left', 800);
  txt('HAZARD', 990, 156, 13, '#9fd8e4', 'left', 800);
  txt('MEDAL', 1232, 156, 13, '#9fd8e4', 'right', 800);
  rows.forEach((s, i) => {
    const ry = 186 + i * 36;
    if (i === rows.length - 1) { rr(496, ry - 16, 742, 32, 8);
      ctx.fillStyle = 'rgba(255,210,31,.16)'; ctx.fill(); }
    txt('#' + s.sortie, 506, ry, 16, '#ffd678', 'left', 900);
    txt(s.from + ' → ' + s.to, 590, ry, 15, '#ffffff', 'left', 600);
    txt(s.job, 836, ry, 15, '#cfe8ee', 'left', 600);
    txt(s.hazard, 990, ry, 15, '#ffb3a7', 'left', 600);
    txt('★ ' + s.medal, 1232, ry, 15, '#ffe9b0', 'right', 700);
  });
  /* what happened */
  panel(482, 458, 770, 140, 'WHAT HAPPENED · LAST SORTIE');
  txt('GRADE', 510, 506, 15, '#9fd8e4', 'left', 800);
  txt('A', 512, 552, 62, '#ffd21f', 'left', 900);
  txt('Rings 6/6 · beat landfall by 0:47 · mail dry', 596, 512, 18, '#ffffff', 'left', 800);
  txt('Borrowed strut held. Donor LAYANG-2 stayed GROUNDED —', 596, 542, 16, '#cfe8ee', 'left', 600);
  txt('her wing bought your homecoming. ' + MANTRA, 596, 568, 16, '#ffd678', 'left', 600, true);
  instrumentStrip(t, 96, 1240, 128, 38);
}
/* ---------- SHOT 4 · turnaround, pick 1 of 3 ---------- */
function drawTurnaround(t) {
  lagoonScene(t, 452, true);
  txt('TURNAROUND · PICK 1 OF 3', 34, 48, 42, '#ffd21f', 'left', 900);
  txt('What you don\'t fix, you fly tomorrow. Squall landfall ' + CLOCK + '.', 36, 84, 17, '#ffffff', 'left', 700);
  clockBadge(W - 252, 20, false);
  /* donor grounded on the dock, tag visible */
  panel(28, 118, 400, 238, 'AIRFRAME · LAYANG-3');
  const parts = [['Wing rib', '84%', 'holds 3° right'], ['Float step', '62%', 'spray at 40 kt'],
    ['Engine', '78%', 'rough at idle'], ['Borrowed strut', 'QUIRK', 'lifts left'],
    ['Radio', '63%', 'Nara fades past reef']];
  parts.forEach((q, i) => {
    const ry = 162 + i * 38;
    txt(q[0], 48, ry, 16, '#ffffff', 'left', 700);
    txt(q[1], 240, ry, 16, q[1] === 'QUIRK' ? '#ffb02e' : '#7fe0a8', 'right', 900);
    txt(q[2], 408, ry, 13.5, '#9fd8e4', 'right', 600);
  });
  radioCard(28, 372, 'Bimo Hart', 'rigger', 'Borrow her strut. She\'ll forgive you.',
    '#a06a42', '#17110c', '#c93b2e');
  rr(28, 462, 400, 52, 10); ctx.fillStyle = 'rgba(58,8,10,.85)'; ctx.fill();
  ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 2; rr(28, 462, 400, 52, 10); ctx.stroke();
  txt('LAYANG-2 · DONOR · GROUNDED', 228, 488, 19, '#ffb3a7', 'center', 900);
  /* three priced choices */
  const cards = [
    ['1 · FIX IT', '−18 min', 'New strut, true rigging.', 'Land after the squall.', '#7fe0a8'],
    ['2 · BORROW IT', '−0 min', 'LAYANG-2 strut, free now.', 'Donor grounded, quirk rides.', '#ffb02e'],
    ['3 · FLY IT BROKEN', '−0 min', 'Keep the bent strut.', 'Fault persists tomorrow.', '#ff5a4d'],
  ];
  cards.forEach((c, i) => {
    const x = 456 + i * 268, y = 118;
    panel(x, y, 252, 300);
    ctx.fillStyle = c[4]; ctx.fillRect(x + 14, y + 16, 224, 5);
    txt(c[0], x + 126, y + 58, 23, '#ffffff', 'center', 900);
    txt(c[1], x + 126, y + 112, 40, c[4], 'center', 900);
    txt(c[2], x + 126, y + 162, 15.5, '#eaf6f8', 'center', 600);
    txt(c[3], x + 126, y + 192, 15.5, '#cfe8ee', 'center', 600);
    rr(x + 36, y + 232, 180, 44, 10); ctx.strokeStyle = c[4]; ctx.lineWidth = 2; ctx.stroke();
    txt('CHOOSE ' + (i + 1), x + 126, y + 255, 17, c[4], 'center', 900);
  });
  panel(456, 438, 796, 76, 'NEXT SORTIE');
  txt('#24 · Nara Atoll → Karang Layang · mail sacks · hazard: squall wall · ★ Gold Wake',
    480, 486, 17, '#ffffff', 'left', 700);
  instrumentStrip(t, 0, 0, 128, 38);
}

/* ---------- playable loop ---------- */
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const scene3d = initCover3D(glCv);
const S = { mode: shot || 'cover', t: 2.4, lift: 0, bank: 0, prog: .92,
  rings: 6, fuel: 38, msg: '', sortie: 24 };
try {
  const saved = JSON.parse(localStorage.getItem('halcyon-run') || 'null');
  if (saved && !shot) { S.sortie = saved.sortie || 24; S.fuel = saved.fuel || 38; }
} catch (e) { /* private mode: play unsaved */ }
function save() {
  try { localStorage.setItem('halcyon-run',
    JSON.stringify({ sortie: S.sortie, fuel: S.fuel })); } catch (e) { /* unsaved */ }
}
const keys = {};
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (shot) return;
  if (S.mode === 'cover' && (e.key === ' ' || e.key === 'Enter')) startFlight();
  else if (S.mode === 'approach' && e.key === '1') decide(true);
  else if (S.mode === 'approach' && e.key === '2') decide(false);
  else if (S.mode === 'turnaround' && '123'.includes(e.key)) pick(+e.key);
  else if (S.mode === 'campaign' && (e.key === ' ' || e.key === 'Enter')) {
    S.mode = 'cover'; S.msg = '';
  }
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
cv.addEventListener('pointerdown', e => {
  if (shot) return;
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * W;
  if (S.mode === 'cover') startFlight();
  else if (S.mode === 'approach') decide(x < W / 2);
  else if (S.mode === 'turnaround') pick(x < 724 ? 1 : x < 992 ? 2 : 3);
  else if (S.mode === 'campaign') { S.mode = 'cover'; S.msg = ''; }
});
function startFlight() {
  S.mode = 'flight'; S.prog = 0; S.rings = 0; S.lift = 0; S.bank = 0;
  S.msg = 'Steer with arrows / WASD — thread all 6 rings before ' + CLOCK + '!';
}
function decide(landNow) {
  S.fuel = landNow ? 31 : 24;
  S.msg = landNow ? 'You greased the step at ' + CLOCK + '. Mail dry. Grade A.'
    : 'Go-around flown; the squall landed first. Grade B.';
  S.mode = 'turnaround'; save();
}
function pick(n) {
  S.msg = ['Fixed true — but the squall beat you home.',
    'Borrowed strut fitted. LAYANG-2 stays GROUNDED; hold 3° right.',
    'You fly it broken. The fault rides tomorrow.'][n - 1];
  S.sortie = S.sortie >= 24 ? 1 : S.sortie + 1;
  S.mode = 'campaign'; save();
}
function drawFlight(t, dt) {
  const up = keys['arrowup'] || keys['w'], down = keys['arrowdown'] || keys['s'];
  const left = keys['arrowleft'] || keys['a'], right = keys['arrowright'] || keys['d'];
  if (up) S.lift = Math.min(1.6, S.lift + dt * 2.2);
  if (down) S.lift = Math.max(-1.4, S.lift - dt * 2.2);
  S.bank += ((right ? -.3 : left ? .3 : 0) - S.bank) * Math.min(1, dt * 5);
  S.prog += dt / 26;
  const gate = Math.min(6, Math.floor(S.prog * 6) + (S.prog > .02 ? 1 : 0));
  if (gate > S.rings) {
    S.rings = gate;
    S.msg = 'Ring ' + gate + ' / 6 threaded — ' + (6 - gate) + ' to home.';
  }
  scene3d.render(t, S.lift, S.bank);
  ctx.clearRect(0, 0, W, H);
  txt('HALCYON RUN · SORTIE ' + S.sortie + ' / 24', 34, 44, 34, '#ffd21f', 'left', 900);
  clockBadge(W - 252, 20, false);
  let cx = 560;
  cx += chip(cx, 24, 'RINGS', S.rings + ' / 6', '#7fe0a8') + 10;
  chip(cx, 24, 'SPEED', '96 KT · IN BAND');
  panel(340, H - 196, 600, 64);
  txt(S.msg, 640, H - 164, 18, '#ffffff', 'center', 700);
  instrumentStrip(t, 96, 1240 + Math.round(S.lift * 160), 128, S.fuel);
  if (S.prog >= 1) { S.mode = 'approach'; S.rings = 6; }
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!shot) S.t += dt;
  const t = S.t;
  const showGL = S.mode === 'cover' || S.mode === 'flight';
  glCv.style.display = showGL ? 'block' : 'none';
  if (S.mode === 'cover') {
    scene3d.render(t);
    drawCoverHUD(t, S);
    if (!shot) {
      panel(440, H - 196, 400, 56);
      txt('▶  CLICK OR PRESS SPACE TO FLY', 640, H - 167, 19, '#ffd21f', 'center', 900);
    }
  } else if (S.mode === 'flight') drawFlight(t, shot ? 0 : dt);
  else if (S.mode === 'approach' || S.mode === 'cockpit') drawCockpit(t);
  else if (S.mode === 'campaign') {
    drawCampaign(t);
    if (S.msg && !shot) { panel(290, 96, 700, 52);
      txt(S.msg, 640, 123, 17, '#ffd678', 'center', 800); }
  } else if (S.mode === 'turnaround') {
    drawTurnaround(t);
    if (S.msg && !shot) { panel(290, 96, 700, 52);
      txt(S.msg, 640, 123, 17, '#ffd678', 'center', 800); }
  }
  if (!shot) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
