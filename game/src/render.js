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
// Composition rule: the front owns the right-centre of the frame (never hidden behind
// side panels), the sun owns the left, and the plane flies between them, well above a
// runway that shrinks to the horizon — altitude must read at a glance.
export function drawScene(ctx, x, y, w, h, flight, t, opts = {}) {
  ctx.save();
  rr(ctx, x, y, w, h, opts.radius ?? 0); ctx.clip();
  const horizon = y + h * 0.44;
  // Front edge sits right of centre so the wall, its rain shaft and the lightning
  // stay visible in the open frame; turbulence pushes it further into the picture.
  const frontEdge = x + w * (0.60 - flight.turbulence * 0.05);

  const sky = ctx.createLinearGradient(0, y, 0, horizon);
  sky.addColorStop(0, '#1b2450'); sky.addColorStop(0.45, '#5b3a6e');
  sky.addColorStop(0.78, '#c65d3d'); sky.addColorStop(1, '#f2a65a');
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, horizon - y);

  // Low sun with a halo, left of centre so the front owns the right.
  const sunX = x + w * 0.298, sunY = horizon - h * 0.115;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, h * 0.42);
  halo.addColorStop(0, 'rgba(255,214,140,0.95)'); halo.addColorStop(0.25, 'rgba(255,160,90,0.45)');
  halo.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(x, y, w, horizon - y);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(sunX, sunY, h * 0.052, 0, Math.PI * 2); ctx.fill();

  // Dusk cloud bands on the clear side only.
  ctx.fillStyle = 'rgba(43,32,72,0.5)';
  for (let i = 0; i < 7; i++) {
    const cy = y + h * (0.06 + i * 0.055);
    const cw = w * (0.20 + (i % 3) * 0.09);
    const cx = x + ((i * 0.17 + t * 0.004) % 0.62) * w - cw * 0.3;
    ellipse(ctx, cx, cy, cw, h * 0.018);
    ellipse(ctx, cx + cw * 0.3, cy + h * 0.012, cw * 0.6, h * 0.014);
  }

  drawFrontWall(ctx, x, y, w, h, horizon, frontEdge, t);

  // Sea.
  const sea = ctx.createLinearGradient(0, horizon, 0, y + h);
  sea.addColorStop(0, '#e8905f'); sea.addColorStop(0.18, '#7a5a72');
  sea.addColorStop(0.45, '#274b63'); sea.addColorStop(1, '#12293d');
  ctx.fillStyle = sea; ctx.fillRect(x, horizon, w, y + h - horizon);
  // Dark water under the front, so the storm half reads cold against the sunset.
  const coldSea = ctx.createLinearGradient(frontEdge, 0, x + w, 0);
  coldSea.addColorStop(0, 'rgba(16,24,44,0)'); coldSea.addColorStop(0.4, 'rgba(16,24,44,0.55)');
  coldSea.addColorStop(1, 'rgba(10,15,30,0.85)');
  ctx.fillStyle = coldSea; ctx.fillRect(frontEdge, horizon, x + w - frontEdge, y + h - horizon);
  // Sun glitter path.
  ctx.fillStyle = 'rgba(255,190,110,0.4)';
  for (let i = 0; i < 26; i++) {
    const gy = horizon + 4 + i * (h * 0.02);
    const gw = 14 + i * 3.2;
    const gx = sunX + Math.sin(i * 2.7 + t * 1.6) * (6 + i * 0.7);
    ctx.fillRect(gx - gw / 2, gy, gw, 2.2);
  }

  drawIslandsAndPans(ctx, x, y, w, h, horizon, flight, t);
  drawSaltFlats(ctx, x, y, w, h, horizon, flight, t);
  drawRunway(ctx, x, y, w, h, horizon, flight);
  drawRainShaft(ctx, x, y, w, h, horizon, frontEdge, t);
  drawRings(ctx, x, y, w, h, horizon, flight, t);

  if (!opts.noPlane) {
    const px = x + w * (0.5 + flight.lateral * 0.16);
    const py = y + h * (0.48 - (flight.alt - 1400) / 12000) + Math.sin(t * 2.1) * 3;
    const planeScale = (h / 430) * (opts.planeScale ?? 1.18);
    // Ground shadow, offset away from the sun and far below the gear: the gap
    // between plane and shadow is what sells 1,860 ft.
    ctx.fillStyle = 'rgba(8,12,24,0.38)';
    ctx.beginPath();
    ctx.ellipse(px + w * 0.055, y + h * 0.905, w * 0.105, h * 0.032, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(8,12,24,0.30)';
    ctx.beginPath();
    ctx.ellipse(px + w * 0.055, y + h * 0.905, w * 0.045, h * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPlane(ctx, px, py, planeScale, flight.roll, flight.plane.colour, t);
  }
  ctx.restore();
}

// The weather front: towering dark wall with a sun-lit rim, shelf cloud and
// faint lightning — the threat the whole campaign is racing.
function drawFrontWall(ctx, x, y, w, h, horizon, frontEdge, t) {
  const wall = ctx.createLinearGradient(frontEdge - w * 0.07, y, x + w, y);
  wall.addColorStop(0, 'rgba(24,28,52,0)');
  wall.addColorStop(0.22, 'rgba(24,28,52,0.78)');
  wall.addColorStop(0.55, 'rgba(17,21,42,0.94)');
  wall.addColorStop(1, 'rgba(11,14,29,0.98)');
  ctx.fillStyle = wall;
  ctx.fillRect(frontEdge - w * 0.07, y, x + w - frontEdge + w * 0.07, horizon - y + h * 0.02);

  // Towering cumulus stack along the edge, each lobe rim-lit from the sun side.
  const lobes = [
    [0.015, 0.30, 0.075, 0.18], [0.055, 0.21, 0.085, 0.17], [0.10, 0.14, 0.095, 0.16],
    [0.16, 0.10, 0.11, 0.14], [0.24, 0.13, 0.12, 0.15],
    [0.17, 0.26, 0.12, 0.16], [0.28, 0.28, 0.14, 0.17],
  ];
  for (const [fx, fy, rx, ry] of lobes) {
    const cx = frontEdge + w * fx, cy = y + h * fy;
    const g = ctx.createLinearGradient(cx - w * rx, cy, cx + w * rx, cy);
    g.addColorStop(0, '#4a3d63'); g.addColorStop(0.35, '#2b3050'); g.addColorStop(1, '#161b33');
    ctx.fillStyle = g;
    ellipse(ctx, cx, cy, w * rx, h * ry);
    ctx.strokeStyle = 'rgba(255,166,96,0.34)'; ctx.lineWidth = Math.max(1.4, h * 0.005);
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * rx, h * ry, 0, Math.PI * 0.62, Math.PI * 1.38);
    ctx.stroke();
  }
  // Anvil spreading at the top.
  ctx.fillStyle = 'rgba(35,40,68,0.88)';
  ellipse(ctx, frontEdge + w * 0.20, y + h * 0.04, w * 0.18, h * 0.038);
  // Shelf cloud: the dark wedge rolling ahead of the rain.
  ctx.fillStyle = 'rgba(20,24,46,0.92)';
  ctx.beginPath();
  ctx.moveTo(frontEdge - w * 0.045, horizon - h * 0.10);
  ctx.quadraticCurveTo(frontEdge + w * 0.10, horizon - h * 0.24, x + w, horizon - h * 0.20);
  ctx.lineTo(x + w, horizon + h * 0.02);
  ctx.lineTo(frontEdge + w * 0.02, horizon + h * 0.02);
  ctx.quadraticCurveTo(frontEdge - w * 0.03, horizon - h * 0.03, frontEdge - w * 0.045, horizon - h * 0.10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,166,96,0.4)'; ctx.lineWidth = Math.max(1.4, h * 0.005);
  ctx.beginPath();
  ctx.moveTo(frontEdge - w * 0.045, horizon - h * 0.10);
  ctx.quadraticCurveTo(frontEdge + w * 0.10, horizon - h * 0.24, x + w, horizon - h * 0.20);
  ctx.stroke();

  // Faint lightning inside the wall, breathing with time; never a white-out.
  const flash = 0.35 + 0.45 * Math.max(0, Math.sin(t * 0.7));
  const boltX = frontEdge + w * 0.075;
  ctx.strokeStyle = `rgba(255,238,180,${0.20 * flash})`;
  ctx.lineWidth = Math.max(4, h * 0.016); ctx.lineCap = 'round';
  boltPath(ctx, boltX, y + h * 0.17, h);
  ctx.strokeStyle = `rgba(255,244,205,${0.85 * flash})`;
  ctx.lineWidth = Math.max(1.6, h * 0.005);
  boltPath(ctx, boltX, y + h * 0.17, h);
  ctx.strokeStyle = `rgba(255,244,205,${0.5 * flash})`;
  ctx.beginPath();
  ctx.moveTo(boltX + h * 0.02, y + h * 0.30);
  ctx.lineTo(boltX + h * 0.075, y + h * 0.36);
  ctx.lineTo(boltX + h * 0.055, y + h * 0.42);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function boltPath(ctx, bx, by, h) {
  ctx.beginPath();
  let lx = bx, ly = by;
  ctx.moveTo(lx, ly);
  const steps = [[-0.018, 0.07], [0.026, 0.06], [-0.03, 0.075], [0.02, 0.065], [-0.012, 0.06]];
  for (const [dx, dy] of steps) { lx += dx * h; ly += dy * h; ctx.lineTo(lx, ly); }
  ctx.stroke();
}

// Slanted rain shaft under the shelf cloud, streaking down to the flats.
function drawRainShaft(ctx, x, y, w, h, horizon, frontEdge, t) {
  const topY = horizon - h * 0.06, botY = y + h;
  const slant = w * 0.075;
  const shaft = ctx.createLinearGradient(0, topY, 0, botY);
  shaft.addColorStop(0, 'rgba(158,188,226,0.34)');
  shaft.addColorStop(0.55, 'rgba(140,172,214,0.20)');
  shaft.addColorStop(1, 'rgba(140,172,214,0.07)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(frontEdge + w * 0.015, topY);
  ctx.lineTo(frontEdge + w * 0.21, topY - h * 0.03);
  ctx.lineTo(frontEdge + w * 0.21 - slant, botY);
  ctx.lineTo(frontEdge + w * 0.015 - slant, botY);
  ctx.closePath(); ctx.fill();
  // Wind-blown streaks inside the shaft.
  ctx.strokeStyle = 'rgba(190,216,244,0.42)';
  ctx.lineWidth = Math.max(1.1, h * 0.0035);
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const f = ((i * 37) % 100) / 100;
    const rx = frontEdge + w * (0.02 + f * 0.18) - slant * ((i * 53) % 100) / 100;
    const ry = topY + ((i * 61 + t * 220) % Math.max(20, botY - topY));
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - h * 0.035, ry + h * 0.075);
  }
  ctx.stroke();
  // Mist where the rain hits the ground.
  ctx.fillStyle = 'rgba(190,212,238,0.16)';
  ellipse(ctx, frontEdge + w * 0.07, botY - h * 0.03, w * 0.11, h * 0.035);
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
      const iw = w * 0.24 * scale, ih = h * 0.06 * scale;
      if (gy > y + h * 0.80) continue; // foreground belongs to the salt flats
      // Island body.
      ctx.fillStyle = row % 2 ? '#3d3358' : '#463a5e';
      ctx.beginPath();
      ctx.moveTo(ix - iw / 2, gy);
      ctx.quadraticCurveTo(ix - iw * 0.2, gy - ih, ix + iw * 0.12, gy - ih * 0.8);
      ctx.quadraticCurveTo(ix + iw * 0.42, gy - ih * 0.5, ix + iw / 2, gy);
      ctx.closePath(); ctx.fill();
      // Salt pans: broad gridded pools — white, teal and rose cells — on the flat.
      const panW = iw * 0.80, panH = ih * 0.5;
      const panBase = gy - ih * 0.16;
      const cellCols = ['rgba(240,228,208,0.88)', 'rgba(140,200,192,0.85)', 'rgba(232,196,182,0.85)', 'rgba(200,226,218,0.87)'];
      for (let cxi = 0; cxi < 6; cxi++) {
        for (let cyi = 0; cyi < 2; cyi++) {
          const fx0 = cxi / 6, fx1 = (cxi + 1) / 6;
          const fy0 = cyi / 2, fy1 = (cyi + 1) / 2;
          const pxAt = (fx, fy) => ix - panW / 2 + panW * (fx + (0.5 - fx) * fy * 0.36);
          ctx.fillStyle = cellCols[(cxi + cyi * 2 + seed) % cellCols.length];
          ctx.beginPath();
          ctx.moveTo(pxAt(fx0, fy0), panBase - panH * fy0);
          ctx.lineTo(pxAt(fx1, fy0), panBase - panH * fy0);
          ctx.lineTo(pxAt(fx1, fy1), panBase - panH * fy1);
          ctx.lineTo(pxAt(fx0, fy1), panBase - panH * fy1);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(70,84,104,0.75)'; ctx.lineWidth = Math.max(1, scale * 0.9);
      ctx.beginPath();
      ctx.moveTo(ix - panW / 2, panBase);
      ctx.lineTo(ix - panW * 0.32, panBase - panH);
      ctx.lineTo(ix + panW * 0.32, panBase - panH);
      ctx.lineTo(ix + panW / 2, panBase);
      ctx.closePath(); ctx.stroke();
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

// Foreground salt flats: perspective pan grid either side of the strip, so the
// ground rushes beneath the plane instead of sitting as flat sea. A lighthouse
// and salt piles give the flats their scale.
function drawSaltFlats(ctx, x, y, w, h, horizon, flight, t) {
  const topY = y + h * 0.80, botY = y + h;
  const cx = x + w * 0.5 - flight.lateral * w * 0.1;
  const palette = ['#e2d2b8', '#84b8b0', '#d3ab9c', '#bcd6cc', '#d8c4a4', '#74a8a4'];
  const levels = [0, 0.22, 0.52, 1];
  const yAt = (f) => topY + (botY - topY) * f;
  // Vertical levee rays converge on the vanishing point under the horizon centre.
  const rayX = (side, i, f) => {
    const topSpread = w * (0.045 + i * 0.10);
    const botSpread = w * (0.085 + i * 0.21);
    return cx + side * (topSpread + (botSpread - topSpread) * f);
  };
  for (const side of [-1, 1]) {
    for (let j = 0; j < levels.length - 1; j++) {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = palette[(i * 2 + j * 3 + (side > 0 ? 2 : 0)) % palette.length];
        ctx.globalAlpha = side > 0 ? 0.78 : 0.92; // storm side sits in colder light
        ctx.beginPath();
        ctx.moveTo(rayX(side, i, levels[j]), yAt(levels[j]));
        ctx.lineTo(rayX(side, i + 1, levels[j]), yAt(levels[j]));
        ctx.lineTo(rayX(side, i + 1, levels[j + 1]), yAt(levels[j + 1]));
        ctx.lineTo(rayX(side, i, levels[j + 1]), yAt(levels[j + 1]));
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(52,66,88,0.65)';
        ctx.lineWidth = Math.max(1, h * 0.004);
        ctx.stroke();
      }
    }
  }
  // Dusk shade settling over the flats so they sit in the scene, not on it.
  const shade = ctx.createLinearGradient(0, topY, 0, botY);
  shade.addColorStop(0, 'rgba(38,36,72,0.10)');
  shade.addColorStop(1, 'rgba(18,24,48,0.42)');
  ctx.fillStyle = shade; ctx.fillRect(x, topY, w, botY - topY);
  // Water channel catching the sunset along the left flats.
  ctx.fillStyle = 'rgba(255,170,100,0.35)';
  ctx.beginPath();
  ctx.moveTo(rayX(-1, 1, 0), topY); ctx.lineTo(rayX(-1, 1.35, 0), topY);
  ctx.lineTo(rayX(-1, 1.35, 1), botY); ctx.lineTo(rayX(-1, 1, 1), botY);
  ctx.closePath(); ctx.fill();

  // Salt piles on the pans.
  ctx.fillStyle = '#fdf6e9';
  for (const [fx, fy, s] of [[0.30, 0.88, 1], [0.36, 0.95, 1.5], [0.70, 0.90, 1.2], [0.78, 0.97, 1.7]]) {
    const px = x + w * fx, py = y + h * fy, pw = w * 0.022 * s, ph = h * 0.035 * s;
    ctx.beginPath();
    ctx.moveTo(px - pw, py); ctx.lineTo(px, py - ph); ctx.lineTo(px + pw, py);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,140,165,0.45)';
    ctx.beginPath();
    ctx.moveTo(px, py - ph); ctx.lineTo(px + pw, py); ctx.lineTo(px, py);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e9';
  }

  // Lighthouse on the left flats, beam sweeping the pans.
  const lx = x + w * 0.285, baseY = y + h * 0.885, lh = h * 0.17, lw = Math.max(5, w * 0.0085);
  ctx.fillStyle = 'rgba(10,16,30,0.35)';
  ctx.beginPath(); ctx.ellipse(lx + lw, baseY + 2, lw * 2.4, h * 0.012, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#c65d3d' : '#f4ead8';
    const segY = baseY - (lh * (i + 1)) / 4;
    const segW = lw * (1.25 - i * 0.14);
    ctx.fillRect(lx - segW / 2, segY, segW, lh / 4 + 1);
  }
  ctx.fillStyle = '#22304a';
  ctx.fillRect(lx - lw * 0.55, baseY - lh - h * 0.018, lw * 1.1, h * 0.02);
  const lampY = baseY - lh - h * 0.008;
  const beamA = Math.sin(t * 0.8) * 0.42 - 0.12;
  ctx.fillStyle = 'rgba(255,232,165,0.22)';
  ctx.beginPath(); ctx.moveTo(lx, lampY);
  ctx.lineTo(lx + Math.cos(beamA) * w * 0.14, lampY + Math.sin(beamA) * w * 0.14 - h * 0.022);
  ctx.lineTo(lx + Math.cos(beamA) * w * 0.14, lampY + Math.sin(beamA) * w * 0.14 + h * 0.022);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(lx, lampY, Math.max(2.5, h * 0.009), 0, Math.PI * 2); ctx.fill();
}

// Destination strip ahead: narrow, far below, shrinking to its threshold at the
// horizon — the plane is on approach at altitude, not parked on the tarmac.
function drawRunway(ctx, x, y, w, h, horizon, flight) {
  const near = Math.max(0, (flight.progress - 0.55) / 0.45);
  if (near <= 0.02) return;
  const cx = x + w * 0.5 - flight.lateral * w * 0.1;
  const topY = horizon + h * 0.035, botY = y + h * 0.99;
  const topW = w * (0.005 + near * 0.005), botW = w * (0.022 + near * 0.038);
  const halfAt = (f) => topW + (botW - topW) * f;
  const yAt = (f) => topY + (botY - topY) * Math.pow(f, 1.55);
  // Salt shoulder under the strip.
  ctx.fillStyle = 'rgba(38,58,74,0.9)';
  ctx.beginPath();
  ctx.moveTo(cx - topW * 2.1, topY); ctx.lineTo(cx + topW * 2.1, topY);
  ctx.lineTo(cx + botW * 1.45, botY); ctx.lineTo(cx - botW * 1.45, botY);
  ctx.closePath(); ctx.fill();
  // Asphalt.
  const asphalt = ctx.createLinearGradient(0, topY, 0, botY);
  asphalt.addColorStop(0, '#3a4054'); asphalt.addColorStop(1, '#232838');
  ctx.fillStyle = asphalt;
  ctx.beginPath();
  ctx.moveTo(cx - topW, topY); ctx.lineTo(cx + topW, topY);
  ctx.lineTo(cx + botW, botY); ctx.lineTo(cx - botW, botY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,216,0.9)'; ctx.lineWidth = Math.max(1.2, h * 0.004);
  ctx.beginPath(); ctx.moveTo(cx - topW, topY); ctx.lineTo(cx - botW, botY);
  ctx.moveTo(cx + topW, topY); ctx.lineTo(cx + botW, botY); ctx.stroke();
  // Threshold piano keys at the far end.
  ctx.fillStyle = 'rgba(248,242,230,0.95)';
  for (let i = -2; i <= 2; i++) {
    const f0 = 0.015, f1 = 0.10;
    const off = (i / 2.6) * halfAt(0.05);
    ctx.beginPath();
    ctx.moveTo(cx + off * 0.55 - halfAt(f0) * 0.09, yAt(f0));
    ctx.lineTo(cx + off * 0.55 + halfAt(f0) * 0.09, yAt(f0));
    ctx.lineTo(cx + off + halfAt(f1) * 0.10, yAt(f1));
    ctx.lineTo(cx + off - halfAt(f1) * 0.10, yAt(f1));
    ctx.closePath(); ctx.fill();
  }
  // Centreline dashes, edge lights and PAPI, all in perspective.
  for (let i = 0; i < 7; i++) {
    const f = 0.14 + i * 0.105;
    const ry = yAt(f), rw = halfAt(f);
    const dashH = (yAt(Math.min(1, f + 0.05)) - ry) * 0.62;
    ctx.fillStyle = 'rgba(255,217,140,0.92)';
    ctx.fillRect(cx - Math.max(1, rw * 0.045), ry, Math.max(2, rw * 0.09), Math.max(2, dashH));
    ctx.fillStyle = '#ffd98c';
    const dot = Math.max(1.6, rw * 0.07);
    ctx.beginPath(); ctx.arc(cx - rw - dot * 1.6, ry, dot, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw + dot * 1.6, ry, dot, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 4; i++) { // PAPI beside the threshold: two white, two red
    ctx.fillStyle = i < 2 ? '#ffffff' : '#ff5a4e';
    ctx.beginPath();
    ctx.arc(cx - halfAt(0.06) * 1.7 - i * Math.max(4, w * 0.006), yAt(0.06), Math.max(1.8, h * 0.006), 0, Math.PI * 2);
    ctx.fill();
  }
  // Runway designator near the near end, foreshortened flat on the asphalt.
  ctx.save();
  ctx.translate(cx, y + h * 0.945);
  ctx.scale(1, 0.42);
  ctx.fillStyle = 'rgba(248,242,230,0.88)';
  ctx.font = `800 ${Math.max(11, h * 0.055)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('18', 0, 0);
  ctx.restore();
}

// Target rings ahead, projected from route fraction, lateral offset and altitude.
function drawRings(ctx, x, y, w, h, horizon, flight, t) {
  const ahead = flight.rings.filter((r) => r.taken === null && r.at > flight.progress - 0.01);
  ahead.slice(0, 3).reverse().forEach((ring, idx) => {
    const dist = Math.max(0.012, ring.at - flight.progress);
    const scale = Math.min(1.35, 0.06 / dist);
    // On the flight path between plane and threshold, lifted toward its altitude.
    const cx = x + w * (0.5 + (ring.lateral - flight.lateral) * 0.30);
    const cy = horizon - h * 0.115 - (ring.alt - flight.alt) / 30 * scale;
    const radius = h * 0.135 * scale;
    if (radius < 6) return;
    const isNext = idx === Math.min(2, ahead.length - 1);
    if (isNext) { // soft glow so the gold ring reads against the dark front
      ctx.strokeStyle = 'rgba(242,176,78,0.28)';
      ctx.lineWidth = Math.max(5, 15 * scale);
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
    }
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
    if (isNext && radius > 30) {
      const label = `RING ${flight.rings.indexOf(ring) + 1}/6`;
      ctx.fillStyle = 'rgba(13,20,36,0.82)';
      rr(ctx, cx - 46, cy - radius - 31, 92, 23, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(242,176,78,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      txt(ctx, label, cx, cy - radius - 26, 14, GOLD, 800, 'center');
    }
  });
}

// The mail plane, chase view, shaded: fuselage, wing, tail, canopy, prop blur, stripe.
export function drawPlane(ctx, cx, cy, s, roll, colour, t) {
  ctx.save();
  // Banked hard enough to read as a turn toward the ring, not level cruise.
  ctx.translate(cx, cy); ctx.rotate(roll * 0.85); ctx.scale(s, s);

  // Dusk rim glow on the sun side (left); the storm side stays cold and dark.
  const rim = ctx.createRadialGradient(-70, -10, 10, -70, -10, 190);
  rim.addColorStop(0, 'rgba(255,176,102,0.34)');
  rim.addColorStop(0.55, 'rgba(255,150,90,0.14)');
  rim.addColorStop(1, 'rgba(255,150,90,0)');
  ctx.fillStyle = rim;
  ctx.beginPath(); ctx.ellipse(-30, 4, 185, 66, 0, 0, Math.PI * 2); ctx.fill();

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

  // Main wing in 3/4 light: sunlit top on the left, storm-dark on the right,
  // with aileron hinge lines and a warm leading-edge rim.
  const wingL = ctx.createLinearGradient(-168, -8, -20, 34);
  wingL.addColorStop(0, '#5d6f96'); wingL.addColorStop(0.55, '#7d84a4'); wingL.addColorStop(1, '#4a5878');
  ctx.fillStyle = wingL;
  poly(ctx, [[-168, 16], [-30, -6], [-24, 16], [-150, 34]]);
  const wingR = ctx.createLinearGradient(24, -6, 168, 30);
  wingR.addColorStop(0, '#39496c'); wingR.addColorStop(0.6, '#27334f'); wingR.addColorStop(1, '#1a2338');
  ctx.fillStyle = wingR;
  poly(ctx, [[168, 16], [30, -6], [24, 16], [150, 34]]);
  ctx.strokeStyle = 'rgba(16,22,38,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-158, 24); ctx.lineTo(-34, 4);
  ctx.moveTo(158, 24); ctx.lineTo(34, 4);
  ctx.moveTo(-96, 2); ctx.lineTo(-88, 26);
  ctx.moveTo(96, 2); ctx.lineTo(88, 26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,183,110,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-168, 16); ctx.lineTo(-30, -6); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,183,110,0.30)';
  ctx.beginPath(); ctx.moveTo(30, -6); ctx.lineTo(168, 16); ctx.stroke();
  ctx.fillStyle = colour;
  poly(ctx, [[-168, 16], [-146, 12], [-132, 29], [-150, 34]]);
  poly(ctx, [[168, 16], [146, 12], [132, 29], [150, 34]]);
  ctx.fillStyle = '#ff5a4e'; ctx.beginPath(); ctx.arc(-166, 18, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57e389'; ctx.beginPath(); ctx.arc(166, 18, 4.5, 0, Math.PI * 2); ctx.fill();
  if (Math.sin(t * 6) > 0.6) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -90, 3.6, 0, Math.PI * 2); ctx.fill(); }

  // Fuselage: 3/4 shading — warm sunlit flank on the left rolling into a cold
  // storm-side shadow on the right, so the body reads round, not flat.
  const body = ctx.createLinearGradient(-38, 0, 38, 0);
  body.addColorStop(0, '#fff1d6'); body.addColorStop(0.38, '#e3cda9');
  body.addColorStop(0.68, '#9a8874'); body.addColorStop(0.88, '#5d554e'); body.addColorStop(1, '#3e3a40');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.bezierCurveTo(30, -40, 38, -8, 34, 22);
  ctx.bezierCurveTo(30, 44, 16, 54, 0, 54);
  ctx.bezierCurveTo(-16, 54, -30, 44, -34, 22);
  ctx.bezierCurveTo(-38, -8, -30, -40, 0, -44);
  ctx.closePath(); ctx.fill();
  // Sun-side highlight running down the flank.
  ctx.fillStyle = 'rgba(255,236,200,0.34)';
  ctx.beginPath(); ctx.ellipse(-19, 2, 8, 38, 0.10, 0, Math.PI * 2); ctx.fill();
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
