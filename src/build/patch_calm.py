import os, re
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b, cnt=1):
    global s
    assert a in s, 'MISSING: ' + a[:100]
    s = s.replace(a, b, cnt)

# ---------------- fonts: everything in Inter; emphasis by weight and season colour ----------------
rep("family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&display=swap", "family=Inter:wght@400;500;600;700&display=swap")
rep("  --serif:'Cormorant Garamond',Georgia,'Times New Roman',serif;", "  --serif:var(--sans);")
rep('</style>', r'''
/* ===== One typeface (Inter). Hierarchy by size and weight; names that matter take the season colour ===== */
.title{font-weight:700;font-size:30px;letter-spacing:-.025em;line-height:1.1}
.title-sm{font-weight:700;font-size:21px;letter-spacing:-.015em}
.serif-i{font-style:normal;font-weight:600}
.quote{font-style:normal;font-weight:500;font-size:17px;line-height:1.45}
.time-big{font-weight:700;font-size:40px;letter-spacing:-.03em}
.remain{font-weight:700;font-size:32px;letter-spacing:-.02em}
.break-left{font-weight:700;font-size:26px;letter-spacing:-.02em}
.stat b{font-weight:700;font-size:24px;letter-spacing:-.02em}
.donut-mid b{font-weight:700;font-size:26px;letter-spacing:-.02em}
.lockin-cta .t{font-weight:700;font-size:20px;letter-spacing:-.015em}
.tile .t,.banner .t{font-weight:700;font-size:15px}
.month-h{font-weight:700;font-size:17px;letter-spacing:-.01em}
.album-head .title{font-size:28px}
/* names: flowers, tasks, crops */
#focusTitle,#albumName,#flowerName,.gcard .s,.pick span,.legend button span:nth-child(2){color:var(--sage-ink);font-weight:700}
.gcard .s{font-size:13px}.pick span{font-size:14px}
#flowerName{text-decoration-color:color-mix(in srgb,var(--sage-ink) 45%,transparent)}

/* ===== Calm Lock-in: while growing, only the flower; tap around it to bring the controls back ===== */
#focus .actions,#focus #remainBtn,.tabs{transition:opacity .45s ease,transform .45s ease}
#focus[data-state="running"]:not(.reveal) .actions,#focus[data-state="running"]:not(.reveal) #remainBtn{opacity:0;transform:translateY(10px);pointer-events:none}
body.calm .tabs{opacity:0;transform:translateY(28px);pointer-events:none}
#focus[data-state="running"] #focusCard{min-height:calc(var(--app-h) - 260px);justify-content:center}
#focus[data-state="running"] #focusWrap{width:min(118%,440px);margin:-10px -9% 0}
#focus[data-state="running"] .focus-meta{margin-top:-6px}
.calm-hint{font-size:12px;color:var(--ink-3);text-align:center;max-width:260px;line-height:1.5;transition:opacity .8s}
.calm-hint.gone{opacity:0}
/* tap feedback: pollen that drifts off the flower */
.pollen{position:absolute;left:50%;top:48%;width:6px;height:6px;margin:-3px;border-radius:50%;pointer-events:none;z-index:6;
  background:radial-gradient(circle,#fff,color-mix(in srgb,var(--sage-ink) 80%,transparent) 60%,transparent 70%);box-shadow:0 0 8px color-mix(in srgb,var(--sage-ink) 70%,transparent)}
/* swipe-down cue */
.swipe-cue{position:absolute;left:50%;top:6%;width:2px;height:0;margin-left:-1px;border-radius:2px;background:linear-gradient(transparent,color-mix(in srgb,var(--c4,#9cc) 80%,#fff));pointer-events:none;z-index:6;opacity:0}
</style>''')

# hint line under the status
rep('''      <button class="pill" id="remainBtn" aria-pressed="false">''', '''      <p class="calm-hint" id="calmHint">Tap the flower · swipe down on it to water · tap around it for more</p>
      <button class="pill" id="remainBtn" aria-pressed="false">''')
rep('<div class="flower-stage" id="focusWrap"><div class="flower-sway" id="focusFlower"></div><div class="water-layer" id="waterLayer"></div></div>',
    '<div class="flower-stage" id="focusWrap"><div class="flower-sway" id="focusFlower"></div><div class="water-layer" id="waterLayer"></div><i class="swipe-cue" id="swipeCue"></i></div>')

# state changes drive calm mode
rep("  state(s) {\n    $('#focus').dataset.state = s;", "  state(s) {\n    $('#focus').dataset.state = s; Calm.sync();")
rep("  screen = name;\n", "  screen = name;\n  if (typeof Calm !== 'undefined') setTimeout(() => Calm.sync());\n")

rep("$('#startBtn').onclick = Focus.start;", r'''$('#startBtn').onclick = () => { Focus.start(); Calm.hint(); };

/* ---------- Calm Lock-in: the flower is the whole screen while you grow it ---------- */
const Calm = {
  timer: 0,
  sync() {
    const running = screen === 'focus' && session && $('#focus').dataset.state === 'running';
    document.body.classList.toggle('calm', !!running && !$('#focus').classList.contains('reveal'));
    if (!running) $('#focus').classList.remove('reveal');
  },
  reveal() {
    $('#focus').classList.add('reveal'); Calm.sync();
    clearTimeout(Calm.timer); Calm.timer = setTimeout(() => { $('#focus').classList.remove('reveal'); Calm.sync(); }, 4500);
  },
  hint() {
    const h = $('#calmHint'); h.classList.remove('gone'); h.hidden = (settings.calmHints || 0) >= 4;
    settings.calmHints = (settings.calmHints || 0) + 1; saveSettings();
    setTimeout(() => h.classList.add('gone'), 6500);
  },
  pollen() {
    if (settings.reduceMotion) return;
    const w = $('#focusWrap');
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('i'); d.className = 'pollen'; w.appendChild(d);
      const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 110, sz = .5 + Math.random();
      d.animate([{ transform: `translate(0,0) scale(${sz})`, opacity: 0 }, { opacity: 1, offset: .15 },
        { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 40}px) scale(${sz * .4})`, opacity: 0 }],
        { duration: 1300 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => d.remove();
    }
    const st = $('#focusStatus'), p = Math.round(clamp(elapsed() / session.durationMs) * 100);
    st.textContent = `${p}% open · ${dur(elapsed())} grown`;
    st.parentElement.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 500 });
    clearTimeout(Calm.stTimer); Calm.stTimer = setTimeout(() => Focus.tick(), 2600);
  }
};
// tap anywhere around the flower (not on it) to bring the controls and tab bar back for a moment
$('#focus').addEventListener('click', e => {
  if (!session || $('#focus').dataset.state !== 'running') return;
  if (e.target.closest('#focusWrap,.sound-wrap,.actions,#remainBtn,.album')) { if (e.target.closest('.actions,#remainBtn')) Calm.reveal(); return; }
  if ($('#focus').classList.contains('reveal')) { clearTimeout(Calm.timer); $('#focus').classList.remove('reveal'); Calm.sync(); } else Calm.reveal();
});
document.addEventListener('click', e => { if (document.body.classList.contains('calm') && !e.target.closest('#focus,.tabs,.modal,.toast')) Calm.reveal(); });
// on the flower: a tap scatters pollen; a quick downward swipe waters it
(() => {
  const w = $('#focusWrap'); let st = null;
  w.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  w.addEventListener('pointermove', e => {
    if (!st || !session || session.status !== 'running') return;
    const dy = e.clientY - st.y, cue = $('#swipeCue');
    if (dy > 14 && Math.abs(e.clientX - st.x) < dy) { cue.style.opacity = Math.min(1, dy / 80); cue.style.height = Math.min(70, dy * .8) + '%'; }
  }, true);
  const end = e => {
    if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y, dt = performance.now() - st.t; st = null;
    const cue = $('#swipeCue'); cue.animate([{ opacity: cue.style.opacity || 0 }, { opacity: 0 }], { duration: 300 }); cue.style.opacity = 0; cue.style.height = 0;
    if (!session || $('#focus').dataset.state !== 'running') return;
    if (dy > 70 && dy > Math.abs(dx) * 1.5 && dt < 900) { Focus.water(); return; }
    if (Math.hypot(dx, dy) < 8) Calm.pollen();
  };
  w.addEventListener('pointerup', end, true);
  w.addEventListener('pointercancel', () => { st = null; }, true);
})();''')

# resuming from a break returns to calm; entering focus re-syncs
rep("    WateringAnimation.dryBeads(); Focus.state('running');", "    WateringAnimation.dryBeads(); $('#focus').classList.remove('reveal'); Focus.state('running');")
open(p, 'w').write(s)
print('ok')
