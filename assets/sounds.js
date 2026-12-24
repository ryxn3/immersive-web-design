/* Sounds: plays the 153 effects in sounds/. No dependencies, plain script.
   <button data-sound="click-soft">        on click          <a data-sound-hover="hover-tick">     when pointed at (mouse only)
   <h2 data-sound-view="boom-short">       once, when it scrolls into view
   <section data-sound-loop="waves">       plays softly while the section is on screen
   <button data-sound-toggle>Sound</button>  turns everything on or off and remembers it. Always give people this button.
   Options: data-volume=".5"   By hand: Sounds.play('whoosh', { volume: .6, rate: 1.1, pan: -.4 })   const r = Sounds.loop('rain'); r.stop()
   Browsers keep pages silent until the first click or key press, so nothing can play before that. */
(() => {
  const here = document.currentScript?.src ?? '', CDN = 'https://cdn.jsdelivr.net/gh/ryxn3/immersive-web-design@main/assets/sounds/';
  let base = here && !here.startsWith('file:') ? new URL('sounds/', here).href : CDN, ctx, out, on = localStorage.getItem('sounds') !== 'off'; // file:// pages may not fetch, so they use the CDN copy
  const files = new Map(), last = new Map(), loops = new Set();
  const start = () => { if (!ctx) { ctx = new AudioContext(); const lim = ctx.createDynamicsCompressor(); Object.assign(lim.threshold, { value: -8 }); lim.ratio.value = 8; lim.release.value = .15; out = ctx.createGain(); out.gain.value = on ? 1 : 0; out.connect(lim).connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  const load = name => { if (!files.has(name)) files.set(name, fetch(base + name + '.mp3').then(r => { if (!r.ok) throw Error(`Sounds: "${name}" was not found`); return r.arrayBuffer(); }).then(b => start().decodeAudioData(b)).catch(e => { files.delete(name); throw e; })); return files.get(name); };
  async function play(name, { volume = 1, rate = 1, pan = 0, vary = .03 } = {}) {
    if (!on || !navigator.userActivation?.hasBeenActive && navigator.userActivation) return; const now = performance.now(); if (now - (last.get(name) ?? 0) < 45) return; last.set(name, now); // no machine-gun effect
    const buf = await load(name); if (performance.now() - now > 400) return; // too late to belong to the action
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = buf; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = volume; p.pan.value = pan; s.connect(g).connect(p).connect(out); s.start(); return s; // a tiny pitch change keeps repeats from sounding robotic
  }
  // Loops overlap their own end and start by a second, because MP3 files carry a short silence that a plain loop would reveal.
  function loop(name, { volume = .5, fade = 1.2 } = {}) {
    start(); const g = ctx.createGain(); g.gain.value = 0; g.connect(out); let dead = false, timer; const live = { stop() { if (dead) return; dead = true; clearTimeout(timer); loops.delete(live); g.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); setTimeout(() => g.disconnect(), fade * 2000); }, set volume(v) { g.gain.setTargetAtTime(v, ctx.currentTime, .1); } }; loops.add(live);
    load(name).then(buf => { const x = 1, up = new Float32Array(32).map((_, i) => Math.sin(i / 31 * Math.PI / 2)), down = up.slice().reverse(); let at = ctx.currentTime + .05;
      const next = () => { if (dead) return; const s = ctx.createBufferSource(), e = ctx.createGain(), len = buf.duration - .06; s.buffer = buf; s.connect(e).connect(g); e.gain.setValueCurveAtTime(up, at, x); e.gain.setValueCurveAtTime(down, at + len - x, x - .01); s.start(at, .05); s.stop(at + len); at += len - x; timer = setTimeout(next, Math.max(0, (at - ctx.currentTime - 1.5) * 1000)); };
      next(); g.gain.setTargetAtTime(volume, ctx.currentTime, fade / 3); }).catch(console.error); return live;
  }
  function mute(v) { on = !v; localStorage.setItem('sounds', on ? 'on' : 'off'); if (ctx) out.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05); paint(); }
  const paint = () => document.querySelectorAll('[data-sound-toggle]').forEach(b => b.setAttribute('aria-pressed', on)), vol = el => ({ volume: +(el.dataset.volume ?? 1) }), quiet = e => console.warn(e.message);
  function scan(root = document) {
    paint(); const seen = new IntersectionObserver(es => es.forEach(e => { const el = e.target, L = el.dataset.soundLoop; if (el.dataset.soundView && e.isIntersecting) { play(el.dataset.soundView, vol(el))?.catch(quiet); if (!L) seen.unobserve(el); delete el.dataset.soundView; } if (L) { el._near = e.isIntersecting; hum(el); } }), { threshold: .35 });
    root.querySelectorAll('[data-sound-view],[data-sound-loop]').forEach(el => seen.observe(el)); root.querySelectorAll('[data-sound],[data-sound-hover]').forEach(el => [el.dataset.sound, el.dataset.soundHover].forEach(n => n && wanted.add(n)));
  }
  const wanted = new Set(), hum = el => { if (el._near && ctx && !el._hum) el._hum = loop(el.dataset.soundLoop, { volume: +(el.dataset.volume ?? .35) }); else if (!el._near && el._hum) { el._hum.stop(); el._hum = null; } };
  addEventListener('pointerdown', first, true); addEventListener('keydown', first, true); // the first touch wakes the sound and fetches what the page will need
  function first() { start(); wanted.forEach(n => load(n).catch(quiet)); document.querySelectorAll('[data-sound-loop]').forEach(hum); removeEventListener('pointerdown', first, true); removeEventListener('keydown', first, true); }
  document.addEventListener('click', e => { const t = e.target.closest?.('[data-sound-toggle]'); if (t) mute(on); const el = e.target.closest?.('[data-sound]'); if (el) play(el.dataset.sound, vol(el)).catch(quiet); });
  document.addEventListener('pointerover', e => { const el = e.target.closest?.('[data-sound-hover]'); if (el && e.pointerType === 'mouse' && !el.contains(e.relatedTarget)) play(el.dataset.soundHover, vol(el)).catch(quiet); });
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  window.Sounds = { play, loop, mute, load, scan, get on() { return on; }, get context() { return start(); }, set base(v) { base = v; } };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => scan()) : scan();
})();
