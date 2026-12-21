// HALCYON RUN — playable loop: campaign chart -> ring flight (steer the
// banked floatplane through 6 lit rings before squall landfall) -> priced
// decision -> final approach -> turnaround pick-1-of-3 (persisted) -> next
// sortie. Keyboard + mouse, WebAudio engine/chimes, localStorage save.
// ?shot=cover|cockpit|campaign|turnaround renders the canonical frozen
// frame (06:48, 96 KT IN BAND, 1,240 FT, bingo +19) for screenshots.
'use strict';
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const Sc = window.HalcyonScenes;
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');

  const canonical = () => ({
    screen: 'campaign', sortie: 0, credits: 2450, score: 111100,
    clockSec: 408, clock: '06:48', kt: 96, ft: 1240, hdg: 117, hdg2: 1,
    vsi: 0, hull: 88, fuel: 58, ringsDone: 2, refits: 8, feats: 10,
    planeX: 0, planeY: 0, bank: 0, pitch: 0, sway: 0,
  });
  let S = canonical();
  if (!shot) {
    try {
      const saved = JSON.parse(localStorage.getItem('halcyon-run-v16') || 'null');
      if (saved) S = Object.assign(canonical(), saved, { screen: 'campaign' });
    } catch (e) { /* fresh save */ }
  }
  if (shot) S.screen = { cover: 'flight', cockpit: 'cockpit', campaign: 'campaign', turnaround: 'turnaround' }[shot] || 'campaign';

  let phase = 'rings';        // flight sub-phase: rings | decision
  let ringTimer = 0, ringTarget = { x: 0, y: 0 };
  let approachT = 0;
  const keys = {};
  let last = performance.now(), elapsed = shot ? 1.2 : 0;

  // ---- WebAudio: engine hum + chimes, created on first gesture ----
  let AC = null, engineOsc = null, engineGain = null;
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = AC.createOscillator(); engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 82;
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      engineGain = AC.createGain(); engineGain.gain.value = 0.0;
      engineOsc.connect(lp); lp.connect(engineGain); engineGain.connect(AC.destination);
      engineOsc.start();
    } catch (e) { AC = null; }
  }
  function chime(freq, dur, gain) {
    if (!AC) return;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.12, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + (dur || 0.35));
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (dur || 0.35));
  }

  function save() {
    if (shot) return;
    try {
      localStorage.setItem('halcyon-run-v16', JSON.stringify({
        sortie: S.sortie, credits: S.credits, score: S.score, fuel: S.fuel,
        hull: S.hull, refits: S.refits, feats: S.feats,
      }));
    } catch (e) { /* storage unavailable */ }
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function startSortie() {
    S.screen = 'flight'; phase = 'rings';
    S.ringsDone = 0; S.clockSec = 408; S.kt = 96; S.ft = 1240;
    S.planeX = 0; S.planeY = 0; ringTimer = 0;
    ringTarget = { x: (Math.random() - 0.5) * 260, y: (Math.random() - 0.5) * 130 };
    chime(660, 0.25); chime(880, 0.4);
  }
  function toCockpit() { S.screen = 'cockpit'; approachT = 0; S.sway = 0; chime(523, 0.3); }
  function land() {
    S.screen = 'turnaround';
    S.credits += 420; S.feats = Math.min(60, S.feats + 1);
    S.score += 8400; save(); chime(784, 0.5, 0.16);
  }
  function pickJob(n) {
    if (n === 1) { S.fuel = Math.min(140, S.fuel + 60); S.clockSec = Math.max(60, S.clockSec - 150); }
    if (n === 2) { S.hull = Math.min(100, S.hull + 9); S.clockSec = Math.max(60, S.clockSec - 180); }
    if (n === 3) { S.refits = Math.min(96, S.refits + 1); }
    S.sortie = (S.sortie + 1) % Sc.SCALE.sorties;
    S.screen = 'campaign'; save(); chime(587, 0.35);
  }

  function update(dt) {
    if (shot) return;
    if (engineGain) {
      const flying = S.screen === 'flight' || S.screen === 'cockpit';
      engineGain.gain.value += ((flying ? 0.035 : 0.0) - engineGain.gain.value) * 0.05;
      if (engineOsc) engineOsc.frequency.value = 74 + S.kt * 0.22;
    }
    if (S.screen === 'flight') {
      S.clockSec = Math.max(0, S.clockSec - dt * 2); // squall clock runs hot
      const left = keys.ArrowLeft || keys.KeyA, right = keys.ArrowRight || keys.KeyD;
      const up = keys.ArrowUp || keys.KeyW, down = keys.ArrowDown || keys.KeyS;
      S.bank += ((left ? -0.34 : right ? 0.34 : 0) - S.bank) * Math.min(1, dt * 5);
      S.planeX = Math.max(-330, Math.min(330, S.planeX + S.bank * 620 * dt + (right ? 60 : left ? -60 : 0) * dt));
      S.planeY = Math.max(-120, Math.min(120, S.planeY + (down ? 150 : up ? -150 : 0) * dt));
      S.pitch += (((up ? -0.09 : down ? 0.09 : 0)) - S.pitch) * Math.min(1, dt * 4);
      S.kt = Math.max(62, Math.min(132, S.kt + (keys.ShiftLeft ? 14 : -3) * dt + (down ? 9 : up ? -9 : 0) * dt));
      S.ft = Math.max(420, Math.min(2100, S.ft + (up ? 130 : down ? -130 : 0) * dt));
      S.vsi = Math.round((up ? 620 : down ? -620 : 0) + Math.sin(elapsed * 2.1) * 40);
      S.hdg = 117 + S.bank * 46;
      if (phase === 'rings') {
        ringTimer += dt;
        if (ringTimer > 5.2) { // a ring passes: judge centring
          ringTimer = 0;
          const err = Math.hypot(S.planeX - ringTarget.x, S.planeY - ringTarget.y);
          if (err < 150) { S.ringsDone++; S.score += err < 70 ? 8400 : 4200; chime(err < 70 ? 1046 : 784, 0.4, 0.14); }
          else chime(220, 0.3, 0.1);
          ringTarget = { x: (Math.random() - 0.5) * 300, y: (Math.random() - 0.5) * 140 };
          if (S.ringsDone >= 6) { phase = 'decision'; chime(659, 0.5, 0.15); }
        }
      }
    } else if (S.screen === 'cockpit') {
      S.clockSec = Math.max(0, S.clockSec - dt * 2);
      approachT += dt;
      const left = keys.ArrowLeft || keys.KeyA, right = keys.ArrowRight || keys.KeyD;
      S.sway = Math.max(-90, Math.min(90, S.sway + (right ? 120 : left ? -120 : 0) * dt + Math.sin(elapsed * 1.3) * 14 * dt));
      if (approachT > 16) land(); // auto-touchdown if the player just watches
    }
    S.clock = fmtClock(S.clockSec);
  }

  function draw() {
    ctx.clearRect(0, 0, 1280, 720);
    const t = shot ? 1.2 : elapsed;
    if (S.screen === 'flight') {
      Sc.drawCover(ctx, S, t);
      if (!shot && phase === 'rings') {
        // next-ring target marker the player steers for
        ctx.strokeStyle = 'rgba(255,210,62,.9)'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
        ctx.beginPath(); ctx.ellipse(655 + ringTarget.x, 392 + ringTarget.y, 120, 80, -0.15, 0, 7); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffd23e';
        ctx.font = '900 16px "Arial Black", Arial, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('NEXT RING — STEER ← → ↑ ↓ · SHIFT = THROTTLE', 640, 160);
      }
      if (!shot && phase === 'decision') {
        ctx.fillStyle = 'rgba(4,16,24,.45)'; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = '#ffd23e'; ctx.font = '900 34px "Arial Black", Arial, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('DECISION · AUTO 7s — press 1 LAND NOW · 2 GO AROUND', 640, 360);
      }
    }
    else if (S.screen === 'cockpit') Sc.drawCockpit(ctx, S, t);
    else if (S.screen === 'turnaround') Sc.drawTurnaround(ctx, S, t);
    else Sc.drawCampaign(ctx, S, t);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!shot) elapsed += dt;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener('keydown', e => {
    keys[e.code] = true; audio();
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (shot) return;
    if (S.screen === 'campaign' && (e.code === 'Enter' || e.code === 'Space')) startSortie();
    else if (S.screen === 'flight' && phase === 'decision') {
      if (e.code === 'Digit1') toCockpit();
      if (e.code === 'Digit2') { S.fuel = Math.max(19, S.fuel - 14); S.clockSec = Math.max(30, S.clockSec - 360); phase = 'rings'; S.ringsDone = 5; }
    }
    else if (S.screen === 'cockpit') {
      if (e.code === 'Digit1') { S.fuel = Math.max(19, S.fuel - 14); S.clockSec = Math.max(30, S.clockSec - 360); approachT = 0; }
      if (e.code === 'Digit2' || e.code === 'Space') land();
    }
    else if (S.screen === 'turnaround') {
      if (e.code === 'Digit1') pickJob(1);
      if (e.code === 'Digit2') pickJob(2);
      if (e.code === 'Digit3') pickJob(3);
      if (e.code === 'KeyQ') { S.sortie = (S.sortie + 1) % Sc.SCALE.sorties; S.screen = 'campaign'; save(); }
    }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  canvas.addEventListener('pointerdown', e => {
    audio();
    if (shot) return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 1280, y = (e.clientY - r.top) / r.height * 720;
    if (S.screen === 'campaign') startSortie();
    else if (S.screen === 'flight' && phase === 'decision') { if (x > 962 && y > 438 && y < 486) toCockpit(); }
    else if (S.screen === 'cockpit') {
      if (x > 956 && y > 360 && y < 420) { S.fuel = Math.max(19, S.fuel - 14); approachT = 0; }
      else if (x > 956 && y > 428 && y < 488) land();
    }
    else if (S.screen === 'turnaround' && x > 790) {
      if (y > 192 && y < 326) pickJob(1);
      else if (y > 342 && y < 476) pickJob(2);
      else if (y > 492 && y < 626) pickJob(3);
    }
  });
})();
