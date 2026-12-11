import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:80]; s=s.replace(a,b)
# 1. flower kinds -> real flowers (old electric refs map onto a real flower, data kept)
rep("""const KINDS = ['rose', 'lily', 'sunflower', 'lycoris', 'lotus', 'orchid', 'iris', 'dandelion'];
const KIND_NAMES = { rose: 'Circuit Peony', iris: 'Circuit Iris', lily: 'Optical Lily', lycoris: 'Optical Cosmos', sunflower: 'Kinetic Anemone', dandelion: 'Kinetic Tulip', orchid: 'Fluid Orchid', lotus: 'Fluid Lily' };
const DEFAULT_FLOWER = 'rose:20261201';""",
"""/* real flowers: each is a time-lapse cut into frames (flowers/<dir>/NN.webp), bud -> full bloom */
const REAL = {
  alstro: { name: 'Alstroemeria', latin: 'Alstroemeria', dir: 'alstro', n: 48, acc: '#d9826f', credit: 'Pexels' },
  rose: { name: 'Garden Rose', latin: 'Rosa', dir: 'rose', n: 48, acc: '#c8407a', credit: 'Alex Tr, CC BY 3.0' },
  peony: { name: 'Peony', latin: 'Paeonia', dir: 'peony', n: 48, acc: '#c06fae', credit: 'Zuzka Slaninková, CC BY 3.0' },
  portulaca: { name: 'Portulaca', latin: 'Portulaca grandiflora', dir: 'portulaca', n: 48, acc: '#e2683a', credit: 'Ajith Samuel, CC BY 3.0' },
  queen: { name: 'Night Queen', latin: 'Epiphyllum oxypetalum', dir: 'epiphyllum', n: 41, acc: '#b09550', credit: 'Grant Nielsen, CC BY 3.0' },
};
const OLDKIND = { lily: 'alstro', orchid: 'alstro', iris: 'peony', lycoris: 'peony', lotus: 'queen', sunflower: 'portulaca', dandelion: 'portulaca' };
const KINDS = Object.keys(REAL);
const KIND_NAMES = Object.fromEntries(KINDS.map(k => [k, REAL[k].name]));
const DEFAULT_FLOWER = 'alstro:20261201';""")
rep("const kindOf = ref => String(ref).split(':')[0];\nconst isRef = ref => KINDS.includes(kindOf(ref));",
"const rawKind = ref => String(ref).split(':')[0];\nconst kindOf = ref => { const k = rawKind(ref); return REAL[k] ? k : (OLDKIND[k] || 'alstro'); };\nconst isRef = ref => !!(REAL[rawKind(ref)] || OLDKIND[rawKind(ref)]);")
rep("const flowerName = ref => KIND_NAMES[kindOf(ref)] || 'Electric flower';","const flowerName = ref => KIND_NAMES[kindOf(ref)] || 'Flower';")
# 2. images instead of the 3D engine
rep("""function bloomUrl(ref) {
  if (headCache[ref]) return headCache[ref];""","""const realFrame = (ref, i) => { const f = REAL[kindOf(ref)]; return `flowers/${f.dir}/${String(Math.max(0, Math.min(f.n - 1, Math.round(i)))).padStart(2, '0')}.webp`; };
const realPre = {};
function realPreload(ref) { const k = kindOf(ref); if (realPre[k]) return; realPre[k] = []; for (let i = 0; i < REAL[k].n; i++) { const im = new Image(); im.src = realFrame(ref, i); realPre[k].push(im); } }
function bloomUrl(ref) {
  return realFrame(ref, 99);""")
start=s.index("class SeasonalFlower {"); end=s.index("const currentSeason = () => 'none';")
s=s[:start]+"""class SeasonalFlower {
  constructor(ref, opt = {}) {
    this.species = ref; this.rate = opt.rate || .05; this.opt = opt;
    const el = this.el = document.createElement('div');
    el.className = 'e-flower real' + (opt.small ? ' small' : '') + (opt.transparent ? ' clear' : '');
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', flowerName(ref));
    this.cur = { o: 1, w: 0, b: 0 }; this.tgt = { ...this.cur }; this.raf = 0; this.n = REAL[kindOf(ref)].n;
    if (opt.small) { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = realFrame(ref, 99); el.appendChild(im); return; }
    el.innerHTML = '<div class="rf"><img class="a" alt="" draggable="false"><img class="b" alt="" draggable="false"></div>';
    this.rf = el.firstChild; this.a = this.rf.children[0]; this.b = this.rf.children[1];
    realPreload(ref); this.view = true; this.apply();
    if (opt.interactive) {
      let sx = 0, sy = 0, down = false, moved = false;
      el.addEventListener('pointerdown', e => { down = true; moved = false; sx = e.clientX; sy = e.clientY; });
      el.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) + Math.abs(e.clientY - sy) > 8) { if (!moved && opt.onDrag) opt.onDrag(true); moved = true; this.sway(dx); } });
      const up = e => { if (!down) return; down = false; if (moved) { if (opt.onDrag) opt.onDrag(false); this.sway(0); return; }
        if (opt.tapPulse !== false) this.pulse();
        if (opt.onTap) { const r = this.rf.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; opt.onTap(y < .45 ? 'structure' : y < .6 ? 'core' : y < .85 ? 'stem' : 'base', e); } };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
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
  // o: how far it has opened (picks the video frame); w: how far the day has worn it (it fades and greys a little)
  apply() {
    if (!this.a) return;
    const o = clamp(this.cur.o), w = clamp(this.cur.w), f = o * (1 - .35 * w) * (this.n - 1), i = Math.floor(f), t = f - i;
    const sa = realFrame(this.species, i), sb = realFrame(this.species, i + 1);
    if (this.a.getAttribute('src') !== sa) this.a.src = sa;
    if (this.b.getAttribute('src') !== sb) this.b.src = sb;
    this.b.style.opacity = t.toFixed(3);
    this.rf.style.filter = w > .01 ? `saturate(${(1 - .55 * w).toFixed(3)}) brightness(${(1 - .12 * w).toFixed(3)})` : '';
  }
  sway(dx) { if (this.rf) this.rf.style.setProperty('--sw', `${Math.max(-9, Math.min(9, dx / 14)).toFixed(2)}deg`); }
  pulse() { if (!this.rf) return; this.rf.classList.remove('pulse'); void this.rf.offsetWidth; this.rf.classList.add('pulse'); }
}
"""+s[end:]
# 3. styles for the real flower
rep(".e-flower canvas{display:block;width:100%;height:100%}",""".e-flower canvas{display:block;width:100%;height:100%}
.e-flower.real{background:radial-gradient(120% 90% at 50% 40%,#fbf8f1,#efe9dc)}
.e-flower.real.clear{background:transparent;box-shadow:none}
.e-flower .rf{position:absolute;inset:6%;transform-origin:50% 100%;transform:rotate(var(--sw,0deg));transition:transform .9s cubic-bezier(.2,.9,.3,1.3)}
.e-flower .rf img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none;pointer-events:none}
.e-flower .rf.pulse{animation:rfPulse .7s cubic-bezier(.2,.9,.3,1.4)}
@keyframes rfPulse{0%{scale:1}35%{scale:1.05}100%{scale:1}}
.e-flower.small img{object-fit:contain!important;background:radial-gradient(120% 90% at 50% 40%,#fbf8f1,#efe9dc)}""")
open(p,'w').write(s); print('ok')
