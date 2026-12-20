// SALTWIND POST — main: campaign state, screens (flight / cockpit / campaign /
// debrief / refit shop), keyboard + mouse input, save, deterministic screenshot states.

import { SORTIES, AIRCRAFT, ISLANDS, REFITS, REFIT_SYSTEMS, FEATS, CREW, RADIO_LINES, SCALE_LINE, DAYS } from './data.js';
import {
  startFlight, stepFlight, decisionCard, applyDecision, turnaroundOptions,
  applyTurnaround, commitFlight, freshDamage, clockText, clamp,
} from './flight.js';
import { drawScene, panel, txt, bar, rr, INK, DIM, GOLD, TEAL, ROSE } from './render.js';
import {
  drawPFD, drawHSI, drawTape, drawGauge, drawDamagePanel, drawProfile,
  drawDecisionCard, drawTurnaround, drawRadioLog, wrapText,
} from './cockpit.js';
import { drawRouteMap, drawCalendar, drawAircraftCards, drawFeatGrid, drawRefitGrid, featUnlocked } from './campaign.js';
import { drawTraceGraph, drawGradeBlock, drawScoreTable, drawDecisionsRecap, drawDamageAndFeats, synthTrace } from './debrief.js';
import { initAudio, setEngine, silenceEngine, chime, toggleMute } from './audio.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.position = 'fixed';
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ---------- campaign state ----------
function freshCampaign() {
  return {
    day: 1, credits: 900, plane: 0, planesOwned: [0], refits: [],
    damage: freshDamage(), unlocked: 0, results: {},
    stats: { rings: 0, sorties: 0, frontWins: 0, softLandings: 0, onTime: 0, refitsOwned: 0, credits: 0, daysFlown: 0, cleanSorties: 0, decisions: 0 },
  };
}
function loadCampaign() {
  try {
    const raw = localStorage.getItem('saltwind-post-save');
    if (raw) return { ...freshCampaign(), ...JSON.parse(raw) };
  } catch { /* offline private mode: play unsaved */ }
  return freshCampaign();
}
function saveCampaign() {
  campaign.stats.refitsOwned = campaign.refits.length;
  try { localStorage.setItem('saltwind-post-save', JSON.stringify(campaign)); } catch { /* unsaved */ }
}

let campaign = loadCampaign();
let screen = 'campaign';           // campaign | turnaround | flight | cockpit | debrief | shop
let selectedSortie = Math.min(campaign.unlocked, SORTIES.length - 1);
let flight = null;
let decisionOpen = false;
let committed = false;
let newFeats = [];
let radioIndex = 0;
let shopCursor = 0;
let message = '';
const keys = new Set();
let clickZones = [];

// ---------- deterministic screenshot state (sortie 23, day 23, front 0:47) ----------
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) setupShotState(shot);

function setupShotState(kind) {
  campaign = freshCampaign();
  campaign.day = 23;
  campaign.credits = 4820;
  campaign.plane = 1;
  campaign.planesOwned = [0, 1];
  campaign.unlocked = 22;
  const tiers = { engine: 5, wing: 4, gear: 6, radio: 3, tank: 5, avionics: 4, hull: 5, prop: 6 };
  campaign.refits = REFITS.filter((r) => r.tier <= tiers[r.system]).map((r) => r.id);
  const grades = ['B', 'A', 'B', 'C', 'A', 'B', 'A', 'B', 'S', 'A', 'B', 'A', 'C', 'B', 'A', 'B', 'A', 'S', 'B', 'A', 'B', 'A'];
  grades.forEach((g, i) => {
    campaign.results[i] = { grade: g, score: 720 + ((i * 67) % 430), earned: 340 + i * 28, rings: 4 + (i % 3) };
  });
  campaign.stats = { rings: 121, sorties: 22, frontWins: 15, softLandings: 16, onTime: 17, refitsOwned: campaign.refits.length, credits: 9840, daysFlown: 22, cleanSorties: 7, decisions: 14 };
  campaign.damage = { engine: 82, wing: 74, gear: 91, radio: 63, fuelSys: 88, avionics: 95 };
  selectedSortie = 22;

  flight = startFlight(campaign, 22);
  flight.progress = 0.72;
  flight.lateral = -0.05;
  flight.alt = 1860; flight.vspeed = 340;
  flight.speed = 174; flight.throttle = 0.78;
  flight.heading = 118; flight.roll = 0.18; flight.pitch = 0.14;
  flight.fuel = 214;
  flight.frontMinutes = 47;
  flight.turbulence = 0.38;
  flight.damage = { ...campaign.damage };
  flight.rings.forEach((ring, i) => { ring.taken = i < 5 ? true : null; });
  flight.rings[5].lateral = 0.18; flight.rings[5].alt = 2050;
  flight.ringsHit = 5;
  flight.decisions = [
    { title: 'Turnaround (pick 1 of 3)', choice: 'Repair wing (58% → 100%)', minutes: 16, credits: 252, consequence: 'Tomas Rook rebuilt the spar cap at Pellmarsh; wing now 74% after front shear' },
    { title: 'Front decision', choice: 'Push through the front edge', minutes: 0, credits: 0, consequence: 'Kept the 0:47 clock; shear tore wing −12%, radio frayed to 63%' },
  ];
  flight.trace = synthTrace(flight);
  flight.score = 1186; flight.grade = 'A'; flight.earned = 1062;
  flight.softLanding = true; flight.onTime = true;
  newFeats = FEATS.filter((f) => ['rings-5', 'frontWins-4', 'decisions-4'].includes(f.id));

  if (kind === 'cover') {
    screen = 'flight'; decisionOpen = true;
    // Cover framing: ring 6/6 hangs whole in the open frame ahead of the nose.
    flight.rings[5].lateral = 0.24; flight.rings[5].alt = 2100;
  }
  else if (kind === 'cockpit') { screen = 'cockpit'; }
  else if (kind === 'campaign') { screen = 'campaign'; }
  else if (kind === 'debrief') {
    screen = 'debrief';
    flight.finished = true;
    flight.rings[5].taken = true; flight.ringsHit = 6;
    campaign.results[22] = { grade: 'A', score: 1186, earned: 1062, rings: 6 };
  }
}

// ---------- shared chrome ----------
function drawTopBar(t) {
  ctx.fillStyle = '#0d1424'; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 62, W, 2);
  txt(ctx, 'SALTWIND POST', 18, 8, 40, INK, 800);
  txt(ctx, 'mail flights over the salt archipelago · dusk season', 20, 48, 12.5, TEAL, 600);
  const sortie = flight ? flight.sortie : SORTIES[selectedSortie];
  const idx = flight ? flight.sortieIndex : selectedSortie;
  txt(ctx, `SORTIE ${idx + 1}/24 · ${sortie.name}`, 470, 12, 16, INK, 800);
  txt(ctx, `${ISLANDS[sortie.from].name} → ${ISLANDS[sortie.to].name} · ${sortie.km} km · ${sortie.cargo}`, 470, 34, 12.5, DIM, 600);
  const frontMin = flight ? flight.frontMinutes : DAYS[Math.min(campaign.day - 1, DAYS.length - 1)].frontMinutes;
  txt(ctx, 'FRONT', 952, 10, 11, ROSE, 800, 'center');
  txt(ctx, clockText(frontMin), 952, 24, 30, ROSE, 800, 'center');
  txt(ctx, `DAY ${campaign.day}/25`, 1052, 12, 16, INK, 800, 'center');
  txt(ctx, `${campaign.credits.toLocaleString()} cr`, 1052, 34, 14, GOLD, 800, 'center');
  txt(ctx, 'SCORE', 1186, 10, 11, TEAL, 800, 'center');
  const totalScore = Object.values(campaign.results).reduce((sum, r) => sum + r.score, 0);
  txt(ctx, (flight && flight.score ? flight.score : totalScore).toLocaleString(), 1186, 24, 26, TEAL, 800, 'center');
  void t;
}

function drawFooter(hint) {
  ctx.fillStyle = '#0d1424'; ctx.fillRect(0, H - 28, W, 28);
  txt(ctx, SCALE_LINE, 16, H - 21, 12.5, GOLD, 700);
  txt(ctx, hint, W - 16, H - 21, 12, DIM, 600, 'right');
}

function radioLines(wide = false) {
  const base = [RADIO_LINES[0], RADIO_LINES[2]];
  if (flight && flight.damage.radio < 75) base.push(RADIO_LINES[3]);
  else base.push(RADIO_LINES[radioIndex % RADIO_LINES.length]);
  return wide ? base.map((line) => `${line.split('. ')[0]}.`) : base;
}

// ---------- flight screen (also the cover) ----------
function drawFlightScreen(t) {
  // Cover composition: side panels narrowed so the flight scene breathes —
  // plane smaller and left of centre, ring whole ahead of its nose, front
  // wall with rain and lightning owning the open right of the frame.
  drawScene(ctx, 0, 64, W, 452, flight, t,
    { cover: true, planeScale: 0.97, planeX: 0.462, planeY: 0.495 });
  drawTopBar(t);

  drawDamagePanel(ctx, 16, 140, 264, 196, flight, true);
  drawRadioLog(ctx, 16, 342, 264, 112, radioLines(), flight.damage.radio < 50);

  if (decisionOpen) {
    drawDecisionCard(ctx, 904, 128, 360, decisionCard(flight), flight);
  }
  // Objective strip under the decision card / top-right when flying free.
  const oy = decisionOpen ? 388 : 128;
  const nextRing = flight.rings.findIndex((r) => r.taken === null) + 1;
  panel(ctx, 904, oy, 360, 74, 'OBJECTIVE');
  txt(ctx, nextRing > 0 ? `Thread ring ${nextRing}/6, then land at ${ISLANDS[flight.sortie.to].name}` : `All rings judged — land at ${ISLANDS[flight.sortie.to].name}`, 918, oy + 28, 13, INK, 700);
  txt(ctx, `Cargo: ${flight.sortie.cargo} · pay ${flight.sortie.pay.toLocaleString()} cr · rings so far ${flight.ringsHit}`, 918, oy + 49, 12, GOLD, 700);

  // Full glass-cockpit strip along the bottom.
  const sy = 516, sh = 176;
  ctx.fillStyle = '#0a101f'; ctx.fillRect(0, sy, W, sh);
  drawPFD(ctx, 16, sy + 8, 196, sh - 16, flight);
  drawTape(ctx, 220, sy + 8, 92, sh - 16, flight.speed, 'kt', 20, 'SPD');
  drawHSI(ctx, 320, sy + 8, 196, sh - 16, flight);
  drawTape(ctx, 524, sy + 8, 92, sh - 16, flight.alt, 'ft', 200, 'ALT');
  panel(ctx, 624, sy + 8, 292, sh - 16, 'ENGINE · FUEL');
  drawGauge(ctx, 684, sy + 72, 40, flight.throttle, 'RPM %', String(Math.round(flight.throttle * 100)), GOLD);
  drawGauge(ctx, 770, sy + 72, 40, flight.fuel / flight.stats.fuelCap, 'FUEL L', String(Math.round(flight.fuel)), TEAL);
  drawGauge(ctx, 856, sy + 72, 40, 0.55 + flight.throttle * 0.35, 'EGT °C', String(Math.round(620 + flight.throttle * 260)), ROSE);
  txt(ctx, 'THROTTLE', 638, sy + 132, 11, DIM, 700);
  bar(ctx, 712, sy + 134, 188, 10, flight.throttle, GOLD);

  panel(ctx, 924, sy + 8, 340, sh - 16, 'HUD');
  txt(ctx, `ALT ${Math.round(flight.alt).toLocaleString()} ft`, 940, sy + 34, 21, INK, 800);
  txt(ctx, `SPD ${Math.round(flight.speed)} kt`, 940, sy + 64, 21, INK, 800);
  txt(ctx, `HDG ${String(Math.round(flight.heading)).padStart(3, '0')}°`, 940, sy + 94, 21, INK, 800);
  txt(ctx, `RINGS ${flight.ringsHit}/6`, 1120, sy + 34, 17, GOLD, 800);
  txt(ctx, `FRONT ${clockText(flight.frontMinutes)}`, 1120, sy + 64, 17, ROSE, 800);
  txt(ctx, `ROUTE ${Math.round(flight.progress * 100)}%`, 1120, sy + 94, 17, TEAL, 800);
  bar(ctx, 940, sy + 128, 308, 10, flight.progress, TEAL);
  if (message) txt(ctx, message, 940, sy + 144, 12.5, GOLD, 700);

  drawFooter('↑↓ pitch · ←→ roll · +/− throttle · 1/2/3 decide · C cockpit · M mute');
}

// ---------- cockpit / turnaround screen ----------
function drawCockpitScreen(t) {
  ctx.fillStyle = '#0a101f'; ctx.fillRect(0, 0, W, H);
  drawTopBar(t);
  // Taller, deeper live window: destination strip + lamps ahead, front wall
  // and rain in the east, salt pans below, plane large between them.
  drawScene(ctx, 16, 76, 1248, 232, flight, t,
    { radius: 10, cockpit: true, planeScale: 1.65, planeX: 0.44 + flight.lateral * 0.1, planeY: 0.42 });
  panel(ctx, 16, 76, 392, 34);
  txt(ctx, `LIVE WINDOW — ${ISLANDS[flight.sortie.from].name.toUpperCase()} PANS, FRONT EAST`, 28, 86, 13, INK, 800);

  const ry = 316, rh = 174;
  drawPFD(ctx, 16, ry, 220, rh, flight);
  drawHSI(ctx, 246, ry, 220, rh, flight);
  drawTape(ctx, 476, ry, 88, rh, flight.speed, 'kt', 20, 'SPD');
  drawTape(ctx, 574, ry, 88, rh, flight.alt, 'ft', 200, 'ALT');
  panel(ctx, 672, ry, 216, rh, 'ENGINE · SYSTEMS');
  drawGauge(ctx, 726, ry + 54, 33, flight.throttle, 'RPM %', String(Math.round(flight.throttle * 100)), GOLD);
  drawGauge(ctx, 834, ry + 54, 33, flight.fuel / flight.stats.fuelCap, 'FUEL L', String(Math.round(flight.fuel)), TEAL);
  drawGauge(ctx, 726, ry + 128, 33, 0.55 + flight.throttle * 0.35, 'EGT °C', String(Math.round(620 + flight.throttle * 260)), ROSE);
  drawGauge(ctx, 834, ry + 128, 33, flight.damage.engine / 100, 'ENGINE %', String(flight.damage.engine), flight.damage.engine >= 75 ? TEAL : GOLD);
  drawDamagePanel(ctx, 898, ry, 366, rh, flight, false);

  drawTurnaround(ctx, 16, 498, 756, turnaroundOptions(flight), flight);
  drawRadioLog(ctx, 16, 624, 756, 68, radioLines(true).slice(0, 2), flight.damage.radio < 50);
  drawProfile(ctx, 788, 498, 476, 194, CREW.mechanic, CREW.mechanic.note, GOLD,
    ['Last job: wing spar cap rebuilt at Pellmarsh', 'Turnaround record: 11 min, refuel and go']);
  drawFooter('1/2/3 pick turnaround (pays minutes) · C back to flight · Esc campaign');
}

// ---------- campaign screen ----------
function drawCampaignScreen(t) {
  ctx.fillStyle = '#0a101f'; ctx.fillRect(0, 0, W, H);
  drawTopBar(t);
  drawRouteMap(ctx, 16, 76, 620, 300, campaign, selectedSortie);
  const sortie = SORTIES[selectedSortie];
  panel(ctx, 16, 384, 620, 72, `SELECTED — SORTIE ${selectedSortie + 1}/24 · ${sortie.name.toUpperCase()}`);
  txt(ctx, `${ISLANDS[sortie.from].name} → ${ISLANDS[sortie.to].name} · ${sortie.km} km`, 30, 412, 14, INK, 700);
  txt(ctx, `Front: ${sortie.front} · cargo ${sortie.cargo} · pay ${sortie.pay.toLocaleString()} cr`, 30, 433, 13, DIM, 600);
  txt(ctx, selectedSortie <= campaign.unlocked ? 'ENTER — turnaround, then fly' : `Locked — finish sortie ${sortie.unlock + 1} first`, 622, 412, 14, selectedSortie <= campaign.unlocked ? GOLD : ROSE, 800, 'right');

  const calH = drawCalendar(ctx, 648, 76, 616, campaign);
  drawAircraftCards(ctx, 648, 76 + calH + 8, 616, campaign, t);

  drawFeatGrid(ctx, 16, 464, 620, 228, campaign);
  drawRefitGrid(ctx, 648, 464, 616, 228, campaign);
  if (message) txt(ctx, message, 640, 66, 13, GOLD, 800, 'center');
  drawFooter('←→ sortie · A/S/D plane · R shop · ENTER fly · N new campaign');
}

// ---------- debrief screen ----------
function drawDebriefScreen(t) {
  ctx.fillStyle = '#0a101f'; ctx.fillRect(0, 0, W, H);
  drawTopBar(t);
  txt(ctx, 'WHAT HAPPENED', 16, 70, 26, INK, 800);
  txt(ctx, `Sortie ${flight.sortieIndex + 1}/24 · ${flight.sortie.name} · ${ISLANDS[flight.sortie.from].name} → ${ISLANDS[flight.sortie.to].name} · front clock held at ${clockText(flight.frontMinutes)}`, 300, 78, 14, DIM, 600);
  drawGradeBlock(ctx, 16, 104, 250, 264, flight, campaign);
  drawTraceGraph(ctx, 278, 104, 560, 264, flight);
  drawScoreTable(ctx, 850, 104, 414, 264, campaign, flight.sortieIndex);
  drawDecisionsRecap(ctx, 16, 380, 620, 178, flight);
  drawDamageAndFeats(ctx, 648, 380, 616, 178, flight, campaign, newFeats);
  panel(ctx, 16, 570, 760, 122, 'NEXT');
  const next = SORTIES[Math.min(SORTIES.length - 1, flight.sortieIndex + 1)];
  wrapText(ctx, flight.sortieIndex >= 23 ? 'The Salt Charter is delivered. Campaign complete — free-fly any sortie.' :
    `Sortie ${flight.sortieIndex + 2}/24 · ${next.name} — ${ISLANDS[next.from].name} → ${ISLANDS[next.to].name} · ${next.km} km · pay ${next.pay.toLocaleString()} cr`,
    30, 600, 728, 15, INK, 19);
  wrapText(ctx, `${CREW.radio.name} (${CREW.radio.role}): “${RADIO_LINES[2]}”`, 30, 626, 730, 13, TEAL, 17);
  txt(ctx, 'ENTER — back to campaign map · R — refit shop before the next leg', 30, 660, 13, GOLD, 700);
  drawProfile(ctx, 788, 570, 476, 122, CREW.mechanic, 'Wing spar sound. Radio aerial frayed — mind the static past Sefra.', GOLD);
  drawFooter('ENTER campaign · R refit shop');
  void t;
}

// ---------- refit shop ----------
function drawShopScreen(t) {
  ctx.fillStyle = '#0a101f'; ctx.fillRect(0, 0, W, H);
  drawTopBar(t);
  txt(ctx, 'REFIT SHOP — 96 refits, 8 systems × 12 tiers', 16, 74, 24, INK, 800);
  txt(ctx, `${campaign.credits.toLocaleString()} cr · owned ${campaign.refits.length}/96 · higher tier replaces lower`, 1264, 80, 14, GOLD, 700, 'right');
  const labelW = 92, cellW = (W - labelW - 40) / 12, rowH = 52;
  REFIT_SYSTEMS.forEach((sys, r) => {
    const ry = 118 + r * rowH;
    txt(ctx, sys.label, 16, ry + 8, 15, TEAL, 800);
    txt(ctx, `+${sys.unit}`, 16, ry + 28, 11, DIM, 600);
    for (let tier = 1; tier <= 12; tier++) {
      const idx = REFITS.findIndex((rf) => rf.system === sys.key && rf.tier === tier);
      const refit = REFITS[idx];
      const owned = campaign.refits.includes(refit.id);
      const cx = labelW + 16 + (tier - 1) * cellW;
      ctx.fillStyle = owned ? 'rgba(127,212,193,0.4)' : idx === shopCursor ? 'rgba(242,176,78,0.35)' : 'rgba(255,255,255,0.06)';
      rr(ctx, cx, ry, cellW - 5, rowH - 8, 7); ctx.fill();
      if (idx === shopCursor) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.stroke(); }
      txt(ctx, `T${tier}`, cx + (cellW - 5) / 2, ry + 5, 13, owned ? '#0d1424' : INK, 800, 'center');
      txt(ctx, owned ? 'owned' : `${refit.price} cr`, cx + (cellW - 5) / 2, ry + 24, 10.5, owned ? '#0d1424' : DIM, 700, 'center');
      clickZones.push({ x: cx, y: ry, w: cellW - 5, h: rowH - 8, action: () => { shopCursor = idx; buyRefit(); } });
    }
  });
  const sel = REFITS[shopCursor];
  panel(ctx, 16, 548, 1248, 104, 'SELECTED REFIT');
  txt(ctx, sel.name, 32, 580, 22, INK, 800);
  txt(ctx, `Effect: +${sel.value} ${sel.unit} (${sel.effect}) · price ${sel.price.toLocaleString()} cr · ${campaign.refits.includes(sel.id) ? 'already owned' : 'ENTER or click to buy'}`, 32, 612, 15, TEAL, 700);
  if (message) txt(ctx, message, 1248, 580, 14, GOLD, 800, 'right');
  drawFooter('←→↑↓ choose · ENTER buy · Esc back');
  void t;
}

function buyRefit() {
  const refit = REFITS[shopCursor];
  if (campaign.refits.includes(refit.id)) { message = 'Already fitted.'; return; }
  if (campaign.credits < refit.price) { message = 'Not enough credits — fly another sortie.'; chime('bad'); return; }
  campaign.credits -= refit.price;
  campaign.refits.push(refit.id);
  message = `${refit.name} fitted by ${CREW.mechanic.name}.`;
  chime('buy');
  saveCampaign();
}

// ---------- flow ----------
function beginSortie() {
  if (selectedSortie > campaign.unlocked) { message = 'That sortie is locked.'; return; }
  flight = startFlight(campaign, selectedSortie);
  committed = false;
  decisionOpen = false;
  screen = 'turnaround';
  statusEl.textContent = `Turnaround before sortie ${selectedSortie + 1}. Pick 1 of 3 services, paid in front-clock minutes.`;
}

function finishToDebrief() {
  const before = new Set(FEATS.filter((f) => featUnlocked(f, campaign)).map((f) => f.id));
  if (!committed) {
    commitFlight(campaign, flight);
    committed = true;
    saveCampaign();
  }
  newFeats = FEATS.filter((f) => featUnlocked(f, campaign) && !before.has(f.id));
  screen = 'debrief';
  silenceEngine();
  chime('buy');
  statusEl.textContent = `Sortie complete. Grade ${flight.grade}, score ${flight.score}, earned ${flight.earned} credits.`;
}

function chooseOption(i) {
  if (screen === 'turnaround') {
    const opt = applyTurnaround(flight, campaign, i);
    message = `${opt.name}: −${opt.minutes} min, −${opt.credits} cr.`;
    screen = 'flight';
    saveCampaign();
  } else if (screen === 'flight' && decisionOpen) {
    message = applyDecision(flight, campaign, i);
    decisionOpen = false;
    saveCampaign();
  }
}

window.addEventListener('keydown', (e) => {
  initAudio();
  const k = e.key;
  keys.add(k.toLowerCase());
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) e.preventDefault();
  if (k === 'm' || k === 'M') { message = toggleMute() ? 'Sound muted.' : 'Sound on.'; return; }

  if (screen === 'campaign') {
    if (k === 'ArrowLeft') selectedSortie = clamp(selectedSortie - 1, 0, SORTIES.length - 1);
    if (k === 'ArrowRight') selectedSortie = clamp(selectedSortie + 1, 0, SORTIES.length - 1);
    if (k === 'Enter') beginSortie();
    if (k === 'r' || k === 'R') screen = 'shop';
    if (k === 'n' || k === 'N') { campaign = freshCampaign(); selectedSortie = 0; flight = null; saveCampaign(); message = 'New campaign, day 1.'; }
    const planeKeys = { a: 0, s: 1, d: 2 };
    if (k.toLowerCase() in planeKeys) {
      const i = planeKeys[k.toLowerCase()];
      if (campaign.planesOwned.includes(i)) { campaign.plane = i; message = `Flying the ${AIRCRAFT[i].name}.`; }
      else if (campaign.credits >= AIRCRAFT[i].price) {
        campaign.credits -= AIRCRAFT[i].price;
        campaign.planesOwned.push(i); campaign.plane = i;
        message = `${AIRCRAFT[i].name} is yours.`;
      } else message = `${AIRCRAFT[i].name} costs ${AIRCRAFT[i].price.toLocaleString()} cr.`;
      saveCampaign();
    }
  } else if (screen === 'turnaround' || screen === 'cockpit') {
    if (['1', '2', '3'].includes(k)) chooseOption(Number(k) - 1);
    if ((k === 'c' || k === 'C') && screen === 'cockpit') screen = 'flight';
    if (k === 'Escape') { screen = 'campaign'; silenceEngine(); }
  } else if (screen === 'flight') {
    if (decisionOpen && ['1', '2', '3'].includes(k)) chooseOption(Number(k) - 1);
    if (k === 'c' || k === 'C') screen = 'cockpit';
    if (k === 'Escape') { screen = 'campaign'; silenceEngine(); }
  } else if (screen === 'debrief') {
    if (k === 'Enter') screen = 'campaign';
    if (k === 'r' || k === 'R') screen = 'shop';
  } else if (screen === 'shop') {
    if (k === 'ArrowRight') shopCursor = clamp(shopCursor + 1, 0, REFITS.length - 1);
    if (k === 'ArrowLeft') shopCursor = clamp(shopCursor - 1, 0, REFITS.length - 1);
    if (k === 'ArrowDown') shopCursor = clamp(shopCursor + 12, 0, REFITS.length - 1);
    if (k === 'ArrowUp') shopCursor = clamp(shopCursor - 12, 0, REFITS.length - 1);
    if (k === 'Enter') buyRefit();
    if (k === 'Escape') screen = flight && flight.finished ? 'debrief' : 'campaign';
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) / rect.width * W;
  const my = (e.clientY - rect.top) / rect.height * H;
  for (const zone of clickZones) {
    if (mx >= zone.x && mx <= zone.x + zone.w && my >= zone.y && my <= zone.y + zone.h) { zone.action(); return; }
  }
  if (screen === 'campaign') beginSortie();
  else if (screen === 'debrief') screen = 'campaign';
});

// ---------- main loop ----------
let last = performance.now();
let radioTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = shot ? 12.4 : now / 1000;
  clickZones = [];

  if (!shot && screen === 'flight' && flight && !decisionOpen) {
    const input = {
      pitch: (keys.has('arrowup') ? 1 : 0) - (keys.has('arrowdown') ? 1 : 0),
      roll: (keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0),
      throttle: (keys.has('+') || keys.has('=') ? 1 : 0) - (keys.has('-') || keys.has('_') ? 1 : 0),
    };
    const ringsBefore = flight.ringsHit;
    const takenBefore = flight.rings.filter((r) => r.taken !== null).length;
    stepFlight(flight, input, dt);
    const takenAfter = flight.rings.filter((r) => r.taken !== null).length;
    if (takenAfter > takenBefore) {
      if (flight.ringsHit > ringsBefore) { message = `Ring ${takenAfter}/6 threaded. ${CREW.radio.name}: “Clean through.”`; chime('ring'); }
      else { message = `Ring ${takenAfter}/6 missed.`; chime('bad'); }
    }
    if (!flight.decisionOffered && flight.progress >= 0.45) {
      flight.decisionOffered = true;
      decisionOpen = true;
      statusEl.textContent = 'Front decision: press 1, 2 or 3. Each choice has a price.';
    }
    radioTimer += dt;
    if (radioTimer > 14) { radioTimer = 0; radioIndex += 1; }
    setEngine(flight.throttle, flight.speed, flight.turbulence);
    if (flight.finished) finishToDebrief();
  }

  ctx.fillStyle = '#0a101f'; ctx.fillRect(0, 0, W, H);
  if (screen === 'flight') drawFlightScreen(t);
  else if (screen === 'cockpit' || screen === 'turnaround') drawCockpitScreen(t);
  else if (screen === 'campaign') drawCampaignScreen(t);
  else if (screen === 'debrief') drawDebriefScreen(t);
  else if (screen === 'shop') drawShopScreen(t);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
statusEl.textContent = 'SALTWIND POST campaign map. Arrow keys choose a sortie, Enter to fly.';
