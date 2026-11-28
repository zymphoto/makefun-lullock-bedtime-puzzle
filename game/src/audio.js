// The lullaby: a soft pad that plays from the first Begin, a music-box chime
// when a ring settles, and a low swell under the breathing cue. Everything is
// synthesised with WebAudio — no audio files, no network. The pad's volume
// follows the dimming: the night gets quieter as it gets darker.
export function createAudio() {
  let ctx = null;
  let padGain = null;
  let padNodes = [];
  let muted = false;
  let started = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function startPad() {
    if (!ctx || started) return;
    started = true;
    // Two slow detuned sines and a fifth, through a low-pass filter: a warm,
    // sleepy chord that never hurries.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;
    padGain = ctx.createGain();
    padGain.gain.value = 0;
    filter.connect(padGain);
    padGain.connect(ctx.destination);
    const notes = [196.0, 246.94, 293.66, 392.0];
    for (const freq of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 6;
      const g = ctx.createGain();
      g.gain.value = 0.055;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      padNodes.push(osc);
    }
    // A slow swell in and out, one long breath of the pad every 24 seconds.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1 / 24;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);
    lfo.start();
    padNodes.push(lfo);
    padGain.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 6);
  }

  return {
    // Call from a user gesture (Begin): browsers only let sound start then.
    begin() {
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume();
      startPad();
    },
    // 0 is the bright opening, 1 the dim end: the pad fades to a whisper.
    setDim(dim) {
      if (!ctx || !padGain) return;
      const level = muted ? 0 : 0.9 * (1 - 0.72 * dim);
      padGain.gain.linearRampToValueAtTime(Math.max(level, 0.02), ctx.currentTime + 1.2);
    },
    toggleMute() {
      muted = !muted;
      if (ctx && padGain) {
        padGain.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 0.5);
      }
      return muted;
    },
    isMuted() {
      return muted;
    },
    // A soft music-box chime when a ring settles: two sines, fading slowly.
    chime(ringIndex) {
      if (!ctx || muted) return;
      const base = [523.25, 659.25, 783.99][ringIndex % 3];
      for (const [freq, delay, vol] of [[base, 0, 0.16], [base * 2, 0.12, 0.07]]) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = ctx.createGain();
        const t = ctx.currentTime + delay;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 2.6);
      }
    },
    // A low swell that rides the breath in and out.
    breathSwell(phase) {
      if (!ctx || muted || !padGain) return;
      const level = 0.9 * (1 - 0.72) + (phase === 'in' ? 0.12 : 0);
      padGain.gain.linearRampToValueAtTime(Math.max(level, 0.02), ctx.currentTime + 1.5);
    },
  };
}
