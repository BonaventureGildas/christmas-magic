/* Bruitages (ballons et feux d'artifice), synthétisés et indépendants de la musique. */
window.XM = window.XM || {};
XM.sfx = (() => {
  'use strict';
  const Audio = window.AudioContext || window.webkitAudioContext;
  const rand = (a, b) => a + Math.random() * (b - a);
  let ctx, out, noise, enabled = true, lastBoom = 0;

  function init() {
    if (ctx || !Audio) return;
    try {
      ctx = new Audio();
      out = ctx.createDynamicsCompressor(); // évite la saturation quand tout explose à la fois
      out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }
  // Rien n'est mis en attente tant que le navigateur bloque le son.
  const ready = () => enabled && ctx && ctx.state === 'running';

  // Un son : source → filtre → enveloppe → position gauche/droite.
  function voice(source, { at, len, peak, pan = 0, type, from, to }) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + .006);
    gain.gain.exponentialRampToValueAtTime(.0001, at + len);
    let node = source;
    if (type) {
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(from, at);
      filter.frequency.exponentialRampToValueAtTime(to, at + len);
      node = node.connect(filter);
    }
    node = node.connect(gain);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; node = node.connect(p); }
    node.connect(out);
  }
  function hiss(opts) {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    voice(s, opts);
    s.start(opts.at, rand(0, .5)); s.stop(opts.at + opts.len + .05);
  }
  function sweep(f1, f2, opts, wave = 'sine') {
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.setValueAtTime(f1, opts.at);
    o.frequency.exponentialRampToValueAtTime(f2, opts.at + opts.len);
    voice(o, opts);
    o.start(opts.at); o.stop(opts.at + opts.len + .05);
  }
  const side = x => Math.max(-.8, Math.min(.8, x * 2 - 1));

  return {
    unlock() { init(); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); },
    setEnabled(value) { enabled = value; },
    pop(x = .5) { // éclatement sec d'un ballon
      if (!ready()) return;
      const at = ctx.currentTime, pan = side(x);
      hiss({ at, len: .09, peak: .7, pan, type: 'bandpass', from: rand(1400, 2200), to: 700 });
      sweep(rand(380, 480), 90, { at, len: .11, peak: .4, pan });
    },
    whistle(x = .5) { // montée de la fusée
      if (!ready()) return;
      sweep(rand(500, 700), rand(1500, 1900), { at: ctx.currentTime, len: .7, peak: .035, pan: side(x) });
    },
    boom(x = .5) { // explosion, grondement et crépitements
      if (!ready() || ctx.currentTime - lastBoom < .12) return;
      lastBoom = ctx.currentTime;
      const at = ctx.currentTime, pan = side(x);
      hiss({ at, len: 1.4, peak: .55, pan, type: 'lowpass', from: rand(1800, 2600), to: 120 });
      sweep(rand(110, 140), 38, { at, len: .55, peak: .55, pan });
      for (let i = 0; i < 14; i++) hiss({ at: at + rand(.18, 1.1), len: .035, peak: rand(.05, .18), pan, type: 'highpass', from: 3500, to: 3000 });
    }
  };
})();
