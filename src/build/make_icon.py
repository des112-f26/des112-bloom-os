# App icon: a green circuit board whose traces (straight runs with 45-degree chamfers, ending in solder pads)
# draw a five-petal flower around a centre pad.
import math, os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TRACE, PAD, BOARD = '#8CF5BE', '#E0B85C', '#08090B'
# one petal, pointing up from the centre (local coords, y up is negative)
petal = [(-6, -17), (-17, -28), (-17, -52), (-9, -60), (9, -60), (17, -52), (17, -28), (6, -17)]
mid = [(0, -18), (0, -44)]

def rot(p, a):
    c, s = math.cos(a), math.sin(a)
    return (90 + p[0] * c - p[1] * s, 90 + p[0] * s + p[1] * c)

def poly(pts):
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)

paths, pads = [], []
for k in range(5):
    a = math.radians(72 * k)
    P = [rot(p, a) for p in petal]; M = [rot(p, a) for p in mid]
    paths.append(poly(P))
    pads += [P[0], P[-1]]

# faint background traces in the corners for the board feel
bg = ''
for (x, y, dx, dy) in []:
    bg += f'<path d="M{x} {y}h{dx*10}l{dx*8} {dy*8}" fill="none" stroke="#167044" stroke-width="2.4" stroke-linecap="round"/>'
    bg += f'<circle cx="{x + dx*18}" cy="{y + dy*8}" r="2.6" fill="none" stroke="#1d8552" stroke-width="1.6"/>'

pad_svg = ''
for p in pads:
    if p[0] == 'via':
        pad_svg += f'<circle cx="{p[1]:.1f}" cy="{p[2]:.1f}" r="4.2" fill="{BOARD}" stroke="{PAD}" stroke-width="2.6"/>'
    else:
        pad_svg += f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3.6" fill="{PAD}"/>'

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <defs><radialGradient id="b" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#08090B"/><stop offset="1" stop-color="{BOARD}"/></radialGradient></defs>
  <rect width="180" height="180" fill="url(#b)"/>
  {bg}
  <g fill="none" stroke="#000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="translate(1 1.5)">{''.join(f'<path d="{d}"/>' for d in paths)}</g>
  <g fill="none" stroke="{TRACE}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">{''.join(f'<path d="{d}"/>' for d in paths)}</g>
  {pad_svg}
  <circle cx="90" cy="90" r="11" fill="{PAD}"/>
  <circle cx="90" cy="90" r="4.5" fill="{BOARD}"/>
</svg>'''
src = os.path.join(root, 'src', 'icon-source.svg'); open(src, 'w').write(svg)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, 'site', 'apple-touch-icon.png')
tmp = out + '.tmp.jpg'
subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '100', src, '--out', tmp], check=True, capture_output=True)
subprocess.run(['sips', '-s', 'format', 'png', tmp, '--out', out], check=True, capture_output=True)
os.remove(tmp); print('ok', out)
