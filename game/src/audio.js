// Tiny WebAudio synth: every sound is oscillators, no audio files. The find
// chime climbs with the streak so a run of finds sounds like a run.

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, startOffset, duration, type = 'sine', volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

export function playFind(streak) {
  const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.36, 'triangle', 0.1);
}

export function playMiss() {
  tone(160, 0, 0.24, 'triangle', 0.16);
  tone(118, 0.08, 0.3, 'triangle', 0.14);
}

export function playHint() {
  tone(880, 0, 0.18, 'sine', 0.12);
  tone(1174, 0.12, 0.26, 'sine', 0.12);
}

export function playTick() {
  tone(1046, 0, 0.07, 'square', 0.05);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((note, i) => tone(note, i * 0.13, 0.42, 'triangle', 0.16));
}

export function playTimeUp() {
  [392, 330, 262].forEach((note, i) => tone(note, i * 0.18, 0.4, 'triangle', 0.15));
}
