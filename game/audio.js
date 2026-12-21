// WebAudio: engine hum tied to throttle, ring chime, distant thunder.
// Starts only after a user gesture; the game is silent until then.
let ctx = null, engine = null, engineGain = null;
export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  engine = ctx.createOscillator(); engine.type = 'sawtooth';
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
  engine.connect(filter).connect(engineGain).connect(ctx.destination);
  engine.start();
}
export function setEngine(throttle, flying) {
  if (!ctx) return;
  engine.frequency.setTargetAtTime(52 + throttle * 46, ctx.currentTime, .1);
  engineGain.gain.setTargetAtTime(flying ? .045 + throttle * .05 : .012, ctx.currentTime, .15);
}
function tone(freq, dur, gain, type = 'sine', slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export const ringChime = () => { tone(880, .35, .12); setTimeout(() => tone(1318, .45, .1), 90); };
export const decisionAlarm = () => tone(660, .5, .09, 'square', 440);
export const dockClank = () => tone(180, .25, .14, 'triangle', 90);
export function thunder() {
  if (!ctx) return;
  const len = ctx.sampleRate * 1.6, buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 140;
  const g = ctx.createGain(); g.gain.value = .5;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
}
