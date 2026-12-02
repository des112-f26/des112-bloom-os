import os, re
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)

# ---- tab bar: Lock in in the centre, raised ----
rep('''  <button data-go="today"><span data-icon="flower"></span>Today</button>
  <button data-go="focus" id="tabFocus"><span data-icon="bud"></span>Focus</button>
  <button data-go="reminders" id="tabRem"><span data-icon="bell"></span>Reminders</button>
  <button data-go="garden"><span data-icon="sprout"></span>Garden</button>
  <button data-go="reflect"><span data-icon="moon"></span>Reflect</button>''',
'''  <button data-go="today"><span data-icon="flower"></span>Today</button>
  <button data-go="garden"><span data-icon="sprout"></span>Garden</button>
  <button data-go="focus" id="tabFocus" class="tab-main"><span class="lock-ring"><span data-icon="bud" data-size="24"></span></span>Lock in</button>
  <button data-go="reminders" id="tabRem"><span data-icon="bell"></span>Reminders</button>
  <button data-go="reflect"><span data-icon="moon"></span>Reflect</button>''')

# ---- Today: one big Lock in button, reminder below ----
rep('''  <div class="tiles">
    <button class="tile glass" id="focusTile"><span class="eyebrow">Lock in</span><span class="t" id="focusTileT">Start a focus bloom</span><span class="s" id="focusTileS"></span></button>
    <button class="tile glass" data-go="reminders" id="remTile"><span class="eyebrow">Next reminder</span><span class="t" id="remTileT">Nothing planned</span><span class="s" id="remTileS">Add one</span></button>
  </div>''',
'''  <button class="lockin-cta" id="focusTile"><span class="lc-ic"><span data-icon="bud" data-size="24"></span></span><span class="lc-txt"><span class="t" id="focusTileT">Lock in</span><span class="s" id="focusTileS"></span></span><span data-icon="chev"></span></button>
  <button class="rem-row glass" data-go="reminders" id="remTile"><span data-icon="bell" data-size="18"></span><span class="lc-txt"><span class="eyebrow">Next reminder</span><span class="t" id="remTileT">Nothing planned</span></span><span class="s" id="remTileS">Add one</span></button>''')
rep("""      $('#focusTileT').textContent = session.status === 'break' ? 'On a watering break' : 'Your bud is growing';
      $('#focusTileS').textContent = `${Math.round(clamp(elapsed() / session.durationMs) * 100)}% open · tap to return`;
    } else { $('#focusTileT').textContent = 'Start a focus bloom'; $('#focusTileS').textContent = `${settings.defaultDuration} min by default`; }""",
"""      $('#focusTileT').textContent = session.status === 'break' ? 'Back to your bloom' : 'Your bud is growing';
      $('#focusTileS').textContent = `${Math.round(clamp(elapsed() / session.durationMs) * 100)}% open · tap to return`;
    } else {
      const d = daylog[dayKey()] || {};
      $('#focusTileT').textContent = 'Lock in';
      $('#focusTileS').textContent = d.sessions ? `${d.sessions} bloom${d.sessions > 1 ? 's' : ''} today · start another` : `${settings.defaultDuration} min · grow today's first bloom`;
    }""")

# ---- Focus setup: show today's progress ----
rep('''    <div class="custom-row" id="customRow">''', '''    <p class="small" id="focusToday" style="text-align:center"></p>
    <div class="custom-row" id="customRow">''')
rep("""      $('#focusEyebrow').textContent = 'Lock in'; $('#focusTitle').textContent = "Let's grow something";""",
"""      $('#focusEyebrow').textContent = 'Lock in'; $('#focusTitle').textContent = "Let's grow something";
      const d = daylog[dayKey()] || {};
      $('#focusToday').textContent = d.sessions ? `Today: ${d.sessions} bloom${d.sessions > 1 ? 's' : ''} · ${dur(d.focusMs)} of focus` : 'Your first bloom of the day is waiting.';""")

# ---- open on Lock in ----
rep("else render(location.hash.slice(1) || 'today');", "else render(location.hash.slice(1) || 'focus');")
rep("$('#onb').classList.remove('show'); Today.view = null; render('today');", "$('#onb').classList.remove('show'); Today.view = null; go('focus');")

# ---- guide: start with Lock in, end with the day flower ----
blocks = {}
for n in range(4):
    m = re.search(r'  <div class="onb-step( on)?" data-step="%d">.*?\n  </div>\n' % n, s, re.S)
    blocks[n] = m.group(0)
day, bud, water, garden = blocks[0], blocks[1], blocks[2], blocks[3]
day2 = day.replace('class="onb-step on" data-step="0"', 'class="onb-step" data-step="3"')
day2 = day2.replace('This flower is your day.', 'A flower keeps you company.')
day2 = day2.replace('It opens when you wake up and slowly fades toward bedtime. Glance at it to feel where your day is. Tap <b>Reveal time</b> whenever you need the exact time.',
                    'Between sessions, a flower marks your day: it opens when you wake and slowly fades toward bedtime. Tap <b>Reveal time</b> whenever you need the exact time.')
bud2 = bud.replace('class="onb-step" data-step="1"', 'class="onb-step on" data-step="0"').replace('<h2 class="title">Lock in to grow a bloom.</h2>', '<h2 class="title" id="onbTitle0">Lock in to grow a bloom.</h2>')
bud2 = bud2.replace('Pick 15 to 60 minutes. A new bud opens as you focus. Show the time left only if you want to.',
                    'Bloom Clock is a focus timer. Pick 15 to 60 minutes and a new bud opens as you focus. Show the time left only if you want to.')
water2 = water.replace('data-step="2"', 'data-step="1"')
garden2 = garden.replace('data-step="3"', 'data-step="2"')
day2 = day2.replace('id="onbTitle0"', 'id="onbTitle3"')
old = day + bud + water + garden
assert old in s
s = s.replace(old, bud2 + water2 + garden2 + day2)
rep("    if (n === 0) { let t = 0; Onboarding.timer = setInterval(() => { t = (t + .02) % 1.4; const p = Math.min(t, 1); const st = flowerState(p, true); Onboarding.views[0].set(st.o, st.w); }, 90); }\n    if (n === 1) {",
    "    if (n === 3) { let t = 0; Onboarding.timer = setInterval(() => { t = (t + .02) % 1.4; const p = Math.min(t, 1); const st = flowerState(p, true); Onboarding.views[0].set(st.o, st.w); }, 90); }\n    if (n === 0) {")
rep('<div class="onb-top"><p class="eyebrow">Bloom Clock</p>', '<div class="onb-top"><p class="eyebrow">Bloom Clock · focus that blooms</p>')

# ---- styles ----
rep('/* ===== Onboarding ===== */', '''/* ===== Lock in first ===== */
.tabs .tab-main{color:var(--ink);gap:4px}
.tabs .tab-main.on{background:none}
.lock-ring{width:54px;height:54px;border-radius:50%;background:var(--ink);color:var(--ivory);display:grid;place-items:center;margin-top:-30px;
  box-shadow:0 12px 26px -10px rgba(0,0,0,.7),0 0 0 5px rgba(18,17,16,.92);transition:transform .2s}
.tab-main:active .lock-ring{transform:scale(.95)}
.tab-main.live .lock-ring{box-shadow:0 12px 26px -10px rgba(0,0,0,.7),0 0 0 5px rgba(18,17,16,.92),0 0 0 7px var(--sage)}
.lockin-cta{display:flex;align-items:center;gap:14px;width:100%;padding:14px 18px 14px 14px;border-radius:24px;background:var(--ink);color:var(--ivory);text-align:left}
.lockin-cta .lc-ic{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.08);flex:none}
.lc-txt{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}
.lockin-cta .t{font-family:var(--serif);font-weight:600;font-size:24px;line-height:1.05}
.lockin-cta .s{font-size:12.5px;opacity:.7}
.rem-row{display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;text-align:left;border-radius:20px}
.rem-row .t{font-weight:500;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rem-row .s{font-size:12px;color:var(--ink-3);flex:none}

/* ===== Onboarding ===== */''')
# a live session shows a sage ring on the centre button
rep("  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === tab));",
    "  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === tab));\n  $('#tabFocus').classList.toggle('live', !!session);")
open(p, 'w').write(s)
print('ok')
