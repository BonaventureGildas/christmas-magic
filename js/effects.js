/* Moteur d'animation : une seule boucle requestAnimationFrame et deux canvas. */
window.XM = window.XM || {};
XM.effects = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  const COLORS = ['#FFD700', '#C62828', '#1fa862', '#FFFFFF', '#4aa3ff'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];

  const back = document.getElementById('sky'), front = document.getElementById('front');
  const bg = back.getContext('2d'), fg = front.getContext('2d');
  let W = 0, H = 0, quality = 1, time = 0, last = 0, raf = 0, calm = false, party = false, slow = 0;
  const hooks = [];
  const items = { snow: [], stars: [], gifts: [], balloons: [], trees: [], santas: [], bits: [] };
  const timers = { gifts: .2, balloons: .6, trees: 1.5, santas: 2 };

  /* ---------- Images pré-dessinées (sprites) ---------- */
  function sprite(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w * 2; c.height = h * 2;
    const g = c.getContext('2d'); g.scale(2, 2); draw(g);
    return c;
  }
  const circle = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const box = (g, x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  const shape = (g, color, pts) => { g.fillStyle = color; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
  function glow(color) {
    return sprite(32, 32, g => {
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, '#fff'); r.addColorStop(.25, color); r.addColorStop(1, 'rgba(255,255,255,0)');
      circle(g, 16, 16, 16, r);
    });
  }
  const softSnow = glow('rgba(255,255,255,.75)'), goldGlow = glow('rgba(255,215,0,.8)');

  const giftSprites = [['#C62828', '#FFD700'], ['#0B6B3A', '#fff'], ['#FFD700', '#C62828'], ['#f4f6ff', '#C62828'], ['#1d5fbf', '#FFD700']]
    .map(([body, ribbon]) => sprite(60, 60, g => {
      box(g, 9, 24, 42, 32, body); box(g, 9, 24, 42, 5, 'rgba(0,0,0,.25)'); box(g, 6, 16, 48, 11, body);
      box(g, 26, 16, 8, 40, ribbon);
      g.strokeStyle = ribbon; g.lineWidth = 4;
      [-1, 1].forEach(s => { g.beginPath(); g.ellipse(30 + s * 8, 11, 8, 5, s * .5, 0, TAU); g.stroke(); });
    }));

  const balloonColors = ['#C62828', '#0B6B3A', '#FFD700', '#FFFFFF'];
  const balloonSprites = balloonColors.map(color => sprite(60, 90, g => {
    g.fillStyle = color; g.beginPath(); g.ellipse(30, 32, 25, 30, 0, 0, TAU); g.fill();
    shape(g, color, [[30, 60], [25, 68], [35, 68]]);
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(20, 20, 6, 11, .6, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(30, 68); g.quadraticCurveTo(22, 78, 31, 90); g.stroke();
  }));

  function star(g, x, y, r, color) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .45 : r; pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    shape(g, color, pts);
  }
  const treeSprite = sprite(100, 130, g => {
    box(g, 43, 108, 14, 18, '#6b3b1c');
    [[18, 58, 28], [36, 85, 38], [58, 112, 48]].forEach(([top, bottom, half]) => shape(g, '#0B6B3A', [[50, top], [50 + half, bottom], [50 - half, bottom]]));
    g.strokeStyle = '#FFD700'; g.lineWidth = 1.5;
    [[30, 50, 70, 44], [24, 74, 76, 66], [14, 100, 86, 90]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(50, b + 12, c, d); g.stroke(); });
  });
  const LIGHTS = [[41, 42], [57, 46], [33, 57], [50, 56], [66, 54], [30, 78], [48, 82], [68, 74], [22, 102], [40, 106], [60, 103], [79, 94]];

  function santaFigure(g, x, y) { // tête et buste, centrés sur x, y
    shape(g, '#C62828', [[x - 17, y + 40], [x - 12, y + 12], [x + 12, y + 12], [x + 17, y + 40]]);
    box(g, x - 3, y + 14, 6, 26, '#fff'); box(g, x - 16, y + 28, 32, 5, '#222'); box(g, x - 4, y + 27, 8, 7, '#FFD700');
    circle(g, x, y, 12, '#f6c29b');
    [[-9, 7], [0, 11], [9, 7], [-5, 13], [5, 13]].forEach(([a, b]) => circle(g, x + a, y + b, 6, '#fff'));
    circle(g, x - 4, y - 2, 1.6, '#222'); circle(g, x + 4, y - 2, 1.6, '#222'); circle(g, x, y + 2, 2.6, '#e8897a');
    shape(g, '#C62828', [[x - 13, y - 7], [x + 2, y - 28], [x + 18, y - 14], [x + 12, y - 7]]);
    box(g, x - 14, y - 10, 28, 6, '#fff'); circle(g, x + 18, y - 13, 5, '#fff');
  }
  const santaChute = sprite(100, 150, g => {
    g.strokeStyle = '#fff'; g.lineWidth = 1;
    [8, 36, 64, 92].forEach(x => { g.beginPath(); g.moveTo(x, 45); g.lineTo(50, 112); g.stroke(); });
    ['#C62828', '#fff', '#C62828', '#fff', '#C62828', '#fff'].forEach((c, i) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(50, 46); g.arc(50, 46, 44, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); g.fill();
    });
    santaFigure(g, 50, 97);
  });
  const santaFloat = sprite(60, 90, g => {
    santaFigure(g, 30, 34);
    box(g, 17, 73, 10, 12, '#222'); box(g, 33, 73, 10, 12, '#222');
  });
  const sleigh = sprite(220, 90, g => {
    [118, 168].forEach(x => { // rennes
      g.fillStyle = '#8a5a32'; g.beginPath(); g.ellipse(x + 14, 55, 17, 9, 0, 0, TAU); g.fill();
      [2, 10, 20, 27].forEach((d, i) => box(g, x + d, 60, 3, i % 2 ? 17 : 14, '#6b431f'));
      circle(g, x + 32, 42, 7, '#8a5a32'); box(g, x + 26, 42, 7, 13, '#8a5a32'); circle(g, x + 39, 43, 2.5, '#ff4444');
      g.strokeStyle = '#e8c88a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 31, 36); g.lineTo(x + 26, 24); g.moveTo(x + 29, 31); g.lineTo(x + 35, 25); g.stroke();
    });
    g.strokeStyle = '#FFD700'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(75, 58); g.lineTo(196, 52); g.stroke();
    circle(g, 18, 40, 14, '#0B6B3A');
    santaFigure(g, 48, 27);
    g.fillStyle = '#C62828'; g.beginPath(); g.moveTo(5, 45); g.quadraticCurveTo(12, 78, 45, 74); g.lineTo(70, 74); g.quadraticCurveTo(92, 66, 80, 48); g.quadraticCurveTo(66, 66, 45, 54); g.closePath(); g.fill();
    g.strokeStyle = '#FFD700'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 83); g.lineTo(72, 83); g.quadraticCurveTo(92, 83, 88, 69); g.moveTo(26, 74); g.lineTo(24, 83); g.moveTo(62, 74); g.lineTo(64, 83); g.stroke();
  });

  /* ---------- Création des éléments ---------- */
  const small = () => W < 700;
  const snowFlake = (anywhere) => {
    const big = Math.random() < .04, blur = big || Math.random() < .2;
    return { x: rand(0, W), y: anywhere ? rand(0, H) : -20, r: big ? rand(7, 12) : blur ? rand(3, 6) : rand(.8, 2.4), blur,
             v: big ? rand(55, 90) : rand(22, 65), phase: rand(0, TAU), front: big };
  };
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, small() ? 1.5 : 2);
    [[back, bg], [front, fg]].forEach(([c, g]) => { c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); });
    const n = Math.round(Math.min(320, W * H / 4200) * quality);
    items.snow = Array.from({ length: Math.max(90, n) }, () => snowFlake(true));
    items.stars = Array.from({ length: small() ? 40 : 90 }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(3, 9), phase: rand(0, TAU), v: rand(.8, 2.5) }));
    XM.fireworks && XM.fireworks.resize(W, H);
    if (calm) drawStill();
  }
  const spawn = {
    gifts() { const s = rand(.55, 1.1) * (small() ? .8 : 1); items.gifts.push({ img: pick(giftSprites), x: rand(0, W), y: -50, s, v: rand(60, 150), vx: rand(-15, 15), a: rand(0, TAU), spin: rand(-1.8, 1.8), bounce: Math.random() < .45, hits: 0, alpha: 1 }); },
    balloons() {
      const up = Math.random() < .65, c = Math.floor(rand(0, 4));
      items.balloons.push({ c, x: rand(20, W - 20), y: up ? H + 60 : -60, vy: up ? -rand(35, 85) : rand(25, 55), vx: rand(-18, 18), s: rand(.6, 1.05) * (small() ? .75 : 1), phase: rand(0, TAU), pop: Math.random() < .5 ? rand(2, 9) : Infinity });
    },
    trees() { items.trees.push({ x: rand(20, W - 20), y: -80, s: rand(.3, .6), v: rand(28, 55), phase: rand(0, TAU) }); },
    santas() {
      const kinds = ['chute', 'sleigh', 'float'];
      spawn.turn = ((spawn.turn ?? -1) + 1) % 3;
      const kind = kinds[spawn.turn], k = small() ? .65 : 1, dir = Math.random() < .5 ? 1 : -1;
      if (kind === 'chute') items.santas.push({ kind, x: rand(W * .08, W * .92), y: -150, vx: 0, vy: rand(38, 60), s: rand(.7, .95) * k, dir: 1, phase: 0 });
      else if (kind === 'sleigh') items.santas.push({ kind, x: dir > 0 ? -230 : W + 230, y: rand(H * .08, H * .5), vx: dir * rand(90, 140), vy: -6, s: .95 * k, dir, phase: 0 });
      else items.santas.push({ kind, x: dir > 0 ? rand(20, 60) : W - rand(20, 60), y: H + 100, vx: 0, vy: -rand(28, 45), s: .85 * k, dir: 1, phase: 0 });
    }
  };
  const limit = () => ({ gifts: (small() ? 7 : 15), balloons: (small() ? 5 : 11), trees: (small() ? 3 : 6), santas: party ? 3 : 2 });
  const every = () => ({ gifts: party ? .7 : 1.3, balloons: party ? 1.1 : 2, trees: 3, santas: party ? 4 : 7 });

  /* ---------- Particules ---------- */
  function addBit(bit) { if (items.bits.length < (small() ? 260 : 600)) items.bits.push(bit); }
  function burst(x, y, count = 40, opts = {}) {
    if (calm) return;
    const n = Math.round(count * quality * (small() ? .65 : 1));
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), sp = rand(40, opts.power || 300), type = opts.gold ? (i % 3 ? 'glow' : 'star') : pick(['paper', 'paper', 'star', 'glow']);
      addBit({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.lift || 60), g: opts.gold ? 90 : 230, life: rand(.8, 2), max: 2, type,
               color: opts.gold ? '#FFD700' : pick(COLORS), r: rand(3, 7), a: rand(0, TAU), spin: rand(-9, 9) });
    }
  }
  function popBalloon(i) {
    const b = items.balloons.splice(i, 1)[0];
    burst(b.x, b.y, 34, { power: 240 });
    XM.sfx.pop(b.x / W);
    addBit({ x: b.x, y: b.y, vx: 0, vy: 0, g: 0, life: .45, max: .45, type: 'ring', color: balloonColors[b.c], r: 10, a: 0, spin: 0 });
  }

  /* ---------- Dessin ---------- */
  function image(g, img, x, y, s, angle = 0, flip = 1) {
    const w = img.width / 2 * s, h = img.height / 2 * s;
    g.save(); g.translate(x, y); g.rotate(angle); g.scale(flip, 1); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
  }
  function tree(g, x, y, s, phase) {
    image(g, treeSprite, x, y, s);
    const ox = x - 50 * s, oy = y - 65 * s;
    LIGHTS.forEach(([lx, ly], i) => {
      g.globalAlpha = .35 + .65 * Math.abs(Math.sin(time * 2.2 + phase + i * 1.7));
      const d = 13 * s; g.drawImage(glow.cache[i % 4], ox + lx * s - d / 2, oy + ly * s - d / 2, d, d);
    });
    g.globalAlpha = .7 + .3 * Math.sin(time * 3 + phase);
    g.drawImage(goldGlow, x - 22 * s, oy + 14 * s - 22 * s, 44 * s, 44 * s);
    g.globalAlpha = 1; star(g, x, oy + 14 * s, 10 * s, '#FFD700');
  }
  glow.cache = ['#ff3b3b', '#FFD700', '#4aa3ff', '#ffffff'].map(glow);
  function sideTrees() {
    const s = small() ? .7 : Math.min(1.7, W / 800);
    tree(bg, 38 * s, H - 62 * s, s, 0);
    tree(bg, W - 38 * s, H - 62 * s, s, 2);
    if (!small()) { tree(bg, 100 * s, H - 40 * s, s * .65, 4); tree(bg, W - 100 * s, H - 40 * s, s * .65, 1); }
  }
  function flake(f) {
    const g = f.front ? fg : bg;
    if (f.blur) { g.globalAlpha = f.front ? .5 : .6; g.drawImage(softSnow, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2); g.globalAlpha = 1; }
    else circle(g, f.x, f.y, f.r, 'rgba(255,255,255,.85)');
  }
  function twinkle(s) {
    const a = Math.max(0, Math.sin(time * s.v + s.phase));
    bg.globalAlpha = a; bg.drawImage(goldGlow, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); bg.globalAlpha = 1;
    if (a < .05) { s.x = rand(0, W); s.y = rand(0, H); }
  }

  /* ---------- Boucle ---------- */
  function update(dt) {
    bg.clearRect(0, 0, W, H); fg.clearRect(0, 0, W, H);
    items.stars.forEach(twinkle);
    XM.fireworks && XM.fireworks.step(bg, dt, { party, small: small(), quality });
    const max = limit(), wait = every();
    for (const key in timers) {
      timers[key] -= dt;
      if (timers[key] <= 0) { if (items[key].length < Math.max(1, Math.round(max[key] * quality))) spawn[key](); timers[key] = wait[key] * rand(.6, 1.4); }
    }
    items.trees = items.trees.filter(t => { t.y += t.v * dt; t.x += Math.sin(time + t.phase) * 12 * dt; tree(bg, t.x, t.y, t.s, t.phase); return t.y < H + 90; });
    sideTrees();
    items.santas = items.santas.filter(s => {
      s.phase += dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.kind === 'sleigh') {
        image(bg, sleigh, s.x, s.y + Math.sin(s.phase * 3) * 8, s.s, 0, s.dir);
        if (Math.random() < .5) addBit({ x: s.x - s.dir * 95 * s.s, y: s.y + rand(0, 25), vx: -s.dir * 30, vy: rand(-10, 20), g: 10, life: 1, max: 1, type: 'glow', color: '#FFD700', r: rand(2, 5), a: 0, spin: 0 });
        return s.x > -260 && s.x < W + 260;
      }
      const sway = Math.sin(s.phase * 1.4);
      image(bg, s.kind === 'chute' ? santaChute : santaFloat, s.x + sway * 22, s.y, s.s, sway * .12);
      return s.y > -170 && s.y < H + 170;
    });
    items.balloons.forEach(b => { b.x += (b.vx + Math.sin(time * 1.5 + b.phase) * 14) * dt; b.y += b.vy * dt; b.pop -= dt; image(bg, balloonSprites[b.c], b.x, b.y, b.s, Math.sin(time + b.phase) * .1); });
    for (let i = items.balloons.length - 1; i >= 0; i--) {
      const b = items.balloons[i];
      if (b.pop <= 0 && b.y > 40 && b.y < H - 40) popBalloon(i);
      else if (b.y < -90 || b.y > H + 90 || b.x < -60 || b.x > W + 60) items.balloons.splice(i, 1);
    }
    items.gifts = items.gifts.filter(p => {
      if (p.hits) p.vy += 600 * dt; else p.vy = p.v;
      p.y += p.vy * dt; p.x += p.vx * dt; p.a += p.spin * dt;
      const floor = H - 28 * p.s;
      if (p.bounce && p.y > floor && p.vy > 0 && p.hits < 2) { p.y = floor; p.vy = -p.vy * (p.hits ? .55 : 1.7); p.hits++; }
      if (p.hits === 2) p.alpha -= dt * 1.2;
      bg.globalAlpha = Math.max(0, p.alpha); image(bg, p.img, p.x, p.y, p.s, p.a); bg.globalAlpha = 1;
      return p.alpha > 0 && p.y < H + 60;
    });
    items.snow.forEach(f => {
      f.y += f.v * dt; f.x += Math.sin(time * .8 + f.phase) * 16 * dt; flake(f);
      if (f.y > H + 14) Object.assign(f, snowFlake(false));
    });
    items.bits = items.bits.filter(p => {
      p.life -= dt; if (p.life <= 0) return false;
      p.vy += p.g * dt; p.vx *= 1 - 1.4 * dt; p.vy *= 1 - .8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt;
      fg.globalAlpha = Math.min(1, p.life * 1.6);
      if (p.type === 'ring') { fg.strokeStyle = p.color; fg.lineWidth = 4; fg.beginPath(); fg.arc(p.x, p.y, p.r + (p.max - p.life) * 190, 0, TAU); fg.stroke(); }
      else if (p.type === 'star') star(fg, p.x, p.y, p.r, p.color);
      else if (p.type === 'glow') fg.drawImage(goldGlow, p.x - p.r * 1.6, p.y - p.r * 1.6, p.r * 3.2, p.r * 3.2);
      else { fg.save(); fg.translate(p.x, p.y); fg.rotate(p.a); fg.fillStyle = p.color; fg.fillRect(-p.r, -p.r / 2, p.r * 2, p.r * Math.abs(Math.cos(p.a)) + 1); fg.restore(); }
      fg.globalAlpha = 1;
      return true;
    });
  }
  function frame(now) {
    const raw = (now - last) / 1000 || 0, dt = Math.min(raw, .05);
    last = now; time += dt;
    // Si l'appareil peine durablement, on allège la scène.
    slow = raw > .034 && raw < .5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 90 && quality > .45) { quality -= .2; slow = 0; items.snow.length = Math.round(items.snow.length * .75); }
    update(dt);
    hooks.forEach(fn => fn(dt, time));
    raf = requestAnimationFrame(frame);
  }
  function drawStill() {
    bg.clearRect(0, 0, W, H); fg.clearRect(0, 0, W, H);
    items.snow.slice(0, 70).forEach(f => { f.front = false; flake(f); });
    sideTrees();
  }
  function play() { cancelAnimationFrame(raf); if (!calm && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  // Un clic dans le décor fait éclater les ballons.
  document.addEventListener('pointerdown', e => {
    if (calm || e.target.closest('button,a,input,textarea,dialog,.panel,.gate,.dock')) return;
    const i = items.balloons.findIndex(b => Math.hypot(e.clientX - b.x, e.clientY - b.y + 10) < 40 * b.s + 8);
    if (i >= 0) popBalloon(i); else burst(e.clientX, e.clientY, 12, { gold: true, power: 140 });
  });
  window.addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 200); });
  document.addEventListener('visibilitychange', play);

  return {
    start() { resize(); play(); },
    burst,
    onFrame: fn => hooks.push(fn),
    celebrate() { party = true; timers.santas = .5; timers.gifts = 0; XM.fireworks && XM.fireworks.salvo(); },
    setCalm(value) { calm = value; cancelAnimationFrame(raf); if (calm) { items.bits.length = 0; drawStill(); } else play(); },
    get size() { return { W, H }; }
  };
})();
