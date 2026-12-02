/* =========================================================
   WateringAnimation — no can: a soft mist gathers above the
   flower and water falls straight onto it; drops splash, the
   flower nods, and beads of water stay on the petals
   ========================================================= */
const WateringAnimation = {
  timers: [],
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },
  play(done) {
    const layer = $('#waterLayer'), host = $('#focusFlower');
    this.timers.forEach(clearTimeout); this.timers = [];
    layer.innerHTML = '<i class="mist"></i>';
    host.querySelectorAll('.bead').forEach(b => b.remove());
    $('.mist', layer).animate([{ opacity: 0, transform: 'translateY(-10px) scale(.9)' }, { opacity: 1, transform: 'none', offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'translateY(6px) scale(1.05)' }], { duration: 3800, easing: 'ease-in-out', fill: 'forwards' });
    const view = Focus.view, grown = view ? clamp(view.cur.o) : .5;
    const reach = .1 + .2 * grown;                // flower radius (fraction of the box) to aim at
    let lastNod = 0, n = 0;
    const pour = () => {
      const B = layer.getBoundingClientRect();
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * reach;
      const x1 = B.width * (.5 + Math.cos(a) * r), y1 = B.height * (.47 + Math.sin(a) * r * .85);
      const x0 = x1 + (Math.random() - .5) * 10, y0 = -B.height * (.08 + Math.random() * .1);
      const d = document.createElement('i'); d.className = 'wdrop'; layer.appendChild(d);
      const dur = 520 + Math.random() * 260;
      d.animate([
        { transform: `translate(${x0}px,${y0}px) scale(.7)`, opacity: 0 },
        { opacity: .95, offset: .15 },
        { transform: `translate(${x1}px,${y1}px) scale(1)`, opacity: .95 }
      ], { duration: dur, easing: 'cubic-bezier(.5,0,1,1)' }).onfinish = () => { d.remove(); this.land(layer, host, x1, y1, B, n++); };
      const now = performance.now();
      if (now - lastNod > 260) { lastNod = now; this.later(() => this.nod(), dur); }
    };
    for (let t = 600; t < 3100; t += 45 + Math.random() * 35) this.later(pour, t);
    this.later(() => { layer.innerHTML = ''; done && done(); }, 4100);
  },
  land(layer, host, x, y, B, i) {
    const ring = document.createElement('i'); ring.className = 'splash';
    ring.style.left = x + 'px'; ring.style.top = y + 'px'; layer.appendChild(ring);
    ring.animate([{ transform: 'scale(.2)', opacity: .9 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 480, easing: 'ease-out' }).onfinish = () => ring.remove();
    for (let k = 0; k < 2; k++) {
      const sp = document.createElement('i'); sp.className = 'spray';
      sp.style.left = x + 'px'; sp.style.top = y + 'px'; layer.appendChild(sp);
      const dx = (Math.random() - .5) * 22, dy = -6 - Math.random() * 8;
      sp.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px)`, opacity: .8, offset: .5 }, { transform: `translate(${dx * 1.4}px,${dy + 10}px)`, opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => sp.remove();
    }
    if (i % 3 === 0 && i < 60) Sound.dropOnce && Sound.dropOnce();
    if (Math.random() < .45 && host.querySelectorAll('.bead').length < 26) {
      const b = document.createElement('i'), sz = 4 + Math.random() * 7;
      b.className = 'bead'; b.style.width = b.style.height = sz + 'px';
      b.style.left = (x / B.width * 100) + '%'; b.style.top = (y / B.height * 100) + '%';
      host.appendChild(b);
      b.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
  },
  nod() {
    const el = $('#focusFlower .photo-flower'); if (!el) return;
    el.animate([
      { transform: 'none' },
      { transform: 'rotateX(9deg) translateY(1.5%) scale(.992)', offset: .28 },
      { transform: 'rotateX(-3deg) translateY(-.4%)', offset: .62 },
      { transform: 'none' }
    ], { duration: 900, easing: 'ease-out' });
  },
  dryBeads() {
    $$('#focusFlower .bead').forEach((b, i) => setTimeout(() => { b.classList.add('dry'); setTimeout(() => b.remove(), 1800); }, i * 60));
  }
};
