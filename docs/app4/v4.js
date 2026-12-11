'use strict';
/* ===== Bloomin 4.0 layer (runs after 3.0) ===== */
(() => {
  const ICON = {
    today: '<path d="M12 2.5c1 2.6 1.3 4.7 1 6.6 1.6-1.2 3.6-2 6.4-2.2-1.7 2.2-3.5 3.6-5.3 4.3 1.9.6 3.6 1.8 5.1 3.9-2.7.1-4.7-.5-6.3-1.6.4 1.9.1 4.1-.9 6.9-1-2.8-1.3-5-.9-6.9-1.6 1.1-3.6 1.7-6.3 1.6 1.5-2.1 3.2-3.3 5.1-3.9-1.8-.7-3.6-2.1-5.3-4.3 2.8.2 4.8 1 6.4 2.2-.3-1.9 0-4 1-6.6z"/>',
    garden: '<rect x="3" y="9" width="2.2" height="12" rx="1"/><rect x="6.6" y="5" width="2.2" height="16" rx="1"/><rect x="10.2" y="3" width="2.2" height="18" rx="1"/><rect x="13.8" y="6.5" width="2.2" height="14.5" rx="1"/><rect x="17.4" y="4" width="2.2" height="17" rx="1"/><rect x="20.6" y="10" width="1.6" height="11" rx=".8"/>',
    focus: '<path d="M11.1 21v-8.2h1.8V21z"/><path d="M12 13.4C12 9 9 6.6 3.6 7.2c.1 4.8 3.4 7 8.4 6.2z"/><path d="M12 11.6c.2-4 2.8-6.2 8.4-6.2-.3 4.6-3.4 6.7-8.4 6.2z"/><rect x="5" y="20.2" width="14" height="1.8" rx=".9"/>',
    reminders: '<path d="M12 2.6c.8 0 1.4.6 1.4 1.4v.6c2.9.7 4.8 3.2 4.8 6.3v3.7l1.9 2.6c.4.6 0 1.4-.7 1.4H4.6c-.7 0-1.1-.8-.7-1.4l1.9-2.6v-3.7c0-3.1 1.9-5.6 4.8-6.3V4c0-.8.6-1.4 1.4-1.4z"/><path d="M9.4 19.6h5.2a2.6 2.6 0 0 1-5.2 0z"/>',
    reflect: '<path d="M14.6 2.8A9.4 9.4 0 1 0 21.2 16 7.6 7.6 0 0 1 14.6 2.8z"/>'
  };
  const LABEL = { today: 'Today', garden: 'Library', focus: 'Focus', reminders: 'Reminder', reflect: 'Reflect' };
  const accOf = ref => (REAL[kindOf(ref)] || REAL.alstro).acc;
  const setAcc = window.setAcc = c => document.documentElement.style.setProperty('--v4acc', c);

  /* tab bar */
  const tabs = $('#tabs'); tabs.classList.add('v4tabs');
  const lamp = document.createElement('span'); lamp.className = 'v4lamp'; lamp.innerHTML = '<b></b><i></i><u></u>'; tabs.prepend(lamp);
  $$('#tabs button').forEach(b => { const k = b.dataset.go; b.innerHTML = `<svg class="v4i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${LABEL[k]}`; });
  const moveLamp = () => { const on = $('#tabs button.on'); if (!on) return; lamp.style.left = (on.offsetLeft + on.offsetWidth / 2 - tabs.clientWidth * .1) + 'px'; lamp.style.width = tabs.clientWidth * .2 + 'px'; };
  $('#tabFocus').addEventListener('click', e => { const b = e.currentTarget; b.classList.remove('grow'); void b.offsetWidth; b.classList.add('grow'); setTimeout(() => b.classList.remove('grow'), 950); }, true);

  /* Today: retro poster */
  const T = $('#today'); T.classList.add('v4on');
  const t = document.createElement('div'); t.className = 'v4t';
  t.innerHTML = '<h2 class="v4-word" aria-hidden="true">BLOOMIN</h2><p class="v4-date" id="v4Date"></p><div class="v4-stage" id="v4Stage"></div><p class="v4-phase" id="v4Phase"></p><p class="v4-time num" id="v4Time"></p><p class="v4-name" id="v4Name"></p>';
  T.appendChild(t);
  $('#v4Stage').appendChild($('#today .flower-stage'));
  const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const fmt = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  function paintToday() {
    const d = new Date(), sp = currentSpecies(), f = REAL[kindOf(sp)];
    $('#v4Date').innerHTML = `${MON[d.getMonth()]} <b>${String(d.getDate()).padStart(2, '0')}</b>`;
    $('#v4Time').textContent = fmt(d);
    let p = .5, awake = true; try { ({ p, awake } = dayProgress(d)); } catch {}
    $('#v4Phase').innerHTML = `${typeof pxCycle === 'function' ? pxCycle(p, awake) : ''}<i style="--p:${Math.round(clamp(p) * 100)}%"></i>`;
    $('#v4Name').innerHTML = `${f.name}<small>${f.latin}</small>`;
    setAcc(f.acc);
  }
  setInterval(() => { if (screen === 'today') paintToday(); }, 15000);
  // swipe anywhere: the flower bends like wind, then springs back
  let lx = null, vx = 0, relax = 0;
  T.addEventListener('pointerdown', e => { lx = e.clientX; });
  T.addEventListener('pointermove', e => { if (lx === null || !Today.view || !Today.view.sway) return; vx = vx * .6 + (e.clientX - lx) * .4; lx = e.clientX; Today.view.sway(vx * 9); clearTimeout(relax); relax = setTimeout(() => Today.view.sway(0), 160); });
  addEventListener('pointerup', () => { lx = null; });
  // settings: jelly, then open
  const gear = $('#today .px-sq');
  gear.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); gear.classList.remove('jelly'); void gear.offsetWidth; gear.classList.add('jelly'); setTimeout(() => go('prefs'), 420); }, true);

  /* hook into the 3.0 router */
  const _render = render;
  render = function (name) { _render(name); requestAnimationFrame(moveLamp); if (screen === 'today') paintToday(); else setAcc(accOf(currentSpecies())); };
  addEventListener('resize', moveLamp);
  paintToday(); requestAnimationFrame(moveLamp);
})();
/* Focus: tap the flower to see progress; "Need a rest?" */
(() => {
  const wb = $('#waterBtn'); if (wb) wb.innerHTML = '<span class="v4s v4rest">Need a rest?</span><small>Breaks don’t count towards your total time :)</small>';
  const ring = document.createElement('div'); ring.className = 'v4prog'; ring.hidden = true;
  ring.innerHTML = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" pathLength="100"/><circle class="on" cx="60" cy="60" r="52" pathLength="100"/></svg><b class="v4p"></b><span></span>';
  $('#focusWrap').appendChild(ring);
  let hideT = 0, sx = 0, sy = 0, st = 0;
  const host = $('#focusWrap');
  host.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = Date.now(); });
  host.addEventListener('pointerup', e => {
    if (!session || Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10 || Date.now() - st > 400) return;
    if (!e.target.closest('.e-flower')) return;
    const p = clamp(elapsed() / session.durationMs), left = Math.max(0, session.durationMs - elapsed()), m = Math.floor(left / 60000), sec = Math.floor(left / 1000) % 60;
    $('.on', ring).style.strokeDasharray = `${(p * 100).toFixed(1)} 100`;
    $('b', ring).textContent = `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    $('span', ring).textContent = `${Math.round(p * 100)}% bloomed`;
    ring.hidden = false; ring.classList.remove('in'); void ring.offsetWidth; ring.classList.add('in');
    clearTimeout(hideT); hideT = setTimeout(() => ring.hidden = true, 2600);
  });
})();
/* Library: black strip of flowers on the left, the picked flower half out of the right edge */
(() => {
  let pick = null;
  const MO = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  $('#garden').classList.add('v4lib');
  Garden.flowers = function () {
    const L = $('#gardenList'), all = [...garden].sort((a, b) => b.completedAt - a.completedAt);
    if (!all.length) { L.innerHTML = '<div class="v4empty"><p class="v4s">Nothing collected yet.</p><span>Finish a lock in and the flower you grew lands here.</span><button class="v4btn" data-go="focus">Lock in</button></div>'; return; }
    if (!pick || !all.some(e => e.id === pick)) pick = all[0].id;
    const e = all.find(x => x.id === pick), f = REAL[kindOf(e.species)], d = new Date(e.completedAt), n = e.v4note || {};
    setAcc(f.acc);
    L.innerHTML = `<div class="v4lw">
      <div class="v4strip" role="listbox" aria-label="Your flowers">${all.map(x => `<button role="option" aria-selected="${x.id === pick}" class="${x.id === pick ? 'on' : ''}" data-id="${x.id}"><img src="${bloomUrl(x.species)}" alt=""><span>${specimenNo(x).replace('No. ', '')}</span></button>`).join('')}<i class="v4more" aria-hidden="true">⌄</i></div>
      <div class="v4big" style="--acc:${f.acc}"><img src="${bloomUrl(e.species)}" alt="${esc(f.name)}"></div>
      <div class="v4info">
        <h2 class="v4s">${esc(n.name || f.name)}</h2><p class="v4lat">${esc(f.name)} · ${esc(f.latin)}</p>
        <p class="v4lab">Description</p><p class="v4desc">${esc(n.desc || 'No note yet. Tap “Write a note” to describe this lock in.')}</p>
        <div class="v4tag"><small>Time Collected:</small><b class="v4p">${MO[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}</b></div>
        <p class="v4meta">${dur(e.focusMs || e.durationMin * 60000)} · ${esc((tapeById(e.tapeId) || {}).name || 'Lock in')} · ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>
        <div class="v4row"><button class="v4btn ghost" id="v4Note">Write a note</button><button class="v4btn ghost" id="v4Home">${settings.homeFlower === e.id ? 'On home screen' : 'Put on home'}</button></div>
      </div></div>`;
    $$('.v4strip button', L).forEach(b => b.onclick = () => { pick = b.dataset.id; Garden.flowers(); });
    $('#v4Home', L).onclick = () => { settings.homeFlower = e.id; saveSettings(); Today.view = null; toast('Home flower set', `${f.name} keeps time on Today`); Garden.flowers(); };
    $('#v4Note', L).onclick = () => noteSheet(e, () => Garden.flowers());
  };
  // a small sheet to name the flower and describe the lock in
  window.noteSheet = function (e, done) {
    let m = $('#v4NoteSheet');
    if (!m) { m = document.createElement('div'); m.id = 'v4NoteSheet'; m.className = 'v4sheet'; document.body.appendChild(m); }
    const n = e.v4note || {};
    m.innerHTML = `<div class="v4sh"><h3 class="v4s">Add a note</h3><label>Name<input id="v4nN" maxlength="40" placeholder="${esc(flowerName(e.species))}" value="${esc(n.name || '')}"></label><label>Description<textarea id="v4nD" rows="4" maxlength="400" placeholder="What did you lock in for? How did it go?">${esc(n.desc || '')}</textarea></label><div class="v4row"><button class="v4btn ghost" id="v4nC">Cancel</button><button class="v4btn" id="v4nS">Save to Library</button></div></div>`;
    m.classList.add('on');
    $('#v4nC', m).onclick = () => m.classList.remove('on');
    $('#v4nS', m).onclick = () => { const g = garden.find(x => x.id === e.id) || e; g.v4note = { name: $('#v4nN', m).value.trim(), desc: $('#v4nD', m).value.trim() }; save(); m.classList.remove('on'); pick = g.id; toast('Saved to Library', ''); done && done(); };
    setTimeout(() => $('#v4nN', m).focus(), 300);
  };
  // full bloom: "You made time to Bloom!" then Add a note
  const _enter = Bloom.enter;
  Bloom.enter = function () {
    _enter();
    $('#bloom .bloom-text h1').textContent = 'You made time to Bloom!';
    let b = $('#v4AddNote');
    if (!b) { b = document.createElement('button'); b.id = 'v4AddNote'; b.className = 'v4btn'; b.textContent = 'Add a note'; $('#bloom .bloom-text').appendChild(b); }
    b.onclick = () => { const e = lastCompleted; noteSheet(e, () => go('garden')); };
  };
})();
/* Reminders: a day timeline like a calendar, with lock-in plans you can start */
(() => {
  let day = dayKey(new Date()), open = new Set();
  const DW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const startOf = k => fromKey(k).getTime();
  const hm = h => { const d = new Date(2000, 0, 1, h); return d.toLocaleTimeString([], { hour: 'numeric' }); };
  // form: Reminder or Lock-in plan
  const form = $('#remForm');
  form.querySelector('.form-row').insertAdjacentHTML('beforebegin', `<div class="seg v4kind" id="v4Kind"><button type="button" data-k="rem" class="on">Reminder</button><button type="button" data-k="plan">Lock-in plan</button></div>`);
  $('.form-2', form).insertAdjacentHTML('afterend', `<div class="form-2 v4plan" id="v4Plan" hidden><div class="form-row"><label for="v4Tape">Tape</label><select class="field" id="v4Tape"></select></div><div class="form-row"><label for="v4Min">Lock in for</label><select class="field" id="v4Min">${[15,25,45,60,90,120].map(m => `<option value="${m}">${m} min</option>`).join('')}</select></div></div>`);
  let kind = 'rem';
  const setKind = k => { kind = k; $$('#v4Kind button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); $('#v4Plan').hidden = k !== 'plan'; $('#remTitle').placeholder = k === 'plan' ? 'Study for the quiz' : 'Water the real plants'; };
  $('#v4Kind').onclick = e => { const b = e.target.closest('button'); if (b) setKind(b.dataset.k); };
  const _edit = Reminders.edit;
  Reminders.edit = function (r) {
    _edit(r);
    $('#v4Tape').innerHTML = tapes.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
    if (r && r.plan) { $('#v4Tape').value = r.plan.tapeId; $('#v4Min').value = r.plan.min; } else $('#v4Min').value = 25;
    if (!r && day !== dayKey(new Date())) $('#remDate').value = day;
    setKind(r && r.plan ? 'plan' : 'rem');
  };
  let before = 0;
  document.addEventListener('submit', e => { if (e.target === form) before = reminders.length; }, true);
  form.addEventListener('submit', () => {
    const r = reminders.length > before ? reminders[reminders.length - 1] : editing; if (!r) return;
    if (kind === 'plan') r.plan = { tapeId: $('#v4Tape').value, min: +$('#v4Min').value }; else delete r.plan;
    day = dayKey(new Date(r.due)); LS.set('reminders', reminders); Reminders.render();
  });
  Reminders.render = function () {
    const L = $('#remList'), today = dayKey(new Date()), now = Date.now(), t0 = startOf(day);
    const days = Array.from({ length: 24 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i - 3); return d; });
    const has = new Set(reminders.map(r => dayKey(new Date(r.due))));
    const items = reminders.filter(r => dayKey(new Date(r.due)) === day).sort((a, b) => a.due - b.due);
    const anchors = items.map(r => ({ h: new Date(r.due).getHours(), r }));
    if (day === today) anchors.push({ h: new Date().getHours(), now: true });
    anchors.sort((a, b) => a.h - b.h || (a.now ? -1 : 1));
    let rows = '', h = 0;
    const gap = (a, b) => { const n = b - a; if (n <= 0) return ''; const key = `${a}-${b}`;
      if (open.has(key)) return Array.from({ length: n }, (_, i) => `<div class="v4h"><span class="t">${hm(a + i)}</span><i class="dot"></i></div>`).join('');
      return `<div class="v4gap"><span class="t">${hm(a)}<br>to<br>${hm(b - 1).replace(/(\d+)/, '$1:59')}</span><i class="dot"></i><span class="z">💤 ${n} empty hour${n > 1 ? 's' : ''} hidden</span><button class="x" data-open="${key}">Expand</button></div>`; };
    for (const a of anchors) {
      if (a.h > h) rows += gap(h, a.h);
      if (a.now) rows += `<div class="v4now"><span>NOW · ${clock(new Date())}</span><i></i></div>`;
      else {
        const r = a.r, d = new Date(r.due), left = r.due - now, tp = r.plan ? tapeById(r.plan.tapeId) : null;
        const cd = !r.done && left > 0 ? `<span class="cd">⌛ ${left > 3600000 ? Math.floor(left / 3600000) + 'h ' : ''}${Math.floor(left / 60000) % 60}m</span>` : '';
        rows += `<div class="v4item"><span class="t">${clock(d)}</span><i class="dot${r.done ? ' done' : ''}"></i>
          <div class="rem v4card${r.done ? ' done' : ''}${r.plan ? ' plan' : ''}" data-id="${r.id}" style="--tc:${tp ? (tp.color || 'var(--v4acc)') : 'var(--v4acc)'}">
            <span class="ic">${r.plan ? '▶' : '🔔'}</span>
            <button class="txt" data-edit><div class="tt">${esc(r.title)}</div><div class="mt">🕑 ${clock(d)}${r.plan ? ` · ${esc(tp.name)} · ${r.plan.min} min` : ''} ${cd}</div></button>
            <button class="check" data-check aria-label="${r.done ? 'Mark not done' : 'Mark done'}">${icon('check', 16)}</button>
            ${r.plan && !r.done ? `<button class="v4btn v4start" data-start="${r.id}">Start lock in →</button>` : ''}
          </div></div>`;
      }
      h = Math.max(h, a.now ? a.h : a.h + 1);
    }
    rows += gap(h, 24);
    L.innerHTML = `<div class="v4days">${days.map(d => { const k = dayKey(d); return `<button class="${k === day ? 'on' : ''}" data-day="${k}"><small>${DW[d.getDay()]}</small><b>${d.getDate()}</b>${has.has(k) ? '<i></i>' : ''}</button>`; }).join('')}</div>
      <h2 class="v4dayh">${fromKey(day).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
      <div class="v4line">${rows}</div>
      ${items.length ? '' : '<p class="v4hint">Nothing planned. Tap + to add a reminder or a lock-in plan.</p>'}`;
    const on = $('.v4days .on', L); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  };
  $('#remList').addEventListener('click', e => {
    const d = e.target.closest('[data-day]'); if (d) { day = d.dataset.day; Reminders.render(); return; }
    const o = e.target.closest('[data-open]'); if (o) { open.add(o.dataset.open); Reminders.render(); return; }
    const s = e.target.closest('[data-start]'); if (s) {
      e.stopPropagation(); const r = reminders.find(x => x.id === s.dataset.start); if (!r || session) { if (session) go('focus'); return; }
      go('focus'); setTimeout(() => { Album.open(r.plan.tapeId); setTimeout(() => { const c = $(`#durChips [data-min="${r.plan.min}"]`); if (c) c.click(); else { $('#durChips [data-min="custom"]').click(); $('#customMin').value = r.plan.min; $('#customMin').dispatchEvent(new Event('input', { bubbles: true })); } }, 350); }, 450);
    }
  }, true);
  setInterval(() => { if (screen === 'reminders') Reminders.render(); }, 60000);
})();


/* Sign in (dandelions) + email (vines), shown until you sign in. Demo only: nothing is sent anywhere. */
(() => {
  if (localStorage.getItem('bc2.v4signed')) return;
  const A = document.createElement('div'); A.id = 'v4auth';
  A.innerHTML = "  <section class=\"v4a on\" id=\"signin\" aria-label=\"Sign in\">\n    <svg class=\"dande\" viewBox=\"0 0 390 700\" preserveAspectRatio=\"xMidYMin meet\" aria-hidden=\"true\">\n      <path id=\"stemA\" class=\"dl-stem\" d=\"M176 690 C 150 560, 150 420, 220 300 S 262 200, 262 168\"/>\n      <path id=\"stemB\" class=\"dl-stem\" d=\"M198 690 C 205 600, 230 470, 300 372\"/>\n      <text class=\"word\"><textPath href=\"#stemA\" startOffset=\"24%\">BLOOMIN</textPath></text>\n      <g id=\"dlA\"></g><g id=\"dlB\"></g>\n    </svg>\n    <div class=\"btns\">\n      <button class=\"pill dark apple\" data-demo=\"Apple\"><svg viewBox=\"0 0 24 24\" fill=\"#fff\"><path d=\"M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8C7 7.3 5.6 8.2 4.8 9.6c-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.9 2.3 1.2-.1 1.6-.8 3-.8s1.8.8 3 .8c1.3 0 2.1-1.1 2.8-2.2.9-1.3 1.3-2.5 1.3-2.6 0 0-2.6-1-2.6-3.6zM14.1 5.6c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3z\"/></svg>Sign in with Apple</button>\n      <button class=\"pill line\" data-demo=\"Google\"><svg viewBox=\"0 0 24 24\"><path fill=\"#4285F4\" d=\"M22 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.6c-.2 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3.1-4.5 3.1-7.6z\"/><path fill=\"#34A853\" d=\"M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.7v2.7C4.4 19.7 7.9 22 12 22z\"/><path fill=\"#FBBC05\" d=\"M6.2 13.6c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.3H2.7C2 8.7 1.6 10.3 1.6 12s.4 3.3 1.1 4.7l3.5-3.1z\"/><path fill=\"#EA4335\" d=\"M12 5.9c1.5 0 2.9.5 4 1.5l3-3C17.2 2.8 14.8 1.8 12 1.8 7.9 1.8 4.4 4.1 2.7 7.4l3.5 2.7C7 7.7 9.3 5.9 12 5.9z\"/></svg>Google</button>\n      <button class=\"pill line\" id=\"toEmail\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m3 7 9 6 9-6\"/></svg>Email</button>\n    </div>\n    <p class=\"demo\">Demo sign-in \u00b7 your data stays on this phone</p>\n  </section>\n\n  <!-- 2. email -->\n  <section class=\"v4a\" id=\"email\" aria-label=\"Sign in with email\">\n    <button class=\"back\" data-auth=\"signin\" aria-label=\"Back\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M20 12H5m6-6-6 6 6 6\"/></svg></button>\n    <svg class=\"vines\" id=\"vines\" viewBox=\"0 0 390 480\" preserveAspectRatio=\"xMidYMin meet\" aria-hidden=\"true\"></svg>\n    <form id=\"emailForm\" novalidate>\n      <label for=\"em\">Your Email:</label>\n      <input id=\"em\" type=\"email\" inputmode=\"email\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" placeholder=\"you@example.com\">\n      <button class=\"pill go\" type=\"submit\">get started <span aria-hidden=\"true\">\u2192</span></button>\n      <p class=\"sent\" id=\"sent\" role=\"status\"></p>\n    </form>\n    <button class=\"resend\" id=\"resend\" disabled>Resend</button>\n  </section>\n";
  ($('#device') || document.body).appendChild(A);
  const authGo = id => { $$('#v4auth .v4a').forEach(s => s.classList.toggle('on', s.id === id)); if (id === 'email') renderVines(); };
  A.addEventListener('click', e => { const b = e.target.closest('[data-auth]'); if (b) authGo(b.dataset.auth); });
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
function signIn(how) { localStorage.setItem('bc2.v4signed', '1'); toast(`Signed in with ${how}`, 'Demo sign-in'); const a = $('#v4auth'); a.classList.add('bye'); setTimeout(() => a.remove(), 700); }
$$('#signin [data-demo]').forEach(b => b.addEventListener('click', () => { b.style.opacity = .6; setTimeout(() => { b.style.opacity = ''; signIn(b.dataset.demo); }, 650); }));
$('#toEmail').addEventListener('click', () => authGo('email'));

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
$('#resend').addEventListener('click', () => toast('Sent again', 'Demo only'));

  buildDandelions();
})();

/* the 3.0 app drew its first screen before this layer loaded: draw it again */
if (typeof screen === 'string' && screen && screen !== 'focus') render(screen);
