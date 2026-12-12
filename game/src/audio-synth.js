// audio-synth.js — all sound is synthesized with WebAudio; no audio files.
// Cards literally sound their pitch (Low/Mid/High), so a Toll sequence is
// something you hear rising or falling before the bell answers.
let ctx = null;
let enabled = true;

export function setSoundEnabled(on) { enabled = !!on; }

function audio() {
  if (!enabled) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.12, when = 0, slide = 0 } = {}) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PITCH_FREQ = [196, 294, 440]; // G3, D4, A4 — Low, Mid, High

export function playCardNote(pitch) {
  tone(PITCH_FREQ[pitch], { type: 'triangle', dur: 0.32, gain: 0.14 });
  tone(PITCH_FREQ[pitch] * 2, { type: 'sine', dur: 0.18, gain: 0.05 });
}

/** The bell itself: inharmonic partials, long decay, a shimmer of spray. */
export function playBellToll() {
  for (const [mult, gain, dur] of [[1, 0.22, 1.6], [2.02, 0.13, 1.1], [2.94, 0.08, 0.8], [4.2, 0.05, 0.5], [0.5, 0.16, 1.9]]) {
    tone(147 * mult, { type: 'sine', dur, gain });
  }
  tone(587, { type: 'triangle', dur: 0.5, gain: 0.06, when: 0.06 });
}

export function playHit(big = false) {
  tone(big ? 90 : 140, { type: 'square', dur: 0.14, gain: 0.08, slide: -60 });
}
export function playBlock() { tone(520, { type: 'triangle', dur: 0.16, gain: 0.08, slide: 160 }); }
export function playCoin() {
  tone(988, { type: 'square', dur: 0.09, gain: 0.05 });
  tone(1319, { type: 'square', dur: 0.16, gain: 0.05, when: 0.07 });
}
export function playHeal() {
  tone(392, { type: 'sine', dur: 0.3, gain: 0.09 });
  tone(587, { type: 'sine', dur: 0.4, gain: 0.09, when: 0.12 });
}
export function playClick() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.05 }); }
export function playDefeat() {
  tone(220, { type: 'sawtooth', dur: 0.9, gain: 0.07, slide: -140 });
  tone(110, { type: 'sine', dur: 1.3, gain: 0.12, when: 0.15, slide: -40 });
}
export function playVictory() {
  [392, 494, 587, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.1, when: i * 0.16 }));
  playBellToll();
}
