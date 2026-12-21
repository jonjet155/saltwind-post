// HALCYON RUN — shared HUD drawing: panels, tapes, realistic analog gauges
// (metal bezel, screws, glass reflection, sharp needle), avatars, chips.
'use strict';
(function (root) {
  const FONT = '"Arial Black", Arial, sans-serif';
  const FONT2 = 'Arial, Helvetica, sans-serif';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function panel(ctx, x, y, w, h, fill, stroke, r) {
    rr(ctx, x, y, w, h, r ?? 12);
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function text(ctx, s, x, y, size, color, align, font, weight) {
    ctx.font = `${weight || 900} ${size}px ${font || FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
  }
  function titleText(ctx, s, cx, y, size) {
    ctx.font = `900 ${size}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#10131a'; ctx.lineWidth = size * 0.16;
    ctx.strokeText(s, cx, y);
    const g = ctx.createLinearGradient(0, y - size, 0, y);
    g.addColorStop(0, '#ffe45e'); g.addColorStop(0.55, '#ffc21c'); g.addColorStop(1, '#f59a00');
    ctx.fillStyle = g;
    ctx.fillText(s, cx, y);
  }
  // deterministic pseudo-random for texture speckle
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  function avatar(ctx, cx, cy, r, who) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
    const bg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    bg.addColorStop(0, who === 'bimo' ? '#7a4a26' : '#f2a65a');
    bg.addColorStop(1, who === 'bimo' ? '#4a2c14' : '#c96a2e');
    ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // shoulders / shirt
    ctx.fillStyle = who === 'bimo' ? '#31556b' : '#14586b';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 1.05, r * 0.78, r * 0.62, 0, 0, 7); ctx.fill();
    // neck + face
    ctx.fillStyle = '#b97a4e'; ctx.fillRect(cx - r * 0.16, cy + r * 0.28, r * 0.32, r * 0.4);
    const skin = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.1, cx, cy, r * 0.85);
    skin.addColorStop(0, '#e8b183'); skin.addColorStop(1, '#c07f4e');
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.08, r * 0.52, r * 0.62, 0, 0, 7); ctx.fill();
    // hair: side locks behind the face line, cap arc on top only
    ctx.fillStyle = who === 'bimo' ? '#3a3a3e' : '#241a16';
    if (who !== 'bimo') {
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.58, cy + r * 0.16, r * 0.17, r * 0.52, 0.12, 0, 7);
      ctx.ellipse(cx + r * 0.58, cy + r * 0.16, r * 0.17, r * 0.52, -0.12, 0, 7);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.34, r * 0.56, r * 0.42, 0, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    if (who === 'bimo') { // grey beard
      ctx.fillStyle = '#8b8b90';
      ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.42, r * 0.42, r * 0.34, 0, 0, Math.PI); ctx.fill();
    }
    // eyes, brows, nose, mouth
    ctx.fillStyle = '#201612';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * r * 0.2, cy - r * 0.12, r * 0.055, r * 0.075, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(32,22,18,.85)'; ctx.lineWidth = Math.max(1.4, r * 0.05); ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * r * 0.3, cy - r * 0.3); ctx.lineTo(cx + s * r * 0.11, cy - r * 0.27); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.05); ctx.lineTo(cx - r * 0.05, cy + r * 0.14); ctx.stroke();
    ctx.strokeStyle = '#7c3f2a'; ctx.lineWidth = Math.max(1.6, r * 0.06);
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.24, r * 0.2, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    if (who !== 'bimo') { // tower headset + mic boom
      ctx.strokeStyle = '#17202a'; ctx.lineWidth = Math.max(2.4, r * 0.11);
      ctx.beginPath(); ctx.arc(cx, cy - r * 0.12, r * 0.66, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = '#17202a';
      rr(ctx, cx - r * 0.78, cy - r * 0.28, r * 0.24, r * 0.42, r * 0.09); ctx.fill();
      ctx.strokeStyle = '#17202a'; ctx.lineWidth = Math.max(1.8, r * 0.07);
      ctx.beginPath(); ctx.moveTo(cx - r * 0.66, cy + r * 0.12); ctx.quadraticCurveTo(cx - r * 0.5, cy + r * 0.48, cx - r * 0.14, cy + r * 0.44); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx - r * 0.12, cy + r * 0.44, r * 0.09, 0, 7); ctx.fill();
    } else { // rigger cap brim
      ctx.fillStyle = '#8c3b22';
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.66, r * 0.72, r * 0.2, 0, Math.PI, 0); ctx.fill();
      ctx.fillRect(cx - r * 0.72, cy - r * 0.7, r * 1.44, r * 0.09);
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
    ctx.strokeStyle = 'rgba(255,196,64,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
  }

  function radioStrip(ctx, x, y, w, who, name, quote) {
    panel(ctx, x, y, w, 52, 'rgba(8,26,36,.92)', 'rgba(255,196,64,.55)', 10);
    avatar(ctx, x + 30, y + 26, 21, who);
    text(ctx, name, x + 60, y + 21, 15, '#ffc21c');
    text(ctx, quote, x + 60, y + 42, 16, '#ffffff', 'left', FONT2, 700);
  }

  function clockPanel(ctx, x, y, clock, phase) {
    panel(ctx, x, y, 430, 62, 'rgba(10,24,38,.94)', 'rgba(255,90,70,.65)', 12);
    text(ctx, 'SQUALL LANDFALL IN', x + 18, y + 27, 19, '#ff8a5c');
    text(ctx, phase || 'PHASE 3/3 · THE WALL · 1.4 NM', x + 18, y + 50, 14, '#cfe8f2', 'left', FONT2, 700);
    ctx.save();
    ctx.shadowColor = 'rgba(255,60,40,.8)'; ctx.shadowBlur = 14;
    text(ctx, clock, x + 412, y + 50, 46, '#ff3b30', 'right');
    ctx.restore();
  }

  function compassTape(ctx, cx, y, hdg) {
    panel(ctx, cx - 262, y, 524, 30, 'rgba(10,24,38,.88)', 'rgba(255,255,255,.25)', 8);
    const labels = [];
    for (let d = -60; d <= 60; d += 10) {
      const v = ((Math.round(hdg / 10) * 10 + d) % 360 + 360) % 360;
      labels.push([d, v === 0 ? 'N' : v === 90 ? 'E' : v === 180 ? 'S' : v === 270 ? 'W' : String(v / 10)]);
    }
    ctx.save();
    rr(ctx, cx - 262, y, 524, 30, 8); ctx.clip();
    for (const [d, lab] of labels) {
      const x = cx + (d - (hdg % 10)) * 4.1;
      text(ctx, lab, x, y + 21, 15, (lab === 'N' || lab === 'E' || lab === 'S') ? '#ffc21c' : '#e8f4f8', 'center');
    }
    ctx.restore();
    ctx.fillStyle = '#ffc21c';
    ctx.beginPath(); ctx.moveTo(cx - 7, y + 30); ctx.lineTo(cx + 7, y + 30); ctx.lineTo(cx, y + 40); ctx.closePath(); ctx.fill();
    text(ctx, String(Math.round(hdg)).padStart(3, '0') + '°', cx, y + 58, 17, '#ffffff', 'center');
  }

  function tape(ctx, x, y, label, values, current, unit) {
    panel(ctx, x, y, 86, 168, 'rgba(10,24,38,.92)', 'rgba(255,255,255,.3)', 12);
    text(ctx, label, x + 43, y + 24, 14, '#cfe8f2', 'center');
    values.forEach((v, i) => {
      const vy = y + 58 + i * 34;
      if (i === 1) { rr(ctx, x + 8, vy - 24, 70, 32, 6); ctx.strokeStyle = '#ffc21c'; ctx.lineWidth = 2.5; ctx.stroke(); }
      text(ctx, v, x + 43, vy, 19, i === 1 ? '#ffe45e' : '#dfeef4', 'center');
    });
    text(ctx, current, x + 43, y + 160, 25, '#ffffff', 'center');
    if (unit) text(ctx, unit, x + 43, y + 160, 1, 'rgba(0,0,0,0)', 'center');
  }

  function chip(ctx, x, y, w, h, line1, line2, c1, fill) {
    panel(ctx, x, y, w, h, fill || 'rgba(10,24,38,.92)', 'rgba(255,255,255,.22)', 9);
    text(ctx, line1, x + 12, y + (line2 ? 21 : h / 2 + 7), 16, c1 || '#ffc21c');
    if (line2) text(ctx, line2, x + 12, y + 40, 13, '#d7e9f0', 'left', FONT2, 700);
  }

  // ---- realistic analog gauge ----
  function gauge(ctx, cx, cy, r, opt) {
    // metal bezel with screws
    const bez = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.2, cx, cy, r * 1.12);
    bez.addColorStop(0, '#e8e2d4'); bez.addColorStop(0.45, '#9a8f78'); bez.addColorStop(0.8, '#5c5344'); bez.addColorStop(1, '#2e2a22');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = bez; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 1.5; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      const sx = cx + Math.cos(a) * r * 0.9, sy = cy + Math.sin(a) * r * 0.9;
      ctx.beginPath(); ctx.arc(sx, sy, r * 0.055, 0, 7);
      ctx.fillStyle = '#cfc6ae'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx - r * 0.04, sy); ctx.lineTo(sx + r * 0.04, sy + r * 0.02);
      ctx.strokeStyle = '#4a4438'; ctx.stroke();
    }
    const face = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r * 0.86);
    face.addColorStop(0, '#2b3138'); face.addColorStop(0.7, '#14181d'); face.addColorStop(1, '#05070a');
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, 7); ctx.fillStyle = face; ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,.35)'; ctx.lineWidth = 1.2; ctx.stroke();

    if (opt.type === 'attitude') {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, 0, 7); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate(opt.roll || 0);
      const sky = ctx.createLinearGradient(0, -r, 0, 0);
      sky.addColorStop(0, '#7ec8ee'); sky.addColorStop(1, '#cfeaf6');
      ctx.fillStyle = sky; ctx.fillRect(-r, -r, r * 2, r + (opt.pitch || 0));
      const gnd = ctx.createLinearGradient(0, 0, 0, r);
      gnd.addColorStop(0, '#c98d4e'); gnd.addColorStop(1, '#7a4e24');
      ctx.fillStyle = gnd; ctx.fillRect(-r, opt.pitch || 0, r * 2, r);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-r, (opt.pitch || 0) - 1.5, r * 2, 3);
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
      for (const dy of [-r * 0.32, r * 0.32]) { ctx.beginPath(); ctx.moveTo(-r * 0.3, dy + (opt.pitch || 0)); ctx.lineTo(r * 0.3, dy + (opt.pitch || 0)); ctx.stroke(); }
      ctx.restore();
      // fixed aircraft symbol
      ctx.strokeStyle = '#ffc21c'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.52, cy); ctx.lineTo(cx - r * 0.18, cy); ctx.lineTo(cx - r * 0.18, cy + r * 0.14);
      ctx.moveTo(cx + r * 0.52, cy); ctx.lineTo(cx + r * 0.18, cy); ctx.lineTo(cx + r * 0.18, cy + r * 0.14);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, 7); ctx.fillStyle = '#ffc21c'; ctx.fill();
    } else if (opt.type === 'turn') {
      ctx.strokeStyle = '#e8f4f8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cx, cy - r * 0.1, r * 0.52, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      const bx = cx + Math.sin(opt.value || 0) * r * 0.5, by = cy - r * 0.1 + Math.cos(opt.value || 0) * r * 0.52;
      const ball = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, r * 0.16);
      ball.addColorStop(0, '#ffffff'); ball.addColorStop(1, '#8aa4ae');
      ctx.beginPath(); ctx.arc(bx, by, r * 0.15, 0, 7); ctx.fillStyle = ball; ctx.fill();
      // miniature plane
      ctx.save(); ctx.translate(cx, cy - r * 0.28); ctx.rotate(opt.roll || 0);
      ctx.fillStyle = '#ffc21c';
      ctx.fillRect(-r * 0.55, -2.2, r * 1.1, 4.4);
      ctx.fillRect(-2.2, -r * 0.2, 4.4, r * 0.34);
      ctx.restore();
      text(ctx, 'L', cx - r * 0.62, cy + r * 0.62, r * 0.3, '#e8f4f8', 'center');
      text(ctx, 'R', cx + r * 0.62, cy + r * 0.62, r * 0.3, '#e8f4f8', 'center');
    } else {
      const min = opt.min, max = opt.max;
      const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
      const ang = v => a0 + (Math.max(min, Math.min(max, v)) - min) / (max - min) * (a1 - a0);
      if (opt.arc) for (const [f, t, col] of opt.arc) {
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, ang(f), ang(t));
        ctx.strokeStyle = col; ctx.lineWidth = r * 0.09; ctx.stroke();
      }
      const ticks = opt.ticks || 10;
      for (let i = 0; i <= ticks; i++) {
        const v = min + (max - min) * i / ticks, a = ang(v);
        const major = i % (opt.majorEvery || 2) === 0;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * (major ? 0.6 : 0.66), cy + Math.sin(a) * r * (major ? 0.6 : 0.66));
        ctx.lineTo(cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 0.76);
        ctx.strokeStyle = '#f2f6f8'; ctx.lineWidth = major ? 2.4 : 1.3; ctx.stroke();
        if (major && opt.labels) {
          const lab = opt.labels(v);
          if (lab !== '') text(ctx, lab, cx + Math.cos(a) * r * 0.46, cy + Math.sin(a) * r * 0.46 + r * 0.09, Math.max(10, r * 0.24), '#f2f6f8', 'center');
        }
      }
      // needle with shadow + counterweight
      const na = ang(opt.value);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(na) * r * 0.18, cy - Math.sin(na) * r * 0.18);
      ctx.lineTo(cx + Math.cos(na) * r * 0.68, cy + Math.sin(na) * r * 0.68);
      ctx.strokeStyle = opt.needle || '#ffd23e'; ctx.lineWidth = Math.max(2.6, r * 0.07); ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();
      const hub = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r * 0.16);
      hub.addColorStop(0, '#f4ecd8'); hub.addColorStop(1, '#6b6152');
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.13, 0, 7); ctx.fillStyle = hub; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.stroke();
    }
    if (opt.label) text(ctx, opt.label, cx, cy - r * 0.52, Math.max(9, r * 0.21), '#bcd6e0', 'center');
    if (opt.digital !== undefined) {
      panel(ctx, cx - r * 0.34, cy + r * 0.34, r * 0.68, r * 0.34, '#0a0f14', 'rgba(255,220,160,.5)', 4);
      text(ctx, opt.digital, cx, cy + r * 0.34 + r * 0.26, Math.max(11, r * 0.27), '#ffffff', 'center');
    }
    // glass reflection sweep
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0, 7); ctx.clip();
    const gl = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r * 0.5);
    gl.addColorStop(0, 'rgba(255,255,255,.30)');
    gl.addColorStop(0.38, 'rgba(255,255,255,.07)');
    gl.addColorStop(0.55, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r * 0.15, cy - r); ctx.lineTo(cx - r * 0.55, cy + r); ctx.lineTo(cx - r, cy + r);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function annunciator(ctx, x, y, w, label, state) {
    const cols = { green: ['#1d7a3a', '#b8ffc9'], amber: ['#9a6206', '#ffe1a0'], red: ['#8c1f16', '#ffc4b8'], off: ['#3d3830', '#8f887a'] };
    const c = cols[state] || cols.off;
    const g = ctx.createLinearGradient(0, y, 0, y + 24);
    g.addColorStop(0, c[0]); g.addColorStop(1, '#191512');
    panel(ctx, x, y, w, 24, g, 'rgba(0,0,0,.7)', 6);
    if (state !== 'off') { ctx.save(); ctx.shadowColor = c[1]; ctx.shadowBlur = 7; text(ctx, label, x + w / 2, y + 17, 13, c[1], 'center'); ctx.restore(); }
    else text(ctx, label, x + w / 2, y + 17, 13, c[1], 'center');
  }

  // full brown instrument strip (cover + cockpit), values from state
  function instrumentStrip(ctx, y, v, big) {
    const h = 124;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#4a3826'); g.addColorStop(0.12, '#3a2c1e'); g.addColorStop(1, '#1e160f');
    panel(ctx, 8, y, 1264, h, g, '#8a6c42', 14);
    // glareshield lip highlight
    ctx.fillStyle = 'rgba(255,220,170,.20)';
    rr(ctx, 14, y + 3, 1252, 7, 4); ctx.fill();
    const ann = v.annunciators;
    const aw = 196;
    ann.forEach((a, i) => annunciator(ctx, 18 + i * (aw + 10), y + 10, aw, a[0], a[1]));
    text(ctx, 'INSTRUMENTS', 26, y + 62, 15, '#ffc21c');
    ctx.fillStyle = '#5ee08a'; ctx.beginPath(); ctx.arc(32, y + 78, 4.5, 0, 7); ctx.fill();
    text(ctx, 'PANEL LIGHTS ON', 44, y + 83, 12, '#d7e9f0', 'left', FONT2, 700);
    text(ctx, 'LAYANG-3', 26, y + h - 12, 24, '#ffffff');
    const gy = y + 78, gr = 43;
    gauge(ctx, 238, gy, gr, { min: 0, max: 180, value: v.kt, ticks: 18, majorEvery: 2, labels: val => val % 20 === 0 ? String(val) : '', label: 'AIRSPEED', digital: String(Math.round(v.kt)), arc: [[62, 118, '#2ea85c'], [118, 150, '#e8b13a']] });
    gauge(ctx, 348, gy, gr, { type: 'attitude', roll: v.roll, pitch: v.pitchPx || 0, label: 'ATTITUDE' });
    gauge(ctx, 458, gy, gr, { min: 0, max: 2000, value: v.ft % 2000, ticks: 10, majorEvery: 1, labels: val => String(val / 200), label: 'ALT FT ×100', digital: v.ft.toLocaleString('en-US') });
    gauge(ctx, 568, gy, gr, { type: 'turn', value: v.turn || 0, roll: v.roll * 0.7, label: 'TURN COORD' });
    gauge(ctx, 678, gy, gr, { min: 0, max: 360, value: v.hdg, ticks: 12, majorEvery: 1, labels: val => val === 0 ? 'N' : val === 90 ? 'E' : val === 180 ? 'S' : val === 270 ? 'W' : String(val / 10), label: 'COMPASS', digital: String(Math.round(v.hdg)).padStart(3, '0') });
    gauge(ctx, 788, gy, gr, { min: -1000, max: 1000, value: v.vsi, ticks: 10, majorEvery: 2, labels: val => val === 0 ? '0' : String(Math.abs(val) / 100), label: 'VERT FPM', digital: String(Math.round(v.vsi)) });
    // small engine/fuel cluster
    const sx = 872, sy = y + 56, sr = 23;
    gauge(ctx, sx, sy, sr, { min: 0, max: 70, value: v.fuelL, ticks: 7, majorEvery: 7, labels: () => '', label: 'FUEL L', digital: String(Math.round(v.fuelL)) });
    gauge(ctx, sx + 72, sy, sr, { min: 0, max: 70, value: v.fuelR, ticks: 7, majorEvery: 7, labels: () => '', label: 'FUEL R', digital: String(Math.round(v.fuelR)) });
    gauge(ctx, sx, sy + 48, sr, { min: 0, max: 100, value: v.hull, ticks: 5, majorEvery: 5, labels: () => '', label: 'HULL', digital: Math.round(v.hull) + '%' });
    gauge(ctx, sx + 72, sy + 48, sr, { min: 0, max: 140, value: v.engTemp, ticks: 7, majorEvery: 7, labels: () => '', label: 'ENG °C', digital: String(Math.round(v.engTemp)) });
    // throttle quadrant
    panel(ctx, 1010, y + 42, 246, h - 52, 'rgba(12,9,6,.75)', 'rgba(255,196,64,.4)', 10);
    text(ctx, 'THROTTLE', 1133, y + 64, 16, '#ffc21c', 'center');
    text(ctx, 'BEST', 1046, y + 88, 11, '#d7e9f0', 'center', FONT2, 700);
    text(ctx, 'RANGE', 1046, y + 102, 11, '#d7e9f0', 'center', FONT2, 700);
    const tx0 = 1086, tx1 = 1228, ty = y + h - 34;
    ctx.strokeStyle = '#6b6152'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(tx1, ty); ctx.stroke();
    ctx.strokeStyle = '#2ea85c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(tx0 + (tx1 - tx0) * 0.55, ty); ctx.lineTo(tx0 + (tx1 - tx0) * 0.85, ty); ctx.stroke();
    const kx = tx0 + (tx1 - tx0) * v.throttle;
    const knob = ctx.createRadialGradient(kx - 4, ty - 5, 2, kx, ty, 15);
    knob.addColorStop(0, '#ff9a7a'); knob.addColorStop(0.5, '#e8482e'); knob.addColorStop(1, '#8c1f16');
    ctx.beginPath(); ctx.arc(kx, ty, 14, 0, 7); ctx.fillStyle = knob; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, Math.round(v.throttle * 100) + '%', 1133, y + 92, 22, '#ffffff', 'center');
    return h;
  }

  root.HalcyonHUD = { rr, panel, text, titleText, rng, avatar, radioStrip, clockPanel, compassTape, tape, chip, gauge, annunciator, instrumentStrip, FONT, FONT2 };
})(typeof window !== 'undefined' ? window : globalThis);
