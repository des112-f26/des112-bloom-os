import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, 'MISSING: ' + a[:100]
    s = s.replace(a, b, 1)

reg = '\n'.join(f"@property --c{i}{{syntax:'<color>';inherits:true;initial-value:#888888}}" for i in range(1, 6))
rep('</style>', reg + r'''
/* ===== A little more season colour: every swatch gets a small, quiet job ===== */
:root{transition:--c1 1.4s ease,--c2 1.4s ease,--c3 1.4s ease,--c4 1.4s ease,--c5 1.4s ease,--ink 1.2s ease,--ivory 1.2s ease,--accent 1.2s ease,--on-accent 1.2s ease,--sage 1.2s ease,--sage-ink 1.2s ease,
  --g1 1.6s ease,--g2 1.6s ease,--g3 1.6s ease,--g4 1.6s ease,--ground-1 1.6s ease,--ground-2 1.6s ease,--ground-3 1.6s ease}
/* background: two season glows and a third low one, still mostly dark */
.backdrop .spot{opacity:.36}
.backdrop .spot2{opacity:.26}
.backdrop .spot3{position:absolute;left:-40%;right:35%;bottom:8%;height:40%;border-radius:50%;background:radial-gradient(closest-side,var(--g3),transparent);opacity:.12;filter:blur(40px)}
/* small labels carry the season's soft colour */
.eyebrow{color:color-mix(in srgb,var(--sage-ink) 72%,var(--ink-3))}
/* glass cards pick up a faint wash of the season from the top-left */
.glass{background:linear-gradient(155deg,color-mix(in srgb,var(--c1) 9%,transparent),var(--glass) 55%)}
.tabs.glass{background:var(--tabbg)}
.pop.glass{background:color-mix(in srgb,var(--ground-2) 92%,#000)!important}
/* selected things: soft season colour instead of plain cream */
.chip.on,.seg button.on,.pill.on{background:var(--sage-ink);color:var(--ivory);border-color:var(--sage-ink)}
.tabs button.on{background:color-mix(in srgb,var(--sage-ink) 16%,transparent);color:var(--sage-ink)}
.tabs .tab-main.on{background:none;color:var(--ink)}
/* stats and lists: a thin colour mark each, from the swatches in order */
.stat{position:relative;overflow:hidden}
.stat::before{content:'';position:absolute;left:16px;top:0;width:28px;height:3px;border-radius:0 0 3px 3px;background:var(--c)}
.stats .stat:nth-child(1){--c:var(--c1)}.stats .stat:nth-child(2){--c:var(--c2)}.stats .stat:nth-child(3){--c:var(--c3)}.stats .stat:nth-child(4){--c:var(--c4)}
.rem{position:relative;overflow:hidden}
.rem::before{content:'';position:absolute;left:0;top:12px;bottom:12px;width:3px;border-radius:0 3px 3px 0;background:var(--c,var(--c1))}
#remList > :nth-child(5n+2){--c:var(--c2)}#remList > :nth-child(5n+3){--c:var(--c3)}#remList > :nth-child(5n+4){--c:var(--c4)}#remList > :nth-child(5n){--c:var(--c5)}
.rem.done::before{opacity:.35}
.rem-row [data-icon]{color:var(--c3)}
.banner{background:linear-gradient(120deg,color-mix(in srgb,var(--c2) 16%,transparent),var(--glass) 70%)}
.quote{color:color-mix(in srgb,var(--ink) 88%,var(--c1))}
/* garden: each flower tile and bouquet card sits on a faint pool of its own swatch */
.tile,.bq-thumb,.tray-item{--c:var(--c1)}
.tile:nth-child(5n+2),.bq-thumb:nth-child(5n+2),.tray-item:nth-child(5n+2){--c:var(--c2)}
.tile:nth-child(5n+3),.bq-thumb:nth-child(5n+3),.tray-item:nth-child(5n+3){--c:var(--c3)}
.tile:nth-child(5n+4),.bq-thumb:nth-child(5n+4),.tray-item:nth-child(5n+4){--c:var(--c4)}
.tile:nth-child(5n),.bq-thumb:nth-child(5n),.tray-item:nth-child(5n){--c:var(--c5)}
.bq-thumb.glass,.tray-item.glass,.tile.glass{background:radial-gradient(90% 70% at 50% 35%,color-mix(in srgb,var(--c) 14%,transparent),var(--glass) 75%)}
/* the vase sits on a soft coloured light, and the flower stage on a faint glow */
.vase-stage{background:radial-gradient(70% 45% at 50% 62%,color-mix(in srgb,var(--c2) 14%,transparent),transparent 75%)}
.flower-stage::before{content:'';position:absolute;inset:8% 10%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c1) 20%,transparent),transparent);filter:blur(20px);pointer-events:none;z-index:-1}
.flower-stage{position:relative;isolation:isolate}
/* break and watering get the cooler swatch */
.break-panel{background:linear-gradient(160deg,color-mix(in srgb,var(--c4) 16%,transparent),var(--glass) 70%)}
#waterBtn{background:color-mix(in srgb,var(--sage) 22%,transparent);color:var(--sage-ink);border-color:color-mix(in srgb,var(--sage) 50%,transparent)}
/* the progress dot keeps the accent, the reminder bell the third swatch */
.phase .dot{background:var(--accent)}
</style>''')
rep('<i class="spot"></i><i class="spot2"></i><i class="vignette"></i>', '<i class="spot"></i><i class="spot2"></i><i class="spot3"></i><i class="vignette"></i>')
rep("  r.setProperty('--sage', T.sage); r.setProperty('--sage-ink', T.sageInk);",
    "  r.setProperty('--sage', T.sage); r.setProperty('--sage-ink', T.sageInk);\n  T.sw.forEach((c, i) => r.setProperty('--c' + (i + 1), c));")
open(p, 'w').write(s)
print('ok')
