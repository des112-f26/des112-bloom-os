/* =========================================================
   Coolant break (replaces watering): a clear tube lowers over the
   flower, cold fluid runs down it in pulses, a ring of vapour rises,
   then the tube draws back up. Same interface the Focus screen expects.
   ========================================================= */
const WateringAnimation = {
  timers: [], raf: 0,
  play(done) {
    const layer = $('#waterLayer'); cancelAnimationFrame(this.raf);
    layer.innerHTML = '<canvas class="coolant"></canvas>';
    const c = $('canvas', layer), g = c.getContext('2d'), B = layer.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = B.width * dpr; c.height = B.height * dpr; c.style.width = B.width + 'px'; c.style.height = B.height + 'px'; g.scale(dpr, dpr);
    const W = B.width, H = B.height, cx = W * .5, tubeW = Math.max(10, W * .035), bottom = H * .42, T0 = performance.now(), DUR = 3600;
    const drops = [], vapour = [];
    const frame = now => {
      const t = (now - T0) / DUR; g.clearRect(0, 0, W, H);
      // tube: lowers in, holds, rises out
      const inK = Math.min(1, t / .18), outK = t > .82 ? (t - .82) / .18 : 0, reach = bottom * (inK - outK);
      if (reach > 2) {
        const grd = g.createLinearGradient(cx - tubeW, 0, cx + tubeW, 0);
        grd.addColorStop(0, 'rgba(255,255,255,.08)'); grd.addColorStop(.25, 'rgba(255,255,255,.55)'); grd.addColorStop(.5, 'rgba(255,255,255,.12)'); grd.addColorStop(.85, 'rgba(255,255,255,.4)'); grd.addColorStop(1, 'rgba(255,255,255,.06)');
        g.fillStyle = grd; g.strokeStyle = 'rgba(220,226,232,.75)'; g.lineWidth = 1;
        g.beginPath(); g.roundRect(cx - tubeW / 2, -4, tubeW, reach + 4, [0, 0, tubeW / 2, tubeW / 2]); g.fill(); g.stroke();
        // steel collar at the mouth
        g.fillStyle = '#9aa1a8'; g.fillRect(cx - tubeW * .7, reach - 6, tubeW * 1.4, 6);
        // fluid inside: pale, cold, travelling in pulses
        if (t > .12 && t < .86) for (let k = 0; k < 6; k++) { const y = ((now / 9 + k * 40) % (reach + 40)) - 20; g.fillStyle = 'rgba(200,232,255,.55)'; g.beginPath(); g.roundRect(cx - tubeW * .22, y, tubeW * .44, 16, 6); g.fill(); }
        if (t > .2 && t < .78 && Math.random() < .5) drops.push({ x: cx + (Math.random() - .5) * tubeW * .4, y: reach, vy: 1 + Math.random() * 1.5, r: 1.2 + Math.random() * 1.6, a: 1 });
        if (t > .3 && t < .8 && Math.random() < .25) vapour.push({ x: cx + (Math.random() - .5) * W * .25, y: bottom + H * .05, r: 8 + Math.random() * 14, a: .35, vy: -.4 - Math.random() * .5 });
      }
      drops.forEach(d => { d.y += d.vy; d.vy += .18; d.a -= .02; g.fillStyle = `rgba(210,236,255,${Math.max(0, d.a)})`; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); });
      vapour.forEach(v => { v.y += v.vy; v.r += .25; v.a -= .004; g.fillStyle = `rgba(235,242,248,${Math.max(0, v.a) * .5})`; g.beginPath(); g.arc(v.x, v.y, v.r, 0, 7); g.fill(); });
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].a <= 0) drops.splice(i, 1);
      for (let i = vapour.length - 1; i >= 0; i--) if (vapour[i].a <= 0) vapour.splice(i, 1);
      if (Focus.view && Focus.view.view) Focus.view.view.energy = Math.max(.25, 1 - Math.sin(Math.min(1, t) * Math.PI) * .6);
      if (t < 1) this.raf = requestAnimationFrame(frame); else { layer.innerHTML = ''; done && done(); }
    };
    this.raf = requestAnimationFrame(frame);
  },
  dryBeads() {}
};
