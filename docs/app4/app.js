/* Bloomin 4.0 — app logic. Everything is stored on this phone (localStorage). */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monday = d => { const x = day0(d), w = (x.getDay() + 6) % 7; return addDays(x, -w); };
const hm12 = (h, m) => `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
const fmtMin = m => { m = Math.round(m); return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}`; };

/* ---------- saved state ---------- */
const KEY = 'bloomin.v4';
const S = Object.assign({ signed: false, home: 'glory', vol: .7, entries: [], logs: [], refl: {}, rem: [], active: null, alerted: {} }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- flowers (real time-lapse videos, cut out frame by frame) ---------- */
const FRAMES = 48;
const FL = {
  rose: { name: 'Garden Rose', latin: 'Rosa', acc: '#c8407a', bg: '#f8eef2', dir: 'rose', credit: 'Alex Tr', file: 'Time-lapse_of_opening_red_rose_isolated_on_black_background.Blooming_red_roses_flower_buds.webm' },
  peony: { name: 'Peony', latin: 'Paeonia', acc: '#b65fa6', bg: '#f6eff6', dir: 'peony', credit: 'Zuzka Slaninková', file: 'Time_lapse_of_Peony_flower_blooming.webm' },
  queen: { name: 'Night Queen', latin: 'Epiphyllum oxypetalum', acc: '#a48431', bg: '#f4f2ea', dir: 'epiphyllum', n: 41, credit: 'Grant Nielsen', file: 'Epiphyllum_Time-lapse_-_10.30.10.webm' },
  portulaca: { name: 'Portulaca', latin: 'Portulaca grandiflora', acc: '#e2683a', bg: '#fbf0e9', dir: 'portulaca', credit: 'Ajith Samuel', file: 'Time-lapse_of_a_flower_blooming.webm' },
};
const GLORY = { name: 'Morning Glory', latin: 'Ipomoea · drawing', acc: '#6f7bd0', bg: '#f1f1f6' };
const nFrames = sp => FL[sp].n || FRAMES;
const frameSrc = (sp, i) => `flowers/${FL[sp].dir}/${pad(clamp(Math.round(i), 0, nFrames(sp) - 1))}.webp`;
const finalSrc = sp => frameSrc(sp, nFrames(sp) - 1);
const frameCache = {};
function preload(sp) {
  if (frameCache[sp]) return frameCache[sp];
  return frameCache[sp] = Array.from({ length: nFrames(sp) }, (_, i) => { const im = new Image(); im.decoding = 'async'; im.src = frameSrc(sp, i); return im; });
}

/* ---------- tapes (activities) and their albums ---------- */
const TAPES = {
  study: { name: 'Study', tc: '#c9b8e8', note: 'calm piano, late jazz, rainy lo-fi', tracks: [['Soft Piano', 'piano', 'Solo piano · slow'], ['Late Jazz', 'jazz', 'Rhodes, walking bass, brushes'], ['Rainy Lo-fi', 'lofi', 'Dusty chords · vinyl']] },
  work: { name: 'Work', tc: '#b5d3ee', note: 'steady, wordless, deep focus', tracks: [['Deep Focus', 'ambient', 'Slow evolving pad'], ['Café Jazz', 'jazz', 'Brighter trio · 96 bpm', { bpm: 96 }], ['Desk Lo-fi', 'lofi', 'Head-nod beat']] },
  drive: { name: 'Drive', tc: '#f6c2ae', note: 'night roads and long lines', tracks: [['Night Drive', 'drive', 'Synthwave · 100 bpm'], ['Open Road', 'pulse', 'Easy groove · 110 bpm', { bpm: 110 }]] },
  strength: { name: 'Strength', tc: '#a9dccf', note: 'heavy, slow, powerful', tracks: [['Heavy Set', 'heavy', 'Half-time · 82 bpm'], ['Iron Pulse', 'pulse', 'Driving · 120 bpm', { bpm: 120 }]] },
  cardio: { name: 'Cardio', tc: '#f7b6c6', note: 'keep the pace up', tracks: [['Run 128', 'pulse', 'Four on the floor · 128 bpm', { bpm: 128 }], ['Night Drive', 'drive', 'Synthwave · 100 bpm']] },
  meditate: { name: 'Meditate', tc: '#d4e3b1', note: 'breathe, slow down', tracks: [['Singing Bowls', 'bowls', 'Long ringing tones'], ['Forest Rain', 'rain', 'Rain on leaves'], ['Soft Piano', 'piano', 'Solo piano · slow']] },
};
const TAPE_IDS = Object.keys(TAPES);
const ART = {
  study: '<path d="M10 30C25 24 40 26 50 34 60 26 75 24 90 30V78C75 72 60 74 50 82 40 74 25 72 10 78Z"/><path d="M50 34v48M18 40c8-2 16-1 24 3M18 50c8-2 16-1 24 3M18 60c8-2 16-1 24 3M58 43c8-4 16-5 24-3M58 53c8-4 16-5 24-3"/>',
  work: '<rect x="20" y="22" width="60" height="42" rx="4"/><path d="M10 70h80l-6 9H16z"/><path d="M30 36h26M30 46h40M30 54h18"/>',
  drive: '<circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="9"/><path d="M14 46c12 2 22 3 27 4M86 46c-12 2-22 3-27 4M50 59v27"/>',
  strength: '<path d="M26 50h48"/><rect x="12" y="34" width="10" height="32" rx="3"/><rect x="22" y="40" width="6" height="20" rx="2"/><rect x="78" y="34" width="10" height="32" rx="3"/><rect x="72" y="40" width="6" height="20" rx="2"/>',
  cardio: '<path d="M14 66c0-8 6-12 14-14l14-4 8-14c4 4 10 6 16 4l2 10c8 2 16 8 18 18v6H14z"/><path d="M14 72h72M44 50l6 6M50 46l6 6"/>',
  meditate: '<path d="M50 24c8 10 10 22 0 38-10-16-8-28 0-38z"/><path d="M50 62c-6-14-18-22-32-20 2 14 14 22 32 20zM50 62c6-14 18-22 32-20-2 14-14 22-32 20z"/><path d="M20 72c20 6 40 6 60 0"/>',
  bell: '<path d="M50 14c4 0 6 3 6 6v3c12 3 20 14 20 27v15l8 10H16l8-10V50c0-13 8-24 20-27v-3c0-3 2-6 6-6z"/><path d="M42 80a8 8 0 0 0 16 0"/>',
};
const art = (k, cls = 'art') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${ART[k] || ART.bell}</svg>`;
const SP_ICON = {
  rose: '<circle cx="32" cy="26" r="15"/><path d="M32 26c-3-2-2-6 2-6 5 0 6 6 2 9-5 4-12 0-11-6 1-8 11-11 17-6 6 6 3 16-5 18"/><path d="M32 41v17M32 52c-6-1-10-4-11-9 6 0 10 3 11 9z"/>',
  peony: '<path d="M15 28c-2-8 4-14 10-12 1-6 11-7 13-1 7-2 12 5 9 11 5 4 2 12-4 12-2 6-12 7-15 2-7 2-13-4-10-9-4-1-5-2-3-3z"/><path d="M25 27c2-4 9-5 12 0M23 33c4 3 12 3 16-1M28 22c3-2 6-2 8 0"/><path d="M32 45v13"/>',
  queen: Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, r1 = 5, r2 = i % 2 ? 17 : 23; return `<path d="M${(32 + Math.cos(a) * r1).toFixed(1)} ${(28 + Math.sin(a) * r1).toFixed(1)}L${(32 + Math.cos(a) * r2).toFixed(1)} ${(28 + Math.sin(a) * r2).toFixed(1)}"/>`; }).join('') + '<circle cx="32" cy="28" r="3.5"/><path d="M32 45v13"/>',
  portulaca: Array.from({ length: 5 }, (_, i) => `<ellipse cx="32" cy="16" rx="7" ry="10" transform="rotate(${i * 72} 32 28)"/>`).join('') + '<circle cx="32" cy="28" r="4"/><path d="M32 40v18"/>',
  glory: '<path d="M32 8l6 10 12-2-4 12 8 8-12 2-2 12-8-8-8 8-2-12-12-2 8-8-4-12 12 2z"/><circle cx="32" cy="28" r="4"/>',
};
const spIcon = sp => `<svg viewBox="0 0 64 64" aria-hidden="true">${SP_ICON[sp] || SP_ICON.glory}</svg>`;

/* ---------- theme: the whole app takes the colours of the current flower ---------- */
function theme(sp) {
  const f = FL[sp] || GLORY, r = document.documentElement.style;
  r.setProperty('--acc', f.acc); r.setProperty('--bg', f.bg);
  $('meta[name=theme-color]').content = f.bg;
}
const homeSp = () => (S.home && FL[S.home]) ? S.home : 'glory';

/* ---------- toast & sheet ---------- */
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function sheet(html, mount) {
  const s = $('#sheet'); $('#sheetBody').innerHTML = '<div class="grab"></div>' + html; s.classList.add('on');
  if (mount) mount($('#sheetBody'));
}
function closeSheet() { $('#sheet').classList.remove('on'); }
$('#sheet').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });

/* ---------- router ---------- */
const TABS = ['today', 'library', 'lockin', 'reminders', 'reflect'];
let cur = '';
function go(id, opts = {}) {
  if (cur === 'album' && id !== 'album' && id !== 'focus') Music.stop();
  $$('.scr').forEach(s => s.classList.toggle('on', s.id === id)); cur = id;
  const isTab = TABS.includes(id);
  $('#tabs').classList.toggle('hide', !isTab);
  $('#fab').classList.toggle('hide', id !== 'reminders');
  if (isTab) { const i = TABS.indexOf(id); $$('#tabs button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'page' : 'false'); }); $('#lamp').style.left = (i * 20) + '%'; }
  if (id !== 'focus' && id !== 'library') theme(homeSp());
  ({ today: renderToday, library: () => renderLibrary(opts.entry), lockin: renderWheel, reminders: renderReminders, reflect: renderReflect, email: renderVines, focus: enterFocus }[id] || (() => {}))();
  if (TABS.includes(id)) history.replaceState(null, '', '#' + id);
}
$$('#tabs button').forEach(b => b.addEventListener('click', () => {
  const t = b.dataset.tab; if (t === cur) return;
  if (t === 'lockin') { sproutGrow(b); setTimeout(() => go('lockin'), 420); } else go(t);
}));
$$('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
// tapping Focus: the little sprout grows into a bigger plant, out of the bar's frame
function sproutGrow(btn) {
  const r = btn.getBoundingClientRect(), d = document.createElement('div'); d.className = 'sprout-grow';
  d.style.left = (r.left + r.width / 2 - 45) + 'px'; d.style.top = (r.top - 112) + 'px';
  d.innerHTML = `<svg viewBox="0 0 90 150"><path class="st" d="M45 150C45 120 40 95 46 60S50 25 46 8"/><path class="lf" d="M45 110C30 112 16 104 12 90c16-4 28 4 33 20z"/><path class="lf r" d="M46 84C60 84 74 76 78 62c-16-4-28 4-32 22z"/><path class="lf" style="animation-delay:.2s" d="M46 52C34 50 26 42 24 30c12-2 20 6 22 22z"/><path class="lf r" style="animation-delay:.3s" d="M46 30C56 28 62 20 62 10c-10 0-16 8-16 20z"/></svg>`;
  document.body.appendChild(d); setTimeout(() => { d.style.transition = 'opacity .5s'; d.style.opacity = 0; }, 900); setTimeout(() => d.remove(), 1500);
}

/* ================= 1. sign in: dandelions ================= */
const DL = [{ id: 'dlA', cx: 262, cy: 168, R: 74, n: 36 }, { id: 'dlB', cx: 300, cy: 372, R: 56, n: 30 }];
function buildDandelions() {
  DL.forEach(d => {
    let h = `<circle class="dl-hit" cx="${d.cx}" cy="${d.cy}" r="${d.R + 14}"/>`;
    for (let i = 0; i < d.n; i++) {
      const a = (i / d.n) * 360 + (i % 2) * 4, r = d.R - (i % 3) * 7, x0 = d.cx + 11, x1 = d.cx + r;
      h += `<g transform="rotate(${a.toFixed(1)} ${d.cx} ${d.cy})"><g class="seed" style="transform-origin:${d.cx}px ${d.cy}px">
        <line x1="${x0}" y1="${d.cy}" x2="${x1 - 6}" y2="${d.cy}" stroke-dasharray="${i % 2 ? '4 5' : '7 4'}"/>
        <path d="M${x1 - 6} ${d.cy}l6 -5M${x1 - 6} ${d.cy}l7 0M${x1 - 6} ${d.cy}l6 5"/></g></g>`;
    }
    h += `<circle class="dl-head" cx="${d.cx}" cy="${d.cy}" r="8"/>`;
    const g = document.getElementById(d.id); g.innerHTML = h;
    g.addEventListener('click', () => blow(g));
  });
}
// tap: the seeds blow away, then slowly grow back
function blow(g) {
  if (g.dataset.busy) return; g.dataset.busy = 1;
  const seeds = $$('.seed', g);
  seeds.forEach(s => { s.classList.remove('grow'); s.style.transitionDelay = (Math.random() * .25) + 's'; s.style.transform = `translate(${60 + Math.random() * 140}px,${(Math.random() - .6) * 90}px) rotate(${(Math.random() - .5) * 140}deg)`; s.classList.add('fly'); });
  setTimeout(() => {
    seeds.forEach(s => { s.classList.add('gone'); s.style.transitionDelay = '0s'; s.style.transform = 'scale(0)'; });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      seeds.forEach(s => { s.classList.remove('gone', 'fly'); s.classList.add('grow'); s.style.transitionDelay = (1.2 + Math.random() * 3.2) + 's'; s.style.transform = ''; });
      setTimeout(() => { delete g.dataset.busy; }, 5800);
    }));
  }, 2100);
}
function signIn(how) { S.signed = true; save(); toast(`Signed in with ${how} (demo)`); go('today'); }
$$('#signin [data-demo]').forEach(b => b.addEventListener('click', () => { b.style.opacity = .6; setTimeout(() => { b.style.opacity = ''; signIn(b.dataset.demo); }, 650); }));
$('#toEmail').addEventListener('click', () => go('email'));

/* ================= 2. email: the vines grow as you type ================= */
const VINES = ['M176 0C150 40 204 70 172 112S118 172 160 214 212 284 172 334 120 402 150 452c8 14 24 10 22-2-2-10-14-10-14-2',
  'M206 0C232 50 180 92 216 142S272 202 242 252 190 302 232 362c8 12 22 6 18-6-3-8-12-6-11 1',
  'M190 0C160 30 110 50 100 100S58 172 90 222 42 262 62 304c6 10 18 6 15-3',
  'M216 0C262 30 312 60 300 122S342 202 322 254c-4 12 8 18 14 10'];
const VDELAY = [0, .08, .2, .3];
let vineEls = null;
function renderVines() {
  const svg = $('#vines');
  if (!vineEls) {
    svg.innerHTML = VINES.map(d => `<path class="vine" d="${d}"/>`).join('');
    const paths = $$('.vine', svg); let extra = '';
    vineEls = paths.map((p, i) => {
      const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      const deco = [];
      for (let k = 1; k <= 7; k++) {
        const t = k / 8 + (i % 2 ? .03 : 0), pt = p.getPointAtLength(L * t), p2 = p.getPointAtLength(Math.min(L, L * t + 2));
        const ang = Math.atan2(p2.y - pt.y, p2.x - pt.x) * 180 / Math.PI, side = k % 2 ? 1 : -1, isF = (k + i) % 2 === 0;
        const id = `vd${i}_${k}`;
        extra += isF
          ? `<g transform="translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${(k * 37) % 72})"><g class="vflower" id="${id}">${[0, 72, 144, 216, 288].map(a => `<circle r="6" cx="${(Math.cos(a * Math.PI / 180) * 7).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * 7).toFixed(1)}"/>`).join('')}<circle class="c" r="3.4"/></g></g>`
          : `<g transform="translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${(ang + 70 * side).toFixed(0)})"><path class="vleaf" id="${id}" d="M0 0c4-4 12-5 18 0-6 5-14 4-18 0z"/></g>`;
        deco.push({ t, id });
      }
      return { p, L, deco };
    });
    svg.insertAdjacentHTML('beforeend', extra);
    $('#em').addEventListener('input', growVines);
  }
  growVines();
}
function growVines() {
  const n = $('#em').value.length, prog = .34 + clamp(n / 22) * .66;
  vineEls.forEach((v, i) => {
    const g = clamp((prog - VDELAY[i]) / (1 - VDELAY[i]));
    v.p.style.strokeDashoffset = v.L * (1 - g);
    v.deco.forEach(d => document.getElementById(d.id).classList.toggle('on', g > d.t + .02));
  });
}
$('#emailForm').addEventListener('submit', e => {
  e.preventDefault(); const v = $('#em').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('#sent').textContent = 'Please enter a valid email.'; return; }
  $('#sent').textContent = 'Link sent (demo) — signing you in…'; $('#resend').disabled = false;
  setTimeout(() => { $('#em').value = ''; $('#sent').textContent = ''; signIn('Email'); }, 1300);
});
$('#resend').addEventListener('click', () => toast('Sent again (demo)'));

/* ================= 3. today: retro poster, sways in the wind ================= */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function tickClock() {
  const d = new Date(); $('#tClock').textContent = `${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
  $('#tDate').innerHTML = `${MONTHS[d.getMonth()]}<b>${pad(d.getDate())}</b>`;
}
function wavy(cx, cy, r, rot = 0, n = 5) {
  let d = ''; for (let k = 0; k <= n; k++) {
    const a = (k / n) * Math.PI * 2 + rot, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (!k) { d = `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
    const am = a - Math.PI / n, cxp = cx + Math.cos(am) * r * 1.16, cyp = cy + Math.sin(am) * r * 1.16; d += `Q${cxp.toFixed(1)} ${cyp.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  } return d + 'Z';
}
function gloryFace(cx, cy, r, rot) {
  const ro = rot * Math.PI / 180;
  let lines = ''; for (let k = 0; k < 5; k++) { const a = ro + k / 5 * Math.PI * 2; lines += `M${(cx + Math.cos(a) * r * .22).toFixed(1)} ${(cy + Math.sin(a) * r * .22).toFixed(1)}L${(cx + Math.cos(a) * r * .98).toFixed(1)} ${(cy + Math.sin(a) * r * .98).toFixed(1)}`; }
  return `<path class="face" d="${wavy(cx, cy, r, ro)}"/><path class="thin" d="${lines}"/><circle class="face" cx="${cx}" cy="${cy}" r="${(r * .2).toFixed(1)}"/><circle class="dot" cx="${cx}" cy="${cy}" r="2.2"/>`;
}
const trumpet = (x, y, rot, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path class="face" d="M-4 0L-5 -22C-14 -30-24-38-27-48Q0-41 27-48C24-38 14-30 5-22L4 0Z"/><ellipse class="face" cx="0" cy="-47" rx="27" ry="6.5"/><path class="thin" d="M0 -6V-40M-3 -22C-10 -32-15-38-17-44M3 -22C10 -32 15-38 17-44"/><path class="leaf" d="M-4 0C-12 4-14 10-10 14-6 10-4 6-4 0zM4 0C12 4 14 10 10 14 6 10 4 6 4 0z"/></g>`;
const leaf = (x, y, rot, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path class="leaf" d="M0 0C-14-4-22-18-14-30-9-36-2-34 0-28 2-34 9-36 14-30 22-18 14-4 0 0Z"/><path class="thin" d="M0 -2V-26"/></g>`;
const curl = (x, y, rot, s = 1) => `<path class="thin" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0c10-4 18 4 11 12-6 6-15 1-11-6 3-4 8-3 8 1"/>`;
// the hand-drawn morning glory vine (the default home flower). Each part sways around its own joint.
function gloryHTML() {
  return `<svg class="glory" viewBox="0 0 300 640" preserveAspectRatio="xMidYMax meet" aria-label="Morning glory drawing">
  <g class="sw" data-o="212,640" data-k="16" data-g=".012" data-m="4">
    <path class="v" d="M212 640C182 560 252 520 222 450S140 382 172 312 250 232 202 162 132 92 172 30"/>
    ${curl(222, 128, -30)}${curl(122, 300, 160, 1.1)}${curl(250, 372, 20)}${curl(170, 600, -120)}
    ${leaf(165, 232, -42, 1.25)}${leaf(236, 418, 48, 1.15)}${leaf(196, 562, -28, 1.35)}${leaf(140, 362, -76, 1.05)}
    <g class="sw" data-o="205,175" data-k="22" data-g=".07"><path class="v" d="M205 175C172 160 142 150 124 128"/>${gloryFace(108, 110, 44, -12)}</g>
    <g class="sw" data-o="176,40" data-k="26" data-g=".08"><path class="v" d="M176 40C200 50 224 62 240 76"/>${trumpet(242, 78, 42, 1.05)}</g>
    <g class="sw" data-o="172,318" data-k="20" data-g=".07"><path class="v" d="M172 318C194 300 214 292 230 282"/>${gloryFace(246, 270, 36, 8)}</g>
    <g class="sw" data-o="196,420" data-k="18" data-g=".07"><path class="v" d="M196 420C160 428 132 436 112 444"/>${gloryFace(92, 446, 40, 20)}</g>
    <g class="sw" data-o="214,540" data-k="24" data-g=".08"><path class="v" d="M214 540C226 530 234 524 240 516"/>${trumpet(242, 514, 62, .95)}</g>
    <g class="sw" data-o="200,250" data-k="28" data-g=".09"><path class="v" d="M200 250C230 236 252 226 266 206"/><path class="face" d="M266 206c4-10 12-14 16-12-2 8-8 14-16 12z"/></g>
  </g></svg>`;
}
// a collected flower on the home screen: drawn stem + the real flower
function homeFlowerHTML(sp) {
  return `<div class="home-flower"><svg class="glory stem" viewBox="0 0 300 640" preserveAspectRatio="xMidYMax meet"><g class="sw" data-o="160,640" data-k="16" data-g=".014" data-m="5">
    <path class="v" d="M160 640C150 560 186 500 168 420S140 300 158 230"/>${leaf(166, 470, 52, 1.5)}${leaf(156, 350, -50, 1.3)}${curl(176, 540, 10, 1.2)}${curl(150, 290, 170)}
    <foreignObject x="-20" y="0" width="340" height="300"><img xmlns="http://www.w3.org/1999/xhtml" src="${finalSrc(sp)}" alt="${esc(FL[sp].name)}" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 16px 22px rgba(0,0,0,.18))"/></foreignObject></g></svg></div>`;
}
let swayParts = [], lastX = null, lastY = null;
function renderToday() {
  tickClock(); const sp = homeSp();
  $('#tStage').innerHTML = sp === 'glory' ? gloryHTML() : homeFlowerHTML(sp);
  swayParts = $$('#tStage .sw').map((el, i) => { const [ox, oy] = el.dataset.o.split(',').map(Number); return { el, ox, oy, k: +el.dataset.k, g: +el.dataset.g, m: +(el.dataset.m || 18), a: 0, v: 0, ph: i * 1.7 }; });
}
// swipe anywhere on Today: the vine and flowers move as if blown by the wind
const todayEl = $('#today');
todayEl.addEventListener('pointerdown', e => { lastX = e.clientX; lastY = e.clientY; });
todayEl.addEventListener('pointermove', e => {
  if (lastX == null) { lastX = e.clientX; lastY = e.clientY; return; }
  const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
  const push = clamp(dx + dy * .25, -40, 40); swayParts.forEach(p => { p.v += push * p.g * 9; });
});
todayEl.addEventListener('pointerup', () => { if (matchMedia('(pointer:coarse)').matches) lastX = null; });
todayEl.addEventListener('pointerleave', () => { lastX = null; });
let swayT = performance.now();
function swayLoop(t) {
  const dt = Math.min(.05, (t - swayT) / 1000); swayT = t;
  if (cur === 'today') swayParts.forEach(p => {
    p.v += (-p.k * p.a - 2.6 * p.v) * dt; p.a = clamp(p.a + p.v * dt, -p.m, p.m);
    const breeze = Math.sin(t / 1300 + p.ph) * .6;
    p.el.setAttribute('transform', `rotate(${(p.a + breeze).toFixed(2)} ${p.ox} ${p.oy})`);
  });
  requestAnimationFrame(swayLoop);
}
requestAnimationFrame(swayLoop);
setInterval(() => { if (cur === 'today') tickClock(); }, 15000);
// settings: jelly press, then the settings sheet
$('#gear').addEventListener('click', e => {
  const g = e.currentTarget; g.classList.remove('jelly'); void g.offsetWidth; g.classList.add('jelly');
  setTimeout(openSettings, 380);
});
function openSettings() {
  const have = [...new Set(S.entries.map(x => x.sp))];
  const opts = ['glory', ...Object.keys(FL)].map(sp => {
    const lock = sp !== 'glory' && !have.includes(sp);
    return `<button data-sp="${sp}" class="${homeSp() === sp ? 'on' : ''}" ${lock ? 'disabled style="opacity:.35"' : ''}>${sp === 'glory' ? spIcon('glory') : `<img src="${finalSrc(sp)}" alt="">`}${esc((FL[sp] || GLORY).name)}${lock ? '<small>not collected</small>' : ''}</button>`;
  }).join('');
  sheet(`<h2>Settings</h2>
    <label>Home flower</label><div class="homepick">${opts}</div>
    <p class="muted" style="font-size:12px;margin:8px 0 0">Collect a flower by finishing a lock in, then put it on your home screen.</p>
    <label for="sVol">Music volume</label><input type="range" id="sVol" min="0" max="1" step=".01" value="${S.vol}" style="width:100%;accent-color:var(--ink)">
    <div class="acts"><button class="pill line" id="sOut">Sign out</button><button class="pill line" id="sReset">Reset data</button></div>
    <p class="credits">Flower videos from Wikimedia Commons, CC BY 3.0 — cut out and turned into frames for this app:<br>${Object.values(FL).map(f => `${esc(f.name)}: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.file)}" target="_blank" rel="noopener">${esc(f.credit)}</a>`).join(' · ')}.<br>Music is generated live in your browser. Bloomin 4.0 · DES112 · Jean X</p>`, b => {
    $$('.homepick button', b).forEach(x => x.addEventListener('click', () => { S.home = x.dataset.sp; save(); closeSheet(); go('today'); }));
    $('#sVol', b).addEventListener('input', e => { S.vol = +e.target.value; Music.setVol(S.vol); save(); });
    $('#sOut', b).addEventListener('click', () => { S.signed = false; save(); closeSheet(); go('signin'); });
    $('#sReset', b).addEventListener('click', () => { if (confirm('Delete all flowers, lock ins, reminders and reflections on this phone?')) { localStorage.removeItem(KEY); location.reload(); } });
  });
}

/* ================= 4. library ================= */
let libSel = 0;
function renderLibrary(entryId) {
  const list = [...S.entries].sort((a, b) => b.at - a.at);
  $('#libCount').textContent = list.length ? `${list.length} flower${list.length > 1 ? 's' : ''}` : '';
  if (entryId) libSel = Math.max(0, list.findIndex(x => x.id === entryId));
  libSel = clamp(libSel, 0, Math.max(0, list.length - 1));
  if (!list.length) {
    theme(homeSp());
    $('#libList').innerHTML = Object.keys(FL).map((sp, i) => `<div class="cell" style="opacity:.32"><span class="n">${pad(i + 1)}</span>${spIcon(sp)}</div>`).join('');
    $('#libBig').innerHTML = ''; $('#libInfo').innerHTML = '';
    $('#libInfo').insertAdjacentHTML('beforebegin', '');
    $('#libBig').innerHTML = `<p class="empty" style="position:static;margin:40% 18px 0 22px">Your first flower is waiting.<small>Finish a lock in and the flower you grew is collected here, with your note.</small></p>`;
    return;
  }
  $('#libList').innerHTML = list.map((x, i) => `<button class="cell ${i === libSel ? 'on' : ''}" data-i="${i}" aria-label="${esc(x.name)}"><span class="n">${pad(list.length - i)}</span>${spIcon(x.sp)}</button>`).join('');
  $$('#libList .cell').forEach(c => c.addEventListener('click', () => { libSel = +c.dataset.i; renderLibrary(); }));
  const x = list[libSel], f = FL[x.sp], d = new Date(x.at); theme(x.sp);
  $('#libBig').innerHTML = `<img src="${finalSrc(x.sp)}" alt="${esc(f.name)}">`;
  $('#libInfo').innerHTML = `<div><div class="nm">${esc(x.name)}</div><div class="lt">${esc(f.name)} · ${esc(f.latin)}</div></div>
    <div class="ds"><b>Description</b>${x.note ? esc(x.note) : '<span class="muted">No note for this one.</span>'}</div>
    <div class="tc"><small>Time Collected:</small><span>${MONTHS[d.getMonth()].slice(0, 3).toUpperCase()} ${pad(d.getDate())}</span></div>
    <div class="meta">${fmtMin(x.min)} · ${esc(TAPES[x.tape]?.name || '')} · ${hm12(d.getHours(), d.getMinutes())}</div>
    ${S.home === x.sp ? '<span class="meta">On your home screen</span>' : '<button class="sethome" id="setHome">Put on home screen</button>'}`;
  const sh = $('#setHome'); if (sh) sh.addEventListener('click', () => { S.home = x.sp; save(); toast(`${f.name} is on your home screen`); renderLibrary(); });
  const on = $('#libList .cell.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
$('#libMore').addEventListener('click', () => $('#libList').scrollBy({ top: 118, behavior: 'smooth' }));

/* ================= 5. lock in: a 3D wheel of cassette tapes ================= */
let wPos = 1, wTarget = 1, wBuilt = false;
function renderWheel() {
  const w = $('#wheel');
  if (!wBuilt) {
    w.innerHTML = TAPE_IDS.map((id, i) => { const t = TAPES[id]; return `<div class="tape" data-i="${i}" role="option" aria-label="${t.name}" style="--tc:${t.tc}"><div class="t"></div><div class="b"></div><div class="f"><span class="reel"></span><span class="lbl"><b>${t.name}</b><i>${t.tracks.length} tracks</i></span><span class="reel"></span></div></div>`; }).join('');
    wBuilt = true; bindWheel(w);
  }
  layoutWheel();
}
function layoutWheel() {
  $$('#wheel .tape').forEach((el, i) => {
    const o = i - wPos, a = Math.abs(o);
    el.style.transform = `translateY(${o * 96}px) translateZ(${-a * 46}px) rotateX(${-o * 24}deg)`;
    el.style.opacity = a > 3.2 ? 0 : clamp(1 - a * .22, .15, 1); el.style.zIndex = 100 - Math.round(a * 10);
    el.setAttribute('aria-selected', Math.round(wPos) === i);
  });
}
function wheelAnim() { const d = wTarget - wPos; if (Math.abs(d) > .002) { wPos += d * .2; layoutWheel(); requestAnimationFrame(wheelAnim); } else { wPos = wTarget; layoutWheel(); } }
function bindWheel(w) {
  let y0 = null, p0 = 0, moved = 0, lastY = 0, lastT = 0, vel = 0;
  w.addEventListener('pointerdown', e => { y0 = e.clientY; p0 = wPos; moved = 0; lastY = e.clientY; lastT = e.timeStamp; vel = 0; w.setPointerCapture(e.pointerId); });
  w.addEventListener('pointermove', e => {
    if (y0 == null) return; const dy = e.clientY - y0; moved = Math.max(moved, Math.abs(dy));
    vel = (e.clientY - lastY) / Math.max(1, e.timeStamp - lastT); lastY = e.clientY; lastT = e.timeStamp;
    wPos = clamp(p0 - dy / 96, -.4, TAPE_IDS.length - .6); wTarget = wPos; layoutWheel();
  });
  w.addEventListener('pointerup', e => {
    if (y0 == null) return; y0 = null;
    if (moved < 8) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest && n.closest('.tape')).find(Boolean);
      if (hit) { const i = +hit.dataset.i; if (i === Math.round(wPos)) openAlbum(TAPE_IDS[i]); else { wTarget = i; wheelAnim(); } }
      return;
    }
    wTarget = clamp(Math.round(wPos - vel * 4), 0, TAPE_IDS.length - 1); wheelAnim();
  });
  w.addEventListener('wheel', e => { e.preventDefault(); wTarget = clamp(Math.round(wTarget + Math.sign(e.deltaY)), 0, TAPE_IDS.length - 1); wheelAnim(); }, { passive: false });
}

/* ================= 6. album: pick the music, the time, the volume ================= */
const MINS = [[1, '1 min · demo'], [15, '15 min'], [25, '25 min'], [45, '45 min'], [60, '1 h'], [90, '1.5 h'], [120, '2 h']];
let AL = null, previewing = -1;
function openAlbum(tape, preset = {}) {
  const have = new Set(S.entries.map(x => x.sp)), fresh = Object.keys(FL).filter(s => !have.has(s));
  AL = { tape, track: 0, min: preset.min || 25, sp: preset.sp || (fresh.length ? fresh[0] : Object.keys(FL)[Math.floor(Math.random() * 4)]) };
  previewing = -1; Object.keys(FL).forEach(preload);
  go('album'); renderAlbum();
}
function renderAlbum() {
  const t = TAPES[AL.tape];
  $('#albumBody').innerHTML = `<div class="card" style="--tc:${t.tc}"><div class="art">${art(AL.tape, 'pic')}</div><h2>${t.name}</h2><p>${t.note}</p></div>
    <h3>Album · choose a track</h3><div class="tracks">${t.tracks.map((tr, i) => `<div class="track ${i === AL.track ? 'on' : ''}" style="--tc:${t.tc}" data-i="${i}" role="button" tabindex="0"><span class="no">${pad(i + 1)}</span><span class="tt"><b>${tr[0]}</b><small>${tr[2]}</small></span><button class="pv" data-pv="${i}" aria-label="Preview ${tr[0]}">${previewing === i ? '<svg viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12"/><rect x="8.5" y="1" width="3.5" height="12"/></svg>' : '<svg viewBox="0 0 14 14"><path d="M3 1l10 6-10 6z"/></svg>'}</button></div>`).join('')}</div>
    <h3>Lock-in time</h3><div class="chips">${MINS.map(([m, l]) => `<button class="chip ${m === AL.min ? 'on' : ''}" data-min="${m}">${l}</button>`).join('')}</div>
    <h3>Volume</h3><div class="vol"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9z"/></svg><input type="range" id="aVol" min="0" max="1" step=".01" value="${S.vol}" aria-label="Volume"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg></div>
    <h3>The flower you'll grow</h3><div class="fl-pick">${Object.keys(FL).map(sp => `<button data-sp="${sp}" class="${sp === AL.sp ? 'on' : ''}"><img src="${finalSrc(sp)}" alt="">${FL[sp].name}</button>`).join('')}</div>
    <button class="pill dark start" id="aStart">Lock in · ${fmtMin(AL.min)}</button>`;
  theme(AL.sp);
  $$('#albumBody .track').forEach(r => r.addEventListener('click', e => { if (e.target.closest('.pv')) return; AL.track = +r.dataset.i; renderAlbum(); }));
  $$('#albumBody .pv').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.pv;
    if (previewing === i) { Music.stop(); previewing = -1; } else { const tr = TAPES[AL.tape].tracks[i]; Music.init(); Music.setVol(S.vol); Music.play(tr[1], tr[3] || {}); previewing = i; AL.track = i; }
    renderAlbum();
  }));
  $$('#albumBody .chip').forEach(c => c.addEventListener('click', () => { AL.min = +c.dataset.min; renderAlbum(); }));
  $$('#albumBody .fl-pick button').forEach(c => c.addEventListener('click', () => { AL.sp = c.dataset.sp; renderAlbum(); }));
  $('#aVol').addEventListener('input', e => { S.vol = +e.target.value; Music.setVol(S.vol); save(); });
  $('#aStart').addEventListener('click', startLock);
}
function startLock() {
  const tr = TAPES[AL.tape].tracks[AL.track];
  S.active = { tape: AL.tape, track: AL.track, sp: AL.sp, dur: AL.min * 60000, start: Date.now(), pausedAcc: 0, pauseAt: 0, rest: false };
  save(); Music.init(); Music.setVol(S.vol); Music.play(tr[1], tr[3] || {}); musicOn = true; go('focus');
}

/* ================= 7. focus: the flower opens as you lock in ================= */
let musicOn = false, fIdx = -1, ctrlOn = false;
const A = () => S.active;
const focused = () => { const a = A(); if (!a) return 0; const now = Date.now(); return now - a.start - a.pausedAcc - (a.pauseAt ? now - a.pauseAt : 0); };
function enterFocus() {
  const a = A(); if (!a) { go('lockin'); return; }
  theme(a.sp); preload(a.sp);
  const t = TAPES[a.tape], tr = t.tracks[a.track];
  $('#fTape').textContent = `${t.name} · ${tr[0]}`; $('#fName').textContent = FL[a.sp].name;
  $('#fBox').style.setProperty('--tc', t.tc); $('#fBox b').textContent = t.name;
  $('#fVol').value = S.vol; fIdx = -1; ctrlOn = false; $('#fCtrl').classList.remove('on');
  setPauseIcon(); $('#focus').classList.toggle('resting', !!a.rest); $('#focus').classList.toggle('paused', !!a.pauseAt);
  makeStars(); focusTick();
}
function makeStars() { const n = $('#night'); if (n.dataset.ok) return; n.dataset.ok = 1; for (let i = 0; i < 60; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 70 + '%'; s.style.animationDelay = Math.random() * 3 + 's'; n.appendChild(s); } }
function setPauseIcon() { $('#fPause').innerHTML = A() && A().pauseAt && !A().rest ? '<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z"/></svg>' : '<svg viewBox="0 0 20 20"><rect x="4" y="3" width="4" height="14"/><rect x="12" y="3" width="4" height="14"/></svg>'; $('#fPause').setAttribute('aria-label', A() && A().pauseAt ? 'Resume' : 'Pause'); }
function focusTick() {
  const a = A(); if (cur !== 'focus' || !a) return;
  const p = clamp(focused() / a.dur), f = p * (nFrames(a.sp) - 1), i0 = Math.floor(f), fr = f - i0;
  const [ia, ib] = $$('#fFlower img');
  if (i0 !== fIdx) { ia.src = frameSrc(a.sp, i0); ib.src = frameSrc(a.sp, i0 + 1); fIdx = i0; }
  ib.style.opacity = fr.toFixed(3);
  const ease = 1 - Math.pow(1 - p, 2); $('#fFlower').style.setProperty('--sc', (.56 + .44 * ease).toFixed(3));
  if (a.rest) { const r = Date.now() - a.pauseAt; $('#rTime').textContent = `${pad(Math.floor(r / 60000))}:${pad(Math.floor(r / 1000) % 60)}`; }
  if ($('#fInfo').classList.contains('on')) progInfo();
  if (p >= 1) { finishLock(); return; }
  setTimeout(() => requestAnimationFrame(focusTick), 200);
}
function progInfo() {
  const a = A(), p = clamp(focused() / a.dur), left = Math.max(0, a.dur - focused());
  $('#fProg .fg').setAttribute('stroke-dashoffset', (100 - p * 100).toFixed(1));
  $('#fInfo b').textContent = `${pad(Math.floor(left / 60000))}:${pad(Math.floor(left / 1000) % 60)}`;
  $('#fInfo small').textContent = `left · ${Math.round(p * 100)}% bloomed`;
}
let infoT;
$('#fFlower').addEventListener('click', () => { progInfo(); $('#fProg').classList.add('on'); $('#fInfo').classList.add('on'); clearTimeout(infoT); infoT = setTimeout(() => { $('#fProg').classList.remove('on'); $('#fInfo').classList.remove('on'); }, 2800); });
$('#fHelp').addEventListener('click', e => { e.stopPropagation(); const on = !$('#fTip').classList.contains('on'); $('#fTip').classList.toggle('on', on); $('#fHelp').setAttribute('aria-expanded', on); });
// double-tap anywhere: show / hide the control bar (hidden so the screen stays calm)
let lastTap = 0, lastTapXY = [0, 0];
$('#focus').addEventListener('pointerup', e => {
  if (A() && A().rest) return;
  if (!musicOn && A()) { const tr = TAPES[A().tape].tracks[A().track]; Music.init(); Music.setVol(S.vol); Music.play(tr[1], tr[3] || {}); musicOn = true; if (A().pauseAt) Music.pause(); }
  if (e.target.closest('#fCtrl,.help,.tip')) return;
  $('#fTip').classList.remove('on');
  const now = e.timeStamp, near = Math.hypot(e.clientX - lastTapXY[0], e.clientY - lastTapXY[1]) < 40;
  if (now - lastTap < 320 && near) { ctrlOn = !ctrlOn; $('#fCtrl').classList.toggle('on', ctrlOn); lastTap = 0; return; }
  lastTap = now; lastTapXY = [e.clientX, e.clientY];
});
$('#focus').addEventListener('dblclick', e => e.preventDefault());
function pauseClock(on) { const a = A(); if (!a) return; if (on && !a.pauseAt) a.pauseAt = Date.now(); if (!on && a.pauseAt) { a.pausedAcc += Date.now() - a.pauseAt; a.pauseAt = 0; } save(); $('#focus').classList.toggle('paused', !!a.pauseAt); setPauseIcon(); }
$('#fPause').addEventListener('click', () => { const on = !A().pauseAt; pauseClock(on); on ? Music.pause() : Music.resume(); });
$('#fVol').addEventListener('input', e => { S.vol = +e.target.value; Music.setVol(S.vol); save(); });
// need a rest: a night with no light, the flower turns into a silhouette, the clock stops
$('#fRest').addEventListener('click', () => { pauseClock(true); A().rest = true; save(); Music.pause(); ctrlOn = false; $('#fCtrl').classList.remove('on'); $('#focus').classList.add('resting'); theme(A().sp); });
$('#rBack').addEventListener('click', () => { A().rest = false; pauseClock(false); Music.resume(); $('#focus').classList.remove('resting'); });
$('#fEnd').addEventListener('click', () => sheet(`<h2>End this lock in?</h2><p>The flower won't be collected, but the time you focused still counts in Reflect.</p><div class="acts"><button class="pill line" data-close>Keep going</button><button class="pill dark" id="endNow">End</button></div>`, b => $('#endNow', b).addEventListener('click', () => {
  const a = A(), m = focused() / 60000; if (m >= .5) S.logs.push({ tape: a.tape, min: +m.toFixed(2), at: Date.now() });
  S.active = null; save(); Music.stop(); musicOn = false; closeSheet(); go('lockin');
})));
let pending = null;
function finishLock() {
  const a = A(); pending = { sp: a.sp, tape: a.tape, min: a.dur / 60000, at: Date.now() };
  S.logs.push({ tape: a.tape, min: pending.min, at: pending.at }); S.active = null; save();
  Music.stop(); musicOn = false; setTimeout(() => Music.chime(), 300);
  $('#doneImg').src = finalSrc(a.sp); $('#nName').value = FL[a.sp].name; $('#nDesc').value = '';
  $('#doneBox').classList.remove('note'); $('#done').classList.add('on');
}
$('#addNote').addEventListener('click', () => { $('#doneBox').classList.add('note'); setTimeout(() => $('#nDesc').focus(), 50); });
function keepFlower(withNote) {
  if (!pending) return; const e = { id: uid(), ...pending, name: (withNote && $('#nName').value.trim()) || FL[pending.sp].name, note: withNote ? $('#nDesc').value.trim() : '' };
  S.entries.push(e); save(); pending = null; $('#done').classList.remove('on'); go('library', { entry: e.id }); toast('Collected — it lives in your Library now');
}
$('#saveNote').addEventListener('click', () => keepFlower(true));
$('#skipNote').addEventListener('click', () => keepFlower(false));

/* ================= 8. reflect ================= */
let per = 'day', segSel = null;
const periodRange = (p, back = 0) => { const now = new Date(); if (p === 'day') { const s = addDays(day0(now), -back); return [s, addDays(s, 1)]; } const s = addDays(monday(now), -7 * back); return [s, addDays(s, 7)]; };
const inRange = (x, [a, b]) => x.at >= +a && x.at < +b;
function renderReflect() {
  const now = new Date(), rng = periodRange(per);
  $('#rDate').textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + (per === 'week' ? ` · week of ${rng[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : '');
  $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.per === per));
  const logs = S.logs.filter(x => inRange(x, rng)), by = {};
  logs.forEach(x => { by[x.tape] = (by[x.tape] || 0) + x.min; });
  const total = logs.reduce((s, x) => s + x.min, 0), segs = TAPE_IDS.filter(k => by[k]).map(k => ({ k, m: by[k] }));
  if (segSel && !by[segSel]) segSel = null;
  let start = 0, circles = '';
  const gap = segs.length > 1 ? 1.2 : 0;
  segs.forEach(s => {
    const len = s.m / total * 100, sel = segSel === s.k, dim = segSel && !sel;
    circles += `<circle data-k="${s.k}" cx="100" cy="100" r="78" pathLength="100" stroke="${TAPES[s.k].tc}" stroke-width="${sel ? 36 : 28}" opacity="${dim ? .32 : 1}" stroke-dasharray="${Math.max(.1, len - gap).toFixed(2)} ${(100 - len + gap).toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}" transform="rotate(-90 100 100)"/>`;
    start += len;
  });
  if (!segs.length) circles = `<circle cx="100" cy="100" r="78" stroke="color-mix(in srgb,var(--ink) 10%,transparent)" stroke-width="28"/>`;
  const outline = `<circle cx="100" cy="100" r="96" stroke="var(--ink)" stroke-width="2" fill="none" style="pointer-events:none"/><circle cx="100" cy="100" r="60" stroke="var(--ink)" stroke-width="2" fill="none" style="pointer-events:none"/>`;
  const cv = segSel ? { b: fmtMin(by[segSel]), s: TAPES[segSel].name } : { b: fmtMin(total), s: per === 'day' ? 'today' : 'this week' };
  $('#ring').innerHTML = `<svg viewBox="0 0 200 200">${circles}${outline}</svg><div class="ctr"><b>${cv.b}</b><small>${cv.s}</small></div>`;
  $$('#ring circle[data-k]').forEach(c => c.addEventListener('click', () => { segSel = segSel === c.dataset.k ? null : c.dataset.k; renderReflect(); }));
  $('#legend').innerHTML = segs.length ? segs.map(s => `<div><i style="background:${TAPES[s.k].tc}"></i><b>${TAPES[s.k].name}</b><span>${fmtMin(s.m)} · ${Math.round(s.m / total * 100)}%</span></div>`).join('') : `<p class="empty-note" style="grid-column:1/-1">No lock ins yet ${per === 'day' ? 'today' : 'this week'} — the ring fills in as you focus.</p>`;
  // self reflection
  const rk = (per === 'day' ? 'd:' : 'w:') + dkey(rng[0]), txt = S.refl[rk] || '';
  $('#selfBody').innerHTML = txt ? `<p>${esc(txt)}</p>` : '<p class="muted" style="font-size:15px;font-family:var(--sans);font-style:normal">How did it feel? Add a few words.</p>';
  $('#addR').textContent = txt ? 'edit' : 'click to add';
  $('#addR').onclick = () => {
    $('#selfBody').innerHTML = `<textarea id="rTxt" maxlength="600" placeholder="Write it down…">${esc(txt)}</textarea>`;
    const ta = $('#rTxt'); ta.focus(); ta.addEventListener('input', () => { S.refl[rk] = ta.value; save(); }); ta.addEventListener('blur', () => renderReflect());
  };
  // summary
  const prev = S.logs.filter(x => inRange(x, periodRange(per, 1))).reduce((s, x) => s + x.min, 0);
  const flowers = S.entries.filter(x => inRange(x, rng)).length, top = segs.sort((a, b) => b.m - a.m)[0];
  const than = per === 'day' ? 'yesterday' : 'last week', when = per === 'day' ? 'today' : 'this week';
  let sum;
  if (!total) sum = `Nothing logged ${when} yet. Even a 15-minute lock in grows a flower :)`;
  else if (!prev) sum = `A fresh start: ${fmtMin(total)} locked in ${when}. Keep it up! :)`;
  else if (total >= prev) sum = `You've locked in ${fmtMin(total - prev)} longer than ${than}. Keep it up! :)`;
  else sum = `A little quieter than ${than} (${fmtMin(prev - total)} less). Rest is part of growing :)`;
  if (top) sum += ` Most of it went to ${TAPES[top.k].name}.`;
  if (flowers) sum += ` ${flowers} flower${flowers > 1 ? 's' : ''} collected.`;
  $('#summary').textContent = sum;
}
$$('.seg button').forEach(b => b.addEventListener('click', () => { per = b.dataset.per; segSel = null; renderReflect(); }));
$('#toR').addEventListener('click', () => $('#selfBox').scrollIntoView({ behavior: 'smooth', block: 'start' }));

/* ================= 9. reminders: a timeline like a calendar ================= */
let selDay = day0(new Date()), expanded = {};
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const REP = { none: 'Once', daily: 'Daily', weekdays: 'Weekdays', weekly: 'Weekly' };
function occurs(r, d) {
  const k = dkey(d); if (k < r.date) return false;
  if (r.rep === 'daily') return true;
  if (r.rep === 'weekdays') return d.getDay() > 0 && d.getDay() < 6;
  if (r.rep === 'weekly') return new Date(r.date + 'T00:00').getDay() === d.getDay();
  return k === r.date;
}
const itemsOn = d => S.rem.filter(r => occurs(r, d)).map(r => { const [h, m] = r.time.split(':').map(Number); return { r, min: h * 60 + m }; }).sort((a, b) => a.min - b.min);
function renderReminders() {
  const today = day0(new Date());
  let days = ''; for (let i = -7; i <= 21; i++) { const d = addDays(today, i), on = +d === +selDay, has = itemsOn(d).length; days += `<button class="day ${on ? 'on' : ''} ${i === 0 ? 'today' : ''}" data-d="${+d}"><small>${DOW[d.getDay()]}</small><b>${d.getDate()}</b>${has ? '<span class="dot"></span>' : ''}</button>`; }
  $('#days').innerHTML = days;
  $$('#days .day').forEach(b => b.addEventListener('click', () => { selDay = new Date(+b.dataset.d); expanded = {}; renderReminders(); }));
  const sel = $('#days .day.on'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
  $('#dayTitle').textContent = selDay.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const now = new Date(), isToday = +selDay === +today, nowMin = now.getHours() * 60 + now.getMinutes();
  const ev = itemsOn(selDay).map(x => ({ ...x, kind: 'item' }));
  if (isToday) ev.push({ kind: 'now', min: nowMin });
  ev.sort((a, b) => a.min - b.min || (a.kind === 'now' ? 1 : -1));
  let h = '', curH = 0;
  const gap = (from, to) => {
    if (to <= from) return '';
    const key = `${from}-${to}`;
    if (expanded[key]) { let s = ''; for (let k = from; k < to; k++) s += `<div class="row"><span class="tm sm">${hm12(k, 0)}</span><span class="ln"></span><div class="hourrow">—<button data-add="${k}" aria-label="Add at ${hm12(k, 0)}">+</button></div></div>`; return s; }
    return `<div class="row"><span class="tm sm">${hm12(from, 0)}<br>to<br>${hm12(to - 1, 59)}</span><span class="ln"><i></i></span><div class="gap"><span>💤 ${to - from} empty hour${to - from > 1 ? 's' : ''} hidden</span><button data-exp="${key}">Expand</button></div></div>`;
  };
  ev.forEach(e => {
    const H = Math.floor(e.min / 60); h += gap(curH, H); curH = Math.max(curH, H + 1);
    if (e.kind === 'now') { h += `<div class="now"><span>NOW · ${hm12(now.getHours(), now.getMinutes())}</span><i></i></div>`; return; }
    const r = e.r, k = dkey(selDay), done = !!(r.done && r.done[k]), when = new Date(selDay); when.setHours(0, e.min, 0, 0);
    const future = +when > Date.now(), up = future && !done, mins = Math.round((+when - Date.now()) / 60000);
    const tc = r.kind === 'plan' ? TAPES[r.tape]?.tc : null, [hh, mm] = r.time.split(':').map(Number);
    h += `<div class="row"><span class="tm">${hm12(hh, mm).replace(' ', '<br>')}</span><span class="ln"><i class="${done ? 'dn' : up ? 'up' : ''}">${done ? '<svg viewBox="0 0 10 10"><path d="M2 5l2 2 4-4"/></svg>' : ''}</i></span>
      <div class="item ${done ? 'done' : ''} ${up ? 'up' : ''}" style="${tc ? `--tc:${tc}` : ''}" data-id="${r.id}" role="button" tabindex="0">
        <span class="ic">${art(r.kind === 'plan' ? r.tape : 'bell', '')}</span>
        <span><b>${esc(r.title)}</b><small><span>⏱ ${hm12(hh, mm)}</span><span>⟳ ${REP[r.rep]}</span>${r.kind === 'plan' ? `<span>🌱 ${fmtMin(r.min)}</span>` : ''}${up && isToday ? `<span class="cd">⌛ ${mins >= 60 ? Math.floor(mins / 60) + 'h ' : ''}${mins % 60}m</span>` : ''}</small></span>
        <button class="ck" data-ck="${r.id}" aria-label="${done ? 'Mark not done' : 'Mark done'}"><svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg></button>
        ${r.kind === 'plan' && !done ? `<button class="go" data-start="${r.id}">Start lock in →</button>` : ''}
      </div></div>`;
  });
  h += gap(curH, 24);
  if (!itemsOn(selDay).length) h += `<p class="tl-empty">Nothing planned. Tap + to add a reminder or a lock-in plan.</p>`;
  $('#tl').innerHTML = h;
  $$('#tl [data-exp]').forEach(b => b.addEventListener('click', () => { expanded[b.dataset.exp] = 1; renderReminders(); }));
  $$('#tl [data-add]').forEach(b => b.addEventListener('click', () => editRem(null, +b.dataset.add)));
  $$('#tl [data-ck]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const r = S.rem.find(x => x.id === b.dataset.ck), k = dkey(selDay); r.done = r.done || {}; r.done[k] = !r.done[k]; save(); renderReminders(); }));
  $$('#tl [data-start]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const r = S.rem.find(x => x.id === b.dataset.start); r.done = r.done || {}; r.done[dkey(selDay)] = true; save(); openAlbum(r.tape, { min: r.min }); }));
  $$('#tl .item').forEach(c => c.addEventListener('click', () => editRem(S.rem.find(x => x.id === c.dataset.id))));
}
$('#fab').addEventListener('click', () => editRem(null));
function editRem(r, hour) {
  const isNew = !r, now = new Date();
  const d = r ? { ...r } : { id: uid(), kind: 'rem', title: '', tape: 'study', min: 25, date: dkey(selDay), time: `${pad(hour ?? Math.min(23, now.getHours() + 1))}:00`, rep: 'none' };
  const draw = () => sheet(`<h2>${isNew ? 'New' : 'Edit'} ${d.kind === 'plan' ? 'lock-in plan' : 'reminder'}</h2>
    <div class="seg" style="float:none;margin:0"><button data-k="rem" class="${d.kind === 'rem' ? 'on' : ''}">Reminder</button><button data-k="plan" class="${d.kind === 'plan' ? 'on' : ''}">Lock-in plan</button></div>
    ${d.kind === 'rem' ? `<label for="rT">Title</label><input type="text" id="rT" maxlength="50" placeholder="Drink water, call mom…" value="${esc(d.title)}">`
      : `<label>Tape</label><div class="chips">${TAPE_IDS.map(k => `<button class="chip ${d.tape === k ? 'on' : ''}" data-tape="${k}">${TAPES[k].name}</button>`).join('')}</div>
         <label>Length</label><div class="chips">${MINS.map(([m, l]) => `<button class="chip ${d.min === m ? 'on' : ''}" data-min="${m}">${l}</button>`).join('')}</div>`}
    <div class="two"><div><label for="rD">Date</label><input type="date" id="rD" value="${d.date}"></div><div><label for="rH">Time</label><input type="time" id="rH" value="${d.time}"></div></div>
    <label for="rR">Repeat</label><select id="rR">${Object.entries(REP).map(([k, v]) => `<option value="${k}" ${d.rep === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <div class="acts"><button class="pill line" data-close>Cancel</button><button class="pill dark" id="rSave">Save</button></div>
    ${isNew ? '' : '<button class="del" id="rDel">Delete</button>'}`, b => {
    const keep = () => { const t = $('#rT', b); if (t) d.title = t.value; d.date = $('#rD', b).value || d.date; d.time = $('#rH', b).value || d.time; d.rep = $('#rR', b).value; };
    $$('.seg button', b).forEach(x => x.addEventListener('click', () => { keep(); d.kind = x.dataset.k; draw(); }));
    $$('[data-tape]', b).forEach(x => x.addEventListener('click', () => { keep(); d.tape = x.dataset.tape; draw(); }));
    $$('[data-min]', b).forEach(x => x.addEventListener('click', () => { keep(); d.min = +x.dataset.min; draw(); }));
    $('#rSave', b).addEventListener('click', () => {
      keep(); if (d.kind === 'plan') d.title = `${TAPES[d.tape].name} lock in`; else if (!d.title.trim()) { $('#rT', b).focus(); return; }
      const i = S.rem.findIndex(x => x.id === d.id); if (i >= 0) S.rem[i] = d; else S.rem.push(d);
      save(); closeSheet(); selDay = day0(new Date(d.date + 'T00:00')); renderReminders();
    });
    const del = $('#rDel', b); if (del) del.addEventListener('click', () => { S.rem = S.rem.filter(x => x.id !== d.id); save(); closeSheet(); renderReminders(); });
  });
  draw();
}
// while the app is open, a reminder pops up when its time comes
setInterval(() => {
  const now = new Date(), k = dkey(now), m = now.getHours() * 60 + now.getMinutes();
  itemsOn(day0(now)).forEach(({ r, min }) => {
    const ak = r.id + k; if (min <= m && m - min < 2 && !S.alerted[ak] && !(r.done && r.done[k])) { S.alerted[ak] = 1; save(); toast(`⏰ ${r.title}`, 5000); Music.chime(); }
  });
  if (cur === 'reminders') renderReminders();
}, 20000);

/* ================= start ================= */
buildDandelions();
const startAt = location.hash.slice(1);
if (!S.signed) go('signin');
else if (S.active) go('focus');
else go(TABS.includes(startAt) ? startAt : 'today');
