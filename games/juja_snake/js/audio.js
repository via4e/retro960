// WebAudio engine: procedural soft-trance music + reference SFX files with
// synthesized fallbacks for events that have no asset.
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

const BPM = 128;
const MUSIC_VOL = 0.24;

// 4-bar progression: Am - F - C - G. `root` is the bass MIDI note, `notes`
// are the pad chord tones (arpeggio plays them one octave higher).
const CHORDS = [
  { root: 33, notes: [57, 60, 64] }, // A1 | A3 C4 E4
  { root: 29, notes: [53, 57, 60] }, // F1 | F3 A3 C4
  { root: 36, notes: [60, 64, 67] }, // C2 | C4 E4 G4
  { root: 31, notes: [55, 59, 62] }, // G1 | G3 B3 D4
];
const ARP_ORDER = [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 2, 1, 2, 1];
// Gentle 8th-note lead melody (MIDI, 0 = rest), 8 entries per bar.
const LEAD = [
  [76, 0, 72, 0, 71, 0, 72, 0],
  [72, 0, 69, 0, 67, 0, 69, 0],
  [67, 0, 64, 0, 67, 0, 72, 0],
  [74, 0, 71, 0, 74, 0, 76, 0],
];
const TOTAL_STEPS = 64;

export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.delaySend = null;
    this.noiseBuf = null;
    this.samples = null;
    this.musicOn = true;
    this.sfxOn = true;
    this.timer = null;
    this.step = 0;
    this.nextNote = 0;
    this.bpm = BPM;
  }

  makeSample(src, volume) {
    if (typeof window.Audio !== 'function') return null;
    try {
      const a = new window.Audio(src);
      a.preload = 'auto';
      a.volume = volume;
      return a;
    } catch {
      return null;
    }
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    // Reference sound assets (kickass.wav = eat, die.wav = death,
    // levelup.wav = level complete). Missing sounds are synthesized below.
    this.samples = {
      eat: this.makeSample('./assets/sounds/kickass.wav', 0.3),
      die: this.makeSample('./assets/sounds/die.wav', 0.5),
      levelup: this.makeSample('./assets/sounds/levelup.wav', 0.4),
    };
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicOn ? MUSIC_VOL : 0;
    this.musicGain.connect(this.master);

    // Dotted-8th feedback delay for lush trance echoes.
    this.delaySend = this.ctx.createGain();
    this.delaySend.gain.value = 0.35;
    const delay = this.ctx.createDelay(1.5);
    delay.delayTime.value = (60 / BPM) * 0.75;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.3;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2400;
    this.delaySend.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(this.musicGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxOn ? 0.45 : 0;
    this.sfxGain.connect(this.master);

    this.buildNoise();
    this.nextNote = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 50);
  }

  buildNoise() {
    const len = Math.floor(this.ctx.sampleRate * 1.2);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  setMusic(on) {
    this.musicOn = !!on;
    if (this.musicGain) this.musicGain.gain.value = on ? MUSIC_VOL : 0;
  }

  setSfx(on) {
    this.sfxOn = !!on;
    if (this.sfxGain) this.sfxGain.gain.value = on ? 0.45 : 0;
    if (!this.sfxOn && this.samples) {
      for (const a of Object.values(this.samples)) {
        if (a) {
          try { a.pause(); } catch { /* ignore */ }
        }
      }
    }
  }

  // ---------- soft trance sequencer ----------

  schedule() {
    if (!this.ctx) return;
    if (this.ctx.state !== 'running') {
      this.nextNote = this.ctx.currentTime;
      return;
    }
    const stepDur = 60 / BPM / 4;
    const barDur = stepDur * 16;
    while (this.nextNote < this.ctx.currentTime + 0.3) {
      const t = this.nextNote;
      const s = this.step;
      const bar = (s >> 4) & 3;
      const pos = s & 15;
      const chord = CHORDS[bar];

      // Soft four-on-the-floor kick.
      if (pos % 4 === 0) this.kick(t);
      // Rolling 8th-note bass with offbeat accents.
      if (pos % 2 === 0) {
        this.bassNote(mtof(chord.root), t, stepDur * 1.7, pos % 4 === 2 ? 0.15 : 0.11);
      }
      // Warm detuned pad chord once per bar.
      if (pos === 0) this.padChord(chord.notes.map(mtof), t, barDur);
      // 16th-note arpeggio one octave above the chord.
      const arpNote = chord.notes[ARP_ORDER[pos]] + 12;
      this.pluck(mtof(arpNote), t, 0.2, pos % 4 === 0 ? 0.05 : 0.034, 'triangle', true);
      // Light hats + soft clap on 2 and 4.
      if (pos % 4 === 2) this.noiseBurst(0.05, 0.045, 7500, 0, this.musicGain, t);
      else if (pos % 2 === 0) this.noiseBurst(0.025, 0.016, 9000, 0, this.musicGain, t);
      if (pos === 4 || pos === 12) this.noiseBurst(0.12, 0.07, 1600, 0, this.musicGain, t);
      // Gentle lead melody on 8th notes.
      if (pos % 2 === 0) {
        const note = LEAD[bar][pos / 2];
        if (note) this.lead(mtof(note), t, 0.55, 0.055);
      }

      this.nextNote += stepDur;
      this.step = (s + 1) % TOTAL_STEPS;
    }
  }

  kick(t) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(135, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.4, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.32);
  }

  bassNote(freq, t, dur, vol) {
    const o = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, t);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, t);
    lp.Q.value = 1.1;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.setValueAtTime(vol, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp);
    sub.connect(lp);
    lp.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    sub.start(t);
    o.stop(t + dur + 0.02);
    sub.stop(t + dur + 0.02);
  }

  padChord(freqs, t, dur) {
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(650, t);
    lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.5);
    lp.frequency.linearRampToValueAtTime(750, t + dur);
    lp.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.032, t + 0.28);
    g.gain.setValueAtTime(0.032, t + Math.max(0.3, dur - 0.35));
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.2);
    lp.connect(g);
    g.connect(this.musicGain);
    g.connect(this.delaySend);
    for (const f of freqs) {
      for (const det of [-7, 7]) {
        const o = this.ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, t);
        o.detune.setValueAtTime(det, t);
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.25);
      }
    }
  }

  pluck(freq, t, dur, vol, type, send) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.musicGain);
    if (send) g.connect(this.delaySend);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  lead(freq, t, dur, vol) {
    const o = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, t);
    g2.gain.value = 0.22;
    lfo.frequency.value = 5.2;
    lfoGain.gain.value = freq * 0.006;
    lfo.connect(lfoGain);
    lfoGain.connect(o.frequency);
    o2.connect(g2);
    g2.connect(g);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.musicGain);
    g.connect(this.delaySend);
    o.start(t);
    o2.start(t);
    lfo.start(t);
    o.stop(t + dur + 0.03);
    o2.stop(t + dur + 0.03);
    lfo.stop(t + dur + 0.03);
  }

  // ---------- SFX ----------

  tone(freq, dur, type = 'square', vol = 0.25, slideTo = 0, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noiseBurst(dur, vol, freq = 800, delay = 0, dest = null, at = null) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = at != null ? at : this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  sfx(name) {
    if (!this.sfxOn) return;
    // Play reference sound files when an event has one.
    const sample = this.samples && this.samples[name];
    if (sample) {
      try {
        sample.currentTime = 0;
        const p = sample.play();
        if (p && p.catch) p.catch(() => {});
      } catch {
        /* ignore */
      }
      return;
    }
    if (!this.ctx) return;
    switch (name) {
      case 'move':
        this.tone(520, 0.045, 'square', 0.1);
        break;
      case 'select':
        this.tone(660, 0.05, 'square', 0.18);
        this.tone(990, 0.09, 'square', 0.16, 0, 0.05);
        break;
      case 'turn':
        this.tone(360, 0.03, 'square', 0.05);
        break;
      case 'eat':
        this.tone(880, 0.06, 'square', 0.2);
        this.tone(1318, 0.12, 'square', 0.18, 0, 0.06);
        break;
      case 'bonus':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.22, 0, i * 0.07));
        break;
      case 'die':
        this.tone(340, 0.55, 'sawtooth', 0.3, 40);
        this.noiseBurst(0.5, 0.16, 240);
        break;
      case 'levelup': {
        const notes = [523, 659, 784, 1047, 1319];
        notes.forEach((f, i) => this.tone(f, 0.16, 'square', 0.22, 0, i * 0.09));
        break;
      }
      case 'gameover': {
        const notes = [392, 330, 262, 196];
        notes.forEach((f, i) => this.tone(f, 0.22, 'sawtooth', 0.24, 0, i * 0.17));
        break;
      }
      case 'pause':
        this.tone(440, 0.06, 'square', 0.16);
        break;
      default:
        break;
    }
  }
}
