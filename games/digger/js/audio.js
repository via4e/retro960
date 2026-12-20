// Tiny WebAudio chiptune engine: synthesized music + SFX, zero assets
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

const BASS = [45, 45, 45, 45, 48, 48, 48, 48, 50, 50, 50, 50, 43, 43, 43, 43];
const LEAD = [69, 72, 76, 72, 69, 72, 76, 81, 74, 77, 81, 77, 67, 71, 74, 71];

export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuf = null;
    this.musicOn = true;
    this.sfxOn = true;
    this.timer = null;
    this.step = 0;
    this.nextNote = 0;
    this.bpm = 132;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicOn ? 0.16 : 0;
    this.musicGain.connect(this.master);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxOn ? 0.45 : 0;
    this.sfxGain.connect(this.master);

    this.buildNoise();
    this.nextNote = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 60);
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
    if (this.musicGain) this.musicGain.gain.value = on ? 0.16 : 0;
  }

  setSfx(on) {
    this.sfxOn = !!on;
    if (this.sfxGain) this.sfxGain.gain.value = on ? 0.45 : 0;
  }

  schedule() {
    if (!this.ctx) return;
    if (this.ctx.state !== 'running') {
      this.nextNote = this.ctx.currentTime;
      return;
    }
    const stepDur = 60 / this.bpm / 2;
    while (this.nextNote < this.ctx.currentTime + 0.25) {
      const t = this.nextNote;
      const s = this.step;
      // bass: square, one note per two steps
      if (s % 2 === 0) this.note(mtof(BASS[s]), t, stepDur * 1.8, 'square', 0.09, this.musicGain);
      // lead arpeggio
      this.note(mtof(LEAD[s]), t, stepDur * 0.9, 'triangle', 0.06, this.musicGain);
      this.nextNote += stepDur;
      this.step = (s + 1) % 16;
    }
  }

  note(freq, time, dur, type, vol, dest) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.connect(g);
    g.connect(dest || this.sfxGain);
    o.start(time);
    o.stop(time + dur + 0.02);
  }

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

  noiseBurst(dur, vol, freq = 800, delay = 0, dest = null) {
    if (!this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime + delay;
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
    if (!this.ctx || !this.sfxOn) return;
    switch (name) {
      case 'move':
        this.tone(520, 0.045, 'square', 0.1);
        break;
      case 'select':
        this.tone(660, 0.05, 'square', 0.18);
        this.tone(990, 0.09, 'square', 0.16, 0, 0.05);
        break;
      case 'dig':
        this.noiseBurst(0.055, 0.18, 320);
        break;
      case 'coin':
        this.tone(880, 0.06, 'square', 0.2);
        this.tone(1318, 0.12, 'square', 0.18, 0, 0.06);
        break;
      case 'gem':
        [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.1, 'square', 0.18, 0, i * 0.055));
        break;
      case 'bonus':
        this.tone(523, 0.08, 'triangle', 0.24);
        this.tone(784, 0.1, 'triangle', 0.24, 0, 0.08);
        this.tone(1047, 0.16, 'triangle', 0.22, 0, 0.16);
        break;
      case 'shoot':
        this.tone(760, 0.1, 'sawtooth', 0.2, 150);
        break;
      case 'hit':
        this.tone(240, 0.09, 'square', 0.24, 120);
        this.noiseBurst(0.07, 0.2, 900);
        break;
      case 'enemyDie':
        this.tone(420, 0.24, 'sawtooth', 0.26, 55);
        this.noiseBurst(0.18, 0.18, 400);
        break;
      case 'crush':
        this.noiseBurst(0.2, 0.32, 160);
        this.tone(140, 0.16, 'square', 0.22, 60);
        break;
      case 'drop':
        this.noiseBurst(0.07, 0.16, 220);
        break;
      case 'land':
        this.noiseBurst(0.11, 0.22, 140);
        break;
      case 'death':
        this.tone(340, 0.55, 'sawtooth', 0.3, 40);
        this.noiseBurst(0.5, 0.16, 240);
        break;
      case 'level': {
        const notes = [523, 659, 784, 1047, 1319];
        notes.forEach((f, i) => this.tone(f, 0.16, 'square', 0.22, 0, i * 0.09));
        break;
      }
      case 'gameover': {
        const notes = [392, 330, 262, 196];
        notes.forEach((f, i) => this.tone(f, 0.22, 'sawtooth', 0.24, 0, i * 0.17));
        break;
      }
      case 'enemy':
        this.tone(170, 0.05, 'square', 0.05, 110);
        break;
      case 'pause':
        this.tone(440, 0.06, 'square', 0.16);
        break;
      default:
        break;
    }
  }
}
