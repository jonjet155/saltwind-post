// MONSOON POST — first-person cockpit: wide canopy over the Lumut water
// strip, brass-rimmed gauges with live needles, hands on a moving yoke,
// cracked glass catching dawn, and every warning the pilot must price.

import { PAL, FONT, rr, panel, text, wrapText, bar, chip, gauge, avatarDewi } from './ui.js';
import { W, H, drawSky, drawRainWall, drawRidge, drawDelta, drawRing, drawRainSlant, drawMistBands } from './scene3d.js';
import { CLIMAX } from './data.js';

// The Lumut water strip: a lamp-lit lane converging to the horizon.
function drawWaterStrip(ctx, t) {
  const horizonY = 408, cx = 640;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 26, horizonY);
  ctx.lineTo(cx + 26, horizonY);
  ctx.lineTo(cx + 336, 502);
  ctx.lineTo(cx - 336, 502);
  ctx.closePath();
  const water = ctx.createLinearGradient(0, horizonY, 0, 502);
  water.addColorStop(0, '#a8cabb');
  water.addColorStop(0.5, '#4d8a86');
  water.addColorStop(1, '#26555c');
  ctx.fillStyle = water; ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,205,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 26, horizonY); ctx.lineTo(cx - 336, 502);
  ctx.moveTo(cx + 26, horizonY); ctx.lineTo(cx + 336, 502);
  ctx.stroke();
  // centreline dashes rushing toward the pilot
  ctx.strokeStyle = 'rgba(255,246,221,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const p = ((i / 7 + t * 0.22) % 1);
    const y = horizonY + Math.pow(p, 1.8) * 84;
    const len = 3 + p * 16;
    ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + len); ctx.stroke();
  }
  // 18 lamps, nine a side, swelling as they near — all above the dash
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 9; i++) {
      const p = i / 8;
      const y = horizonY + 5 + Math.pow(p, 1.6) * 76;
      const x = cx + side * (34 + Math.pow(p, 1.5) * 312);
      const r = 2.5 + p * 7;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 4);
      glow.addColorStop(0, 'rgba(255,224,160,0.95)');
      glow.addColorStop(1, 'rgba(255,184,77,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, r * 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#ffeec2'; ctx.fill();
      ctx.strokeStyle = PAL.brass; ctx.lineWidth = 1.6; ctx.stroke();
      // lamp reflection streaking on the water
      ctx.strokeStyle = 'rgba(255,214,140,0.45)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(x - side * 6, y + r + 10 + p * 22); ctx.stroke();
    }
  }
  ctx.restore();
  text(ctx, 'LUMUT WATER STRIP · 18 LAMPS', cx, 434, 16, '#fff6dd', { align: 'center', weight: 800, spacing: 1, shadow: true });
}

function drawCrackedGlass(ctx, t) {
  const cx = 952, cy = 168;
  ctx.save();
  ctx.strokeStyle = 'rgba(235,248,246,0.75)';
  ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.4;
    const len = 34 + ((i * 37) % 46);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len * 0.55);
    ctx.lineTo(cx + Math.cos(a + 0.22) * len, cy + Math.sin(a + 0.22) * len);
    ctx.stroke();
  }
  for (const r of [16, 30, 46]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0.3, 2.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 3.4, 5.6);
    ctx.stroke();
  }
  // dawn reflection sweeping the crack
  const sweep = 0.35 + 0.3 * Math.sin(t * 1.4);
  ctx.strokeStyle = `rgba(255,214,140,${sweep})`;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 38, 3.9, 4.7); ctx.stroke();
  ctx.restore();
}

function drawPFD(ctx, x, y, w, h, bank, t) {
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#0a0f0d'; ctx.fill();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2; ctx.stroke();
  ctx.clip();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(bank);
  ctx.fillStyle = '#3d7a8c'; ctx.fillRect(-w, -h, w * 2, h);
  ctx.fillStyle = '#5d4522'; ctx.fillRect(-w, 0, w * 2, h);
  ctx.fillStyle = '#f4ead2'; ctx.fillRect(-w, -1.5, w * 2, 3);
  ctx.strokeStyle = 'rgba(244,234,210,0.8)'; ctx.lineWidth = 2;
  for (const dy of [-36, -18, 18, 36]) {
    ctx.beginPath(); ctx.moveTo(-26, dy); ctx.lineTo(26, dy); ctx.stroke();
  }
  ctx.rotate(-bank);
  // fixed aircraft symbol
  ctx.strokeStyle = PAL.amberHot; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-52, 0); ctx.lineTo(-18, 0); ctx.lineTo(-10, 10);
  ctx.moveTo(52, 0); ctx.lineTo(18, 0); ctx.lineTo(10, 10);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fillStyle = PAL.amberHot; ctx.fill();
  ctx.restore();
  text(ctx, '96 KT', x + 12, y + 24, 17, PAL.good, { weight: 800, font: FONT.mono });
  text(ctx, '1,240 FT', x + w - 12, y + 24, 17, PAL.cream, { weight: 800, font: FONT.mono, align: 'right' });
  text(ctx, 'IN BAND', x + 12, y + h - 12, 15, PAL.good, { weight: 800 });
  text(ctx, 'HDG 118°', x + w - 12, y + h - 12, 15, PAL.dim, { weight: 700, align: 'right' });
}

function drawHSI(ctx, cx, cy, r, headingDeg, t) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#0c110e'; ctx.fill();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-headingDeg * Math.PI / 180 + Math.sin(t * 0.8) * 0.01);
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  points.forEach((label, i) => {
    const a = i * Math.PI / 4 - Math.PI / 2;
    text(ctx, label, Math.cos(a) * (r - 20), Math.sin(a) * (r - 20) + 6, 16,
      label === 'N' ? PAL.danger : PAL.cream, { align: 'center', weight: 800 });
  });
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18;
    ctx.strokeStyle = PAL.dim; ctx.lineWidth = i % 9 === 0 ? 2.6 : 1.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8));
    ctx.lineTo(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14));
    ctx.stroke();
  }
  ctx.restore();
  // course needle to Dermaga Lumut
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(0.5);
  ctx.strokeStyle = PAL.good; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, r - 30); ctx.lineTo(0, -r + 34); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -r + 26); ctx.lineTo(-8, -r + 44); ctx.lineTo(8, -r + 44);
  ctx.closePath(); ctx.fillStyle = PAL.good; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fillStyle = PAL.brass; ctx.fill();
  ctx.restore();
}

function drawYokeAndHands(ctx, bank, t) {
  const cx = 640, cy = 612;
  const shake = Math.sin(t * 31) * 1.6;
  ctx.save();
  ctx.translate(cx + shake, cy);
  ctx.rotate(bank * 0.9);
  // column
  const col = ctx.createLinearGradient(-16, 0, 16, 0);
  col.addColorStop(0, '#2a2118'); col.addColorStop(0.5, '#57452c'); col.addColorStop(1, '#1c150e');
  ctx.fillStyle = col;
  rr(ctx, -15, -6, 30, 96, 10); ctx.fill();
  // W yoke bar with brass grips
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-118, -34); ctx.lineTo(-52, -8); ctx.lineTo(0, -20); ctx.lineTo(52, -8); ctx.lineTo(118, -34);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,122,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-118, -40); ctx.lineTo(-52, -14); ctx.lineTo(0, -26); ctx.lineTo(52, -14); ctx.lineTo(118, -40);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 118, -34);
    ctx.rotate(side * 0.5);
    const grip = ctx.createLinearGradient(-12, 0, 12, 0);
    grip.addColorStop(0, '#8a5a2c'); grip.addColorStop(0.5, '#c9973f'); grip.addColorStop(1, '#6e4f1a');
    ctx.fillStyle = grip;
    rr(ctx, -13, -34, 26, 68, 12); ctx.fill();
    ctx.restore();
  }
  // centre hub badge
  ctx.beginPath(); ctx.arc(0, -18, 17, 0, Math.PI * 2);
  ctx.fillStyle = PAL.brass; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -18, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#17352a'; ctx.fill();
  text(ctx, 'M', 0, -11, 17, PAL.amberHot, { align: 'center', weight: 800, font: FONT.display });
  ctx.restore();

  // Hands gripping, forearms in rolled sleeves from the lower corners.
  for (const side of [-1, 1]) {
    const hx = cx + side * 118 + shake;
    const hy = cy - 34 + Math.sin(bank) * side * -52;
    ctx.save();
    // forearm, kept low and steep so the gauges stay readable
    const arm = ctx.createLinearGradient(hx, hy, cx + side * 280, H);
    arm.addColorStop(0, '#d99a68'); arm.addColorStop(1, '#a96a3e');
    ctx.strokeStyle = arm; ctx.lineWidth = 36; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + side * 292, H + 26);
    ctx.quadraticCurveTo(cx + side * 196, 672, hx + side * 14, hy + 32);
    ctx.stroke();
    // rolled sleeve cuff
    ctx.strokeStyle = '#31584a'; ctx.lineWidth = 44;
    ctx.beginPath();
    ctx.moveTo(cx + side * 304, H + 30);
    ctx.lineTo(cx + side * 262, 686);
    ctx.stroke();
    ctx.strokeStyle = PAL.amber; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx + side * 266, 682);
    ctx.lineTo(cx + side * 252, 668);
    ctx.stroke();
    // fist around the grip + fingers
    ctx.fillStyle = '#e0a26e';
    ctx.beginPath(); ctx.ellipse(hx, hy, 27, 32, side * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(122,72,36,0.75)'; ctx.lineWidth = 3;
    for (let f = 0; f < 4; f++) {
      ctx.beginPath();
      ctx.arc(hx + side * (10 - f * 3), hy - 16 + f * 11, 13 - f, side > 0 ? 2.6 : -0.6, side > 0 ? 4.4 : 1.2);
      ctx.stroke();
    }
    // thumb over the top
    ctx.fillStyle = '#e8ac76';
    ctx.beginPath(); ctx.ellipse(hx - side * 20, hy - 18, 11, 19, side * 0.7, 0, Math.PI * 2); ctx.fill();
    // brass watch on the left wrist, riding the forearm
    if (side < 0) {
      const wx = hx - 58, wy = hy + 84;
      ctx.beginPath(); ctx.arc(wx, wy, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#f4ead2'; ctx.fill();
      ctx.strokeStyle = PAL.brass; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = '#241a10'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy - 9);
      ctx.moveTo(wx, wy); ctx.lineTo(wx + 7, wy + 4); ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawCockpit(ctx, t, state) {
  const bank = state.bank ?? -0.16;
  drawSky(ctx, t);
  drawRainWall(ctx, t, 0.8);
  drawRidge(ctx, t, state.scroll);
  drawDelta(ctx, t, state.scroll);
  drawWaterStrip(ctx, t);
  drawRing(ctx, 640, 262, 96, t);
  drawMistBands(ctx, t);
  drawRainSlant(ctx, t, 210, 0.34);
  drawCrackedGlass(ctx, t);

  // Canopy frame: pillars and arch keep the scene wide, panel at edges.
  ctx.save();
  const frame = ctx.createLinearGradient(0, 0, 0, H);
  frame.addColorStop(0, '#1d2620'); frame.addColorStop(1, '#0d130f');
  ctx.fillStyle = frame;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.quadraticCurveTo(84, 300, 118, 560);
  ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, 0); ctx.lineTo(W - 150, 0); ctx.quadraticCurveTo(W - 84, 300, W - 118, 560);
  ctx.lineTo(W, 640); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 34);
  ctx.quadraticCurveTo(640, 92, 0, 34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(150, 0); ctx.quadraticCurveTo(84, 300, 118, 560); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W - 150, 0); ctx.quadraticCurveTo(W - 84, 300, W - 118, 560); ctx.stroke();
  // rivets along the pillars
  ctx.fillStyle = PAL.brass;
  for (let i = 0; i < 7; i++) {
    const y = 90 + i * 72;
    const lx = 128 - Math.sin(i * 0.7) * 22;
    ctx.beginPath(); ctx.arc(lx, y, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W - lx, y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Bima's sticky note, taped to the glass.
  ctx.save();
  ctx.translate(150, 108); ctx.rotate(-0.07);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#f7d774';
  ctx.fillRect(-104, -48, 208, 96);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(244,234,210,0.75)';
  ctx.fillRect(-34, -58, 68, 20);
  text(ctx, 'STRUT LIFTS LEFT', 0, -12, 21, '#4c3410', { align: 'center', weight: 800, font: FONT.display });
  text(ctx, 'hold 3° right · trust brass', 0, 14, 16, '#6e4f1a', { align: 'center', weight: 600 });
  text(ctx, '— Bima', 62, 38, 16, '#6e4f1a', { align: 'center', weight: 700 });
  ctx.restore();

  // Transparent decision card across the top of the canopy.
  ctx.save();
  rr(ctx, 402, 58, 476, 92, 14);
  ctx.fillStyle = 'rgba(13,20,17,0.72)'; ctx.fill();
  ctx.strokeStyle = PAL.line; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, 'LAND NOW', 426, 94, 24, PAL.good, { weight: 800, font: FONT.display });
  text(ctx, '-0:00 · 31 kg', 426, 122, 17, PAL.cream, { weight: 700, font: FONT.mono });
  text(ctx, 'GO AROUND', 854, 94, 24, PAL.amber, { weight: 800, font: FONT.display, align: 'right' });
  text(ctx, '-6:00 · front 0:41', 854, 122, 17, PAL.cream, { weight: 700, font: FONT.mono, align: 'right' });
  text(ctx, 'AUTO 7s', 640, 94, 19, PAL.danger, { align: 'center', weight: 800 });
  bar(ctx, 592, 106, 96, 10, state.autoFrac ?? 0.72, PAL.danger);
  ctx.restore();

  // Front timer, top right.
  panel(ctx, 1032, 52, 220, 104);
  text(ctx, 'RAIN FRONT', 1052, 82, 15, PAL.dim, { weight: 700, spacing: 2 });
  text(ctx, CLIMAX.front, 1050, 132, 48, PAL.amberHot, { weight: 800, font: FONT.mono });
  text(ctx, '24/24', 1232, 132, 15, PAL.dim, { weight: 700, align: 'right' });

  // Radio Dewi, left edge.
  panel(ctx, 28, 196, 238, 124);
  avatarDewi(ctx, 66, 234, 26);
  text(ctx, 'DEWI · TOWER', 102, 230, 16, PAL.cream, { weight: 800 });
  text(ctx, 'lamps lit, strip clear', 102, 252, 15, PAL.dim, { weight: 600 });
  wrapText(ctx, '"Wind favours the water. Land her gentle, pilot."', 46, 286, 204, 15, 20, PAL.ink, { weight: 500 });

  // Landing checklist + the warning that prices the landing.
  panel(ctx, 1014, 196, 238, 238);
  text(ctx, 'LANDING CHECKLIST', 1032, 226, 16, PAL.cream, { weight: 800, spacing: 1 });
  const items = [
    ['Floats down', true], ['Gear leg checked', false], ['Fuel 38 kg · bingo +19', true],
    ['Speed 96 kt in band', true], ['Strut: hold 3° right', true], ['Lamps 18/18 lit', true],
  ];
  items.forEach(([label, done], i) => {
    const iy = 254 + i * 27;
    ctx.strokeStyle = done ? PAL.good : PAL.danger; ctx.lineWidth = 2;
    rr(ctx, 1032, iy - 14, 16, 16, 4); ctx.stroke();
    if (done) {
      ctx.beginPath();
      ctx.moveTo(1035, iy - 6); ctx.lineTo(1039, iy - 1); ctx.lineTo(1046, iy - 12);
      ctx.stroke();
    }
    text(ctx, label, 1056, iy, 15, done ? PAL.ink : PAL.danger, { weight: 600 });
  });
  const blink = Math.sin(t * 6) > -0.2;
  rr(ctx, 1032, 420 - 196 + 196, 202, 0, 1); // spacer no-op keeps layout honest
  ctx.save();
  if (blink) {
    rr(ctx, 1030, 394, 206, 30, 8);
    ctx.fillStyle = 'rgba(255,90,74,0.22)'; ctx.fill();
    ctx.strokeStyle = PAL.danger; ctx.lineWidth = 1.8; ctx.stroke();
  }
  text(ctx, '⚠ STUCK GEAR LEG', 1133, 415, 16, PAL.danger, { align: 'center', weight: 800 });
  ctx.restore();

  // Dash: obsidian plate, brass trim, lit instruments.
  ctx.save();
  const dash = ctx.createLinearGradient(0, 486, 0, H);
  dash.addColorStop(0, '#232d26'); dash.addColorStop(0.16, '#141c16'); dash.addColorStop(1, '#0a0f0c');
  ctx.fillStyle = dash;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(320, 486, 640, 492);
  ctx.quadraticCurveTo(960, 486, W, 540);
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(320, 486, 640, 492);
  ctx.quadraticCurveTo(960, 486, W, 540);
  ctx.stroke();
  ctx.restore();

  drawPFD(ctx, 44, 512, 196, 140, bank, t);
  // warning lamp row over the gauges
  const lamps = [
    ['GEAR', PAL.danger, true], ['STRUT', PAL.amber, true], ['FUEL', PAL.good, false],
    ['RAIN', PAL.amber, true], ['LAMPS', PAL.good, true],
  ];
  lamps.forEach(([label, color, lit], i) => {
    const lx = 316 + i * 118;
    rr(ctx, lx, 500, 104, 28, 7);
    ctx.fillStyle = lit ? 'rgba(255,184,77,0.16)' : 'rgba(255,255,255,0.05)'; ctx.fill();
    ctx.strokeStyle = lit ? color : 'rgba(185,196,174,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(lx + 17, 514, 6, 0, Math.PI * 2);
    ctx.fillStyle = lit ? color : 'rgba(185,196,174,0.35)'; ctx.fill();
    text(ctx, label, lx + 30, 520, 15, lit ? PAL.cream : PAL.dim, { weight: 800, spacing: 1 });
  });
  gauge(ctx, 332, 596, 52, (state.speed ?? 96) / 140, 'KT', String(state.speed ?? 96), t);
  gauge(ctx, 440, 596, 52, 0.62, 'FT x100', '12.4', t);
  gauge(ctx, 840, 596, 52, (state.fuel ?? 38) / 60, 'FUEL +19', String(state.fuel ?? 38), t);
  gauge(ctx, 946, 596, 48, 0.78, 'ENGINE %', '78', t, 0.03);
  drawHSI(ctx, 1146, 588, 62, 118, t);

  drawYokeAndHands(ctx, bank, t);

  // throttle quadrant at the right hand's elbow
  ctx.save();
  rr(ctx, 972, 640, 104, 60, 10);
  ctx.fillStyle = 'rgba(13,20,17,0.9)'; ctx.fill();
  ctx.strokeStyle = PAL.line; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, 'THROTTLE', 1024, 660, 15, PAL.dim, { align: 'center', weight: 800, spacing: 1 });
  bar(ctx, 984, 668, 80, 11, state.throttle ?? 0.68, PAL.amber);
  text(ctx, '68%', 1024, 694, 15, PAL.cream, { align: 'center', weight: 800, font: FONT.mono });
  ctx.restore();
}
