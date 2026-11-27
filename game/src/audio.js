// Hide & Gobble — synthesized sound effects.
// Every sound is a WebAudio oscillator/noise burst built in code.
// No audio files, no network, nothing loaded.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, lowpass) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 900;
  const gain = ac.createGain();
  gain.gain.value = vol || 0.2;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export const sfx = {
  step() { tone(140 + Math.random() * 60, 0.07, 'triangle', 0.05); },
  pickup() {
    tone(660, 0.1, 'sine', 0.18);
    tone(880, 0.12, 'sine', 0.18, null, 0.08);
    tone(1320, 0.16, 'sine', 0.14, null, 0.16);
  },
  alert() {
    tone(220, 0.22, 'square', 0.16, 440);
    tone(440, 0.18, 'square', 0.12, 660, 0.18);
  },
  lost() { tone(520, 0.3, 'sine', 0.12, 240); },
  caught() {
    noiseBurst(0.25, 0.3, 500);
    tone(110, 0.4, 'sawtooth', 0.2, 55);
  },
  decoy() { tone(500, 0.09, 'triangle', 0.14, 760); },
  gate() {
    tone(330, 0.12, 'triangle', 0.16);
    tone(495, 0.12, 'triangle', 0.16, null, 0.1);
    tone(660, 0.2, 'triangle', 0.16, null, 0.2);
  },
  hurt() { tone(180, 0.2, 'sawtooth', 0.16, 90); },
  escape() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, null, i * 0.13));
    tone(1319, 0.5, 'sine', 0.14, null, 0.55);
  },
  click() { tone(700, 0.05, 'square', 0.08); },
};
