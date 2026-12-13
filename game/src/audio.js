// audio.js — small synthesized sounds, no files: plip, chew, reel
// clicks, a bell for the Tollkeeper, rain hush. All WebAudio.

let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  cast() { tone(620, 0.28, "sine", 0.06, 180); },
  plip() { tone(880, 0.16, "sine", 0.1, 320); tone(1320, 0.1, "sine", 0.05, 700, 0.05); },
  nibble() { tone(520, 0.09, "triangle", 0.07, 430); },
  bite() { tone(1180, 0.14, "square", 0.05); tone(1560, 0.2, "square", 0.05, null, 0.09); },
  hook() { tone(300, 0.2, "sawtooth", 0.07, 720); },
  reelTick(good) { tone(good ? 980 : 420, 0.05, "square", 0.035); },
  snap() { tone(1400, 0.3, "sawtooth", 0.1, 120); },
  catchJingle(rare) {
    const base = rare ? [659, 784, 988, 1319] : [523, 659, 784];
    base.forEach((f, i) => tone(f, 0.34, "triangle", 0.1, null, i * 0.11));
  },
  bell() { tone(1244, 1.6, "sine", 0.16); tone(1866, 1.1, "sine", 0.07, null, 0.02); tone(830, 1.9, "sine", 0.1, null, 0.05); },
  buy() { tone(1046, 0.12, "triangle", 0.1); tone(1568, 0.22, "triangle", 0.1, null, 0.09); },
  denied() { tone(220, 0.22, "square", 0.06, 170); },
};
