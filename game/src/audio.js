// Tiny synthesized sound effects (no audio files): plops, splashes, chimes.
// Created lazily on the first user gesture, as browsers require.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, gain, lowpass) {
  const ac = ensure();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ac.destination);
  source.start();
}

const SOUNDS = {
  start: () => { tone(523, 0.14, 'triangle', 0.16); setTimeout(() => tone(784, 0.2, 'triangle', 0.16), 110); },
  cast: () => tone(900, 0.32, 'sine', 0.08, 300),
  splash: () => noiseBurst(0.28, 0.22, 900),
  bite: () => { tone(1180, 0.1, 'square', 0.1); setTimeout(() => tone(1180, 0.12, 'square', 0.1), 120); },
  hook: () => tone(440, 0.16, 'triangle', 0.18, 880),
  perfect: () => { tone(880, 0.14, 'triangle', 0.2); setTimeout(() => tone(1320, 0.24, 'triangle', 0.2), 100); },
  surge: () => noiseBurst(0.35, 0.14, 1400),
  catch: () => [659, 784, 988, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.18), i * 95)),
  escape: () => tone(520, 0.4, 'sawtooth', 0.07, 180),
  scare: () => noiseBurst(0.2, 0.16, 1100),
  buy: () => { tone(988, 0.12, 'triangle', 0.18); setTimeout(() => tone(1480, 0.2, 'triangle', 0.18), 90); },
  deny: () => tone(196, 0.22, 'square', 0.09),
  shop: () => tone(740, 0.14, 'triangle', 0.14),
  over: () => [784, 659, 523].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.16), i * 160)),
};

export function playSound(name, muted) {
  if (muted || !SOUNDS[name]) return;
  try { SOUNDS[name](); } catch { /* sound is decoration, never fatal */ }
}
