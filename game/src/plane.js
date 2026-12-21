// HALCYON RUN — software-3D floatplane (LAYANG-3).
// Real geometry (lathe fuselage/floats, airfoil wing with thickness, taper,
// dihedral, ailerons/flaps, extruded tail, cylinder struts) projected and
// shaded per facet: multi-stop diffuse + sun specular + warm rim + teal
// lagoon bounce from below. No library, no image assets — pure Canvas 2D.
'use strict';
(function (root) {
  const V = (x, y, z) => [x, y, z];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => a + (b - a) * t;

  // Materials: [r,g,b] base, specular strength, shininess
  const MAT = {
    cream:  { c: [246, 228, 196], spec: 0.34, shin: 42 },
    cream2: { c: [238, 220, 188], spec: 0.5, shin: 38 },
    orange: { c: [242, 118, 42], spec: 0.6, shin: 46 },
    teal:   { c: [18, 122, 128], spec: 0.55, shin: 44 },
    tealD:  { c: [12, 84, 96], spec: 0.5, shin: 40 },
    glass:  { c: [64, 124, 158], spec: 1.1, shin: 90 },
    dark:   { c: [52, 48, 46], spec: 0.35, shin: 26 },
    metal:  { c: [168, 172, 176], spec: 0.9, shin: 70 },
    rubber: { c: [34, 34, 38], spec: 0.15, shin: 12 },
    red:    { c: [214, 48, 42], spec: 0.4, shin: 30, glow: [255, 70, 60] },
    green:  { c: [36, 180, 92], spec: 0.4, shin: 30, glow: [80, 255, 150] },
  };

  function buildPlane() {
    const F = []; // facets {p:[pts], m:material, line?:bool}
    const quad = (a, b, c, d, m) => F.push({ p: [a, b, c, d], m });
    const tri = (a, b, c, m) => F.push({ p: [a, b, c], m });

    // ---- fuselage: superellipse lathe along x (nose +x) ----
    const stations = [
      [-5.70, 0.10, 0.09, 0.62], [-5.30, 0.40, 0.34, 0.56], [-4.40, 0.62, 0.50, 0.47],
      [-3.30, 0.80, 0.66, 0.37], [-2.00, 0.95, 0.80, 0.27], [-0.60, 1.05, 0.90, 0.20],
      [0.80, 1.12, 0.96, 0.16], [2.10, 1.14, 0.97, 0.14], [3.10, 1.06, 0.90, 0.10],
      [4.00, 0.95, 0.82, 0.06], [4.70, 0.84, 0.74, 0.03], [5.25, 0.66, 0.62, 0.01],
      [5.60, 0.44, 0.44, 0.00],
    ];
    const SEG = 28;
    const ringPt = (st, i, grow) => {
      const t = (i / SEG) * Math.PI * 2;
      const s = Math.sin(t), c = Math.cos(t);
      const ey = Math.sign(s) * Math.pow(Math.abs(s), 0.82);
      const ez = Math.sign(c) * Math.pow(Math.abs(c), 0.78);
      let y = st[3] + st[1] * 0.90 * ey, z = st[2] * 0.90 * ez;
      // raised cabin roof
      if (s > 0.25 && st[0] > -1.2 && st[0] < 3.0) y += 0.16 * s * Math.sin(Math.PI * (st[0] + 1.2) / 4.2);
      if (grow) { y = st[3] + (y - st[3]) * grow; z *= grow; }
      return V(st[0], y, z);
    };
    const rings = stations.map(st => { const r = []; for (let i = 0; i < SEG; i++) r.push(ringPt(st, i)); return r; });
    for (let s = 0; s < stations.length - 1; s++) {
      for (let i = 0; i < SEG; i++) {
        const j = (i + 1) % SEG;
        const a = rings[s][i], b = rings[s][j], c = rings[s + 1][j], d = rings[s + 1][i];
        const cy = (a[1] + c[1]) / 2, cx = (a[0] + c[0]) / 2;
        const stMid = stations[s];
        const h = (cy - stMid[3]) / Math.max(stMid[1], 0.01); // -1 belly .. +1 roof
        let m = 'cream';
        if (cx > 4.55) m = h > 0.15 ? 'orange' : 'cream2';            // engine cowl
        else if (h < -0.80) m = 'teal';                               // belly
        else if (h > -0.24 && h < -0.04 && cx > -4.6) m = 'orange';   // cheatline stripe
        else if (h >= -0.04 && h < 0.05 && cx > -4.6) m = 'teal';     // thin pinstripe above
        else if (h < -0.24) m = 'cream2';
        F.push({ p: [a, b, c, d], m, seam: i % 7 === 0 });
      }
    }
    // nose cap + spinner backplate
    const noseC = V(5.72, 0, 0);
    for (let i = 0; i < SEG; i++) tri(rings[stations.length - 1][i], rings[stations.length - 1][(i + 1) % SEG], noseC, 'orange');
    const tailC = V(-5.82, 0.64, 0);
    for (let i = 0; i < SEG; i++) tri(rings[0][(i + 1) % SEG], rings[0][i], tailC, 'cream2');

    // ---- glasshouse: window band patches hugging the fuselage ----
    // side windows: angle segments on both flanks, stations in cabin range
    const winStations = [6, 7, 8]; // x -0.6 .. 3.1
    for (const side of [1, -1]) {
      // angles: 0 = +z flank, PI = -z flank; window band above cheatline
      const a0 = side > 0 ? 0.02 : Math.PI - 0.78, a1 = side > 0 ? 0.78 : Math.PI - 0.02;
      const NA = 5;
      for (let s = 0; s < winStations.length - 1; s++) {
        const stA = stations[winStations[s]], stB = stations[winStations[s + 1]];
        for (let i = 0; i < NA; i++) {
          const t0 = lerp(a0, a1, i / NA), t1 = lerp(a0, a1, (i + 1) / NA);
          const pt = (st, t) => {
            const sn = Math.sin(t), cs = Math.cos(t);
            let y = st[3] + st[1] * 0.90 * Math.sign(sn) * Math.pow(Math.abs(sn), 0.82);
            let z = st[2] * 0.90 * Math.sign(cs) * Math.pow(Math.abs(cs), 0.78);
            if (sn > 0.25) y += 0.16 * sn * Math.sin(Math.PI * (st[0] + 1.2) / 4.2);
            y = st[3] + (y - st[3]) * 1.025; z *= 1.025;
            // window lower edge: keep glass above y=0.42, with pillar gaps
            return V(st[0], Math.max(y, 0.44), z);
          };
          const pillar = (s === 1 && i === 2);
          F.push({ p: [pt(stA, t0), pt(stA, t1), pt(stB, t1), pt(stB, t0)], m: pillar ? 'cream' : 'glass', ds: true });
        }
      }
    }
    // windshield is the raked front edge of the window band

    // ---- wing: airfoil sections, taper + dihedral + rounded tips ----
    const airfoil = u => { // NACA 2412-ish half-thickness, u 0..1 chord
      const t = 0.13;
      return 5 * t * (0.2969 * Math.sqrt(Math.max(u, 0.0001)) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4);
    };
    const camber = u => 0.035 * Math.sin(Math.PI * Math.min(u * 1.15, 1));
    function wingSurface(span, chordRoot, chordTip, xLEroot, xLEtip, yRoot, dihedral, opts) {
      opts = opts || {};
      const NZ = opts.nz || 18, NU = 9;
      const sec = [];
      for (let i = 0; i <= NZ; i++) {
        const f = i / NZ, z = lerp(-span / 2, span / 2, f), az = Math.abs(z) / (span / 2);
        let chord = lerp(chordRoot, chordTip, Math.pow(az, 0.9));
        if (az > 0.93) chord *= Math.sqrt(Math.max(0.25, 1 - ((az - 0.93) / 0.07) ** 2 * 0.75)); // rounded tip
        const xLE = lerp(xLEroot, xLEtip, az), yB = yRoot + Math.abs(z) * dihedral;
        const top = [], bot = [];
        for (let k = 0; k <= NU; k++) {
          const u = k / NU, x = xLE - u * chord;
          top.push(V(x, yB + (camber(u) + airfoil(u)) * chord, z));
          bot.push(V(x, yB + (camber(u) - airfoil(u)) * chord, z));
        }
        sec.push({ top, bot, z, az });
      }
      for (let i = 0; i < NZ; i++) {
        for (let k = 0; k < NU; k++) {
          const u = k / NU, az = sec[i].az;
          let mTop = opts.top || 'cream', mBot = opts.bot || 'cream2';
          if (opts.livery) {
            if (az > 0.86) mTop = 'orange';                       // tip band
            else if (az > 0.80) mTop = 'teal';
            if (u > 0.72) mTop = az > 0.45 ? 'cream2' : 'cream2'; // aileron / flap
            if (az > 0.86) mBot = 'orange';
          }
          quad(sec[i].top[k], sec[i + 1].top[k], sec[i + 1].top[k + 1], sec[i].top[k + 1], mTop);
          quad(sec[i].bot[k + 1], sec[i + 1].bot[k + 1], sec[i + 1].bot[k], sec[i].bot[k], mBot);
        }
        // leading-edge wrap is covered by k=0 top/bot meeting; trailing edge sliver:
        quad(sec[i].top[NU], sec[i + 1].top[NU], sec[i + 1].bot[NU], sec[i].bot[NU], opts.top || 'cream');
      }
      // tip caps
      for (const end of [0, NZ]) {
        const s = sec[end];
        for (let k = 0; k < NU; k++) {
          if (end === 0) quad(s.bot[k], s.bot[k + 1], s.top[k + 1], s.top[k], opts.tip || 'orange');
          else quad(s.bot[k + 1], s.bot[k], s.top[k], s.top[k + 1], opts.tip || 'orange');
        }
      }
      return sec;
    }
    const wing = wingSurface(15.2, 2.12, 1.28, 2.45, 2.02, 1.28, 0.055, { livery: true, nz: 22 });
    // winglets
    for (const side of [1, -1]) {
      const z = side * 7.55, y = 1.28 + 7.55 * 0.055;
      const a = V(2.0, y, z), b = V(0.85, y + 0.02, z), c = V(1.05, y + 0.40, z + side * 0.08), d = V(1.88, y + 0.36, z + side * 0.08);
      if (side > 0) { quad(a, b, c, d, 'orange'); quad(b, a, d, c, 'orange'); }
      else { quad(b, a, d, c, 'orange'); quad(a, b, c, d, 'orange'); }
      // nav light
      F.push({ p: [V(1.95, y + 0.10, z + side * 0.06)], m: side > 0 ? 'green' : 'red', dot: 5 });
    }
    // horizontal stabilizer + elevators
    wingSurface(4.7, 1.28, 0.92, -4.62, -4.80, 0.84, 0.03, { top: 'cream', bot: 'cream2', tip: 'teal', nz: 12 });
    // vertical fin + rudder (extruded profile, thickness in z)
    const finProfile = [[-3.70, 0.88], [-4.70, 1.92], [-5.15, 2.24], [-5.78, 2.20], [-5.95, 0.76], [-5.30, 0.68], [-4.35, 0.76]];
    const finTh = 0.085;
    for (const side of [1, -1]) {
      const pts = finProfile.map(p => V(p[0], p[1], side * finTh));
      for (let i = 1; i < pts.length - 1; i++) {
        if (side > 0) tri(pts[0], pts[i + 1], pts[i], i > 3 ? 'orange' : 'cream');
        else tri(pts[0], pts[i], pts[i + 1], i > 3 ? 'orange' : 'cream');
      }
    }
    for (let i = 0; i < finProfile.length; i++) {
      const a = finProfile[i], b = finProfile[(i + 1) % finProfile.length];
      quad(V(a[0], a[1], -finTh), V(b[0], b[1], -finTh), V(b[0], b[1], finTh), V(a[0], a[1], finTh), 'teal');
    }

    // ---- cylinders (struts, exhaust, antenna) ----
    function cylinder(a, b, r, m, seg) {
      seg = seg || 8;
      const axis = norm(sub(b, a));
      const helper = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const u = norm(cross(axis, helper)), v = cross(axis, u);
      const ring = c => { const pts = []; for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2; pts.push(V(c[0] + r * (Math.cos(t) * u[0] + Math.sin(t) * v[0]), c[1] + r * (Math.cos(t) * u[1] + Math.sin(t) * v[1]), c[2] + r * (Math.cos(t) * u[2] + Math.sin(t) * v[2]))); } return pts; };
      const ra = ring(a), rb = ring(b);
      for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; quad(ra[i], ra[j], rb[j], rb[i], m); }
    }
    // wing struts (the borrowed one is starboard, painted teal)
    for (const side of [1, -1]) {
      cylinder(V(2.15, -0.55, side * 0.78), V(1.95, 1.22, side * 3.35), 0.075, side > 0 ? 'teal' : 'cream2');
      cylinder(V(0.55, -0.62, side * 0.82), V(0.85, 1.18, side * 3.30), 0.065, 'cream2');
    }
    cylinder(V(4.55, -0.55, 0.55), V(4.05, -0.85, 0.72), 0.09, 'dark'); // exhaust
    cylinder(V(0.9, 1.52, 0), V(0.82, 1.95, 0), 0.025, 'dark');        // antenna mast
    cylinder(V(-1.9, -0.95, 0.35), V(-1.9, -1.35, 0.35), 0.03, 'metal'); // pitot/step

    // ---- floats: tapered lathe with a step, on strut trestles ----
    function floatAt(zc) {
      const st = [
        [-3.90, 0.06, -1.95], [-3.45, 0.30, -2.02], [-2.40, 0.42, -2.10], [-0.80, 0.46, -2.13],
        [0.55, 0.46, -2.13], [0.75, 0.40, -2.02], [2.20, 0.44, -2.06], [3.60, 0.42, -2.02],
        [4.55, 0.34, -1.90], [5.15, 0.16, -1.72], [5.35, 0.03, -1.62],
      ];
      const S = 16, rr = st.map(s => {
        const pts = [];
        for (let i = 0; i < S; i++) {
          const t = i / S * Math.PI * 2, sn = Math.sin(t), cs = Math.cos(t);
          let y = s[2] + s[1] * Math.sign(sn) * Math.pow(Math.abs(sn), 0.75);
          if (sn > 0.55) y = s[2] + s[1] * 0.82; // flat deck
          pts.push(V(s[0], y, zc + s[1] * 0.92 * Math.sign(cs) * Math.pow(Math.abs(cs), 0.8)));
        }
        return pts;
      });
      for (let s = 0; s < st.length - 1; s++) for (let i = 0; i < S; i++) {
        const j = (i + 1) % S, a = rr[s][i], b = rr[s][j], c = rr[s + 1][j], d = rr[s + 1][i];
        const h = ((a[1] + c[1]) / 2 - st[s][2]) / Math.max(st[s][1], 0.01);
        let m = 'cream';
        if (h < -0.55) m = 'tealD'; else if (h > -0.05 && h < 0.18) m = 'orange'; else if (h >= 0.8) m = 'tealD';
        F.push({ p: [a, b, c, d], m });
      }
    }
    floatAt(1.58); floatAt(-1.58);
    for (const side of [1, -1]) {
      const zf = side * 1.58;
      cylinder(V(3.15, -0.72, side * 0.62), V(3.45, -1.72, zf), 0.06, 'metal');
      cylinder(V(1.55, -0.85, side * 0.70), V(2.55, -1.74, zf), 0.06, 'metal');
      cylinder(V(-0.55, -0.80, side * 0.72), V(-0.15, -1.76, zf), 0.06, 'metal');
      cylinder(V(-2.15, -0.55, side * 0.55), V(-1.55, -1.78, zf), 0.055, 'metal');
      cylinder(V(1.55, -0.85, side * 0.70), V(-0.15, -1.76, zf), 0.045, 'metal'); // cross brace
    }
    cylinder(V(2.85, -1.80, -1.58), V(2.85, -1.80, 1.58), 0.05, 'metal'); // spreader bars
    cylinder(V(-0.85, -1.82, -1.58), V(-0.85, -1.82, 1.58), 0.05, 'metal');

    // spinner cone
    const spin = [];
    for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; spin.push(V(5.78, 0.34 * Math.sin(t), 0.34 * Math.cos(t))); }
    for (let i = 0; i < 16; i++) tri(spin[i], spin[(i + 1) % 16], V(6.45, 0, 0), 'orange');
    // smooth vertex normals (welded by position) so curved skin shades
    // continuously instead of faceting; geometry normals still cull.
    const weld = new Map();
    const key = p => p.map(v => Math.round(v * 200)).join(',');
    for (const f of F) {
      if (f.dot || f.p.length < 3) continue;
      const n = cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0]));
      for (const p of f.p) { const k = key(p); const a = weld.get(k) || [0, 0, 0]; a[0] += n[0]; a[1] += n[1]; a[2] += n[2]; weld.set(k, a); }
    }
    for (const f of F) {
      if (f.dot || f.p.length < 3) continue;
      const acc = [0, 0, 0];
      for (const p of f.p) { const a = weld.get(key(p)); if (a) { const an = norm(a); acc[0] += an[0]; acc[1] += an[1]; acc[2] += an[2]; } }
      f.sn = norm(acc);
    }
    return { facets: F, wing };
  }

  let cached = null;

  // view: {cx, cy, scale, yaw, pitch, roll, propAngle, alpha, flipY, tint}
  function drawPlane(ctx, view) {
    if (!cached) cached = buildPlane();
    const yaw = view.yaw ?? -0.62, pitch = view.pitch ?? 0.10, roll = view.roll ?? 0.52;
    const cy1 = Math.cos(yaw), sy1 = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const rot = p => {
      // roll about longitudinal x (bank), pitch about z, yaw about y
      let x = p[0], y = p[1] * cr - p[2] * sr, z = p[1] * sr + p[2] * cr;
      let x2 = x * cp - y * sp, y2 = x * sp + y * cp;
      let x3 = x2 * cy1 + z * sy1, z3 = -x2 * sy1 + z * cy1;
      return [x3, y2, z3];
    };
    const focal = 26;
    const proj = p => {
      const r = rot(p), s = view.scale * focal / (focal - r[2]);
      return [view.cx + r[0] * s, view.cy - r[1] * s * (view.flipY ? -1 : 1), r[2], r];
    };
    const sun = norm([-0.45, 0.90, -0.85]); // lights the camera-facing flank // sun upper-left, toward viewer
    const viewDir = [0, 0, 1];
    const items = [];
    for (const f of cached.facets) {
      if (f.dot) { const pr = proj(f.p[0]); items.push({ dot: f.dot, m: f.m, x: pr[0], y: pr[1], depth: pr[2] }); continue; }
      const rp = f.p.map(rot);
      const ng = norm(cross(sub(rp[1], rp[0]), sub(rp[2], rp[0])));
      if (!f.ds && dot(ng, viewDir) <= 0.015) continue; // backface
      if (f.ds && dot(ng, viewDir) < 0) { ng[0] *= -1; ng[1] *= -1; ng[2] *= -1; }
      let n = f.sn ? norm(rot(f.sn)) : ng;
      if (f.ds && dot(n, viewDir) < 0) n = [-n[0], -n[1], -n[2]];
      const depth = rp.reduce((s, p) => s + p[2], 0) / rp.length;
      items.push({ f, rp, n, depth });
    }
    items.sort((a, b) => a.depth - b.depth);
    const alpha = view.alpha ?? 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    for (const it of items) {
      if (it.dot) {
        const g = MAT[it.m].glow || [255, 255, 255];
        const rad = ctx.createRadialGradient(it.x, it.y, 0, it.x, it.y, it.dot * 3.2);
        rad.addColorStop(0, `rgba(${g[0]},${g[1]},${g[2]},0.95)`);
        rad.addColorStop(0.35, `rgba(${g[0]},${g[1]},${g[2]},0.45)`);
        rad.addColorStop(1, `rgba(${g[0]},${g[1]},${g[2]},0)`);
        ctx.fillStyle = rad;
        ctx.beginPath(); ctx.arc(it.x, it.y, it.dot * 3.2, 0, 7); ctx.fill();
        continue;
      }
      const mat = MAT[it.f.m];
      const ndl = Math.max(0, dot(it.n, sun));
      // multi-stop diffuse: deep shade -> mid -> sunlit, plus sky ambient
      let shade = 0.60 + 0.58 * Math.pow(ndl, 1.1) + 0.30 * Math.max(0, dot(it.n, viewDir));
      const up = Math.max(0, it.n[1]), down = Math.max(0, -it.n[1]);
      let r = mat.c[0] * shade + 14 * up, g = mat.c[1] * shade + 14 * up, b = mat.c[2] * shade + 16 * up;
      // teal lagoon bounce on undersides
      r += 4 * down; g += 24 * down; b += 28 * down;
      // specular sun glint
      const hv = norm([sun[0], sun[1], sun[2] + 1]);
      const spec = Math.pow(Math.max(0, dot(it.n, hv)), mat.shin) * mat.spec;
      r += 255 * spec; g += 244 * spec; b += 214 * spec;
      // warm rim at silhouettes
      const rim = Math.pow(1 - Math.abs(dot(it.n, viewDir)), 3) * (0.35 + 0.65 * ndl);
      r += 120 * rim; g += 78 * rim; b += 30 * rim;
      if (view.tint) { r = lerp(r, view.tint[0], view.tint[3]); g = lerp(g, view.tint[1], view.tint[3]); b = lerp(b, view.tint[2], view.tint[3]); }
      ctx.fillStyle = `rgb(${Math.min(255, r) | 0},${Math.min(255, g) | 0},${Math.min(255, b) | 0})`;
      ctx.beginPath();
      it.rp.forEach((p, i) => {
        const s = view.scale * focal / (focal - p[2]);
        const sx = view.cx + p[0] * s, syy = view.cy - p[1] * s * (view.flipY ? -1 : 1);
        if (i === 0) ctx.moveTo(sx, syy); else ctx.lineTo(sx, syy);
      });
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.1; ctx.stroke();
      if (it.f.seam) { ctx.strokeStyle = 'rgba(90,60,30,0.18)'; ctx.lineWidth = 1; ctx.stroke(); }
    }
    // ---- prop blur disc + blade ghosts (in prop plane x=5.86) ----
    const hub = proj(V(5.86, 0, 0));
    const discPts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2; discPts.push(proj(V(5.86, 1.62 * Math.sin(t), 1.62 * Math.cos(t)))); }
    ctx.beginPath();
    discPts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
    ctx.closePath();
    const pg = ctx.createRadialGradient(hub[0], hub[1], 4, hub[0], hub[1], view.scale * 1.62);
    pg.addColorStop(0, 'rgba(60,55,50,0.05)');
    pg.addColorStop(0.72, 'rgba(70,64,58,0.16)');
    pg.addColorStop(0.94, 'rgba(50,46,44,0.34)');
    pg.addColorStop(1, 'rgba(50,46,44,0.02)');
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    const pa = view.propAngle ?? 0.7;
    for (let k = 0; k < 3; k++) {
      const a = pa + k * Math.PI * 2 / 3;
      const tip = proj(V(5.86, 1.55 * Math.sin(a), 1.55 * Math.cos(a)));
      const tip2 = proj(V(5.86, 1.55 * Math.sin(a + 0.16), 1.55 * Math.cos(a + 0.16)));
      ctx.beginPath(); ctx.moveTo(hub[0], hub[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(tip2[0], tip2[1]); ctx.closePath();
      ctx.fillStyle = 'rgba(45,42,40,0.30)'; ctx.fill();
    }
    // spinner highlight
    ctx.beginPath(); ctx.arc(hub[0], hub[1], Math.max(3, view.scale * 0.16), 0, 7);
    ctx.fillStyle = 'rgba(255,214,170,0.85)'; ctx.fill();
    // ---- wing panel detail: aileron hinge, ribs, walkway ----
    if (cached.wing) {
      const secs = cached.wing;
      const line = (pts, style, w) => { ctx.beginPath(); pts.forEach((p, i) => { const q = proj(p); i === 0 ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); }); ctx.strokeStyle = style; ctx.lineWidth = w; ctx.stroke(); };
      line(secs.map(s2 => s2.top[7]), 'rgba(96,64,34,0.55)', 2);          // hinge line
      line(secs.map(s2 => s2.top[2]), 'rgba(96,64,34,0.28)', 1.4);        // spar line
      for (let i = 2; i < secs.length - 1; i += 3) line([secs[i].top[1], secs[i].top[8]], 'rgba(96,64,34,0.20)', 1.2); // ribs
    }
    // ---- registration along the rear fuselage (projected axis) ----
    if (view.label !== false) {
      const pA = proj(V(-3.45, 0.52, 0.60)), pB = proj(V(-0.75, 0.42, 0.80));
      const ang = Math.atan2(pB[1] - pA[1], pB[0] - pA[0]);
      const len = Math.hypot(pB[0] - pA[0], pB[1] - pA[1]);
      ctx.save();
      ctx.translate(pA[0], pA[1]); ctx.rotate(ang);
      ctx.font = `900 ${Math.max(9, len * 0.16)}px "Arial Black", Arial, sans-serif`;
      ctx.fillStyle = 'rgba(16,92,104,0.92)';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('LAYANG-3', 0, 0);
      ctx.restore();
    }
    ctx.restore();
    return { hub, proj };
  }

  root.HalcyonPlane = { drawPlane, buildPlane };
})(typeof window !== 'undefined' ? window : globalThis);
