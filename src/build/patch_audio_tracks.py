import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modules', 'audio.js')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

# generators get params; a track id "style:i" resolves through TRACK()
rep("    this.cur = { out, ...this.gens[kind](this, out) }; this.kind = kind;",
    "    this.cur = { out, ...this.gens[g](this, out, p || {}) }; this.kind = kind;")
rep("    if (!kind || kind === 'none' || !this.gens[kind]) return;",
    "    const tr = typeof TRACK === 'function' ? TRACK(kind) : null, g = tr ? tr.g : kind, p = tr && tr.p;\n    if (!kind || kind === 'none' || !this.gens[g]) return;")
rep("  gens: {", r"""  /* ---- drum machine & synth voices for the task tapes ---- */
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
    },""")
open(p, 'w').write(s)
print('ok')
