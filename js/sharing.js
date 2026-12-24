/* Création et lecture des liens (?to=Prénom&v=vœux), copie et partage. Aucun serveur. */
window.XM = window.XM || {};
XM.sharing = (() => {
  'use strict';
  const MAX_NAME = 40, MAX_WISH = 150, MAX_WISHES = 10, MAX_PAYLOAD = 6000;

  // Coupe par caractère visible pour ne jamais casser un emoji en deux.
  const clip = (text, max) => { let out = ''; for (const ch of text) { if (out.length + ch.length > max) break; out += ch; } return out; };
  const clean = (value, max) => typeof value === 'string' ? clip(value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim(), max) : '';

  function encode(wishes) {
    const bytes = new TextEncoder().encode(JSON.stringify(wishes));
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(text) {
    if (text.length > MAX_PAYLOAD || !/^[\w-]+$/.test(text)) throw new Error('lien invalide');
    const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const list = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (!Array.isArray(list)) throw new Error('format invalide');
    return list.map(w => clean(w, MAX_WISH)).filter(Boolean).slice(0, MAX_WISHES);
  }
  function buildLink(name, wishes) {
    const url = new URL(XM.config.SITE_URL || window.location.href);
    // Netlify : remplace l'adresse longue d'une version par l'adresse courte du site.
    url.hostname = url.hostname.replace(/^[0-9a-f]{24}--(?=.+\.netlify\.app$)/, '');
    url.search = ''; url.hash = '';
    const to = clean(name, MAX_NAME);
    if (to) url.searchParams.set('to', to); else url.searchParams.set('pour', 'tous');
    if (wishes.length) {
      const payload = encode(wishes);
      if (payload.length > MAX_PAYLOAD) throw new RangeError('trop long');
      url.searchParams.set('v', payload);
    }
    return url.href;
  }
  function readLink(search) {
    const params = new URLSearchParams(search);
    const result = { isGift: params.has('to') || params.has('pour') || params.has('v'), name: clean(params.get('to') || '', MAX_NAME), wishes: [], damaged: false };
    if (params.has('v')) { try { result.wishes = decode(params.get('v')); } catch (e) { result.damaged = true; } }
    return result;
  }
  async function copy(text, field) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      field.focus(); field.select(); field.setSelectionRange(0, text.length);
      try { return document.execCommand('copy'); } catch (err) { return false; }
    }
  }
  const shareText = link => `🎄✨ Ho Ho Ho ! Une surprise magique de Noël t'attend !

J'ai créé quelque chose de spécial pour toi. 🎁❤️

Ouvre ce lien pour découvrir ta surprise personnalisée :

${link}

Que la magie de Noël illumine ta journée ! 🎅✨`;
  const isDesktop = () => !/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent) && !(/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  // ORDINATEUR uniquement (WhatsApp Web, sans numéro). Jamais utilisé sur téléphone.
  const whatsapp = link => 'https://web.whatsapp.com/send?text=' + encodeURIComponent(shareText(link));
  // Conversation directe avec un numéro (format international, chiffres seuls).
  const chat = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  // Téléphone : panneau de partage natif. Renvoie false s'il n'est pas disponible.
  // Le lien est déjà dans le texte : un champ « url » en plus l'afficherait deux fois.
  async function share(link) {
    if (!navigator.share) return false;
    try { await navigator.share({ text: shareText(link) }); return true; }
    catch (e) { return e.name === 'AbortError'; } // la personne a refermé le panneau
  }
  return { MAX_NAME, MAX_WISH, MAX_WISHES, clean, buildLink, readLink, copy, isDesktop, shareText, whatsapp, chat, share };
})();
