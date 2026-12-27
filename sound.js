// Pure Web Audio API comedy sound engine — 100% offline, zero external files
const MUTE_KEY = 'larpou_muted';

class SoundEngine {
  constructor() {
    this.ctx = null;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  ensureContext() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  setMuted(value) {
    this.muted = Boolean(value);
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    if (!this.muted) this.playTap();
    return this.muted;
  }

  vibrate(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // ignore unsupported vibrate
    }
  }

  tone(freq, startOffset, duration, type = 'triangle', volume = 0.14, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration / 4));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore audio glitches
    }
  }

  noise(startOffset, duration, filterFreq = 1200, filterType = 'bandpass', volume = 0.12) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const sampleRate = ctx.sampleRate;
      const length = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.1;

      const gain = ctx.createGain();
      const now = ctx.currentTime + startOffset;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + duration + 0.02);
    } catch {
      // ignore
    }
  }

  playTap() {
    this.tone(520, 0, 0.05, 'square', 0.05, 320);
    this.vibrate(12);
  }

  playReveal() {
    this.tone(240, 0, 0.12, 'triangle', 0.12, 360);
    this.tone(360, 0.08, 0.16, 'triangle', 0.13, 520);
    this.vibrate([25, 20, 35]);
  }

  playSiren() {
    for (let i = 0; i < 3; i++) {
      this.tone(760, i * 0.28, 0.14, 'sawtooth', 0.12, 980);
      this.tone(980, i * 0.28 + 0.14, 0.14, 'sawtooth', 0.11, 560);
    }
    this.vibrate([90, 40, 90, 40, 140]);
  }

  playBadumtss() {
    // Ba (snare/tom)
    this.tone(175, 0, 0.11, 'triangle', 0.22, 85);
    this.noise(0, 0.08, 1600, 'highpass', 0.12);
    // Dum (low tom)
    this.tone(130, 0.14, 0.18, 'triangle', 0.25, 62);
    // Tss (cymbal)
    this.noise(0.32, 0.55, 5800, 'highpass', 0.14);
    this.vibrate([25, 25, 50]);
  }

  playTrombone() {
    const notes = [
      { f: 311.13, t: 0.0, d: 0.28, e: 300 },
      { f: 293.66, t: 0.30, d: 0.28, e: 284 },
      { f: 277.18, t: 0.60, d: 0.28, e: 268 },
      { f: 261.63, t: 0.90, d: 0.80, e: 218 }
    ];
    notes.forEach((n) => this.tone(n.f, n.t, n.d, 'sawtooth', 0.09, n.e));
    this.vibrate([60, 40, 120]);
  }

  playCricket() {
    for (let burst = 0; burst < 3; burst++) {
      const base = burst * 0.42;
      for (let chirp = 0; chirp < 4; chirp++) {
        this.tone(4200, base + chirp * 0.045, 0.025, 'sine', 0.06, 4600);
      }
    }
    this.vibrate(20);
  }

  playClap() {
    const hits = [0, 0.16, 0.32, 0.47, 0.64, 0.82];
    hits.forEach((t, idx) => {
      this.noise(t, 0.09, 1300 + (idx % 3) * 280, 'bandpass', 0.18);
      this.noise(t + 0.015, 0.07, 2600, 'highpass', 0.09);
    });
    this.vibrate([20, 30, 20, 30, 20]);
  }

  playTwist() {
    this.tone(660, 0, 0.09, 'square', 0.12);
    this.tone(880, 0.11, 0.09, 'square', 0.13);
    this.tone(1046, 0.22, 0.22, 'sawtooth', 0.1, 1180);
    this.vibrate([80, 50, 120]);
  }

  playTick() {
    this.tone(920, 0, 0.035, 'square', 0.05, 680);
  }

  playWin() {
    const chord = [
      { f: 523.25, t: 0.0, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.14 },
      { f: 1046.5, t: 0.36, d: 0.45 }
    ];
    chord.forEach((n) => this.tone(n.f, n.t, n.d, 'triangle', 0.15));
    this.vibrate([40, 30, 40, 30, 100]);
  }
}

export const soundEngine = new SoundEngine();
