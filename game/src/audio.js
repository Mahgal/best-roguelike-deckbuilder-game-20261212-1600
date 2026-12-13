// Tiny WebAudio synth: every sound is generated, no audio files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.max(1, ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  card() { tone(520, 0.09, 'triangle', 0.07, 760); },
  attack() { noise(0.16, 0.16); tone(190, 0.18, 'sawtooth', 0.08, 70); },
  block() { tone(240, 0.14, 'square', 0.05, 180); tone(480, 0.1, 'triangle', 0.05); },
  hurt() { tone(150, 0.22, 'sawtooth', 0.1, 60); noise(0.12, 0.08); },
  burn() { noise(0.3, 0.07); tone(320, 0.28, 'triangle', 0.05, 520); },
  heal() { tone(523, 0.16, 'sine', 0.08); tone(659, 0.18, 'sine', 0.08, null, 0.09); tone(784, 0.24, 'sine', 0.08, null, 0.18); },
  gold() { tone(988, 0.09, 'square', 0.045); tone(1319, 0.16, 'square', 0.045, null, 0.07); },
  select() { tone(660, 0.07, 'triangle', 0.06); },
  endTurn() { tone(392, 0.12, 'triangle', 0.07, 294); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)); },
};
