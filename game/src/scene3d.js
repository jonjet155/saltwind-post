// MONSOON POST — pseudo-3D delta world on plain canvas.
// Depth is built, not faked with one flat backdrop: five parallax layers
// (sky, rain wall, ridge, paddy perspective, foreground mist) move at
// different speeds, rings scale as they approach, and the floatplane is
// shaded like a volume with a cast shadow on the water below.

import { PAL } from './ui.js';

export const W = 1280;
export const H = 720;
const HORIZON = 408;

// Small deterministic hash so fields and clouds never swim between frames.
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawSky(ctx, t, mood = 'dawn') {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON + 60);
  if (mood === 'dawn') {
    sky.addColorStop(0, '#2c5a5e');
    sky.addColorStop(0.42, '#7fae9b');
    sky.addColorStop(0.72, '#e8b96e');
    sky.addColorStop(1, '#f7cf8a');
  } else {
    sky.addColorStop(0, '#3a5a63');
    sky.addColorStop(0.6, '#8fb0a4');
    sky.addColorStop(1, '#d9c493');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Dawn sun, low over the delta, with a wide warm halo.
  const sunX = 330, sunY = 352;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
  halo.addColorStop(0, 'rgba(255,214,140,0.95)');
  halo.addColorStop(0.18, 'rgba(255,184,77,0.55)');
  halo.addColorStop(1, 'rgba(255,184,77,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, HORIZON + 80);
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe3a6'; ctx.fill();

  drawCloudLayer(ctx, t * 6, 64, 0.42, 'rgba(244,234,210,0.38)');
  drawCloudLayer(ctx, t * 14, 138, 0.66, 'rgba(250,240,218,0.55)');
}

function drawCloudLayer(ctx, offset, baseY, scale, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < 9; i++) {
    const span = 1700;
    const x = ((hash(i * 7 + baseY) * span - offset) % span + span) % span - 220;
    const y = baseY + hash(i * 13 + baseY) * 70;
    const r = (46 + hash(i * 3 + baseY) * 54) * scale;
    for (const [dx, dy, rr] of [[0, 0, 1], [-0.8, 0.18, 0.66], [0.85, 0.14, 0.72], [0.2, -0.34, 0.6]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * r, y + dy * r, r * rr, r * rr * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The monsoon front: a dark rain wall eating the right of the frame.
export function drawRainWall(ctx, t, strength = 1) {
  const x0 = W - 470 * strength;
  const grad = ctx.createLinearGradient(x0, 0, W, 0);
  grad.addColorStop(0, 'rgba(44,62,70,0)');
  grad.addColorStop(0.38, 'rgba(36,52,60,0.82)');
  grad.addColorStop(1, 'rgba(20,32,40,0.97)');
  ctx.fillStyle = grad;
  ctx.fillRect(x0, 0, W - x0, HORIZON + 90);

  // Towering storm head with a lit amber rim where dawn hits it.
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const cx = x0 + 130 + hash(i * 17) * 380;
    const cy = 40 + hash(i * 23) * 190;
    const r = 70 + hash(i * 29) * 95;
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, 'rgba(122,138,142,0.9)');
    g.addColorStop(0.55, 'rgba(66,84,92,0.92)');
    g.addColorStop(1, 'rgba(38,54,62,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,196,110,0.5)';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0 + 118, 58);
  ctx.quadraticCurveTo(x0 + 70, 190, x0 + 128, 330);
  ctx.stroke();
  ctx.restore();

  // Rain curtain streaks slanting out of the wall.
  ctx.save();
  ctx.strokeStyle = 'rgba(200,224,228,0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const rx = x0 + 60 + hash(i * 31) * 430;
    const ry = (hash(i * 37) * 560 + t * 620) % 560;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 13, ry + 42);
  }
  ctx.stroke();
  ctx.restore();

  // Lightning: brief forked strike, brighter at the frozen climax phase.
  const phase = (t % 3.7);
  const flash = phase < 0.14 ? 1 - phase / 0.14 : 0;
  if (flash > 0.03) {
    ctx.save();
    ctx.globalAlpha = 0.25 + flash * 0.75;
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 26;
    ctx.beginPath();
    let lx = x0 + 148, ly = 112;
    ctx.moveTo(lx, ly);
    for (const [dx, dy] of [[-26, 62], [18, 54], [-34, 70], [12, 58], [-20, 66]]) {
      lx += dx; ly += dy; ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x0 + 134, 234); ctx.lineTo(x0 + 92, 290); ctx.lineTo(x0 + 116, 328);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawRidge(ctx, t, scroll = 0) {
  // Far Bukit Kabut ridge, two depths, slow parallax.
  for (const [base, amp, color, speed] of [
    [HORIZON - 64, 58, 'rgba(84,116,102,0.75)', 4],
    [HORIZON - 26, 42, 'rgba(52,84,66,0.92)', 9],
  ]) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, HORIZON + 4);
    for (let x = 0; x <= W; x += 32) {
      const n = hash(Math.floor((x + scroll * speed) / 96) + base) * 0.6
        + hash(Math.floor((x + scroll * speed) / 37) + base * 2) * 0.4;
      ctx.lineTo(x, base - n * amp + Math.sin(x * 0.004 + base) * 12);
    }
    ctx.lineTo(W, HORIZON + 4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Mist band hugging the ridge foot.
  const mist = ctx.createLinearGradient(0, HORIZON - 46, 0, HORIZON + 26);
  mist.addColorStop(0, 'rgba(244,238,220,0)');
  mist.addColorStop(0.55, 'rgba(244,238,220,0.42)');
  mist.addColorStop(1, 'rgba(244,238,220,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, HORIZON - 46, W, 72);
}

// Paddy delta in true perspective: rows compress to the horizon, columns
// fan from the vanishing point, the Sungai Lumut winds through as water.
export function drawDelta(ctx, t, scroll = 0, opts = {}) {
  const horizon = opts.horizon ?? HORIZON;
  const vpX = opts.vpX ?? 640;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, horizon, W, H - horizon); ctx.clip();

  const ground = ctx.createLinearGradient(0, horizon, 0, H);
  ground.addColorStop(0, '#7d9a52');
  ground.addColorStop(0.35, '#557f3c');
  ground.addColorStop(1, '#2f5527');
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, W, H - horizon);

  const rows = 15;
  const greens = ['#6fae4e', '#59883e', '#86b957', '#4d7a38', '#a8c256', '#3f6d33'];
  for (let r = 0; r < rows; r++) {
    const p0 = r / rows, p1 = (r + 1) / rows;
    const y0 = horizon + Math.pow(p0, 1.85) * (H - horizon + 90);
    const y1 = horizon + Math.pow(p1, 1.85) * (H - horizon + 90);
    const cols = 13;
    for (let c = 0; c < cols; c++) {
      const fx0 = (c / cols - 0.5) * 2, fx1 = ((c + 1) / cols - 0.5) * 2;
      const spread0 = 190 + p0 * 1500, spread1 = 190 + p1 * 1500;
      const drift = ((scroll * (0.25 + p0)) % 90) * (c % 2 ? 1 : -1) * 0.12;
      ctx.fillStyle = greens[Math.floor(hash(r * 41 + c * 7) * greens.length)];
      ctx.globalAlpha = 0.55 + p0 * 0.45;
      ctx.beginPath();
      ctx.moveTo(vpX + fx0 * spread0 + drift, y0);
      ctx.lineTo(vpX + fx1 * spread0 + drift, y0);
      ctx.lineTo(vpX + fx1 * spread1 + drift, y1);
      ctx.lineTo(vpX + fx0 * spread1 + drift, y1);
      ctx.closePath(); ctx.fill();
      // flooded paddy glints near the camera
      if (hash(r * 53 + c * 11) > 0.72) {
        ctx.fillStyle = 'rgba(214,236,220,0.35)';
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;

  // Bund lines converging to the vanishing point sell the perspective.
  ctx.strokeStyle = 'rgba(38,66,30,0.5)';
  ctx.lineWidth = 2;
  for (let c = 0; c <= 13; c++) {
    const fx = (c / 13 - 0.5) * 2;
    ctx.beginPath();
    ctx.moveTo(vpX + fx * 190, horizon);
    ctx.lineTo(vpX + fx * 1690, H + 80);
    ctx.stroke();
  }

  // Sungai Lumut: a winding water ribbon widening toward the camera.
  ctx.beginPath();
  const riverPts = [];
  for (let i = 0; i <= 24; i++) {
    const p = i / 24;
    const y = horizon + Math.pow(p, 1.7) * (H - horizon + 60);
    const x = vpX - 210 + Math.sin(p * 5.2 + 0.6) * (26 + p * 210) - p * 130;
    riverPts.push([x, y, 7 + p * p * 118]);
  }
  ctx.moveTo(riverPts[0][0] - riverPts[0][2], riverPts[0][1]);
  for (const [x, y, w] of riverPts) ctx.lineTo(x - w, y);
  for (let i = riverPts.length - 1; i >= 0; i--) {
    const [x, y, w] = riverPts[i];
    ctx.lineTo(x + w, y);
  }
  ctx.closePath();
  const water = ctx.createLinearGradient(0, horizon, 0, H);
  water.addColorStop(0, '#9fc4b4');
  water.addColorStop(0.4, '#4d8a86');
  water.addColorStop(1, '#26555c');
  ctx.fillStyle = water; ctx.fill();
  // dawn glints travelling down the river
  ctx.strokeStyle = 'rgba(255,220,150,0.55)';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const p = ((hash(i * 19) + t * 0.03) % 1);
    const y = horizon + Math.pow(p, 1.7) * (H - horizon);
    const x = vpX - 210 + Math.sin(p * 5.2 + 0.6) * (26 + p * 210) - p * 130;
    const len = 8 + p * 66;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  ctx.restore();
}

// A target ring hanging over the delta; radius is its approach scale.
export function drawRing(ctx, cx, cy, r, t, opts = {}) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.35);
  glow.addColorStop(0, 'rgba(255,184,77,0)');
  glow.addColorStop(0.78, 'rgba(255,184,77,0.28)');
  glow.addColorStop(1, 'rgba(255,184,77,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2); ctx.fill();

  // segmented brass-and-amber hoop with depth: dark far side, lit near side
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * Math.PI * 2 + t * 0.25;
    const a1 = a0 + (Math.PI * 2 / 24) * 0.82;
    const lit = 0.5 + 0.5 * Math.cos(a0 - 2.2);
    ctx.strokeStyle = i % 2 ? `rgba(255,${Math.round(150 + lit * 60)},70,0.95)` : 'rgba(84,58,28,0.95)';
    ctx.lineWidth = Math.max(4, r * 0.075);
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,240,205,0.9)';
  ctx.lineWidth = Math.max(2, r * 0.022);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.93, 0, Math.PI * 2); ctx.stroke();

  // four lamp beads + hanging pennant flags that stream in the wind
  for (let i = 0; i < 4; i++) {
    const a = t * 0.25 + i * Math.PI / 2 + Math.PI / 4;
    const lx = cx + Math.cos(a) * r, ly = cy + Math.sin(a) * r;
    ctx.beginPath(); ctx.arc(lx, ly, Math.max(4, r * 0.045), 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9b0'; ctx.fill();
    ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2; ctx.stroke();
  }
  if (opts.flags !== false) {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + i * 0.13);
      const fx = cx + Math.cos(a) * r, fy = cy + Math.sin(a) * r;
      const wave = Math.sin(t * 6 + i * 1.7) * r * 0.05;
      ctx.fillStyle = i % 2 ? '#c94f30' : '#f4ead2';
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx - r * 0.16, fy + r * 0.05 + wave);
      ctx.lineTo(fx, fy + r * 0.11);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

// The floatplane as a shaded volume: gradient fuselage, wing with
// highlight and shadow faces, spinning prop disc, twin floats, struts.
export function drawFloatplane(ctx, cx, cy, scale, bank, t, opts = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bank);
  ctx.scale(scale, scale);
  const bob = Math.sin(t * 2.1) * 3;
  ctx.translate(0, bob);

  // far wing (behind fuselage, darker = farther)
  wingShape(ctx, -1, '#7a4a26', '#5d3719', t);
  // tail fin with dawn stripe
  ctx.beginPath();
  ctx.moveTo(-118, -6); ctx.lineTo(-152, -58); ctx.lineTo(-128, -62); ctx.lineTo(-96, -14);
  ctx.closePath();
  const fin = ctx.createLinearGradient(-152, -62, -96, -6);
  fin.addColorStop(0, '#e08a3c'); fin.addColorStop(1, '#9c5524');
  ctx.fillStyle = fin; ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(-140, -44); ctx.lineTo(-122, -46); ctx.lineTo(-108, -22); ctx.lineTo(-126, -20);
  ctx.closePath(); ctx.fill();
  // horizontal stabiliser
  ctx.beginPath();
  ctx.moveTo(-104, 2); ctx.lineTo(-158, 22); ctx.lineTo(-150, 30); ctx.lineTo(-92, 14);
  ctx.closePath(); ctx.fillStyle = '#8a5a2c'; ctx.fill();

  // fuselage volume: lit top, amber flank, shadowed belly
  const body = ctx.createLinearGradient(0, -34, 0, 34);
  body.addColorStop(0, '#ffe0ae');
  body.addColorStop(0.32, '#e89b4a');
  body.addColorStop(0.68, '#b96a2c');
  body.addColorStop(1, '#6e3d1a');
  ctx.beginPath();
  ctx.moveTo(-128, 4);
  ctx.quadraticCurveTo(-70, -30, 8, -32);
  ctx.quadraticCurveTo(84, -30, 122, -12);
  ctx.quadraticCurveTo(140, -2, 132, 10);
  ctx.quadraticCurveTo(96, 30, 18, 32);
  ctx.quadraticCurveTo(-72, 32, -128, 4);
  ctx.closePath();
  ctx.fillStyle = body; ctx.fill();
  // cream cheatline + rivet row
  ctx.strokeStyle = 'rgba(244,234,210,0.85)'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-116, 10); ctx.quadraticCurveTo(0, 22, 124, 4); ctx.stroke();
  ctx.fillStyle = 'rgba(60,36,16,0.7)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath(); ctx.arc(-96 + i * 18, 16 - Math.sin(i) * 2, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  // cabin windows catching dawn
  for (let i = 0; i < 3; i++) {
    const wx = 18 + i * 30;
    const win = ctx.createLinearGradient(wx, -28, wx, -6);
    win.addColorStop(0, '#cfe8e2'); win.addColorStop(0.5, '#5d8a8c'); win.addColorStop(1, '#2c4a4e');
    ctx.beginPath();
    ctx.moveTo(wx, -26); ctx.lineTo(wx + 20, -24); ctx.lineTo(wx + 18, -8); ctx.lineTo(wx + 2, -8);
    ctx.closePath(); ctx.fillStyle = win; ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,10,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // pilot silhouette in the front seat
  ctx.fillStyle = 'rgba(24,20,16,0.85)';
  ctx.beginPath(); ctx.arc(86, -16, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(84, -2, 10, 8, 0, Math.PI, 0); ctx.fill();

  // engine cowling + exhaust stain
  const cowl = ctx.createLinearGradient(104, -26, 142, 18);
  cowl.addColorStop(0, '#8a5a2c'); cowl.addColorStop(1, '#4c3013');
  ctx.beginPath();
  ctx.moveTo(104, -24); ctx.quadraticCurveTo(140, -18, 140, 2);
  ctx.quadraticCurveTo(138, 20, 108, 24); ctx.lineTo(104, -24);
  ctx.closePath(); ctx.fillStyle = cowl; ctx.fill();
  ctx.fillStyle = 'rgba(30,22,16,0.5)';
  ctx.beginPath(); ctx.ellipse(112, 18, 20, 5, 0.25, 0, Math.PI * 2); ctx.fill();

  // near wing over the cabin, highlight face + shadow underside
  wingShape(ctx, 1, '#f0a856', '#a86428', t);

  // struts down to twin floats; the borrowed left strut is brass-bright
  ctx.lineCap = 'round';
  for (const [x0, x1, col, wdt] of [
    [52, 66, opts.borrowed ? '#ffd27a' : '#5d3719', opts.borrowed ? 7 : 5],
    [-6, 6, '#5d3719', 5], [86, 96, '#4c3013', 4],
  ]) {
    ctx.strokeStyle = col; ctx.lineWidth = wdt;
    ctx.beginPath(); ctx.moveTo(x0, 26); ctx.lineTo(x1, 74); ctx.stroke();
  }
  if (opts.borrowed) {
    ctx.strokeStyle = 'rgba(255,210,122,0.85)'; ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(59, 52, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const [fy, tone] of [[86, '#7a4a26'], [98, '#a86428']]) {
    const floatGrad = ctx.createLinearGradient(0, fy - 10, 0, fy + 12);
    floatGrad.addColorStop(0, '#f7cf8a'); floatGrad.addColorStop(0.5, tone); floatGrad.addColorStop(1, '#4c3013');
    ctx.beginPath();
    ctx.moveTo(-72, fy);
    ctx.quadraticCurveTo(20, fy - 13, 104, fy - 6);
    ctx.quadraticCurveTo(128, fy - 2, 118, fy + 6);
    ctx.quadraticCurveTo(30, fy + 13, -58, fy + 8);
    ctx.quadraticCurveTo(-78, fy + 4, -72, fy);
    ctx.closePath(); ctx.fillStyle = floatGrad; ctx.fill();
  }
  // spray / slipstream wisps off the floats
  ctx.strokeStyle = 'rgba(244,240,220,0.4)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const sy = 70 + i * 12 + Math.sin(t * 9 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(-84 - i * 14, sy);
    ctx.quadraticCurveTo(-140 - i * 20, sy - 6, -196 - i * 26, sy + 2);
    ctx.stroke();
  }

  // prop disc: translucent blur + two blade ghosts, spinning with time
  ctx.save();
  ctx.translate(146, -2);
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 62, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(230,238,232,0.20)'; ctx.fill();
  ctx.strokeStyle = 'rgba(244,240,220,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 2; i++) {
    const a = t * 34 + i * Math.PI;
    ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, -34, 6, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(52,36,20,0.55)'; ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = PAL.brass; ctx.fill();
  ctx.restore();
  ctx.restore();
}

function wingShape(ctx, side, top, under, t) {
  // side -1 = far wing rising behind, +1 = near wing sweeping toward viewer
  const flex = Math.sin(t * 2.4) * 2;
  ctx.save();
  if (side < 0) {
    // far wing: long, tapered, rising behind the cabin
    ctx.beginPath();
    ctx.moveTo(-4, -26); ctx.lineTo(-156, -84 + flex); ctx.lineTo(-132, -94 + flex); ctx.lineTo(28, -30);
    ctx.closePath(); ctx.fillStyle = under; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, -26); ctx.lineTo(-156, -84 + flex); ctx.lineTo(-144, -78 + flex); ctx.lineTo(12, -24);
    ctx.closePath(); ctx.fillStyle = top; ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,170,0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-4, -26); ctx.lineTo(-156, -84 + flex); ctx.stroke();
  } else {
    // near wing: swept toward the viewer, narrow chord, lit leading edge
    ctx.beginPath();
    ctx.moveTo(8, -24); ctx.lineTo(-104, 34 + flex); ctx.lineTo(-74, 52 + flex); ctx.lineTo(46, -12);
    ctx.closePath();
    const g = ctx.createLinearGradient(8, -24, -80, 52);
    g.addColorStop(0, top); g.addColorStop(1, under);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,170,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(8, -24); ctx.lineTo(-104, 34 + flex); ctx.stroke();
    // rib lines across the near wing
    ctx.strokeStyle = 'rgba(90,52,20,0.45)'; ctx.lineWidth = 2;
    for (let i = 1; i <= 4; i++) {
      const p = i / 5;
      ctx.beginPath();
      ctx.moveTo(8 + (46 - 8) * p, -24 + 12 * p);
      ctx.lineTo(-104 + 30 * p, 34 + 18 * p + flex);
      ctx.stroke();
    }
    // navigation lamp at the near wingtip
    ctx.beginPath(); ctx.arc(-98, 38 + flex, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ff5a4a'; ctx.fill();
    ctx.beginPath(); ctx.arc(-98, 38 + flex, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,90,74,0.25)'; ctx.fill();
  }
  ctx.restore();
}

// Soft cast shadow of the plane on the paddy/water below it.
export function drawPlaneShadow(ctx, cx, cy, scale, bank) {
  ctx.save();
  ctx.translate(cx + 60, cy);
  ctx.rotate(bank * 0.5);
  ctx.scale(scale, scale * 0.32);
  ctx.fillStyle = 'rgba(18,34,22,0.42)';
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 46, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-30, -8, 60, 90, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawRainSlant(ctx, t, count = 170, alpha = 0.3) {
  ctx.save();
  ctx.strokeStyle = `rgba(214,236,238,${alpha})`;
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const x = (hash(i * 41) * (W + 300) - (t * 260) % (W + 300) + W + 300) % (W + 300) - 150;
    const y = (hash(i * 43) * H + t * 780) % H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 11, y + 34);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawMistBands(ctx, t) {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const y = 430 + i * 62;
    const x = ((t * (10 + i * 7) + i * 420) % 1700) - 420;
    const g = ctx.createRadialGradient(x + 300, y, 10, x + 300, y, 340);
    g.addColorStop(0, 'rgba(244,238,220,0.30)');
    g.addColorStop(1, 'rgba(244,238,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x + 300, y, 340, 30 + i * 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Full climax backdrop shared by cover and flight: sky, wall, ridge, delta.
export function drawDeltaWorld(ctx, t, scroll = 0) {
  drawSky(ctx, t);
  drawRainWall(ctx, t);
  drawRidge(ctx, t, scroll);
  drawDelta(ctx, t, scroll);
  drawMistBands(ctx, t);
}
