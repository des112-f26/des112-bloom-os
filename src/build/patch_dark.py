import os, re
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) >= 1, a[:90]
    s = s.replace(a, b) if n == 0 else s.replace(a, b, n)

# ---------------- CSS: phone frame + dark minimal theme (appended last so it wins) ----------------
rep('<meta name="theme-color" content="#F8F4EF">', '<meta name="theme-color" content="#0B0A0A">')
rep('</style>', r'''
/* ===== Phone frame: on a computer the app sits in a phone; on a phone it fills the screen ===== */
:root{--app-h:100dvh}
html,body{height:100%}
body{background:#141312;color-scheme:dark}
.device{position:relative;margin:0 auto}
.device-scroll{position:relative}
@media (min-width:521px){
  :root{--frame-h:min(844px,calc(100vh - 48px));--app-h:calc(var(--frame-h) - 20px)}
  body{display:grid;place-items:center;min-height:100vh;overflow:hidden;
    background:radial-gradient(80% 60% at 50% 40%,#232120,#0f0e0e)}
  .device{width:390px;height:var(--frame-h);border-radius:56px;border:10px solid #050505;overflow:hidden;
    transform:translateZ(0);box-shadow:0 0 0 1.5px #2b2a29,0 40px 90px -20px rgba(0,0,0,.8),inset 0 0 0 1px rgba(255,255,255,.04)}
  .device::after{content:'';position:absolute;left:50%;top:10px;width:110px;height:30px;border-radius:20px;background:#050505;transform:translateX(-50%);z-index:120;pointer-events:none}
  .device-scroll{height:100%;overflow-y:auto;overflow-x:hidden;scrollbar-width:none}
  .device-scroll::-webkit-scrollbar{display:none}
  .screen{padding-top:52px}
  .app{max-width:none}
}
.screen{min-height:var(--app-h)}

/* ===== Dark minimal theme (style reference: flowers floating on black / deep red) ===== */
:root{
  --ink:#EEE7DD; --ink-2:rgba(238,231,221,.68); --ink-3:rgba(238,231,221,.42); --line:rgba(255,255,255,.10);
  --ivory:#0E0D0C;
  --glass:rgba(255,255,255,.045); --glass-strong:rgba(24,22,21,.96); --glass-edge:rgba(255,255,255,.08);
  --shadow:0 18px 40px -26px rgba(0,0,0,.7);
  --pink:#E79AAB; --pink-soft:rgba(231,154,171,.18); --pink-ink:#EFA2B1;
  --sage:#9DBE90; --sage-soft:rgba(157,190,144,.14); --sage-ink:#B5D3A8;
  --grid:rgba(255,255,255,.035);
}
.backdrop{background:
  linear-gradient(var(--grid) 1px,transparent 1px) 0 0/28px 28px,
  linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0/28px 28px,
  linear-gradient(180deg,var(--ground-1),var(--ground-2) 55%,var(--ground-3))}
.backdrop .spot{position:absolute;left:-20%;right:-20%;top:-8%;height:62%;border-radius:50%;
  background:radial-gradient(closest-side,var(--g1),transparent);opacity:.22;filter:blur(30px)}
.backdrop .vignette{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 35%,transparent 55%,rgba(0,0,0,.55))}
.glass{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.stage-card{margin-top:4px;padding:0 0 4px}
.flower-stage{margin-top:0}
.flower-stage.sm{margin-top:0}
.icon-btn{background:rgba(255,255,255,.06);box-shadow:none}
.pill{background:rgba(255,255,255,.06)}
.chip{background:rgba(255,255,255,.04)}
.field{background:rgba(255,255,255,.06);color:var(--ink)}
.seg{background:rgba(255,255,255,.05)}
.switch{background:rgba(255,255,255,.18)}
.tabs.glass{background:rgba(18,17,16,.74)}
.tabs button.on{background:rgba(255,255,255,.09)}
.modal{background:rgba(0,0,0,.55)}
.title{font-weight:500}
.pick{background:rgba(255,255,255,.04)}
.pick.on{background:rgba(255,255,255,.1);border-color:var(--ink)}
.tile.live{background:linear-gradient(160deg,rgba(157,190,144,.18),var(--glass) 70%)}
.pf-layer{filter:var(--pf-filter) drop-shadow(0 18px 22px rgba(0,0,0,.55)) drop-shadow(0 2px 3px rgba(0,0,0,.35))}
.pf-layer.up{filter:var(--pf-filter) drop-shadow(0 7px 9px rgba(0,0,0,.45))}
.photo-flower.small .pf-layer{filter:var(--pf-filter) drop-shadow(0 5px 8px rgba(0,0,0,.5))}
.pf-shadow{background:radial-gradient(closest-side,rgba(0,0,0,.65),rgba(0,0,0,0))}
.pick img,.tray-item img,.vase-stage .bq-flower img{filter:drop-shadow(0 8px 10px rgba(0,0,0,.5))}
.bloom-stage{width:min(100%,360px)}
/* water on a dark ground */
.mist{position:absolute;left:12%;right:12%;top:-14%;height:28%;border-radius:50%;opacity:0;pointer-events:none;
  background:radial-gradient(closest-side,rgba(225,235,245,.28),rgba(225,235,245,0));filter:blur(8px)}
.wdrop{width:4px;height:13px;margin:-6px 0 0 -2px;background:linear-gradient(175deg,rgba(255,255,255,.95) 0 25%,rgba(195,215,230,.65) 60%,rgba(160,185,205,.5));box-shadow:0 0 5px rgba(220,235,250,.35)}
.splash{border-color:rgba(230,240,250,.4)}
.spray{background:rgba(220,232,242,.7)}

/* ===== Onboarding ===== */
.onb{position:fixed;inset:0;z-index:95;display:none;flex-direction:column;gap:14px;
  padding-block:calc(env(safe-area-inset-top,0px) + 20px) calc(env(safe-area-inset-bottom,0px) + 24px);
  padding-left:max(22px,env(safe-area-inset-left,0px));padding-right:max(22px,env(safe-area-inset-right,0px));
  background:linear-gradient(var(--grid) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0/28px 28px,var(--ground-2)}
@media (min-width:521px){.onb{padding-top:56px}}
.onb.show{display:flex;animation:fade .5s ease both}
.onb-top{display:flex;justify-content:space-between;align-items:center;min-height:36px}
.onb-demo{position:relative;width:min(78%,300px);aspect-ratio:1;margin:0 auto;perspective:1000px}
.onb-demo .vase-stage{position:absolute;inset:0;aspect-ratio:auto;width:100%;height:100%}
.onb-step{display:none;flex:1;flex-direction:column;gap:12px;min-height:0}
.onb-step.on{display:flex;animation:fade .45s ease both}
.onb-text{display:flex;flex-direction:column;gap:8px;text-align:center;align-items:center}
.onb-text .body{max-width:300px}
.onb-tag{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-2);padding:6px 12px;border-radius:999px;border:1px solid var(--line)}
.onb-dots{display:flex;gap:6px;justify-content:center}
.onb-dots i{width:6px;height:6px;border-radius:50%;background:var(--ink-3);transition:all .3s}
.onb-dots i.on{width:18px;border-radius:3px;background:var(--ink)}
.onb-nav{display:flex;gap:10px}
.onb-nav .btn{flex:1}
.onb-form{display:flex;flex-direction:column;gap:10px;padding:14px 16px}
.onb-form .row{display:flex;justify-content:space-between;align-items:center;gap:10px}
</style>''')

# ---------------- markup: frame wrapper, dark backdrop, flowers without cards ----------------
s = re.sub(r'<body>\n<div class="backdrop" aria-hidden="true">.*?</div>\n<div class="app" id="app">',
           '<body>\n<div class="device" id="device">\n<div class="backdrop" aria-hidden="true"><i class="spot"></i><i class="vignette"></i></div>\n<div class="device-scroll" id="scroller">\n<div class="app" id="app">',
           s, count=1, flags=re.S)
assert 'id="scroller"' in s
rep('</section>\n</div>\n\n<nav class="tabs glass"', '</section>\n</div>\n</div><!-- /scroller -->\n\n<nav class="tabs glass"')
s = s.replace('class="stage-card glass', 'class="stage-card')

# onboarding markup, inside the device, then close the device before the script
rep('\n<script>\n', '''
<div class="onb" id="onb" role="dialog" aria-modal="true" aria-labelledby="onbTitle0">
  <div class="onb-top"><p class="eyebrow">Bloom Clock</p><button class="link" id="onbSkip">Skip</button></div>

  <div class="onb-step on" data-step="0">
    <div class="onb-demo" id="onbDemo0"></div>
    <div class="onb-text">
      <span class="onb-tag"><span data-icon="flower" data-size="14"></span>Today</span>
      <h2 class="title" id="onbTitle0">This flower is your day.</h2>
      <p class="body">It opens when you wake up and slowly fades toward bedtime. Glance at it to feel where your day is. Tap <b>Reveal time</b> whenever you need the exact time.</p>
    </div>
  </div>
  <div class="onb-step" data-step="1">
    <div class="onb-demo" id="onbDemo1"></div>
    <div class="onb-text">
      <span class="onb-tag"><span data-icon="bud" data-size="14"></span>Focus</span>
      <h2 class="title">Lock in to grow a bloom.</h2>
      <p class="body">Pick 15 to 60 minutes. A new bud opens as you focus. Show the time left only if you want to.</p>
    </div>
  </div>
  <div class="onb-step" data-step="2">
    <div class="onb-demo" id="onbDemo2"></div>
    <div class="onb-text">
      <span class="onb-tag"><span data-icon="drop" data-size="14"></span>Break</span>
      <h2 class="title">Water it to take a break.</h2>
      <p class="body">Watering pauses your focus. Break time is counted on its own, and your bloom waits exactly where it was.</p>
    </div>
  </div>
  <div class="onb-step" data-step="3">
    <div class="onb-demo" id="onbDemo3"></div>
    <div class="onb-text">
      <span class="onb-tag"><span data-icon="vase" data-size="14"></span>Garden</span>
      <h2 class="title">Collect, then arrange.</h2>
      <p class="body">Every finished focus becomes a flower in My Garden. Drag them into a vase to keep a bouquet for the day.</p>
    </div>
  </div>
  <div class="onb-step" data-step="4">
    <div class="onb-text" style="margin-top:6px">
      <span class="onb-tag"><span data-icon="sliders" data-size="14"></span>Your day</span>
      <h2 class="title">Make it yours.</h2>
      <p class="body">Your flower follows your waking hours. You can change all of this later in Settings.</p>
    </div>
    <div class="glass onb-form">
      <div class="row"><label for="onbWake">I wake up at</label><input class="field" type="time" id="onbWake"></div>
      <div class="row"><label for="onbSleep">I go to sleep at</label><input class="field" type="time" id="onbSleep"></div>
    </div>
    <p class="eyebrow" id="onbSeason" style="text-align:center"></p>
    <div class="pick-grid" id="onbPick" style="padding:0"></div>
  </div>

  <div class="onb-dots" id="onbDots"><i class="on"></i><i></i><i></i><i></i><i></i></div>
  <div class="onb-nav"><button class="btn btn-ghost" id="onbBack">Back</button><button class="btn btn-ink" id="onbNext">Next</button></div>
</div>
</div><!-- /device -->
<script>
''')

# settings: reopen the guide
rep('''  <p class="eyebrow set-title">Prototype preview</p>''', '''  <p class="eyebrow set-title">Help</p>
  <div class="glass set-group">
    <div class="set-row"><div class="lab">Welcome guide<small>How Bloom Clock works, in five steps</small></div><button class="pill" id="replayGuide">Show again</button></div>
  </div>

  <p class="eyebrow set-title">Prototype preview</p>''')

# ---------------- JS ----------------
rep("  window.scrollTo(0, 0);\n", "  window.scrollTo(0, 0); $('#scroller').scrollTop = 0;\n")
rep("const C = PETAL_COLORS[species], W = innerWidth, H = innerHeight;", "const C = PETAL_COLORS[species], W = layer.clientWidth || innerWidth, H = layer.clientHeight || innerHeight;")

# dark ground per flower
rep("  r.setProperty('--ground-1', hexMix('#FDFBF8', T.base, .12)); r.setProperty('--ground-2', hexMix('#FAF6F1', T.base, .22)); r.setProperty('--ground-3', hexMix('#F3ECE5', T.base, .38));\n  const m = document.querySelector('meta[name=\"theme-color\"]'); if (m) m.content = hexMix('#FAF6F1', T.base, .22);",
    "  // dark ground, tinted by the flower (black for bright flowers, deep wine for red ones)\n  r.setProperty('--ground-1', hexMix(T.dark, '#ffffff', .03)); r.setProperty('--ground-2', T.dark); r.setProperty('--ground-3', hexMix(T.dark, '#000000', .45));\n  const m = document.querySelector('meta[name=\"theme-color\"]'); if (m) m.content = T.dark;")
for sp, dark in [('cherry', '#24101A'), ('tulip', '#360A09'), ('sunflower', '#0E0D0B'), ('lotus', '#1F1119'), ('chrysanthemum', '#1C0E09'), ('cosmos', '#1D0F1C'), ('plum', '#2E0912'), ('camellia', '#380706')]:
    s, k = re.subn(r"(\n  %s:\s*\{ g: \[[^\]]*\], leaf: \[[^\]]*\], petal: \[[^\]]*\], base: '#[0-9A-Fa-f]{6}')" % sp, r"\1, dark: '%s'" % dark, s, count=1)
    assert k == 1, sp

# ceramic pedestal vase (brushed white-grey ceramic, cylinder on a conical foot)
s = re.sub(r"const VASE_SVG = `.*?</svg>`;", '''const VASE_SVG = `<svg class="vase" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <linearGradient id="vbody" x1="0" x2="1"><stop offset="0" stop-color="#8C857E"/><stop offset=".22" stop-color="#D9D3CB"/><stop offset=".45" stop-color="#F1ECE6"/><stop offset=".7" stop-color="#CFC8BF"/><stop offset="1" stop-color="#7D766F"/></linearGradient>
    <linearGradient id="vfoot" x1="0" x2="1"><stop offset="0" stop-color="#7A736C"/><stop offset=".4" stop-color="#D6D0C8"/><stop offset=".62" stop-color="#E6E1DA"/><stop offset="1" stop-color="#6F6862"/></linearGradient>
    <radialGradient id="vglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="150" cy="388" rx="78" ry="9" fill="url(#vglow)"/>
  <path d="M128 330 L172 330 L186 382 Q186 386 181 386 L119 386 Q114 386 114 382 Z" fill="url(#vfoot)"/>
  <path d="M106 252 L194 252 L192 330 Q192 336 186 336 L114 336 Q108 336 108 330 Z" fill="url(#vbody)"/>
  <g stroke="#fff" stroke-opacity=".16" stroke-width=".8">
    <path d="M108 266 H192"/><path d="M108 279 H192"/><path d="M108 291 H192"/><path d="M108 304 H192"/><path d="M108 317 H192"/>
  </g>
  <ellipse cx="150" cy="252" rx="44" ry="5.5" fill="#3E3935"/>
  <ellipse cx="150" cy="252" rx="44" ry="5.5" fill="none" stroke="#EDE8E1" stroke-width="1.2"/>
</svg>`;''', s, count=1, flags=re.S)
assert 'id="vbody"' in s
rep("const NECK = { x: 50, y: 66 };", "const NECK = { x: 50, y: 63 };")
rep("const x0 = NECK.x + ((i % 5) - 2) * 2.4, y0 = H * .86,", "const x0 = NECK.x + ((i % 5) - 2) * 2.4, y0 = H * .7,")
rep('stroke="#6E8A5E" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".9"', 'stroke="#7E9C6C" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".95"')

# onboarding logic
rep("/* ---------- boot ---------- */", r"""/* ---------- Onboarding ---------- */
const Onboarding = {
  step: 0, timer: 0, views: [],
  open() {
    Onboarding.step = 0; $('#onb').classList.add('show');
    const sp = currentSpecies();
    Onboarding.views = [
      new SeasonalFlower(sp, { interactive: true, rate: .035 }).mount($('#onbDemo0')),
      new SeasonalFlower(sp, { interactive: true, rate: .03 }).mount($('#onbDemo1')),
      new SeasonalFlower(sp, { interactive: true }).mount($('#onbDemo2')),
    ];
    Onboarding.views[2].set(.65, 0, 0, true);
    const pick = SEASONS[currentSeason()].flowers.concat(Object.values(SEASONS).map(x => x.flowers[0]));
    drawBouquet($('#onbDemo3'), [
      { gid: 'a', species: pick[0], x: 50, y: 30, rot: -2, sc: 1.05 }, { gid: 'b', species: pick[1], x: 32, y: 42, rot: -12, sc: .95 },
      { gid: 'c', species: pick[3] === pick[0] ? pick[4] : pick[3], x: 68, y: 40, rot: 10, sc: .95 }]);
    $('#onbWake').value = settings.wake; $('#onbSleep').value = settings.sleep;
    Onboarding.pickRender(); Onboarding.show();
  },
  pickRender() {
    const season = currentSeason(), pick = flowerFor(season);
    $('#onbSeason').textContent = `Your ${SEASONS[season].name.toLowerCase()} flower`;
    $('#onbPick').innerHTML = SEASONS[season].flowers.map(f => `<button class="pick${f === pick ? ' on' : ''}" data-flower="${f}" aria-pressed="${f === pick}"><img src="${bloomUrl(f)}" alt=""><span>${SPECIES[f].name}</span></button>`).join('');
  },
  show() {
    const n = Onboarding.step;
    $$('#onb .onb-step').forEach(s => s.classList.toggle('on', +s.dataset.step === n));
    $$('#onbDots i').forEach((d, i) => d.classList.toggle('on', i === n));
    $('#onbBack').style.visibility = n ? 'visible' : 'hidden';
    $('#onbNext').textContent = n === 4 ? 'Start my day' : 'Next';
    clearInterval(Onboarding.timer);
    // small live demos: the day passing, a bud opening
    if (n === 0) { let t = 0; Onboarding.timer = setInterval(() => { t = (t + .02) % 1.4; const p = Math.min(t, 1); const st = flowerState(p, true); Onboarding.views[0].set(st.o, st.w); }, 90); }
    if (n === 1) { let t = 0; Onboarding.timer = setInterval(() => { t = (t + .015) % 1.3; Onboarding.views[1].set(Math.min(t, 1), 0); }, 90); }
  },
  finish() {
    clearInterval(Onboarding.timer);
    const w = $('#onbWake').value, sl = $('#onbSleep').value;
    if (w) settings.wake = w; if (sl) settings.sleep = sl;
    settings.onboarded = true; saveSettings();
    $('#onb').classList.remove('show'); Today.view = null; render('today');
  }
};
$('#onbNext').onclick = () => { if (Onboarding.step === 4) Onboarding.finish(); else { Onboarding.step++; Onboarding.show(); } };
$('#onbBack').onclick = () => { if (Onboarding.step > 0) { Onboarding.step--; Onboarding.show(); } };
$('#onbSkip').onclick = Onboarding.finish;
$('#onbPick').onclick = e => { const b = e.target.closest('.pick'); if (!b) return; settings.flowerPick = { ...settings.flowerPick, [currentSeason()]: b.dataset.flower }; saveSettings(); Onboarding.pickRender(); applyTheme(currentSpecies()); };
$('#replayGuide').onclick = () => Onboarding.open();

/* ---------- boot ---------- */""")
rep("Reminders.check();\nsetInterval(", "Reminders.check();\nif (!settings.onboarded) Onboarding.open();\nsetInterval(")
open(p, 'w').write(s)
print('ok')
