// src/sfx.js
// Game sound effects, synthesised with the Web Audio API (no audio files to download or license).
// Every effect is a few oscillators / noise bursts with short envelopes.

let ctx = null;
let master = null;
let noiseBuffer = null;

const getCtx = () => {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
};

const getNoise = (ac) => {
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
};

// One note. `at` is seconds from now.
const tone = ({ freq, at = 0, dur = 0.15, type = 'sine', gain = 0.5, slideTo, attack = 0.005, vibrato = 0 }) => {
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  if (vibrato) {
    const lfo = ac.createOscillator();
    const lfoGain = ac.createGain();
    lfo.frequency.value = 6;
    lfoGain.gain.value = vibrato;
    lfo.connect(lfoGain).connect(osc.frequency);
    lfo.start(t0);
    lfo.stop(t0 + dur + 0.05);
  }
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
};

// Filtered noise burst (swooshes, drums, card flips).
const noise = ({ at = 0, dur = 0.2, gain = 0.4, filter = 'bandpass', freq = 1500, freqTo, q = 1 }) => {
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const src = ac.createBufferSource();
  src.buffer = getNoise(ac);
  const biquad = ac.createBiquadFilter();
  biquad.type = filter;
  biquad.Q.value = q;
  biquad.frequency.setValueAtTime(freq, t0);
  if (freqTo) biquad.frequency.exponentialRampToValueAtTime(freqTo, t0 + dur);
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(0.02, dur / 3));
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(biquad).connect(env).connect(master);
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + dur + 0.05);
};

const sfx = {
  // Wake the audio engine from a user gesture (browsers start it suspended).
  unlock: () => getCtx(),

  // Card dealt: swoosh, then a crisp flip.
  deal: () => {
    noise({ dur: 0.22, gain: 0.35, freq: 600, freqTo: 4000, q: 0.8 });
    noise({ at: 0.2, dur: 0.05, gain: 0.5, filter: 'highpass', freq: 2500 });
    tone({ freq: 880, at: 0.21, dur: 0.08, type: 'triangle', gain: 0.15 });
  },

  // You speak first.
  yourTurn: () => {
    tone({ freq: 784, dur: 0.12, type: 'triangle', gain: 0.35 });
    tone({ freq: 1175, at: 0.11, dur: 0.25, type: 'triangle', gain: 0.35 });
  },

  // Voting opens: rising whoosh + blip.
  voteStart: () => {
    noise({ dur: 0.35, gain: 0.25, freq: 400, freqTo: 3000, q: 1.2 });
    tone({ freq: 330, dur: 0.3, type: 'square', gain: 0.08, slideTo: 660 });
  },

  // Countdown tick; `n` = seconds left (higher pitch as it gets closer).
  tick: (n = 3) => {
    const freq = { 3: 900, 2: 1100, 1: 1350 }[n] || 900;
    tone({ freq, dur: 0.06, type: 'square', gain: 0.12 });
    noise({ dur: 0.03, gain: 0.2, filter: 'highpass', freq: 3000 });
  },

  // You cast a vote.
  vote: () => {
    tone({ freq: 520, dur: 0.09, type: 'sine', gain: 0.4, slideTo: 900 });
    noise({ dur: 0.04, gain: 0.15, filter: 'highpass', freq: 2000 });
  },

  // Short snare roll before the result.
  drumroll: (dur = 0.7) => {
    const hits = Math.floor(dur / 0.045);
    for (let i = 0; i < hits; i++) {
      noise({ at: i * 0.045, dur: 0.06, gain: 0.12 + (i / hits) * 0.25, filter: 'bandpass', freq: 1800, q: 0.7 });
    }
    noise({ at: dur, dur: 0.25, gain: 0.5, filter: 'lowpass', freq: 900 });
  },

  // MisCarded caught: bright major fanfare.
  caught: (at = 0) => {
    [523, 659, 784].forEach((f, i) => tone({ freq: f, at: at + i * 0.1, dur: 0.14, type: 'square', gain: 0.12 }));
    [523, 659, 784, 1047].forEach((f) => tone({ freq: f, at: at + 0.32, dur: 0.6, type: 'triangle', gain: 0.18 }));
    noise({ at: at + 0.32, dur: 0.5, gain: 0.12, filter: 'highpass', freq: 5000 });
  },

  // MisCarded escaped: sneaky descending minor sting.
  escaped: (at = 0) => {
    [392, 370, 349, 330].forEach((f, i) =>
      tone({ freq: f, at: at + i * 0.16, dur: 0.18, type: 'sawtooth', gain: 0.1 }),
    );
    tone({ freq: 311, at: at + 0.66, dur: 0.7, type: 'sawtooth', gain: 0.12, vibrato: 8 });
    tone({ freq: 155, at: at + 0.66, dur: 0.7, type: 'triangle', gain: 0.2 });
  },

  // Someone joined / left the lobby.
  join: () => {
    tone({ freq: 988, dur: 0.12, type: 'sine', gain: 0.3 });
    tone({ freq: 1319, at: 0.1, dur: 0.22, type: 'sine', gain: 0.3 });
  },
  leave: () => {
    tone({ freq: 440, dur: 0.18, type: 'triangle', gain: 0.25, slideTo: 220 });
  },

  // Sound switched on.
  enabled: () => {
    tone({ freq: 660, dur: 0.08, type: 'triangle', gain: 0.25 });
    tone({ freq: 990, at: 0.08, dur: 0.14, type: 'triangle', gain: 0.25 });
  },
};

export default sfx;
