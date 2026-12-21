// HALCYON RUN — 2D scenes: minimap, instrument strip, cockpit, lagoon, dock.
'use strict';
function ctx2(id) { const c = document.getElementById(id); return c ? c.getContext('2d') : null; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x+r,y);
  g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r);
  g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

function drawMinimap(id) {
  const g = ctx2(id); if (!g) return;
  g.fillStyle = '#0b3d4a'; g.fillRect(0, 0, 352, 256);
  g.fillStyle = '#123f2e';
  [[70,60,52,26],[180,44,60,28],[290,66,54,26],[110,128,58,28],[240,122,62,30],
   [70,196,56,28],[200,192,64,30],[305,182,48,24]].forEach(([x,y,w,h]) => {
    g.beginPath(); g.ellipse(x, y, w/2, h/2, -0.35, 0, 7); g.fill();
    g.fillStyle = '#2e8b47'; g.beginPath();
    g.ellipse(x, y-3, w/2-6, h/2-5, -0.35, 0, 7); g.fill(); g.fillStyle = '#123f2e';
  });
  g.strokeStyle = '#ffc21c'; g.lineWidth = 4; g.setLineDash([10, 8]);
  g.beginPath(); g.moveTo(56, 214); g.lineTo(300, 40); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#fff'; g.lineWidth = 5;
  g.beginPath(); g.arc(56, 214, 13, 0, 7); g.stroke();
  g.fillStyle = '#ffc21c'; g.beginPath();
  g.moveTo(312, 18); g.lineTo(330, 48); g.lineTo(294, 48); g.closePath(); g.fill();
}

function gauge(g, x, y, r, label, value, frac, col) {
  g.fillStyle = '#17110a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#c98a3a'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = '#ffe9c4'; g.lineWidth = 2;
  for (let i = 0; i <= 10; i++) { const a = Math.PI*0.75 + i/10*Math.PI*1.5;
    g.beginPath(); g.moveTo(x+Math.cos(a)*(r-7), y+Math.sin(a)*(r-7));
    g.lineTo(x+Math.cos(a)*(r-13), y+Math.sin(a)*(r-13)); g.stroke(); }
  const a = Math.PI*0.75 + Math.min(1, Math.max(0, frac))*Math.PI*1.5;
  g.strokeStyle = col || '#ffc21c'; g.lineWidth = 4; g.beginPath();
  g.moveTo(x, y); g.lineTo(x+Math.cos(a)*(r-12), y+Math.sin(a)*(r-12)); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
  g.fillStyle = '#ffe9c4'; g.font = '700 10px sans-serif'; g.textAlign = 'center';
  g.fillText(label, x, y + r - 16);
  g.fillStyle = '#fff'; g.font = '900 15px sans-serif'; g.fillText(value, x, y + r - 3);
}
function attitude(g, x, y, r, bankDeg) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  g.translate(x, y); g.rotate(bankDeg * Math.PI / 180);
  g.fillStyle = '#3a9ad9'; g.fillRect(-r, -r, r*2, r);
  g.fillStyle = '#8a5a24'; g.fillRect(-r, 0, r*2, r);
  g.strokeStyle = '#fff'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); g.restore();
  g.strokeStyle = '#c98a3a'; g.lineWidth = 3;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.strokeStyle = '#ffc21c'; g.lineWidth = 4; g.beginPath();
  g.moveTo(x-22, y); g.lineTo(x-7, y); g.lineTo(x, y+6); g.lineTo(x+7, y);
  g.lineTo(x+22, y); g.stroke();
  g.fillStyle = '#17110a'; g.font = '700 10px sans-serif'; g.textAlign = 'center';
  g.fillText('ATTITUDE', x, y + r - 8);
}
function buildStrip(el, mode) {
  const cover = mode === 'cover';
  el.innerHTML =
    '<div class="tabs">' +
    ['GEAR ' + (cover ? 'UP' : 'DOWN'), 'FLAPS ' + (cover ? 'UP' : '½'),
     'LANDING LT', 'LOW FUEL', 'STALL', 'HOT ENG'].map((t, i) =>
      '<div class="tab' + (i < 3 ? ' lit' : '') + '">' + t + '</div>').join('') +
    '</div><div class="brand"><div class="a">INSTRUMENTS</div>' +
    '<div class="b"><span style="color:#37e08b">●</span> PANEL LIGHTS ON</div>' +
    '<div class="c">LAYANG-3</div></div>' +
    '<canvas width="760" height="112"></canvas>' +
    '<div class="throttle"><div class="t">THROTTLE ' + (cover ? '72%' : '46%') + '</div>' +
    '<div style="font-size:10px;font-weight:800;float:left;margin-top:14px">BEST<br>RANGE</div>' +
    '<div class="bar" style="margin-left:44px"><div class="knob" style="left:' +
    (cover ? '66%' : '40%') + '"></div></div></div>' +
    '<div class="footer">24 sorties × 3 aircraft × 25 days = 1,800 flights · 144 rings · ' +
    '96 refits · 60 feats · ' + (cover ? '96 KT IN BAND · 1,240 FT · BINGO +19'
                                       : '68 KT ON SPEED · SINK −472 FPM') + '</div>';
  const g = el.querySelector('canvas').getContext('2d');
  const y = 50, r = 46;
  gauge(g, 56, y, r, 'AIRSPEED', cover ? '96' : '68', cover ? 0.6 : 0.42);
  attitude(g, 168, y, r, cover ? 30 : 0);
  gauge(g, 280, y, r, 'ALT · FT', cover ? '1,240' : '509', cover ? 0.62 : 0.3);
  gauge(g, 392, y, r, 'TURN COORD', cover ? '30° R' : 'LEVEL', cover ? 0.68 : 0.5);
  gauge(g, 504, y, r, 'HEADING', cover ? '117°' : '001°', cover ? 0.33 : 0.5);
  gauge(g, 616, y, r, 'VERT SPEED', cover ? '0' : '−472', cover ? 0.5 : 0.24, '#ff8a70');
  gauge(g, 700, 30, 27, 'FUEL L', '29', 0.42);
  gauge(g, 700, 86, 27, 'HULL', '88%', 0.88, '#37e08b');
}

function drawCockpit() {
  const g = ctx2('cockpitBg'); if (!g) return;
  const sky = g.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#2c1e4a'); sky.addColorStop(0.45, '#7a3a5e');
  sky.addColorStop(0.72, '#e8763a'); sky.addColorStop(1, '#3a2418');
  g.fillStyle = sky; g.fillRect(0, 0, 1280, 720);
  g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(640, 470, 54, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,180,90,.35)'; g.beginPath(); g.arc(640, 470, 110, 0, 7); g.fill();
  // island silhouettes + sea
  g.fillStyle = '#241a3a';
  [[120,520,340,60],[900,512,420,70],[430,540,420,44]].forEach(([x,y,w,h]) => {
    g.beginPath(); g.ellipse(x+w/2, y, w/2, h/2, 0, 0, 7); g.fill(); });
  g.fillStyle = '#4a2c4e'; g.fillRect(0, 540, 1280, 180);
  g.fillStyle = 'rgba(255,170,90,.5)';
  for (let i = 0; i < 26; i++) g.fillRect(560 + (i*47)%170, 548 + i*6, 34 - i*0.6, 3);
  // runway in perspective with 18 lamps
  g.fillStyle = '#1c1c26'; g.beginPath();
  g.moveTo(596, 452); g.lineTo(684, 452); g.lineTo(790, 640); g.lineTo(490, 640);
  g.closePath(); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.setLineDash([16, 14]);
  g.beginPath(); g.moveTo(640, 458); g.lineTo(640, 636); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 9; i++) { const t = i/8, y = 456 + t*178, spread = 46 + t*104;
    g.fillStyle = '#ffd23c';
    g.beginPath(); g.arc(640-spread, y, 3+t*4, 0, 7); g.fill();
    g.beginPath(); g.arc(640+spread, y, 3+t*4, 0, 7); g.fill(); }
  // rain streaks + glass crack (no hands — clean realistic cockpit glass)
  g.strokeStyle = 'rgba(220,240,255,.4)'; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = (i*173)%1280, y = (i*97)%430;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x-9, y+34); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(880, 150); g.lineTo(918, 196); g.lineTo(906, 244);
  g.moveTo(918, 196); g.lineTo(962, 210); g.moveTo(918, 196); g.lineTo(884, 228);
  g.stroke();
  // canopy frame + glareshield
  g.strokeStyle = '#14100c'; g.lineWidth = 26;
  g.beginPath(); g.moveTo(30, 720); g.quadraticCurveTo(60, 240, 330, 60); g.stroke();
  g.beginPath(); g.moveTo(1250, 720); g.quadraticCurveTo(1220, 240, 950, 60); g.stroke();
  g.fillStyle = '#14100c'; g.fillRect(0, 588, 1280, 26);
}

function drawCampaign() {
  const g = ctx2('campBg'); if (!g) return;
  const grad = g.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#0d4a73'); grad.addColorStop(1, '#082f4d');
  g.fillStyle = grad; g.fillRect(0, 0, 1280, 720);
  // lagoon chart islands
  const m = ctx2('lagoon'); m.scale(2, 2);
  m.fillStyle = '#0d5a7d'; m.fillRect(0, 0, 430, 522);
  m.fillStyle = 'rgba(30,40,60,.55)';
  m.beginPath(); m.moveTo(0, 60); m.lineTo(96, 120); m.lineTo(70, 522);
  m.lineTo(0, 522); m.closePath(); m.fill();
  const isles = [[238,86,'Kite Reef'],[330,72,'Salt Lantern'],[168,196,'Low Anchorage'],
    [322,196,'Glasswater'],[196,322,'Coral Steps'],[330,318,'Mango Atoll'],
    [262,420,'Pelican Shoal'],[120,452,'Tern Cay']];
  m.strokeStyle = '#ffc21c'; m.lineWidth = 2.4; m.setLineDash([7, 6]);
  m.beginPath(); m.moveTo(120, 452);
  isles.slice().reverse().forEach(([x,y]) => m.lineTo(x, y)); m.stroke();
  m.setLineDash([]);
  isles.forEach(([x, y, name]) => {
    m.fillStyle = '#f2dfae'; m.beginPath(); m.ellipse(x, y+8, 62, 20, 0, 0, 7); m.fill();
    m.fillStyle = '#3d9e57'; m.beginPath(); m.ellipse(x, y, 58, 24, 0, 0, 7); m.fill();
    m.fillStyle = '#2e8b47'; m.beginPath(); m.ellipse(x, y-6, 44, 17, 0, 0, 7); m.fill();
    m.strokeStyle = '#14532d'; m.lineWidth = 3;
    [-26, 0, 26].forEach(dx => { m.beginPath(); m.moveTo(x+dx, y-8);
      m.quadraticCurveTo(x+dx+4, y-30, x+dx+10, y-38); m.stroke();
      m.beginPath(); m.moveTo(x+dx+10, y-38);
      m.quadraticCurveTo(x+dx-8, y-48, x+dx-18, y-40);
      m.moveTo(x+dx+10, y-38); m.quadraticCurveTo(x+dx+26, y-48, x+dx+34, y-38);
      m.stroke(); });
    m.fillStyle = '#fff'; m.font = '800 14px sans-serif'; m.textAlign = 'center';
    m.fillText(name, x, y - 52);
  });
  m.fillStyle = '#ffc21c'; m.font = '900 22px sans-serif'; m.textAlign = 'center';
  m.fillText('★', 120, 446);
  // little cream-orange plane parked at Tern Cay
  m.save(); m.translate(196, 470); m.rotate(-0.12);
  m.fillStyle = '#f7efdc'; m.beginPath(); m.ellipse(0, 0, 34, 8, 0, 0, 7); m.fill();
  m.fillStyle = '#f2762e'; m.fillRect(-40, -16, 12, 20);
  m.fillStyle = '#f7efdc'; m.save(); m.rotate(0.5); m.fillRect(-8, -34, 16, 62); m.restore();
  m.fillStyle = '#22384a'; m.font = '800 9px sans-serif'; m.fillText('LAYANG-3', 2, 3);
  m.restore();
  // score bars
  const b = ctx2('bars'); b.scale(2, 2);
  const scores = [1186, 1240, 1095, 1310, 1175, 1262];
  scores.forEach((s, i) => { const h = 34 + (s - 1050) / 260 * 44;
    b.fillStyle = i === 5 ? '#ffc21c' : '#1f9d6b';
    rr(b, 8 + i*62, 78 - h, 46, h, 7); b.fill();
    b.fillStyle = '#fff'; b.font = '800 13px sans-serif'; b.textAlign = 'center';
    b.fillText(String(s), 31 + i*62, 93); });
}

function drawTurn() {
  const g = ctx2('turnBg'); if (!g) return;
  const grad = g.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#4a2450'); grad.addColorStop(0.55, '#7a3a4e');
  grad.addColorStop(1, '#2c1830');
  g.fillStyle = grad; g.fillRect(0, 0, 1280, 720);
  // string lights
  g.strokeStyle = 'rgba(255,220,160,.6)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(300, 108); g.quadraticCurveTo(790, 176, 1280, 96); g.stroke();
  for (let i = 0; i <= 16; i++) { const t = i/16;
    const x = 300 + t*980, y = 108 + Math.sin(t*Math.PI)*52 - t*12;
    g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x, y+8, 4.5, 0, 7); g.fill(); }
  // dock scene inside airframe panel: cream-orange plane on island dock
  const d = ctx2('dock'); d.scale(2, 2);
  d.fillStyle = '#8a4a3a'; rr(d, 0, 0, 440, 215, 12); d.fill();
  const sea = d.createLinearGradient(0, 90, 0, 215);
  sea.addColorStop(0, '#e8763a'); sea.addColorStop(1, '#7a3a5e');
  d.fillStyle = sea; d.fillRect(0, 118, 440, 97);
  d.fillStyle = '#f2dfae'; d.beginPath(); d.ellipse(220, 168, 196, 40, 0, 0, 7); d.fill();
  d.fillStyle = '#3d9e57'; d.beginPath(); d.ellipse(220, 158, 186, 42, 0, 0, 7); d.fill();
  d.strokeStyle = '#14532d'; d.lineWidth = 4;
  [70, 360].forEach(x => { d.beginPath(); d.moveTo(x, 150);
    d.quadraticCurveTo(x+6, 108, x+16, 92); d.stroke();
    d.beginPath(); d.moveTo(x+16, 92); d.quadraticCurveTo(x-16, 76, x-34, 92);
    d.moveTo(x+16, 92); d.quadraticCurveTo(x+44, 74, x+58, 92); d.stroke(); });
  // aircraft side view: cream fuselage, orange tail + wing, float below
  d.save(); d.translate(222, 104);
  d.fillStyle = '#f7efdc'; d.beginPath(); d.ellipse(0, 0, 108, 21, -0.04, 0, 7); d.fill();
  d.fillStyle = '#f2762e'; d.fillRect(-104, -44, 20, 48);            // orange fin
  d.fillStyle = '#f7efdc'; d.fillRect(-104, -44, 20, 12);
  d.save(); d.rotate(0.42); d.fillStyle = '#f7efdc';
  rr(d, -16, -78, 34, 118, 14); d.fill();
  d.fillStyle = '#f2762e'; rr(d, -16, -78, 34, 30, 14); d.fill(); d.restore();
  d.fillStyle = '#2c4a63'; d.beginPath(); d.ellipse(52, -12, 26, 11, 0, 0, 7); d.fill();
  d.fillStyle = '#22384a'; d.font = '900 15px sans-serif'; d.textAlign = 'center';
  d.fillText('LAYANG-3', -6, 6);
  d.strokeStyle = '#22384a'; d.lineWidth = 5;
  d.beginPath(); d.moveTo(-40, 16); d.lineTo(-52, 52);
  d.moveTo(52, 16); d.lineTo(62, 52); d.stroke();
  d.fillStyle = '#efe0c4'; d.beginPath(); d.ellipse(4, 60, 92, 13, 0, 0, 7); d.fill();
  d.fillStyle = '#f2762e'; d.beginPath(); d.ellipse(84, 60, 18, 11, 0, 0, 7); d.fill();
  d.restore();
  // part chips over dock
  const chip = (x, y, w, title, sub, col) => {
    d.fillStyle = 'rgba(10,24,36,.94)'; rr(d, x, y, w, 44, 9); d.fill();
    d.strokeStyle = col; d.lineWidth = 2; rr(d, x, y, w, 44, 9); d.stroke();
    d.fillStyle = '#fff'; d.font = '900 16px sans-serif'; d.textAlign = 'center';
    d.fillText(title, x + w/2, y + 20);
    d.font = '700 12px sans-serif'; d.fillStyle = '#cfe3ee';
    d.fillText(sub, x + w/2, y + 37); };
  chip(18, 8, 150, 'HULL 88%', 'sound', '#37e08b');
  chip(272, 8, 150, 'ENGINE 76%', 'thrust down 11%', '#ffc21c');
  chip(96, 162, 150, 'FLOAT 62%', 'pulls left · hold 3° right', '#ff8a70');
  chip(258, 162, 150, 'GEAR 64%', 'sink limit 4.3 m/s', '#ffc21c');
  d.fillStyle = 'rgba(90,30,20,.95)'; rr(d, 6, 118, 168, 30, 8); d.fill();
  d.strokeStyle = '#ff8a70'; d.lineWidth = 2; rr(d, 6, 118, 168, 30, 8); d.stroke();
  d.fillStyle = '#ffb59d'; d.font = '900 14px sans-serif'; d.textAlign = 'center';
  d.fillText('LAYANG-2 · GROUNDED', 90, 138);
}

function buildLists() {
  const book = document.getElementById('sortieBook');
  book.innerHTML = SORTIE_DEFS.slice(0, 8).map((s, i) =>
    '<div style="display:flex;gap:10px;align-items:center;margin-top:6px;padding:5px 10px;' +
    'border-radius:10px;' + (i === 0 ? 'background:rgba(122,36,24,.85);border:2px solid #ff8a70'
                                     : 'background:rgba(255,255,255,.05)') + '">' +
    '<span style="background:' + (i === 0 ? '#e04a3a' : '#0a7a5c') + ';color:#fff;' +
    'font-weight:900;border-radius:50%;width:30px;height:30px;text-align:center;' +
    'line-height:30px;flex:none">' + (i + 1) + '</span>' +
    '<span style="flex:1"><b style="font-size:15px">' + s[0] + ' — ' + s[1] + '</b><br>' +
    '<span style="font-size:12px;color:#cfe3ee">' + s[2] + ' · ⚠ ' + s[3] + '</span></span>' +
    '<span class="gold" style="font-weight:900">★ ' + s[4] + '</span></div>').join('');
  const board = document.getElementById('sortieBoard');
  const rows = SORTIE_DEFS.slice(0, 6).map((s, i) =>
    '<div style="display:flex;gap:9px;align-items:center;margin-top:8px;font-weight:800;font-size:15px">' +
    '<span style="background:#0a7a5c;color:#fff;border-radius:50%;width:26px;height:26px;' +
    'text-align:center;line-height:26px;flex:none">' + (i + 1) + '</span>' +
    '<span style="flex:1">' + s[0] + '</span><span class="gold">★ ' + s[4] + '</span></div>').join('') +
    '<div style="display:flex;gap:9px;align-items:center;margin-top:8px;font-weight:900;' +
    'background:rgba(255,194,28,.16);border:2px solid #ffc21c;border-radius:9px;padding:4px 8px">' +
    '<span style="background:#0a7a5c;color:#fff;border-radius:50%;width:26px;height:26px;' +
    'text-align:center;line-height:26px">7</span><span style="flex:1">Night Mail</span>' +
    '<span class="gold" style="font-size:13px">NEXT</span></div>' +
    ['Storm Intercept', 'School Books', 'Generator Swap'].map(name =>
    '<div style="display:flex;gap:9px;align-items:center;margin-top:8px;font-weight:800;' +
    'font-size:15px;color:#9db4c2"><span style="background:#3a4a56;border-radius:50%;' +
    'width:26px;height:26px;text-align:center;line-height:26px">🔒</span>' +
    '<span style="flex:1">' + name + '</span><span style="font-size:12px">LOCKED</span></div>').join('');
  board.innerHTML = rows;
  document.getElementById('pickCards').innerHTML = PICKS.map((p, i) =>
    '<button data-pick="' + i + '" style="position:absolute;left:792px;top:' + (182 + i*148) +
    'px;width:474px;height:134px;text-align:left;background:rgba(6,32,48,.95);color:#fff;' +
    'border:2px solid rgba(140,220,240,.6);border-radius:14px;padding:12px 18px">' +
    '<span style="font-size:44px;font-weight:900;float:left;margin-right:16px">' + p.key + '</span>' +
    '<span style="float:right;color:#ff5a4a;font-size:34px;font-weight:900">' + p.cost + '</span>' +
    '<b style="font-size:27px">' + p.title + '</b><br>' +
    '<span style="font-size:15px;font-weight:700">' + p.line + '</span>' +
    '<span class="gold" style="float:right;font-weight:800;font-size:15px">' + p.squall + '</span><br>' +
    '<span style="font-size:14px;color:#cfe3ee">KEY&nbsp;&nbsp;' + p.quote + '</span></button>').join('');
}
