// Synthesised sound: every effect is built with WebAudio, no audio files, no network.
// One clear job: make the noises (hit, block, special, KO, bell, thunder) and the mute switch.

let ctx = null;
let muted = false;
let thunderTimer = 0;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Short burst of filtered noise (the body of a hit / whoosh). */
function noiseBurst(ac, when, length, filterFreq, gain) {
  const size = Math.max(1, Math.floor(ac.sampleRate * length));
  const buffer = ac.createBuffer(1, size, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const out = ac.createGain();
  out.gain.setValueAtTime(gain, when);
  out.gain.exponentialRampToValueAtTime(0.001, when + length);
  src.connect(filter).connect(out).connect(ac.destination);
  src.start(when);
}

/** A plain tone with a pitch slide (thump, clink, bell, zap). */
function tone(ac, when, from, to, length, type, gain) {
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, when);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), when + length);
  const out = ac.createGain();
  out.gain.setValueAtTime(gain, when);
  out.gain.exponentialRampToValueAtTime(0.001, when + length);
  osc.connect(out).connect(ac.destination);
  osc.start(when);
  osc.stop(when + length + 0.02);
}

function play(fn) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  fn(ac, ac.currentTime);
}

export function sfxHit(heavy) {
  play((ac, t) => {
    noiseBurst(ac, t, 0.09, heavy ? 900 : 1600, heavy ? 0.5 : 0.35);
    tone(ac, t, heavy ? 160 : 220, 55, 0.12, 'sine', 0.5);
  });
}

export function sfxBlock() {
  play((ac, t) => {
    tone(ac, t, 2400, 1700, 0.07, 'square', 0.12);
    noiseBurst(ac, t, 0.05, 3200, 0.14);
  });
}

export function sfxParry() {
  play((ac, t) => {
    tone(ac, t, 900, 1800, 0.16, 'triangle', 0.3);
    tone(ac, t, 1800, 2400, 0.12, 'sine', 0.2);
  });
}

export function sfxWhoosh() {
  play((ac, t) => noiseBurst(ac, t, 0.14, 700, 0.22));
}

export function sfxSpecial() {
  play((ac, t) => {
    tone(ac, t, 300, 2400, 0.25, 'sawtooth', 0.22);
    noiseBurst(ac, t + 0.12, 0.3, 500, 0.5);
    tone(ac, t + 0.12, 120, 40, 0.3, 'sine', 0.55);
  });
}

export function sfxKO() {
  play((ac, t) => {
    tone(ac, t, 90, 28, 0.7, 'sine', 0.8);
    noiseBurst(ac, t, 0.6, 400, 0.6);
    tone(ac, t + 0.05, 1200, 300, 0.5, 'sawtooth', 0.15);
  });
}

export function sfxBell() {
  play((ac, t) => {
    tone(ac, t, 1180, 1170, 0.5, 'sine', 0.3);
    tone(ac, t, 1760, 1750, 0.4, 'sine', 0.15);
  });
}

export function sfxThunder() {
  play((ac, t) => {
    noiseBurst(ac, t, 1.4, 160, 0.35);
    tone(ac, t, 70, 32, 1.2, 'sine', 0.3);
  });
}

export function sfxSelect() {
  play((ac, t) => tone(ac, t, 660, 880, 0.09, 'triangle', 0.25));
}

/** Distant thunder rolls every so often while the fight runs. Call once per frame. */
export function thunderAmbience(dt) {
  thunderTimer -= dt;
  if (thunderTimer <= 0) {
    thunderTimer = 7 + Math.random() * 9;
    sfxThunder();
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
