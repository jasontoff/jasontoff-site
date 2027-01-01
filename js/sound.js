// Every sound is made on the spot. There are no recordings.
const Sound = {
  on: true, ac: null, out: null,
  wake() {
    if (!this.on) return null;
    if (!this.ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ac = new AC();
      this.out = this.ac.createDynamicsCompressor();
      this.out.connect(this.ac.destination);
    }
    if (this.ac.state !== 'running') this.ac.resume();
    return this.ac;
  },
  // One note that slides from f to f2 and fades.
  tone(f, dur = .2, { type = 'square', vol = .12, to = f, at = 0, attack = .005 } = {}) {
    const ac = this.wake(); if (!ac) return;
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + dur + .02);
  },
  noise(dur = .2, { f = 1200, to = f, vol = .2, at = 0, q = 1, attack = .005 } = {}) {
    const ac = this.wake(); if (!ac) return;
    const t = ac.currentTime + at, n = Math.ceil(ac.sampleRate * dur);
    const b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), w = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; w.type = 'bandpass'; w.Q.value = q;
    w.frequency.setValueAtTime(f, t); w.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(w).connect(g).connect(this.out); s.start(t);
  },
  // Somewhere between a piano and a tooth.
  key(midi, { at = 0, vol = .2 } = {}) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    this.tone(f, 1.3, { type: 'triangle', vol, at });
    this.tone(f * 2, .5, { type: 'sine', vol: vol * .4, at });
    this.tone(f * 5.02, .06, { type: 'sine', vol: vol * .35, at });
    this.noise(.03, { f: 2600, vol: vol * .4, at });
  },
  pop() { this.tone(300, .09, { to: 900, type: 'sine', vol: .25 }); },
  step() { for (let i = 0; i < 4; i++) this.noise(.05, { f: 500 + i * 90, vol: .22, at: i * .09, q: 3 }); },
  boing() { this.tone(140, .4, { to: 420, type: 'triangle', vol: .25 }); },
  squeak(p = 1) { this.tone(700 * p, .1, { to: 1150 * p, type: 'sine', vol: .2 }); this.tone(900 * p, .12, { to: 620 * p, type: 'sine', vol: .18, at: .11 }); },
  clunk() { this.noise(.07, { f: 320, vol: .5, q: 2 }); this.tone(95, .12, { to: 60, type: 'triangle', vol: .3 }); },
};
