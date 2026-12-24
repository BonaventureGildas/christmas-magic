/* Démarrage, formulaire, partage, expérience du destinataire et réglages. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const XM = window.XM;
  const { effects, music, sfx, sharing, personalization } = XM;
  const show = (...ids) => ids.forEach(id => { $(id).hidden = false; });
  const hide = (...ids) => ids.forEach(id => { $(id).hidden = true; });
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* navigation privée */ } }
  };

  /* ---------- Animations réduites ---------- */
  const system = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saved = store.get('xm-calm');
  let calm = saved === null ? system.matches : saved === '1';
  function applyCalm() {
    document.documentElement.classList.toggle('calm', calm);
    const b = $('calm'), label = calm ? 'Réactiver les animations' : 'Réduire les animations';
    b.textContent = calm ? '▶️' : '⏸️';
    b.title = label; b.setAttribute('aria-label', label); b.setAttribute('aria-pressed', String(calm));
    effects.setCalm(calm);
    personalization.setCalm(calm);
  }
  $('calm').addEventListener('click', () => { calm = !calm; store.set('xm-calm', calm ? '1' : '0'); applyCalm(); });

  /* ---------- Musique ---------- */
  let peekTimer;
  function peek() {
    clearTimeout(peekTimer);
    document.body.classList.add('peek');
    peekTimer = setTimeout(() => document.body.classList.remove('peek'), 5000);
  }
  ['pointerdown', 'input'].forEach(type => $('volumeBox').addEventListener(type, peek));
  music.onChange((playing, title) => {
    if (playing) peek();
    document.body.classList.toggle('playing', playing);
    $('music').setAttribute('aria-pressed', String(playing));
    $('music').setAttribute('aria-label', playing ? 'Arrêter la musique' : 'Démarrer la musique');
    $('track').textContent = title ? '♪ ' + title : '';
  });
  $('music').addEventListener('click', () => music.toggle());
  $('volume').addEventListener('input', e => music.setVolume(e.target.value / 100));
  music.setVolume($('volume').value / 100);

  /* ---------- Bruitages, réglés à part de la musique ---------- */
  let fx = store.get('xm-fx') !== '0';
  function applyFx() {
    const b = $('fx'), label = fx ? 'Couper les bruitages' : 'Activer les bruitages';
    b.textContent = fx ? '💥' : '🔇';
    b.title = label; b.setAttribute('aria-label', label); b.setAttribute('aria-pressed', String(fx));
    sfx.setEnabled(fx);
  }
  $('fx').addEventListener('click', () => { fx = !fx; store.set('xm-fx', fx ? '1' : '0'); applyFx(); });
  applyFx();

  /* ---------- Son dès l'ouverture, sinon au premier geste ---------- */
  music.onChange(audible => { if (audible) $('soundHint').hidden = true; });
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, () => {
    sfx.unlock(); music.unlock(); $('soundHint').hidden = true;
  }, { capture: true, passive: true }));

  /* ---------- Vœux du formulaire ---------- */
  const wishes = [];
  const input = $('wish');
  const IDEAS = ["Que cette année t'apporte une réussite exceptionnelle ! ❤️", "Que la santé et le bonheur t'accompagnent toujours.", 'Que tous tes rêves deviennent réalité.', 'Que Dieu protège chacun de tes pas.', "Beaucoup d'amour, de paix et de prospérité !"];

  function button(label, text, action) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'icon'; b.textContent = text; b.setAttribute('aria-label', label);
    b.addEventListener('click', action);
    return b;
  }
  function renderWishes(editing = -1) {
    $('wishList').replaceChildren(...wishes.map((wish, i) => {
      const li = document.createElement('li');
      if (i === editing) {
        const field = document.createElement('input');
        field.type = 'text'; field.value = wish; field.maxLength = sharing.MAX_WISH; field.setAttribute('aria-label', 'Modifier le vœu');
        const save = () => { const v = sharing.clean(field.value, sharing.MAX_WISH); if (v) wishes[i] = v; renderWishes(); };
        field.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
        field.addEventListener('input', () => { wishes[i] = sharing.clean(field.value, sharing.MAX_WISH) || wish; });
        li.append(field, button('Enregistrer', '✅', save));
      } else {
        const p = document.createElement('p'); p.textContent = wish;
        li.append(p, button('Modifier ce vœu', '✏️', () => { renderWishes(i); $('wishList').querySelector('input').focus(); }),
                  button('Supprimer ce vœu', '🗑️', () => { wishes.splice(i, 1); renderWishes(); }));
      }
      return li;
    }));
    const full = wishes.length >= sharing.MAX_WISHES;
    $('count').textContent = wishes.length;
    $('addWish').disabled = full; input.disabled = full;
    $('wishError').textContent = full ? 'Tu as atteint les 10 vœux, quelle générosité ! 💝' : '';
  }
  function addWish(text) {
    const value = sharing.clean(text, sharing.MAX_WISH);
    if (!value) { $('wishError').textContent = "Écris d'abord un vœu ✍️"; return false; }
    if (wishes.length >= sharing.MAX_WISHES) return false;
    wishes.push(value); renderWishes();
    return true;
  }
  function addTyped() { if (addWish(input.value)) { input.value = ''; $('chars').textContent = 0; } if (!input.disabled) input.focus(); }
  $('addWish').addEventListener('click', addTyped);
  input.addEventListener('input', () => { $('chars').textContent = input.value.length; $('wishError').textContent = ''; });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); addTyped(); } });
  IDEAS.forEach(idea => {
    const chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'chip'; chip.textContent = '+ ' + idea;
    chip.addEventListener('click', () => { if (!wishes.includes(idea)) addWish(idea); });
    $('ideas').append(chip);
  });

  /* ---------- Une ou plusieurs personnes ---------- */
  const forAll = () => $('form').elements.mode.value === 'all';
  function applyMode() {
    $('nameBlock').hidden = forAll();
    $('allHint').hidden = !forAll();
    $('nameError').textContent = '';
  }
  $('form').addEventListener('change', e => { if (e.target.name === 'mode') applyMode(); });

  /* ---------- Créateur ---------- */
  $('contact').href = sharing.chat(XM.config.AUTHOR_WHATSAPP, "🎄❤️ Bonjour ! J'ai découvert ton expérience de Noël et je voulais te féliciter. Joyeux Noël !");
  $('nextSong').addEventListener('click', () => music.next());
  music.titles.forEach((title, i) => $('songList').add(new Option(title, i)));
  $('songList').addEventListener('change', e => { music.select(Number(e.target.value)); peek(); });
  music.onChange(() => { $('songList').value = music.current; });

  /* ---------- Génération et partage ---------- */
  let current = null;
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    const all = forAll();
    const name = all ? '' : sharing.clean($('name').value, sharing.MAX_NAME);
    $('nameError').textContent = name || all ? '' : 'Entre un prénom pour créer la surprise 🎅';
    if (!name && !all) { $('name').focus(); return; }
    // Un vœu écrit mais pas encore ajouté n'est jamais perdu.
    if (input.value.trim()) {
      if (wishes.length >= sharing.MAX_WISHES) return;
      addTyped();
    }
    let link;
    try { link = sharing.buildLink(name, wishes); }
    catch (err) { $('wishError').textContent = 'Tes vœux sont trop longs pour tenir dans un lien. Raccourcis-en un ou deux.'; return; }
    current = { name, link };
    $('link').value = link;
    $('shareInfo').textContent = (name ? `Pour ${name}` : 'Pour tous tes proches') + (wishes.length ? `, avec ${wishes.length} vœu${wishes.length > 1 ? 'x' : ''} 💌` : ' 🎄');
    $('whatsapp').href = sharing.isDesktop() ? sharing.whatsapp(link) : '#';
    $('preview').href = link;
    $('copyStatus').textContent = '';
    $('copy').textContent = '📋 Copier le lien';
    $('localWarn').hidden = Boolean(XM.config.SITE_URL) || !(location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname));
    $('shareDialog').showModal();
  });
  $('copy').addEventListener('click', async () => {
    const ok = await sharing.copy(current.link, $('link'));
    $('copy').textContent = ok ? '✅ Lien copié !' : '📋 Copier le lien';
    $('copyStatus').textContent = ok ? 'Lien copié avec succès ! 🎉' : 'Copie impossible : sélectionne le lien et copie-le à la main.';
    if (ok) { const r = $('copy').getBoundingClientRect(); effects.burst(r.left + r.width / 2, r.top, 30, { gold: true }); }
  });
  // Ordinateur : le lien du bouton ouvre WhatsApp Web. Téléphone : partage natif, sans redirection.
  $('whatsapp').addEventListener('click', async e => {
    if (sharing.isDesktop()) return;
    e.preventDefault();
    $('copyStatus').textContent = '';
    if (await sharing.share(current.link)) return;
    // Secours : on copie le message complet et on explique la suite.
    let copied = 'Le message';
    try { await navigator.clipboard.writeText(sharing.shareText(current.link)); }
    catch (err) { copied = await sharing.copy(current.link, $('link')) ? 'Le lien' : ''; }
    $('copyStatus').textContent = 'Ce navigateur ne permet pas le partage direct. ' + (copied
      ? `${copied} est copié : ouvre WhatsApp, choisis tes contacts et colle-le.`
      : 'Copie le lien ci-dessus, puis colle-le dans WhatsApp.') + ' Tu peux aussi ouvrir cette page dans Chrome ou Safari.';
  });
  $('again').addEventListener('click', () => {
    $('shareDialog').close(); $('form').reset(); wishes.length = 0; renderWishes(); $('chars').textContent = 0; applyMode(); if (!forAll()) $('name').focus();
  });

  /* ---------- Vues ---------- */
  function showCreator() {
    hide('gate', 'recipient');
    personalization.stopRain();
    personalization.renderTitle('');
    document.title = 'La Magie de Noël ✨ Offre une surprise';
    show('hero', 'creator');
  }
  const gift = sharing.readLink(location.search);

  function reveal() {
    hide('gate');
    personalization.renderTitle(gift.name);
    personalization.renderLetter(gift.name);
    show('hero', 'recipient');
    $('linkError').textContent = gift.damaged ? "Le lien semble incomplet : les vœux n'ont pas pu être lus. Demande à la personne de te le renvoyer." : '';
    window.scrollTo(0, 0);
    effects.celebrate();
    const { W, H } = effects.size;
    [[.2, .3], [.8, .25], [.5, .55]].forEach(([x, y], i) => setTimeout(() => effects.burst(W * x, H * y, 60, { gold: i === 2 }), i * 300));
    personalization.startRain(gift.wishes, calm);
  }
  $('open').addEventListener('click', () => {
    $('open').disabled = true;
    music.start(); // démarrée par le geste de l'utilisateur
    if (calm) { reveal(); return; }
    $('gate').classList.add('opening');
    setTimeout(() => {
      const r = $('gate').querySelector('.gift-box').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      effects.burst(x, y, 140, { power: 520, lift: 160 });
      effects.burst(x, y, 90, { gold: true, power: 380 });
    }, 1100);
    setTimeout(() => $('gate').classList.add('leaving'), 1600);
    setTimeout(reveal, 2200);
  });
  $('sendOther').addEventListener('click', () => {
    history.pushState(null, '', location.pathname);
    showCreator();
    window.scrollTo(0, 0);
    $('name').focus({ preventScroll: true });
  });
  window.addEventListener('popstate', () => location.reload());

  effects.start();
  sfx.unlock();
  music.start();
  setTimeout(() => { $('soundHint').hidden = document.body.classList.contains('playing') || gift.isGift; }, 600);
  applyCalm();
  if (gift.isGift) {
    $('gateTitle').textContent = gift.name ? `${gift.name}, elle est pour toi !` : 'Elle est pour toi !';
    document.title = gift.name ? `🎁 Une surprise pour ${gift.name}` : '🎁 Une surprise de Noël';
    show('gate');
  } else showCreator();
})();
