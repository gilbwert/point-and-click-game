// audio.js — every sound is synthesized with the Web Audio API, so the
// game ships no audio files at all. A sound is a short list of notes:
// [frequency in Hz, start offset in seconds, length in seconds, gain].

const SOUNDS = {
  click: [[660, 0, 0.05, 0.08]],
  pickup: [[523, 0, 0.09, 0.12], [784, 0.07, 0.12, 0.12]],
  unlock: [[392, 0, 0.08, 0.12], [523, 0.08, 0.08, 0.12], [659, 0.16, 0.14, 0.12]],
  pour: [[220, 0, 0.3, 0.05], [277, 0.1, 0.3, 0.05], [330, 0.2, 0.3, 0.05]],
  meow: [[880, 0, 0.12, 0.07], [1174, 0.1, 0.18, 0.07]],
  wrong: [[196, 0, 0.16, 0.1], [165, 0.1, 0.2, 0.1]],
  win: [[523, 0, 0.14, 0.12], [659, 0.12, 0.14, 0.12], [784, 0.24, 0.14, 0.12], [1046, 0.36, 0.4, 0.14]],
  lose: [[330, 0, 0.3, 0.1], [262, 0.25, 0.3, 0.1], [196, 0.5, 0.6, 0.1]],
  step: [[180, 0, 0.04, 0.03]],
};

let audioContext = null;

function context() {
  if (!audioContext) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioContext = new AC();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

// Play one named sound. Silent when muted, when audio is unavailable, or
// when the page has never had a user gesture (the context stays suspended).
export function playSound(name, muted) {
  if (muted) return;
  const notes = SOUNDS[name];
  if (!notes) return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime;
  for (const [freq, offset, length, gain] of notes) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, now + offset);
    amp.gain.linearRampToValueAtTime(gain, now + offset + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + offset + length);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + length + 0.05);
  }
}

// Warm the context up on the first click anywhere, so later sounds play.
export function unlockAudio() {
  context();
}
