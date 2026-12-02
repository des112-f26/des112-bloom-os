/* =========================================================
   Audio — original, synthesized in the browser (Web Audio)
   ========================================================= */
const Sound = {
  ctx: null, master: null, cur: null, kind: null, on: settings.audio,
  init() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      this.ctx = new C(); this.master = this.ctx.createGain(); this.master.gain.value = settings.volume;
      this.master.connect(this.ctx.destination); this.bufs = {};
      const n = this.ctx.sampleRate * 3.5, ir = this.ctx.createBuffer(2, n, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
      this.ir = ir;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  noise(type) {
    if (this.bufs[type]) return this.bufs[type];
    const c = this.ctx, sr = c.sampleRate, n = sr * 8, f = sr * .6, b = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        if (type === 'pink') { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
        else { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      }
      for (let i = 0; i < f; i++) { const t = i / f; d[i] = d[i] * t + d[n - f + i] * (1 - t); }  // seamless loop
    }
    b.loopEndSec = (n - f) / sr;
    return this.bufs[type] = b;
  },
  src(type) { const s = this.ctx.createBufferSource(); s.buffer = this.noise(type); s.loop = true; s.loopEnd = s.buffer.loopEndSec; s.start(); return s; },
  filt(type, freq, Q = .7) { const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = Q; return f; },
  gain(v) { const g = this.ctx.createGain(); g.gain.value = v; return g; },
  reverb(out, wet = .5) { const cv = this.ctx.createConvolver(); cv.buffer = this.ir; const g = this.gain(wet); cv.connect(g).connect(out); return cv; },
  /* ---- drum machine & synth voices for the task tapes ---- */
  hit(out, t, { f0 = 140, f1 = 42, d = .32, v = .9 } = {}) {      // kick
    const c = this.ctx, o = c.createOscillator(), e = c.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * .5);
    e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(e).connect(out); o.start(t); o.stop(t + d + .02);
  },
  nz(out, t, { type = 'highpass', f = 7000, d = .05, v = .25, Q = .7 } = {}) {   // hats, snares, claps
    const c = this.ctx, s = c.createBufferSource(), e = c.createGain(), fl = this.filt(type, f, Q);
    s.buffer = this.noise('pink'); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl).connect(e).connect(out); s.start(t, Math.random() * 6); s.stop(t + d + .02);
  },
  tone(out, t, f, { d = .4, v = .1, type = 'triangle', cut = 2400, a = .01, Q = .7, det = 0 } = {}) {
    const c = this.ctx, o = c.createOscillator(), e = c.createGain(), fl = this.filt('lowpass', cut, Q);
    o.type = type; o.frequency.value = f; o.detune.value = det;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(fl).connect(e).connect(out); o.start(t); o.stop(t + d + .05);
  },
  // 16th-note sequencer with look-ahead scheduling; step(i, t, sixteenth) is called for each step
  seq(bpm, step, swing = 0) {
    const c = this.ctx, six = 60 / bpm / 4, timers = [];
    let i = 0, next = c.currentTime + .1;
    const pump = () => {
      while (next < c.currentTime + .3) { step(i, next + (i % 2 ? six * swing : 0), six); i++; next += six; }
      timers[0] = setTimeout(pump, 60);
    };
    pump(); return timers;
  },
  gens: {
    // Study / Commute: swung lo-fi — soft kick & snare, brushed hats, warm 7th chords, vinyl hiss
    lofi(S, out, p) {
      const k = Math.pow(2, (p.key || 0) / 12), soft = p.soft ? .6 : 1, rv = S.reverb(out, .35), bus = S.gain(.9); bus.connect(out); bus.connect(rv);
      const hiss = S.src('pink'); hiss.connect(S.filt('highpass', 3500)).connect(S.gain(.012)).connect(out);
      const prog = [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 349.23], [164.81, 207.65, 246.94, 293.66]];
      const timers = S.seq(p.bpm || 74, (i, t, six) => {
        const st = i % 16, bar = Math.floor(i / 16) % 4;
        if (st === 0 || st === 10) S.hit(bus, t, { f0: 110, f1: 45, d: .28, v: .55 * soft });
        if (st === 4 || st === 12) S.nz(bus, t, { type: 'bandpass', f: 1600, d: .16, v: .22 * soft, Q: .8 });
        if (st % 2 === 0) S.nz(bus, t, { f: 7500, d: .03, v: (st % 4 ? .05 : .08) * soft });
        if (st === 0) prog[bar].forEach((f, j) => S.tone(bus, t + j * .012, f * k, { d: six * 15, v: .035, type: 'triangle', cut: 1300, a: .03 }));
        if (st === 0 || st === 7) S.tone(bus, t, prog[bar][0] * k / 2, { d: six * 5, v: .12, type: 'sine', cut: 500 });
        if (st === 14 && Math.random() < .5) S.tone(bus, t, prog[bar][1 + Math.floor(Math.random() * 3)] * k * 2, { d: 1.2, v: .025, type: 'sine', cut: 3000 });
      }, .18);
      return { nodes: [hiss], timers };
    },
    // Cardio: four-on-the-floor, offbeat open hats, rolling bass
    pulse(S, out, p) {
      const k = Math.pow(2, (p.key || 0) / 12), bus = S.gain(.8), rv = S.reverb(out, .2); bus.connect(out); bus.connect(rv);
      const roots = [110, 110, 87.31, 98];
      const timers = S.seq(p.bpm || 126, (i, t, six) => {
        const st = i % 16, r = roots[Math.floor(i / 16) % 4] * k;
        if (st % 4 === 0) S.hit(bus, t, { f0: 150, f1: 48, d: .26, v: .85 });
        if (st % 4 === 2) S.nz(bus, t, { f: 6500, d: .09, v: .1 });
        if (st === 4 || st === 12) S.nz(bus, t, { type: 'bandpass', f: 1200, d: .12, v: .2, Q: 1.2 });
        if (st % 4 !== 0) S.tone(bus, t, r, { d: six * .9, v: .07, type: 'sawtooth', cut: 520, Q: 4 });
        if (st === 3 || st === 11) S.tone(bus, t, r * 4 * (st === 3 ? 1.5 : 1.335), { d: .18, v: .03, type: 'square', cut: 2600 });
      });
      return { nodes: [], timers };
    },
    // Strength: slow and heavy — big kick pattern, roomy snare, distorted sub bass
    heavy(S, out, p) {
      const c = S.ctx, k = Math.pow(2, (p.key || 0) / 12), bus = S.gain(.85), rv = S.reverb(out, .55); bus.connect(out);
      const sh = c.createWaveShaper(), cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 4); } sh.curve = cv;
      const dist = S.gain(.5); sh.connect(S.filt('lowpass', 420)).connect(dist).connect(bus);
      const roots = [55, 55, 65.41, 49];
      const timers = S.seq(p.bpm || 90, (i, t, six) => {
        const st = i % 16, r = roots[Math.floor(i / 16) % 4] * k;
        if ([0, 3, 8, 10].includes(st)) S.hit(bus, t, { f0: 120, f1: 38, d: .42, v: 1 });
        if (st === 4 || st === 12) { S.nz(bus, t, { type: 'bandpass', f: 900, d: .22, v: .38, Q: .6 }); S.nz(rv, t, { type: 'bandpass', f: 900, d: .3, v: .25 }); S.tone(bus, t, 180, { d: .12, v: .12, type: 'triangle', cut: 800 }); }
        if (st % 2 === 0) S.nz(bus, t, { f: 8000, d: .025, v: .05 });
        if (st === 0 || st === 8) S.tone(sh, t, r, { d: six * 7, v: .5, type: 'sawtooth', cut: 900 });
      });
      return { nodes: [], timers };
    },
    // Drive: synthwave — 16th arpeggio, wide pad, steady backbeat
    drive(S, out, p) {
      const k = Math.pow(2, (p.key || 0) / 12), bus = S.gain(.75), rv = S.reverb(out, .6); bus.connect(out); bus.connect(rv);
      const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
      const timers = S.seq(p.bpm || 104, (i, t, six) => {
        const st = i % 16, ch = chords[Math.floor(i / 16) % 4];
        if (st === 0 || st === 8) S.hit(bus, t, { f0: 130, f1: 46, d: .3, v: .75 });
        if (st === 4 || st === 12) S.nz(bus, t, { type: 'bandpass', f: 1400, d: .2, v: .26, Q: .7 });
        if (st % 2 === 0) S.nz(bus, t, { f: 9000, d: .03, v: .045 });
        S.tone(bus, t, ch[st % 3] * k * 2, { d: six * 1.6, v: .035, type: 'sawtooth', cut: 1800 + 600 * Math.sin(i / 20), Q: 5 });
        if (st % 2 === 0) S.tone(bus, t, ch[0] * k / 2, { d: six * 1.8, v: .1, type: 'sawtooth', cut: 380 });
        if (st === 0) ch.forEach(f => [-8, 8].forEach(dt => S.tone(bus, t, f * k, { d: six * 16, v: .018, type: 'sawtooth', cut: 1200, a: .4, det: dt })));
      });
      return { nodes: [], timers };
    },
    // Meditate: singing bowls over a low drone
    bowls(S, out) {
      const c = S.ctx, rv = S.reverb(out, 1.1), dry = S.gain(.4); dry.connect(out);
      const drone = [65.41, 98.0, 130.81].map((f, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = S.gain([.03, .02, .012][i]); o.connect(g); g.connect(dry); g.connect(rv); o.start(); return o; });
      const timers = [], bowl = () => {
        const t = c.currentTime + .05, f = [261.63, 392, 523.25, 329.63][Math.floor(Math.random() * 4)];
        [1, 2.76, 5.4].forEach((m, j) => S.tone(rv, t, f * m, { d: 9 - j * 2.5, v: [.05, .015, .006][j], type: 'sine', cut: 8000, a: .005 }));
        timers[0] = setTimeout(bowl, 6000 + Math.random() * 5000);
      };
      timers[0] = setTimeout(bowl, 800);
      return { nodes: drone, timers };
    },
    rain(S, out) {
      const a = S.src('pink'), b = S.src('brown');
      a.connect(S.filt('highpass', 600)).connect(S.filt('lowpass', 6500)).connect(S.gain(.55)).connect(out);
      b.connect(S.filt('lowpass', 380)).connect(S.gain(.5)).connect(out);
      const timers = [];
      const drip = () => { S.drop(out, .06 + Math.random() * .05, 1400 + Math.random() * 1800); timers[0] = setTimeout(drip, 400 + Math.random() * 1600); };
      drip();
      return { nodes: [a, b], timers };
    },
    stream(S, out) {
      const a = S.src('pink'), bp = S.filt('bandpass', 900, .6), lfo = S.ctx.createOscillator(), lg = S.gain(420);
      lfo.frequency.value = .17; lfo.connect(lg).connect(bp.frequency); lfo.start();
      a.connect(bp).connect(S.gain(1.4)).connect(out);
      const b = S.src('brown'); b.connect(S.filt('lowpass', 500)).connect(S.gain(.35)).connect(out);
      const timers = [];
      const bub = () => { S.drop(out, .04, 600 + Math.random() * 900); timers[0] = setTimeout(bub, 150 + Math.random() * 700); };
      bub();
      return { nodes: [a, b, lfo], timers };
    },
    rainforest(S, out) {
      const a = S.src('brown'), g = S.gain(.45), lfo = S.ctx.createOscillator(), lg = S.gain(.18);
      lfo.frequency.value = .07; lfo.connect(lg).connect(g.gain); lfo.start();
      a.connect(S.filt('lowpass', 1100)).connect(g).connect(out);
      const h = S.src('pink'); h.connect(S.filt('highpass', 4200)).connect(S.gain(.035)).connect(out);
      const rv = S.reverb(out, .35), timers = [];
      const bird = () => {
        const c = S.ctx, t = c.currentTime + .05, o = c.createOscillator(), e = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
        if (p.pan) p.pan.value = Math.random() * 1.6 - .8;
        const base = 2000 + Math.random() * 2200, notes = 2 + Math.floor(Math.random() * 4), gap = .1 + Math.random() * .08;
        o.type = 'sine'; e.gain.value = 0;
        for (let k = 0; k < notes; k++) {
          const tt = t + k * gap;
          o.frequency.setValueAtTime(base * (1 + Math.random() * .12), tt);
          o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * .2), tt + .06);
          e.gain.setValueAtTime(0, tt); e.gain.linearRampToValueAtTime(.035, tt + .012); e.gain.linearRampToValueAtTime(0, tt + .075);
        }
        o.connect(e).connect(p); p.connect(out); p.connect(rv); o.start(t); o.stop(t + notes * gap + .3);
        timers[0] = setTimeout(bird, 1800 + Math.random() * 5000);
      };
      timers[0] = setTimeout(bird, 1200);
      return { nodes: [a, h, lfo], timers };
    },
    instrumental(S, out) {
      const c = S.ctx, rv = S.reverb(out, .9), dry = S.gain(.45); dry.connect(out);
      const drone = [65.41 * 2, 98 * 2].map(fq => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = fq; const g = S.gain(.025); o.connect(g); g.connect(dry); g.connect(rv); o.start(); return o; });
      const scale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99];
      const timers = [];
      const note = () => {
        const t = c.currentTime + .05, f = scale[Math.floor(Math.random() * scale.length)];
        [[f, 'sine', .06], [f * 2, 'triangle', .012]].forEach(([fq, ty, v]) => {
          const o = c.createOscillator(), e = c.createGain(); o.type = ty; o.frequency.value = fq; e.gain.value = 0;
          e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .9); e.gain.exponentialRampToValueAtTime(.0001, t + 6);
          o.connect(e); e.connect(dry); e.connect(rv); o.start(t); o.stop(t + 6.2);
        });
        timers[0] = setTimeout(note, 1800 + Math.random() * 2600);
      };
      note();
      return { nodes: drone, timers };
    },
  },
  drop(out, v, fq) {
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), e = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(fq, t); o.frequency.exponentialRampToValueAtTime(fq * .55, t + .09);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .005); e.gain.exponentialRampToValueAtTime(.0001, t + .14);
    o.connect(e).connect(out); o.start(t); o.stop(t + .16);
  },
  play(kind) {
    if (!this.on || !settings.audio) return this.stop();
    if (!this.init()) return;
    if (kind === this.kind) return;
    this.stop();
    const tr = typeof TRACK === 'function' ? TRACK(kind) : null, g = tr ? tr.g : kind, p = tr && tr.p;
    if (!kind || kind === 'none' || !this.gens[g]) return;
    const out = this.ctx.createGain(); out.gain.value = 0; out.connect(this.master);
    out.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 2.5);
    this.cur = { out, ...this.gens[g](this, out, p || {}) }; this.kind = kind;
  },
  stop() {
    const cur = this.cur; this.cur = null; this.kind = null; if (!cur) return;
    cur.timers.forEach(clearTimeout);
    const t = this.ctx.currentTime; cur.out.gain.cancelScheduledValues(t); cur.out.gain.setValueAtTime(cur.out.gain.value, t); cur.out.gain.linearRampToValueAtTime(0, t + 1.4);
    setTimeout(() => { cur.nodes.forEach(n => { try { n.stop(); } catch {} }); cur.out.disconnect(); }, 1600);
  },
  setVolume(v) { if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .1); },
  water() { if (this.on && settings.audio) this.init(); },
  dropOnce() { if (!this.on || !settings.audio || !this.ctx) return; this.drop(this.master, .035, 1300 + Math.random() * 1500); },
  chime() {
    if (!this.init()) return;
    const c = this.ctx, rv = this.reverb(this.master, .7);
    [659.25, 783.99, 1046.5].forEach((f, i) => {
      const t = c.currentTime + .1 + i * .28, o = c.createOscillator(), e = c.createGain();
      o.type = 'sine'; o.frequency.value = f; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.09, t + .02); e.gain.exponentialRampToValueAtTime(.0001, t + 3);
      o.connect(e); e.connect(this.master); e.connect(rv); o.start(t); o.stop(t + 3.1);
    });
  }
};
