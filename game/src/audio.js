// WebAudio: engine hum, ring chime, rain hiss — all synthesized, no files.
let ctx = null, engine = null;
export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator(), gain = ctx.createGain(), filt = ctx.createBiquadFilter();
  osc.type = "sawtooth"; osc.frequency.value = 82; filt.type = "lowpass"; filt.frequency.value = 320;
  gain.gain.value = 0.0; osc.connect(filt).connect(gain).connect(ctx.destination); osc.start();
  engine = { osc, gain };
}
export function engineSpeed(kt) {
  if (!engine) return;
  engine.osc.frequency.value = 60 + kt * 0.45;
  engine.gain.gain.value = 0.035;
}
export function chime(good = true) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "sine"; o.frequency.value = good ? 880 : 220;
  g.gain.setValueAtTime(0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.5);
}
