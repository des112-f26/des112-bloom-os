import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
a = s.index('const VASE_SVG = `'); b = s.index('</svg>`;', a) + len('</svg>`;')
s = s[:a] + r'''/* ---------- Vase: a fluted ceramic vase, rendered once into a still image ----------
   A surface of revolution with eight soft lobes (a pear body, narrow neck, flared lip), seen slightly from above,
   lit from the upper left. Drawn back to front onto a canvas; the season's accent adds a faint bounce light. */
const VASE_PROFILE = [[0, 27], [.04, 33], [.13, 42], [.27, 46], [.41, 42.5], [.55, 32], [.67, 20], [.76, 15.5], [.86, 17.5], [.94, 23.5], [1, 30]];
function vaseRadius(v) {
  const P = VASE_PROFILE; let i = 0; while (i < P.length - 2 && v > P[i + 1][0]) i++;
  const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], t = (v - p1[0]) / (p2[0] - p1[0]);
  const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
}
const vaseCache = {};
function vaseURL() {
  const accent = (getComputedStyle(document.documentElement).getPropertyValue('--accent') || '').trim() || '#E85A4F';
  if (vaseCache[accent]) return vaseCache[accent];
  const S = 2, W = 300, Hc = 400, cv = document.createElement('canvas'); cv.width = W * S; cv.height = Hc * S;
  const g = cv.getContext('2d'); g.scale(S, S);
  const acc = (() => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = accent; const h = c.fillStyle; return h.startsWith('#') ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : [232, 90, 79]; })();
  const N = 8, NU = 128, NV = 72, H = 140, el = 14 * Math.PI / 180, ce = Math.cos(el), se = Math.sin(el), cx = 150, baseY = 389;
  const lobe = u => .92 + .08 * Math.pow(Math.abs(Math.cos(N * u / 2)), .55);
  const pt = (u, v, k = 1) => { const r = vaseRadius(v) * lobe(u) * k; return [r * Math.sin(u), v * H, r * Math.cos(u)]; };
  const proj = ([x, y, z]) => [cx + x, baseY - y * ce + z * se, z * ce + y * se];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const L = norm([-.55, .7, .65]), V = [0, se, ce], Hh = norm([L[0] + V[0], L[1] + V[1], L[2] + V[2]]);
  const glaze = [238, 233, 226];
  const shade = (n, inner) => {
    const d = Math.max(0, dot(n, L)), sp = Math.pow(Math.max(0, dot(n, Hh)), 46) * (inner ? .15 : .75), rim = Math.pow(Math.max(0, n[0]), 3) * .22;
    const amb = inner ? .2 : .3, k = amb + (inner ? .55 : .72) * d;
    return glaze.map((c, i) => Math.min(255, Math.round(c * k + 255 * sp + acc[i] * rim * (inner ? 0 : 1))));
  };
  const quads = [];
  const surf = (k, v0, v1, inner) => {
    for (let j = 0; j < NV; j++) {
      const va = v0 + (v1 - v0) * j / NV, vb = v0 + (v1 - v0) * (j + 1) / NV;
      if (vb < v0 || va > v1) continue;
      for (let i = 0; i < NU; i++) {
        const ua = i / NU * 2 * Math.PI, ub = (i + 1) / NU * 2 * Math.PI;
        const P = [pt(ua, va, k), pt(ub, va, k), pt(ub, vb, k), pt(ua, vb, k)];
        let n = norm(cross(sub(P[1], P[0]), sub(P[3], P[0]))); if (inner) n = n.map(x => -x);
        if (dot(n, V) <= 0) continue;
        const Q = P.map(proj);
        quads.push({ Q, d: Q.reduce((a, q) => a + q[2], 0) / 4, c: shade(n, inner), inner });
      }
    }
  };
  surf(.9, .78, 1, true);     // inside of the neck, seen through the mouth
  surf(1, 0, 1, false);       // the outside
  quads.sort((a, b) => (a.inner === b.inner ? a.d - b.d : a.inner ? -1 : 1));
  // soft contact shadow, cast down and to the right
  g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(cx + 16, baseY + 1, 62, 9, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.filter = 'blur(2px)'; g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(cx + 2, baseY - 1, 32, 5, 0, 0, 7); g.fill(); g.restore();
  // the dark well inside the mouth, then every face back to front
  const top = []; for (let i = 0; i <= NU; i++) top.push(proj(pt(i / NU * 2 * Math.PI, 1, .9)));
  g.fillStyle = '#211d1a'; g.beginPath(); top.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill();
  for (const q of quads) {
    const col = `rgb(${q.c.join(',')})`; g.fillStyle = col; g.strokeStyle = col; g.lineWidth = .6;
    g.beginPath(); q.Q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
  }
  // depth inside the mouth: darker toward the bottom of the opening
  g.save(); g.beginPath(); top.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.clip();
  const yTop = Math.min(...top.map(q => q[1])), yBot = Math.max(...top.map(q => q[1]));
  const gr = g.createLinearGradient(0, yTop, 0, yBot); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = gr; g.fillRect(cx - 40, yTop, 80, yBot - yTop); g.restore();
  // rolled lip: the flat top ring between the outer and inner edge
  for (let i = 0; i < NU; i++) {
    const ua = i / NU * 2 * Math.PI, ub = (i + 1) / NU * 2 * Math.PI;
    const R = [pt(ua, 1), pt(ub, 1), pt(ub, 1, .9), pt(ua, 1, .9)].map(proj);
    const c = shade([0, 1, 0], false).map(x => Math.min(255, x + 10)), col = `rgb(${c.join(',')})`;
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = .5; g.beginPath(); R.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
  }
  // crease lines where the lobes meet, only on the side facing us
  g.lineCap = 'round';
  for (let k = 0; k < N; k++) {
    const u = (k + .5) * 2 * Math.PI / N; if (Math.cos(u) < .05) continue;
    g.strokeStyle = `rgba(60,52,46,${.18 * Math.cos(u) + .06})`; g.lineWidth = .7; g.beginPath();
    for (let j = 0; j <= 60; j++) { const [x, y] = proj(pt(u, j / 60, 1.001)); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  }
  // outline of the lip edge
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .7; g.beginPath();
  for (let i = 0; i <= NU; i++) { const u = i / NU * 2 * Math.PI, [x, y, z] = proj(pt(u, 1)); if (z < 0) { g.moveTo(x, y); continue; } i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  return vaseCache[accent] = cv.toDataURL('image/png');
}
const vaseHTML = () => `<img class="vase" src="${vaseURL()}" alt="" aria-hidden="true">`;''' + s[b:]
s = s.replace("${VASE_SVG}", "${vaseHTML()}")
assert 'VASE_SVG' not in s
s = s.replace(".vase-stage .stems,.vase-stage .vase{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}",
              ".vase-stage .stems,.vase-stage .vase{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.vase-stage img.vase{object-fit:contain}")
open(p, 'w').write(s)
print('ok')
