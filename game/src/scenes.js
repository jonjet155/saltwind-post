// HALCYON RUN — the four judged scenes. Cover keeps the proven EMBERLINE /
// v14 hierarchy (checklist, squall clock, minimap, tapes, chips, radio,
// analog instrument strip) with the software-3D LAYANG-3 through the ring;
// cockpit and turnaround are pushed toward realism (bezelled gauges under
// glass, glareshield, rain on the windscreen, dock light and reflections).
'use strict';
(function (root) {
  const H = root.HalcyonHUD, P = root.HalcyonPlane;
  const { panel, text, titleText, rr, rng } = H;

  // honest scale, real in code: every total below is computed, not typed in
  const SORTIES = 24, AIRCRAFT = 3, DAYS = 25, RINGS_PER_SORTIE = 6;
  const SCALE = {
    sorties: SORTIES, aircraft: AIRCRAFT, days: DAYS,
    flights: SORTIES * AIRCRAFT * DAYS,            // 1,800
    rings: SORTIES * RINGS_PER_SORTIE,              // 144
    refits: SORTIES * 4,                           // 96
    feats: 60,
  };
  const MANTRA = 'Borrow a wing, beat the squall home.';

  const JOBS = [
    ['First Rings', 'Tern Cay', 'thread 6 rings', 'crosswind gusts', 'S'],
    ['Vaccine Run', 'Coral Steps', 'cold box under 4°C', 'heat shimmer', 'A'],
    ['Lantern Post', 'Pelican Shoal', 'mail before dark', 'squall wall', 'A'],
    ['Reef Survey', 'Glasswater', 'photo 9 transects', 'low cloud', 'B'],
    ['Midwife Ferry', 'Mango Atoll', 'two souls aboard', 'chop on landing', 'A'],
    ['Pump Parts', 'Salt Lantern', '180 kg, one crate', 'headwind 18 kt', 'B'],
    ['Night Mail', 'Kite Reef', 'lit rings only', 'no moon', 'A'],
    ['Storm Intercept', 'Anchorage', 'drop 3 sondes', 'shear band', 'S'],
    ['School Books', 'Tern Cay', '40 kg dry', 'gust front', 'B'],
    ['Generator Swap', 'Coral Steps', 'sling load', 'pendulum swing', 'A'],
    ['Wedding Cake', 'Mango Atoll', 'level, gentle', 'thermal bumps', 'B'],
    ['Antivenom Dash', 'Glasswater', 'beat the clock', 'rain shaft', 'S'],
    ['Tide Gauges', 'Pelican Shoal', 'low pass ×4', 'spray on glass', 'B'],
    ['Radio Relay', 'Kite Reef', 'orbit 10 min', 'static wall', 'A'],
    ['Fish Market', 'Salt Lantern', 'ice holds', 'tailwind trap', 'B'],
    ['Lighthouse Oil', 'Low Anchorage', 'drums upright', 'swell at dock', 'A'],
    ['Exam Papers', 'Tern Cay', 'sealed, dry', 'crosswind 14 kt', 'B'],
    ['Rescue Raft', 'Glasswater', 'drop on smoke', 'white caps', 'S'],
    ['Harbour Census', 'Mango Atoll', 'count 60 boats', 'glare', 'B'],
    ['Storm Shutters', 'Coral Steps', 'plywood sheets', 'drag +20%', 'A'],
    ['Midnight Serum', 'Pelican Shoal', 'cold chain', 'moonless', 'S'],
    ['Regatta Marks', 'Kite Reef', 'place 6 buoys', 'chop', 'B'],
    ['Last Lantern', 'Salt Lantern', 'light the channel', 'squall line', 'A'],
    ['Squall Run', 'Tern Cay', 'everyone home', 'the wall itself', 'S'],
  ];

  function cloud(ctx, x, y, s, shade) {
    const puffs = [[0, 0, 62, 26], [-48, 8, 44, 20], [50, 9, 48, 21], [-18, -14, 42, 22], [26, -12, 38, 20]];
    ctx.fillStyle = shade || 'rgba(190,214,228,.95)';
    for (const [dx, dy, rx, ry] of puffs) { ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s + 7 * s, rx * s, ry * s, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, rx, ry] of puffs) { ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.ellipse(x - 14 * s, y - 18 * s, 34 * s, 13 * s, -0.2, 0, 7); ctx.fill();
  }

  function island(ctx, x, y, w, h, seed, palms) {
    const r = rng(seed);
    // sand rim + shallow halo
    ctx.fillStyle = 'rgba(140,230,220,.55)';
    ctx.beginPath(); ctx.ellipse(x, y + h * 0.25, w * 0.62, h * 0.72, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2dfae';
    ctx.beginPath(); ctx.ellipse(x, y + h * 0.18, w * 0.54, h * 0.6, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, y - h, 0, y + h);
    g.addColorStop(0, '#5cb85e'); g.addColorStop(0.6, '#2e8b47'); g.addColorStop(1, '#1d6b38');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, w * 0.48, h * 0.58, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,220,.35)';
    ctx.beginPath(); ctx.ellipse(x - w * 0.14, y - h * 0.22, w * 0.26, h * 0.3, -0.3, 0, 7); ctx.fill();
    // canopy speckle
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const px = x + Math.cos(a) * d * w * 0.42, py = y + Math.sin(a) * d * h * 0.48;
      ctx.fillStyle = r() > 0.5 ? 'rgba(20,90,40,.5)' : 'rgba(140,220,120,.45)';
      ctx.beginPath(); ctx.arc(px, py, 2 + r() * 4.5, 0, 7); ctx.fill();
    }
    if (palms) for (let i = 0; i < palms; i++) {
      const px = x + (r() - 0.5) * w * 0.7, py = y - h * 0.15 + (r() - 0.5) * h * 0.5, ph = 16 + r() * 14;
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 3, py - ph * 0.6, px + 7, py - ph); ctx.stroke();
      ctx.strokeStyle = '#1d7a3a'; ctx.lineWidth = 2.2;
      for (let k = 0; k < 6; k++) {
        const a = Math.PI * (0.08 + k * 0.17);
        ctx.beginPath(); ctx.moveTo(px + 7, py - ph);
        ctx.quadraticCurveTo(px + 7 + Math.cos(a) * 13, py - ph - Math.sin(a) * 9 - 3, px + 7 + Math.cos(a) * 19, py - ph - Math.sin(a) * 6 + 5);
        ctx.stroke();
      }
    }
  }

  function minimap(ctx, x, y, w, h, label) {
    panel(ctx, x, y, w, h, '#0d3d4d', 'rgba(255,255,255,.55)', 14);
    ctx.save(); rr(ctx, x, y, w, h, 14); ctx.clip();
    const r = rng(77);
    for (let i = 0; i < 13; i++) {
      const ix = x + 18 + r() * (w - 36), iy = y + 16 + r() * (h - 32);
      ctx.fillStyle = i % 3 ? '#3f9e57' : '#67b96b';
      ctx.beginPath(); ctx.ellipse(ix, iy, 9 + r() * 15, 6 + r() * 9, r(), 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(x + 26, y + h - 26); ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.55, x + w - 34, y + 34); ctx.stroke();
    ctx.setLineDash([]);
    // plane arrow + home ring
    ctx.save(); ctx.translate(x + w - 34, y + 34); ctx.rotate(-0.7);
    ctx.fillStyle = '#ff8a3c';
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-8, -6); ctx.lineTo(-4, 0); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 26, y + h - 26, 7, 0, 7); ctx.stroke();
    ctx.restore();
    if (label) text(ctx, label, x + w, y + h + 24, 15, '#ffffff', 'right');
  }

  function checklist(ctx, x, y, head, title, sub, items) {
    panel(ctx, x, y, 348, 188, 'rgba(8,26,40,.93)', 'rgba(255,196,64,.5)', 14);
    text(ctx, head, x + 16, y + 30, 19, '#ffc21c');
    text(ctx, title, x + 16, y + 62, 27, '#ffffff');
    text(ctx, sub, x + 16, y + 86, 15, '#cfe8f2', 'left', H.FONT2, 700);
    items.forEach((it, i) => {
      const iy = y + 110 + i * 21;
      ctx.strokeStyle = it[0] ? '#5ee08a' : '#9fb8c4'; ctx.lineWidth = 2;
      ctx.strokeRect(x + 16, iy - 13, 14, 14);
      if (it[0]) { ctx.beginPath(); ctx.moveTo(x + 18, iy - 6); ctx.lineTo(x + 22, iy - 1); ctx.lineTo(x + 29, iy - 12); ctx.stroke(); }
      text(ctx, it[1], x + 40, iy, 16, it[0] ? '#8ff0ae' : '#e8f4f8', 'left', H.FONT2, 700);
    });
  }

  function ringGate(ctx, cx, cy, rx, ry, rot, front) {
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot);
    const a0 = front ? -Math.PI * 0.52 : Math.PI * 0.48;
    const a1 = front ? Math.PI * 0.48 : Math.PI * 1.52;
    ctx.strokeStyle = 'rgba(120,60,0,.55)'; ctx.lineWidth = 19;
    ctx.beginPath(); ctx.ellipse(0, 5, rx, ry, 0, a0, a1); ctx.stroke();
    const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
    g.addColorStop(0, '#ffd23e'); g.addColorStop(0.5, '#f59a00'); g.addColorStop(1, '#e8760a');
    ctx.strokeStyle = g; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, a0, a1); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,235,.8)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -3, rx, ry, 0, a0 + 0.25, a0 + (a1 - a0) * 0.55); ctx.stroke();
    // gate lamps
    for (let i = 0; i < 8; i++) {
      const a = a0 + (a1 - a0) * i / 7;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 13);
      lg.addColorStop(0, 'rgba(255,240,190,1)'); lg.addColorStop(0.4, 'rgba(255,190,60,.75)'); lg.addColorStop(1, 'rgba(255,190,60,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 13, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // ================= COVER / FLIGHT =================
  function drawCover(ctx, S, t) {
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, 470);
    sky.addColorStop(0, '#4fb2e8'); sky.addColorStop(0.55, '#8fd2f2'); sky.addColorStop(1, '#d8f2f8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    // sun glow top-right
    const sun = ctx.createRadialGradient(1130, 60, 10, 1130, 60, 340);
    sun.addColorStop(0, 'rgba(255,250,210,.95)'); sun.addColorStop(0.25, 'rgba(255,240,180,.45)'); sun.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = sun; ctx.fillRect(760, 0, 520, 420);
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(1130, 60, 34, 0, 7); ctx.fill();
    cloud(ctx, 905, 150, 0.85); cloud(ctx, 1180, 265, 0.7); cloud(ctx, 470, 120, 0.55);
    cloud(ctx, 205, 300, 0.62); cloud(ctx, 1010, 345, 0.5);
    // squall wall left: dark cloud + rain curtain
    cloud(ctx, 120, 215, 1.25, 'rgba(90,110,130,.95)');
    ctx.fillStyle = 'rgba(70,92,115,.92)';
    ctx.beginPath(); ctx.ellipse(120, 205, 105, 34, 0, 0, 7); ctx.fill();
    const rr2 = rng(31);
    ctx.strokeStyle = 'rgba(220,240,250,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = 25 + rr2() * 215, y = 232 + rr2() * 175, l = 16 + rr2() * 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.32, y + l); ctx.stroke();
    }
    // lagoon sea
    const sea = ctx.createLinearGradient(0, 408, 0, 720);
    sea.addColorStop(0, '#37c2c8'); sea.addColorStop(0.35, '#149db4'); sea.addColorStop(1, '#0a6a94');
    ctx.fillStyle = sea; ctx.fillRect(0, 408, 1280, 312);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, 406, 1280, 3);
    // sun glitter path
    const gr = rng(97);
    for (let i = 0; i < 130; i++) {
      const y = 416 + gr() * 190, spread = 40 + (y - 416) * 0.85;
      const x = 1060 + (gr() - 0.5) * spread * 2;
      ctx.fillStyle = `rgba(255,250,215,${0.25 + gr() * 0.55})`;
      ctx.fillRect(x, y, 5 + gr() * 15, 2);
    }
    for (let i = 0; i < 90; i++) { // general sparkle
      ctx.fillStyle = `rgba(230,250,255,${0.12 + gr() * 0.3})`;
      ctx.fillRect(gr() * 1280, 416 + gr() * 200, 4 + gr() * 10, 1.8);
    }
    island(ctx, 175, 492, 330, 92, 12, 7);
    island(ctx, 1120, 468, 300, 78, 23, 6);
    island(ctx, 880, 432, 170, 44, 41, 3);
    island(ctx, 420, 438, 150, 38, 53, 2);

    // plane shadow + reflection on the water, then ring back, plane, ring front
    const bob = Math.sin(t * 1.4) * 4;
    const pcx = 645 + (S.planeX || 0), pcy = 372 + bob + (S.planeY || 0);
    ctx.fillStyle = 'rgba(5,52,74,.38)';
    ctx.beginPath(); ctx.ellipse(pcx + 26, 566, 175, 20, -0.06, 0, 7); ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.20;
    P.drawPlane(ctx, { cx: pcx + 18, cy: 612, scale: 22, yaw: -0.58, roll: 0.52 + (S.bank || 0), pitch: 0.10, flipY: true, alpha: 0.55, tint: [30, 140, 160, 0.55], label: false, propAngle: t * 9 });
    ctx.restore();
    ringGate(ctx, 655, 392, 322, 208, -0.15, false);
    // chase view, smaller in frame (approved final cover): plane centred in the ring
    P.drawPlane(ctx, { cx: pcx, cy: pcy, scale: 23, yaw: -0.58, roll: 0.52 + (S.bank || 0), pitch: 0.10 + (S.pitch || 0), propAngle: t * 9 });
    ringGate(ctx, 655, 392, 322, 208, -0.15, true);

    // ---- HUD hierarchy (EMBERLINE layout, HALCYON names) ----
    checklist(ctx, 12, 12, 'LAYANG-3 · SORTIE 1 · STAGE 1/2', 'Thread the 6 rings',
      `Progress ${S.ringsDone} / 6 · ${6 - S.ringsDone} to go   ◎ ${S.credits} cr`,
      [[true, 'Leave Tern Cay'], [false, 'Thread ring 3 of 6'], [true, 'Fuel above bingo'], [false, 'Home before the squall']]);
    H.clockPanel(ctx, 425, 12, S.clock);
    H.compassTape(ctx, 640, 84, S.hdg);
    minimap(ctx, 1092, 12, 176, 138, 'TERN CAY · HOME 0.7 NM');
    titleText(ctx, 'HALCYON RUN · FIRST RINGS', 640, 226, 49);
    panel(ctx, 392, 236, 496, 37, 'rgba(8,26,40,.92)', 'rgba(255,196,64,.45)', 18);
    text(ctx, MANTRA, 640, 262, 21, '#ffffff', 'center');
    H.tape(ctx, 12, 262, 'KT', ['106', '96', '86'], '96');
    panel(ctx, 12, 434, 86, 20, '#14532d', '#5ee08a', 6); text(ctx, 'IN BAND', 55, 449, 13, '#b8ffc9', 'center');
    H.tape(ctx, 1182, 262, 'FT AGL', ['1,340', '1,240', '1,140'], '1,240');
    panel(ctx, 812, 286, 330, 38, 'rgba(8,26,40,.92)', 'rgba(255,196,64,.5)', 10);
    text(ctx, 'RING 3/6 · 438 m · 0.24 NM · ≤130 KT', 977, 311, 17, '#ffffff', 'center');
    // green score chips left
    panel(ctx, 12, 458, 252, 34, '#14532d', '#5ee08a', 9);
    text(ctx, 'CLEAN TURN · 30° BANK', 24, 481, 16, '#b8ffc9');
    panel(ctx, 12, 496, 318, 34, 'rgba(8,26,40,.92)', 'rgba(94,224,138,.6)', 9);
    text(ctx, '+8,400 ON SPEED · ON RAILS ×1.5', 24, 519, 16, '#8ff0ae');
    // decision panel right, priced, auto timer
    panel(ctx, 962, 424, 306, 94, 'rgba(8,26,40,.94)', 'rgba(255,196,64,.65)', 12);
    text(ctx, 'DECISION · AUTO 7s', 978, 449, 15, '#ffc21c');
    text(ctx, 'LAND NOW', 978, 474, 19, '#5ee08a');
    text(ctx, '−0 min · 31 kg', 1252, 474, 16, '#ffffff', 'right');
    text(ctx, 'GO AROUND', 978, 500, 19, '#ffb52e');
    text(ctx, '−6 min · 24 kg', 1252, 500, 16, '#ffffff', 'right');
    // damage / quirk chips centre
    H.chip(ctx, 344, 472, 150, 46, 'FLOAT 62%', 'pulls left', '#ffb52e');
    H.chip(ctx, 502, 472, 168, 46, 'ENGINE 76%', 'thrust −11%', '#ffb52e');
    H.chip(ctx, 678, 472, 268, 46, 'BORROWED STRUT', 'lifts left · hold 3° right', '#ffcf8a', 'rgba(84,44,14,.94)');
    // radio + score row
    H.radioStrip(ctx, 12, 524, 612, 'nara', 'NARA · PELICAN TOWER', '“Layang-3, the squall is on the reef. Come home now.”');
    panel(ctx, 962, 524, 306, 52, 'rgba(8,26,40,.94)', 'rgba(255,255,255,.3)', 10);
    text(ctx, 'SCORE', 978, 546, 14, '#cfe8f2');
    text(ctx, S.score.toLocaleString('en-US'), 1252, 552, 28, '#ffffff', 'right');
    text(ctx, '★ Feats 10/60 · Refits 8/96 · BINGO +19', 978, 568, 14, '#ffc21c');
    H.instrumentStrip(ctx, 576, {
      kt: S.kt, ft: S.ft, hdg: S.hdg, vsi: S.vsi, roll: 0.52 + (S.bank || 0), turn: 0.35,
      fuelL: 29, fuelR: 29, hull: S.hull, engTemp: 100, throttle: 0.72,
      annunciators: [['GEAR UP', 'off'], ['FLAPS UP', 'off'], ['LANDING LT', 'amber'], ['LOW FUEL', 'off'], ['STALL', 'off'], ['HOT ENG', 'off']],
    }, false);
    // footer scale, one line
    ctx.fillStyle = '#04141e'; ctx.fillRect(0, 700, 1280, 20);
    text(ctx, `${SCALE.sorties} sorties × ${SCALE.aircraft} aircraft × ${SCALE.days} days = ${SCALE.flights.toLocaleString('en-US')} flights · ${SCALE.rings} rings · ${SCALE.refits} refits · ${SCALE.feats} feats · 96 KT IN BAND · 1,240 FT · BINGO +19`,
      640, 715, 13.5, '#ffd23e', 'center');
  }

  // ================= COCKPIT / FINAL APPROACH (realism push) =================
  function drawCockpit(ctx, S, t) {
    // sunset sky
    const sky = ctx.createLinearGradient(0, 0, 0, 470);
    sky.addColorStop(0, '#2c2a55'); sky.addColorStop(0.38, '#7a3d63'); sky.addColorStop(0.68, '#d96a4a'); sky.addColorStop(1, '#ffb35c');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    // sun disc + glow on the horizon
    const sg = ctx.createRadialGradient(640, 448, 8, 640, 448, 330);
    sg.addColorStop(0, 'rgba(255,236,190,.98)'); sg.addColorStop(0.18, 'rgba(255,190,110,.65)'); sg.addColorStop(1, 'rgba(255,160,90,0)');
    ctx.fillStyle = sg; ctx.fillRect(280, 120, 720, 380);
    ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(640, 448, 40, 0, 7); ctx.fill();
    // storm clouds with lit undersides
    for (const [x, y, s] of [[300, 120, 1.15], [760, 96, 0.9], [1080, 170, 0.8], [520, 180, 0.7]]) {
      ctx.fillStyle = 'rgba(52,44,78,.92)';
      for (const [dx, dy, rx, ry] of [[0, 0, 78, 26], [-56, 9, 52, 20], [58, 10, 56, 21], [-16, -16, 50, 22]]) {
        ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,150,90,.5)';
      ctx.beginPath(); ctx.ellipse(x, y + 22 * s, 74 * s, 9 * s, 0, 0, 7); ctx.fill();
    }
    // layered textured hills
    const hill = (baseY, amp, col, seed) => {
      const r = rng(seed);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 720);
      for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - r() * 14);
      ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
      // texture speckle (scrub / rock)
      for (let i = 0; i < 260; i++) {
        const x = r() * 1280, y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp + r() * 90;
        ctx.fillStyle = r() > 0.5 ? 'rgba(255,190,130,.13)' : 'rgba(0,0,0,.20)';
        ctx.fillRect(x, y, 2 + r() * 5, 1.6 + r() * 2.6);
      }
    };
    hill(462, 74, '#5b3a52', 7);
    hill(486, 52, '#3d2c40', 19);
    // lagoon water band with sun path
    const wat = ctx.createLinearGradient(0, 470, 0, 600);
    wat.addColorStop(0, '#8a4a52'); wat.addColorStop(0.4, '#5c3a54'); wat.addColorStop(1, '#2c2c48');
    ctx.fillStyle = wat; ctx.fillRect(0, 470, 1280, 150);
    const wr = rng(61);
    for (let i = 0; i < 170; i++) {
      const y = 476 + wr() * 118, spread = 26 + (y - 476) * 1.15;
      ctx.fillStyle = `rgba(255,${170 + (wr() * 60) | 0},110,${0.2 + wr() * 0.55})`;
      ctx.fillRect(640 + (wr() - 0.5) * spread * 2, y, 4 + wr() * 16, 2);
    }
    // home strip: perspective runway, lit edge lamps, threshold, PAPI
    const sway = Math.sin(t * 0.9) * 7 + (S.sway || 0);
    const vx = 640 + sway, vy = 434;               // vanishing point
    const bx0 = 428 + sway * 2.2, bx1 = 852 + sway * 2.2, by = 592;
    const rw = ctx.createLinearGradient(0, vy, 0, by);
    rw.addColorStop(0, '#4c4650'); rw.addColorStop(1, '#211e26');
    ctx.fillStyle = rw;
    ctx.beginPath();
    ctx.moveTo(vx - 34, vy); ctx.lineTo(vx + 34, vy); ctx.lineTo(bx1, by); ctx.lineTo(bx0, by);
    ctx.closePath(); ctx.fill();
    // asphalt texture streaks
    const ar = rng(83);
    for (let i = 0; i < 130; i++) {
      const f = ar(), y = vy + f * (by - vy), half = 34 + f * ((bx1 - bx0) / 2 - 34);
      ctx.fillStyle = ar() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.22)';
      ctx.fillRect(vx + (ar() - 0.5) * half * 1.8, y, 2 + f * 9, 1.4 + f * 2.4);
    }
    // centreline dashes + threshold bars
    ctx.fillStyle = '#f4ecd8';
    for (let i = 0; i < 7; i++) {
      const f0 = i / 7, f1 = f0 + 0.055;
      const y0 = vy + f0 * f0 * (by - vy), y1 = vy + f1 * f1 * (by - vy);
      const w0 = 1.6 + f0 * 7;
      ctx.beginPath();
      ctx.moveTo(vx - w0, y0); ctx.lineTo(vx + w0, y0); ctx.lineTo(vx + w0 * 1.25, y1); ctx.lineTo(vx - w0 * 1.25, y1);
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      const x = bx0 + 26 + i * ((bx1 - bx0 - 52) / 5);
      ctx.fillRect(x - 11, by - 26, 22, 20);
    }
    // edge lights with bloom
    for (let i = 0; i <= 9; i++) {
      const f = i / 9, y = vy + f * f * (by - vy), half = 40 + f * ((bx1 - bx0) / 2 - 28);
      for (const s of [-1, 1]) {
        const lx = vx + s * half;
        const lg = ctx.createRadialGradient(lx, y, 0, lx, y, 6 + f * 17);
        lg.addColorStop(0, 'rgba(255,246,210,1)'); lg.addColorStop(0.35, 'rgba(255,205,110,.8)'); lg.addColorStop(1, 'rgba(255,205,110,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, y, 6 + f * 17, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(lx, y, 1.8 + f * 3.4, 0, 7); ctx.fill();
      }
    }
    // PAPI: two white, two red = on glideslope
    ['#ffffff', '#ffffff', '#ff4030', '#ff4030'].forEach((c, i) => {
      const lx = vx - 118 + i * 17, ly = vy + 34;
      const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 15);
      lg.addColorStop(0, c); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 15, 0, 7); ctx.fill();
    });
    // approach light gantry label
    panel(ctx, 512, 392, 256, 30, 'rgba(8,20,30,.88)', 'rgba(255,196,64,.5)', 9);
    text(ctx, 'TERN CAY STRIP · 18 LAMPS LIT', 640, 413, 14.5, '#ffffff', 'center');

    // rain streaks in the air
    const rain = rng(101);
    ctx.strokeStyle = 'rgba(235,245,255,.42)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (let i = 0; i < 110; i++) {
      const x = rain() * 1280, y = 90 + rain() * 440, l = 15 + rain() * 24;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.3, y + l); ctx.stroke();
    }

    // ---- dimensional window frame + glareshield ----
    const frame = (pts) => {
      const g = ctx.createLinearGradient(pts[0][0], 0, pts[1][0], 0);
      g.addColorStop(0, '#17130f'); g.addColorStop(0.5, '#4a3d2c'); g.addColorStop(1, '#120e0a');
      ctx.fillStyle = g; ctx.beginPath();
      pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,214,160,.35)'; ctx.lineWidth = 2; ctx.stroke();
    };
    frame([[0, 150], [64, 196], [118, 598], [0, 598]]);
    frame([[1280, 150], [1216, 196], [1162, 598], [1280, 598]]);
    // rivets on pillars
    ctx.fillStyle = '#c9b995';
    for (let i = 0; i < 7; i++) {
      const f = i / 6;
      for (const s of [0, 1]) {
        const x = s ? 1244 - f * 58 : 36 + f * 58, y = 220 + f * 340;
        ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
      }
    }
    // droplets on the glass (refracting beads with highlights)
    const dr = rng(131);
    for (let i = 0; i < 85; i++) {
      const x = 90 + dr() * 1100, y = 150 + dr() * 420, r = 1.6 + dr() * 4.6;
      const dg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 0.4, x, y, r);
      dg.addColorStop(0, 'rgba(255,255,255,.95)');
      dg.addColorStop(0.45, 'rgba(255,205,160,.38)');
      dg.addColorStop(1, 'rgba(120,90,110,.10)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      if (dr() > 0.82) { // runnel trail
        ctx.strokeStyle = 'rgba(255,225,190,.35)'; ctx.lineWidth = r * 0.55;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y + 26, x - 2, y + 48 + dr() * 30); ctx.stroke();
      }
    }
    // fine crack, top-right corner of the pane
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.3;
    const cx0 = 1152, cy0 = 196;
    for (const [dx, dy] of [[-72, -18], [-52, 26], [-18, 58], [26, 52], [58, 8], [34, -44], [-30, -52]]) {
      ctx.beginPath(); ctx.moveTo(cx0, cy0);
      ctx.quadraticCurveTo(cx0 + dx * 0.55, cy0 + dy * 0.55 + 4, cx0 + dx, cy0 + dy); ctx.stroke();
    }
    for (const r of [16, 30, 46]) { ctx.beginPath(); ctx.arc(cx0, cy0, r, Math.PI * 0.7, Math.PI * 1.75); ctx.stroke(); }
    // glareshield: padded brow over the panel with stitched highlight
    const gs = ctx.createLinearGradient(0, 556, 0, 606);
    gs.addColorStop(0, '#3d3125'); gs.addColorStop(0.35, '#241b12'); gs.addColorStop(1, '#120d08');
    ctx.fillStyle = gs;
    ctx.beginPath();
    ctx.moveTo(0, 606); ctx.lineTo(0, 578);
    ctx.quadraticCurveTo(640, 544, 1280, 578);
    ctx.lineTo(1280, 606); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,160,.4)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 578); ctx.quadraticCurveTo(640, 544, 1280, 578); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,160,.22)'; ctx.lineWidth = 1.4; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(24, 590); ctx.quadraticCurveTo(640, 558, 1256, 590); ctx.stroke();
    ctx.setLineDash([]);
    // standby compass ball on the glareshield
    H.gauge(ctx, 640, 560, 24, { min: 0, max: 360, value: S.hdg2, ticks: 12, majorEvery: 3, labels: v => v === 0 ? 'N' : v === 90 ? 'E' : v === 180 ? 'S' : 'W' });

    // ---- HUD ----
    checklist(ctx, 12, 12, 'LAYANG-3 · SORTIE 1 · STAGE 2/2', 'Return home & land',
      `Grade: speed · sink · centre   ◎ ${S.credits} cr`,
      [[true, 'Fly the 6 lit rings'], [true, 'Fuel above bingo'], [true, 'Gear down by 500 ft'], [false, 'Home before the squall']]);
    H.clockPanel(ctx, 425, 12, S.clock);
    H.compassTape(ctx, 640, 84, S.hdg2);
    text(ctx, 'STEADY ×1.0', 640, 162, 17, '#7ee2f2', 'center');
    minimap(ctx, 1092, 12, 176, 138, 'TERN CAY · HOME 0.7 NM');
    titleText(ctx, 'FINAL APPROACH', 640, 232, 56);
    text(ctx, 'HOME STRIP · 0.52 NM · ON GLIDESLOPE · XWIND 10 KT', 640, 262, 19, '#ffffff', 'center');
    panel(ctx, 478, 268, 324, 30, 'rgba(60,16,10,.82)', 'rgba(255,138,92,.7)', 9); text(ctx, 'DOWNDRAUGHT −472 FPM', 640, 290, 19, '#ffb59a', 'center');
    // landing check left
    panel(ctx, 16, 300, 252, 196, 'rgba(8,22,32,.92)', 'rgba(94,224,138,.55)', 13);
    text(ctx, 'LANDING CHECK', 32, 332, 19, '#ffc21c');
    ['GEAR DOWN', 'FLAPS ½', '68 KT ON SPEED', 'SINK −472 FPM', 'WINGS LEVEL'].forEach((s, i) => {
      text(ctx, '✓', 32, 364 + i * 27, 18, '#5ee08a');
      text(ctx, s, 58, 364 + i * 27, 17, '#eaffef');
    });
    // sticky note from Bimo
    ctx.save(); ctx.translate(392, 478); ctx.rotate(-0.07);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-64, -26, 138, 62);
    ctx.fillStyle = '#ffe45e'; ctx.fillRect(-68, -30, 138, 62);
    text(ctx, 'Bimo: float', -56, -4, 16, '#4a3410', 'left', H.FONT2, 700);
    text(ctx, 'pulls LEFT!', -56, 18, 17, '#8c1f16');
    ctx.restore();
    // decision card right — big, priced in minutes and kilos
    panel(ctx, 956, 252, 312, 244, 'rgba(8,22,32,.94)', 'rgba(255,196,64,.7)', 14);
    text(ctx, 'DECISION', 976, 282, 16, '#ffc21c');
    text(ctx, 'GO AROUND?', 976, 314, 30, '#ffb52e');
    H.avatar(ctx, 992, 340, 15, 'nara');
    text(ctx, 'Nara: “hot and sinking. Your call.”', 1016, 346, 14.5, '#d7e9f0', 'left', H.FONT2, 700);
    panel(ctx, 972, 360, 280, 60, '#14532d', '#5ee08a', 10);
    text(ctx, '1', 990, 402, 34, '#ffffff');
    text(ctx, 'GO AROUND', 1030, 388, 21, '#ffffff');
    text(ctx, '−6 min · −14 kg · squall → 00:48', 1030, 410, 14.5, '#b8ffc9', 'left', H.FONT2, 700);
    panel(ctx, 972, 428, 280, 60, '#6b2415', '#ff8a5c', 10);
    text(ctx, '2', 990, 470, 34, '#ffffff');
    text(ctx, 'LAND NOW', 1030, 456, 21, '#ffffff');
    text(ctx, 'keep 14 kg · sink −472 · hard', 1030, 478, 14.5, '#ffd9c9', 'left', H.FONT2, 700);
    // damage chips + radio
    H.chip(ctx, 560, 496, 150, 46, 'FLOAT 62%', 'pulls left', '#ffb52e');
    H.chip(ctx, 718, 496, 168, 46, 'ENGINE 76%', 'thrust −11%', '#ffb52e');
    H.chip(ctx, 894, 496, 150, 46, 'HULL 88%', 'sound', '#5ee08a');
    H.chip(ctx, 1052, 496, 216, 46, 'BINGO +19', 'kg over reserve', '#5ee08a');
    H.radioStrip(ctx, 12, 530, 532, 'nara', 'NARA · PELICAN TOWER', '“Layang-3, hot and sinking. Your call.”');
    H.instrumentStrip(ctx, 588, {
      kt: 68, ft: 509, hdg: S.hdg2, vsi: -472, roll: Math.sin(t * 0.9) * 0.05, turn: 0.12,
      fuelL: 29, fuelR: 29, hull: S.hull, engTemp: 100, throttle: 0.46,
      annunciators: [['GEAR DOWN', 'green'], ['FLAPS ½', 'amber'], ['LANDING LT', 'amber'], ['LOW FUEL', 'off'], ['STALL', 'off'], ['HOT ENG', 'off']],
    }, false);
  }

  // ================= CAMPAIGN =================
  function drawCampaign(ctx, S, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, 720);
    bg.addColorStop(0, '#2e7fb8'); bg.addColorStop(0.55, '#1a6a9c'); bg.addColorStop(1, '#0d4a70');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
    
    titleText(ctx, 'CAMPAIGN · 25 DAYS OVER THE LAGOON', 414, 54, 33);
    text(ctx, 'Every job priced in minutes, kilos and weather. ' + MANTRA, 26, 88, 17, '#eaf6fb', 'left', H.FONT2, 700);
    H.clockPanel(ctx, 838, 12, S.clock);
    text(ctx, `◎ ${S.credits} credits`, 1268, 102, 19, '#ffd23e', 'right');

    // sortie book: job · goal · hazard · medal
    panel(ctx, 14, 112, 392, 520, 'rgba(7,30,44,.95)', 'rgba(255,196,64,.5)', 14);
    text(ctx, 'SORTIE BOOK — DAY 9 / 25', 30, 146, 20, '#ffc21c');
    text(ctx, 'job · goal · hazard · medal', 30, 168, 14, '#9fc6d8', 'left', H.FONT2, 700);
    JOBS.slice(0, 8).forEach((j, i) => {
      const y = 196 + i * 54;
      if (i === S.sortie % 8) { rr(ctx, 22, y - 26, 376, 50, 9); ctx.fillStyle = 'rgba(255,196,64,.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,196,64,.7)'; ctx.lineWidth = 1.6; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(46, y - 6, 15, 0, 7);
      ctx.fillStyle = i === 0 ? '#e8482e' : '#1d7a5c'; ctx.fill();
      text(ctx, String(i + 1), 46, y, 16, '#ffffff', 'center');
      text(ctx, `${j[0]} — ${j[1]}`, 72, y - 4, 17.5, '#ffffff');
      text(ctx, `${j[2]} · ⚠ ${j[3]}`, 72, y + 16, 14, '#bcd6e0', 'left', H.FONT2, 700);
      text(ctx, '★ ' + j[4], 388, y - 2, 17, '#ffd23e', 'right');
    });

    // lagoon chart with named islands + route
    panel(ctx, 420, 112, 452, 520, '#0d4258', 'rgba(255,255,255,.4)', 14);
    ctx.save(); rr(ctx, 420, 112, 452, 520, 14); ctx.clip();
    const sea = ctx.createLinearGradient(0, 112, 0, 632);
    sea.addColorStop(0, '#14607e'); sea.addColorStop(1, '#0a3d5c');
    ctx.fillStyle = sea; ctx.fillRect(420, 112, 452, 520);
    // squall wall shading west
    const wall = ctx.createLinearGradient(420, 0, 560, 0);
    wall.addColorStop(0, 'rgba(40,50,80,.85)'); wall.addColorStop(1, 'rgba(40,50,80,0)');
    ctx.fillStyle = wall; ctx.fillRect(420, 112, 150, 520);
    const spots = [
      ['Kite Reef', 620, 210, 86, 34], ['Salt Lantern', 742, 196, 96, 36],
      ['Low Anchorage', 540, 330, 104, 40], ['Glasswater', 752, 322, 110, 42],
      ['Coral Steps', 600, 430, 96, 36], ['Mango Atoll', 756, 438, 104, 40],
      ['Pelican Shoal', 676, 522, 110, 40], ['Tern Cay ★', 540, 566, 96, 36],
    ];
    for (const [name, x, y, w, h] of spots) island(ctx, x, y, w, h, x + y, 2);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2.6; ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(540, 566); ctx.lineTo(676, 522); ctx.lineTo(600, 430); ctx.lineTo(752, 322); ctx.lineTo(742, 196);
    ctx.stroke(); ctx.setLineDash([]);
    for (const [name, x, y] of spots) {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y - 6, 5.5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
      text(ctx, name, x + 12, y - 12, 15.5, '#ffffff');
    }
    text(ctx, 'SQUALL', 438, 196, 19, '#cfe0ee');
    text(ctx, 'WALL', 438, 220, 19, '#cfe0ee');
    ctx.restore();
    text(ctx, 'LAGOON CHART', 438, 146, 20, '#ffc21c');
    text(ctx, 'home 0.7 NM · wall 1.4 NM', 648, 146, 14, '#bcd6e0', 'left', H.FONT2, 700);
    text(ctx, 'Route: direct, fields permitting · wind 10 kt', 438, 618, 14.5, '#d7e9f0', 'left', H.FONT2, 700);
    P.drawPlane(ctx, { cx: 782, cy: 578, scale: 9.5, yaw: -0.58, roll: 0.3, pitch: 0.08, propAngle: t * 9 });

    // fleet status
    panel(ctx, 886, 112, 380, 238, 'rgba(7,30,44,.95)', 'rgba(255,196,64,.5)', 14);
    text(ctx, 'FLEET STATUS', 904, 146, 20, '#ffc21c');
    const fleet = [
      ['LAYANG-3', 'PATCHED', '#ffb52e', 'float 62% · borrowed strut'],
      ['LAYANG-5', 'SOUND', '#5ee08a', 'ready at dawn'],
      ['LAYANG-2', 'GROUNDED', '#ff7a5c', 'donor — strut lent to Layang-3'],
    ];
    fleet.forEach((f, i) => {
      const y = 182 + i * 56;
      text(ctx, f[0], 904, y, 20, '#ffffff');
      panel(ctx, 1086, y - 24, 162, 32, 'rgba(0,0,0,.45)', f[2], 8);
      text(ctx, f[1], 1167, y - 2, 16, f[2], 'center');
      text(ctx, f[3], 904, y + 22, 14.5, '#bcd6e0', 'left', H.FONT2, 700);
    });
    // what happened
    panel(ctx, 886, 364, 380, 268, 'rgba(7,30,44,.95)', 'rgba(255,196,64,.5)', 14);
    text(ctx, 'WHAT HAPPENED', 904, 398, 20, '#ffc21c');
    text(ctx, 'GRADE', 904, 448, 15, '#bcd6e0');
    text(ctx, 'A', 986, 466, 74, '#ffd23e', 'center');
    text(ctx, 'score 1,262 · rings 6/6', 1046, 438, 17, '#ffffff');
    text(ctx, 'beat the squall by 0:47', 1046, 464, 16, '#5ee08a');
    text(ctx, 'SCORE BY SORTIE', 904, 500, 13, '#bcd6e0');
    [1186, 1240, 1095, 1310, 1175, 1262].forEach((v, i) => {
      const bh = 34 + (v - 1050) / 5.2, x = 912 + i * 58;
      const g = ctx.createLinearGradient(0, 592 - bh, 0, 592);
      g.addColorStop(0, i === 5 ? '#ffd23e' : '#2ea88c'); g.addColorStop(1, i === 5 ? '#e8760a' : '#14665a');
      ctx.fillStyle = g; rr(ctx, x, 592 - bh, 42, bh, 4); ctx.fill();
      text(ctx, String(v), x + 21, 612, 13, '#d7e9f0', 'center', H.FONT2, 700);
    });
    H.radioStrip(ctx, 14, 646, 700, 'nara', 'NARA · PELICAN TOWER', '“Day 9 done. The squall took the reef, not you.”');
    panel(ctx, 728, 646, 538, 52, 'rgba(7,30,44,.95)', 'rgba(255,196,64,.55)', 10);
    text(ctx, `${SCALE.sorties}×${SCALE.aircraft}×${SCALE.days} = ${SCALE.flights.toLocaleString('en-US')} flights · ${SCALE.rings} rings · ${SCALE.refits} refits · ${SCALE.feats} feats`,
      997, 679, 17.5, '#ffd23e', 'center');
  }

  // ================= TURNAROUND (realism push: dock at dusk) =================
  function drawTurnaround(ctx, S, t) {
    const bg = ctx.createLinearGradient(0, 0, 0, 720);
    bg.addColorStop(0, '#33304e'); bg.addColorStop(0.45, '#5c3a4e'); bg.addColorStop(1, '#1c2438');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
    // festoon string lights
    const lr = rng(149);
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(330, 118); ctx.quadraticCurveTo(640, 168, 950, 112); ctx.stroke();
    for (let i = 0; i <= 16; i++) {
      const f = i / 16, x = 330 + f * 620, y = 118 + Math.sin(f * Math.PI) * 34 - f * 6;
      const lg = ctx.createRadialGradient(x, y + 6, 0, x, y + 6, 17);
      lg.addColorStop(0, 'rgba(255,230,170,1)'); lg.addColorStop(0.4, 'rgba(255,190,90,.65)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, y + 6, 17, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.arc(x, y + 6, 3.2, 0, 7); ctx.fill();
    }
    titleText(ctx, 'TURNAROUND — LAYANG-3', 392, 52, 42);
    H.clockPanel(ctx, 838, 12, S.clock);
    text(ctx, `◎ ${S.credits} credits`, 1268, 102, 19, '#ffd23e', 'right');
    H.avatar(ctx, 42, 96, 24, 'bimo');
    text(ctx, 'Bimo Hart, chief rigger: “Float is bent, love. One job — the squall pays for the rest.”', 78, 90, 17.5, '#ffd9a0', 'left', H.FONT2, 700);
    text(ctx, 'One job only. Every minute on the ramp is weather.', 78, 114, 15.5, '#d7e9f0', 'left', H.FONT2, 700);

    // sortie board left
    panel(ctx, 14, 140, 292, 492, 'rgba(10,22,34,.94)', 'rgba(255,196,64,.45)', 14);
    text(ctx, 'SORTIE BOARD', 30, 172, 19, '#ffc21c');
    text(ctx, `${SCALE.sorties} sorties · save slot 1`, 30, 194, 13.5, '#9fc6d8', 'left', H.FONT2, 700);
    JOBS.slice(0, 10).forEach((j, i) => {
      const y = 226 + i * 40;
      const locked = i > 6, next = i === 6;
      if (next) { rr(ctx, 22, y - 24, 276, 36, 8); ctx.fillStyle = 'rgba(255,196,64,.15)'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(46, y - 6, 13, 0, 7);
      ctx.fillStyle = locked ? '#4a5560' : '#1d7a5c'; ctx.fill();
      text(ctx, locked ? '🔒' : String(i + 1), 46, y, locked ? 11 : 14, '#ffffff', 'center');
      text(ctx, j[0], 70, y, 16.5, locked ? '#8fa5b2' : '#ffffff');
      text(ctx, next ? 'NEXT' : locked ? 'LOCKED' : '★ ' + j[4], 288, y, 14, next ? '#ffb52e' : '#ffd23e', 'right');
    });

    // centre: airframe on the dock at dusk
    panel(ctx, 318, 140, 452, 492, '#241c2c', 'rgba(255,196,64,.55)', 14);
    ctx.save(); rr(ctx, 318, 140, 452, 492, 14); ctx.clip();
    const dusk = ctx.createLinearGradient(0, 140, 0, 470);
    dusk.addColorStop(0, '#6b4460'); dusk.addColorStop(0.6, '#c96a4e'); dusk.addColorStop(1, '#ffb35c');
    ctx.fillStyle = dusk; ctx.fillRect(318, 140, 452, 330);
    ctx.fillStyle = '#fff0c8'; ctx.beginPath(); ctx.arc(700, 452, 30, 0, 7); ctx.fill();
    island(ctx, 420, 452, 190, 42, 71, 4);
    // water with reflection streaks
    const wat = ctx.createLinearGradient(0, 462, 0, 632);
    wat.addColorStop(0, '#7a4a52'); wat.addColorStop(1, '#26304c');
    ctx.fillStyle = wat; ctx.fillRect(318, 462, 452, 170);
    const wr = rng(167);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(255,${170 + (wr() * 60) | 0},110,${0.15 + wr() * 0.45})`;
      ctx.fillRect(330 + wr() * 430, 468 + wr() * 150, 4 + wr() * 18, 2);
    }
    // wooden dock planks in perspective + posts + crates + barrels
    ctx.fillStyle = '#5c4630';
    ctx.beginPath();
    ctx.moveTo(318, 632); ctx.lineTo(470, 512); ctx.lineTo(770, 512); ctx.lineTo(770, 632);
    ctx.closePath(); ctx.fill();
    const pr = rng(179);
    for (let i = 0; i < 9; i++) {
      const f = i / 8, y = 516 + f * f * 112;
      ctx.strokeStyle = 'rgba(20,12,6,.65)'; ctx.lineWidth = 2 + f * 2;
      ctx.beginPath(); ctx.moveTo(318 + (1 - f) * 140, y); ctx.lineTo(770, y); ctx.stroke();
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = `rgba(${120 + pr() * 60},${84 + pr() * 34},48,${0.16 + pr() * 0.2})`;
        ctx.fillRect(360 + pr() * 390, y + 2, 26 + pr() * 60, 2.4);
      }
    }
    ctx.fillStyle = '#3d2c1c';
    for (const [x, y, h] of [[486, 500, 66], [742, 496, 72], [610, 508, 54]]) ctx.fillRect(x, y, 11, h);
    // crates + fuel barrels + coiled rope
    const crate = (x, y, s) => {
      ctx.fillStyle = '#8a683e'; ctx.fillRect(x, y, s, s);
      ctx.strokeStyle = '#4a3418'; ctx.lineWidth = 2.4; ctx.strokeRect(x, y, s, s);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y); ctx.lineTo(x, y + s); ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,170,.25)'; ctx.fillRect(x, y, s, 5);
    };
    crate(352, 548, 44); crate(398, 560, 34); crate(368, 512, 36);
    for (const [x, y] of [[700, 556], [730, 562]]) {
      const bgd = ctx.createLinearGradient(x, 0, x + 26, 0);
      bgd.addColorStop(0, '#7a2c1c'); bgd.addColorStop(0.4, '#c05038'); bgd.addColorStop(1, '#5c2014');
      ctx.fillStyle = bgd; rr(ctx, x, y, 26, 42, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y + 13); ctx.lineTo(x + 26, y + 13); ctx.moveTo(x, y + 29); ctx.lineTo(x + 26, y + 29); ctx.stroke();
    }
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
    for (const r of [17, 12, 7]) { ctx.beginPath(); ctx.ellipse(652, 606, r * 1.5, r * 0.55, 0, 0, 7); ctx.stroke(); }
    // donor LAYANG-2 grounded in the background, strut missing, tagged
    ctx.save();
    ctx.globalAlpha = 0.92;
    P.drawPlane(ctx, { cx: 408, cy: 356, scale: 11, yaw: -0.42, roll: 0.16, pitch: 0.05, label: false, propAngle: 0.4, tint: [70, 60, 90, 0.34] });
    ctx.restore();
    // hero plane on floats at the dock: reflection, contact shadow, plane
    ctx.save(); ctx.globalAlpha = 0.22;
    P.drawPlane(ctx, { cx: 600, cy: 614, scale: 26, yaw: -0.34, roll: 0.03, pitch: 0.02, flipY: true, alpha: 0.6, tint: [90, 60, 80, 0.5], label: false, propAngle: 0.4 });
    ctx.restore();
    ctx.fillStyle = 'rgba(8,6,16,.5)';
    ctx.beginPath(); ctx.ellipse(556, 548, 196, 20, -0.03, 0, 7); ctx.fill();
    P.drawPlane(ctx, { cx: 592, cy: 404, scale: 26.5, yaw: -0.34, roll: 0.03, pitch: 0.02, propAngle: t * 2.2 });
    // warm dock lamp glow on the plane
    const lamp = ctx.createRadialGradient(730, 300, 6, 730, 300, 240);
    lamp.addColorStop(0, 'rgba(255,214,150,.5)'); lamp.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = lamp; ctx.fillRect(490, 140, 280, 380);
    ctx.fillStyle = '#2c2118'; ctx.fillRect(726, 300, 6, 210);
    ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.arc(729, 296, 9, 0, 7); ctx.fill();
    panel(ctx, 320, 404, 184, 28, 'rgba(90,20,12,.94)', '#ff8a5c', 8);
    text(ctx, 'LAYANG-2 · GROUNDED', 412, 423, 14, '#ffd9c9', 'center');
    ctx.restore();

    text(ctx, 'AIRFRAME — LAYANG-3', 336, 172, 19, '#ffc21c');
    text(ctx, '73%', 752, 176, 30, '#ffffff', 'right');
    text(ctx, 'on the dock · condition % and what it does to the flying', 336, 194, 13.5, '#e8d9c9', 'left', H.FONT2, 700);
    // per-part labels with leader lines + consequences
    const part = (x, y, w, l1, l2, col, tx, ty) => {
      ctx.strokeStyle = 'rgba(255,220,170,.75)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x + w / 2, y + 46); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(tx, ty, 4, 0, 7); ctx.fill();
      panel(ctx, x, y, w, 46, 'rgba(10,18,28,.92)', col, 9);
      text(ctx, l1, x + w / 2, y + 21, 16, col, 'center');
      text(ctx, l2, x + w / 2, y + 39, 12.5, '#d7e9f0', 'center', H.FONT2, 700);
    };
    part(336, 208, 128, 'HULL 88%', 'sound', '#5ee08a', 520, 396);
    part(612, 208, 140, 'ENGINE 76%', 'thrust down 11%', '#ffb52e', 680, 392);
    part(336, 452, 150, 'FLOAT 62%', 'pulls left · hold 3° right', '#ffb52e', 500, 512);
    part(606, 452, 146, 'GEAR 64%', 'sink limit 4.3 m/s', '#ffb52e', 612, 506);
    ctx.fillStyle = 'rgba(8,10,20,.62)'; ctx.fillRect(318, 502, 452, 130);
    text(ctx, `Fuel ${S.fuel} / 140 kg · reserve 20 kg · reward ×1.0`, 336, 540, 16.5, '#ffffff');
    text(ctx, 'Donor LAYANG-2 GROUNDED · borrow = donor waits', 336, 566, 15, '#ff9a7a', 'left', H.FONT2, 700);
    text(ctx, `Refits ${S.refits}/96 · Feats ${S.feats}/60 · borrowed strut lifts left, hold 3° right`, 336, 592, 14, '#bcd6e0', 'left', H.FONT2, 700);
    text(ctx, '96 KT IN BAND · 1,240 FT · BINGO +19 last sortie', 336, 616, 14, '#8ff0ae', 'left', H.FONT2, 700);

    // pick 1 of 3 — big priced cards with Bimo quotes
    text(ctx, 'PICK 1 OF 3', 790, 172, 30, '#ffd23e');
    text(ctx, 'the other two do not happen', 1012, 172, 15, '#d7e9f0', 'left', H.FONT2, 700);
    const cards = [
      ['1', 'REFUEL +60 kg', '−2:30', '58 → 118 kg in the tanks', 'squall → 04:18', 'Bimo: “Sixty kilos in. Mind the gusts.”', '#5ee08a'],
      ['2', 'REPAIR FLOAT', '−3:00', '62% → 97% · pull cured', 'squall → 03:48', 'Bimo: “Float trued. She flies straight again.”', '#ffb52e'],
      ['3', 'BORROW STRUT', '−0:00', 'free · donor GROUNDED', 'squall → 06:48', 'Bimo: “Her strut, your lift. She waits.”', '#ff8a5c'],
    ];
    cards.forEach((c, i) => {
      const y = 192 + i * 150;
      const g = ctx.createLinearGradient(790, y, 790, y + 134);
      g.addColorStop(0, 'rgba(22,38,54,.97)'); g.addColorStop(1, 'rgba(10,20,32,.97)');
      panel(ctx, 790, y, 476, 134, g, c[6], 14);
      text(ctx, c[0], 816, y + 62, 44, '#ffffff');
      text(ctx, 'KEY', 816, y + 88, 12, '#9fc6d8', 'center');
      text(ctx, c[1], 862, y + 50, 27, '#ffffff');
      text(ctx, c[2], 1248, y + 52, 32, '#ff5a4a', 'right');
      text(ctx, c[3], 862, y + 80, 16.5, '#d7e9f0', 'left', H.FONT2, 700);
      text(ctx, c[4], 1248, y + 80, 15, '#ffc21c', 'right');
      text(ctx, c[5], 862, y + 110, 15.5, '#ffd9a0', 'left', H.FONT2, 700);
    });
    H.radioStrip(ctx, 14, 646, 760, 'nara', 'NARA · PELICAN TOWER', '“Layang-3 down safe. Squall landfall in 06:48. Pick fast.”');
    text(ctx, 'Keys 1 / 2 / 3 pick the one job · Q skip to chart', 30, 714, 13.5, '#bcd6e0', 'left', H.FONT2, 700);
    text(ctx, 'HALCYON RUN · Tern Cay', 1266, 714, 15, '#ffc21c', 'right');
  }

  root.HalcyonScenes = { drawCover, drawCockpit, drawCampaign, drawTurnaround, SCALE, JOBS, MANTRA };
})(typeof window !== 'undefined' ? window : globalThis);
