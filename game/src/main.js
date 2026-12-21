// HALCYON RUN — playable offline loop:
// cover ring run (steer) -> final approach decision -> campaign -> turnaround pick.
'use strict';
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');            // 1..4 freezes a screen for screenshots
const state = {
  screen: 'cover', steer: 0, rings: 2, clock: 408, // 06:48 to landfall
  fuel: 58, floatPct: 62, credits: 2450, sortie: 1, auto: 7,
};
try {
  const saved = JSON.parse(localStorage.getItem('halcyon-run') || 'null');
  if (saved && !SHOT) Object.assign(state, saved);
} catch (e) { /* fresh save */ }
function save() { try { localStorage.setItem('halcyon-run', JSON.stringify(state)); } catch (e) {} }
function fmtClock(s) {
  s = Math.max(0, Math.round(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' +
         String(s % 60).padStart(2, '0');
}
function show(name) {
  state.screen = name;
  document.querySelectorAll('.screen').forEach(el =>
    el.classList.toggle('on', el.id === 's-' + name));
  save();
}
function paintClock() {
  document.querySelectorAll('[data-clock]').forEach(el =>
    el.textContent = fmtClock(state.clock));
}
function decide(goAround) {
  // Priced decision: go around costs 6 minutes and 14 kg, landing now keeps both.
  if (goAround) { state.clock -= 360; state.fuel -= 14; }
  show('campaign');
}
function pick(i) {
  // Pick 1 of 3 — the other two do not happen.
  if (i === 0) { state.clock -= 150; state.fuel += 60; }
  if (i === 1) { state.clock -= 180; state.floatPct = 97; }
  // i === 2 borrow strut: free, donor LAYANG-2 stays GROUNDED.
  state.sortie = Math.min(24, state.sortie + 1);
  state.rings = 2; state.auto = 7;
  show('cover');
}
document.addEventListener('keydown', e => {
  const k = e.key;
  if (state.screen === 'cover') {
    if (k === 'ArrowLeft') state.steer = Math.max(-1, state.steer - 0.25);
    if (k === 'ArrowRight') state.steer = Math.min(1, state.steer + 0.25);
    if (k === 'Enter' || k === ' ') {
      state.rings = Math.min(6, state.rings + 1);
      document.getElementById('ringProg').textContent = state.rings + ' / 6';
      if (state.rings >= 6) show('cockpit');
    }
  } else if (state.screen === 'cockpit') {
    if (k === '1') decide(true);
    if (k === '2') decide(false);
  } else if (state.screen === 'campaign') {
    if (k === 'Enter' || k === ' ' || k.toLowerCase() === 'q') show('turn');
  } else if (state.screen === 'turn') {
    if (k === '1' || k === '2' || k === '3') pick(Number(k) - 1);
    if (k.toLowerCase() === 'q') show('campaign');
  }
});
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-pick]');
  if (btn) pick(Number(btn.dataset.pick));
});

drawMinimap('mini1'); drawMinimap('mini2');
document.querySelectorAll('.strip').forEach(el => buildStrip(el, el.dataset.strip));
drawCockpit(); drawCampaign(); drawTurn(); buildLists();
paintClock();
const shotScreens = { '1': 'cover', '2': 'cockpit', '3': 'campaign', '4': 'turn' };
show(shotScreens[SHOT] || state.screen || 'cover');

if (SHOT) {
  Cover3D.frame(1.2, 0);                    // deterministic cover frame
} else {
  let last = performance.now();
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    state.clock = Math.max(0, state.clock - dt);
    if (state.screen === 'cover') {
      state.auto -= dt;
      if (state.auto <= 0) { state.auto = 7; decide(false); }  // AUTO picks LAND NOW
      Cover3D.frame(now / 1000, state.steer);
    }
    paintClock();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
console.log('HALCYON RUN scale', SCALE);    // 24x3x25=1800, 144 rings, 96 refits, 60 feats
