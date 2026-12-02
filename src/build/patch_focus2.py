import os, re
d = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(d, 'app.template.html'); s = open(p).read()
def rep(a, b):
    global s
    assert a in s, 'MISSING: ' + a[:100]
    s = s.replace(a, b, 1)

# ---------- smaller camellia (it fills a phone screen) ----------
fp = os.path.join(d, 'modules', 'flower.js'); f = open(fp).read()
old = """  camellia: [
    { t: 0,    src: '1-bud',   s: .72 },
    { t: .5,   src: '2-half',  s: .7 },
    { t: 1,    src: '3-bloom', s: 1 },
    { t: 1.5,  src: '3-bloom', s: .93, r: 6, f: DRY1 },
    { t: 2,    src: '3-bloom', s: .84, r: 12, f: DRY2 },"""
new = """  camellia: [
    { t: 0,    src: '1-bud',   s: .6 },
    { t: .5,   src: '2-half',  s: .6 },
    { t: 1,    src: '3-bloom', s: .8 },
    { t: 1.5,  src: '3-bloom', s: .75, r: 6, f: DRY1 },
    { t: 2,    src: '3-bloom', s: .68, r: 12, f: DRY2 },"""
assert old in f; open(fp, 'w').write(f.replace(old, new))

# ---------- markup: frame behind the flower, coach marks, tap bubble ----------
rep('<div class="flower-stage"><div class="flower-sway" id="todayFlower"></div></div>',
    '<div class="flower-stage"><i class="bloom-frame" aria-hidden="true"></i><div class="flower-sway" id="todayFlower"></div></div>')
rep('<div class="flower-stage" id="focusWrap"><div class="flower-sway" id="focusFlower"></div>',
    '<div class="flower-stage" id="focusWrap"><i class="bloom-frame" aria-hidden="true"></i><div class="flower-sway" id="focusFlower"></div>')
rep('<i class="swipe-cue" id="swipeCue"></i></div>',
    '''<i class="swipe-cue" id="swipeCue"></i>
      <span class="flower-bubble" id="flowerBubble" aria-live="polite"></span>
      <div class="coach" id="coach" hidden><span class="coach-ring"></span><span class="coach-drag"><i></i></span><p class="coach-pill"><b id="coachT"></b><span id="coachS"></span></p></div></div>''')
rep('<p class="calm-hint" id="calmHint">', '<p class="calm-hint" id="calmHint" hidden>')

# ---------- CSS ----------
rep('</style>', r'''
/* ===== Lock-in: nothing but the flower and the album. Double-tap anywhere to bring the rest back ===== */
#focus .top .grow,#focus .focus-meta{transition:opacity .5s ease}
#focus[data-state="running"]:not(.reveal) .top .grow,#focus[data-state="running"]:not(.reveal) .focus-meta{opacity:0;pointer-events:none}
.flower-bubble{position:absolute;left:50%;bottom:2%;transform:translate(-50%,6px);padding:7px 14px;border-radius:999px;font-size:12.5px;font-weight:600;white-space:nowrap;
  color:var(--ink);background:color-mix(in srgb,var(--ground-3) 70%,transparent);border:1px solid color-mix(in srgb,var(--sage-ink) 40%,transparent);
  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;z-index:7}
.flower-bubble.show{opacity:1;transform:translate(-50%,0)}
/* first-time coach marks */
.coach{position:absolute;inset:0;pointer-events:none;z-index:8}
.coach-pill{position:absolute;left:50%;bottom:-4%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 18px;border-radius:18px;white-space:nowrap;
  background:color-mix(in srgb,var(--accent) 22%,var(--ground-3));border:1px solid color-mix(in srgb,var(--accent) 55%,transparent);box-shadow:0 14px 30px -14px rgba(0,0,0,.7);animation:coachIn .5s ease both}
.coach-pill b{font-family:var(--serif);font-weight:800;font-size:16px;color:var(--ink);letter-spacing:.005em}
.coach-pill span{font-size:12px;color:var(--ink-2)}
.coach-ring,.coach-drag{display:none}
.coach[data-step="0"] .coach-ring{display:block;position:absolute;left:50%;top:46%;width:64px;height:64px;margin:-32px;border-radius:50%;border:2px solid var(--accent);animation:coachRing 1.6s ease-out infinite}
.coach[data-step="0"] .coach-ring::after{content:'';position:absolute;inset:22px;border-radius:50%;background:var(--accent);opacity:.85}
.coach[data-step="1"] .coach-drag{display:block;position:absolute;left:50%;top:26%;width:3px;height:44%;margin-left:-1.5px;border-radius:3px;background:linear-gradient(color-mix(in srgb,var(--accent) 0%,transparent),color-mix(in srgb,var(--accent) 60%,transparent))}
.coach[data-step="1"] .coach-drag i{position:absolute;left:50%;top:0;width:22px;height:22px;margin:-11px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 6px color-mix(in srgb,var(--accent) 25%,transparent);animation:coachDrag 1.8s cubic-bezier(.5,0,.3,1) infinite}
.coach[data-step="2"] .coach-ring{display:block;position:absolute;left:50%;top:46%;width:54px;height:54px;margin:-27px;border-radius:50%;border:2px solid var(--sage-ink);animation:coachDouble 1.4s ease-out infinite}
@keyframes coachIn{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes coachRing{0%{transform:scale(.6);opacity:1}80%,100%{transform:scale(1.6);opacity:0}}
@keyframes coachDrag{0%{top:0;opacity:0}15%{opacity:1}75%{top:100%;opacity:1}100%{top:100%;opacity:0}}
@keyframes coachDouble{0%,40%{transform:scale(.6);opacity:1}30%{transform:scale(1.2);opacity:.2}35%{transform:scale(.6);opacity:1}70%,100%{transform:scale(1.5);opacity:0}}

/* ===== A coloured frame behind the flower: the bloom grows out of it, never boxed in ===== */
.bloom-frame{position:absolute;left:22%;right:22%;top:28%;bottom:7%;z-index:0;pointer-events:none;border-radius:999px 999px 24px 24px;
  background:radial-gradient(120% 60% at 50% 0%,color-mix(in srgb,var(--c1) 34%,transparent),transparent 62%),
    radial-gradient(90% 50% at 85% 100%,color-mix(in srgb,var(--c3) 30%,transparent),transparent 70%),
    linear-gradient(170deg,color-mix(in srgb,var(--c2) 26%,var(--ground-1)),color-mix(in srgb,var(--c4) 24%,var(--ground-2)) 60%,color-mix(in srgb,var(--c5) 20%,var(--ground-3)));
  box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c1) 42%,transparent),inset 0 22px 40px -24px rgba(255,255,255,.25),0 26px 50px -26px rgba(0,0,0,.75);
  transition:background 1.4s ease}
.bloom-frame::after{content:'';position:absolute;inset:9px;border-radius:inherit;border:1px solid color-mix(in srgb,var(--c3) 38%,transparent)}
.bloom-frame::before{content:'';position:absolute;left:50%;bottom:-2px;width:46%;height:6px;transform:translateX(-50%);border-radius:6px;background:color-mix(in srgb,var(--accent) 60%,transparent);filter:blur(.3px)}
.flower-stage .flower-sway{z-index:1}
.flower-stage::before{z-index:-1}

/* ===== A touch more season colour ===== */
.backdrop .spot{opacity:.44}.backdrop .spot2{opacity:.32}.backdrop .spot3{opacity:.2}
.glass{background:linear-gradient(155deg,color-mix(in srgb,var(--c1) 15%,transparent),color-mix(in srgb,var(--c4) 6%,var(--glass)) 60%)}
.tabs.glass{background:var(--tabbg)}
.top .eyebrow{color:var(--sage-ink)}
.mini-album{box-shadow:0 10px 20px -8px rgba(0,0,0,.75),0 0 0 2px color-mix(in srgb,var(--accent) 55%,transparent)}
.lockin-cta .lc-ic{background:color-mix(in srgb,var(--on-accent) 12%,transparent)}
</style>''')

# ---------- JS: rewrite Calm (double-tap reveal), coach marks, tap bubble ----------
a = s.index("$('#startBtn').onclick = e => { e.stopPropagation(); Focus.start(); Calm.hint(); };")
b = s.index("$('#waterBtn').onclick = Focus.water;")
s = s[:a] + r'''$('#startBtn').onclick = e => { e.stopPropagation(); Focus.start(); };

/* ---------- Calm Lock-in: only the flower and the album; double-tap anywhere for everything else ---------- */
const Calm = {
  timer: 0, lastTap: null,
  sync() {
    const running = screen === 'focus' && session && $('#focus').dataset.state === 'running';
    if (!running) $('#focus').classList.remove('reveal');
    document.body.classList.toggle('calm', !!running && !$('#focus').classList.contains('reveal'));
    Coach.show();
  },
  reveal(on = true) {
    clearTimeout(Calm.timer);
    $('#focus').classList.toggle('reveal', on); Calm.sync();
    if (on) Calm.timer = setTimeout(() => Calm.reveal(false), 6000);
  },
  keep() { if ($('#focus').classList.contains('reveal')) Calm.reveal(true); },
  bubble(text) {
    const b = $('#flowerBubble'); b.textContent = text; b.classList.add('show');
    clearTimeout(Calm.bTimer); Calm.bTimer = setTimeout(() => b.classList.remove('show'), 2400);
  },
  pollen() {
    if (!settings.reduceMotion) {
      const w = $('#focusWrap');
      for (let i = 0; i < 14; i++) {
        const d = document.createElement('i'); d.className = 'pollen'; w.appendChild(d);
        const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 110, sz = .5 + Math.random();
        d.animate([{ transform: `translate(0,0) scale(${sz})`, opacity: 0 }, { opacity: 1, offset: .15 },
          { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 40}px) scale(${sz * .4})`, opacity: 0 }],
          { duration: 1300 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => d.remove();
      }
    }
    Calm.bubble(`${Math.round(clamp(elapsed() / session.durationMs) * 100)}% open · ${dur(elapsed())} grown`);
    Coach.done(0);
  }
};
/* first-time hints, one at a time: tap → pull down → double-tap */
const Coach = {
  copy: [['Try tapping the flower', 'It answers with a little pollen'], ['Try pulling the flower down', 'That waters it and starts a break'], ['Double-tap anywhere', 'to see the time, break and end buttons']],
  show() {
    const c = $('#coach'), step = settings.coach || 0;
    const running = screen === 'focus' && session && $('#focus').dataset.state === 'running';
    if (!running || step > 2) { c.hidden = true; return; }
    c.hidden = false; c.dataset.step = step;
    $('#coachT').textContent = Coach.copy[step][0]; $('#coachS').textContent = Coach.copy[step][1];
    if (step === 2) { clearTimeout(Coach.t2); Coach.t2 = setTimeout(() => Coach.done(2), 8000); }
  },
  done(step) {
    if ((settings.coach || 0) !== step) return;
    settings.coach = step + 1; saveSettings();
    const c = $('#coach'); c.hidden = true; if (step < 2) setTimeout(Coach.show, 900);
  }
};
// double-tap anywhere on the Lock-in screen toggles the controls; single taps on the blank screen do nothing
document.addEventListener('pointerup', e => {
  if (screen !== 'focus' || !session || $('#focus').dataset.state !== 'running') return;
  if (e.target.closest('button,input,select,.album,.modal,.pop,.sound-wrap')) { Calm.keep(); return; }
  const now = performance.now(), L = Calm.lastTap;
  if (L && now - L.t < 340 && Math.hypot(e.clientX - L.x, e.clientY - L.y) < 44) {
    Calm.lastTap = null; Calm.reveal(!$('#focus').classList.contains('reveal')); Coach.done(2);
  } else Calm.lastTap = { t: now, x: e.clientX, y: e.clientY };
});
// on the flower: a tap scatters pollen; a quick downward pull waters it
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
    if (dy > 70 && dy > Math.abs(dx) * 1.5 && dt < 900) { Coach.done(1); Focus.water(); return; }
    if (Math.hypot(dx, dy) < 8) Calm.pollen();
  };
  w.addEventListener('pointerup', end, true);
  w.addEventListener('pointercancel', () => { st = null; }, true);
})();
''' + s[b:]
open(p, 'w').write(s)
print('ok')
