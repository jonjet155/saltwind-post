// MONSOON POST — the decision screens: cover climax, sortie book, dock.
// Detail lives in edge panels and strips; the delta scene stays wide.

import { PAL, FONT, rr, panel, text, wrapText, bar, chip, avatarDewi } from './ui.js';
import { W, H, drawDeltaWorld, drawRing, drawFloatplane, drawPlaneShadow, drawRainSlant, drawSky, drawRidge, drawDelta, drawMistBands, drawRainWall } from './scene3d.js';
import { CAMPAIGN, CLIMAX, MANTRA, PLACES, AIRCRAFT } from './data.js';

export function instrumentStrip(ctx, state = {}) {
  const y = 648;
  ctx.save();
  ctx.fillStyle = 'rgba(10,16,13,0.92)';
  ctx.fillRect(0, y, W, H - y);
  ctx.fillStyle = PAL.brass;
  ctx.fillRect(0, y, W, 2);
  const cells = [
    ['SPEED', `${state.speed ?? CLIMAX.speedKt} KT`, 'IN BAND', PAL.good],
    ['ALTITUDE', `${state.alt ?? CLIMAX.altitudeFt} FT`, 'delta 0 ft', PAL.cream],
    ['HEADING', CLIMAX.heading, 'Dermaga', PAL.cream],
    ['FUEL', `${state.fuel ?? CLIMAX.fuelKg} KG`, `bingo +${CLIMAX.bingoKg}`, PAL.amber],
    ['RING', CLIMAX.ring, 'rain gate', PAL.cream],
    ['SORTIE', CLIMAX.sortie, 'day 25', PAL.cream],
  ];
  const cw = W / cells.length;
  cells.forEach(([label, value, sub, color], i) => {
    const x = i * cw + 20;
    if (i > 0) { ctx.fillStyle = 'rgba(201,151,63,0.35)'; ctx.fillRect(i * cw, y + 10, 1.5, 52); }
    text(ctx, label, x, y + 21, 15, PAL.dim, { weight: 700, spacing: 2 });
    text(ctx, sub, x + cw - 36, y + 21, 15, PAL.dim, { weight: 600, align: 'right' });
    text(ctx, value, x, y + 54, 30, color, { weight: 800, font: FONT.mono });
  });
  ctx.restore();
}

function titleBlock(ctx) {
  text(ctx, 'MONSOON POST', 28, 56, 52, PAL.cream, { weight: 800, font: FONT.display, spacing: 2, shadow: true });
  wrapText(ctx, MANTRA, 30, 84, 430, 17, 22, '#ffe9c4', { weight: 600, shadow: true });
  chip(ctx, 28, 132, 'SORTIE 24/24 · RING 6/6 · DAY 25');
}

function timerPanel(ctx, t, autoFrac = 0.72) {
  panel(ctx, 1006, 22, 248, 122);
  text(ctx, 'RAIN FRONT', 1028, 52, 16, PAL.dim, { weight: 700, spacing: 2 });
  text(ctx, CLIMAX.front, 1026, 106, 58, PAL.amberHot, { weight: 800, font: FONT.mono });
  text(ctx, 'to reef', 1232, 106, 15, PAL.dim, { weight: 600, align: 'right' });
  text(ctx, 'AUTO 7s', 1028, 132, 16, PAL.danger, { weight: 800 });
  bar(ctx, 1104, 120, 128, 10, autoFrac, PAL.danger);
}

function radioPanel(ctx, x, y, w) {
  panel(ctx, x, y, w, 140);
  avatarDewi(ctx, x + 42, y + 42, 29);
  text(ctx, 'DEWI', x + 82, y + 36, 19, PAL.cream, { weight: 800, spacing: 1 });
  text(ctx, 'Lumut tower', x + 82, y + 58, 15, PAL.dim, { weight: 600 });
  // live radio waveform
  ctx.save();
  ctx.strokeStyle = PAL.good; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const wx = x + 184 + i * 2.8;
    const amp = 3 + Math.abs(Math.sin(i * 1.3)) * 9;
    ctx.moveTo(wx, y + 42 - amp); ctx.lineTo(wx, y + 42 + amp);
  }
  ctx.stroke();
  ctx.restore();
  wrapText(ctx, '"Rain wall is on the reef. Lamps lit — your call, pilot."', x + 22, y + 92, w - 44, 16, 21, PAL.ink, { weight: 500 });
}

function airframePanel(ctx, parts) {
  const x = 28, y = 404, w = 296, h = 214;
  panel(ctx, x, y, w, h);
  text(ctx, 'AIRFRAME LUMUT-07', x + 20, y + 32, 15, PAL.cream, { weight: 800, spacing: 1 });
  chip(ctx, x + 202, y + 12, 'PATCHED', PAL.amber);
  const rows = [
    ['FLOAT', parts.FLOAT, 'spray at 96 kt'],
    ['ENGINE', parts.ENGINE, 'rough at full power'],
    ['GEAR', parts.GEAR, 'left leg sticks'],
  ];
  rows.forEach(([name, value, note], i) => {
    const ry = y + 58 + i * 34;
    text(ctx, name, x + 20, ry + 6, 16, PAL.dim, { weight: 700, spacing: 1 });
    bar(ctx, x + 96, ry - 6, 118, 11, value / 100, value < 65 ? PAL.danger : value < 80 ? PAL.amber : PAL.good);
    text(ctx, String(value), x + 224, ry + 6, 18, PAL.cream, { weight: 800, font: FONT.mono });
    text(ctx, note, x + 20, ry + 24, 15, PAL.dim, { weight: 500 });
  });
  ctx.fillStyle = 'rgba(255,210,122,0.14)';
  rr(ctx, x + 16, y + 162, w - 32, 40, 9); ctx.fill();
  text(ctx, 'MANTIS-1 strut · GROUNDED donor', x + 28, y + 182, 15, PAL.amberHot, { weight: 700 });
  text(ctx, 'lifts left — hold 3° right', x + 28, y + 200, 15, PAL.ink, { weight: 600 });
}

export function decisionCards(ctx, picked = null) {
  const y = 516, h = 102;
  const cards = [
    { x: 348, title: CLIMAX.land.title, clock: CLIMAX.land.clock, detail: CLIMAX.land.detail, sub: 'water strip, 18 lamps lit', key: '1', color: PAL.good },
    { x: 660, title: CLIMAX.goAround.title, clock: CLIMAX.goAround.clock, detail: CLIMAX.goAround.detail, sub: 'climb back into the wall', key: '2', color: PAL.amber },
  ];
  for (const card of cards) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    rr(ctx, card.x, y, 296, h, 14);
    ctx.fillStyle = picked === card.title ? 'rgba(46,74,44,0.96)' : 'rgba(13,20,17,0.92)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = card.color; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = card.color;
    rr(ctx, card.x, y, 296, 8, 4); ctx.fill();
    text(ctx, card.title, card.x + 20, y + 42, 25, PAL.cream, { weight: 800, font: FONT.display, spacing: 1 });
    text(ctx, card.clock, card.x + 276, y + 42, 25, card.color, { weight: 800, font: FONT.mono, align: 'right' });
    text(ctx, card.detail, card.x + 20, y + 68, 17, PAL.ink, { weight: 600 });
    text(ctx, card.sub, card.x + 20, y + 90, 15, PAL.dim, { weight: 500 });
    ctx.beginPath(); ctx.arc(card.x + 262, y + 80, 13, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.dim; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, card.key, card.x + 262, y + 86, 16, PAL.cream, { align: 'center', weight: 800 });
    ctx.restore();
  }
  text(ctx, 'no pick in 7s = LAND NOW', 652, y - 12, 16, '#ffe9c4', { align: 'center', weight: 700, shadow: true });
}

export function drawCover(ctx, t, state) {
  drawDeltaWorld(ctx, t, state.scroll);
  drawRing(ctx, 772, 282, 188, t);
  drawRing(ctx, 972, 252, 44, t + 2, { flags: false });
  drawPlaneShadow(ctx, 512, 494, 1.25, -0.3);
  drawFloatplane(ctx, 552, 318, 1.58, -0.3, t, { borrowed: true });
  drawRainSlant(ctx, t, 120, 0.22);
  titleBlock(ctx);
  timerPanel(ctx, t, state.autoFrac ?? 0.72);
  radioPanel(ctx, 1006, 158, 248);
  airframePanel(ctx, state.parts);
  decisionCards(ctx, state.picked);
  text(ctx, CAMPAIGN.totals.label, 652, 640, 16, '#ffe9c4', { align: 'center', weight: 700, shadow: true });
  instrumentStrip(ctx, state);
}

// ---------- Campaign sortie book ----------
function drawDeltaMap(ctx, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, 14);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#31584a'); g.addColorStop(1, '#1e3a2c');
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  // paddy patchwork on the map
  const greens = ['rgba(111,174,78,0.5)', 'rgba(88,136,62,0.5)', 'rgba(168,194,86,0.42)', 'rgba(61,107,51,0.55)'];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 10; c++) {
      ctx.fillStyle = greens[(r * 3 + c * 7) % greens.length];
      ctx.fillRect(x + c * (w / 10) + 2, y + r * (h / 8) + 2, w / 10 - 4, h / 8 - 4);
    }
  }
  // Sungai Lumut winding north to the lagoon
  ctx.strokeStyle = '#7fc4bd'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 70, y + h - 8);
  ctx.bezierCurveTo(x + 150, y + h * 0.72, x + 190, y + h * 0.6, x + 260, y + h * 0.52);
  ctx.bezierCurveTo(x + 340, y + h * 0.42, x + 400, y + h * 0.5, x + 486, y + h * 0.46);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,150,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 70, y + h - 8);
  ctx.bezierCurveTo(x + 150, y + h * 0.72, x + 190, y + h * 0.6, x + 260, y + h * 0.52);
  ctx.stroke();
  // today's route, dashed, ring to ring
  const route = ['dermaga', 'sawah', 'bukit', 'karang', 'laguna'];
  ctx.strokeStyle = PAL.amberHot; ctx.lineWidth = 3; ctx.setLineDash([9, 8]);
  ctx.beginPath();
  route.forEach((id, i) => {
    const p = PLACES.find((q) => q.id === id);
    const px = x + p.x * w, py = y + p.y * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke(); ctx.setLineDash([]);
  // ring markers along the route, numbered badges clear of the place dots
  route.slice(1).forEach((id, i) => {
    const p = PLACES.find((q) => q.id === id);
    ctx.beginPath(); ctx.arc(x + p.x * w, y + p.y * h, 13, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.amber; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + p.x * w - 16, y + p.y * h - 16, 10, 0, Math.PI * 2);
    ctx.fillStyle = PAL.obsidian; ctx.fill();
    ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, String(i + 3), x + p.x * w - 16, y + p.y * h - 11, 15, PAL.amberHot, { align: 'center', weight: 800 });
  });
  ctx.restore();
  ctx.save();
  rr(ctx, x, y, w, h, 14); ctx.strokeStyle = PAL.line; ctx.lineWidth = 1.5; ctx.stroke();
  const labelAt = {
    dermaga: [14, 6, 'left'], sawah: [0, -22, 'center'], karang: [18, 6, 'left'],
    laguna: [-18, 26, 'right'], teluk: [14, 6, 'left'], bukit: [14, 6, 'left'],
  };
  for (const p of PLACES) {
    const px = x + p.x * w, py = y + p.y * h;
    ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fillStyle = PAL.cream; ctx.fill();
    ctx.strokeStyle = PAL.obsidian; ctx.lineWidth = 2; ctx.stroke();
    const [dx, dy, align] = labelAt[p.id];
    text(ctx, p.name, px + dx, py + dy, 17, '#fff6dd', { weight: 800, align, shadow: true });
  }
  text(ctx, 'DELTA SUNGAI LUMUT', x + 18, y + 30, 16, '#ffe9c4', { weight: 800, spacing: 2, shadow: true });
  text(ctx, 'front 0:47 from the reef', x + w - 18, y + 30, 15, PAL.amberHot, { weight: 700, align: 'right', shadow: true });
  ctx.restore();
}

export function drawCampaign(ctx, t, state) {
  drawDeltaWorld(ctx, t, state.scroll);
  ctx.fillStyle = 'rgba(9,15,12,0.62)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 34, 26, 1212, 592, 18);
  text(ctx, 'SORTIE BOOK', 62, 74, 38, PAL.cream, { weight: 800, font: FONT.display, spacing: 2 });
  text(ctx, 'Day 25 · sortie 24/24 · LUMUT-07 PATCHED', 392, 74, 19, PAL.amberHot, { weight: 700 });
  text(ctx, MANTRA, 62, 102, 16, PAL.dim, { weight: 600 });
  text(ctx, CAMPAIGN.totals.label, 1218, 102, 15, PAL.dim, { weight: 600, align: 'right' });
  chip(ctx, 826, 44, 'FUEL MARGIN +19 KG', PAL.good);
  chip(ctx, 1078, 44, 'FRONT 0:47', PAL.danger);

  drawDeltaMap(ctx, 62, 122, 548, 352);

  // Job variety: every job names its goal, hazard and medal price.
  const jx = 638, jw = 580;
  text(ctx, 'TODAY ON THE BOARD', jx, 146, 17, PAL.dim, { weight: 800, spacing: 2 });
  const jobs = [
    ['24 · Serum run to Karang Layang', 'hazard: reef crosswind', 'gold: land with 25 kg spare'],
    ['23 · Seed sacks over Sawah Lumut', 'hazard: low fog banks', 'gold: all 6 rings in band'],
    ['22 · Ferry the midwife, Laguna Rumbia', 'hazard: rain wall closing', 'gold: beat front by 1:00'],
  ];
  jobs.forEach(([goal, hazard, medal], i) => {
    const jy = 158 + i * 62;
    ctx.fillStyle = i === 0 ? 'rgba(255,184,77,0.14)' : 'rgba(255,255,255,0.05)';
    rr(ctx, jx, jy, jw, 54, 10); ctx.fill();
    if (i === 0) { ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1.6; ctx.stroke(); }
    text(ctx, goal, jx + 16, jy + 24, 18, PAL.cream, { weight: 700 });
    text(ctx, hazard, jx + 16, jy + 46, 15, PAL.danger, { weight: 600 });
    text(ctx, medal, jx + jw - 16, jy + 46, 15, PAL.amberHot, { weight: 600, align: 'right' });
  });

  // Fleet states decide what you may borrow tomorrow.
  text(ctx, 'FLEET', jx, 372, 17, PAL.dim, { weight: 800, spacing: 2 });
  AIRCRAFT.forEach((plane, i) => {
    const fy = 384 + i * 34;
    const color = plane.state === 'SOUND' ? PAL.good : plane.state === 'PATCHED' ? PAL.amber : PAL.danger;
    text(ctx, plane.id, jx, fy + 16, 18, PAL.cream, { weight: 800, font: FONT.mono });
    chip(ctx, jx + 132, fy - 4, plane.state, color);
    const p = plane.parts;
    text(ctx, `FLOAT ${p.FLOAT} · ENGINE ${p.ENGINE} · GEAR ${p.GEAR}`, jx + 300, fy + 16, 16, PAL.dim, { weight: 600, font: FONT.mono });
  });

  // The priced fork: divert costs time, push costs margin.
  const dy = 492;
  for (const [dx, title, clock, detail, color] of [
    [jx, 'DIVERT', '-8 MIN', 'safe water at Teluk Lumpur', PAL.good],
    [jx + 296, 'PUSH', '-0 MIN', 'front 0:47 · margin +19 kg', PAL.amber],
  ]) {
    rr(ctx, dx, dy, 284, 72, 12);
    ctx.fillStyle = 'rgba(13,20,17,0.9)'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, title, dx + 16, dy + 32, 24, PAL.cream, { weight: 800, font: FONT.display });
    text(ctx, clock, dx + 268, dy + 32, 22, color, { weight: 800, font: FONT.mono, align: 'right' });
    text(ctx, detail, dx + 16, dy + 58, 15, PAL.dim, { weight: 600 });
  }

  // Feats and refits grids: real counts, sample names, no decoration.
  const gy = 484;
  text(ctx, `FEATS ${CAMPAIGN.totals.feats}`, 62, gy + 14, 16, PAL.dim, { weight: 800, spacing: 1 });
  const featNames = ['Rain dodger', 'Bingo keeper', 'Strut tamer', 'Front beater', 'Lamp line', 'Soft water', 'Fog reader', 'Delta native'];
  featNames.forEach((name, i) => {
    const fx = 62 + (i % 4) * 138, fy = gy + 22 + Math.floor(i / 4) * 32;
    rr(ctx, fx, fy, 130, 27, 8);
    ctx.fillStyle = i < 5 ? 'rgba(255,184,77,0.18)' : 'rgba(255,255,255,0.05)'; ctx.fill();
    text(ctx, `${i < 5 ? '★ ' : '☆ '}${name}`, fx + 9, fy + 19, 15, i < 5 ? PAL.amberHot : PAL.dim, { weight: 600 });
  });
  text(ctx, `REFITS ${CAMPAIGN.totals.refits} · next: borrowed strut, dock bay A`, 62, gy + 108, 16, PAL.ink, { weight: 600 });

  // Dewi closes the page, under the priced fork.
  avatarDewi(ctx, 660, 592, 19);
  text(ctx, 'Dewi: "Book says push. Sky says hurry. Lamps lit either way."', 690, 598, 16, PAL.ink, { weight: 600 });
  instrumentStrip(ctx, state);
}

// ---------- Bamboo dock turnaround ----------
function drawDockScene(ctx, t) {
  drawSky(ctx, t, 'dock');
  drawRainWall(ctx, t, 0.55);
  drawRidge(ctx, t, 0);
  drawDelta(ctx, t, 0, { horizon: 430 });
  // wide river foreground
  const river = ctx.createLinearGradient(0, 520, 0, H);
  river.addColorStop(0, 'rgba(77,138,134,0.0)');
  river.addColorStop(0.35, 'rgba(46,96,102,0.85)');
  river.addColorStop(1, '#173e46');
  ctx.fillStyle = river;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const gx = (i * 173 + Math.sin(t + i) * 14) % W;
    const gy = 556 + (i % 5) * 30;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 34 + (i % 3) * 18, gy); ctx.stroke();
  }
  drawMistBands(ctx, t);

  // Lamp boat on the left, wooden hull, three lit lanterns.
  ctx.save();
  ctx.translate(150, 548);
  ctx.rotate(Math.sin(t * 0.9) * 0.02);
  ctx.fillStyle = '#4c3013';
  ctx.beginPath();
  ctx.moveTo(-118, 0); ctx.quadraticCurveTo(0, 34, 128, -4);
  ctx.lineTo(104, 22); ctx.quadraticCurveTo(0, 52, -92, 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(-96, -12, 200, 12);
  ctx.strokeStyle = '#3a2610'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-70, -12); ctx.lineTo(-70, -78); ctx.moveTo(66, -12); ctx.lineTo(66, -70); ctx.stroke();
  ctx.strokeStyle = 'rgba(58,38,16,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-70, -78); ctx.quadraticCurveTo(0, -58, 66, -70); ctx.stroke();
  for (const lx of [-70, 0, 66]) {
    const ly = lx === 0 ? -52 : -70;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
    glow.addColorStop(0, 'rgba(255,214,140,0.95)'); glow.addColorStop(1, 'rgba(255,184,77,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf7a';
    rr(ctx, lx - 7, ly - 10, 14, 20, 5); ctx.fill();
    ctx.strokeStyle = '#8a5a2c'; ctx.lineWidth = 2; ctx.stroke();
  }
  // crates of mail sacks
  ctx.fillStyle = '#8a6a3c'; ctx.fillRect(-44, -34, 40, 24); ctx.fillRect(8, -30, 34, 20);
  ctx.strokeStyle = '#5d4522'; ctx.lineWidth = 2;
  ctx.strokeRect(-44, -34, 40, 24); ctx.strokeRect(8, -30, 34, 20);
  ctx.restore();
  text(ctx, 'lamp boat SINAR', 126, 612, 15, '#ffe9c4', { align: 'center', weight: 700, shadow: true });

  // Bamboo shelter on the right holding the grounded donor.
  ctx.save();
  const sx = 884, sy = 300;
  ctx.fillStyle = 'rgba(24,34,28,0.92)';
  ctx.fillRect(sx, sy + 60, 340, 210);
  // thatch roof
  const roof = ctx.createLinearGradient(sx, sy, sx, sy + 90);
  roof.addColorStop(0, '#a87c3e'); roof.addColorStop(1, '#6e4f22');
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(sx - 34, sy + 78); ctx.lineTo(sx + 170, sy - 26); ctx.lineTo(sx + 374, sy + 78);
  ctx.lineTo(sx + 340, sy + 92); ctx.lineTo(sx, sy + 92);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(76,52,20,0.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(sx + 6 + i * 40, sy + 88);
    ctx.lineTo(sx + 66 + i * 27, sy + 6);
    ctx.stroke();
  }
  // bamboo posts
  ctx.fillStyle = '#c2a35e';
  for (const px of [sx + 8, sx + 164, sx + 320]) ctx.fillRect(px, sy + 84, 13, 196);
  ctx.fillStyle = 'rgba(255,196,110,0.16)';
  ctx.fillRect(sx + 20, sy + 92, 300, 178);
  ctx.restore();
  // donor airframe inside, dimmer and lower: it is not flying tomorrow
  drawFloatplane(ctx, 1052, 452, 0.92, 0.03, t + 9, {});
  ctx.fillStyle = 'rgba(16,24,20,0.38)';
  ctx.fillRect(884, 360, 340, 210);
  chip(ctx, 946, 322, 'MANTIS-1 · GROUNDED — donor', PAL.danger);

  // Bamboo dock planks in perspective across the foreground.
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const y0 = 576 + i * 16;
    ctx.fillStyle = i % 2 ? '#8a6a3c' : '#75572e';
    ctx.beginPath();
    ctx.moveTo(250 - i * 26, y0); ctx.lineTo(1030 + i * 26, y0);
    ctx.lineTo(1056 + i * 26, y0 + 13); ctx.lineTo(224 - i * 26, y0 + 13);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5d4522';
  for (const px of [300, 520, 760, 980]) ctx.fillRect(px, 560, 16, 92);
  ctx.restore();
}

export function drawDock(ctx, t, state) {
  drawDockScene(ctx, t);
  // Your plane on the dock, borrowed strut circled and priced.
  drawPlaneShadow(ctx, 540, 566, 1.1, 0);
  drawFloatplane(ctx, 548, 428, 1.28, -0.02, t, { borrowed: true });
  ctx.save();
  ctx.strokeStyle = PAL.amberHot; ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.arc(624, 494, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(650, 470); ctx.lineTo(720, 420); ctx.stroke();
  ctx.restore();
  chip(ctx, 712, 392, 'borrowed strut — lifts left', PAL.amberHot);
  text(ctx, 'LUMUT-07 · PATCHED', 500, 306, 20, PAL.cream, { align: 'center', weight: 800, spacing: 1, shadow: true });

  // Debrief: what happened, grade, score by sortie.
  const x = 28, y = 26, w = 344, h = 252;
  panel(ctx, x, y, w, h);
  text(ctx, 'WHAT HAPPENED', x + 20, y + 34, 19, PAL.cream, { weight: 800, spacing: 1 });
  chip(ctx, x + 222, y + 14, 'GRADE B+', PAL.good);
  const lines = [
    'Ring 6/6 threaded in band at 96 kt',
    'Landed 31 kg — bingo margin +19 kg',
    'Strut lifted left; held 3° right',
    'Gear leg stuck, float spray heavy',
    'Front hit the reef at 0:00',
  ];
  lines.forEach((line, i) => {
    text(ctx, '•', x + 20, y + 66 + i * 26, 16, PAL.amber, { weight: 800 });
    text(ctx, line, x + 38, y + 66 + i * 26, 16, PAL.ink, { weight: 500 });
  });
  text(ctx, 'SCORE BY SORTIE', x + 20, y + 212, 15, PAL.dim, { weight: 800, spacing: 1 });
  [82, 88, 79, 91].forEach((score, i) => {
    const bx = x + 20 + i * 80;
    bar(ctx, bx, y + 222, 64, 9, score / 100, i === 3 ? PAL.good : PAL.amber);
    text(ctx, `${21 + i}: ${score}`, bx, y + 248, 15, PAL.dim, { weight: 700, font: FONT.mono });
  });

  // Mechanic profile: the person who prices every fault.
  const mx = 884, my = 26;
  panel(ctx, mx, my, 368, 134);
  ctx.save();
  ctx.beginPath(); ctx.arc(mx + 46, my + 52, 32, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#31584a'; ctx.fillRect(mx + 14, my + 20, 64, 64);
  ctx.fillStyle = '#c98a5a';
  ctx.beginPath(); ctx.ellipse(mx + 46, my + 54, 17, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.ellipse(mx + 46, my + 38, 18, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b45a2e';
  ctx.beginPath(); ctx.ellipse(mx + 46, my + 88, 26, 16, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = PAL.amber;
  ctx.fillRect(mx + 28, my + 30, 36, 7); // headlamp strap
  ctx.beginPath(); ctx.arc(mx + 46, my + 33, 5, 0, Math.PI * 2); ctx.fillStyle = '#ffe9b0'; ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.arc(mx + 40, my + 54, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 52, my + 54, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(mx + 46, my + 60, 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.arc(mx + 46, my + 52, 32, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, 'BIMA', mx + 92, my + 42, 20, PAL.cream, { weight: 800, spacing: 1 });
  text(ctx, 'dock mechanic · Dermaga Lumut', mx + 92, my + 64, 15, PAL.dim, { weight: 600 });
  wrapText(ctx, '"Strut is honest brass. The gear leg is the liar — fix it or fly it knowing."', mx + 20, my + 102, 328, 15, 19, PAL.ink, { weight: 500 });

  // Turnaround pick: each option prices its minutes and its tomorrow.
  const cards = [
    ['FIX IT', '-18 MIN', 'gear leg true · front closer', '1', PAL.good],
    ['BORROW', '-0 MIN', 'MANTIS-1 strut · lifts left 3°', '2', PAL.amber],
    ['FLY BROKEN', '-0 MIN', 'fault rides tomorrow, worse', '3', PAL.danger],
  ];
  cards.forEach(([title, clock, detail, key, color], i) => {
    const cx = 252 + i * 272, cy = 548;
    rr(ctx, cx, cy, 256, 84, 13);
    ctx.fillStyle = 'rgba(13,20,17,0.93)'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
    text(ctx, title, cx + 16, cy + 34, 23, PAL.cream, { weight: 800, font: FONT.display });
    text(ctx, clock, cx + 240, cy + 34, 20, color, { weight: 800, font: FONT.mono, align: 'right' });
    text(ctx, detail, cx + 16, cy + 60, 15, PAL.dim, { weight: 600 });
    ctx.beginPath(); ctx.arc(cx + 228, cy + 64, 11, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.dim; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, key, cx + 228, cy + 69, 15, PAL.cream, { align: 'center', weight: 800 });
  });
  text(ctx, 'TURNAROUND — pick one before the front', 640, 536, 16, '#ffe9c4', { align: 'center', weight: 700, shadow: true });
  instrumentStrip(ctx, state);
}
