import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b)

rep('<meta name="theme-color" content="#F4EFE7">', '<meta name="theme-color" content="#F8F4EF">')
rep("--ground-1:#FBF8F3; --ground-2:#F1EBE2; --ground-3:#E4DCCF;",
    "--ground-1:#FCFAF7; --ground-2:#F8F4EF; --ground-3:#F1EAE3;")
rep("""body{background:var(--ground-2);background-image:radial-gradient(120% 70% at 50% -10%,var(--ground-1) 0%,var(--ground-2) 55%,var(--ground-3) 100%);background-attachment:fixed;""",
    """body{background:var(--ground-2);""")
# backdrop styles
rep("/* screens */", """/* backdrop: ivory base, slow coloured glows, blurred leaves and petals, paper grain */
.backdrop{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;
  background:linear-gradient(170deg,var(--ground-1) 0%,var(--ground-2) 48%,var(--ground-3) 100%)}
.glow{position:absolute;border-radius:50%;filter:blur(60px);will-change:transform}
.glow.g1{width:78vmax;height:78vmax;left:-34vmax;top:-30vmax;background:radial-gradient(closest-side,rgba(236,176,188,.62),rgba(236,176,188,0));animation:drift1 34s ease-in-out infinite alternate}
.glow.g2{width:70vmax;height:70vmax;right:-32vmax;top:14vh;background:radial-gradient(closest-side,rgba(164,194,152,.55),rgba(164,194,152,0));animation:drift2 41s ease-in-out infinite alternate}
.glow.g3{width:64vmax;height:64vmax;left:-20vmax;bottom:-30vmax;background:radial-gradient(closest-side,rgba(244,205,168,.55),rgba(244,205,168,0));animation:drift3 38s ease-in-out infinite alternate}
.glow.g4{width:50vmax;height:50vmax;right:-14vmax;bottom:-18vmax;background:radial-gradient(closest-side,rgba(206,192,226,.45),rgba(206,192,226,0));animation:drift1 46s ease-in-out infinite alternate-reverse}
.glow.g5{width:44vmax;height:44vmax;left:30%;top:28%;background:radial-gradient(closest-side,rgba(255,255,255,.85),rgba(255,255,255,0))}
@keyframes drift1{to{transform:translate(8vmax,6vmax) scale(1.08)}}
@keyframes drift2{to{transform:translate(-7vmax,9vmax) scale(.94)}}
@keyframes drift3{to{transform:translate(9vmax,-6vmax) scale(1.06)}}
.leaves{position:absolute;inset:0;width:100%;height:100%}
.leaves .soft{filter:blur(14px)}
.leaves .softer{filter:blur(26px)}
.grain{position:absolute;inset:-50%;opacity:.07;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .25 0 0 0 0 .2 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.reduce .glow{animation:none}
@media (prefers-reduced-motion:reduce){.glow{animation:none}}

/* screens */""")
# backdrop markup: blurred leaf and petal silhouettes sit at the edges, away from the content column
rep('<body>\n<div class="app" id="app">', '''<body>
<div class="backdrop" aria-hidden="true">
  <i class="glow g1"></i><i class="glow g2"></i><i class="glow g3"></i><i class="glow g4"></i><i class="glow g5"></i>
  <svg class="leaves" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice">
    <g class="softer" opacity=".55">
      <path d="M-30 210 C40 150 120 160 150 210 C100 250 30 260 -30 210Z" fill="#9DB792"/>
      <path d="M430 610 C360 560 280 570 250 625 C300 660 370 665 430 610Z" fill="#9DB792"/>
      <ellipse cx="360" cy="120" rx="70" ry="38" transform="rotate(-30 360 120)" fill="#E7AFBA"/>
      <ellipse cx="40" cy="760" rx="80" ry="40" transform="rotate(25 40 760)" fill="#F0C7A2"/>
    </g>
    <g class="soft" opacity=".42">
      <path d="M370 300 C330 280 300 300 296 330 C330 340 360 330 370 300Z" fill="#7F9E74"/>
      <path d="M298 330 L250 380" stroke="#7F9E74" stroke-width="3" fill="none"/>
      <path d="M20 470 C60 440 98 448 112 476 C80 494 44 494 20 470Z" fill="#8EAA83"/>
      <ellipse cx="330" cy="760" rx="26" ry="15" transform="rotate(-20 330 760)" fill="#E3A3B0"/>
      <ellipse cx="300" cy="790" rx="20" ry="12" transform="rotate(30 300 790)" fill="#EBB8C1"/>
      <ellipse cx="70" cy="80" rx="22" ry="12" transform="rotate(40 70 80)" fill="#EBB8C1"/>
      <ellipse cx="380" cy="440" rx="16" ry="9" transform="rotate(-50 380 440)" fill="#E3A3B0"/>
    </g>
  </svg>
  <i class="grain"></i>
</div>
<div class="app" id="app">''')
open(p, 'w').write(s)
print('ok')
