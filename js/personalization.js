/* Titre suspendu, lettre personnalisée et pluie de vœux. Données utilisateur : textContent uniquement. */
window.XM = window.XM || {};
XM.personalization = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text !== undefined) n.textContent = text; return n; };
  const rand = (a, b) => a + Math.random() * (b - a);

  function renderTitle(name) {
    const title = $('title');
    title.replaceChildren();
    let i = 0;
    ['JOYEUX', 'NOËL'].forEach(word => {
      const w = el('span', 'word'); w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const letter = el('span', 'letter-c'); letter.dataset.c = ch; letter.style.setProperty('--i', i++);
        letter.append(el('i', '', ch)); w.append(letter);
      }
      title.append(w);
    });
    title.setAttribute('aria-label', name ? `Joyeux Noël ${name}` : 'Joyeux Noël');
    $('namePlate').textContent = name;
    $('namePlate').hidden = !name;
  }
  function paragraph(className, parts) {
    const p = el('p', className);
    parts.forEach(part => p.append(typeof part === 'string' ? document.createTextNode(part) : el('strong', 'who', part.who)));
    return p;
  }
  function renderLetter(name) {
    $('letter').replaceChildren(
      paragraph('hoho', ['Ho Ho Ho ! 🎅']),
      paragraph('greeting', name ? ['JOYEUX NOËL ', { who: name.toLocaleUpperCase('fr') }, ' !'] : ['JOYEUX NOËL !']),
      paragraph('', ["Que cette merveilleuse fête soit remplie de bonheur, d'amour, de paix et de magnifiques surprises."]),
      paragraph('', ['Que la magie de Noël illumine ton cœur et celui de toutes les personnes qui te sont chères.']),
      paragraph('', ['Profite de chaque instant, souris et laisse la magie opérer ! ❤️']),
      paragraph('sign', name ? [{ who: name }, ', cette magie de Noël est spécialement pour toi !'] : ['Cette magie de Noël est spécialement pour toi !'])
    );
  }

  /* ---------- Pluie de vœux ---------- */
  let wishes = [], cards = [], cursor = 0, running = false, cooldown = 0, held = null, hooked = false;
  const wide = window.matchMedia('(min-width:1120px)');

  function lanes() {
    if (!wide.matches) { const z = $('wishZone'); return [{ host: z, x: 0, width: z.clientWidth, height: z.clientHeight }]; }
    // Les voies s'arrêtent avant le titre et le panneau central.
    const width = Math.min((window.innerWidth - 660) / 2, $('title').getBoundingClientRect().left - 6);
    return [0, window.innerWidth - width].map(x => ({ host: $('rain'), x, width, height: window.innerHeight }));
  }
  function spawn(lane, laneIndex) {
    const text = wishes[cursor % wishes.length];
    const card = el('button', `wish-card c${cursor % 4}${cursor % 5 === 2 && text.length < 80 ? ' bubble' : ''}`, text);
    card.type = 'button';
    cursor++;
    lane.host.append(card);
    const w = Math.min(card.offsetWidth, lane.width - 16);
    card.style.width = w + 'px';
    const item = { card, lane: laneIndex, w, h: card.offsetHeight, x: rand(8, Math.max(8, lane.width - w - 8)), y: -card.offsetHeight,
                   v: rand(34, 46), phase: rand(0, 6), tilt: rand(-5, 5), scale: 1, sparkle: 0 };
    card.addEventListener('click', () => openWish(item, text));
    cards.push(item);
    place(item, lane, 0);
  }
  function place(c, lane, time) {
    const sway = Math.sin(time * .9 + c.phase) * Math.min(14, (lane.width - c.w) / 2);
    const x = Math.min(lane.width - c.w - 4, Math.max(4, c.x + sway));
    const fade = Math.min(1, (c.y + c.h) / 90, (lane.height - c.y) / 110);
    c.card.style.opacity = held === c ? 1 : Math.max(0, fade);
    c.card.style.transform = `translate(${lane.x + x}px,${c.y}px) rotate(${c.tilt + Math.sin(time + c.phase) * 2}deg) scale(${c.scale})`;
  }
  function tick(dt, time) {
    if (!running) return;
    const all = lanes();
    cooldown -= dt;
    if (cooldown <= 0) {
      // La voie la plus dégagée, à condition que la dernière carte soit assez descendue.
      const free = all.map((lane, i) => ({ lane, i, top: Math.min(Infinity, ...cards.filter(c => c.lane === i).map(c => c.y)) }))
        .filter(f => f.top > 50 && f.lane.width > 150).sort((a, b) => b.top - a.top)[0];
      if (free) { spawn(free.lane, free.i); cooldown = 1.6; }
    }
    cards = cards.filter(c => {
      const lane = all[c.lane];
      if (!lane) { c.card.remove(); return false; }
      if (held !== c) c.y += c.v * dt;
      c.scale += ((held === c ? 1.15 : 1) - c.scale) * Math.min(1, dt * 10);
      place(c, lane, held === c ? 0 : time);
      c.sparkle -= dt;
      if (c.sparkle <= 0) {
        const r = c.card.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) XM.effects.burst(rand(r.left, r.right), rand(r.top, r.bottom), 3, { gold: true, power: 60, lift: 10 });
        c.sparkle = rand(.8, 1.8);
      }
      if (c.y > lane.height) { c.card.remove(); return false; }
      return true;
    });
  }
  function showDialog(texts) {
    $('wishText').replaceChildren(...texts.map(t => el('p', '', t)));
    $('wishTitle').textContent = texts.length > 1 ? 'Tes vœux de Noël' : 'Un vœu pour toi';
    $('wishDialog').showModal();
  }
  function openWish(item, text) {
    held = item;
    item.card.classList.add('held');
    const r = item.card.getBoundingClientRect();
    XM.effects.burst(r.left + r.width / 2, r.top + r.height / 2, 70, { gold: true, power: 260 });
    setTimeout(() => { if (held === item) showDialog([text]); }, 420);
  }
  function release() { if (held) { held.card.classList.remove('held'); held = null; } }
  function clear() { cards.forEach(c => c.card.remove()); cards = []; release(); }

  function renderStatic() {
    $('staticWishes').replaceChildren(...wishes.map((t, i) => el('li', `c${i % 4}`, t)));
  }
  function startRain(list, calm) {
    wishes = list; cursor = 0; cooldown = 2.5;
    if (!hooked) { XM.effects.onFrame(tick); hooked = true; }
    $('readWishes').hidden = !wishes.length;
    $('readWishes').textContent = `💌 Lire mes vœux (${wishes.length})`;
    renderStatic();
    setCalm(calm);
  }
  function setCalm(calm) {
    clear();
    running = wishes.length > 0 && !calm;
    $('wishZone').hidden = !running;
    $('staticWishes').hidden = !(wishes.length && calm);
  }
  function stopRain() { wishes = []; setCalm(false); $('readWishes').hidden = true; }

  $('wishDialog').addEventListener('close', release);
  $('closeWish').addEventListener('click', () => $('wishDialog').close());
  $('readWishes').addEventListener('click', () => showDialog(wishes));
  wide.addEventListener('change', clear);

  return { renderTitle, renderLetter, startRain, stopRain, setCalm };
})();
