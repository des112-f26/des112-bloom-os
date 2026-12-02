import os, re
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b)

# registered colour properties so the palette can fade from one flower to the next
props = ['g1', 'g2', 'g3', 'g4', 'leaf-a', 'leaf-b', 'petal-a', 'petal-b', 'ground-1', 'ground-2', 'ground-3']
reg = '\n'.join(f"@property --{n}{{syntax:'<color>';inherits:true;initial-value:#ffffff}}" for n in props)
rep("/* backdrop: ivory base, slow coloured glows, blurred leaves and petals, paper grain */",
    reg + "\n:root{--g1:#ECAAB8;--g2:#9CBE90;--g3:#F4C8A0;--g4:#C8BAE2;--leaf-a:#9DB792;--leaf-b:#7F9E74;--petal-a:#E7AFBA;--petal-b:#F0C7A2;\n"
    "  transition:" + ','.join(f'--{n} 1.6s ease' for n in props) + "}\n"
    "/* backdrop: base tinted by the chosen flower, slow coloured glows, blurred leaves and petals, paper grain */")
s = re.sub(r"\.glow\.g1\{([^}]*)background:radial-gradient\(closest-side,rgba\([^)]*\),rgba\([^)]*\)\);", r".glow.g1{\1opacity:.75;background:radial-gradient(closest-side,var(--g1),transparent);", s)
s = re.sub(r"\.glow\.g2\{([^}]*)background:radial-gradient\(closest-side,rgba\([^)]*\),rgba\([^)]*\)\);", r".glow.g2{\1opacity:.65;background:radial-gradient(closest-side,var(--g2),transparent);", s)
s = re.sub(r"\.glow\.g3\{([^}]*)background:radial-gradient\(closest-side,rgba\([^)]*\),rgba\([^)]*\)\);", r".glow.g3{\1opacity:.65;background:radial-gradient(closest-side,var(--g3),transparent);", s)
s = re.sub(r"\.glow\.g4\{([^}]*)background:radial-gradient\(closest-side,rgba\([^)]*\),rgba\([^)]*\)\);", r".glow.g4{\1opacity:.55;background:radial-gradient(closest-side,var(--g4),transparent);", s)
assert s.count('var(--g1),transparent') == 1 and s.count('var(--g4),transparent') == 1
rep(".leaves .softer{filter:blur(18px)}", ".leaves .softer{filter:blur(18px)}\n.lf-a{fill:var(--leaf-a)}.lf-b{fill:var(--leaf-b)}.st-b{stroke:var(--leaf-b)}.pt-a{fill:var(--petal-a)}.pt-b{fill:var(--petal-b)}")
# leaf / petal shapes take the palette colours
for a, b in [('fill="#9DB792"', 'class="lf-a"'), ('fill="#7F9E74"', 'class="lf-b"'), ('stroke="#7F9E74"', 'class="st-b"'),
             ('fill="#8EAA83"', 'class="lf-a"'), ('fill="#E7AFBA"', 'class="pt-a"'), ('fill="#F0C7A2"', 'class="pt-b"'),
             ('fill="#E3A3B0"', 'class="pt-a"'), ('fill="#EBB8C1"', 'class="pt-b"')]:
    assert a in s, a
    s = s.replace(a, b)

# palettes + switching
rep("const bloomUrl = sp => photoUrl(sp, bloomSrc(sp));", """const bloomUrl = sp => photoUrl(sp, bloomSrc(sp));

/* ---------- background palette follows the flower ---------- */
// g1..g4: the four soft glows · leaf/petal: the blurred shapes at the edges · base: tint mixed into the ivory ground
const THEMES = {
  cherry:        { g: ['#F2AFC2', '#B7CDAE', '#F7D3DD', '#E9D3C4'], leaf: ['#AFC6A4', '#8DA883'], petal: ['#F0B6C6', '#F8D7E0'], base: '#F6D9E1' },
  tulip:         { g: ['#EE8F87', '#A7C899', '#F6C3B6', '#F1D3C2'], leaf: ['#9CC08E', '#7DA36F'], petal: ['#EC8E87', '#F5BFAE'], base: '#F7D5CC' },
  sunflower:     { g: ['#F5CC58', '#B2C98A', '#F8E09A', '#EDC496'], leaf: ['#A9C17F', '#8AA563'], petal: ['#F3C849', '#F7DC8C'], base: '#F8E7B8' },
  lotus:         { g: ['#EFA6C1', '#A6CDB7', '#F6D1E0', '#E7D9F0'], leaf: ['#9FC7B0', '#7EAD95'], petal: ['#EEA3BF', '#F6CDDD'], base: '#F6DDE8' },
  chrysanthemum: { g: ['#E9976A', '#B4C197', '#F2C49B', '#E5AFA4'], leaf: ['#AEBC8E', '#8D9C6E'], petal: ['#E8946A', '#F1C39C'], base: '#F4DCC8' },
  cosmos:        { g: ['#E3A0CF', '#B2CCA2', '#EEC9E4', '#D6C5EC'], leaf: ['#A9C699', '#88A97A'], petal: ['#E19DCC', '#ECC6E2'], base: '#F2DCEC' },
  plum:          { g: ['#D97890', '#A8B99D', '#EFBFCB', '#E6D2D8'], leaf: ['#A3B596', '#82957A'], petal: ['#D6728B', '#EDB9C6'], base: '#F2D6DD' },
  camellia:      { g: ['#E06878', '#92B392', '#F1B6BD', '#EFD5CF'], leaf: ['#8FB18E', '#6E9370'], petal: ['#DE6474', '#EFB0B8'], base: '#F4D3D4' },
};
const hexMix = (a, b, t) => { const A = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
let themeOf = null;
function applyTheme(sp) {
  const T = THEMES[sp]; if (!T || themeOf === sp) return; themeOf = sp;
  const r = document.documentElement.style;
  T.g.forEach((c, i) => r.setProperty('--g' + (i + 1), c));
  r.setProperty('--leaf-a', T.leaf[0]); r.setProperty('--leaf-b', T.leaf[1]);
  r.setProperty('--petal-a', T.petal[0]); r.setProperty('--petal-b', T.petal[1]);
  r.setProperty('--ground-1', hexMix('#FDFBF8', T.base, .12)); r.setProperty('--ground-2', hexMix('#FAF6F1', T.base, .22)); r.setProperty('--ground-3', hexMix('#F3ECE5', T.base, .38));
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = hexMix('#FAF6F1', T.base, .22);
}
// the flower on screen decides: the focus bud during a session, the new bloom when celebrating, otherwise today's flower
const themeSpecies = name => (name === 'focus' && session) ? session.species : (name === 'bloom' && lastCompleted) ? lastCompleted.species : currentSpecies();""")
rep("  screen = name;\n", "  screen = name;\n  applyTheme(themeSpecies(name));\n")
rep("settings.seasonMode = b.dataset.v; saveSettings(); Prefs.picker(); Today.view = null; };",
    "settings.seasonMode = b.dataset.v; saveSettings(); Prefs.picker(); Today.view = null; applyTheme(currentSpecies()); };")
rep("settings.flowerPick = { ...settings.flowerPick, [currentSeason()]: b.dataset.flower }; saveSettings(); Prefs.picker(); Today.view = null; };",
    "settings.flowerPick = { ...settings.flowerPick, [currentSeason()]: b.dataset.flower }; saveSettings(); Prefs.picker(); Today.view = null; applyTheme(currentSpecies()); };")
rep("  if (k === 'hemisphere') Today.view = null;", "  if (k === 'hemisphere') { Today.view = null; applyTheme(currentSpecies()); }")
# new session in focus: theme follows the started bud
rep("    save(); Sound.on = settings.audio; Sound.play(settings.focusSound);\n    Focus.enter();",
    "    save(); Sound.on = settings.audio; Sound.play(settings.focusSound);\n    applyTheme(session.species); Focus.enter();")
open(p, 'w').write(s)
print('ok')
