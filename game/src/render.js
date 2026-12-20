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
  // Cover composition (opts.cover, flight screen only): horizon a touch higher
  // so the runway can converge properly, front wall pushed into the open
  // frame right of the ring where its rain and lightning read dramatically.
  const horizon = y + h * (opts.cover || opts.cockpit ? 0.40 : 0.44);
  // Front edge sits right of centre so the wall, its rain shaft and the lightning
  // stay visible in the open frame; turbulence pushes it further into the picture.
  const frontEdge = x + w * ((opts.cover ? 0.635 : opts.cockpit ? 0.62 : 0.60) - flight.turbulence * 0.05);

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

  drawFrontWall(ctx, x, y, w, h, horizon, frontEdge, t, opts.cover);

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
  drawRunway(ctx, x, y, w, h, horizon, flight, opts.cover, opts.cockpit);
  drawRainShaft(ctx, x, y, w, h, horizon, frontEdge, t, opts.cover);
  // On the cover the ring ahead is drawn after the plane: it hangs in front
  // of the nose, whole and unoccluded by wing or fuselage.
  if (!opts.cover) drawRings(ctx, x, y, w, h, horizon, flight, t);

  if (!opts.noPlane) {
    const px = x + w * (opts.planeX ?? (0.5 + flight.lateral * 0.16));
    const py = y + h * (opts.planeY ?? (0.48 - (flight.alt - 1400) / 12000)) + Math.sin(t * 2.1) * 3;
    const planeScale = (h / 430) * (opts.planeScale ?? 1.18);
    // Ground shadow, offset away from the sun and far below the gear: the gap
    // between plane and shadow is what sells 1,860 ft.
    ctx.fillStyle = 'rgba(8,12,24,0.38)';
    ctx.beginPath();
    ctx.ellipse(px + w * 0.055, y + h * 0.905, w * 0.13, h * 0.028, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(8,12,24,0.30)';
    ctx.beginPath();
    ctx.ellipse(px + w * 0.055, y + h * 0.905, w * 0.06, h * 0.038, -0.35, 0, Math.PI * 2);
    ctx.fill();
    drawPlane(ctx, px, py, planeScale, flight.roll, flight.plane.colour, t);
  }
  if (opts.cover) drawRings(ctx, x, y, w, h, horizon, flight, t, true);
  if (opts.cockpit) drawCockpitWindowLabels(ctx, x, y, w, h, horizon, frontEdge, flight);
  ctx.restore();
}

// Cockpit live-window annotations: name what the pilot is looking at — the
// destination strip with its lamps lit, the front wall eating the east, and
// the salt pans sliding underneath — with leader lines, never covering the
// plane. A slim window frame (pillars + sill lights) sells "through glass".
function drawCockpitWindowLabels(ctx, x, y, w, h, horizon, frontEdge, flight) {
  const chip = (cx, cy, label, colour, align = 'left') => {
    ctx.font = '800 13.5px system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    const bx = align === 'right' ? cx - tw - 20 : cx;
    ctx.fillStyle = 'rgba(10,16,30,0.78)';
    rr(ctx, bx, cy, tw + 22, 27, 7); ctx.fill();
    ctx.strokeStyle = colour; ctx.lineWidth = 1.2; ctx.stroke();
    txt(ctx, label, bx + 11, cy + 6, 13.5, colour, 800);
    return { bx, by: cy, bw: tw + 22 };
  };
  const leader = (x0, y0, x1, y1, colour) => {
    ctx.strokeStyle = colour; ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(x1, y1, 3.4, 0, Math.PI * 2); ctx.fill();
  };
  // Front wall owns the east: label it inside the dark, clear of the plane.
  chip(x + w - 30, y + 14, 'FRONT WALL · rain + shear → east', ROSE, 'right');
  // Destination strip ahead, lamps lit, leader to the threshold lights.
  const stripX = x + w * 0.5 - flight.lateral * w * 0.1;
  const strip = chip(x + 28, y + h - 40, 'LASTLIGHT CAY 18 · strip lamps lit', GOLD);
  leader(strip.bx + strip.bw, strip.by + 8, stripX - w * 0.045, y + h - 26, GOLD);
  // Salt pans below-left, so the terrain has a name at thumbnail size.
  chip(x + 28, y + h - 76, 'Pellmarsh salt pans below', TEAL);
  // Window frame: dark pillars either side and a sill with three lit telltales.
  const pillar = ctx.createLinearGradient(x, 0, x + 26, 0);
  pillar.addColorStop(0, 'rgba(6,10,20,0.92)'); pillar.addColorStop(1, 'rgba(6,10,20,0)');
  ctx.fillStyle = pillar; ctx.fillRect(x, y, 26, h);
  const pillarR = ctx.createLinearGradient(x + w, 0, x + w - 26, 0);
  pillarR.addColorStop(0, 'rgba(6,10,20,0.92)'); pillarR.addColorStop(1, 'rgba(6,10,20,0)');
  ctx.fillStyle = pillarR; ctx.fillRect(x + w - 26, y, 26, h);
  ctx.fillStyle = 'rgba(6,10,20,0.85)'; ctx.fillRect(x, y + h - 9, w, 9);
  [TEAL, GOLD, ROSE].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x + w - 66 + i * 20, y + h - 4.5, 2.6, 0, Math.PI * 2); ctx.fill();
  });
}

// The weather front: towering dark wall with a sun-lit rim, shelf cloud and
// faint lightning — the threat the whole campaign is racing.
function drawFrontWall(ctx, x, y, w, h, horizon, frontEdge, t, drama = false) {
  const wall = ctx.createLinearGradient(frontEdge - w * 0.07, y, x + w, y);
  wall.addColorStop(0, 'rgba(24,28,52,0)');
  wall.addColorStop(drama ? 0.14 : 0.22, drama ? 'rgba(20,24,48,0.92)' : 'rgba(24,28,52,0.78)');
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
    ctx.strokeStyle = drama ? 'rgba(255,176,102,0.36)' : 'rgba(255,166,96,0.34)';
    ctx.lineWidth = Math.max(1.4, h * (drama ? 0.006 : 0.005));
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

  // Lightning inside the wall, breathing with time; never a white-out. On the
  // cover it strikes in the open frame between ring and decision panel.
  const flash = drama ? 0.75 + 0.25 * Math.max(0, Math.sin(t * 0.7))
    : 0.35 + 0.45 * Math.max(0, Math.sin(t * 0.7));
  const boltX = frontEdge + w * (drama ? 0.048 : 0.075);
  const boltY = y + h * (drama ? 0.10 : 0.17);
  ctx.strokeStyle = `rgba(255,238,180,${(drama ? 0.26 : 0.20) * flash})`;
  ctx.lineWidth = Math.max(4, h * (drama ? 0.02 : 0.016)); ctx.lineCap = 'round';
  boltPath(ctx, boltX, boltY, h);
  ctx.strokeStyle = `rgba(255,244,205,${0.9 * flash})`;
  ctx.lineWidth = Math.max(1.6, h * (drama ? 0.006 : 0.005));
  boltPath(ctx, boltX, boltY, h);
  ctx.strokeStyle = `rgba(255,244,205,${0.65 * flash})`;
  ctx.beginPath();
  ctx.moveTo(boltX + h * 0.02, boltY + h * 0.13);
  ctx.lineTo(boltX + h * 0.085, boltY + h * 0.20);
  ctx.lineTo(boltX + h * 0.06, boltY + h * 0.27);
  ctx.stroke();
  if (drama) { // second fork reaching toward the shelf cloud
    ctx.beginPath();
    ctx.moveTo(boltX - h * 0.01, boltY + h * 0.07);
    ctx.lineTo(boltX - h * 0.07, boltY + h * 0.13);
    ctx.lineTo(boltX - h * 0.055, boltY + h * 0.20);
    ctx.stroke();
  }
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
function drawRainShaft(ctx, x, y, w, h, horizon, frontEdge, t, drama = false) {
  const topY = horizon - h * 0.06, botY = y + h;
  const slant = w * 0.075;
  const shaft = ctx.createLinearGradient(0, topY, 0, botY);
  shaft.addColorStop(0, drama ? 'rgba(168,200,238,0.40)' : 'rgba(158,188,226,0.34)');
  shaft.addColorStop(0.55, drama ? 'rgba(150,184,228,0.26)' : 'rgba(140,172,214,0.20)');
  shaft.addColorStop(1, drama ? 'rgba(150,184,228,0.11)' : 'rgba(140,172,214,0.07)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(frontEdge + w * 0.015, topY);
  ctx.lineTo(frontEdge + w * 0.21, topY - h * 0.03);
  ctx.lineTo(frontEdge + w * 0.21 - slant, botY);
  ctx.lineTo(frontEdge + w * 0.015 - slant, botY);
  ctx.closePath(); ctx.fill();
  // Wind-blown streaks inside the shaft.
  ctx.strokeStyle = drama ? 'rgba(205,228,250,0.40)' : 'rgba(190,216,244,0.42)';
  ctx.lineWidth = Math.max(1.1, h * (drama ? 0.0038 : 0.0035));
  ctx.beginPath();
  for (let i = 0; i < (drama ? 120 : 90); i++) {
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
function drawRunway(ctx, x, y, w, h, horizon, flight, cover = false, cockpit = false) {
  const near = Math.max(0, (flight.progress - 0.55) / 0.45);
  if (near <= 0.02) return;
  // Cover: the strip converges to a near-point threshold on the horizon under
  // the ring and widens hard toward the foreground — a runway in perspective,
  // never a vertical road. Width follows the same curve as the dash spacing.
  const cx = x + w * (cover ? 0.525 : 0.5) - flight.lateral * w * 0.1;
  const topY = horizon + h * (cover ? 0.012 : 0.035), botY = y + h * 0.99;
  const topW = cover ? w * 0.0022 : cockpit ? w * 0.009 : w * (0.005 + near * 0.005);
  const botW = cover ? w * 0.072 : cockpit ? w * 0.082 : w * (0.022 + near * 0.038);
  const halfAt = (f) => topW + (botW - topW) * Math.pow(f, cover ? 1.9 : 1);
  const yAt = (f) => topY + (botY - topY) * Math.pow(f, cover ? 1.9 : 1.55);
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
    const dashW = Math.max(2, rw * (cover ? 0.14 : 0.09));
    ctx.fillRect(cx - dashW / 2, ry, dashW, Math.max(2, dashH));
    ctx.fillStyle = '#ffd98c';
    const dot = Math.max(1.6, rw * (cover ? 0.09 : cockpit ? 0.14 : 0.07));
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
  ctx.font = `800 ${Math.max(11, h * (cover ? 0.075 : 0.055))}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('18', 0, 0);
  ctx.restore();
}

// Target rings ahead, projected from route fraction, lateral offset and altitude.
function drawRings(ctx, x, y, w, h, horizon, flight, t, cover = false) {
  const ahead = flight.rings.filter((r) => r.taken === null && r.at > flight.progress - 0.01);
  ahead.slice(0, 3).reverse().forEach((ring, idx) => {
    const dist = Math.max(0.012, ring.at - flight.progress);
    const scale = Math.min(1.35, 0.06 / dist) * (cover ? 1.28 : 1);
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

// The mail plane in a LOW rear chase view, flying away toward the ring: the
// camera sits behind and only just above the tail, so the fuselage is heavily
// foreshortened into a short, shallow diagonal (tail low-left and near, small
// canopy and nose up-right on the horizon line, aimed into the ring) while the
// wingspan dominates the frame, spread wide left-right with a light bank
// toward the ring. The fin and tailplane are the nearest surfaces, low in the
// frame; nothing faces the viewer and nothing stands vertical.
export function drawPlane(ctx, cx, cy, s, roll, colour, t) {
  ctx.save();
  // Light bank toward the ring (~15 degrees at the screenshot roll), so the
  // wing stays near-horizontal instead of tipping into a steep diagonal.
  const bank = Math.max(-0.45, Math.min(0.45, roll * 1.45));
  ctx.translate(cx, cy); ctx.rotate(bank); ctx.scale(s, s);

  // Dusk rim glow on the sun side (left); the storm side stays cold and dark.
  const rim = ctx.createRadialGradient(-80, -6, 10, -80, -6, 210);
  rim.addColorStop(0, 'rgba(255,176,102,0.34)');
  rim.addColorStop(0.55, 'rgba(255,150,90,0.14)');
  rim.addColorStop(1, 'rgba(255,150,90,0)');
  ctx.fillStyle = rim;
  ctx.beginPath(); ctx.ellipse(-24, 2, 205, 72, 0, 0, Math.PI * 2); ctx.fill();

  // Propeller disc at the far nose: small, tilted across the shallow fuselage
  // axis, a pale blurred ellipse with two blade streaks inside the ring.
  ctx.fillStyle = 'rgba(24,30,50,0.20)';
  ctx.beginPath(); ctx.ellipse(72, -45, 30, 14, 0.72, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,216,0.55)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(72, -45, 30, 14, 0.72, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(24,30,48,0.50)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(54, -61); ctx.lineTo(90, -29);
  ctx.moveTo(65, -53); ctx.lineTo(79, -37);
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Main wing: the dominant surface, spread wide left-right and near-
  // horizontal, thick-chorded with the topside to the camera. Sunlit warm top
  // on the left, storm-dark on the right, dark underside as a strip along
  // each trailing edge. The right wing is a touch shorter (far side of the
  // shallow turn toward the ring).
  const wingL = ctx.createLinearGradient(-188, -16, -16, 32);
  wingL.addColorStop(0, '#8a7f96'); wingL.addColorStop(0.45, '#a08a7e'); wingL.addColorStop(1, '#5d5a74');
  ctx.fillStyle = wingL;
  poly(ctx, [[-188, -16], [-20, -27], [-16, 30], [-170, 25]]);
  const wingR = ctx.createLinearGradient(24, -25, 172, 32);
  wingR.addColorStop(0, '#46536e'); wingR.addColorStop(0.6, '#2c3752'); wingR.addColorStop(1, '#1a2338');
  ctx.fillStyle = wingR;
  poly(ctx, [[172, 0], [24, -25], [20, 31], [156, 31]]);
  ctx.fillStyle = '#121a2c';
  poly(ctx, [[-170, 25], [-16, 30], [-14, 39], [-162, 34]]);
  poly(ctx, [[156, 31], [20, 31], [22, 40], [150, 40]]);
  ctx.strokeStyle = 'rgba(16,22,38,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-168, 12); ctx.lineTo(-30, 18);
  ctx.moveTo(150, 18); ctx.lineTo(32, 19);
  ctx.moveTo(-100, -20); ctx.lineTo(-96, 27);
  ctx.moveTo(96, -12); ctx.lineTo(94, 30);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,183,110,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-188, -16); ctx.lineTo(-20, -27); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,183,110,0.32)';
  ctx.beginPath(); ctx.moveTo(24, -25); ctx.lineTo(172, 0); ctx.stroke();
  ctx.fillStyle = colour;
  poly(ctx, [[-188, -16], [-160, -19], [-152, 22], [-170, 25]]);
  poly(ctx, [[172, 0], [146, -3], [140, 29], [156, 31]]);
  ctx.fillStyle = '#ff5a4e'; ctx.beginPath(); ctx.arc(-185, -8, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57e389'; ctx.beginPath(); ctx.arc(169, 8, 4.5, 0, Math.PI * 2); ctx.fill();

  // Fixed gear hanging below the wing roots, spats seen from behind.
  ctx.strokeStyle = '#232b40'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-24, 28); ctx.lineTo(-46, 60); ctx.moveTo(28, 30); ctx.lineTo(46, 62); ctx.stroke();
  ctx.fillStyle = '#161f33';
  ellipse(ctx, -47, 65, 9, 13); ellipse(ctx, 47, 67, 9, 13);
  ctx.fillStyle = 'rgba(255,183,110,0.35)';
  ellipse(ctx, -50, 62, 3, 8);

  // Fuselage, heavily foreshortened: a short tapered tube on a shallow
  // diagonal from the broad tail end low-left (near the camera) to the small
  // nose up-right. Warm sunlit top rolling into a cold shadow flank.
  const body = ctx.createLinearGradient(-46, -34, 34, 42);
  body.addColorStop(0, '#f0d3a4'); body.addColorStop(0.35, '#d9b98c');
  body.addColorStop(0.62, '#9a7c62'); body.addColorStop(1, '#4a4250');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(56, -46);
  ctx.bezierCurveTo(34, -38, -24, -12, -66, 25);
  ctx.quadraticCurveTo(-72, 44, -38, 64);
  ctx.bezierCurveTo(-6, 54, 30, 22, 50, -7);
  ctx.quadraticCurveTo(62, -18, 68, -30);
  ctx.quadraticCurveTo(66, -42, 56, -46);
  ctx.closePath(); ctx.fill();
  // Sunlit spine highlight running along the back toward the nose.
  ctx.strokeStyle = 'rgba(255,236,200,0.38)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-44, 22); ctx.lineTo(38, -30); ctx.stroke();
  ctx.lineCap = 'butt';
  // Mail cheatline along the flank, converging with the taper, portholes above.
  ctx.fillStyle = colour;
  poly(ctx, [[-62, 34], [-12, -2], [42, -28], [48, -18], [-4, 10], [-52, 48]]);
  ctx.fillStyle = 'rgba(10,15,30,0.28)';
  poly(ctx, [[-4, 10], [48, -18], [42, -28], [-12, -2]]);
  for (const [wx, wy] of [[-30, 14], [-6, -1], [16, -15]]) {
    ctx.fillStyle = '#22364f';
    ctx.beginPath(); ctx.arc(wx, wy, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(244,234,216,0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
  }

  // Canopy bubble on top of the forward fuselage, elongated along the axis,
  // small and level with the horizon ahead.
  const glass = ctx.createLinearGradient(-4, -34, 44, -2);
  glass.addColorStop(0, '#ffe2ae'); glass.addColorStop(0.4, '#7fb6c9'); glass.addColorStop(1, '#22364f');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(20, -17, 31, 15, -0.62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,28,46,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(5, -20); ctx.lineTo(20, 1);
  ctx.moveTo(18, -30); ctx.lineTo(33, -9);
  ctx.moveTo(31, -35); ctx.lineTo(43, -19);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(12, -25, 12, 5, -0.62, 0, Math.PI * 2); ctx.fill();

  // Engine cowl + spinner at the far nose, inside the prop disc.
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(62, -38, 17, 13, -0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(10,15,30,0.35)';
  ctx.beginPath(); ctx.ellipse(68, -34, 10, 12, -0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath(); ctx.arc(70, -42, 5, 0, Math.PI * 2); ctx.fill();

  // Horizontal stabilizer: nearest flying surface, broad across the tail
  // low in the frame, roughly parallel to the main wing above it.
  const stab = ctx.createLinearGradient(-134, 38, 30, 66);
  stab.addColorStop(0, '#7d6f80'); stab.addColorStop(0.42, '#5d5878'); stab.addColorStop(1, '#232e47');
  ctx.fillStyle = stab;
  poly(ctx, [[-134, 38], [-58, 34], [30, 46], [18, 66], [-52, 62], [-120, 60]]);
  ctx.fillStyle = '#10182a';
  poly(ctx, [[-120, 60], [-52, 62], [18, 66], [14, 72], [-50, 69], [-114, 67]]);
  ctx.strokeStyle = 'rgba(255,183,110,0.75)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-134, 38); ctx.lineTo(-58, 34); ctx.stroke();
  ctx.strokeStyle = 'rgba(16,22,38,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-122, 52); ctx.lineTo(-54, 50);
  ctx.moveTo(-50, 50); ctx.lineTo(16, 58);
  ctx.stroke();
  ctx.fillStyle = colour;
  poly(ctx, [[-134, 38], [-112, 36], [-104, 58], [-120, 60]]);
  poly(ctx, [[30, 46], [10, 44], [2, 64], [18, 66]]);

  // Vertical fin low behind, in the immediate foreground, occluding the rear
  // fuselage: its broad side (mail livery, SP + envelope) is the closest
  // thing to the camera, tip still below the wing line, with a dark
  // thickness edge on the storm side.
  ctx.fillStyle = '#1c2740';
  poly(ctx, [[-26, 40], [-34, 10], [-28, 8], [-20, 42]]);
  const fin = ctx.createLinearGradient(0, -3, 0, 58);
  fin.addColorStop(0, colour); fin.addColorStop(0.65, colour); fin.addColorStop(1, '#2c3a58');
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-66, 58);
  ctx.lineTo(-64, 14);
  ctx.quadraticCurveTo(-63, 0, -50, -3);
  ctx.quadraticCurveTo(-38, -2, -34, 10);
  ctx.lineTo(-26, 40);
  ctx.lineTo(-34, 58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,183,110,0.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-64, 14); ctx.quadraticCurveTo(-63, 0, -50, -3); ctx.stroke();
  ctx.fillStyle = '#f4ead8';
  ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SP', -47, 20);
  ctx.fillStyle = '#1d2740';
  rr(ctx, -57, 32, 20, 13, 2.5); ctx.fill();
  ctx.strokeStyle = '#f4ead8'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-57, 34); ctx.lineTo(-47, 41); ctx.lineTo(-37, 34); ctx.stroke();
  if (Math.sin(t * 6) > 0.6) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-50, -4, 3.6, 0, Math.PI * 2); ctx.fill(); }

  ctx.restore();
}

function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
