// SALTWIND POST — WebAudio engine/wind/chime, synthesized, no audio files.

let ctx = null, engineOsc = null, engineGain = null, windGain = null, muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { return; }
  engineOsc = ctx.createOscillator();
  engineOsc.type = 'sawtooth';
  engineOsc.frequency.value = 62;
  const engineFilter = ctx.createBiquadFilter();
  engineFilter.type = 'lowpass'; engineFilter.frequency.value = 420;
  engineGain = ctx.createGain(); engineGain.gain.value = 0;
  engineOsc.connect(engineFilter).connect(engineGain).connect(ctx.destination);
  engineOsc.start();

  const noiseLen = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) data[i] = Math.random() * 2 - 1;
  const wind = ctx.createBufferSource();
  wind.buffer = buffer; wind.loop = true;
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass'; windFilter.frequency.value = 640; windFilter.Q.value = 0.6;
  windGain = ctx.createGain(); windGain.gain.value = 0;
  wind.connect(windFilter).connect(windGain).connect(ctx.destination);
  wind.start();
}

export function setEngine(throttle, speed, turbulence) {
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  engineOsc.frequency.setTargetAtTime(52 + throttle * 58, now, 0.12);
  engineGain.gain.setTargetAtTime(0.016 + throttle * 0.03, now, 0.15);
  windGain.gain.setTargetAtTime(0.004 + speed / 9000 + turbulence * 0.02, now, 0.2);
}

export function silenceEngine() {
  if (!ctx) return;
  engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  windGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
}

export function chime(kind) {
  if (!ctx || muted) return;
  const notes = kind === 'ring' ? [880, 1318] : kind === 'bad' ? [220, 174] : [659, 880, 1046];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    const start = ctx.currentTime + i * 0.11;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.07, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start); osc.stop(start + 0.45);
  });
}

export function toggleMute() {
  muted = !muted;
  if (muted) silenceEngine();
  return muted;
}
