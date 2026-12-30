// Minimal procedural cinema sound effects via Web Audio API.
// Always enabled; unlocks automatically on the first user gesture.
let ctx = null;
let on = true;
let lastHover = 0;

function audio() {
  if (!on) return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, endFreq, duration, type = 'sine', gainVal = 0.05, delay = 0) {
  const c = audio();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.02, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noiseBurst(duration, freq, q, gainVal, delay = 0) {
  const c = audio();
  if (!c) return;
  const now = c.currentTime + delay;
  const length = Math.max(1, Math.floor(c.sampleRate * duration));
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, now);
  filter.Q.setValueAtTime(q, now);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + duration * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start(now);
  src.stop(now + duration + 0.02);
}

export const sound = {
  get enabled() {
    return on;
  },
  toggle() {
    on = !on;
    if (on) {
      tone(520, 660, 0.14, 'sine', 0.045, 0);
      tone(660, 880, 0.16, 'triangle', 0.035, 0.07);
    }
    return on;
  },
  hover() {
    const now = performance.now();
    if (!on || now - lastHover < 65) return;
    lastHover = now;
    tone(420, 360, 0.04, 'triangle', 0.018);
  },
  select(added = true) {
    if (added) {
      tone(523.25, 523.25, 0.14, 'sine', 0.05, 0);
      tone(783.99, 783.99, 0.22, 'triangle', 0.042, 0.055);
    } else {
      tone(440, 330, 0.13, 'sine', 0.038, 0);
    }
  },
  dim(lightsOn) {
    tone(lightsOn ? 240 : 340, lightsOn ? 380 : 190, 0.22, 'sine', 0.036);
    noiseBurst(0.06, 900, 2.2, 0.02);
  },
  door() {
    noiseBurst(0.95, 290, 1.4, 0.065, 0);
    tone(110, 74, 0.65, 'sine', 0.045, 0.05);
  },
  swoosh() {
    noiseBurst(0.32, 540, 1.8, 0.028, 0);
  },
  curtain() {
    noiseBurst(1.15, 220, 1.1, 0.045, 0);
    tone(146.83, 196.0, 0.7, 'sine', 0.025, 0.08);
  },
  ticket() {
    noiseBurst(0.38, 1600, 2.5, 0.026, 0);
    [392.0, 493.88, 587.33, 783.99].forEach((f, i) =>
      tone(f, f, 0.42, 'sine', 0.042, 0.12 + i * 0.065),
    );
  },
};
