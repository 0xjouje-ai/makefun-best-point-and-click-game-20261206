// Sound: every blip, chime and chord is synthesized with WebAudio.
// No sound files ship with the game, so nothing loads over the network.
// Music starts only after the player's first gesture (browser policy).

export function createAudio() {
  const audio = {
    ctx: null,
    musicOn: true,
    musicTimer: null,
    master: null,
  };
  // The world and input call these directly (audio.blip(440)); each one
  // is the synth below, given this audio object as its first argument.
  audio.blip = (freq) => sfx.blip(audio, freq);
  audio.chime = () => sfx.chime(audio);
  audio.crank = () => sfx.crank(audio);
  audio.strike = () => sfx.strike(audio);
  audio.win = () => sfx.win(audio);
  audio.purr = () => sfx.purr(audio);
  return audio;
}

/** Create the context on first use (must follow a user gesture). */
function ensure(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  audio.ctx = new Ctx();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.5;
  audio.master.connect(audio.ctx.destination);
  return audio.ctx;
}

/** A short sine tone with a soft decay. */
function tone(audio, freq, dur, type = 'sine', vol = 0.2, when = 0) {
  const ctx = ensure(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A breath of filtered noise (crank, strike, wind). */
function noise(audio, dur, freq, vol = 0.15, when = 0) {
  const ctx = ensure(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 1.2;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start(t0);
}

export const sfx = {
  blip(audio, freq = 440) {
    tone(audio, freq, 0.09, 'sine', 0.16);
  },
  chime(audio) {
    tone(audio, 660, 0.35, 'sine', 0.16);
    tone(audio, 990, 0.5, 'sine', 0.12, 0.09);
    tone(audio, 1320, 0.6, 'sine', 0.07, 0.18);
  },
  crank(audio) {
    noise(audio, 0.5, 300, 0.2);
    tone(audio, 140, 0.4, 'triangle', 0.1);
    tone(audio, 90, 0.5, 'triangle', 0.1, 0.15);
  },
  strike(audio) {
    noise(audio, 0.12, 2400, 0.25);
    tone(audio, 1568, 0.3, 'sine', 0.1, 0.05);
  },
  win(audio) {
    // A warm rising chord: the hollow waking up.
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => tone(audio, n, 1.4, 'triangle', 0.12, i * 0.16));
  },
  purr(audio) {
    tone(audio, 82, 0.5, 'triangle', 0.14);
    tone(audio, 98, 0.5, 'triangle', 0.1, 0.12);
    tone(audio, 82, 0.5, 'triangle', 0.12, 0.24);
  },
};

// ---- Music: a slow evening pad ---------------------------------------
// A quiet loop of soft chords, one note at a time, scheduled ahead.

const CHORDS = [
  [220.0, 261.63, 329.63], // Am
  [174.61, 220.0, 261.63], // F
  [196.0, 246.94, 293.66], // G
  [164.81, 220.0, 261.63], // Em
];
const STEP_SECONDS = 2.4;

export function startMusic(audio) {
  if (audio.musicTimer || !audio.musicOn) return;
  const ctx = ensure(audio);
  if (!ctx) return;
  let step = 0;
  const playStep = () => {
    if (!audio.musicOn || !audio.ctx) return;
    const chord = CHORDS[step % CHORDS.length];
    const root = chord[step % 3 === 0 ? 0 : 1];
    tone(audio, root / 2, STEP_SECONDS * 1.8, 'sine', 0.05);
    chord.forEach((n) => tone(audio, n, STEP_SECONDS * 1.6, 'sine', 0.035));
    step += 1;
  };
  playStep();
  audio.musicTimer = setInterval(playStep, STEP_SECONDS * 1000);
}

export function stopMusic(audio) {
  if (audio.musicTimer) {
    clearInterval(audio.musicTimer);
    audio.musicTimer = null;
  }
}

export function toggleMusic(audio) {
  audio.musicOn = !audio.musicOn;
  if (audio.musicOn) startMusic(audio);
  else stopMusic(audio);
  return audio.musicOn;
}
