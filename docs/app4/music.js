/* Bloomin music: every track is generated live in the browser (Web Audio), so nothing is downloaded. */
const Music = {
  ctx: null, out: null, stopFns: [], vol: .7,
  init() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = this.vol; this.out.connect(this.ctx.destination);
      const sr = this.ctx.sampleRate, n = sr * 3, ir = this.ctx.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      this.ir = ir; this.bufs = {};
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  setVol(v) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(v * v, this.ctx.currentTime, .05); },
  pause() { if (this.ctx) this.ctx.suspend(); },
  resume() { if (this.ctx) this.ctx.resume(); },
  stop() { this.stopFns.forEach(f => f()); this.stopFns = []; },
  play(gen, opt = {}) {
    if (!this.init()) return; this.stop();
    const bus = this.ctx.createGain(); bus.gain.value = 0; bus.connect(this.out);
    bus.gain.setTargetAtTime(1, this.ctx.currentTime, .4);
    const timers = [], live = [];
    const api = { bus, timers, live, opt };
    (this.gens[gen] || this.gens.piano).call(this, api);
    this.stopFns.push(() => {
      const t = this.ctx.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0, t, .15);
      timers.forEach(clearTimeout); timers.length = 0; api.dead = true;
      setTimeout(() => { live.forEach(n => { try { n.stop(); } catch (e) {} }); bus.disconnect(); }, 800);
    });
  },
  // ---- building blocks ----
  rev(dst, wet = .4) { const c = this.ctx.createConvolver(); c.buffer = this.ir; const g = this.ctx.createGain(); g.gain.value = wet; c.connect(g).connect(dst); return c; },
  noise(kind = 'pink') {
    if (this.bufs[kind]) return this.bufs[kind];
    const sr = this.ctx.sampleRate, n = sr * 6, b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'pink') { b0 = .997 * b0 + w * .029591; b1 = .985 * b1 + w * .032534; b2 = .95 * b2 + w * .048056; d[i] = (b0 + b1 + b2 + w * .1848) * .9; }
      else { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
    }
    return this.bufs[kind] = b;
  },
  loopNoise(a, kind, f, type, v) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise(kind); s.loop = true;
    const fl = this.ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = this.ctx.createGain(); g.gain.value = v;
    s.connect(fl).connect(g).connect(a.bus); s.start(); a.live.push(s); return { s, fl, g };
  },
  note(dst, t, f, { d = .6, v = .12, type = 'sine', cut = 3000, a = .008, det = 0 } = {}) {
    const c = this.ctx, o = c.createOscillator(), e = c.createGain(), fl = c.createBiquadFilter();
    o.type = type; o.frequency.value = f; o.detune.value = det; fl.type = 'lowpass'; fl.frequency.value = cut;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(fl).connect(e).connect(dst); o.start(t); o.stop(t + d + .05);
  },
  kick(dst, t, v = .8, f0 = 130) {
    const c = this.ctx, o = c.createOscillator(), e = c.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + .34); o.connect(e).connect(dst); o.start(t); o.stop(t + .4);
  },
  hiss(dst, t, { f = 7000, d = .05, v = .12, type = 'highpass' } = {}) {
    const c = this.ctx, s = c.createBufferSource(), e = c.createGain(), fl = c.createBiquadFilter();
    s.buffer = this.noise('pink'); fl.type = type; fl.frequency.value = f;
    e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(e).connect(dst); s.start(t, Math.random() * 4); s.stop(t + d + .05);
  },
  // 16th-note clock with look-ahead
  clock(a, bpm, step, swing = 0) {
    const six = 60 / bpm / 4; let i = 0, next = this.ctx.currentTime + .15;
    const pump = () => { if (a.dead) return; while (next < this.ctx.currentTime + .35) { step(i, next + (i % 2 ? six * swing : 0), six); i++; next += six; } a.timers.push(setTimeout(pump, 70)); };
    pump();
  },
  hz: m => 440 * Math.pow(2, (m - 69) / 12),
  gens: {
    // soft solo piano, pentatonic, lots of space
    piano(a) {
      const rv = this.rev(a.bus, .55), dry = this.ctx.createGain(); dry.gain.value = .7; dry.connect(a.bus); dry.connect(rv);
      const scale = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81], chords = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
      let bar = 0;
      this.clock(a, 66, (i, t) => {
        if (i % 16 === 0) { const ch = chords[bar++ % 4]; ch.forEach((m, k) => this.note(dry, t + k * .03, this.hz(m), { d: 3.6, v: .06, type: 'triangle', cut: 1600 })); }
        if (i % 2 === 0 && Math.random() < .3) { const m = scale[Math.floor(Math.random() * scale.length)]; this.note(dry, t, this.hz(m), { d: 2.4, v: .08, type: 'sine' }); this.note(dry, t, this.hz(m + 12), { d: .9, v: .015, type: 'sine' }); }
      });
    },
    // late-night jazz trio: Rhodes comping, walking bass, brushes
    jazz(a) {
      const bpm = a.opt.bpm || 84, rv = this.rev(a.bus, .35), mix = this.ctx.createGain(); mix.gain.value = .9; mix.connect(a.bus); mix.connect(rv);
      const prog = [[50, 53, 57, 60], [43, 47, 50, 53], [48, 52, 55, 59], [45, 48, 52, 55]], roots = [38, 43, 36, 33];
      const walk = r => [r, r + 4, r + 7, r + 5];
      this.clock(a, bpm, (i, t, six) => {
        const bar = Math.floor(i / 16) % 4, s = i % 16, ch = prog[bar];
        if (s === 0 || s === 6 || (s === 10 && Math.random() < .5)) ch.forEach((m, k) => this.note(mix, t + k * .012, this.hz(m + 12), { d: 1.3, v: .045, type: 'sine', det: k * 4 }));
        if (s % 4 === 0) this.note(mix, t, this.hz(walk(roots[bar])[s / 4]), { d: .5, v: .2, type: 'triangle', cut: 700 });
        if (s % 4 === 0 || s % 4 === 3) this.hiss(mix, t, { f: 5000, d: .09, v: s % 4 ? .03 : .05, type: 'bandpass' });
        if (Math.random() < .07 && s % 2 === 0) this.note(mix, t, this.hz(ch[3] + 24 - 12 * Math.floor(Math.random() * 2)), { d: .5, v: .05, type: 'sine' });
      }, .33);
    },
    // rainy lo-fi: dusty 7th chords, soft kick & snare, vinyl hiss
    lofi(a) {
      const rv = this.rev(a.bus, .3), mix = this.ctx.createGain(); mix.connect(a.bus); mix.connect(rv);
      this.loopNoise(a, 'pink', 3800, 'highpass', .02); this.loopNoise(a, 'brown', 900, 'lowpass', .05);
      const prog = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]];
      this.clock(a, 76, (i, t) => {
        const s = i % 16, ch = prog[Math.floor(i / 16) % 4];
        if (s === 0) ch.forEach(m => this.note(mix, t, this.hz(m), { d: 2.6, v: .045, type: 'triangle', cut: 1100, a: .06 }));
        if (s === 0 || s === 10) this.kick(mix, t, .55, 110);
        if (s === 4 || s === 12) this.hiss(mix, t, { f: 1800, d: .16, v: .09, type: 'bandpass' });
        if (s % 2 === 0) this.hiss(mix, t, { f: 8000, d: .03, v: .025 });
        if (s === 8 && Math.random() < .6) this.note(mix, t, this.hz(ch[2] + 12), { d: .8, v: .04, type: 'sine' });
      }, .22);
    },
    // deep focus ambient pad
    ambient(a) {
      const rv = this.rev(a.bus, .8), chords = [[48, 55, 62, 67], [45, 52, 59, 64], [41, 48, 55, 64], [43, 50, 57, 62]]; let k = 0;
      const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain(), fl = this.ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900;
      lfo.frequency.value = .05; lg.gain.value = 500; lfo.connect(lg).connect(fl.frequency); lfo.start(); a.live.push(lfo); fl.connect(a.bus); fl.connect(rv);
      const swap = () => {
        if (a.dead) return; const t = this.ctx.currentTime;
        chords[k++ % 4].forEach((m, j) => [-6, 6].forEach(det => this.note(fl, t, this.hz(m), { d: 9, v: .03, type: 'sawtooth', a: 2.5, det: det + j })));
        a.timers.push(setTimeout(swap, 7000));
      };
      swap();
    },
    // upbeat four-on-the-floor for cardio
    pulse(a) {
      const bpm = a.opt.bpm || 124, mix = this.ctx.createGain(); mix.connect(a.bus); const rv = this.rev(a.bus, .2); mix.connect(rv);
      const bass = [45, 45, 57, 45, 48, 48, 60, 48, 43, 43, 55, 43, 41, 41, 53, 43], arp = [69, 72, 76, 79, 76, 72];
      this.clock(a, bpm, (i, t) => {
        const s = i % 16;
        if (s % 4 === 0) this.kick(mix, t, .85, 140);
        if (s % 4 === 2) this.hiss(mix, t, { f: 7000, d: .06, v: .09 });
        if (s === 4 || s === 12) this.hiss(mix, t, { f: 2200, d: .12, v: .1, type: 'bandpass' });
        if (s % 2 === 0) this.note(mix, t, this.hz(bass[(i / 2 | 0) % 16] - 12), { d: .2, v: .16, type: 'sawtooth', cut: 600 });
        if (s % 2 === 1) this.note(mix, t, this.hz(arp[i % 6]), { d: .16, v: .035, type: 'square', cut: 2600 });
      });
    },
    // heavy half-time beat for strength
    heavy(a) {
      const mix = this.ctx.createGain(); mix.connect(a.bus); const ws = this.ctx.createWaveShaper(), cv = new Float32Array(256);
      for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 4); } ws.curve = cv; const bg = this.ctx.createGain(); bg.gain.value = .35; ws.connect(bg).connect(mix);
      this.clock(a, 82, (i, t) => {
        const s = i % 16;
        if (s === 0 || s === 3 || s === 10) this.kick(mix, t, 1, 120);
        if (s === 8) { this.hiss(mix, t, { f: 1800, d: .22, v: .22, type: 'bandpass' }); this.kick(mix, t, .3, 200); }
        if (s % 2 === 0) this.hiss(mix, t, { f: 9000, d: .025, v: .05 });
        if (s === 0 || s === 6 || s === 10) this.note(ws, t, this.hz(s === 6 ? 31 : 28), { d: .45, v: .6, type: 'sawtooth', cut: 500 });
      });
    },
    // night-drive synthwave
    drive(a) {
      const mix = this.ctx.createGain(); mix.connect(a.bus); const rv = this.rev(a.bus, .45); mix.connect(rv);
      const prog = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]];
      this.clock(a, 100, (i, t) => {
        const s = i % 16, ch = prog[Math.floor(i / 16) % 4];
        if (s % 4 === 0) this.kick(mix, t, .7, 120);
        if (s === 4 || s === 12) this.hiss(mix, t, { f: 1500, d: .3, v: .12, type: 'bandpass' });
        if (s % 2 === 0) this.note(mix, t, this.hz(ch[0] - 24), { d: .22, v: .18, type: 'sawtooth', cut: 500 });
        this.note(mix, t, this.hz(ch[s % 3] + 12), { d: .14, v: .03, type: 'sawtooth', cut: 1800 });
        if (s === 0) ch.forEach(m => this.note(mix, t, this.hz(m), { d: 2.4, v: .025, type: 'sawtooth', cut: 1200, a: .3 }));
      });
    },
    // singing bowls
    bowls(a) {
      const rv = this.rev(a.bus, .9), notes = [48, 55, 60, 62, 67];
      const ring = () => {
        if (a.dead) return; const t = this.ctx.currentTime + .05, f = this.hz(notes[Math.floor(Math.random() * notes.length)]);
        [1, 2.71, 5.1].forEach((p, k) => this.note(rv, t, f * p, { d: 7 - k * 2, v: .09 / (k + 1), type: 'sine', a: .02 }));
        a.timers.push(setTimeout(ring, 3500 + Math.random() * 3500));
      };
      this.loopNoise(a, 'brown', 300, 'lowpass', .04); ring();
    },
    // forest rain
    rain(a) {
      this.loopNoise(a, 'pink', 1200, 'bandpass', .22); this.loopNoise(a, 'brown', 500, 'lowpass', .12);
      const drop = () => { if (a.dead) return; const t = this.ctx.currentTime + .02; this.note(a.bus, t, 1800 + Math.random() * 2500, { d: .05, v: .03, type: 'sine' }); a.timers.push(setTimeout(drop, 60 + Math.random() * 380)); };
      drop();
    },
  },
  chime() { if (!this.init()) return; const t = this.ctx.currentTime + .02; [76, 83, 88].forEach((m, k) => this.note(this.out, t + k * .12, this.hz(m), { d: 1.4, v: .12, type: 'sine' })); },
};
