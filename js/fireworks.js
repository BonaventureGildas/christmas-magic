/* Feux d'artifice : fusées, explosions et traînées dessinées sur le canvas de fond. */
window.XM = window.XM || {};
XM.fireworks = (() => {
  'use strict';
  const COLORS = ['#FFD700', '#ff4b4b', '#35d987', '#ffffff', '#59a8ff'];
  const rand = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, next = 1.2, queued = 0;
  const rockets = [], sparks = [];

  function launch() {
    const targetY = rand(H * .08, H * .48), x = rand(W * .08, W * .92);
    XM.sfx.whistle(x / W);
    rockets.push({ x, y: H, targetY, vx: rand(-30, 30), vy: -Math.sqrt(2 * 420 * (H - targetY)),
                   color: COLORS[Math.floor(rand(0, COLORS.length))], trail: [] });
  }
  function explode(r, scale, budget) {
    XM.sfx.boom(r.x / W);
    const n = Math.round(rand(50, 80) * scale), ring = Math.random() < .3;
    for (let i = 0; i < n && sparks.length < budget; i++) {
      const a = i / n * Math.PI * 2, sp = ring ? 190 : rand(30, 240);
      sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(.8, 1.6), color: Math.random() < .12 ? '#fff' : r.color });
    }
  }
  function line(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }

  function step(g, dt, { party, small, quality }) {
    next -= dt;
    if (next <= 0) {
      if (rockets.length < (small ? 3 : 5)) launch();
      next = queued-- > 0 ? rand(.15, .4) : party ? rand(.6, 1.6) : rand(1.8, 3.8);
    }
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push([r.x, r.y]); if (r.trail.length > 9) r.trail.shift();
      r.vy += 420 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      g.strokeStyle = '#ffdf8a'; g.lineWidth = 2;
      for (let t = 1; t < r.trail.length; t++) { g.globalAlpha = t / r.trail.length; line(g, ...r.trail[t - 1], ...r.trail[t]); }
      if (r.vy >= -30) { explode(r, (small ? .65 : 1) * quality, small ? 220 : 550); rockets.splice(i, 1); }
    }
    g.lineWidth = 2.2;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt; if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.px = p.x; p.py = p.y;
      p.vx *= 1 - 1.5 * dt; p.vy = p.vy * (1 - 1.5 * dt) + 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = Math.min(1, p.life); g.strokeStyle = p.color;
      line(g, p.x - p.vx * .09, p.y - p.vy * .09, p.x, p.y);
    }
    g.restore();
  }
  return { step, resize(w, h) { W = w; H = h; }, salvo() { queued = 6; next = 0; } };
})();
