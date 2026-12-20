// SALTWIND POST — canvas painting: dusk salt archipelago, chase-view plane, rings, runway.
// Also the shared UI primitives (panels, text, bars) every screen is built from.

export const INK = '#f4ead8';
export const DIM = '#b8c4d4';
export const GOLD = '#f2b04e';
export const TEAL = '#7fd4c1';
export const ROSE = '#e88ca0';
export const PANEL = 'rgba(13,20,36,0.88)';
export const PANEL_LINE = 'rgba(127,212,193,0.45)';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PANEL;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 1.2; ctx.stroke();
  if (title) {
    ctx.fillStyle = TEAL;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(title, x + 12, y + 8);
  }
}

export function txt(ctx, s, x, y, size, colour = INK, weight = 600, align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'top';
  ctx.fillText(s, x, y);
}

export function bar(ctx, x, y, w, h, frac, colour) {
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = colour;
  const fw = Math.max(h, w * Math.max(0, Math.min(1, frac)));
  rr(ctx, x, y, fw, h, h / 2); ctx.fill();
}

export function healthColour(v) { return v >= 75 ? TEAL : v >= 50 ? GOLD : ROSE; }

// The living window: dusk sky, front wall, sea, salt pans, islands, rings, runway, plane.
export function drawScene(ctx, x, y, w, h, flight, t, opts = {}) {
  ctx.save();
  rr(ctx, x, y, w, h, opts.radius ?? 0); ctx.clip();
  const horizon = y + h * 0.47;

  const sky = ctx.createLinearGradient(0, y, 0, horizon);
  sky.addColorStop(0, '#1b2450'); sky.addColorStop(0.45, '#5b3a6e');
  sky.addColorStop(0.78, '#c65d3d'); sky.addColorStop(1, '#f2a65a');
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, horizon - y);

  // Low sun with a halo, left of centre so the front owns the right.
  const sunX = x + w * 0.36, sunY = horizon - h * 0.05;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, h * 0.42);
  halo.addColorStop(0, 'rgba(255,214,140,0.95)'); halo.addColorStop(0.25, 'rgba(255,160,90,0.45)');
  halo.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(x, y, w, horizon - y);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(sunX, sunY, h * 0.052, 0, Math.PI * 2); ctx.fill();

  // Dusk cloud bands.
  ctx.fillStyle = 'rgba(43,32,72,0.55)';
  for (let i = 0; i < 7; i++) {
    const cy = y + h * (0.06 + i * 0.055);
    const cw = w * (0.22 + (i % 3) * 0.11);
    const cx = x + ((i * 0.23 + t * 0.004) % 1.15) * w - cw * 0.4;
    ellipse(ctx, cx, cy, cw, h * 0.018);
    ellipse(ctx, cx + cw * 0.3, cy + h * 0.012, cw * 0.6, h * 0.014);
  }

  // The weather front: a dark wall rolling in from the right, rain beneath it.
  const frontW = w * (0.16 + flight.turbulence * 0.16);
  const fx = x + w - frontW;
  const wall = ctx.createLinearGradient(fx, y, x + w, y);
  wall.addColorStop(0, 'rgba(24,28,52,0)'); wall.addColorStop(0.35, 'rgba(24,28,52,0.72)');
  wall.addColorStop(1, 'rgba(14,17,34,0.96)');
  ctx.fillStyle = wall; ctx.fillRect(fx, y, frontW, h);
  ctx.fillStyle = 'rgba(30,36,64,0.9)';
  for (let i = 0; i < 6; i++) ellipse(ctx, fx + frontW * (0.25 + i * 0.13), y + h * (0.05 + (i % 3) * 0.05), frontW * 0.34, h * 0.07);
  ctx.strokeStyle = 'rgba(170,200,235,0.4)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 46; i++) {
    const rx = fx + frontW * 0.3 + ((i * 37) % Math.max(10, frontW * 0.7));
    const ry = horizon - h * 0.08 + ((i * 53 + t * 160) % (h * 0.42));
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15);
  }
  ctx.stroke();
  if (Math.sin(t * 0.7) > 0.965) { // occasional lightning inside the wall
    ctx.strokeStyle = 'rgba(255,240,190,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    let lx = fx + frontW * 0.62, ly = y + h * 0.1;
    ctx.moveTo(lx, ly);
    for (let i = 0; i < 5; i++) { lx += (i % 2 ? -9 : 12); ly += h * 0.055; ctx.lineTo(lx, ly); }
    ctx.stroke();
  }

  // Sea.
  const sea = ctx.createLinearGradient(0, horizon, 0, y + h);
  sea.addColorStop(0, '#e8905f'); sea.addColorStop(0.18, '#7a5a72');
  sea.addColorStop(0.45, '#274b63'); sea.addColorStop(1, '#12293d');
  ctx.fillStyle = sea; ctx.fillRect(x, horizon, w, y + h - horizon);
  // Sun glitter path.
  ctx.fillStyle = 'rgba(255,190,110,0.35)';
  for (let i = 0; i < 26; i++) {
    const gy = horizon + 4 + i * (h * 0.02);
    const gw = 14 + i * 3.2;
    const gx = sunX + Math.sin(i * 2.7 + t * 1.6) * (6 + i * 0.7);
    ctx.fillRect(gx - gw / 2, gy, gw, 2.2);
  }

  drawIslandsAndPans(ctx, x, y, w, h, horizon, flight, t);
  drawRunway(ctx, x, y, w, h, horizon, flight);
  drawRings(ctx, x, y, w, h, horizon, flight, t);

  if (!opts.noPlane) {
    const px = x + w * (0.5 + flight.lateral * 0.16);
    const py = y + h * (0.62 - (flight.alt - 1400) / 9000) + Math.sin(t * 2.1) * 3;
    drawPlane(ctx, px, py, h / 430, flight.roll, flight.plane.colour, t);
  }
  ctx.restore();
}

function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

// Islands with white salt pans sliding past below — the recognisable terrain.
function drawIslandsAndPans(ctx, x, y, w, h, horizon, flight, t) {
  const scroll = (flight.progress * 40 + t * 0.12) % 1;
  for (let row = 0; row < 5; row++) {
    const depth = (row + scroll) / 5;                 // 0 far, 1 near
    const gy = horizon + Math.pow(depth, 1.7) * (h * 0.52);
    const scale = 0.25 + depth * 1.5;
    for (let k = 0; k < 3; k++) {
      const seed = row * 3 + k + Math.floor(flight.progress * 40 + t * 0.12);
      const side = (seed % 2 === 0) ? -1 : 1;
      const ix = x + w * 0.5 + side * w * (0.20 + ((seed * 37) % 20) / 100) * (0.5 + depth);
      const iw = w * 0.20 * scale, ih = h * 0.05 * scale;
      if (gy > y + h + ih) continue;
      // Island body.
      ctx.fillStyle = row % 2 ? '#3d3358' : '#463a5e';
      ctx.beginPath();
      ctx.moveTo(ix - iw / 2, gy);
      ctx.quadraticCurveTo(ix - iw * 0.2, gy - ih, ix + iw * 0.12, gy - ih * 0.8);
      ctx.quadraticCurveTo(ix + iw * 0.42, gy - ih * 0.5, ix + iw / 2, gy);
      ctx.closePath(); ctx.fill();
      // Salt pans: pale gridded pools on the island's flat.
      ctx.fillStyle = 'rgba(250,238,224,0.92)';
      const panW = iw * 0.62, panH = ih * 0.42;
      ctx.beginPath();
      ctx.moveTo(ix - panW / 2, gy - ih * 0.18);
      ctx.lineTo(ix - panW * 0.32, gy - ih * 0.18 - panH);
      ctx.lineTo(ix + panW * 0.38, gy - ih * 0.18 - panH);
      ctx.lineTo(ix + panW / 2, gy - ih * 0.18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(190,150,140,0.8)'; ctx.lineWidth = Math.max(1, scale);
      for (let g = 1; g < 5; g++) {
        const gx = ix - panW / 2 + (panW * g) / 5;
        ctx.beginPath(); ctx.moveTo(gx, gy - ih * 0.18); ctx.lineTo(gx - panW * 0.03, gy - ih * 0.18 - panH); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(ix - panW * 0.44, gy - ih * 0.18 - panH / 2);
      ctx.lineTo(ix + panW * 0.44, gy - ih * 0.18 - panH / 2); ctx.stroke();
      // Lighthouse on some islands, beam sweeping.
      if (seed % 3 === 0 && scale > 0.55) {
        const lx = ix + iw * 0.34, ly = gy - ih * 0.55;
        ctx.fillStyle = '#f4ead8'; ctx.fillRect(lx - 2.4 * scale, ly - 17 * scale, 4.8 * scale, 17 * scale);
        ctx.fillStyle = '#c65d3d'; ctx.fillRect(lx - 2.4 * scale, ly - 12 * scale, 4.8 * scale, 4 * scale);
        const beamA = Math.sin(t * 0.8 + seed) * 0.5 - 0.25;
        ctx.fillStyle = 'rgba(255,230,160,0.28)';
        ctx.beginPath(); ctx.moveTo(lx, ly - 17 * scale);
        ctx.lineTo(lx + Math.cos(beamA) * 90 * scale, ly - 17 * scale + Math.sin(beamA) * 90 * scale - 7 * scale);
        ctx.lineTo(lx + Math.cos(beamA) * 90 * scale, ly - 17 * scale + Math.sin(beamA) * 90 * scale + 7 * scale);
        ctx.closePath(); ctx.fill();
      }
    }
  }
}

// Destination strip ahead, growing as the route completes.
function drawRunway(ctx, x, y, w, h, horizon, flight) {
  const near = Math.max(0, (flight.progress - 0.55) / 0.45);
  if (near <= 0.02) return;
  const cx = x + w * 0.5 - flight.lateral * w * 0.1;
  const topY = horizon + h * 0.02, botY = y + h;
  const topW = w * 0.012 * (0.4 + near), botW = w * (0.04 + near * 0.22);
  ctx.fillStyle = '#2c2f3d';
  ctx.beginPath();
  ctx.moveTo(cx - topW, topY); ctx.lineTo(cx + topW, topY);
  ctx.lineTo(cx + botW, botY); ctx.lineTo(cx - botW, botY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,216,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - topW, topY); ctx.lineTo(cx - botW, botY);
  ctx.moveTo(cx + topW, topY); ctx.lineTo(cx + botW, botY); ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  for (let i = 0; i < 7; i++) {
    const f = i / 7, ry = topY + (botY - topY) * f * f;
    const rw = topW + (botW - topW) * f;
    ctx.fillRect(cx - rw - 3, ry, 4, 4); ctx.fillRect(cx + rw - 1, ry, 4, 4);
    if (i % 2 === 0) ctx.fillRect(cx - 2, ry, 4, 10 + f * 22);
  }
}

// Target rings ahead, projected from route fraction, lateral offset and altitude.
function drawRings(ctx, x, y, w, h, horizon, flight, t) {
  const ahead = flight.rings.filter((r) => r.taken === null && r.at > flight.progress - 0.01);
  ahead.slice(0, 3).reverse().forEach((ring, idx) => {
    const dist = Math.max(0.012, ring.at - flight.progress);
    const scale = Math.min(1.6, 0.055 / dist);
    const cx = x + w * (0.5 + (ring.lateral - flight.lateral) * 0.34);
    const cy = horizon - (ring.alt - flight.alt) / 26 * scale - h * 0.02;
    const radius = h * 0.16 * scale;
    if (radius < 6) return;
    const isNext = idx === Math.min(2, ahead.length - 1);
    ctx.strokeStyle = isNext ? GOLD : 'rgba(127,212,193,0.75)';
    ctx.lineWidth = Math.max(2, 7 * scale);
    ctx.setLineDash(isNext ? [] : [10, 8]);
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = isNext ? GOLD : TEAL;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * (isNext ? 0.9 : 0.3);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, Math.max(2, 4.4 * scale), 0, Math.PI * 2);
      ctx.fill();
    }
    if (isNext && radius > 34) {
      txt(ctx, `RING ${flight.rings.indexOf(ring) + 1}/6`, cx, cy - radius - 24, 14, GOLD, 800, 'center');
    }
  });
}

// The mail plane, chase view, shaded: fuselage, wing, tail, canopy, prop blur, stripe.
export function drawPlane(ctx, cx, cy, s, roll, colour, t) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(roll * 0.55); ctx.scale(s, s);

  // Soft shadow far below is skipped in chase view; instead a dusk rim glow.
  ctx.fillStyle = 'rgba(255,170,100,0.20)';
  ctx.beginPath(); ctx.ellipse(0, 6, 150, 52, 0, 0, Math.PI * 2); ctx.fill();

  // Tailplane + fin (behind fuselage).
  ctx.fillStyle = '#33415e';
  poly(ctx, [[-16, -34], [16, -34], [58, -6], [52, 4], [14, -8], [-14, -8], [-52, 4], [-58, -6]]);
  const fin = ctx.createLinearGradient(0, -86, 0, -30);
  fin.addColorStop(0, colour); fin.addColorStop(1, '#33415e');
  ctx.fillStyle = fin;
  poly(ctx, [[-7, -30], [7, -30], [10, -84], [2, -92], [-9, -80]]);
  ctx.fillStyle = '#f4ead8';
  ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SP', 0, -66);

  // Main wing, shaded top surface with mail stripe and nav lights.
  const wingL = ctx.createLinearGradient(-168, 0, 0, 26);
  wingL.addColorStop(0, '#24304c'); wingL.addColorStop(1, '#54688f');
  ctx.fillStyle = wingL;
  poly(ctx, [[-168, 16], [-30, -6], [-24, 16], [-150, 34]]);
  const wingR = ctx.createLinearGradient(168, 0, 0, 26);
  wingR.addColorStop(0, '#1d2740'); wingR.addColorStop(1, '#43587e');
  ctx.fillStyle = wingR;
  poly(ctx, [[168, 16], [30, -6], [24, 16], [150, 34]]);
  ctx.fillStyle = colour;
  poly(ctx, [[-168, 16], [-146, 12], [-132, 29], [-150, 34]]);
  poly(ctx, [[168, 16], [146, 12], [132, 29], [150, 34]]);
  ctx.fillStyle = '#ff5a4e'; ctx.beginPath(); ctx.arc(-166, 18, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57e389'; ctx.beginPath(); ctx.arc(166, 18, 4.5, 0, Math.PI * 2); ctx.fill();
  if (Math.sin(t * 6) > 0.6) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -90, 3.6, 0, Math.PI * 2); ctx.fill(); }

  // Fuselage: tapered body with a lit top and shaded belly.
  const body = ctx.createLinearGradient(0, -42, 0, 46);
  body.addColorStop(0, '#f7ecd9'); body.addColorStop(0.42, '#d9c6a8');
  body.addColorStop(0.75, '#8a7a68'); body.addColorStop(1, '#55483f');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.bezierCurveTo(30, -40, 38, -8, 34, 22);
  ctx.bezierCurveTo(30, 44, 16, 54, 0, 54);
  ctx.bezierCurveTo(-16, 54, -30, 44, -34, 22);
  ctx.bezierCurveTo(-38, -8, -30, -40, 0, -44);
  ctx.closePath(); ctx.fill();
  // Mail cheatline + envelope roundel.
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-35, 8); ctx.quadraticCurveTo(0, 20, 35, 8);
  ctx.lineTo(33, 22); ctx.quadraticCurveTo(0, 34, -33, 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d2740';
  rr(ctx, -13, 24, 26, 17, 3); ctx.fill();
  ctx.strokeStyle = '#f4ead8'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-13, 26); ctx.lineTo(0, 35); ctx.lineTo(13, 26); ctx.stroke();

  // Glass canopy with dusk reflection.
  const glass = ctx.createLinearGradient(-20, -46, 22, -6);
  glass.addColorStop(0, '#ffe2ae'); glass.addColorStop(0.4, '#7fb6c9'); glass.addColorStop(1, '#22364f');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.bezierCurveTo(19, -44, 24, -26, 21, -10);
  ctx.quadraticCurveTo(0, -2, -21, -10);
  ctx.bezierCurveTo(-24, -26, -19, -44, 0, -46);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,28,46,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(-8, -34, 6, 11, 0.4, 0, Math.PI * 2); ctx.fill();

  // Propeller blur at the nose (seen edge-on from behind, a shimmering arc).
  ctx.strokeStyle = 'rgba(240,230,210,0.35)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 40, 30, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,230,210,0.18)';
  ctx.beginPath(); ctx.arc(0, 40, 38, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();

  // Fixed gear legs + spats.
  ctx.strokeStyle = '#2b3247'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-20, 40); ctx.lineTo(-30, 66); ctx.moveTo(20, 40); ctx.lineTo(30, 66); ctx.stroke();
  ctx.fillStyle = '#1d2740';
  ellipse(ctx, -31, 70, 9, 13); ellipse(ctx, 31, 70, 9, 13);

  ctx.restore();
}

function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
