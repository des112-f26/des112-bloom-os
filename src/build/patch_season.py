import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)

# --- CSS: season palette tokens (registered so they fade), derived tints via color-mix ---
names = ['ink', 'ivory', 'accent', 'on-accent', 'sage', 'sage-ink']
reg = '\n'.join(f"@property --{n}{{syntax:'<color>';inherits:true;initial-value:#000000}}" for n in names)
rep('</style>', reg + r'''
/* ===== Season palettes (spring · summer · autumn · winter) ===== */
:root{
  --ink:#E6D2C5; --ivory:#2E2E2E; --accent:#E85A4F; --on-accent:#2E2E2E; --sage:#8E9CA3; --sage-ink:#B9C6CC;
  --ink-2:color-mix(in srgb,var(--ink) 70%,transparent); --ink-3:color-mix(in srgb,var(--ink) 44%,transparent);
  --line:color-mix(in srgb,var(--ink) 12%,transparent);
  --glass:color-mix(in srgb,var(--ink) 6%,transparent); --glass-edge:color-mix(in srgb,var(--ink) 10%,transparent);
  --glass-strong:color-mix(in srgb,var(--ivory) 94%,#000);
  --sage-soft:color-mix(in srgb,var(--sage) 20%,transparent);
  --pink:var(--accent); --pink-ink:var(--accent); --pink-soft:color-mix(in srgb,var(--accent) 18%,transparent);
  --grid:color-mix(in srgb,var(--ink) 4%,transparent);
  --tabbg:color-mix(in srgb,var(--ground-3) 82%,transparent);
  transition:--ink 1.2s ease,--ivory 1.2s ease,--accent 1.2s ease,--on-accent 1.2s ease,--sage 1.2s ease,--sage-ink 1.2s ease,
    --g1 1.6s ease,--g2 1.6s ease,--g3 1.6s ease,--g4 1.6s ease,--ground-1 1.6s ease,--ground-2 1.6s ease,--ground-3 1.6s ease;
}
.tabs.glass{background:var(--tabbg)}
.btn-sage{border-color:color-mix(in srgb,var(--sage) 40%,transparent)}
.tile.live{background:linear-gradient(160deg,var(--sage-soft),var(--glass) 70%)}
.lock-ring{background:var(--accent);color:var(--on-accent);box-shadow:0 12px 26px -10px rgba(0,0,0,.7),0 0 0 5px var(--ground-3)}
.tab-main.live .lock-ring{box-shadow:0 12px 26px -10px rgba(0,0,0,.7),0 0 0 5px var(--ground-3),0 0 0 7px var(--sage-ink)}
.lockin-cta{background:var(--accent);color:var(--on-accent)}
.backdrop .spot{opacity:.3}
.backdrop .spot2{position:absolute;left:30%;right:-40%;bottom:-10%;height:45%;border-radius:50%;
  background:radial-gradient(closest-side,var(--g2),transparent);opacity:.18;filter:blur(40px)}
</style>''')
rep('<i class="spot"></i><i class="vignette"></i>', '<i class="spot"></i><i class="spot2"></i><i class="vignette"></i>')

# --- JS: theme follows the season of the flower on screen ---
start = s.index('function applyTheme(sp) {'); end = s.index('\n}\n', start) + 3
s = s[:start] + r'''// interface palette per season — light, mids, accent and dark ground from the season swatches
const SEASON_THEMES = {
  spring: { ink: '#EDE0D6', ground: '#2E2E2E', tint: '#567C8D', accent: '#E85A4F', onAccent: '#2A2422', sage: '#8E9CA3', sageInk: '#BCC8CE', g: ['#C9B8A7', '#567C8D', '#E6D2C5', '#E85A4F'] },
  summer: { ink: '#F4EAD5', ground: '#1B1B1B', tint: '#1F6F50', accent: '#F4C430', onAccent: '#1B1B1B', sage: '#2E8B57', sageInk: '#7CC79A', g: ['#1F6F50', '#FFB703', '#2E8B57', '#F4C430'] },
  autumn: { ink: '#F6DCC4', ground: '#201A17', tint: '#5C3B2E', accent: '#E49C69', onAccent: '#201A17', sage: '#C56C39', sageInk: '#F2C299', g: ['#8A4B2F', '#C56C39', '#E49C69', '#F2C299'] },
  winter: { ink: '#E8FBFF', ground: '#0F1A1B', tint: '#146B8C', accent: '#6ECBD3', onAccent: '#0F1A1B', sage: '#289FB7', sageInk: '#9FE7E7', g: ['#146B8C', '#6ECBD3', '#289FB7', '#9FE7E7'] },
};
function applyTheme(sp) {
  const sz = SPECIES[sp] && SPECIES[sp].season.toLowerCase(), T = SEASON_THEMES[sz];
  if (!T || themeOf === sz) return; themeOf = sz;
  const r = document.documentElement.style;
  T.g.forEach((c, i) => r.setProperty('--g' + (i + 1), c));
  r.setProperty('--ink', T.ink); r.setProperty('--accent', T.accent); r.setProperty('--on-accent', T.onAccent);
  r.setProperty('--sage', T.sage); r.setProperty('--sage-ink', T.sageInk);
  const g2 = hexMix(T.ground, T.tint, .16);
  r.setProperty('--ground-1', hexMix(T.ground, T.tint, .3)); r.setProperty('--ground-2', g2); r.setProperty('--ground-3', hexMix(T.ground, '#000000', .35));
  r.setProperty('--ivory', g2);
  document.documentElement.dataset.season = sz;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = g2;
}
''' + s[end:]
open(p, 'w').write(s)
print('ok')
