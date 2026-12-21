// MONSOON POST — small WebAudio voice: engine hum, rain hiss, ring chime.
// Everything is synthesized; the game loads no sound files.

let ctx = null;
let engine = null;
let rainGain = null;

export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();

  // Engine: two detuned saws through a lowpass, pitch follows throttle.
  const oscA = ctx.createOscillator(); oscA.type = 'sawtooth'; oscA.frequency.value = 72;
  const oscB = ctx.createOscillator(); oscB.type = 'square'; oscB.frequency.value = 36;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.0;
  oscA.connect(filter); oscB.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  oscA.start(); oscB.start();
  engine = { oscA, oscB, gain, filter };

  // Rain: looped filtered noise, louder near the front.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
  const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 2400;
  rainGain = ctx.createGain(); rainGain.gain.value = 0.0;
  noise.connect(band); band.connect(rainGain); rainGain.connect(ctx.destination);
  noise.start();
}

export function setEngine(throttle01, rain01) {
  if (!ctx || !engine) return;
  const t = ctx.currentTime;
  engine.oscA.frequency.setTargetAtTime(58 + throttle01 * 64, t, 0.1);
  engine.oscB.frequency.setTargetAtTime(29 + throttle01 * 32, t, 0.1);
  engine.filter.frequency.setTargetAtTime(320 + throttle01 * 520, t, 0.1);
  engine.gain.gain.setTargetAtTime(0.035 + throttle01 * 0.05, t, 0.15);
  rainGain.gain.setTargetAtTime(rain01 * 0.05, t, 0.3);
}

function blip(freq, dur, type = 'sine', vol = 0.12, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(); osc.type = type; osc.frequency.value = freq;
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  ring: () => { blip(880, 0.35); setTimeout(() => blip(1318, 0.45), 90); },
  miss: () => blip(220, 0.3, 'triangle', 0.1, 140),
  click: () => blip(640, 0.08, 'triangle', 0.07),
  decision: () => { blip(523, 0.2); setTimeout(() => blip(784, 0.35), 120); },
  splash: () => blip(180, 0.5, 'sine', 0.14, 60),
  thunder: () => blip(55, 1.1, 'sine', 0.16, 34),
};
