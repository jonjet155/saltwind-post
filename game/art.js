// Painted world: dawn sky, layered clouds, rain front with lightning,
// reflective paddy delta, and the KESTREL-2 floatplane with volume shading.
const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export function dawnSky(c, W, H, horizon) {
  const g = c.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, '#1d3a5f'); g.addColorStop(.34, '#3d6a8a');
  g.addColorStop(.62, '#c97e4e'); g.addColorStop(.85, '#f7b267'); g.addColorStop(1, '#ffd9a0');
  c.fillStyle = g; c.fillRect(0, 0, W, horizon + 2);
  // sun low on the right, with halo rings
  const sx = W * .8, sy = horizon - 46;
  for (const [r, a] of [[190, .10], [130, .16], [82, .24]]) {
    const rg = c.createRadialGradient(sx, sy, 4, sx, sy, r);
    rg.addColorStop(0, `rgba(255,214,150,${a + .25})`); rg.addColorStop(1, 'rgba(255,180,90,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
  }
  const sg = c.createRadialGradient(sx - 8, sy - 8, 2, sx, sy, 40);
  sg.addColorStop(0, '#fff6dd'); sg.addColorStop(.7, '#ffd98c'); sg.addColorStop(1, '#ffab52');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 38, 0, 7); c.fill();
  // dawn birds, two loose skeins
  c.strokeStyle = 'rgba(30,40,60,.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
  const R = rnd(41);
  for (let i = 0; i < 16; i++) {
    const bx = W * .42 + R() * W * .5, by = 60 + R() * 150, s = 5 + R() * 6;
    c.beginPath(); c.moveTo(bx - s, by); c.quadraticCurveTo(bx - s * .4, by - s * .7, bx, by);
    c.quadraticCurveTo(bx + s * .4, by - s * .7, bx + s, by); c.stroke();
  }
}

// Soft layered cloud: stacked puffs, shaded belly, lit rim on the sun side.
export function cloud(c, x, y, w, tone, seed) {
  const R = rnd(seed);
  const puffs = [];
  for (let i = 0; i < 14; i++) puffs.push([x + (R() - .5) * w, y + (R() - .5) * w * .22, w * (.14 + R() * .17)]);
  puffs.sort((a, b) => a[1] - b[1]);
  for (const [px, py, pr] of puffs) {
    const g = c.createRadialGradient(px - pr * .35, py - pr * .45, pr * .1, px, py, pr);
    g.addColorStop(0, tone[0]); g.addColorStop(.62, tone[1]); g.addColorStop(1, tone[2]);
    c.fillStyle = g; c.beginPath(); c.arc(px, py, pr, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(255,205,140,.5)'; c.lineWidth = 3;
  for (const [px, py, pr] of puffs.slice(-5)) {
    c.beginPath(); c.arc(px, py, pr * .96, Math.PI * 1.15, Math.PI * 1.75); c.stroke();
  }
}
export function cloudLayers(c, W, horizon, t, drift = 1) {
  c.save(); c.globalAlpha = .72;
  cloud(c, W * .58 + Math.sin(t * .05) * 8 * drift, 78, 300, ['#fff0d8', '#e8b48c', 'rgba(170,110,90,0)'], 7);
  cloud(c, W * .94, 120, 230, ['#ffe8c8', '#dda078', 'rgba(160,100,85,0)'], 13);
  cloud(c, W * .46, 158, 210, ['#fbe0bc', '#d29a76', 'rgba(150,95,80,0)'], 21);
  cloud(c, W * .68, horizon - 104, 330, ['#ffdcae', '#cf9068', 'rgba(140,85,72,0)'], 31);
  c.restore();
}

export function farHills(c, W, horizon) {
  const ridge = (base, amp, color, seed) => {
    const R = rnd(seed); c.beginPath(); c.moveTo(0, horizon);
    for (let x = 0; x <= W; x += 64) c.lineTo(x, base - Math.abs(Math.sin(x * .004 + seed)) * amp - R() * 12);
    c.lineTo(W, horizon); c.closePath(); c.fillStyle = color; c.fill();
  };
  ridge(horizon - 6, 74, 'rgba(64,92,104,.55)', 3);
  ridge(horizon - 2, 44, 'rgba(44,78,74,.75)', 9);
}

// The rain front: a dark wall on the left, rain shaft, full lightning bolt.
export function rainFront(c, W, horizon, t, boltX = 215) {
  const wall = c.createLinearGradient(0, 0, W * .42, 0);
  wall.addColorStop(0, 'rgba(18,30,48,.96)'); wall.addColorStop(.72, 'rgba(30,48,70,.88)');
  wall.addColorStop(1, 'rgba(44,66,88,0)');
  c.fillStyle = wall;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W * .4, 0);
  c.bezierCurveTo(W * .34, horizon * .4, W * .3, horizon * .72, W * .36, horizon);
  c.lineTo(0, horizon); c.closePath(); c.fill();
  cloud(c, 130, 84, 430, ['#5a708c', '#33465e', 'rgba(24,36,54,0)'], 51);
  cloud(c, 250, 150, 380, ['#4c637e', '#2a3c52', 'rgba(20,32,48,0)'], 57);
  cloud(c, 90, 205, 320, ['#42597a', '#24364c', 'rgba(18,28,44,0)'], 61);
  // rain shaft: slanted streaks under the wall
  c.lineCap = 'round';
  const R = rnd(97);
  for (let i = 0; i < 240; i++) {
    const x = R() * W * .36, y = 150 + R() * (horizon - 150), len = 16 + R() * 30;
    c.strokeStyle = `rgba(190,220,240,${.14 + R() * .3})`; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * .38, y + len); c.stroke();
  }
  // lightning: main channel + branches, glow pass then white core, cloud to horizon
  const flicker = .82 + .18 * Math.sin(t * 23);
  const pts = [[boltX, 128], [boltX - 26, 196], [boltX + 14, 238], [boltX - 34, 312],
    [boltX + 6, 356], [boltX - 18, horizon - 6]];
  const drawBolt = (width, style) => {
    c.strokeStyle = style; c.lineWidth = width; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
    const branches = [[[boltX - 26, 196], [boltX - 84, 248], [boltX - 104, 300]],
      [[boltX - 34, 312], [boltX + 38, 352], [boltX + 66, 398]],
      [[boltX + 14, 238], [boltX + 72, 272]]];
    for (const b of branches) {
      c.beginPath(); c.moveTo(b[0][0], b[0][1]);
      for (const p of b.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
    }
  };
  c.shadowColor = 'rgba(170,210,255,.95)'; c.shadowBlur = 26 * flicker;
  drawBolt(9, `rgba(140,190,255,${.55 * flicker})`);
  drawBolt(4.5, `rgba(210,235,255,${.9 * flicker})`);
  c.shadowBlur = 0;
  drawBolt(2, '#ffffff');
  const flash = c.createRadialGradient(boltX, 150, 6, boltX, 150, 230);
  flash.addColorStop(0, `rgba(200,225,255,${.34 * flicker})`); flash.addColorStop(1, 'rgba(200,225,255,0)');
  c.fillStyle = flash; c.fillRect(0, 0, W * .45, horizon);
}

// Paddy delta below: perspective plots, water plots mirror the dawn,
// bund lines, a winding river, huts, palms, a lit dock.
export function paddyDelta(c, W, H, horizon, t, scroll = 0, vpX = W * .58) {
  const g = c.createLinearGradient(0, horizon, 0, H);
  g.addColorStop(0, '#7fae62'); g.addColorStop(.4, '#4e8a4c'); g.addColorStop(1, '#2c5c38');
  c.fillStyle = g; c.fillRect(0, horizon, W, H - horizon);
  c.fillStyle = 'rgba(38,74,52,.9)';
  for (let x = -10; x < W + 10; x += 26) {
    const th = 12 + Math.abs((x * 37) % 17);
    c.beginPath(); c.ellipse(x, horizon - th * .32, 22, th * .62, 0, 0, 7); c.fill();
  }
  const rows = 9, R = rnd(1234);
  const rowY = (i) => horizon + Math.pow(i / rows, 1.65) * (H - horizon);
  const colX = (j, y) => vpX + (j - 5) * (46 + (y - horizon) * .62);
  for (let i = 0; i < rows; i++) {
    const y0 = rowY(i), y1 = rowY(i + 1);
    for (let j = 0; j < 11; j++) {
      const water = (i * 7 + j * 3) % 3 === 0;
      const x00 = colX(j, y0), x10 = colX(j + 1, y0), x01 = colX(j, y1), x11 = colX(j + 1, y1);
      c.beginPath(); c.moveTo(x00, y0); c.lineTo(x10, y0); c.lineTo(x11, y1); c.lineTo(x01, y1); c.closePath();
      if (water) {
        const wg = c.createLinearGradient(0, y0, 0, y1);
        wg.addColorStop(0, '#f2b879'); wg.addColorStop(.45, '#c98d63'); wg.addColorStop(1, '#5e7f74');
        c.fillStyle = wg;
      } else {
        const greens = ['#86b95e', '#6da653', '#578f47', '#93c46a', '#4c8348'];
        c.fillStyle = greens[(i + j * 2) % greens.length];
      }
      c.fill();
      c.strokeStyle = 'rgba(238,230,180,.42)'; c.lineWidth = Math.max(1, (y1 - horizon) * .012); c.stroke();
      if (water && y1 - y0 > 16) { // sun glints dancing on the plot
        c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          const gy = y0 + (y1 - y0) * (.25 + .18 * k), gx = (x00 + x10) / 2 + Math.sin(t * 2 + k * 2.1 + j) * 14;
          const gw = (x11 - x01) * (.1 + .05 * k);
          c.beginPath(); c.moveTo(gx - gw, gy); c.lineTo(gx + gw, gy); c.stroke();
        }
      }
      if (!water && y1 - y0 > 22) { // rice rows texture
        c.strokeStyle = 'rgba(30,70,34,.35)'; c.lineWidth = 1.4;
        for (let k = 1; k < 5; k++) {
          const yy = y0 + (y1 - y0) * k / 5;
          c.beginPath(); c.moveTo(colX(j, yy) + 4, yy); c.lineTo(colX(j + 1, yy) - 4, yy); c.stroke();
        }
      }
    }
  }
  // Sungai Lumut winding to the horizon, dawn reflection down its middle
  c.beginPath();
  c.moveTo(vpX - 26, horizon);
  c.bezierCurveTo(vpX - 150, horizon + 70, vpX + 190, horizon + 130, vpX + 60, H);
  c.lineTo(vpX + 330, H);
  c.bezierCurveTo(vpX + 330, horizon + 140, vpX - 40, horizon + 76, vpX + 30, horizon);
  c.closePath();
  const rg = c.createLinearGradient(0, horizon, 0, H);
  rg.addColorStop(0, '#e8b07c'); rg.addColorStop(.35, '#a8a06e'); rg.addColorStop(1, '#3f7268');
  c.fillStyle = rg; c.fill();
  c.strokeStyle = 'rgba(255,244,205,.85)'; c.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const yy = horizon + 14 + i * (H - horizon) / 12;
    const cx = vpX + 40 + Math.sin(i * .9 + scroll) * (20 + i * 7);
    const w = 12 + i * 9 + Math.sin(t * 3 + i * 1.7) * 6;
    c.beginPath(); c.moveTo(cx - w, yy); c.lineTo(cx + w, yy); c.stroke();
  }
  // huts with lit windows + palms along the bunds
  const hut = (x, y, s) => {
    c.fillStyle = '#4a3520'; c.fillRect(x - 16 * s, y - 12 * s, 32 * s, 14 * s);
    c.beginPath(); c.moveTo(x - 22 * s, y - 12 * s); c.lineTo(x, y - 30 * s); c.lineTo(x + 22 * s, y - 12 * s);
    c.closePath(); c.fillStyle = '#6e4a26'; c.fill();
    c.fillStyle = '#ffd98c'; c.fillRect(x - 4 * s, y - 9 * s, 8 * s, 7 * s);
  };
  hut(W * .16, horizon + 66, .8); hut(W * .3, horizon + 118, 1.15); hut(W * .86, horizon + 84, .95);
  hut(W * .68, horizon + 150, 1.4); hut(W * .08, horizon + 160, 1.5);
  const palm = (x, y, s, lean) => {
    c.strokeStyle = '#3d5a30'; c.lineWidth = 4 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * s, y - 34 * s, x + lean * 1.8 * s, y - 58 * s); c.stroke();
    const tx = x + lean * 1.8 * s, ty = y - 58 * s;
    c.lineWidth = 3 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * .15);
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 26 * s, ty - Math.sin(a) * 20 * s,
        tx + Math.cos(a) * 40 * s, ty - Math.sin(a) * 8 * s + 12 * s); c.stroke();
    }
  };
  palm(W * .22, horizon + 96, .8, 6); palm(W * .93, horizon + 120, 1.1, -7);
  palm(W * .55, horizon + 190, 1.5, 8); palm(W * .04, horizon + 210, 1.7, 9);
  // morning mist bands drifting over the plots
  for (let i = 0; i < 4; i++) {
    const my = horizon + 22 + i * 42, mx = ((t * (6 + i * 3) + i * 340) % (W + 500)) - 250;
    const mg = c.createRadialGradient(mx, my, 4, mx, my, 260);
    mg.addColorStop(0, 'rgba(255,238,210,.20)'); mg.addColorStop(1, 'rgba(255,238,210,0)');
    c.fillStyle = mg;
    c.beginPath(); c.ellipse(mx, my, 280, 20 + i * 5, 0, 0, 7); c.fill();
  }
}

// Target ring the plane threads: torus shading, lit top, chevron markers.
export function targetRing(c, x, y, r, t, passed = false) {
  const pulse = 1 + Math.sin(t * 3.2) * .012;
  c.save(); c.translate(x, y); c.scale(pulse, pulse);
  c.shadowColor = passed ? 'rgba(87,230,201,.8)' : 'rgba(255,179,71,.85)';
  c.shadowBlur = 30;
  const g = c.createLinearGradient(-r, -r, r, r);
  if (passed) { g.addColorStop(0, '#b8ffe9'); g.addColorStop(.5, '#57e6c9'); g.addColorStop(1, '#1d8a72'); }
  else { g.addColorStop(0, '#ffe9b0'); g.addColorStop(.45, '#ffb347'); g.addColorStop(1, '#c96a1e'); }
  c.beginPath(); c.arc(0, 0, r, 0, 7);
  c.strokeStyle = g; c.lineWidth = r * .085; c.stroke();
  c.shadowBlur = 0;
  c.beginPath(); c.arc(0, 0, r - r * .05, Math.PI * 1.05, Math.PI * 1.8);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = r * .028; c.stroke();
  c.beginPath(); c.arc(0, 0, r + r * .045, Math.PI * .1, Math.PI * .7);
  c.strokeStyle = 'rgba(90,40,10,.55)'; c.lineWidth = r * .03; c.stroke();
  for (let i = 0; i < 8; i++) { // chevron gates around the ring
    const a = i * Math.PI / 4 + t * .25;
    const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
    c.save(); c.translate(cx, cy); c.rotate(a + Math.PI / 2);
    c.beginPath(); c.moveTo(-r * .07, -r * .05); c.lineTo(0, r * .045); c.lineTo(r * .07, -r * .05);
    c.strokeStyle = '#fff3d6'; c.lineWidth = r * .032; c.lineCap = 'round'; c.stroke();
    c.restore();
  }
  c.restore();
}

// KESTREL-2 mail floatplane, rear three-quarter, banking through the ring.
// Multi-stop shading, dawn rim light, borrowed strut in donor orange.
export function floatplane(c, x, y, s, bank, t, name = 'KESTREL-2') {
  c.save(); c.translate(x, y); c.rotate(bank); c.scale(s, s);
  const body = c.createLinearGradient(0, -70, 0, 60);
  body.addColorStop(0, '#ffe9c4'); body.addColorStop(.28, '#f4c47e');
  body.addColorStop(.55, '#d98a4a'); body.addColorStop(.82, '#9a5a30'); body.addColorStop(1, '#6e3f22');
  const wingG = c.createLinearGradient(0, -120, 0, -30);
  wingG.addColorStop(0, '#ffedca'); wingG.addColorStop(.5, '#eaa95e'); wingG.addColorStop(1, '#a56634');
  const dark = '#5a3a20';
  // far wing (behind fuselage, darker, foreshortened)
  c.beginPath();
  c.moveTo(-30, -58); c.lineTo(-268, -128); c.quadraticCurveTo(-292, -132, -288, -112);
  c.lineTo(-70, -34); c.closePath();
  c.fillStyle = '#8a5a34'; c.fill();
  c.strokeStyle = 'rgba(255,220,160,.7)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-30, -58); c.lineTo(-268, -128); c.stroke();
  // tail fin + tailplane
  c.beginPath();
  c.moveTo(-196, -18); c.lineTo(-252, -104); c.quadraticCurveTo(-258, -122, -238, -118);
  c.lineTo(-168, -52); c.closePath(); c.fillStyle = body; c.fill();
  c.fillStyle = '#c94f30';
  c.beginPath(); c.moveTo(-252, -104); c.lineTo(-238, -118); c.lineTo(-196, -76); c.lineTo(-212, -64);
  c.closePath(); c.fill();
  c.beginPath();
  c.moveTo(-238, 6); c.lineTo(-316, -26); c.quadraticCurveTo(-330, -30, -326, -14);
  c.lineTo(-246, 26); c.closePath(); c.fillStyle = '#a56634'; c.fill();
  c.beginPath();
  c.moveTo(-232, 14); c.lineTo(-150, 44); c.lineTo(-138, 30); c.lineTo(-222, -2);
  c.closePath(); c.fillStyle = '#c98548'; c.fill();
  // fuselage: tapered hull with panel lines and mail stripe
  c.beginPath();
  c.moveTo(-248, 8);
  c.bezierCurveTo(-190, -44, -60, -62, 60, -54);
  c.bezierCurveTo(160, -48, 224, -30, 252, 2);
  c.bezierCurveTo(258, 16, 244, 30, 214, 38);
  c.bezierCurveTo(110, 58, -90, 56, -196, 34);
  c.bezierCurveTo(-232, 27, -252, 20, -248, 8);
  c.closePath(); c.fillStyle = body; c.fill();
  c.save(); c.clip();
  c.fillStyle = '#b8442c'; c.fillRect(-260, 12, 530, 17);
  c.fillStyle = '#fff3d6'; c.fillRect(-260, 29, 530, 5);
  const shade = c.createLinearGradient(0, -60, 0, 60);
  shade.addColorStop(0, 'rgba(255,255,255,.30)'); shade.addColorStop(.45, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(40,16,4,.42)');
  c.fillStyle = shade; c.fillRect(-260, -70, 530, 140);
  c.strokeStyle = 'rgba(90,50,20,.4)'; c.lineWidth = 2;
  for (const px of [-170, -90, 30, 130]) {
    c.beginPath(); c.moveTo(px, -58); c.quadraticCurveTo(px + 8, 0, px, 54); c.stroke();
  }
  // cabin windows with dawn glint
  for (let i = 0; i < 4; i++) {
    const wx = -58 + i * 44;
    const wg = c.createLinearGradient(wx, -46, wx + 30, -14);
    wg.addColorStop(0, '#cfeef2'); wg.addColorStop(.5, '#5e8a96'); wg.addColorStop(1, '#2c4a56');
    c.beginPath(); c.roundRect(wx, -46, 31, 30, 9); c.fillStyle = wg; c.fill();
    c.strokeStyle = 'rgba(70,40,16,.8)'; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(wx + 6, -18); c.lineTo(wx + 20, -42); c.stroke();
  }
  c.restore();
  // canopy bubble + pilot silhouette
  const can = c.createLinearGradient(96, -84, 196, -30);
  can.addColorStop(0, 'rgba(220,246,250,.95)'); can.addColorStop(.55, 'rgba(110,170,188,.9)');
  can.addColorStop(1, 'rgba(44,84,104,.95)');
  c.beginPath();
  c.moveTo(92, -40); c.bezierCurveTo(104, -86, 168, -92, 196, -58);
  c.bezierCurveTo(206, -44, 200, -34, 184, -32); c.lineTo(104, -32);
  c.closePath(); c.fillStyle = can; c.fill();
  c.fillStyle = 'rgba(30,26,30,.85)';
  c.beginPath(); c.arc(146, -56, 13, 0, 7); c.fill();
  c.beginPath(); c.ellipse(146, -34, 17, 12, 0, Math.PI, 0); c.fill();
  c.strokeStyle = 'rgba(255,240,205,.95)'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(104, -62); c.quadraticCurveTo(140, -88, 182, -64); c.stroke();
  // engine cowling + spinning prop disc at the nose
  const cowl = c.createLinearGradient(196, -44, 262, 40);
  cowl.addColorStop(0, '#e8a55c'); cowl.addColorStop(.6, '#b06c34'); cowl.addColorStop(1, '#74431f');
  c.beginPath();
  c.moveTo(192, -42); c.bezierCurveTo(238, -40, 262, -18, 262, 4);
  c.bezierCurveTo(262, 28, 236, 42, 198, 42); c.lineTo(188, -30); c.closePath();
  c.fillStyle = cowl; c.fill();
  c.fillStyle = '#3a2818';
  c.beginPath(); c.ellipse(248, 16, 13, 9, 0, 0, 7); c.fill();
  c.save(); c.translate(268, 0); c.scale(.24, 1);
  const disc = c.createRadialGradient(0, 0, 8, 0, 0, 104);
  disc.addColorStop(0, 'rgba(255,240,210,.10)'); disc.addColorStop(.78, 'rgba(240,220,190,.16)');
  disc.addColorStop(.96, 'rgba(255,246,220,.5)'); disc.addColorStop(1, 'rgba(255,246,220,0)');
  c.fillStyle = disc; c.beginPath(); c.arc(0, 0, 104, 0, 7); c.fill();
  for (let i = 0; i < 3; i++) {
    const a = t * 34 + i * Math.PI * 2 / 3;
    c.save(); c.rotate(a);
    c.beginPath(); c.ellipse(0, -58, 13, 52, 0, 0, 7);
    c.fillStyle = 'rgba(58,38,22,.55)'; c.fill();
    c.beginPath(); c.ellipse(0, -96, 12, 12, 0, 0, 7); c.fillStyle = 'rgba(255,179,71,.8)'; c.fill();
    c.restore();
  }
  c.restore();
  c.beginPath(); c.ellipse(266, 0, 11, 15, 0, 0, 7); c.fillStyle = '#8a5a30'; c.fill();
  c.beginPath(); c.ellipse(262, -5, 5, 7, 0, 0, 7); c.fillStyle = '#ffd9a0'; c.fill();
  // near wing sweeping toward viewer, aileron + rivets + tip light
  c.beginPath();
  c.moveTo(-6, -52); c.lineTo(172, 58); c.quadraticCurveTo(188, 70, 168, 76);
  c.lineTo(-64, -6); c.quadraticCurveTo(-48, -38, -6, -52);
  c.closePath(); c.fillStyle = wingG; c.fill();
  c.save(); c.clip();
  const wshade = c.createLinearGradient(-40, -60, 190, 90);
  wshade.addColorStop(0, 'rgba(255,255,255,.34)'); wshade.addColorStop(.5, 'rgba(255,255,255,0)');
  wshade.addColorStop(1, 'rgba(60,28,6,.4)');
  c.fillStyle = wshade; c.fillRect(-110, -70, 320, 180);
  c.strokeStyle = 'rgba(90,50,20,.5)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(30, -8); c.lineTo(150, 74); c.stroke();
  c.beginPath(); c.moveTo(-30, -38); c.lineTo(96, 52); c.stroke();
  c.fillStyle = 'rgba(80,46,18,.65)';
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-16 + i * 21, -26 + i * 12.4, 2.2, 0, 7); c.fill(); }
  c.restore();
  c.strokeStyle = 'rgba(255,232,190,.95)'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-6, -52); c.lineTo(172, 58); c.stroke();
  c.beginPath(); c.arc(176, 66, 7, 0, 7); c.fillStyle = '#57e6c9';
  c.shadowColor = '#57e6c9'; c.shadowBlur = 18; c.fill(); c.shadowBlur = 0;
  // struts: left one is MANTIS-1 orange (borrowed), right one plain
  c.lineCap = 'round';
  c.strokeStyle = '#ff7a2e'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(66, 6); c.lineTo(28, 108); c.stroke();
  c.strokeStyle = 'rgba(255,220,170,.9)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(62, 4); c.lineTo(25, 104); c.stroke();
  c.strokeStyle = dark; c.lineWidth = 9;
  c.beginPath(); c.moveTo(-52, 22); c.lineTo(-88, 106); c.stroke();
  c.beginPath(); c.moveTo(120, 34); c.lineTo(150, 100); c.stroke();
  c.strokeStyle = 'rgba(40,24,12,.8)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(66, 6); c.lineTo(-88, 106); c.stroke();
  c.beginPath(); c.moveTo(-52, 22); c.lineTo(150, 100); c.stroke();
  // floats with step, spray rails, water sheen
  const floatBody = (fx, fy, len, tone) => {
    const fg = c.createLinearGradient(0, fy - 14, 0, fy + 18);
    fg.addColorStop(0, tone[0]); fg.addColorStop(.55, tone[1]); fg.addColorStop(1, tone[2]);
    c.beginPath();
    c.moveTo(fx - len / 2, fy + 2);
    c.quadraticCurveTo(fx - len / 2 + 26, fy - 13, fx - len / 5, fy - 12);
    c.lineTo(fx + len / 3, fy - 11);
    c.quadraticCurveTo(fx + len / 2 - 8, fy - 9, fx + len / 2, fy + 1);
    c.quadraticCurveTo(fx + len / 3, fy + 13, fx + len / 8, fy + 14);
    c.lineTo(fx - len / 4, fy + 13);
    c.quadraticCurveTo(fx - len / 2 + 14, fy + 11, fx - len / 2, fy + 2);
    c.closePath(); c.fillStyle = fg; c.fill();
    c.strokeStyle = 'rgba(255,238,200,.9)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(fx - len / 2 + 30, fy - 9);
    c.lineTo(fx + len / 2 - 34, fy - 8); c.stroke();
    c.fillStyle = '#b8442c'; c.fillRect(fx - len / 2 + 22, fy + 3, len - 52, 5);
    c.strokeStyle = 'rgba(70,40,16,.55)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(fx + len / 8, fy - 11); c.lineTo(fx + len / 8, fy + 14); c.stroke();
  };
  floatBody(-30, 116, 330, ['#c98548', '#8a5a30', '#54341a']);
  floatBody(58, 132, 392, ['#f0bc7c', '#c07c3e', '#74431f']);
  // name on the hull
  c.font = '800 25px "Trebuchet MS", Verdana, sans-serif';
  c.textAlign = 'left'; c.fillStyle = 'rgba(60,30,10,.35)';
  c.fillText(name, -186, -6);
  c.fillStyle = '#fff3d6'; c.fillText(name, -188, -8);
  c.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
  c.fillStyle = '#ffe2b0'; c.fillText('MONSOON POST', -188, 46);
  // dawn rim light along the top of the hull
  c.strokeStyle = 'rgba(255,214,150,.95)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-210, -26);
  c.bezierCurveTo(-120, -58, 40, -62, 150, -52); c.stroke();
  c.restore();
}

// Contact shadow + reflection smear under the plane on water/paddy.
export function planeShadow(c, x, y, w, alpha = .4) {
  const g = c.createRadialGradient(x, y, 6, x, y, w / 2);
  g.addColorStop(0, `rgba(16,34,26,${alpha})`); g.addColorStop(.7, `rgba(16,34,26,${alpha * .45})`);
  g.addColorStop(1, 'rgba(16,34,26,0)');
  c.save(); c.translate(x, y); c.scale(1, .16); c.translate(-x, -y);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, w / 2, 0, 7); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,226,170,.5)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const yy = y + 8 + i * 9, ww = w * (.34 - i * .045);
    c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x + ww, yy); c.stroke();
  }
}

// Slanted rain streaks across a scene (cover edge / cockpit glass).
export function rainStreaks(c, W, H, t, n = 130, alpha = .35) {
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const speed = 620 + (i % 7) * 90;
    const x = ((i * 173.3 + t * speed * .38) % (W + 160)) - 80;
    const y = ((i * 269.7 + t * speed) % (H + 120)) - 60;
    const len = 22 + (i % 5) * 9;
    c.strokeStyle = `rgba(205,232,248,${alpha * (.5 + (i % 4) / 6)})`;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * .36, y + len); c.stroke();
  }
}
