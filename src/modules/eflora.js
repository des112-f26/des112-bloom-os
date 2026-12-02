import * as THREE from 'three';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ================= helpers ================= */
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const stage01 = (o, a, b) => smooth(clamp((o - a) / (b - a)));
const D = Math.PI / 180, TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
function mesh(parent, geo, mat, pos, rot, shadow = true) { const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos); if (rot) m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; }
function tube(parent, curve, r, mat, seg = 64, rad = 8, shadow = true) { return mesh(parent, new THREE.TubeGeometry(curve, seg, r, rad, false), mat, null, null, shadow); }
function alignY(o, dir) { o.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); }
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 14);
function rod(parent, a, b, r, mat) { const m = mesh(parent, UNIT_CYL, mat); m.scale.set(r, 1, r); placeRod(m, a, b); return m; }
function placeRod(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).lerp(b, .5); m.scale.y = Math.max(.0005, d.length()); if (d.lengthSq() > 1e-10) alignY(m, d); }
function grow(m, f) { const g = m.geometry, n = g.index.count; g.setDrawRange(0, Math.floor(n * clamp(f) / 6) * 6); }
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function gearGeo(teeth, r0, r1, depth, hole = .3, spokes = 4, flat = false) {
  const sh = new THREE.Shape(); for (let i = 0; i <= teeth * 4; i++) { const a = i / (teeth * 4) * TAU, rr = (i % 4 < 2) ? r1 : r0; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const h = new THREE.Path(); h.absarc(0, 0, r0 * hole, 0, TAU, true); sh.holes.push(h);
  for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU + .4, w = new THREE.Path(); w.absarc(Math.cos(a) * r0 * .62, Math.sin(a) * r0 * .62, r0 * .17, 0, TAU, true); sh.holes.push(w); }
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2, curveSegments: 6 }); g.center(); if (!flat) g.rotateX(-Math.PI / 2); return g;
}
// a thin sheet bent along its length (used by the two species that still have petal-like sheets)
const SEG_U = 24;
function sheetGeo(segV = 12) {
  const g = new THREE.BufferGeometry(), n = (SEG_U + 1) * (segV + 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const uv = new Float32Array(n * 2), idx = []; for (let i = 0; i <= SEG_U; i++) for (let j = 0; j <= segV; j++) { const k = i * (segV + 1) + j; uv[k * 2] = j / segV; uv[k * 2 + 1] = i / SEG_U; }
  for (let i = 0; i < SEG_U; i++) for (let j = 0; j < segV; j++) { const a = i * (segV + 1) + j, b = a + segV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.userData.segV = segV; return g;
}
function shapeSheet(geo, P, v0 = -1, v1 = 1, lift = 0) {
  const pos = geo.attributes.position.array, segV = geo.userData.segV;
  if (!P._mx) { let m = 0; for (let s = 1; s < 40; s++) { const u = s / 40; m = Math.max(m, Math.pow(u, P.a) * Math.pow(1 - u, P.b)); } P._mx = m; }
  const cp = Math.cos(P.pitch), sp = Math.sin(P.pitch), bend = P.bend, L = P.L;
  for (let i = 0; i <= SEG_U; i++) {
    const u = i / SEG_U, w = P.W * (Math.pow(u, P.a) * Math.pow(1 - u, P.b) / P._mx + .06 * Math.pow(1 - u, 6)), th = bend * u;
    let cy, cz, ny, nz; if (Math.abs(bend) < 1e-3) { cy = L * u; cz = 0; ny = 0; nz = 1; } else { cy = L * Math.sin(th) / bend; cz = L * (1 - Math.cos(th)) / bend; ny = -Math.sin(th); nz = Math.cos(th); }
    for (let j = 0; j <= segV; j++) {
      const v = lerp(v0, v1, j / segV), x = v * w;
      const off = -P.cup * w * v * v * .8 + (P.ruffle || 0) * w * .3 * Math.sin(v * (P.rf || 6) * 1.6 + u * (P.rf || 6) + (P.ph || 0)) * u + (P.twist || 0) * v * w * u + lift;
      const y0 = cy + off * ny, z0 = cz + off * nz, q = (i * (segV + 1) + j) * 3;
      pos[q] = x; pos[q + 1] = y0 * cp - z0 * sp; pos[q + 2] = y0 * sp + z0 * cp;
    }
  }
  geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}
// a flat strip along a curve (ribbon cable)
function ribbonGeo(curve, width, seg = 160) {
  const fr = curve.computeFrenetFrames(seg, false), pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) { const p = curve.getPointAt(i / seg), b = fr.binormals[i]; [-1, 1].forEach(s => { pos.push(p.x + b.x * s * width / 2, p.y + b.y * s * width / 2, p.z + b.z * s * width / 2); uv.push((s + 1) / 2, i / seg); }); }
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ================= real PBR material library ================= */
// roughness maps: a base value plus fine scratches, or directional brushing
function scratchMap(base, seed = 1) { const r = mulberry32(seed); return canvasTex(512, 512, (g, w, h) => { const b = Math.round(base * 255); g.fillStyle = `rgb(${b},${b},${b})`; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const v = Math.round(clamp(base + .15 + r() * .25) * 255); g.strokeStyle = `rgba(${v},${v},${v},.6)`; g.lineWidth = .5 + r(); const x = r() * w, y = r() * h, a = r() * TAU, l = 10 + r() * 70; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } for (let i = 0; i < 2000; i++) { const v = Math.round(clamp(base + (r() - .5) * .08) * 255); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * w, r() * h, 2, 2); } }, false); }
function brushMap(base, seed = 2) { const r = mulberry32(seed); return canvasTex(512, 512, (g, w, h) => { const b = Math.round(base * 255); g.fillStyle = `rgb(${b},${b},${b})`; g.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { const v = Math.round(clamp(base + (r() - .5) * .2) * 255), y = r() * h; g.strokeStyle = `rgba(${v},${v},${v},.5)`; g.lineWidth = .6 + r() * .8; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - .5) * 3); g.stroke(); } }, false); }
const WEAVE = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const gr = (x + y) % 2 ? g.createLinearGradient(x * 16, 0, x * 16 + 16, 0) : g.createLinearGradient(0, y * 16, 0, y * 16 + 16); gr.addColorStop(0, '#16181b'); gr.addColorStop(.5, '#3a3e44'); gr.addColorStop(1, '#16181b'); g.fillStyle = gr; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); } });
WEAVE.wrapS = WEAVE.wrapT = THREE.RepeatWrapping;
const RM = { chrome: scratchMap(.1, 3), chromeB: scratchMap(.14, 5), steel: brushMap(.32, 7), brass: brushMap(.28, 9), ti: scratchMap(.36, 11) };
[RM.steel, RM.brass].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
const P = (o) => new THREE.MeshPhysicalMaterial({ roughness: 1, ...o });
const MAT = {
  chrome: P({ color: '#f3f5f7', metalness: 1, roughnessMap: RM.chrome }),
  blackChrome: P({ color: '#2f3237', metalness: 1, roughnessMap: RM.chromeB }),
  roseGold: P({ color: '#e9b49e', metalness: 1, roughnessMap: RM.chrome }),
  steel: P({ color: '#c9cdd1', metalness: 1, roughnessMap: RM.steel, anisotropy: .85 }),
  brass: P({ color: '#d9ad5c', metalness: 1, roughnessMap: RM.brass, anisotropy: .6 }),
  copper: P({ color: '#d9895a', metalness: 1, roughnessMap: RM.brass, anisotropy: .4 }),
  gold: P({ color: '#f0c468', metalness: 1, roughness: .16 }),
  titanium: P({ color: '#70757c', metalness: 1, roughnessMap: RM.ti, clearcoat: .25, clearcoatRoughness: .3 }),
  carbon: P({ color: '#ffffff', map: WEAVE, metalness: .25, roughness: .42, clearcoat: 1, clearcoatRoughness: .06 }),
  weld: new THREE.MeshStandardMaterial({ color: '#4a433c', metalness: .85, roughness: .72 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#141517', roughness: .82 }),
  black: new THREE.MeshStandardMaterial({ color: '#0f1012', roughness: .35, metalness: .2 }),
  white: new THREE.MeshStandardMaterial({ color: '#ecebe8', roughness: .5 }),
  glass: P({ color: '#ffffff', transmission: 1, roughness: .03, thickness: .25, ior: 1.47 }),
};

/* ================= studio: softbox HDR environment, key, rim, contact shadows ================= */
function studioEnv(renderer, night) {
  const s = new THREE.Scene(), k = night ? .22 : 1;
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: night ? '#08090a' : '#4a4e54', side: THREE.BackSide })));
  const box = (w, h, pos, look, I) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(I * k, I * k, I * k), side: THREE.DoubleSide })); m.position.copy(pos); m.lookAt(look); s.add(m); };
  box(14, 10, V(0, 12, 2), V(0, 0, 0), 3.2);          // large overhead softbox
  box(2.4, 12, V(-11, 2, 4), V(0, 0, 0), 5);         // tall side strip, key side
  box(1.6, 12, V(9, 3, -9), V(0, 0, 0), 7);          // rim strip behind right
  box(9, 5, V(3, 0, 11), V(0, 0, 0), 1.6);           // weak front fill card
  box(12, 1.2, V(0, -6, -8), V(0, 0, 0), 1.6);       // floor bounce line
  return new THREE.PMREMGenerator(renderer).fromScene(s, .02).texture;
}
function backdrop(night) {
  return canvasTex(512, 683, (g, w, h) => {
    const gr = g.createRadialGradient(w * .55, h * .34, 20, w * .5, h * .5, h * .8);
    if (night) { gr.addColorStop(0, '#24272b'); gr.addColorStop(.55, '#101215'); gr.addColorStop(1, '#040505'); }
    else { gr.addColorStop(0, '#cfd2d6'); gr.addColorStop(.5, '#9ca1a7'); gr.addColorStop(1, '#4e5358'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 6; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
  });
}
function makeRig(renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), env = { day: studioEnv(renderer, false), night: studioEnv(renderer, true) }, bg = { day: backdrop(false), night: backdrop(true) };
  scene.environment = env.day; scene.background = bg.day;
  const key = new THREE.DirectionalLight('#fff4e8', 2.2); key.position.set(-3.4, 3.2, 2.4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2.2, near: .5, far: 14 }); key.shadow.bias = -.0003; key.shadow.normalBias = .015; key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#ffffff', 2.6); rim.position.set(2.6, 2.2, -4);
  const fill = new THREE.HemisphereLight('#ffffff', '#3a3d42', .12);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .34 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.5; floor.receiveShadow = true;
  scene.add(key, rim, fill, floor);
  const cam = new THREE.PerspectiveCamera(30, 3 / 4, .1, 60); cam.position.set(0, .45, 6.5); cam.lookAt(0, -.1, 0);
  return { scene, cam, env, bg, key, rim, fill };
}
function setNight(rig, k) { const n = k > .5; rig.scene.background = n ? rig.bg.night : rig.bg.day; rig.scene.environment = n ? rig.env.night : rig.env.day; rig.key.intensity = lerp(2.2, .45, k); rig.rim.intensity = lerp(2.6, 1.2, k); rig.fill.intensity = lerp(.12, .03, k); }
const FLOOR = -1.48;

/* ================= shared light handling (each species owns its own lit parts) ================= */
function lights(color) {
  const list = [];
  return {
    color: new THREE.Color(color),
    mat(k = 2) { const m = new THREE.MeshStandardMaterial({ color: '#111', emissive: this.color, emissiveIntensity: k, roughness: .4 }); m.userData.k = k; list.push(m); return m; },
    sprite(parent, pos, size = .1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: this.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.copy(pos); s.scale.setScalar(size); parent.add(s); return s; },
    set(e) { list.forEach(m => m.emissiveIntensity = .02 + m.userData.k * e); },
  };
}
const GLOW = canvasTex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

/* =====================================================================
   1. CHROME ROSE — mirror chrome petals in a spiral of armour, a nested rotating core,
      carbon-fibre stem with heavy silver sleeves. Opens by rotating layer by layer.
   ===================================================================== */
function chromeRose(r) {
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head); head.position.set(0, .55, 0); head.rotation.x = 28 * D;
  const finish = [MAT.chrome, MAT.chrome, MAT.blackChrome, MAT.roseGold][Math.floor(r() * 4)];
  const N = 15 + Math.floor(r() * 9), L = lights(['#fff3e4', '#ffd6a8'][Math.floor(r() * 2)]);
  const petals = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), g = sheetGeo(10), m = mesh(head, g, finish); m.material = finish; m.material.side = THREE.DoubleSide;
    const holder = new THREE.Group(); head.add(holder); holder.add(m); holder.position.y = lerp(.08, 0, t);
    m.position.z = lerp(.015, .1, t);
    // a second sheet just behind gives each petal real thickness at its edges
    const back = mesh(holder, sheetGeo(10), MAT.blackChrome); back.position.z = m.position.z - .008;
    petals.push({ g, bg: back.geometry, holder, t, phi: i * 137.508 * D, P: { L: 0, W: lerp(.2, .44, t) * (.9 + r() * .2), a: .55, b: .45, cup: 0, bend: 0, pitch: 0, ruffle: .04, rf: 5, ph: r() * 6 } });
  }
  // nested rotating core: concentric broken rings
  const core = []; for (let k = 0; k < 4; k++) { const m = mesh(head, new THREE.TorusGeometry(.03 + k * .022, .006, 10, 40, TAU * (.55 + r() * .35)), k % 2 ? MAT.blackChrome : MAT.chrome, V(0, .06 + k * .01, 0), [Math.PI / 2, 0, r() * 6]); core.push(m); }
  mesh(head, new THREE.SphereGeometry(.028, 20, 16), L.mat(1.4), V(0, .07, 0));
  // stem: carbon fibre tube, polished sleeves, knurled collar, one chrome blade leaf
  const stem = new THREE.CatmullRomCurve3([V(.02, FLOOR, 0), V(-.04, -.6, .02), V(.02, .1, 0), V(0, .52, 0)]);
  const carbon = MAT.carbon.clone(); carbon.map = WEAVE.clone(); carbon.map.repeat.set(40, 1); carbon.map.needsUpdate = true;
  tube(root, stem, .045, carbon, 120, 20);
  [.08, .45, .82].forEach((u, i) => { const p = stem.getPointAt(u), s = mesh(root, new THREE.CylinderGeometry(.068, .068, i === 1 ? .32 : .18, 40), MAT.chrome, p); alignY(s, stem.getTangentAt(u)); for (let k = -1; k <= 1; k += 2) { const ring = mesh(root, new THREE.TorusGeometry(.068, .006, 8, 40), MAT.blackChrome, p.clone().add(stem.getTangentAt(u).multiplyScalar(k * (i === 1 ? .16 : .09)))); ring.quaternion.setFromUnitVectors(V(0, 0, 1), stem.getTangentAt(u)); } });
  const collar = mesh(root, new THREE.CylinderGeometry(.09, .06, .12, 48), MAT.steel, V(0, .47, 0));
  const leaf = { g: sheetGeo(8), holder: new THREE.Group() }; leaf.holder.position.copy(stem.getPointAt(.6)); leaf.holder.rotation.set(0, .6, -.2); root.add(leaf.holder); mesh(leaf.holder, leaf.g, finish).material.side = THREE.DoubleSide;
  shapeSheet(leaf.g, { L: .55, W: .16, a: .5, b: .7, cup: .5, bend: .9, pitch: 70 * D, ruffle: .05, rf: 4, ph: 1 });
  mesh(root, new THREE.CylinderGeometry(.16, .2, .05, 48), MAT.blackChrome, V(.02, FLOOR + .025, 0));
  return {
    root, focus: head, notes: [`${N} petals`, finish === MAT.blackChrome ? 'black chrome' : finish === MAT.roseGold ? 'rose-gold chrome' : 'mirror chrome'],
    set(o, e, t) {
      petals.forEach(p => {
        const oi = stage01(o, (1 - p.t) * .45, (1 - p.t) * .45 + .55), Q = p.P;
        Q.L = lerp(.25, .62, p.t) * lerp(.8, 1, oi); Q.cup = lerp(lerp(2.2, 1.4, p.t), lerp(1.5, .55, p.t), oi);
        Q.bend = lerp(lerp(-1.7, -1.1, p.t), lerp(-.7, 1.1, p.t), oi); Q.pitch = lerp(lerp(2, 16, p.t), lerp(14, 82, p.t), oi) * D;
        p.holder.rotation.y = p.phi + (1 - oi) * lerp(70, 25, p.t) * D;
        shapeSheet(p.g, Q); shapeSheet(p.bg, Q);
      });
      core.forEach((c, k) => c.rotation.z = (k % 2 ? -1 : 1) * (o * 2 + t * .3 * e * (k + 1)));
      L.set(e * o);
    },
  };
}

/* =====================================================================
   2. CIRCUIT LILY — six long translucent flex-circuit petals, a big black chip with gold pins,
      a flat ribbon-cable stem with copper wire coils. Current spreads out along the traces.
   ===================================================================== */
function circuitLily(r) {
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head); head.position.set(0, .45, 0); head.rotation.set(34 * D, r() * 40 * D, 0);
  const traceCol = r() < .6 ? '#c9a24a' : '#c47a45', L = lights(['#fff2dc', '#ffcf8f'][Math.floor(r() * 2)]);
  const seedT = Math.floor(r() * 1e6), tr = mulberry32(seedT);
  const traces = (g, S, col, pad) => { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { let x = S * (.5 + (tr() - .5) * .25), y = S - 6; g.lineWidth = 2.5 + tr() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { const d = tr() < .55 ? 0 : (tr() < .5 ? -1 : 1), l = 30 + tr() * 55; if (d) { x += d * l * .5; y -= l * .5; } else y -= l; x = clamp(x, S * .2, S * .8); g.lineTo(x, y); } g.stroke(); g.fillStyle = pad; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } for (let i = 0; i < 30; i++) { g.fillStyle = pad; g.beginPath(); g.arc(S * (.2 + tr() * .6), S * tr(), 2.5, 0, 7); g.fill(); } };
  const map = canvasTex(512, 512, (g, S) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, S, S); traces(g, S, traceCol, '#d9dcdf'); });
  const emi = canvasTex(512, 512, (g, S) => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); traces(g, S, '#fff', '#fff'); });
  const film = P({ color: '#ffffff', map, transmission: .55, thickness: .08, roughness: .3, ior: 1.4, emissive: L.color, emissiveMap: emi, emissiveIntensity: 0, side: THREE.DoubleSide, clearcoat: .6, clearcoatRoughness: .2, sheen: .5, sheenColor: new THREE.Color('#ffffff') });
  const petals = [];
  for (let i = 0; i < 6; i++) {
    const ring = i % 2, g = sheetGeo(12), holder = new THREE.Group(); holder.rotation.y = (i * 60 + (r() - .5) * 8) * D; holder.position.y = ring * .01; head.add(holder);
    const m = mesh(holder, g, film, V(0, 0, .09)); m.castShadow = false;
    const edge = [-1, 1].map(s => { const eg = sheetGeo(1); mesh(holder, eg, MAT.gold, V(0, 0, .09)); return { eg, s }; });
    const pulses = [0, .5].map(ph => ({ ph, s: L.sprite(root, V(), .07) }));
    petals.push({ g, m, edge, ring, pulses, P: { L: (ring ? 1.0 : 1.1) * (.92 + r() * .16), W: ring ? .26 : .21, a: .5, b: .85, cup: 0, bend: 0, pitch: 0, ruffle: .08, rf: 6, ph: r() * 6, twist: (r() - .5) * .3 }, open: 58 + r() * 10 });
  }
  // core: square board, big chip with gold gull-wing pins, gold stamen wires with solder tips
  mesh(head, new THREE.BoxGeometry(.3, .016, .3), MAT.black, V(0, .01, 0));
  mesh(head, new THREE.BoxGeometry(.2, .03, .2), MAT.black, V(0, .034, 0)).material = new THREE.MeshPhysicalMaterial({ color: '#0d0e10', roughness: .28, clearcoat: .5 });
  const pin = new THREE.BoxGeometry(.008, .006, .03);
  for (let s = 0; s < 4; s++) for (let i = 0; i < 14; i++) { const t = (i + .5) / 14 - .5, m = mesh(head, pin, MAT.gold); if (s < 2) m.position.set(t * .18, .022, (s ? 1 : -1) * .113); else { m.position.set((s === 2 ? 1 : -1) * .113, .022, t * .18); m.rotation.y = Math.PI / 2; } }
  mesh(head, new THREE.CylinderGeometry(.012, .012, .003, 16), MAT.steel, V(-.07, .051, -.07));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5, len = .5 + r() * .15, e = V(Math.cos(a) * .22, len, Math.sin(a) * .22); tube(head, new THREE.QuadraticBezierCurve3(V(Math.cos(a) * .06, .05, Math.sin(a) * .06), V(Math.cos(a) * .04, len * .7, Math.sin(a) * .04), e), .0045, MAT.gold, 20, 6); mesh(head, new THREE.SphereGeometry(.016, 14, 10), MAT.chrome, e); }
  tube(head, new THREE.QuadraticBezierCurve3(V(0, .05, 0), V(0, .4, .02), V(.03, .72, .05)), .006, MAT.chrome, 20, 6); mesh(head, new THREE.BoxGeometry(.03, .012, .02), L.mat(2.4), V(.03, .73, .05));
  // stem: a flat ribbon cable twisting down, copper wires coiling around it, black cable loops pooled on the floor
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(V(Math.sin(t * 5) * .08, lerp(FLOOR + .05, .4, t), Math.cos(t * 4) * .05)); }
  const sc = new THREE.CatmullRomCurve3(pts);
  const ribTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { g.fillStyle = x === 0 ? '#b03a2e' : (x / 6) % 2 ? '#8b9197' : '#a8aeb4'; g.fillRect(x, 0, 5, h); } });
  mesh(root, ribbonGeo(sc, .12), new THREE.MeshStandardMaterial({ map: ribTex, roughness: .55, side: THREE.DoubleSide }));
  const coils = 2 + Math.floor(r() * 3);
  for (let c = 0; c < coils; c++) { const cp = []; const ph = r() * TAU, turns = 5 + r() * 4, rad = .06 + c * .015; for (let i = 0; i <= 200; i++) { const t = i / 200, p = sc.getPointAt(t * .96 + .02), a = ph + t * turns * TAU; cp.push(p.add(V(Math.cos(a) * rad, 0, Math.sin(a) * rad))); } tube(root, new THREE.CatmullRomCurve3(cp), .0045, c % 2 ? MAT.copper : MAT.gold, 400, 6); }
  for (let k = 0; k < 3; k++) { const lp = []; const cx = (r() - .5) * .6, rr = .25 + r() * .2; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 1.6; lp.push(V(cx + Math.cos(a) * rr, FLOOR + .02 + i * .002, Math.sin(a) * rr * .6)); } tube(root, new THREE.CatmullRomCurve3(lp), .016, MAT.rubber, 120, 8); }
  return {
    root, focus: head, notes: ['6 flex-circuit petals', traceCol === '#c9a24a' ? 'gold traces' : 'copper traces'],
    set(o, e, t) {
      petals.forEach((p, i) => {
        const oi = stage01(o, p.ring * .12, p.ring * .12 + .88), Q = p.P;
        Q.pitch = lerp(5, p.open, oi) * D; Q.bend = lerp(-.55, 1.9, oi); Q.cup = lerp(1.1, .4, oi);
        shapeSheet(p.g, Q); p.edge.forEach(E => shapeSheet(E.eg, Q, E.s < 0 ? -1 : .94, E.s < 0 ? -.94 : 1, .002));
        // current: pulses run from the chip out along each petal's spine
        const pos = p.g.attributes.position.array, sv = p.g.userData.segV;
        p.pulses.forEach(q => { const u = (t * .45 + q.ph + i * .07) % 1, row = Math.round(u * SEG_U), k = (row * (sv + 1) + sv / 2) * 3; q.s.position.set(pos[k], pos[k + 1], pos[k + 2]); p.m.localToWorld(q.s.position); root.worldToLocal(q.s.position); q.s.material.opacity = e * oi * Math.sin(u * Math.PI); });
      });
      film.emissiveIntensity = e * stage01(o, .3, 1) * .9; L.set(e);
    },
  };
}

/* =====================================================================
   3. BRASS SUNFLOWER — an upright disc: big gear train at the centre, radial brushed-brass blades
      that fan out like a turbine, a heavy A-frame bracket with hydraulic struts on a base plate.
   ===================================================================== */
function brassSunflower(r) {
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head); head.position.set(0, .2, 0); head.rotation.y = (r() - .5) * .5;
  const bladeMat = r() < .7 ? MAT.brass : MAT.copper, N = 26 + Math.floor(r() * 14), L = lights('#ffd9a0');
  // gear train, all in the disc plane (XY), facing the camera
  const gears = [];
  const ring = mesh(head, gearGeo(48, .3, .33, .03, .82, 0, true), MAT.brass, V(0, 0, .02)); gears.push({ m: ring, k: .4 });
  const sun = mesh(head, gearGeo(18, .12, .145, .04, .3, 6, true), MAT.steel, V(0, 0, .05)); gears.push({ m: sun, k: -1.6 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, pg = mesh(head, gearGeo(12, .07, .09, .035, .3, 3, true), i === 0 && r() < .5 ? MAT.copper : MAT.brass, V(Math.cos(a) * .215, Math.sin(a) * .215, .04)); gears.push({ m: pg, k: 2.6 }); }
  mesh(head, new THREE.CylinderGeometry(.07, .07, .1, 40), MAT.chrome, V(0, 0, .07), [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; mesh(head, new THREE.CylinderGeometry(.012, .012, .02, 6), MAT.blackChrome, V(Math.cos(a) * .045, Math.sin(a) * .045, .125), [Math.PI / 2, 0, 0]); }
  mesh(head, new THREE.CylinderGeometry(.36, .36, .04, 64, 1, true), MAT.steel, V(0, 0, 0), [Math.PI / 2, 0, 0]);
  // blades: pivot on the rim, fold forward when closed, twist like a turbine when open
  const blades = [], bladeGeo = new THREE.BoxGeometry(.36, .085, .012); bladeGeo.translate(.18, 0, 0);
  const second = r() < .5;
  const addRing = (n, rc, len, z0, phase) => { for (let k = 0; k < n; k++) { const a = k / n * TAU + phase, piv = new THREE.Group(); piv.position.set(Math.cos(a) * rc, Math.sin(a) * rc, z0); piv.rotation.z = a; head.add(piv); const fold = new THREE.Group(); piv.add(fold); const m = mesh(fold, bladeGeo, bladeMat); m.scale.x = len; mesh(fold, new THREE.CylinderGeometry(.008, .008, .1, 10), MAT.steel, V(0, 0, 0), [0, 0, 0]); blades.push({ fold, m, k }); } };
  addRing(N, .36, 1, 0, 0); if (second) addRing(Math.round(N * .6), .3, .65, .03, .1);
  // bracket: A-frame of thick steel beams, hub block behind the disc, hydraulic struts, base plate with bolts
  const hub = V(0, .2, -.16); mesh(root, new THREE.BoxGeometry(.26, .26, .14), MAT.brass, hub);
  mesh(root, new THREE.CylinderGeometry(.04, .04, .3, 24), MAT.chrome, V(0, .2, -.04), [Math.PI / 2, 0, 0]);
  const foot = [V(-.5, FLOOR + .05, -.18), V(.5, FLOOR + .05, -.18)];
  foot.forEach(f => { const b = mesh(root, new THREE.BoxGeometry(.09, 1, .09), MAT.steel); placeRod(b, f, hub.clone().add(V(Math.sign(f.x) * .08, -.08, 0))); b.scale.x = 1; b.scale.z = 1; mesh(root, new THREE.TorusGeometry(.065, .014, 8, 24), MAT.weld, f.clone().add(V(0, .02, 0)), [Math.PI / 2, 0, 0]); });
  const pistons = [-1, 1].map(s => { const a = V(s * .62, FLOOR + .06, .2), b = V(s * .16, -.05, -.12); const o1 = rod(root, a, a.clone().lerp(b, .55), .035, MAT.chrome), i1 = rod(root, a.clone().lerp(b, .5), b, .02, MAT.steel); [a, b].forEach(p => mesh(root, new THREE.SphereGeometry(.04, 16, 12), MAT.blackChrome, p)); return { a, b, o1, i1 }; });
  mesh(root, new THREE.BoxGeometry(1.6, .06, .75), MAT.brass, V(0, FLOOR + .03, 0));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([x, z]) => { mesh(root, new THREE.CylinderGeometry(.035, .035, .03, 6), MAT.steel, V(x * .72, FLOOR + .075, z * .3)); });
  return {
    root, focus: head, notes: [`${N}${second ? ` + ${Math.round(N * .6)}` : ''} blades`, bladeMat === MAT.brass ? 'brushed brass' : 'brushed copper'],
    set(o, e, t) {
      blades.forEach(b => { const oi = stage01(o, (b.k % 5) * .03, .8 + (b.k % 5) * .03); b.fold.rotation.y = -lerp(78, 0, oi) * D; b.m.rotation.x = lerp(.15, .62, oi); });
      gears.forEach(g => g.m.rotation.z = g.k * (o * 1.5 + t * .35 * e));
      head.rotation.z = t * .05 * e * o;
      L.set(e);
    },
  };
}

/* =====================================================================
   4. OPTICAL LYCORIS — no solid petals. An umbel of recurved optical fibres and steel wires,
      long stamens whose tips light in turn, a soft black fibre-bundle stem. Grows from the centre.
   ===================================================================== */
function opticalLycoris(r) {
  const root = new THREE.Group(), C = V(0, .5, 0), L = lights(['#ff5a3c', '#ff8a4a', '#fff1e0'][Math.floor(r() * 3)]);
  const fibre = new THREE.MeshStandardMaterial({ color: '#f1f4f6', roughness: .12, transparent: true, opacity: .78, emissive: L.color, emissiveIntensity: 0 });
  const wire = MAT.chrome, heads = 5 + Math.floor(r() * 3), strands = [], tips = [];
  for (let h = 0; h < heads; h++) {
    const a = h / heads * TAU + r() * .4, el = (32 + r() * 26) * D, d = V(Math.cos(a) * Math.sin(el), Math.cos(el), Math.sin(a) * Math.sin(el)), F = C.clone().add(d.clone().multiplyScalar(.16 + r() * .06));
    strands.push({ m: tube(root, new THREE.LineCurve3(C, F), .006, MAT.black, 4, 6), d0: 0, d1: .15 });
    const side0 = V().crossVectors(d, UP).normalize();
    for (let j = 0; j < 6; j++) {
      const s = side0.clone().applyAxisAngle(d, j / 6 * TAU), back = d.clone().multiplyScalar(-1);
      const c = new THREE.CatmullRomCurve3([F, F.clone().add(s.clone().multiplyScalar(.1)).add(d.clone().multiplyScalar(.07)), F.clone().add(s.clone().multiplyScalar(.2)).add(d.clone().multiplyScalar(.04)), F.clone().add(s.clone().multiplyScalar(.25)).add(back.clone().multiplyScalar(.06)), F.clone().add(s.clone().multiplyScalar(.21)).add(back.clone().multiplyScalar(.12))]);
      strands.push({ m: tube(root, c, j % 2 ? .0032 : .005, j % 2 ? wire : fibre, 40, 5, false), d0: .1 + h * .03, d1: .55 + h * .03 });
      const len = .5 + r() * .3, sc = new THREE.CatmullRomCurve3([F, F.clone().add(d.clone().multiplyScalar(len * .4)).add(s.clone().multiplyScalar(.04)), F.clone().add(d.clone().multiplyScalar(len * .75)).add(s.clone().multiplyScalar(.1)).add(V(0, .06, 0)), F.clone().add(d.clone().multiplyScalar(len)).add(s.clone().multiplyScalar(.14)).add(V(0, .14, 0))]);
      strands.push({ m: tube(root, sc, .0028, fibre, 40, 4, false), d0: .35 + j * .04, d1: .9 + j * .01 });
      tips.push({ s: L.sprite(root, sc.getPointAt(1), .07), d: .9 + j * .01 + h * .005, cap: mesh(root, new THREE.SphereGeometry(.006, 8, 6), L.mat(2.6), sc.getPointAt(1), null, false) });
    }
  }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const p = mesh(root, new THREE.CylinderGeometry(.008, .008, .025, 10), MAT.black, C.clone().add(V(Math.cos(a) * .025, 0, Math.sin(a) * .025))); mesh(root, new THREE.CylinderGeometry(.0065, .0065, .004, 10), L.mat(3), p.position.clone().add(V(0, .014, 0)), null, false); }
  mesh(root, new THREE.SphereGeometry(.03, 16, 12), MAT.blackChrome, C.clone().add(V(0, -.02, 0)));
  // stem: soft twisted bundle of black fibres, a few fraying apart where they meet the floor
  const center = new THREE.CatmullRomCurve3([V(.15, FLOOR + .02, .05), V(-.12, -.9, 0), V(.1, -.2, .03), V(-.03, .3, 0), C.clone().add(V(0, -.03, 0))]);
  const n = 7; for (let s = 0; s < n; s++) { const pts = [], ph = s / n * TAU; for (let i = 0; i <= 60; i++) { const t = i / 60, p = center.getPointAt(t), rr = .022 + (t < .12 ? (.12 - t) * 2.2 * (s % 3) : 0); pts.push(p.add(V(Math.cos(ph + t * 9) * rr, 0, Math.sin(ph + t * 9) * rr))); } tube(root, new THREE.CatmullRomCurve3(pts), .008, s % 3 === 0 ? MAT.rubber : MAT.black, 160, 6); }
  return {
    root, focus: { getWorldPosition: v => v.copy(C) }, notes: [`${heads} florets`, `${heads * 12} fibres and wires`],
    set(o, e, t) {
      strands.forEach(s => grow(s.m, stage01(o, s.d0, s.d1)));
      tips.forEach(q => { const on = stage01(o, q.d, q.d + .08); q.s.material.opacity = e * on * (.7 + .3 * Math.sin(t * 3 + q.d * 40)); q.cap.visible = on > .01; });
      fibre.emissiveIntensity = e * o * .35; L.set(e);
    },
  };
}

/* =====================================================================
   5. TITANIUM LOTUS — low and wide: rings of triangular titanium armour plates with bright cut edges,
      a stacked hexagonal reactor core, a tripod of struts on a steel plate. Plates fold out on pistons.
   ===================================================================== */
function titaniumLotus(r) {
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head); head.position.set(0, -.5, 0); head.rotation.x = 14 * D;
  const L = lights(['#ffd28a', '#fff4e6'][Math.floor(r() * 2)]), rings = [];
  const triGeo = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .006, bevelSize: .008, bevelSegments: 1 }); g.translate(0, 0, -.01); return g; };
  const spec = [[10 + Math.floor(r() * 4), .44, .56, .3, 74], [8 + Math.floor(r() * 3), .33, .5, .26, 54], [7, .22, .42, .22, 34], [5, .11, .32, .18, 16]];
  const plates = [];
  spec.forEach(([n, R, h, w, open], ri) => { const geo = triGeo(w, h); for (let k = 0; k < n; k++) { const holder = new THREE.Group(); holder.rotation.y = (k / n + ri * .5 / n) * TAU; holder.position.y = .02 + ri * .035; head.add(holder); const piv = new THREE.Group(); piv.position.z = R; holder.add(piv); const m = mesh(piv, geo, [MAT.titanium, MAT.chrome]); m.rotation.y = Math.PI; const ridge = mesh(piv, new THREE.BoxGeometry(.012, h * .8, .03), MAT.chrome, V(0, h * .38, 0)); let pist = null; if (ri === 0) { const o1 = mesh(head, UNIT_CYL, MAT.chrome), i1 = mesh(head, UNIT_CYL, MAT.steel); o1.scale.set(.012, 1, .012); i1.scale.set(.007, 1, .007); pist = { o1, i1, anchor: V(Math.sin(holder.rotation.y) * R * .55, -.06, Math.cos(holder.rotation.y) * R * .55) }; } plates.push({ piv, ri, open, holder, pist, k }); } });
  mesh(head, new THREE.CylinderGeometry(.5, .24, .14, 12), MAT.titanium, V(0, -.06, 0));
  mesh(head, new THREE.TorusGeometry(.5, .012, 6, 12), MAT.chrome, V(0, .01, 0), [Math.PI / 2, 0, 0]);
  // reactor: hex stack, glowing slots, guard rods
  const core = new THREE.Group(); core.position.y = .02; head.add(core);
  mesh(core, new THREE.CylinderGeometry(.13, .15, .07, 6), MAT.titanium, V(0, .03, 0)); mesh(core, new THREE.CylinderGeometry(.095, .095, .12, 6), MAT.chrome, V(0, .12, 0));
  const slot = L.mat(2.2); mesh(core, new THREE.TorusGeometry(.1, .007, 6, 6), slot, V(0, .1, 0), [Math.PI / 2, 0, 0]); mesh(core, new THREE.TorusGeometry(.1, .007, 6, 6), slot, V(0, .15, 0), [Math.PI / 2, 0, 0]);
  const reactor = mesh(core, new THREE.CylinderGeometry(.035, .035, .16, 6), L.mat(2.8), V(0, .17, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .26; mesh(core, new THREE.CylinderGeometry(.007, .007, .2, 8), MAT.steel, V(Math.cos(a) * .075, .16, Math.sin(a) * .075)); }
  mesh(core, new THREE.CylinderGeometry(.06, .07, .02, 6), MAT.titanium, V(0, .27, 0));
  // tripod on a plate
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, top = V(Math.cos(a) * .16, -.62, Math.sin(a) * .16), knee = V(Math.cos(a) * .5, -1.05, Math.sin(a) * .5), foot = V(Math.cos(a) * .72, FLOOR + .03, Math.sin(a) * .72); rod(root, top, knee, .03, MAT.steel); rod(root, knee, foot, .024, MAT.steel); mesh(root, new THREE.SphereGeometry(.045, 16, 12), MAT.titanium, knee); mesh(root, new THREE.CylinderGeometry(.07, .08, .025, 20), MAT.titanium, foot); mesh(root, new THREE.TorusGeometry(.032, .01, 6, 16), MAT.weld, top, [Math.PI / 2, 0, 0]); }
  mesh(root, new THREE.BoxGeometry(1.9, .025, 1.9), MAT.titanium, V(0, FLOOR + .012, 0));
  const tmp = V();
  return {
    root, focus: head, notes: [`${spec.reduce((a, s) => a + s[0], 0)} armour plates`, 'tripod base'],
    set(o, e, t) {
      plates.forEach(p => { const oi = stage01(o, (3 - p.ri) * .08, (3 - p.ri) * .08 + .7); p.piv.rotation.x = lerp(6, p.open, oi) * D;
        if (p.pist) { p.piv.updateMatrixWorld(true); tmp.set(0, .14, -.01); p.piv.localToWorld(tmp); head.worldToLocal(tmp); const A = p.pist.anchor, dir = tmp.clone().sub(A).normalize(); placeRod(p.pist.o1, A, A.clone().add(dir.clone().multiplyScalar(.12))); placeRod(p.pist.i1, A.clone().add(dir.clone().multiplyScalar(.04)), tmp); } });
      reactor.scale.y = .8 + .2 * Math.sin(t * 2) * e; core.rotation.y = t * .1 * e; L.set(e * (.4 + .6 * o));
    },
  };
}

/* =====================================================================
   6. PNEUMATIC ORCHID — asymmetric: two or three heads of inflated clear membrane petals with liquid
      inside, a micro pump and brass valves on each, clear tubes of different gauges rising from a black plinth.
   ===================================================================== */
function pneumaticOrchid(r) {
  const root = new THREE.Group(), L = lights('#fff3e2');
  const liquid = ['#b45a1c', '#7fa9c7', '#c98a9a'][Math.floor(r() * 3)], liq = P({ color: liquid, transmission: .45, roughness: .08, thickness: .3, transparent: true, opacity: .9 });
  const membrane = P({ color: '#ffffff', transmission: .96, roughness: .12, thickness: .35, ior: 1.33, iridescence: .2, iridescenceIOR: 1.3, clearcoat: 1, clearcoatRoughness: .05 });
  const n = 2 + Math.floor(r() * 2), spots = [V(-.42, .45, .05), V(.38, .72, -.05), V(.08, -.12, .28)].slice(0, n).map(p => p.add(V((r() - .5) * .15, (r() - .5) * .15, 0)));
  const petals = [], bubbles = [], heads = [];
  const plinth = V(0, FLOOR + .025, 0); mesh(root, new THREE.BoxGeometry(1.5, .05, .42), MAT.black, plinth);
  spots.forEach((H, hi) => {
    const head = new THREE.Group(); head.position.copy(H); head.lookAt(H.clone().add(V(H.x * 1.2, .25, 1))); root.add(head); heads.push(head);
    // petals: inflated ellipsoids; two laterals, two uppers, one heavy lip
    const defs = [[0, .38, .2, 1], [72, .33, .15, .9], [144, .38, .21, 1], [216, .38, .21, 1], [288, .33, .15, .9]].map(([a, l, w], i) => ({ a: a * D + (r() - .5) * .3, l: l * (.9 + r() * .25) * (i === 2 ? 1.25 : 1), w }));
    defs.forEach(d => { const m = mesh(head, new THREE.SphereGeometry(1, 28, 18), membrane, null, null, false); const drop = mesh(head, new THREE.SphereGeometry(1, 14, 10), liq, null, null, false); petals.push({ m, drop, d, head }); });
    // pump and valve at the back of each head
    const back = new THREE.Group(); back.position.z = -.06; head.add(back);
    mesh(back, new THREE.CylinderGeometry(.04, .04, .1, 28), MAT.chrome, V(0, 0, -.04), [Math.PI / 2, 0, 0]); for (let k = 0; k < 4; k++) mesh(back, new THREE.TorusGeometry(.041, .005, 6, 28), MAT.blackChrome, V(0, 0, -.08 + k * .025));
    mesh(back, new THREE.BoxGeometry(.06, .05, .05), MAT.brass, V(.06, -.03, -.04)); mesh(back, new THREE.CylinderGeometry(.016, .016, .03, 16), MAT.brass, V(.06, .01, -.04)); mesh(back, new THREE.CylinderGeometry(.022, .022, .01, 6), MAT.black, V(.06, .03, -.04));
    mesh(back, new THREE.CylinderGeometry(.022, .022, .012, 24), MAT.white, V(-.055, .02, -.04), [Math.PI / 2, 0, 0]); mesh(back, new THREE.TorusGeometry(.022, .004, 6, 24), MAT.chrome, V(-.055, .02, -.034));
    mesh(head, new THREE.SphereGeometry(.03, 16, 12), MAT.glass, V(0, 0, .02)); mesh(head, new THREE.SphereGeometry(.018, 12, 10), L.mat(1.6), V(0, 0, .02));
    // tubes: one thick main line and one or two thinner, each from the plinth
    const gauges = hi === 0 ? [.03, .012] : [.022, .01, .008];
    gauges.forEach((gw, gi) => { const s = plinth.clone().add(V(lerp(-.6, .6, (hi + gi * .3) / 3), .02, (r() - .5) * .2)), b = H.clone().add(V(0, 0, -.12)).applyAxisAngle(UP, 0); const c = new THREE.CatmullRomCurve3([s, s.clone().add(V(0, .3, 0)), s.clone().lerp(b, .5).add(V((r() - .5) * .4, .1, (r() - .5) * .3)), b.clone().add(V(0, -.12, -.05)), b]); tube(root, c, gw, MAT.glass, 90, 12, false); if (gi === 0) tube(root, c, gw * .55, liq, 90, 8, false); for (let k = 0; k < 2; k++) bubbles.push({ c, ph: r(), m: mesh(root, new THREE.SphereGeometry(gw * .45, 10, 8), MAT.white, null, null, false) }); });
  });
  return {
    root, focus: heads[0], notes: [`${n} heads`, `${{ '#b45a1c': 'amber', '#7fa9c7': 'blue-grey', '#c98a9a': 'rose' }[liquid]} fluid`],
    set(o, e, t) {
      const inf = smooth(o), breathe = 1 + .03 * Math.sin(t * 2) * e * o;
      petals.forEach(p => { const { a, l, w } = p.d, dir = V(Math.cos(a), Math.sin(a), 0), s = lerp(.45, 1, inf); p.m.position.copy(dir.clone().multiplyScalar(l * .55 * s)).add(V(0, 0, lerp(.02, .05, inf))); p.m.rotation.set(0, 0, a - Math.PI / 2); p.m.scale.set(w * s * breathe, l * .55 * s, lerp(.02, .08, inf) * breathe); p.drop.position.copy(p.m.position).add(V(0, 0, -.005)); p.drop.rotation.copy(p.m.rotation); p.drop.scale.set(w * s * .35, l * s * .2, lerp(.006, .03, inf)); });
      bubbles.forEach(b => { const u = (t * .08 * (.2 + e) + b.ph) % 1; b.m.position.copy(b.c.getPointAt(u)); });
      L.set(e);
    },
  };
}

/* =====================================================================
   7. PRISM IRIS — hard faceted iridescent glass shards (three standards, three falls, small crystals),
      a hexagonal lens with tiny mirrors, a stem of three polished silver rods. Shards turn to change refraction.
   ===================================================================== */
function prismIris(r) {
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head); head.position.set(0, .3, 0); head.scale.setScalar(1.55); head.rotation.y = r() * TAU;
  const tint = ['#ffffff', '#f6e8ff', '#e8fbff', '#fff1f6'][Math.floor(r() * 4)];
  const glass = P({ color: tint, transmission: 1, roughness: .02, thickness: .6, ior: 1.62, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [120, 900], flatShading: true, specularIntensity: 1, envMapIntensity: 1.6 });
  const edge = new THREE.LineBasicMaterial({ color: '#e9ecef', transparent: true, opacity: .9 }), L = lights('#ffffff');
  const shardGeo = (w, h, d) => { const g = new THREE.OctahedronGeometry(1, 0); g.scale(w, h, d); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (r() - .5) * .35), p.getY(i) * (1 + (r() - .5) * .2), p.getZ(i) * (1 + (r() - .5) * .35)); g.translate(0, h, 0); g.computeVertexNormals(); return g; };
  const shards = [];
  const add = (a, w, h, d, closed, open, kind) => { const piv = new THREE.Group(); piv.rotation.y = a; piv.position.y = .04; head.add(piv); const tilt = new THREE.Group(); tilt.position.z = .07; piv.add(tilt); const g = shardGeo(w, h, d), m = mesh(tilt, g, glass, null, null, false); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edge)); if (kind !== 'chip') { const ep = new THREE.EdgesGeometry(g).attributes.position; for (let q = 0; q < ep.count; q += 2) rod(m, V(ep.getX(q), ep.getY(q), ep.getZ(q)), V(ep.getX(q + 1), ep.getY(q + 1), ep.getZ(q + 1)), .0035, MAT.chrome); } mesh(tilt, new THREE.SphereGeometry(.012, 10, 8), MAT.chrome, V(0, h * 2, 0)); shards.push({ tilt, m, closed, open, kind, spin: r() * TAU }); };
  for (let i = 0; i < 3; i++) add(i / 3 * TAU, .15, .26 + r() * .06, .07, 6, -14 + r() * 8, 'std');
  for (let i = 0; i < 3; i++) add((i / 3 + 1 / 6) * TAU, .17, .28 + r() * .06, .07, 14, 100 + r() * 16, 'fall');
  const extra = 7 + Math.floor(r() * 6); for (let i = 0; i < extra; i++) add(r() * TAU, .07, .1 + r() * .12, .045, 10, 35 + r() * 45, 'chip');
  // lens and mirrors
  mesh(head, new THREE.CylinderGeometry(.095, .095, .05, 6, 1, true), MAT.chrome, V(0, .04, 0));
  mesh(head, new THREE.CylinderGeometry(.09, .09, .045, 6), glass, V(0, .04, 0));
  const dome = mesh(head, new THREE.SphereGeometry(.07, 24, 12, 0, TAU, 0, Math.PI / 2), MAT.glass, V(0, .065, 0)); dome.scale.y = .5;
  const mirrors = []; for (let i = 0; i < 3; i++) { const a = (i / 3 + .08) * TAU, arm = rod(head, V(Math.cos(a) * .09, .05, Math.sin(a) * .09), V(Math.cos(a) * .16, .14, Math.sin(a) * .16), .004, MAT.chrome); const m = mesh(head, new THREE.BoxGeometry(.06, .045, .004), MAT.chrome, V(Math.cos(a) * .17, .16, Math.sin(a) * .17)); m.lookAt(V(0, .3, 0)); mirrors.push(m); }
  // three silver rods with cross braces, on a triangular plate
  const ends = [0, 1, 2].map(i => { const a = i / 3 * TAU + .3; return [V(Math.cos(a) * .2, FLOOR + .03, Math.sin(a) * .2), V(Math.cos(a) * .03, .3, Math.sin(a) * .03)]; });
  ends.forEach(([a, b]) => rod(root, a, b, .012, MAT.chrome));
  [-.9, -.3, .1].forEach(y => { const pts = ends.map(([a, b]) => a.clone().lerp(b, (y - a.y) / (b.y - a.y))); for (let i = 0; i < 3; i++) rod(root, pts[i], pts[(i + 1) % 3], .006, MAT.steel); pts.forEach(p => mesh(root, new THREE.CylinderGeometry(.02, .02, .025, 6), MAT.steel, p)); });
  const tri = new THREE.Shape(); ends.forEach(([a], i) => { const v = a.clone().multiplyScalar(1.6); i ? tri.lineTo(v.x, -v.z) : tri.moveTo(v.x, -v.z); }); tri.closePath();
  const plate = new THREE.ExtrudeGeometry(tri, { depth: .03, bevelEnabled: true, bevelSize: .01, bevelThickness: .005 }); plate.rotateX(-Math.PI / 2); mesh(root, plate, MAT.chrome, V(0, FLOOR, 0));
  return {
    root, focus: head, notes: [`${6 + extra} glass shards`, { '#ffffff': 'clear', '#f6e8ff': 'lilac', '#e8fbff': 'ice', '#fff1f6': 'rose' }[tint] + ' iridescence'],
    set(o, e, t) {
      shards.forEach((s, i) => { const oi = stage01(o, s.kind === 'chip' ? .3 : 0, s.kind === 'chip' ? 1 : .8); s.tilt.rotation.x = lerp(s.closed, s.open, oi) * D; s.m.rotation.y = s.spin + oi * 1.6 + t * .25 * e * (i % 2 ? 1 : -1); });
      mirrors.forEach((m, i) => m.rotation.z = Math.sin(t * .6 + i) * .4 * e);
      L.set(e);
    },
  };
}

/* =====================================================================
   8. ANTENNA DANDELION — no petals: a hollow geodesic wire sphere with an electronic core hung inside,
      dozens of radial steel antennas tipped with beads, a single telescoping mast on a heavy disc.
   ===================================================================== */
function antennaDandelion(r) {
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head);
  const L = lights(['#fff1de', '#a9d4ff'][Math.floor(r() * 2)]), R = .2;
  // geodesic frame
  const ico = new THREE.IcosahedronGeometry(R, 1), eg = new THREE.EdgesGeometry(ico), ep = eg.attributes.position;
  for (let i = 0; i < ep.count; i += 2) rod(head, V(ep.getX(i), ep.getY(i), ep.getZ(i)), V(ep.getX(i + 1), ep.getY(i + 1), ep.getZ(i + 1)), .003, MAT.chrome);
  for (let i = 0; i < ep.count; i += 6) mesh(head, new THREE.SphereGeometry(.007, 8, 6), MAT.steel, V(ep.getX(i), ep.getY(i), ep.getZ(i)));
  // suspended core
  const core = new THREE.Group(); head.add(core);
  mesh(core, new THREE.CylinderGeometry(.05, .05, .008, 6), MAT.black, V(0, 0, 0)); mesh(core, new THREE.BoxGeometry(.04, .012, .04), MAT.black, V(0, .01, 0)); mesh(core, new THREE.SphereGeometry(.012, 12, 10), L.mat(2.6), V(0, .022, 0));
  [0, 1, 2].forEach(i => { const a = i / 3 * TAU; rod(head, V(Math.cos(a) * .045, 0, Math.sin(a) * .045), V(Math.cos(a) * R * .8, R * .55, Math.sin(a) * R * .8), .0015, MAT.steel); });
  // antennas on a Fibonacci sphere, skipping the downward cap where the mast enters
  const count = 70 + Math.floor(r() * 60), ants = [], beadMats = [MAT.chrome, MAT.chrome, MAT.white, r() < .5 ? new THREE.MeshStandardMaterial({ color: '#2a5bd7', metalness: .7, roughness: .3 }) : MAT.gold];
  for (let i = 0; i < count; i++) {
    const y = 1 - (i + .5) / count * 2; if (y < -.62) continue; const rr = Math.sqrt(1 - y * y), a = i * 2.39996, dir = V(Math.cos(a) * rr, y, Math.sin(a) * rr);
    const len = .45 + r() * .3, m = mesh(head, UNIT_CYL, MAT.steel); m.scale.set(.0028, 1, .0028);
    const bead = mesh(head, new THREE.SphereGeometry(.011 + r() * .006, 10, 8), beadMats[Math.floor(r() * beadMats.length)]);
    const bar = r() < .25 ? mesh(head, new THREE.BoxGeometry(.04, .004, .004), MAT.chrome) : null;
    ants.push({ dir, len, m, bead, bar, delay: (1 - y) * .25 + r() * .15 });
  }
  // telescoping mast on a heavy disc
  mesh(root, new THREE.CylinderGeometry(.24, .28, .07, 64), MAT.blackChrome, V(0, FLOOR + .035, 0)); mesh(root, new THREE.TorusGeometry(.24, .008, 8, 64), MAT.chrome, V(0, FLOOR + .07, 0), [Math.PI / 2, 0, 0]);
  const s1 = mesh(root, UNIT_CYL, MAT.chrome), s2 = mesh(root, UNIT_CYL, MAT.chrome), s3 = mesh(root, UNIT_CYL, MAT.steel);
  s1.scale.set(.03, 1, .03); s2.scale.set(.022, 1, .022); s3.scale.set(.015, 1, .015);
  const c1 = mesh(root, new THREE.CylinderGeometry(.036, .036, .03, 24), MAT.blackChrome), c2 = mesh(root, new THREE.CylinderGeometry(.027, .027, .025, 24), MAT.blackChrome);
  return {
    root, focus: head, notes: [`${ants.length} antennas`, 'three-stage mast'],
    set(o, e, t) {
      const ext = smooth(o), top = lerp(-.25, .55, ext), b1 = FLOOR + .06, t1 = -.55, b2 = lerp(-1.2, -.85, ext), t2 = lerp(-.3, .05, ext);
      placeRod(s1, V(0, b1, 0), V(0, t1, 0)); placeRod(s2, V(0, b2, 0), V(0, t2, 0)); placeRod(s3, V(0, t2 - .25, 0), V(0, top - R * .7, 0));
      c1.position.set(0, t1, 0); c2.position.set(0, t2, 0); head.position.set(0, top, 0);
      ants.forEach(a => { const g = stage01(o, a.delay, a.delay + .55), s = a.dir.clone().multiplyScalar(R), e2 = a.dir.clone().multiplyScalar(R + a.len * g); placeRod(a.m, s, e2); a.bead.position.copy(e2); a.bead.visible = g > .02; if (a.bar) { a.bar.position.copy(a.dir.clone().multiplyScalar(R + a.len * g * .85)); a.bar.lookAt(a.bar.position.clone().add(a.dir)); a.bar.visible = g > .5; } });
      core.rotation.y = t * .4 * e; L.set(e * (.3 + .7 * o));
    },
  };
}

/* ================= catalogue ================= */
const SPECIES = [
  { key: 'rose', name: 'Chrome Rose', build: chromeRose, structure: 'Spiral of mirror-chrome armour petals, each with a black-chrome backing', core: 'Nested broken rings that counter-rotate', stem: 'Carbon-fibre tube, polished sleeves, one chrome blade leaf', motion: 'Petals rotate open layer by layer' },
  { key: 'lily', name: 'Circuit Lily', build: circuitLily, structure: 'Six long translucent flex-circuit petals edged in gold', core: 'Large black chip with 56 gold pins, gold stamen wires', stem: 'Flat ribbon cable with copper coils, cable loops on the floor', motion: 'Current runs from the chip out along each petal' },
  { key: 'sunflower', name: 'Brass Sunflower', build: brassSunflower, structure: 'Upright disc of radial brushed-brass blades', core: 'Ring, sun and planet gears turning continuously', stem: 'Steel A-frame, hydraulic struts, brass base plate', motion: 'Blades unfold and twist like a turbine' },
  { key: 'lycoris', name: 'Optical Lycoris', build: opticalLycoris, structure: 'No petals: an umbel of recurved fibres and steel wires', core: 'Cluster of tiny lit ports', stem: 'Twisted bundle of black fibres, frayed at the floor', motion: 'Fibres grow outward, then the tips light in turn' },
  { key: 'lotus', name: 'Titanium Lotus', build: titaniumLotus, structure: 'Four rings of triangular titanium armour with polished cut edges', core: 'Hexagonal reactor stack with lit slots', stem: 'Three struts on a steel plate', motion: 'Plates fold outward on hydraulic rods' },
  { key: 'orchid', name: 'Pneumatic Orchid', build: pneumaticOrchid, structure: 'Inflated clear membrane petals with fluid inside, asymmetric heads', core: 'Micro pump, brass valve and gauge on each head', stem: 'Clear tubes of different gauges from a black plinth', motion: 'Petals inflate open and breathe; deflate at night' },
  { key: 'iris', name: 'Prism Iris', build: prismIris, structure: 'Faceted iridescent glass shards with silver edges', core: 'Hexagonal lens with three tilting mirrors', stem: 'Three polished silver rods with cross braces', motion: 'Shards tilt and turn to change their refraction' },
  { key: 'dandelion', name: 'Antenna Dandelion', build: antennaDandelion, structure: 'No petals: dozens of radial steel antennas tipped with beads', core: 'Geodesic wire sphere with a hanging core', stem: 'Single three-stage telescoping mast on a heavy disc', motion: 'Mast extends, antennas grow out into a sphere' },
];
function makeSpec(seed, no, kind) { const sp = SPECIES.find(s => s.key === kind); return { seed, no, kind, sp, name: sp.name }; }
function buildFlower(spec) { return spec.sp.build(mulberry32(spec.seed)); }


/* ================= engine: one WebGL renderer shared by every flower on the page =================
   Live views copy their frame into their own 2D canvas; thumbnails and bouquet heads are snapshots. */
function carbonBg(night) {
  return canvasTex(512, 683, (g, w, h) => {
    const gr = g.createRadialGradient(w * .5, h * .42, 10, w * .5, h * .48, h * .62);
    if (night) { gr.addColorStop(0, '#16181b'); gr.addColorStop(.6, '#0b0c0d'); gr.addColorStop(1, '#08090a'); }
    else { gr.addColorStop(0, '#2c2f34'); gr.addColorStop(.55, '#17191c'); gr.addColorStop(1, '#101113'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
R.setPixelRatio(1); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.outputColorSpace = THREE.SRGBColorSpace;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = false;
let bw = 0, bh = 0;
const ensure = (w, h) => { if (w > bw || h > bh) { bw = Math.max(bw, w, 64); bh = Math.max(bh, h, 64); R.setSize(bw, bh, false); } };
const ENV = { day: studioEnv(R, false), night: studioEnv(R, true) }, BGT = { day: backdrop(false), night: backdrop(true) };
let NIGHT = 0;
function makeStage() {
  const scene = new THREE.Scene();
  const key = new THREE.DirectionalLight('#fff4e8', 2.2); key.position.set(-3.4, 3.2, 2.4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2.2, near: .5, far: 14 }); key.shadow.bias = -.0003; key.shadow.normalBias = .015; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight('#ffffff', 2.6); rim.position.set(2.6, 2.2, -4);
  const fill = new THREE.HemisphereLight('#ffffff', '#3a3d42', .12);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .34 })); floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true;
  scene.add(key, rim, fill, floor);
  const cam = new THREE.PerspectiveCamera(30, .75, .1, 60);
  return { scene, key, rim, fill, floor, cam };
}
function stageNight(st, k) { const n = k > .5; st.scene.background = n ? BGT.night : BGT.day; st.scene.environment = n ? ENV.night : ENV.day; st.key.intensity = lerp(2.2, .45, k); st.rim.intensity = lerp(2.6, 1.2, k); st.fill.intensity = lerp(.12, .03, k); }
// keep the whole plant in frame at any shape of box: fixed horizontal field for tall boxes, fixed vertical field for wide ones
function frame(cam, aspect, zoom = 1) {
  const base = .75, vfov = aspect >= base ? 30 : 2 * Math.atan(Math.tan(15 * D) * base / aspect) / D;
  cam.aspect = aspect; cam.fov = vfov / zoom; cam.position.set(0, .45, 6.5); cam.lookAt(0, -.1, 0); cam.updateProjectionMatrix();
}
function parseRef(ref) { const [kind, s] = String(ref).split(':'); const sp = SPECIES.find(x => x.key === kind) || SPECIES[0]; return { sp, seed: (+s >>> 0) || 1 }; }
function buildRef(ref) { const { sp, seed } = parseRef(ref); return sp.build(mulberry32(seed)); }
function disposeTree(o) { o.traverse(x => { if (x.geometry && x.geometry !== UNIT_CYL) x.geometry.dispose(); }); }
function focusPoint(f) { const v = V(); f.focus.getWorldPosition(v); return v; }

const views = new Set();
class View {
  constructor(canvas, ref, opt = {}) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.opt = opt; this.ref = ref;
    this.st = makeStage(); this.f = buildRef(ref); this.st.scene.add(this.f.root);
    this.open = 1; this.energy = 1; this.yaw = opt.yaw || 0; this.vy = 0; this.parts = [];
    if (opt.interactive) this.bind();
    views.add(this);
  }
  set(open, energy) { this.open = open; this.energy = energy; }
  bind() {
    const c = this.c; let st = null;
    c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, rot: false }; });
    c.addEventListener('pointermove', e => { if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y; if (!st.rot && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) st.rot = true; if (st.rot) { const d = e.clientX - st.lx; this.yaw += d * .012; this.vy = d * .012; } st.lx = e.clientX; });
    const end = e => { if (!st) return; if (!st.rot && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 8 && performance.now() - st.t < 350 && this.opt.tapPulse !== false) this.pulse(); st = null; };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', () => { st = null; });
  }
  pulse() {
    const o = focusPoint(this.f); o.y += .08;
    for (let i = 0; i < 28; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: i % 3 ? '#ffe2b8' : '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.copy(o); s.scale.setScalar(.03 + Math.random() * .05); this.st.scene.add(s); this.parts.push({ s, v: V(Math.random() - .5, Math.random() * .8 + .2, Math.random() - .5).normalize().multiplyScalar(.5 + Math.random() * .8), life: 0, max: .8 + Math.random() * .6 }); }
  }
  dispose() { views.delete(this); this.st.scene.remove(this.f.root); disposeTree(this.f.root); }
  render(t, dt) {
    if (!this.c.isConnected) return this.dispose();
    const r = this.c.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight || this.c.offsetParent === null) return;
    let dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    const cap = 1100 * 1100; if (w * h > cap) { const k = Math.sqrt(cap / (w * h)); w = Math.round(w * k); h = Math.round(h * k); }
    if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
    if (Math.abs(this.vy) > 1e-4) { this.yaw += this.vy; this.vy *= .92; }
    this.f.root.rotation.y = this.yaw + (this.opt.spin ? t * .15 : 0);
    this.f.set(this.open, this.energy, t);
    this.parts = this.parts.filter(p => { p.life += dt; p.s.position.addScaledVector(p.v, dt); p.v.multiplyScalar(.95); p.s.material.opacity = 1 - p.life / p.max; if (p.life >= p.max) { this.st.scene.remove(p.s); p.s.material.dispose(); return false; } return true; });
    stageNight(this.st, NIGHT); if (this.opt.transparent) this.st.scene.background = null; frame(this.st.cam, w / h, this.opt.zoom || 1);
    ensure(w, h); R.setScissorTest(true); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setClearColor(0x000000, 0);
    R.render(this.st.scene, this.st.cam);
    this.ctx.clearRect(0, 0, w, h); this.ctx.drawImage(R.domElement, 0, bh - h, w, h, 0, 0, w, h);
  }
}
let last = performance.now(), T = 0, flip = false;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, .1); last = now; T += dt; flip = !flip;
  const busy = [...views].some(v => v.parts.length || Math.abs(v.vy) > 1e-3);
  if (!busy && flip && !reduceMotion) return;        // ~30 fps when nothing is being touched
  views.forEach(v => v.render(T, busy ? dt : dt * 2));
}
requestAnimationFrame(loop);

// snapshots: full plant on its studio backdrop, or just the head on transparent ground (for bouquets)
const snapCache = new Map(); let chain = Promise.resolve();
function snapshot(ref, o = {}) {
  const key = `${ref}|${o.head ? 'h' : 'f'}|${o.head ? '' : (NIGHT > .5 ? 'n' : 'd')}|${o.open ?? 1}`;
  if (snapCache.has(key)) return snapCache.get(key);
  const p = chain = chain.then(() => new Promise(res => requestAnimationFrame(() => {
    try {
      const st = makeStage(), f = buildRef(ref); st.scene.add(f.root); f.set(o.open ?? 1, o.energy ?? 1, 1.3);
      const w = o.head ? 360 : 300, h = o.head ? 360 : 400; stageNight(st, o.head ? 0 : NIGHT);
      st.scene.updateMatrixWorld(true);
      if (o.head) {
        const fp = focusPoint(f); st.scene.background = null; st.floor.visible = false;
        st.cam.aspect = 1; st.cam.fov = 30; st.cam.position.set(fp.x, fp.y + .5, fp.z + 3.4); st.cam.lookAt(fp.x, fp.y + .05, fp.z); st.cam.updateProjectionMatrix();
        R.clippingPlanes = [new THREE.Plane(V(0, 1, 0), -(fp.y - .42))];
      } else frame(st.cam, w / h);
      ensure(w, h); R.setScissorTest(true); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setClearColor(0x000000, 0);
      R.render(st.scene, st.cam); R.render(st.scene, st.cam); R.clippingPlanes = [];
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(R.domElement, 0, bh - h, w, h, 0, 0, w, h);
      const url = o.head ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88);
      st.scene.remove(f.root); disposeTree(f.root); res(url);
    } catch (err) { console.error(err); res(''); }
  })));
  snapCache.set(key, p); return p;
}

window.EFlora = {
  kinds: SPECIES.map(s => s.key),
  info: Object.fromEntries(SPECIES.map(s => [s.key, { name: s.name, structure: s.structure, core: s.core, stem: s.stem, motion: s.motion }])),
  view: (canvas, ref, opt) => new View(canvas, ref, opt),
  snapshot,
  setNight(k) { if (Math.abs(k - NIGHT) < .01) return; NIGHT = k; },
  get night() { return NIGHT; },
};
document.dispatchEvent(new Event('eflora-ready'));
