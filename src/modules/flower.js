/* =========================================================
   SeasonalFlower — real photographs (cut out, transparent),
   driven by open (0 bud → 1 full bloom) and wilt (0 fresh → 1 dried).
   Lifecycle position t = open + wilt  (0 … 2).
   Each species has photo keyframes along t; between keyframes the
   photos cross-fade while size, tilt and colour (filter) interpolate.
   Stages without a real photo reuse the nearest photo with a
   faded / dried colour treatment.
   ========================================================= */
const DRY1 = { sat: .62, sep: .28, bri: .98 }, DRY2 = { sat: .3, sep: .62, bri: .9 };
const PHOTO_KEYS = {
  sunflower: [
    { t: 0,    src: '1-bud',   s: .42 },
    { t: .5,   src: '2-half',  s: .64 },
    { t: 1,    src: '3-bloom', s: 1 },
    { t: 1.35, src: '4-wilt',  s: .9 },
    { t: 1.7,  src: '5-dry',   s: .74 },
    { t: 2,    src: '5-dry-b', s: .8, f: { sat: .85, sep: 0, bri: .96 } },
  ],
  chrysanthemum: [
    { t: 0,    src: '1-bud',   s: .4, r: -8 },
    { t: 1,    src: '3-bloom', s: 1 },
    { t: 1.45, src: '4-wilt',  s: .92, f: { sat: .85, sep: .05, bri: .98 } },
    { t: 2,    src: '4-wilt',  s: .82, r: -7, f: { sat: .42, sep: .5, bri: .86 } },
  ],
  cherry: [
    { t: 0,    src: '1-bud',   s: .6, r: -6 },
    { t: .5,   src: '2-half',  s: .82 },
    { t: 1,    src: '3-bloom', s: 1 },
    { t: 1.45, src: '4-wilt',  s: .86, r: 6 },
    { t: 2,    src: '4-wilt',  s: .78, r: 12, f: DRY2 },
  ],
  plum: [
    { t: 0,   src: '1-bud',   s: .78, r: -4 },
    { t: .5,  src: '2-half',  s: .86 },
    { t: 1,   src: '3-bloom', s: 1 },
    { t: 1.5, src: '3-bloom', s: .95, r: 4, f: DRY1 },
    { t: 2,   src: '3-bloom', s: .86, r: 8, f: DRY2 },
  ],
  tulip: [
    { t: 0,    src: '1-bud',   s: .58 },
    { t: .5,   src: '2-half',  s: .76 },
    { t: 1,    src: '3-bloom', s: 1 },
    { t: 1.45, src: '4-wilt',  s: .96, r: 4 },
    { t: 2,    src: '5-dry',   s: .86, r: -4, f: { sat: .8, sep: .15, bri: .95 } },
  ],
  lotus: [
    { t: 0,    src: '1-bud',   s: .6 },
    { t: .5,   src: '2-half',  s: .78 },
    { t: 1,    src: '3-bloom', s: 1 },
    { t: 1.5,  src: '4-wilt',  s: .7 },
    { t: 2,    src: '5-dry',   s: .72, r: -6 },
  ],
  dahlia: [
    { t: 0,    src: '1-bud',   s: .42, r: -4 },
    { t: .5,   src: '2-half',  s: .66 },
    { t: 1,    src: '3-bloom', s: .9 },
    { t: 1.5,  src: '3-bloom', s: .86, r: 6, f: DRY1 },
    { t: 2,    src: '3-bloom', s: .78, r: 12, f: DRY2 },
  ],
  hellebore: [
    { t: 0,    src: '1-bud',   s: .48, r: -6 },
    { t: 1,    src: '3-bloom', s: .86 },
    { t: 1.5,  src: '3-bloom', s: .82, r: 6, f: DRY1 },
    { t: 2,    src: '3-bloom', s: .74, r: 12, f: DRY2 },
  ],
};
const photoUrl = (sp, src) => `assets/flowers/${sp}/${src}.webp`;
// soften edges where the original photo was cropped tightly
const PHOTO_MASK = { 'chrysanthemum/4-wilt': 'radial-gradient(ellipse 46% 44% at 50% 47%, #000 72%, transparent 100%)' };
// preload every photo once so cross-fades never flash
Object.entries(PHOTO_KEYS).forEach(([sp, ks]) => [...new Set(ks.map(k => k.src))].forEach(s => { const i = new Image(); i.src = photoUrl(sp, s); }));

// petal shapes + colours, only used for the small petals that drift during the celebration
const PETAL = {
  cherry: 'M0,0 C-24,-8 -38,-46 -31,-70 C-26,-84 -12,-88 -4,-80 L0,-73 L4,-80 C12,-88 26,-84 31,-70 C38,-46 24,-8 0,0Z',
  plum: 'M0,0 C-33,-5 -46,-54 -25,-72 C-12,-82 12,-82 25,-72 C46,-54 33,-5 0,0Z',
  sunflower: 'M0,0 C-9,-9 -13,-52 -7,-82 Q-1,-96 4,-86 C12,-56 9,-10 0,0Z',
  chrysanthemum: 'M0,0 C-4,-14 -8,-56 -6.5,-82 Q0,-93 6.5,-82 C8,-56 4,-14 0,0Z',
};
PETAL.tulip = PETAL.plum; PETAL.hellebore = PETAL.plum; PETAL.lotus = PETAL.plum; PETAL.dahlia = PETAL.chrysanthemum;
const PETAL_COLORS = {
  cherry: ['#E59AAE', '#F4CDD7', '#FDF1F4'], plum: ['#B0213F', '#D23E5E', '#E77790'],
  sunflower: ['#D7870F', '#F0B021', '#F7CD45'], chrysanthemum: ['#B83A1A', '#E0602E', '#F2A25A'],
  tulip: ['#B5121B', '#D8302F', '#EE6A55'], lotus: ['#D9577F', '#EE9AB4', '#FADDE6'],
  dahlia: ['#D9774A', '#EDA27A', '#F6CDAE'], hellebore: ['#7E2346', '#B2557A', '#D99AB4'],
};

/* Layered photo flower.
   Each photo is stacked as depth layers: the full photo at the back, then
   progressively smaller centre crops (soft radial masks) lifted toward the
   viewer with translateZ. Tilting the flower makes the centre rise out of the
   outer petals, which reads as a real, rounded bloom.
   Chain (all preserve-3d, no filters/opacity on ancestors so depth survives):
   .photo-flower > .pf-tilt (touch tilt) > .pf-g (size/rotation) > .pf-src (one photo) > img layers */
const LAYERS = [            // [mask radius %, depth step]
  [null, 0],
  [44, 1],
  [29, 2],
  [15, 3.1],
];
class SeasonalFlower {
  constructor(species, opt = {}) {
    this.species = species;
    this.keys = PHOTO_KEYS[species];
    this.rate = opt.rate || .05;
    const el = this.el = document.createElement('div');
    el.className = 'photo-flower' + (opt.small ? ' small' : '');
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', SPECIES[species].name);
    const layers = opt.small ? LAYERS.slice(0, 1) : LAYERS;
    if (!opt.small) el.insertAdjacentHTML('beforeend', '<i class="pf-shadow" aria-hidden="true"></i>');
    this.tilt = document.createElement('div'); this.tilt.className = 'pf-tilt'; el.appendChild(this.tilt);
    this.g = document.createElement('div'); this.g.className = 'pf-g'; this.tilt.appendChild(this.g);
    this.srcs = {};
    for (const src of new Set(this.keys.map(k => k.src))) {
      const box = document.createElement('div'); box.className = 'pf-src'; box.style.setProperty('--op', 0);
      const mk = PHOTO_MASK[species + '/' + src];
      layers.forEach(([r, k], i) => {
        const im = document.createElement('img');
        im.src = photoUrl(species, src); im.alt = ''; im.decoding = 'async'; im.draggable = false;
        im.className = i ? 'pf-layer up' : 'pf-layer';
        im.style.setProperty('--k', k);
        // each layer is a soft ring: it hides what the layer above shows (so nothing appears twice)
        // and overlaps it a little, so no gap opens when the flower is turned
        const masks = [], next = layers[i + 1] && layers[i + 1][0];
        if (r || next) {
          const hole = next ? `transparent ${next - 15}%, #000 ${next - 6}%` : '#000 0%';
          const rim = r ? `#000 ${r - 5}%, transparent ${r + 6}%` : '#000 100%';
          masks.push(`radial-gradient(circle at 50% 50%, ${hole}, ${rim})`);
        }
        if (mk) masks.push(mk);
        if (masks.length) { im.style.webkitMaskImage = masks.join(','); im.style.maskImage = masks.join(','); if (masks.length > 1) { im.style.webkitMaskComposite = 'source-in'; im.style.maskComposite = 'intersect'; } }
        box.appendChild(im);
      });
      this.g.appendChild(box); this.srcs[src] = box;
    }
    this.cur = { o: 0, w: 0, b: 0 }; this.tgt = { ...this.cur }; this.raf = 0;
    if (opt.interactive) this.bindTouch();
    this.draw();
  }
  mount(host) { host.innerHTML = ''; host.appendChild(this.el); return this; }
  set(o, w = 0, b = 0, immediate = false) {
    this.tgt = { o, w, b };
    if (immediate || settings.reduceMotion) { cancelAnimationFrame(this.raf); this.raf = 0; this.cur = { o, w, b }; this.draw(); return; }
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }
  tick = () => {
    let done = true;
    for (const k of ['o', 'w', 'b']) {
      const d = this.tgt[k] - this.cur[k];
      if (Math.abs(d) > .0006) { this.cur[k] += d * this.rate; done = false; } else this.cur[k] = this.tgt[k];
    }
    this.draw();
    this.raf = done ? 0 : requestAnimationFrame(this.tick);
  };
  draw() {
    const { o, w, b } = this.cur, K = this.keys;
    const t = clamp(o) + clamp(w);
    let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
    const A = K[i], B = K[i + 1], f = ease(clamp((t - A.t) / (B.t - A.t)));
    // cross-fade: both photos fully opaque through the middle, so the flower never turns see-through
    for (const src in this.srcs) this.srcs[src].style.setProperty('--op', 0);
    if (A.src === B.src) this.srcs[A.src].style.setProperty('--op', 1);
    else { this.srcs[A.src].style.setProperty('--op', Math.min(1, 2 * (1 - f)).toFixed(3)); this.srcs[B.src].style.setProperty('--op', Math.min(1, 2 * f).toFixed(3)); }
    const fa = { sat: 1, sep: 0, bri: 1, ...A.f }, fb = { sat: 1, sep: 0, bri: 1, ...B.f };
    const sat = lerp(fa.sat, fb.sat, f) * (1 + .15 * b), sep = lerp(fa.sep, fb.sep, f), bri = lerp(fa.bri, fb.bri, f) * (1 + .03 * b);
    const s = lerp(A.s, B.s, f) * (1 + .06 * b), r = lerp(A.r || 0, B.r || 0, f);
    this.g.style.transform = `rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    // colour treatment goes on each image (a filter on an ancestor would flatten the 3D layers)
    this.el.style.setProperty('--pf-filter', `saturate(${sat.toFixed(3)}) sepia(${sep.toFixed(3)}) brightness(${bri.toFixed(3)})`);
    // a bud is tight and flat; an open bloom has more depth between its petal rings
    this.el.style.setProperty('--open', (.35 + .65 * clamp(o) * (1 - .45 * clamp(w))).toFixed(3));
  }
  /* touch: drag to turn the flower in 3D, tap to see it turn on its own */
  bindTouch() {
    const el = this.el; let start = null, moved = false;
    const setTilt = (rx, ry) => { el.style.setProperty('--rx', rx.toFixed(1) + 'deg'); el.style.setProperty('--ry', ry.toFixed(1) + 'deg'); };
    el.addEventListener('pointerdown', e => {
      start = { x: e.clientX, y: e.clientY }; moved = false;
      el.setPointerCapture?.(e.pointerId); el.classList.add('held');
    });
    el.addEventListener('pointermove', e => {
      if (!start) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - start.x) / r.width, dy = (e.clientY - start.y) / r.height;
      if (Math.hypot(dx, dy) > .02) moved = true;
      setTilt(clamp(-dy * 90, -38, 38), clamp(dx * 90, -42, 42));
    });
    const release = () => {
      if (!start) return; start = null; el.classList.remove('held');
      if (!moved && !settings.reduceMotion) { el.classList.remove('showoff'); void el.offsetWidth; el.classList.add('showoff'); setTimeout(() => el.classList.remove('showoff'), 2400); }
      setTilt(0, 0);
    };
    el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release); el.addEventListener('lostpointercapture', release);
  }
}
