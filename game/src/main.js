// MONSOON POST — game loop and state machine.
// Campaign book -> ring flight (chase or cockpit) -> AUTO 7s decision ->
// bamboo-dock turnaround -> next sortie. Damage and the grounded donor
// persist between sorties and across visits via localStorage.

import { PAL, FONT, text, chip } from './ui.js';
import { W, H, drawDeltaWorld, drawRing, drawFloatplane, drawPlaneShadow, drawRainSlant } from './scene3d.js';
import { drawCover, drawCampaign, drawDock, decisionCards, instrumentStrip } from './screens.js';
import { drawCockpit } from './cockpit.js';
import { startAudio, setEngine, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const SHOT_T = 3.72; // frozen climax: lightning lit, rain mid-slant

const saved = (() => {
  try { return JSON.parse(localStorage.getItem('monsoon-post-v11')) || {}; }
  catch { return {}; }
})();

const state = {
  screen: shot === 'cover' ? 'cover'
    : shot === 'cockpit' ? 'cockpit'
    : shot === 'campaign' ? 'campaign'
    : shot === 'dock' ? 'dock' : 'campaign',
  t: 0,
  scroll: 0,
  sortie: saved.sortie ?? 24,
  score: saved.score ?? 91,
  parts: saved.parts ?? { FLOAT: 62, ENGINE: 78, GEAR: 71 },
  donorGrounded: saved.donorGrounded ?? true,
  plane: { x: 552, y: 318, bank: -0.3, speed: 96, throttle: 0.68 },
  ring: { x: 772, y: 282, z: 1 },
  ringsDone: 5,
  front: 47,
  auto: 7,
  autoFrac: 0.72,
  picked: null,
  view: 'chase',
  message: '',
  messageUntil: 0,
  keys: new Set(),
};

function save() {
  try {
    localStorage.setItem('monsoon-post-v11', JSON.stringify({
      sortie: state.sortie, score: state.score,
      parts: state.parts, donorGrounded: state.donorGrounded,
    }));
  } catch { /* private mode: fly unsaved */ }
}

function say(message, seconds = 3) {
  state.message = message;
  state.messageUntil = state.t + seconds;
}

function startFlight() {
  state.screen = 'flight';
  state.ringsDone = 0;
  state.front = 47;
  state.plane = { x: 520, y: 330, bank: 0, speed: 96, throttle: 0.68 };
  dealRing();
  say('Thread 6 rings in band 88-104 kt. The borrowed strut lifts left — hold right.');
}

function dealRing() {
  state.ring = {
    x: 430 + Math.random() * 420,
    y: 190 + Math.random() * 170,
    z: 1,
  };
}

function toDecision() {
  state.screen = 'decision';
  state.auto = 7;
  state.picked = null;
  sfx.decision();
}

function chooseLanding(goAround) {
  state.picked = goAround ? 'GO AROUND' : 'LAND NOW';
  if (goAround) {
    state.front = 41;
    state.score = Math.max(0, state.score - 4);
    say('Go around: front falls to 0:41, burned 14 kg. One more circuit.');
    sfx.miss();
    state.screen = 'flight';
    state.ringsDone = 5;
    dealRing();
  } else {
    say('Down on the lamps with 31 kg. Bingo margin +19 kg kept.');
    sfx.splash();
    state.screen = 'dock';
  }
  save();
}

function chooseTurnaround(pick) {
  if (pick === 0) {
    state.parts.GEAR = Math.min(100, state.parts.GEAR + 24);
    state.parts.FLOAT = Math.min(100, state.parts.FLOAT + 10);
    say('Fixed in 18 minutes. Gear leg true — the front is closer now.');
  } else if (pick === 1) {
    state.donorGrounded = true;
    state.parts.ENGINE = Math.min(100, state.parts.ENGINE + 6);
    say('Borrowed from MANTIS-1 again. She stays grounded; you lift left.');
  } else {
    state.parts.GEAR = Math.max(20, state.parts.GEAR - 12);
    state.parts.FLOAT = Math.max(20, state.parts.FLOAT - 8);
    say('Flew broken. The fault rides tomorrow, worse.');
  }
  sfx.click();
  state.sortie = state.sortie >= 24 ? 1 : state.sortie + 1;
  state.screen = 'campaign';
  save();
}

function update(dt) {
  state.t += dt;
  state.scroll += dt * (state.screen === 'flight' ? 60 : 8);
  const p = state.plane;

  if (state.screen === 'flight') {
    const left = state.keys.has('ArrowLeft') || state.keys.has('a');
    const right = state.keys.has('ArrowRight') || state.keys.has('d');
    const up = state.keys.has('ArrowUp') || state.keys.has('w');
    const down = state.keys.has('ArrowDown') || state.keys.has('s');
    // The borrowed strut lifts the left wing: a constant leftward pull
    // the pilot must hold against, exactly as Bima's note warns.
    p.x -= dt * 46;
    if (left) p.x -= dt * 330;
    if (right) p.x += dt * 330;
    if (up) p.y -= dt * 240;
    if (down) p.y += dt * 240;
    p.x = Math.max(210, Math.min(1050, p.x));
    p.y = Math.max(150, Math.min(500, p.y));
    const targetBank = left ? -0.52 : right ? 0.42 : -0.14;
    p.bank += (targetBank - p.bank) * Math.min(1, dt * 5);
    if (state.keys.has('Shift')) p.throttle = Math.min(1, p.throttle + dt * 0.5);
    if (state.keys.has('Control')) p.throttle = Math.max(0, p.throttle - dt * 0.5);
    p.speed += ((62 + p.throttle * 58) - p.speed) * Math.min(1, dt * 1.6);
    state.front = Math.max(0, state.front - dt);

    state.ring.z -= dt * (0.32 + p.speed / 420);
    if (state.ring.z <= 0) {
      const dx = p.x + 90 - state.ring.x;
      const dy = p.y - state.ring.y;
      const inBand = p.speed >= 88 && p.speed <= 104;
      if (Math.hypot(dx, dy) < 150 && inBand) {
        state.ringsDone += 1;
        state.score += 3;
        sfx.ring();
        say(`Ring ${state.ringsDone}/6 in band at ${Math.round(p.speed)} kt.`);
      } else {
        state.ringsDone += 1;
        state.score = Math.max(0, state.score - 2);
        sfx.miss();
        say(inBand ? 'Ring clipped — centre her up.' : `Out of band at ${Math.round(p.speed)} kt (88-104).`);
      }
      if (state.ringsDone >= 6) toDecision();
      else dealRing();
    }
    setEngine(p.throttle, 0.45);
  } else if (state.screen === 'decision') {
    state.auto -= dt;
    state.autoFrac = Math.max(0, state.auto / 7);
    if (state.auto <= 0) chooseLanding(false); // no pick = LAND NOW
    setEngine(0.55, 0.8);
  } else {
    setEngine(0.12, 0.25);
  }
}

function drawFlight(t) {
  drawDeltaWorld(ctx, t, state.scroll);
  const r = 40 + (1 - state.ring.z) * 170;
  drawRing(ctx, state.ring.x, state.ring.y, r, t);
  drawRing(ctx, 1080, 226, 36, t + 2, { flags: false });
  drawPlaneShadow(ctx, state.plane.x, 596, 1.35, state.plane.bank);
  drawFloatplane(ctx, state.plane.x, state.plane.y, 1.42, state.plane.bank, t, { borrowed: true });
  drawRainSlant(ctx, t, 130, 0.24);
  chip(ctx, 28, 26, `RING ${Math.min(6, state.ringsDone + 1)}/6 · FRONT 0:${String(Math.ceil(state.front)).padStart(2, '0')}`, PAL.amberHot);
  chip(ctx, 28, 62, `${Math.round(state.plane.speed)} KT ${state.plane.speed >= 88 && state.plane.speed <= 104 ? 'IN BAND' : 'OUT OF BAND'}`,
    state.plane.speed >= 88 && state.plane.speed <= 104 ? PAL.good : PAL.danger);
  text(ctx, '←→↑↓ steer · Shift/Ctrl throttle · C cockpit · strut lifts left', 640, 44, 16, '#ffe9c4',
    { align: 'center', weight: 700, shadow: true });
  instrumentStrip(ctx, { speed: Math.round(state.plane.speed), parts: state.parts });
}

function draw(t) {
  const view = {
    scroll: state.scroll, parts: state.parts,
    speed: Math.round(state.plane.speed), fuel: 38,
    bank: state.plane.bank, throttle: state.plane.throttle,
    autoFrac: state.autoFrac, picked: state.picked,
  };
  if (state.screen === 'cover') drawCover(ctx, t, view);
  else if (state.screen === 'cockpit') drawCockpit(ctx, t, view);
  else if (state.screen === 'campaign') {
    drawCampaign(ctx, t, view);
    if (!shot) text(ctx, 'ENTER or CLICK — fly sortie 24 · the front waits 0:47', 640, 640, 17, PAL.amberHot,
      { align: 'center', weight: 800, shadow: true });
  } else if (state.screen === 'dock') drawDock(ctx, t, view);
  else if (state.screen === 'flight') {
    if (state.view === 'cockpit') drawCockpit(ctx, t, view);
    else drawFlight(t);
  } else if (state.screen === 'decision') {
    drawDeltaWorld(ctx, t, state.scroll);
    drawRing(ctx, 772, 282, 188, t);
    drawPlaneShadow(ctx, 560, 592, 1.5, -0.3);
    drawFloatplane(ctx, 552, 318, 1.58, -0.3, t, { borrowed: true });
    drawRainSlant(ctx, t, 140, 0.26);
    text(ctx, 'MONSOON POST', 28, 56, 44, PAL.cream, { weight: 800, font: FONT.display, spacing: 2, shadow: true });
    chip(ctx, 1006, 26, `FRONT 0:${String(Math.ceil(state.front)).padStart(2, '0')} · AUTO ${Math.ceil(state.auto)}s`, PAL.danger);
    decisionCards(ctx, state.picked);
    instrumentStrip(ctx, view);
  }
  if (state.message && state.t < state.messageUntil && !shot) {
    const w = Math.min(900, state.message.length * 9.4 + 44);
    ctx.save();
    ctx.fillStyle = 'rgba(13,20,17,0.9)';
    ctx.beginPath();
    ctx.roundRect(640 - w / 2, 596, w, 38, 19);
    ctx.fill();
    ctx.strokeStyle = PAL.line; ctx.stroke();
    text(ctx, state.message, 640, 621, 16, PAL.cream, { align: 'center', weight: 600 });
    ctx.restore();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shot) {
    draw(SHOT_T);
  } else {
    update(dt);
    draw(state.t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('keydown', (event) => {
  startAudio();
  state.keys.add(event.key.length === 1 ? event.key.toLowerCase() : event.key);
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) event.preventDefault();
  if (event.key === 'Enter' && state.screen === 'campaign') startFlight();
  if ((event.key === 'c' || event.key === 'C') && state.screen === 'flight') {
    state.view = state.view === 'cockpit' ? 'chase' : 'cockpit';
  }
  if (state.screen === 'decision') {
    if (event.key === '1') chooseLanding(false);
    if (event.key === '2') chooseLanding(true);
  }
  if (state.screen === 'dock' && ['1', '2', '3'].includes(event.key)) {
    chooseTurnaround(Number(event.key) - 1);
  }
});
window.addEventListener('keyup', (event) => {
  state.keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
});

canvas.addEventListener('pointerdown', (event) => {
  startAudio();
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * W;
  const y = (event.clientY - rect.top) / rect.height * H;
  if (state.screen === 'campaign') startFlight();
  else if (state.screen === 'decision') {
    if (y > 500 && y < 640 && x > 348 && x < 644) chooseLanding(false);
    if (y > 500 && y < 640 && x > 660 && x < 956) chooseLanding(true);
  } else if (state.screen === 'dock') {
    for (let i = 0; i < 3; i++) {
      const cx = 252 + i * 272;
      if (x > cx && x < cx + 256 && y > 548 && y < 632) chooseTurnaround(i);
    }
  } else if (state.screen === 'flight') {
    // Click-steer: bank toward the pointer, climb or sink to its height.
    state.plane.x += (x - state.plane.x) * 0.35;
    state.plane.y += (y - state.plane.y) * 0.35;
  }
});
