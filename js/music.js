/* Musique synthétisée en direct (Web Audio) : aucun fichier audio, aucun enregistrement.
   Airs traditionnels du domaine public : Joy to the World, Adeste Fideles, Les anges dans nos campagnes,
   Deck the Halls, The First Noël, We Wish You a Merry Christmas, Douce nuit (1818), Jingle Bells (1857)
   et Mon beau sapin sont dans le domaine public.
   « Berceuse sous la neige » est une composition originale. */
window.XM = window.XM || {};
XM.music = (() => {
  'use strict';
  const STEPS = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
  const freq = name => { const [, n, o] = name.match(/^([A-G][#b]?)(\d)$/); return 440 * Math.pow(2, (STEPS[n] + (Number(o) + 1) * 12 - 69) / 12); };
  // « note:temps », « - » = silence ; basses : une par mesure.
  const SONGS = [
    { title: 'Joy to the World', bpm: 92, beats: 2,
      melody: 'C5:1 B4:.75 A4:.25 G4:1.5 F4:.5 E4:1 D4:1 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:1.5 C5:.5 C5:.5 B4:.5 A4:.5 G4:.5 G4:.75 F4:.25 E4:.5 C5:.5 C5:.5 B4:.5 A4:.5 G4:.5 G4:.75 F4:.25 E4:.5 E4:.5 E4:.5 E4:.5 E4:.5 E4:.25 F4:.25 G4:1.5 F4:.25 E4:.25 D4:.5 D4:.5 D4:.5 D4:.25 E4:.25 F4:1.5 E4:.25 D4:.25 C4:.5 C5:1 A4:.5 G4:.75 F4:.25 E4:.5 F4:.5 E4:1 D4:1 C4:2',
      bass: 'C C G C F G C C C C C C C G G C C G C' },
    { title: 'Peuple fidèle (Adeste Fideles)', bpm: 112, beats: 4, pickup: 1,
      melody: 'C5:1 C5:2 G4:1 C5:1 D5:2 G4:2 E5:1 D5:1 E5:1 F5:1 E5:2 D5:1 C5:1 C5:2 B4:1 A4:1 B4:1 C5:1 D5:1 E5:1 B4:2 A4:1 G4:1 G4:3 -:1 G5:2 F5:1 E5:1 F5:2 E5:2 D5:1 E5:1 C5:1 D5:1 B4:1.5 A4:.5 G4:1 C5:1 C5:1 B4:1 C5:1 D5:1 C5:2 G4:1 E5:1 E5:1 D5:1 E5:1 F5:1 E5:2 D5:1 E5:1 F5:1 E5:1 D5:1 C5:1 B4:2 C5:1 F5:1 E5:2 D5:1.5 C5:.5 C5:4',
      bass: 'C G C C F G G G C F G G C C C C F G C C' },
    { title: 'Les anges dans nos campagnes', bpm: 116, beats: 4,
      melody: 'E5:1 E5:1 E5:1 G5:1 G5:1.5 F5:.5 E5:2 E5:1 D5:1 E5:1 G5:1 E5:1.5 D5:.5 C5:2 E5:1 E5:1 E5:1 G5:1 G5:1.5 F5:.5 E5:2 E5:1 D5:1 E5:1 G5:1 E5:1.5 D5:.5 C5:2 G5:2 A5:.5 G5:.5 F5:.5 E5:.5 F5:2 G5:.5 F5:.5 E5:.5 D5:.5 E5:2 F5:.5 E5:.5 D5:.5 C5:.5 D5:1.5 G4:.5 G4:2 C5:1 D5:1 E5:1 F5:1 E5:2 D5:2 G5:2 A5:.5 G5:.5 F5:.5 E5:.5 F5:2 G5:.5 F5:.5 E5:.5 D5:.5 E5:2 F5:.5 E5:.5 D5:.5 C5:.5 D5:1.5 G4:.5 G4:2 C5:1 D5:1 E5:1 F5:1 E5:2 D5:2 C5:4',
      bass: 'C C G C C C G C C F C G C G C F C G C G C' },
    { title: 'Deck the Halls', bpm: 132, beats: 4,
      melody: 'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2',
      bass: 'C C G C C C G C G C D G C C G C' },
    { title: 'The First Noël', bpm: 100, beats: 3, pickup: 1,
      melody: 'E4:.5 D4:.5 C4:1.5 D4:.5 E4:.5 F4:.5 G4:2 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:1 A4:1 B4:1 C5:1 G4:1 F4:1 E4:2 E4:.5 D4:.5 C4:1.5 D4:.5 E4:.5 F4:.5 G4:2 C5:.5 B4:.5 A4:2 A4:1 G4:3 C5:1 B4:1 A4:1 G4:1 A4:1 B4:1 C5:1 G4:1 F4:1 E4:3',
      bass: 'C C F C F G C C C C F C F G C C' },
    { title: 'We Wish You a Merry Christmas', bpm: 144, beats: 3, pickup: 1,
      melody: 'G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:2',
      bass: 'C F D G C F G C' },
    { title: 'Douce nuit', bpm: 100, beats: 3,
      melody: 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:3',
      bass: 'C C C C G G C C F F C C F F C C G G C C C G C' },
    { title: 'Jingle Bells', bpm: 200, beats: 4,
      melody: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4',
      bass: 'C C C C F C D G C C C C F C G C' },
    { title: 'Berceuse sous la neige (originale)', bpm: 104, beats: 3,
      melody: 'G4:1 C5:1 E5:1 D5:2 C5:1 A4:1 C5:1 F5:1 E5:3 D5:1 E5:1 F5:1 G5:2 E5:1 D5:1 C5:1 B4:1 C5:3 E5:1 G5:1 C6:1 A5:2 F5:1 G5:1 E5:1 C5:1 D5:3 E5:1 F5:1 A5:1 G5:2 E5:1 F5:1 D5:1 B4:1 C5:3',
      bass: 'C G F C G C G C C F C G F C G C' },
    { title: 'Mon beau sapin', bpm: 112, beats: 3, pickup: 1,
      melody: 'G4:1 C5:.75 C5:.25 C5:1 D5:1 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1 -:1 G5:.5 G5:.5 E5:1 A5:1.5 G5:.5 G5:.75 F5:.25 F5:1.5 F5:.5 F5:.5 D5:.5 G5:1.5 F5:.5 F5:.75 E5:.25 E5:1 -:1 G4:.5 G4:.5 C5:.75 C5:.25 C5:1 D5:1 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:2',
      bass: 'C C G C C F G C C C G C' }
  ];
  const CHORDS = { C: ['C3', 'E4', 'G4'], F: ['F2', 'F4', 'A4'], G: ['G2', 'D4', 'G4'], D: ['D3', 'F#4', 'A4'] };

  let ctx, master, timer, queue = [], index = 0, song = 0, songEnd = 0, playing = false, heard = false, volume = .55;
  const listeners = [];

  function build(s, start) {
    const beat = 60 / s.bpm; let t = 0; const events = [];
    s.melody.split(' ').forEach(token => {
      const [n, d] = token.split(':');
      if (n !== '-') events.push({ at: start + t * beat, f: freq(n), len: Number(d) * beat, type: 'bell' });
      t += Number(d);
    });
    s.bass.split(' ').forEach((name, bar) => {
      const at = (s.pickup || 0) + bar * s.beats;
      if (at >= t) return;
      const [root, third, fifth] = CHORDS[name];
      events.push({ at: start + at * beat, f: freq(root), len: s.beats * beat * .9, type: 'bass' });
      for (let k = 1; k < s.beats; k++) [third, fifth].forEach(n => events.push({ at: start + (at + k) * beat, f: freq(n), len: beat * .8, type: 'pad' }));
      events.push({ at: start + at * beat, type: 'jingle' }, { at: start + (at + s.beats / 2) * beat, type: 'jingle' });
    });
    return { events: events.sort((a, b) => a.at - b.at), end: start + t * beat + 1.2 };
  }
  function tone(f, at, len, peak, wave) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + .015);
    g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(g).connect(master); o.start(at); o.stop(at + len + .05);
  }
  function render(e) {
    if (e.type === 'bell') { tone(e.f, e.at, e.len + .5, .22, 'sine'); tone(e.f * 2, e.at, e.len * .7 + .2, .06, 'sine'); tone(e.f * 3.01, e.at, .25, .03, 'sine'); }
    else if (e.type === 'bass') tone(e.f, e.at, e.len, .16, 'triangle');
    else if (e.type === 'pad') tone(e.f, e.at, e.len, .035, 'triangle');
    else { tone(5274, e.at, .07, .008, 'square'); tone(6645, e.at + .012, .06, .006, 'square'); }
  }
  // « audible » : la musique tourne et le navigateur la laisse sortir.
  function emit() {
    const audible = playing && ctx.state === 'running';
    if (audible) heard = true;
    listeners.forEach(fn => fn(audible, audible ? SONGS[song].title : ''));
  }
  function load(start) {
    const built = build(SONGS[song], start);
    queue = built.events; songEnd = built.end; index = 0;
    emit();
  }
  function schedule() {
    if (ctx.state !== 'running') return; // rien n'est programmé tant que le son est bloqué
    const horizon = ctx.currentTime + 1.5;
    while (index < queue.length && queue[index].at < horizon) { if (queue[index].at >= ctx.currentTime - .1) render(queue[index]); index++; }
    if (index >= queue.length && songEnd < horizon) { song = (song + 1) % SONGS.length; load(Math.max(songEnd, ctx.currentTime)); }
  }
  async function start() {
    if (playing) return true;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      ctx = new Audio();
      master = ctx.createGain(); master.gain.value = volume;
      master.connect(ctx.destination);
      playing = true; heard = false;
      ctx.onstatechange = () => { if (ctx) { schedule(); emit(); } };
      load(ctx.currentTime + .1); schedule();
      timer = setInterval(schedule, 250);
      unlock();
      return true;
    } catch (err) { stop(); return false; }
  }
  function unlock() { if (playing && ctx.state !== 'running') ctx.resume().catch(() => {}); }
  function stop() {
    clearInterval(timer);
    if (ctx) ctx.onstatechange = null;
    if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
    ctx = null; playing = false;
    listeners.forEach(fn => fn(false, ''));
  }
  document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });

  return {
    start, stop, unlock,
    // Si le navigateur retient encore le son, le bouton le débloque au lieu de l'arrêter.
    toggle() {
      if (playing && !heard) { unlock(); return Promise.resolve(true); }
      return playing ? (stop(), Promise.resolve(true)) : start();
    },
    next() { this.select((song + 1) % SONGS.length); },
    select(i) { if (!SONGS[i]) return; const was = playing; if (was) stop(); song = i; start(); },
    get titles() { return SONGS.map(s => s.title); },
    get current() { return song; },
    setVolume(v) { volume = v; if (master) master.gain.value = v; },
    onChange: fn => listeners.push(fn),
    get playing() { return playing; }
  };
})();
