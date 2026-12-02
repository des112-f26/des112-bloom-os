/* =========================================================
   Electric flowers — the app side. A flower is a reference "kind:seed";
   the 3D engine (a separate module) builds and draws it. This class keeps
   the old SeasonalFlower interface so every screen can use it unchanged.
   ========================================================= */
const KINDS = ['rose', 'lily', 'sunflower', 'lycoris', 'lotus', 'orchid', 'iris', 'dandelion'];
const KIND_NAMES = { rose: 'Chrome Rose', lily: 'Circuit Lily', sunflower: 'Brass Sunflower', lycoris: 'Optical Lycoris', lotus: 'Titanium Lotus', orchid: 'Pneumatic Orchid', iris: 'Prism Iris', dandelion: 'Antenna Dandelion' };
const DEFAULT_FLOWER = 'rose:20261201';
const hash32 = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const kindOf = ref => String(ref).split(':')[0];
const isRef = ref => KINDS.includes(kindOf(ref));
const randomRef = () => `${KINDS[Math.floor(Math.random() * KINDS.length)]}:${(Math.random() * 4294967295) >>> 0}`;
const refFromId = id => { const h = hash32(id); return `${KINDS[h % KINDS.length]}:${h}`; };
const flowerName = ref => KIND_NAMES[kindOf(ref)] || 'Electric flower';
// old code reads SPECIES[x].name: answer for any flower reference
const SPECIES = new Proxy({}, { get: (_, ref) => (typeof ref === 'string' ? { name: flowerName(ref), season: '' } : undefined) });
const whenEF = cb => { if (window.EFlora) cb(window.EFlora); else document.addEventListener('eflora-ready', () => cb(window.EFlora), { once: true }); };
const PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
// head-only cut-out (transparent PNG) for bouquets and small pickers; filled in when the engine has drawn it
const headCache = {};
function bloomUrl(ref) {
  if (headCache[ref]) return headCache[ref];
  const ph = PLACEHOLDER + '#' + encodeURIComponent(ref);
  if (!headCache['_p' + ref]) {
    headCache['_p' + ref] = 1;
    whenEF(E => E.snapshot(ref, { head: true }).then(u => { headCache[ref] = u; document.querySelectorAll('img').forEach(i => { if (i.getAttribute('src') === ph) i.src = u; }); }));
  }
  return ph;
}
const specimenNo = e => `No. ${String(e.no || 0).padStart(4, '0')}`;

class SeasonalFlower {
  constructor(ref, opt = {}) {
    this.species = ref; this.rate = opt.rate || .05; this.opt = opt;
    const el = this.el = document.createElement('div');
    el.className = 'e-flower' + (opt.small ? ' small' : '');
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', flowerName(ref));
    this.cur = { o: 1, w: 0, b: 0 }; this.tgt = { ...this.cur }; this.raf = 0;
    if (opt.small) {
      const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = PLACEHOLDER; el.appendChild(im);
      whenEF(E => E.snapshot(ref, {}).then(u => { if (u) im.src = u; }));
    } else {
      const c = document.createElement('canvas'); el.appendChild(c);
      whenEF(E => { this.view = E.view(c, ref, { interactive: !!opt.interactive, tapPulse: opt.tapPulse, zoom: opt.zoom, transparent: !!opt.transparent }); this.apply(); });
    }
  }
  mount(host) { host.innerHTML = ''; host.appendChild(this.el); return this; }
  set(o, w = 0, b = 0, immediate = false) {
    this.tgt = { o, w, b };
    if (immediate || settings.reduceMotion) { cancelAnimationFrame(this.raf); this.raf = 0; this.cur = { o, w, b }; this.apply(); return this; }
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
    return this;
  }
  tick = () => {
    let done = true;
    for (const k of ['o', 'w', 'b']) { const d = this.tgt[k] - this.cur[k]; if (Math.abs(d) > .0006) { this.cur[k] += d * this.rate; done = false; } else this.cur[k] = this.tgt[k]; }
    this.apply(); this.raf = done ? 0 : requestAnimationFrame(this.tick);
  };
  // o: how far it has opened; w: how far the day has worn it down (petals draw in, light fades, energy drains)
  apply() {
    if (!this.view) return;
    const o = clamp(this.cur.o), w = clamp(this.cur.w);
    this.view.set(o * (1 - .78 * w), (1 - .9 * w) * (.3 + .7 * o));
  }
  pulse() { if (this.view) this.view.pulse(); }
}
