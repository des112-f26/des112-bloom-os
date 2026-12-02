import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, 'MISSING: ' + a[:100]
    s = s.replace(a, b, 1)

rep('</style>', r'''
/* ===== The backdrop block is a square of season colour; the flower spills out over its edges ===== */
.bloom-frame{left:21%;right:21%;top:24%;bottom:18%;border-radius:20px}
.bloom-frame::after{border-radius:13px}
.bloom-frame::before{display:none}
/* Lock-in has no block: just the flower, bigger while it is still a seed or bud, centred on the screen */
#focusWrap .bloom-frame{display:none}
#focus[data-state="running"] #focusCard,#focus[data-state="watering"] #focusCard{min-height:calc(var(--app-h) - 150px);justify-content:center;margin-top:-30px}
#focusWrap{transform:scale(var(--boost,1));transition:transform 1.6s ease}
''' + '</style>')

# bud boost: 1.5x at the start, easing back to 1x by full bloom
rep("    if (Focus.view && screen === 'focus') Focus.view.set(p, 0, 0);",
    "    if (Focus.view && screen === 'focus') Focus.view.set(p, 0, 0);\n    $('#focusWrap').style.setProperty('--boost', (1.5 - .5 * Math.min(1, p / .85)).toFixed(3));")

# single tap hides the controls when they are showing; double-tap brings them back
rep("""  const now = performance.now(), L = Calm.lastTap;
  if (L && now - L.t < 340 && Math.hypot(e.clientX - L.x, e.clientY - L.y) < 44) {
    Calm.lastTap = null; Calm.reveal(!$('#focus').classList.contains('reveal')); Coach.done(2);
  } else Calm.lastTap = { t: now, x: e.clientX, y: e.clientY };""",
"""  if ($('#focus').classList.contains('reveal')) { Calm.lastTap = null; Calm.reveal(false); Calm.hushUntil = performance.now() + 400; return; }
  if (performance.now() < (Calm.hushUntil || 0)) return;        // the second tap of a hide is not a new double-tap
  const now = performance.now(), L = Calm.lastTap;
  if (L && now - L.t < 340 && Math.hypot(e.clientX - L.x, e.clientY - L.y) < 44) {
    Calm.lastTap = null; Calm.reveal(true); Coach.done(2);
  } else Calm.lastTap = { t: now, x: e.clientX, y: e.clientY };""")
rep("['Double-tap anywhere', 'to see the time, break and end buttons']", "['Double-tap anywhere', 'to see the buttons · tap once to hide them']")
open(p, 'w').write(s)
print('ok')
