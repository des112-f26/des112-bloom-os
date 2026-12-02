import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b)

rep("""@keyframes sway{0%,100%{transform:rotateX(3deg) rotateY(-5deg) rotateZ(-.6deg)}50%{transform:rotateX(-2deg) rotateY(5deg) rotateZ(.6deg)}}
.photo-flower{position:absolute;inset:0;transform-origin:50% 70%}
.pf-g{position:absolute;inset:0;transform-origin:50% 50%;will-change:transform,filter}
.pf-g img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none;filter:drop-shadow(0 16px 18px rgba(86,60,36,.20)) drop-shadow(0 3px 4px rgba(86,60,36,.12))}
.photo-flower.small .pf-g img{filter:drop-shadow(0 5px 7px rgba(86,60,36,.18))}
.reduce .flower-sway{animation:none}
.dormant .flower-sway{filter:saturate(.75) brightness(.96)}""",
"""@keyframes sway{
  0%,100%{transform:rotateX(7deg) rotateY(-13deg) rotateZ(-.8deg)}
  30%{transform:rotateX(-3deg) rotateY(4deg) rotateZ(.3deg)}
  60%{transform:rotateX(5deg) rotateY(13deg) rotateZ(.9deg)}
  85%{transform:rotateX(-5deg) rotateY(-3deg) rotateZ(-.2deg)}}
/* layered photo flower: depth between petal rings, touch to turn it */
@property --lift{syntax:'<number>';inherits:true;initial-value:1}
@property --rx{syntax:'<angle>';inherits:true;initial-value:0deg}
@property --ry{syntax:'<angle>';inherits:true;initial-value:0deg}
.photo-flower{position:absolute;inset:0;transform-origin:50% 70%;transform-style:preserve-3d;--lift:1;--rx:0deg;--ry:0deg;--open:1;--pf-filter:none;
  transition:--lift .7s cubic-bezier(.2,.8,.2,1),--rx .9s cubic-bezier(.2,1.3,.3,1),--ry .9s cubic-bezier(.2,1.3,.3,1);touch-action:none;cursor:grab}
.photo-flower.small{cursor:inherit;touch-action:auto}
.photo-flower.held{--lift:2.1;cursor:grabbing;transition:--lift .35s ease,--rx .06s linear,--ry .06s linear}
.photo-flower.showoff{--lift:2.1}
.pf-tilt,.pf-g,.pf-src{position:absolute;inset:0;transform-style:preserve-3d}
.pf-tilt{transform:rotateX(var(--rx)) rotateY(var(--ry)) scale(calc(1 + (var(--lift) - 1) * .07))}
.showoff .pf-tilt{animation:showoff 2.3s cubic-bezier(.3,.7,.2,1)}
@keyframes showoff{0%{transform:none}28%{transform:rotateX(20deg) rotateY(-38deg) scale(1.07)}60%{transform:rotateX(-12deg) rotateY(32deg) scale(1.07)}100%{transform:none}}
.pf-g{transform-origin:50% 50%}
.pf-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none;pointer-events:none;opacity:var(--op);
  transform:translateZ(calc(var(--k) * var(--open) * var(--lift) * 15px)) scale(calc(1 - var(--k) * var(--open) * var(--lift) * .015));
  filter:var(--pf-filter) drop-shadow(0 16px 18px rgba(86,60,36,.20)) drop-shadow(0 3px 4px rgba(86,60,36,.12))}
.pf-layer.up{filter:var(--pf-filter) drop-shadow(0 7px 8px rgba(70,45,25,.24))}
.photo-flower.small .pf-layer{filter:var(--pf-filter) drop-shadow(0 5px 7px rgba(86,60,36,.18))}
.pf-shadow{position:absolute;left:20%;right:20%;bottom:5%;height:9%;border-radius:50%;background:radial-gradient(closest-side,rgba(70,50,30,.30),rgba(70,50,30,0));filter:blur(5px);
  transform:translateZ(-30px) scale(calc(1.1 - (var(--lift) - 1) * .22));opacity:calc(1 - (var(--lift) - 1) * .45);pointer-events:none}
.reduce .flower-sway{animation:none}
.dormant .flower-stage{filter:saturate(.75) brightness(.96)}""")
rep(".bloom-stage{position:relative;width:min(92vw,400px);aspect-ratio:1}\n.bloom-stage .grower{position:absolute;inset:0}",
    ".bloom-stage{position:relative;width:min(92vw,400px);aspect-ratio:1;perspective:1000px}\n.bloom-stage .grower{position:absolute;inset:0;transform-style:preserve-3d}")
# hint under the big flowers
rep("""        <button class="link" style="text-align:left;padding-left:0" data-go="prefs" id="flowerName"></button>""",
    """        <button class="link" style="text-align:left;padding-left:0" data-go="prefs" id="flowerName"></button>
        <span class="small">Tap or drag the flower to turn it</span>""")
# interactive big flowers
rep("Today.view = new SeasonalFlower(sp, { rate: .04 })", "Today.view = new SeasonalFlower(sp, { rate: .04, interactive: true })")
rep("Focus.view = new SeasonalFlower(session.species, { rate: .03 })", "Focus.view = new SeasonalFlower(session.species, { rate: .03, interactive: true })")
rep("Focus.setupView = new SeasonalFlower(sp)", "Focus.setupView = new SeasonalFlower(sp, { interactive: true })")
rep("new SeasonalFlower(e.species, { rate: .03 }).mount($('#bloomFlower'))", "new SeasonalFlower(e.species, { rate: .03, interactive: true }).mount($('#bloomFlower'))")
rep("new SeasonalFlower(e.species).mount($('#detailFlower'))", "new SeasonalFlower(e.species, { interactive: true }).mount($('#detailFlower'))")
open(p, 'w').write(s)
print('ok')
