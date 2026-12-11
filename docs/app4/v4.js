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
  const setAcc = c => document.documentElement.style.setProperty('--v4acc', c);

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
