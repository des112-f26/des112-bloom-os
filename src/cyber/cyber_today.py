"""Cyber build, step 2: Today as an interactive poster. Reads bloom-clock/electric.html, writes bloom-clock/cyber.html.
The tab bar and the tape page are untouched; there is no Lock in button on Today."""
import os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
root = sys.argv[1]
s = open(os.path.join(root, 'electric.html')).read()

def rep(a, b):
    global s
    assert a in s, 'MISSING: ' + a[:90]
    s = s.replace(a, b, 1)

# fonts
m = re.search(r'<link href="https://fonts\.googleapis\.com/css2\?[^"]*" rel="stylesheet">', s); assert m
s = s.replace(m.group(0), m.group(0) + '\n<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">', 1)

# ---------- engine hooks (only in this build): no floor, aim the camera at the head, tap picks a part ----------
rep("if (this.opt.transparent) this.st.scene.background = null; frame(this.st.cam, w / h, this.opt.zoom || 1);",
    "if (this.opt.transparent) this.st.scene.background = null; if (this.opt.bare && this.st.floor) this.st.floor.visible = false; frame(this.st.cam, w / h, this.opt.zoom || 1); if (this.opt.aim != null) { const fp = focusPoint(this.f); this.st.cam.lookAt(0, fp.y + this.opt.aim, 0); this.st.cam.updateMatrixWorld(); }")
rep("c.addEventListener('pointerdown', e => { st = {", "c.addEventListener('pointerdown', e => { if (this.opt.onDrag) this.opt.onDrag(true); st = {")
rep("const end = e => { if (!st) return; if (!st.rot && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 8 && performance.now() - st.t < 350 && this.opt.tapPulse !== false) this.pulse(); st = null; };",
    "const end = e => { if (this.opt.onDrag) this.opt.onDrag(false); if (!st) return; if (!st.rot && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 8 && performance.now() - st.t < 350) { if (this.opt.tapPulse !== false) this.pulse(); if (this.opt.onTap) this.opt.onTap(this.pick(e.clientX, e.clientY), e); } st = null; };")
rep("  pulse() {\n", """  pick(x, y) {
    const r = this.c.getBoundingClientRect(), nd = new THREE.Vector2((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); this.f.root.updateMatrixWorld(true); rc.setFromCamera(nd, this.st.cam);
    const hit = rc.intersectObject(this.f.root, true).find(h => h.object.visible && !h.object.isSprite);
    if (!hit) return null;
    const fp = focusPoint(this.f), p = hit.point;
    return p.distanceTo(fp) < .3 ? 'core' : p.y > fp.y - .5 ? 'structure' : p.y < FLOOR + .3 ? 'base' : 'stem';
  }
  pulse() {
""")
rep("transparent: !!opt.transparent });", "transparent: !!opt.transparent, bare: !!opt.bare, aim: opt.aim, onTap: opt.onTap, onDrag: opt.onDrag });")

rep('stroke="${tapeColor(t)}" stroke-width="18"', 'stroke="${pxTapeCol(t, rows)}" stroke-width="18"')
rep('style="--c:${tapeColor(t)}"><i></i>', 'style="--c:${pxTapeCol(t, rows)}"><i></i>')
rep("const Donut = {", "const PX_HUES = ['#CDF564', '#F037A5', '#9BF0E1', '#FF4632', '#6A4BFF'];\nconst pxTapeCol = (t, rows) => PX_HUES[Math.max(0, rows.findIndex(([id]) => id === t.id)) % PX_HUES.length];\nconst Donut = {")
# brighter light at all hours (this build only): night only a little darker than day
rep("const s = new THREE.Scene(), k = night ? .22 : 1;", "const s = new THREE.Scene(), k = night ? .78 : 1;")
rep("function stageNight(st, k) { const n = k > .5; st.scene.background = n ? BGT.night : BGT.day; st.scene.environment = n ? ENV.night : ENV.day; st.key.intensity = lerp(2.2, .45, k); st.rim.intensity = lerp(2.6, 1.2, k); st.fill.intensity = lerp(.12, .03, k); }",
    "function stageNight(st, k) { const n = k > .5; st.scene.background = n ? BGT.night : BGT.day; st.scene.environment = ENV.day; st.key.intensity = lerp(2.4, 2.0, k); st.rim.intensity = lerp(2.8, 2.4, k); st.fill.intensity = lerp(.16, .12, k); }")
rep("R.toneMappingExposure = .95;", "R.toneMappingExposure = 1.08;")

# ---------- the earlier colour-film flowers (Circuit / Optical / Kinetic / Fluid families) replace the eight chrome species in this build ----------
_lab = os.path.join(root, '_lab', 'electric-flora.v3.html'); _v = open(_lab).read().split('\n')
_i = next(i for i, l in enumerate(_v) if l.startswith('const $ = s => document.querySelector(s);'))
_j = next(i for i, l in enumerate(_v) if l.startswith('/* ---------------- studio'))
V3CODE = '\n'.join(_v[_i:_j])
rep("const views = new Set();", """const V3 = (() => {
""" + V3CODE + """
  return { makeSpec, buildFlower, FORMS, mulberry32 };
})();
const V3MAP = { rose: ['circuit', 'peony'], iris: ['circuit', 'iris'], lily: ['optical', 'lily'], lycoris: ['optical', 'cosmos'], sunflower: ['kinetic', 'anemone'], dandelion: ['kinetic', 'tulip'], orchid: ['fluid', 'orchid'], lotus: ['fluid', 'lily'] };
function v3Build(kind, seed) {
  const [se, fk] = V3MAP[kind] || V3MAP.rose, sp = V3.makeSpec(seed, 0, se);
  if (sp.formKey !== fk) { sp.formKey = fk; sp.form = V3.FORMS[fk]; sp.rings = sp.form.rings(V3.mulberry32(seed ^ 0x51ed)); }
  const f = V3.buildFlower(sp, 1); f.focus = f.head; f.spec = sp; return f;
}
const V3INFO = {
  circuit: { structure: 'Film petals on metal frames, opened by pistons', core: 'Processor on an exposed circuit board, ring of LEDs', stem: 'Segmented carbon and steel spine, drive motor, steel base' },
  optical: { structure: 'Film petals on metal frames around a fibre-optic stamen bundle', core: 'Camera-iris core that opens with the flower', stem: 'Light-carrying conduit with carbon clamps, steel base' },
  kinetic: { structure: 'Perforated steel petals mixed with film, pushed open by pistons', core: 'Exposed gear train turned by a geared motor', stem: 'Segmented spine with a second motor, steel base' },
  fluid: { structure: 'Membrane petals with liquid veins', core: 'Sealed reservoir and pump', stem: 'Clear fluid lines clipped to the spine, steel base' } };
const views = new Set();""")
rep("function buildRef(ref) { const { sp, seed } = parseRef(ref); return sp.build(mulberry32(seed)); }",
    "function buildRef(ref) { const { sp, seed } = parseRef(ref); return v3Build(sp.key, seed); }")
rep("info: Object.fromEntries(SPECIES.map(s => [s.key, { name: s.name, structure: s.structure, core: s.core, stem: s.stem, motion: s.motion }])),",
    "info: Object.fromEntries(SPECIES.map(s => [s.key, { name: s.name, ...V3INFO[V3MAP[s.key][0]] }])),")
rep("const KIND_NAMES = { rose: 'Chrome Rose', lily: 'Circuit Lily', sunflower: 'Brass Sunflower', lycoris: 'Optical Lycoris', lotus: 'Titanium Lotus', orchid: 'Pneumatic Orchid', iris: 'Prism Iris', dandelion: 'Antenna Dandelion' };",
    "const KIND_NAMES = { rose: 'Circuit Peony', iris: 'Circuit Iris', lily: 'Optical Lily', lycoris: 'Optical Cosmos', sunflower: 'Kinetic Anemone', dandelion: 'Kinetic Tulip', orchid: 'Fluid Orchid', lotus: 'Fluid Lily' };")
s = s.replace('>Chrome Rose<small>', '>Circuit Peony<small>')

# ---------- Today markup ----------
m = re.search(r'<section class="screen" data-screen="today" id="today">.*?</section>', s, re.S); assert m
s = s.replace(m.group(0), '''<section class="screen px" data-screen="today" id="today">
  <header class="px-top">
    <div><p class="px-brand">BLOOM<span>IN</span></p><p class="px-line" id="pxLine">DEC 01 / SYS ONLINE</p></div>
    <button class="px-sq" data-go="prefs" aria-label="Settings"><span data-icon="sliders" data-size="18"></span></button>
  </header>
  <div class="px-poster" id="todayCard">
    <i class="px-block" aria-hidden="true"></i>
    <i class="px-slash" aria-hidden="true"></i>
    <svg class="px-orbit back" viewBox="0 0 100 40" aria-hidden="true"><path d="M2 20A48 17 0 0 1 98 20"/><g id="pxTicksB"></g></svg>
    <div class="flower-stage"><div class="flower-sway" id="todayFlower"></div></div>
    <svg class="px-orbit front" viewBox="0 0 100 40" aria-hidden="true"><path d="M98 20A48 17 0 0 1 2 20"/><g id="pxTicks"></g></svg>
    <span class="px-no" id="pxNo">[000]</span>
    <span class="px-rot" id="pxRot">ROT 000&deg;</span>
    <div class="px-tip" id="pxTip" hidden><b></b><span></span></div>
    <div class="px-copy">
      <h1 class="sr-only">Today</h1>
      <div class="px-state"><span id="pxState">EVENING / FADING</span><span class="time-big num" id="timeBig" hidden></span></div>
      <div class="px-life" id="pxLife" aria-label="Day progress"></div>
      <button class="px-show" id="revealBtn" aria-pressed="false"><span id="revealLabel">SHOW TIME</span></button>
    </div>
  </div>
  <div hidden><p id="todayDate"></p><p id="greeting"></p><span id="phase"></span><i id="phaseDot"></i><button id="flowerName"></button><button id="wakeNote"></button>
    <button data-go="garden" id="pxChange"></button><button data-go="reminders" id="remTile"><span id="remTileT"></span><span id="remTileS"></span></button>
    <button id="focusTile"><span id="focusTileT"></span><span id="focusTileS"></span></button></div>
  <div hidden><button id="reflectBanner"></button></div>
</section>''', 1)

# ---------- Today behaviour ----------
rep("Today.view = new SeasonalFlower(sp, { rate: .04, interactive: true }).mount($('#todayFlower'));",
    "Today.view = new SeasonalFlower(sp, { rate: .04, interactive: true, transparent: true, bare: true, zoom: 1.5, aim: -.08, onTap: pxTap, onDrag: pxDrag }).mount($('#todayFlower')); pxAccent(sp); whenEF(() => setTimeout(fitToday, 50));")
rep("    $('#wakeNote').textContent = `${settings.wake} – ${settings.sleep}`;\n    fitToday();",
    "    $('#wakeNote').textContent = `${settings.wake} – ${settings.sleep}`;\n    pxToday(now, p, awake);\n    fitToday();")
# the poster fills the screen down to just above the tab bar
m = re.search(r'function fitToday\(\) \{.*?\n\}\n', s, re.S); assert m
s = s.replace(m.group(0), r"""function fitToday() {
  const sec = $('#today'), po = $('#todayCard'), nav = $('#tabs');
  if (!sec || !po || !nav || screen !== 'today' || !sec.offsetParent) return;
  const scrolled = ($('#scroller') && $('#scroller').scrollTop) || window.scrollY || 0;
  const top = po.getBoundingClientRect().top + scrolled, ring = nav.querySelector('.lock-ring');
  const lim = Math.min(nav.getBoundingClientRect().top, ring ? ring.getBoundingClientRect().top : 1e9) + scrolled - 8;
  const h = Math.round(Math.max(380, Math.min(760, lim - top)));
  if (Math.abs(h - po.offsetHeight) > 1) po.style.height = h + 'px';
  const v = Today.view && Today.view.view; if (v) { const z = clamp(h / 620 * 1.55, 1.05, 1.6) * .85, el = $('#todayFlower'), W = el ? el.offsetWidth : 0, H = el ? el.offsetHeight || 1 : 1, vf = a => a >= .75 ? 30 : 2 * Math.atan(Math.tan(15 * Math.PI / 180) * .75 / a) * 180 / Math.PI; v.opt.zoom = W ? z * vf(W / H) / vf(W * 116 / 176 / H) : z; };
}
""", 1)
rep("const Today = {\n  view: null,", r"""// each kind of flower brings its own accent colour
const PX_C = { blue: ['#4100F5', 'color(display-p3 .22 0 1)'], citric: ['#CDF564', 'color(display-p3 .84 1 .3)'], aqua: ['#9BF0E1', 'color(display-p3 .52 1 .9)'],
  fuchsia: ['#F037A5', 'color(display-p3 1 .12 .7)'], tangerine: ['#FF4632', 'color(display-p3 1 .26 .12)'] };
const PX_SET = { rose: ['fuchsia', 'tangerine', 'citric', 'citric'], lily: ['tangerine', 'citric', 'aqua', 'tangerine'], sunflower: ['citric', 'tangerine', 'fuchsia', 'citric'],
  lycoris: ['tangerine', 'fuchsia', 'blue', 'tangerine'], lotus: ['aqua', 'blue', 'citric', 'aqua'], orchid: ['fuchsia', 'aqua', 'blue', 'fuchsia'],
  iris: ['blue', 'fuchsia', 'aqua', 'aqua'], dandelion: ['blue', 'aqua', 'citric', 'citric'] };
const PX_P3 = window.CSS && CSS.supports && CSS.supports('color', 'color(display-p3 1 0 0)');
function pxAccent(ref) {
  const set = PX_SET[kindOf(ref)] || PX_SET.rose, t = $('#today'), c = k => PX_C[k][PX_P3 ? 1 : 0];
  ['--g1', '--g2', '--g3', '--acc'].forEach((v, i) => { t.style.setProperty(v, c(set[i])); document.documentElement.style.setProperty(v, c(set[i])); });
}
function pxCycle(p, awake) {
  if (!awake) return 'NIGHT / DORMANT';
  return p < .16 ? 'MORNING / OPENING' : p < .3 ? 'MIDDAY / FULL BLOOM' : p < .58 ? 'AFTERNOON / DRAWING IN' : p < .84 ? 'EVENING / FADING' : 'LATE / DIMMING';
}
function pxToday(now, p, awake) {
  const e = typeof homeEntry === 'function' ? homeEntry() : null;
  $('#pxLine').textContent = `${now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()} ${String(now.getDate()).padStart(2, '0')} / SYS ${awake ? 'ONLINE' : 'STANDBY'}`;
  $('#pxNo').textContent = `[${String((e && e.no) || 0).padStart(3, '0')}]`;
  $('#pxState').textContent = pxCycle(p, awake);
  const n = 24, on = awake ? Math.round(clamp(p) * n) : 0;
  $('#pxLife').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('');
  $('#revealLabel').textContent = settings.revealTime ? 'HIDE TIME' : 'SHOW TIME';
  pxAccent(currentSpecies()); pxOrbit.start();
}
// tap a part of the machine: a short label appears where you touched
const PX_PART = { structure: 'PETALS', core: 'CORE', stem: 'STEM', base: 'BASE' };
let pxTipT = 0;
function pxTap(part, ev) {
  const tip = $('#pxTip'); if (!part) { tip.hidden = true; return; }
  const info = (window.EFlora && EFlora.info[kindOf(currentSpecies())]) || {}, po = $('#todayCard').getBoundingClientRect();
  $('b', tip).textContent = PX_PART[part];
  $('span', tip).textContent = part === 'base' ? (info.stem || '').split(',').pop().trim() || 'Machined base' : info[part] || '';
  const x = ev.clientX - po.left, y = ev.clientY - po.top, left = x > po.width * .55;
  tip.style.left = left ? '' : (x + 14) + 'px'; tip.style.right = left ? (po.width - x + 14) + 'px' : '';
  tip.style.top = Math.max(8, y - 18) + 'px'; tip.classList.toggle('flip', left);
  tip.hidden = false; clearTimeout(pxTipT); pxTipT = setTimeout(() => tip.hidden = true, 3200);
}
let pxDragT = 0;
function pxDrag(on) { clearTimeout(pxDragT); if (on) $('#today').classList.add('touching'); else pxDragT = setTimeout(() => $('#today').classList.remove('touching'), 1400); pxOrbit.start(); }
// the orbit ring around the head: its ticks turn with the flower
const pxOrbit = {
  raf: 0,
  start() { if (!this.raf) this.raf = requestAnimationFrame(this.loop); },
  loop: () => {
    const o = pxOrbit;
    if (screen !== 'today' || document.hidden) { o.raf = 0; return; }
    const v = Today.view && Today.view.view, yaw = v ? v.yaw : 0, N = 48;
    let h = '', hb = '';
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2 + yaw, x = 50 + Math.cos(a) * 48, y = 20 + Math.sin(a) * 17, front = Math.sin(a) > 0, big = i % 6 === 0;
      const x2 = 50 + Math.cos(a) * (big ? 44 : 46), y2 = 20 + Math.sin(a) * (big ? 15.4 : 16.2);
      const ln = `<line x1="${x.toFixed(2)}" y1="${y.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" class="${i === 0 ? 'k' : big ? 'b' : ''}"/>`;
      if (front) h += ln; else hb += ln;
    }
    $('#pxTicks').innerHTML = h; $('#pxTicksB').innerHTML = hb;
    const deg = ((yaw * 180 / Math.PI) % 360 + 360) % 360;
    $('#pxRot').textContent = `ROT ${String(Math.round(deg)).padStart(3, '0')}°`;
    o.raf = requestAnimationFrame(o.loop);
  }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && screen === 'today') pxOrbit.start(); });
// the task board: pull the handle up to open it, down to close it; a tap toggles
const pxBoard = {
  set(open) { $('#pxDrawer').classList.toggle('open', open); $('#pxHandle').setAttribute('aria-expanded', open); $('#pxHandle').setAttribute('aria-label', open ? 'Close tasks' : 'Open tasks'); },
  get open() { return $('#pxDrawer').classList.contains('open'); },
  bind() {
    const h = $('#pxHandle'), d = $('#pxDrawer'); let y0 = null, moved = false;
    const down = e => { y0 = e.clientY; moved = false; };
    const move = e => { if (y0 == null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 24) { moved = true; pxBoard.set(dy < 0); y0 = null; } };
    const up = () => { y0 = null; };
    h.addEventListener('pointerdown', down); d.addEventListener('pointerdown', e => { if (pxBoard.open && !e.target.closest('button:not(#pxHandle)')) down(e); });
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    h.addEventListener('click', () => { if (!moved) pxBoard.set(!pxBoard.open); moved = false; });
  }
};


const Today = {
  view: null,""")
rep("  screen = name;", "  screen = name; document.body.classList.toggle('cy-today', name === 'today'); document.body.classList.toggle('cy-reflect', name === 'reflect'); if (name === 'today') setTimeout(() => { pxOrbit.start(); fitToday(); }, 0);")


# ---------- liquid-glass bottom bar: a glass drop slides under the active tab; drag along the bar to switch ----------
rep('<nav class="tabs glass" id="tabs" aria-label="Main">', '<div class="lq-fade" aria-hidden="true"><i></i><i></i><i></i><i></i></div>\n<nav class="tabs glass lq-bar" id="tabs" aria-label="Main"><i class="lq-drop off" id="lqDrop" aria-hidden="true"></i>')
rep("$('#revealLabel').textContent = settings.revealTime ? 'Hide time' : 'Reveal time';", "$('#revealLabel').textContent = settings.revealTime ? 'HIDE TIME' : 'SHOW TIME';")
rep("  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === tab));", "  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === tab)); lq.to($('#tabs button.on'));")
rep("function go(name) {", r"""const lq = {
  cur: null, drag: null,
  box(b) { const n = $('#tabs').getBoundingClientRect(), r = b.getBoundingClientRect(); return { l: r.left - n.left + 2, r: n.right - r.right + 2 }; },
  set(l, r, inst) { const d = $('#lqDrop'); if (inst) d.classList.add('inst'); d.style.left = l + 'px'; d.style.right = r + 'px'; if (inst) { d.offsetWidth; d.classList.remove('inst'); } },
  to(b, inst) {
    const d = $('#lqDrop'); if (!d) return;
    if (!b || b.classList.contains('tab-main')) { d.classList.add('off'); this.cur = b; return; }
    const was = this.cur && !this.cur.classList.contains('tab-main') && !d.classList.contains('off');
    d.classList.remove('off');
    const { l, r } = this.box(b);
    if (!was || inst || this.cur === b) { this.set(l, r, true); this.cur = b; return; }
    const right = b.getBoundingClientRect().left > this.cur.getBoundingClientRect().left;
    d.classList.remove('go-l', 'go-r', 'wob'); d.offsetWidth; d.classList.add(right ? 'go-r' : 'go-l', 'wob');
    this.set(l, r); this.cur = b;
    clearTimeout(this.t); this.t = setTimeout(() => d.classList.remove('wob'), 600);
  },
  at(x) { let best = null, bd = 1e9; $$('#tabs button').forEach(b => { const r = b.getBoundingClientRect(), dd = Math.abs(x - (r.left + r.right) / 2); if (dd < bd) { bd = dd; best = b; } }); return best; },
  bind() {
    const nav = $('#tabs'); if (!nav) return;
    nav.addEventListener('pointerdown', e => { if (e.button) return; this.drag = { x: e.clientX, id: e.pointerId, moved: false }; });
    nav.addEventListener('pointermove', e => {
      const g = this.drag; if (!g || g.id !== e.pointerId) return;
      if (!g.moved && Math.abs(e.clientX - g.x) < 10) return;
      const d = $('#lqDrop');
      if (!g.moved) { g.moved = true; try { nav.setPointerCapture(e.pointerId); } catch (_) {} d.classList.add('held'); }
      const n = nav.getBoundingClientRect(), w = Math.max(56, (n.width - 8) / 5);
      const c = Math.min(n.width - w / 2 - 2, Math.max(w / 2 + 2, e.clientX - n.left));
      d.classList.remove('off'); this.set(c - w / 2, n.width - c - w / 2, true);
      const b = this.at(e.clientX); $$('#tabs button').forEach(x => x.classList.toggle('hover', x === b));
    });
    const end = e => {
      const g = this.drag; this.drag = null; if (!g || !g.moved) return;
      $('#lqDrop').classList.remove('held'); $$('#tabs button').forEach(x => x.classList.remove('hover'));
      const b = this.at(e.clientX); this.cur = null; this.to(b);
      this.ate = performance.now();
      setTimeout(() => go(b.dataset.go), 0);
    };
    nav.addEventListener('click', ev => { if (performance.now() - (this.ate || 0) < 450) { ev.stopPropagation(); ev.preventDefault(); } }, true);
    nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => this.to($('#tabs button.on'), true));
  }
};
setTimeout(() => lq.bind(), 0);
function go(name) {""")

rep("const u = (t * p.speed * (.3 + energy * .7) + p.ph) % 1,", "const u = (((t * p.speed * (.3 + energy * .7) + p.ph) % 1) + 1) % 1,")

rep("function setMode(night) { const m = night ? 'night' : 'day'; if (document.documentElement.dataset.mode !== m) document.documentElement.dataset.mode = m; whenEF(E => E.setNight(night ? 1 : 0)); }",
    "function setMode(night) { const m = 'night'; if (document.documentElement.dataset.mode !== m) document.documentElement.dataset.mode = m; whenEF(E => E.setNight(1)); }")
rep("  screen = name; document.body.classList.toggle('cy-today', name === 'today');", "  screen = name; document.body.classList.toggle('cy-today', name === 'today'); document.body.classList.toggle('cy-focus', name === 'focus'); document.body.dataset.scr = name;")


# ---------- v19: gesture help (?) on the running Lock-in screen; the rest break closes a sleep pod over the flower ----------
rep('<div class="sound-wrap run-only">', '<div class="sound-wrap run-only"><button class="cy-help" id="cyHelp" aria-label="Gestures" aria-expanded="false">?</button><div class="cy-helppop" id="cyHelpPop" hidden><p><b>Tap the flower</b><span>Scatter its pollen</span></p><p><b>Pull down</b><span>Rest under the night sky</span></p><p><b>Double-tap the screen</b><span>Show or hide the controls</span></p></div>')
rep('<div class="flower-stage" id="focusWrap">', '<div class="cy-night" aria-hidden="true"><i class="st1"></i><i class="st2"></i></div><div class="flower-stage" id="focusWrap">')
rep("$('#waterBtn').onclick = Focus.water;", r"""$('#waterBtn').onclick = Focus.water;
(() => {
  const b = $('#cyHelp'), pop = $('#cyHelpPop'); if (!b) return;
  const set = on => { pop.hidden = !on; b.setAttribute('aria-expanded', on); };
  b.addEventListener('click', e => { e.stopPropagation(); set(pop.hidden); });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !e.target.closest('#cyHelp,#cyHelpPop')) set(false); });
})();""")
rep("""  play(done) {
    const layer = $('#waterLayer'); cancelAnimationFrame(this.raf);""", """  play(done) {
    clearTimeout(this.podT); this.podT = setTimeout(() => done && done(), 1900); return;
    const layer = $('#waterLayer'); cancelAnimationFrame(this.raf);""")

rep("$('#focusEyebrow').textContent = 'Cooling break';", "$('#focusEyebrow').textContent = 'Night rest';")
rep('<span data-icon="drop" data-size="18"></span>Cool down &amp; take a break</button>', '<span data-icon="drop" data-size="18"></span>Take a break</button>')
rep("    WateringAnimation.dryBeads(); $('#focus').classList.remove('reveal');", "    WateringAnimation.dryBeads(); $('#focus').classList.remove('reveal'); $('#focus').classList.add('pod-opening'); clearTimeout(Focus.podT); Focus.podT = setTimeout(() => $('#focus').classList.remove('pod-opening'), 1400);")
# ---------- v24: Today keeps the day bar, the label is just the part of day, and the time is always shown where SHOW TIME was ----------
rep("""  return p < .16 ? 'MORNING / OPENING' : p < .3 ? 'MIDDAY / FULL BLOOM' : p < .58 ? 'AFTERNOON / DRAWING IN' : p < .84 ? 'EVENING / FADING' : 'LATE / DIMMING';""",
    """  return p < .16 ? 'MORNING' : p < .3 ? 'MIDDAY' : p < .58 ? 'AFTERNOON' : p < .84 ? 'EVENING' : 'LATE';""")
rep("  if (!awake) return 'NIGHT / DORMANT';", "  if (!awake) return 'NIGHT';")
rep('<button class="px-show" id="revealBtn" aria-pressed="false"><span id="revealLabel">SHOW TIME</span></button>',
    '<p class="px-now num" id="pxNow" aria-live="off"></p><button id="revealBtn" hidden aria-pressed="false"><span id="revealLabel"></span></button>')
rep("    $('#timeBig').hidden = !settings.revealTime; $('#timeBig').textContent = clock(now);",
    "    $('#timeBig').hidden = true; $('#pxNow').textContent = clock(now);")
css = open(os.path.join(here, 'cyber_today.css')).read()
rep('</style>\n</head>', css + '</style>\n</head>')
s = s.replace('<title>Bloom Clock Electric</title>', '<title>Bloom Clock Cyber</title>', 1)
# v23: the app is named Bloomin in everything the user reads
for _a in ('while Bloom Clock is open', 'How Bloom Clock works', 'Bloom Clock · focus that blooms', 'Bloom Clock is a focus timer', 'BLOOM · DECK'):
    assert _a in s, _a
    s = s.replace(_a, _a.replace('Bloom Clock', 'Bloomin').replace('BLOOM · DECK', 'BLOOMIN · DECK'))
open(os.path.join(root, 'cyber.html'), 'w').write(s)
print('ok', len(s))
