"""Assemble bloom-clock/index.html from src/app.template.html plus reusable modules
(photo flower, synthesized sound, watering animation) kept in src/modules/*.js."""
import os, re
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
mod = os.path.join(here, 'modules')

def extract_modules(old_path):
    s = open(old_path).read()
    def between(a, b):
        i = s.index(a); j = s.index(b, i)
        return s[i:j].rstrip() + '\n'
    os.makedirs(mod, exist_ok=True)
    can = between('// line-drawn watering can', '\n/* =========================================================\n   Seasons')
    flower = between('/* =========================================================\n   SeasonalFlower', '/* =========================================================\n   Audio')
    audio = between('/* =========================================================\n   Audio', '/* =========================================================\n   Router')
    water = between('/* =========================================================\n   WateringAnimation', "$('#waterBtn').onclick")
    water = water.replace('FocusSession.view', 'Focus.view')
    for name, txt in [('can.js', can), ('flower.js', flower), ('audio.js', audio), ('water.js', water)]:
        open(os.path.join(mod, name), 'w').write(txt)

if not os.path.exists(os.path.join(mod, 'flower.js')):
    extract_modules(os.path.join(root, '_review', 'old', 'index-v3.html'))

t = open(os.path.join(here, 'app.template.html')).read()
for key, f in [('{{CAN}}', 'can.js'), ('{{FLOWER}}', 'flower.js'), ('{{AUDIO}}', 'audio.js'), ('{{WATER}}', 'water.js')]:
    assert key in t, key
    t = t.replace(key, open(os.path.join(mod, f)).read().rstrip())
open(os.path.join(root, 'index.html'), 'w').write(t)
open(os.path.join(root, 'index-bold.html'), 'w').write(t.replace('<html lang="en">', '<html lang="en" class="bold">', 1).replace('<title>', '<script>document.documentElement.classList.add("bold")</script>\n<title>', 1))
print('built', len(t))

# Electric Flora build: same app, electronic flowers, no seasons
ep = os.path.join(here, 'app.e.template.html')
if os.path.exists(ep):
    e = open(ep).read()
    ef = open(os.path.join(mod, 'eflora.js')).read()
    eng = '<script type="importmap">\n{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"}}\n</script>\n<script type="module">\n' + ef + '\n</script>\n'
    for key, f in [('{{CAN}}', 'can.js'), ('{{FLOWER}}', 'eflower-adapter.js'), ('{{AUDIO}}', 'audio.js'), ('{{WATER}}', 'coolant.js')]:
        assert key in e, key
        e = e.replace(key, open(os.path.join(mod, f)).read().rstrip())
    e = e.replace('{{EFLORA}}', eng, 1)
    open(os.path.join(root, 'electric.html'), 'w').write(e)
    print('built electric', len(e))
