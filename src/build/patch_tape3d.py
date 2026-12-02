import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, 'MISSING: ' + a[:100]
    s = s.replace(a, b, 1)

a = s.index('/* ===== Tape shelf (Lock-in setup) ===== */'); b = s.index('/* ===== Album (pulled-out tape) ===== */')
s = s[:a] + r'''/* ===== Tape shelf (Lock-in setup): real 3D cassette boxes in one shared 3D scene ===== */
.shelf-wrap{perspective:720px;perspective-origin:50% var(--po,300px)}
.shelf{--H:36px;--D:176px;transform-style:preserve-3d;display:flex;flex-direction:column;gap:44px;padding:34px 6px 120px}
.tape{position:relative;display:block;width:100%;height:var(--H);transform-style:preserve-3d;transition:transform .5s cubic-bezier(.2,.8,.2,1);-webkit-tap-highlight-color:transparent;padding:0}
.tape:focus-visible{outline:none}
.tape:hover,.tape:focus-visible{transform:translateZ(18px)}
.tape .fc{position:absolute;left:0;right:0;transition:opacity .3s}
/* front edge: the spine with the label you read */
.f-front{top:0;height:var(--H);border-radius:3px;padding:6px 7px;display:flex;
  background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 70%,#fff),var(--tc) 30%,color-mix(in srgb,var(--tc) 70%,#000));
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.f-front .lab{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;background:var(--tl);border-radius:2px;color:#1d1b1a;font-size:12.5px;white-space:nowrap;overflow:hidden;padding:0 8px}
.f-front .lab b{font-weight:700;letter-spacing:.01em}
.f-front .lab span{opacity:.62;font-size:11.5px}
/* top face lies flat and runs back into the screen (seen on tapes below eye level) */
.f-top{bottom:100%;height:var(--D);transform-origin:50% 100%;transform:rotateX(90deg);border-radius:6px 6px 2px 2px;
  background:linear-gradient(0deg,color-mix(in srgb,var(--tc) 92%,#fff),var(--tc) 30%,color-mix(in srgb,var(--tc) 55%,#000));
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}
.f-top .stk{position:absolute;left:7%;right:7%;top:10%;bottom:22%;border-radius:5px;background:var(--tl);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:7% 6% 9%}
.f-top .stk b{font-size:13px;font-weight:700;color:#1d1b1a;letter-spacing:.02em}
.f-top .win{width:70%;height:44%;border-radius:999px;background:rgba(12,12,12,.82);box-shadow:inset 0 2px 8px rgba(0,0,0,.8);display:flex;align-items:center;justify-content:space-between;padding:0 6%}
.f-top .win i{width:26%;aspect-ratio:1;border-radius:50%;background:repeating-conic-gradient(#e8e2d8 0 20deg,#3a3532 20deg 60deg);mask:radial-gradient(circle,transparent 26%,#000 28%);-webkit-mask:radial-gradient(circle,transparent 26%,#000 28%)}
.f-top .win u{flex:1;height:30%;margin:0 6%;border-radius:3px;background:linear-gradient(#3a2e28,#1c150f)}
.f-top .holes{position:absolute;left:24%;right:24%;bottom:7%;display:flex;justify-content:space-between}
.f-top .holes i{width:9px;height:6px;border-radius:2px;background:rgba(0,0,0,.45)}
/* bottom face (seen on tapes above eye level) */
.f-bot{top:100%;height:var(--D);transform-origin:50% 0;transform:rotateX(-90deg);border-radius:2px 2px 6px 6px;
  background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 80%,#000),color-mix(in srgb,var(--tc) 50%,#000))}
.f-bot::before,.f-bot::after{content:'';position:absolute;top:18%;width:8px;height:8px;border-radius:50%;background:rgba(0,0,0,.4);box-shadow:0 calc(var(--D) * .55) 0 rgba(0,0,0,.4)}
.f-bot::before{left:9%}.f-bot::after{right:9%}
/* pull-out: the tape slides out toward you */
.tape.pulling{transform:translateZ(150px) translateY(-6px)}
.shelf.dim .tape:not(.pulling) .fc{opacity:.22}
.tape-new{display:flex;align-items:center;justify-content:center;gap:8px;height:52px;margin-top:6px;border-radius:10px;border:1.5px dashed var(--ink-3);color:var(--ink-2);font-size:13px}
.tape-new b{color:var(--ink);font-weight:600}
#focusToday{margin-top:-4px}

''' + s[b:]

rep('<div class="shelf setup-only" id="shelf" role="list" aria-label="Choose what you\'re locking in for"></div>',
    '<div class="shelf-wrap setup-only" id="shelfWrap"><div class="shelf" id="shelf" role="list" aria-label="Choose what you\'re locking in for"></div></div>')

rep('''      return `<button class="tape" role="listitem" data-tape="${t.id}" style="--tc:${tapeColor(t)};--tl:${tapeLabel(t)};z-index:${i + 1}" aria-label="${esc(t.name)}, ${STYLES[t.style].label} music">
        <span class="tape-body"><span class="tape-label"><b>${esc(t.name)}</b><span>${STYLES[t.style].label}${wk ? ' · ' + dur(wk[1]) + ' this week' : ''}</span></span>
        <span class="tape-win"><i class="reel"></i><span class="tape-band"></span><i class="reel"></i></span></span></button>`;
    }).join('') + `<button class="tape tape-new" id="newTape" style="z-index:${list.length + 1}"><span class="tape-body"><span class="tape-label"><b>+ New tape</b><span>Name your own task</span></span></span></button>`;
  }''', '''      return `<button class="tape" role="listitem" data-tape="${t.id}" style="--tc:${tapeColor(t)};--tl:${tapeLabel(t)}" aria-label="${esc(t.name)}, ${STYLES[t.style].label} music">
        <span class="fc f-top" aria-hidden="true"><span class="stk"><b>${esc(t.name.toUpperCase())}</b><span class="win"><i></i><u></u><i></i></span></span><span class="holes"><i></i><i></i></span></span>
        <span class="fc f-bot" aria-hidden="true"></span>
        <span class="fc f-front"><span class="lab"><b>${esc(t.name)}</b><span>${STYLES[t.style].label}${wk ? ' · ' + dur(wk[1]) + ' this week' : ''}</span></span></span></button>`;
    }).join('') + `<button class="tape-new" id="newTape"><b>+ New tape</b><span>Name your own task</span></button>`;
    Shelf.eye();
  },
  // the vanishing point sits at the middle of what you can see, so tapes above it show their underside and tapes below show their top
  eye() {
    const w = $('#shelfWrap'); if (!w || !w.offsetParent) return;
    const wide = innerWidth >= 521, v = wide ? $('#scroller').getBoundingClientRect() : { top: 0, height: innerHeight };
    w.style.setProperty('--po', Math.round(v.top + v.height * .46 - w.getBoundingClientRect().top) + 'px');
  }''')
rep("$('#shelf').onclick = e => {", "$('#scroller').addEventListener('scroll', () => Shelf.eye(), { passive: true });\nwindow.addEventListener('scroll', () => Shelf.eye(), { passive: true });\nwindow.addEventListener('resize', () => Shelf.eye());\n$('#shelf').onclick = e => {")
rep("        const a = el.getBoundingClientRect();", "        const a = (el.querySelector('.f-front') || el).getBoundingClientRect();")
rep("    if (el && !settings.reduceMotion) { el.classList.add('pulling'); $('#shelf').classList.add('dim'); setTimeout(go, 300); } else go();",
    "    if (el && !settings.reduceMotion) { el.classList.add('pulling'); $('#shelf').classList.add('dim'); setTimeout(go, 420); } else go();")
open(p, 'w').write(s)
print('ok')
