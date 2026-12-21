// MONSOON POST — campaign loop: pick a job, thread six rings against the
// rain front, decide in 7 seconds, turn around at the dock, fly again.
// Damage and the grounded donor persist between sorties and in localStorage.
import { drawCover, drawCockpit, drawCampaign, drawDock, drawFlight, W, H } from './scenes.js';
import { startAudio, setEngine, ringChime, decisionAlarm, dockClank, thunder } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) { // clean 1280x720 frame for the maker's screenshots
  document.getElementById('help').style.display = 'none';
  document.body.style.display = 'block';
}
const save = JSON.parse(localStorage.getItem('monsoon-post') || '{}');
const game = {
  scene: shot ? ['cover', 'cockpit', 'campaign', 'dock'][Number(shot) - 1] : 'campaign',
  sortie: save.sortie || 24, score: save.score || 0,
  damage: save.damage || { strut: 'borrowed', float: 'dented', prop: 'nicked', radio: 'crackles' },
  donorGrounded: save.donorGrounded !== false,
  px: 640, py: 330, bank: 0, speed: 96, alt: 1240, fuel: 38,
  rings: [], ringDone: 0, frontSec: 47, decision: 0, throttle: .62,
  keys: {}, last: performance.now(), t: shot ? 2.4 : 0,
};
function persist() {
  localStorage.setItem('monsoon-post', JSON.stringify({
    sortie: game.sortie, score: game.score,
    damage: game.damage, donorGrounded: game.donorGrounded,
  }));
}
function spawnRings() {
  game.rings = Array.from({ length: 6 }, (_, i) => ({
    x: 640 + Math.sin(i * 1.7) * 210, y: 270 + Math.cos(i * 2.3) * 70,
    z: 1 - i * .16, passed: false,
  }));
  game.ringDone = 0; game.frontSec = 47; game.fuel = 38;
  game.speed = 96; game.alt = 1240; game.decision = 0;
}
function startSortie() { spawnRings(); game.scene = 'flight'; }
function land(goAround) {
  game.score += goAround ? 40 : 92;
  if (goAround) game.fuel = Math.max(0, game.fuel - 31);
  game.scene = 'dock'; dockClank(); persist();
}
function turnaround(choice) {
  if (choice === 0) { game.damage.strut = 'new'; game.frontSec = 20; }
  if (choice === 1) { game.damage.strut = 'borrowed-true'; game.donorGrounded = true; }
  if (choice === 2) { game.damage.strut = 'borrowed'; }
  game.sortie = game.sortie >= 24 ? 1 : game.sortie + 1;
  persist(); game.scene = 'campaign';
}
function update(dt) {
  game.t += dt;
  const k = game.keys;
  if (game.scene === 'flight') {
    if (k.ArrowLeft || k.a) game.bank = Math.max(-.5, game.bank - dt * 1.4);
    if (k.ArrowRight || k.d) game.bank = Math.min(.5, game.bank + dt * 1.4);
    if (!k.ArrowLeft && !k.ArrowRight) game.bank *= Math.pow(.4, dt);
    game.px += game.bank * 520 * dt;
    game.px = Math.max(180, Math.min(1100, game.px));
    if (k.ArrowUp) { game.alt += 260 * dt; game.py -= 90 * dt; }
    if (k.ArrowDown) { game.alt -= 260 * dt; game.py += 90 * dt; }
    game.py = Math.max(190, Math.min(430, game.py));
    game.alt = Math.max(300, Math.min(3200, game.alt));
    if (k.w) game.throttle = Math.min(1, game.throttle + dt * .5);
    if (k.s) game.throttle = Math.max(0, game.throttle - dt * .5);
    const target = 58 + game.throttle * 74 - (game.damage.prop === 'nicked' ? 3 : 0);
    game.speed += (target - game.speed) * dt * .8;
    game.fuel = Math.max(0, game.fuel - dt * (0.55 + game.throttle * .8));
    game.frontSec = Math.max(0, game.frontSec - dt);
    if (Math.random() < dt * .05) thunder();
    for (const ring of game.rings) {
      ring.z -= dt * .11 * (game.speed / 96);
      if (!ring.passed && ring.z <= .04) {
        ring.passed = true; game.ringDone++;
        const dx = Math.abs(game.px - ring.x), dy = Math.abs(game.py - ring.y);
        const inBand = Math.abs(game.speed - 96) <= 8;
        if (dx < 150 && dy < 130 && inBand) { game.score += 25; ringChime(); }
        else if (dx < 220 && dy < 190) { game.score += 10; ringChime(); }
      }
    }
    if (game.ringDone >= 6 && !game.decision) { game.decision = 7; decisionAlarm(); }
    if (game.decision > 0) {
      game.decision -= dt;
      if (game.decision <= 0) land(false); // AUTO lands when the clock runs out
    }
  }
  setEngine(game.throttle, game.scene === 'flight');
}
function clock() {
  const s = Math.max(0, Math.ceil(game.frontSec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function draw() {
  const t = game.t;
  if (game.scene === 'cover') drawCover(c, t);
  else if (game.scene === 'cockpit') drawCockpit(c, t);
  else if (game.scene === 'campaign') drawCampaign(c, t);
  else if (game.scene === 'dock') drawDock(c, t);
  else drawFlight(c, t, { ...game, clock: clock() });
}
function frame(now) {
  const dt = Math.min(.05, (now - game.last) / 1000);
  game.last = now;
  if (!shot) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

addEventListener('keydown', (e) => {
  startAudio();
  game.keys[e.key] = true;
  if (game.scene === 'campaign' && (e.key === 'Enter' || e.key === ' ')) startSortie();
  if (game.scene === 'flight' && game.decision > 0) {
    if (e.key === '1') land(false);
    if (e.key === '2') land(true);
  }
  if (game.scene === 'dock' && ['1', '2', '3'].includes(e.key)) turnaround(Number(e.key) - 1);
  if (e.key === 'c' && game.scene === 'flight') game.scene = 'cockpit';
  if (e.key === 'v' && game.scene === 'cockpit') game.scene = 'flight';
});
addEventListener('keyup', (e) => { game.keys[e.key] = false; });
canvas.addEventListener('pointerdown', (e) => {
  startAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (game.scene === 'campaign') startSortie();
  else if (game.scene === 'dock' && x > 884 && y > 470) turnaround(Math.min(2, Math.floor((y - 470) / 80)));
  else if (game.scene === 'flight' && game.decision > 0) land(x > 640);
  else if (game.scene === 'flight') { game.px += (x - game.px) * .35; game.py += (y - game.py) * .35; }
});
