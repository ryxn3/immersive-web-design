/* TextFX: 18 text effects, no dependencies. Plain script, so it also works from file://.
   <h1 data-fx="mask-rise">Hello</h1>  +  <script src="text-effects.js"></script>
   Options are data attributes: data-words="faster|better", data-to="Premium", data-image="photo.jpg", data-color="#f00"
   By hand: TextFX.play(el, 'odometer')   Pause every looping effect: TextFX.pause(true)
   Timings follow references/text-animations.md. */
(() => {
  const OUT = 'cubic-bezier(.16,1,.3,1)', IN = 'cubic-bezier(.7,0,.84,0)', INOUT = 'cubic-bezier(.65,0,.35,1)';
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const io = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2, eo = x => 1 - (1 - x) ** 4;
  let paused = false, uid = 0;
  const runs = new WeakMap(); // element -> { live, stops }

  const h = (cls, text, css) => { const e = document.createElement('span'); if (cls) e.className = cls; if (text != null) e.textContent = text; if (css) e.style.cssText = css; return e; };
  const s = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids); return e; };
  const anim = (e, frames, o) => e.animate(frames, { fill: 'both', ...o });

  // Letters are inline-blocks, which would allow line breaks inside words, so each word gets a nowrap box.
  function letters(vis, text) {
    const out = [];
    text.split(/(\s+)/).forEach(w => {
      if (!w.trim()) return vis.append(w);
      const box = h('fx-word'); for (const c of w) { const l = h('fx-l', c); box.append(l); out.push(l); } vis.append(box);
    });
    return out;
  }
  // Frame loop that stops off screen, when paused, and when the effect is replaced.
  function loop(run, el, fn) {
    let id = 0, last = 0, t = 0, seen = false;
    const step = now => { id = requestAnimationFrame(step); const dt = Math.min(now - (last || now), 50); last = now; if (!paused) fn(t += dt, dt); };
    const ob = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(id); last = 0; if (seen) id = requestAnimationFrame(step); });
    ob.observe(el); run.stops.push(() => { ob.disconnect(); cancelAnimationFrame(id); });
  }

  const FX = {
    'split-flap'(vis, text, o, run) {
      const abc = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', up = text.toUpperCase();
      const start = i => (abc.length + abc.indexOf(up[i]) - 5 - i % 20) % abc.length;
      [...up].forEach(async (target, i) => {
        const tile = h('fx-flap'); vis.append(tile);
        const [top, bot, a, b] = ['t', 'b', 't', 'b'].map((k, n) => { const e = h('fx-half fx-' + k + (n > 1 ? ' fx-turn' : '')); e.append(h('', ' ')); tile.append(e); return e; });
        const set = (e, c) => { e.firstChild.textContent = c; };
        if (!abc.includes(target)) { [top, bot].forEach(e => set(e, target)); a.remove(); b.remove(); return; }
        let k = start(i); [top, bot, a].forEach(e => set(e, abc[k])); b.style.visibility = 'hidden';
        while (abc[k] !== target && run.live) {
          const next = abc[k = (k + 1) % abc.length];
          set(top, next); set(b, next); b.style.visibility = 'hidden';
          await anim(a, [{ transform: 'rotateX(0)', filter: 'brightness(1)' }, { transform: 'rotateX(-90deg)', filter: 'brightness(.1)' }], { duration: 27, easing: 'ease-in' }).finished;
          b.style.visibility = '';
          await anim(b, [{ transform: 'rotateX(90deg)', filter: 'brightness(.1)' }, { transform: 'rotateX(0)', filter: 'brightness(1)' }], { duration: 27, easing: 'ease-out' }).finished;
          set(bot, next); set(a, next); a.getAnimations().forEach(x => x.cancel());
        }
      });
    },
    async 'typewriter'(vis, text, o, run) {
      const ls = letters(vis, text), caret = h('fx-caret'); ls.forEach(l => { l.style.opacity = 0; });
      vis.prepend(caret);
      for (const l of ls) {
        if (!run.live) return;
        anim(l, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 110, easing: OUT });
        l.after(caret); await wait(/[.,!?;:]/.test(l.textContent) ? 150 : 40 + Math.random() * 20);
      }
      caret.classList.add('fx-blink');
    },
    'scramble'(vis, text, o, run) {
      const noise = '!<>-_/[]{}=+*^?#%&01', ls = letters(vis, text), real = ls.map(l => l.textContent);
      ls.forEach(l => { l.style.width = l.getBoundingClientRect().width + 'px'; l.style.textAlign = 'center'; l.style.whiteSpace = 'nowrap'; l.textContent = '\u00a0'; });
      let t0, id; const step = now => {
        t0 ??= now; if (!run.live) return; let busy = false; const beat = Math.floor((now - t0) / 45);
        ls.forEach((l, i) => {
          if (l.done) return; busy = true; const t = now - t0;
          if (t > 420 + i * 85) { l.done = true; l.textContent = real[i]; anim(l, [{ color: 'var(--fx)', textShadow: '0 0 18px var(--fx)', transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 220, easing: OUT, fill: 'none' }); }
          else if (t > i * 30 && l.beat !== beat) { l.beat = beat; l.textContent = noise[Math.random() * noise.length | 0]; }
        });
        if (busy) id = requestAnimationFrame(step); else ls.forEach(l => { l.style.width = ''; });
      }; id = requestAnimationFrame(step);
    },
    'mask-rise'(vis, text) {
      const ls = letters(vis, text); vis.querySelectorAll('.fx-word').forEach(w => w.classList.add('fx-mask'));
      ls.forEach((l, i) => { l.style.transformOrigin = '0 100%'; anim(l, [{ transform: 'translateY(115%) rotate(9deg)' }, { transform: 'none' }], { duration: 620, delay: i * 32, easing: OUT }); });
    },
    'gradient-flow'(vis, text, o, run) {
      const a = h('fx-flow', text), glow = h('fx-flow fx-glow', text); vis.classList.add('fx-rel'); vis.append(glow, a);
      const c = (o.colors || '#ff5c39|#ffb238|#2fa8a0|#3f6bff').split('|');
      [a, glow].forEach(e => { e.style.backgroundImage = `linear-gradient(90deg,${[...c, c[0]].join()})`; });
      loop(run, vis, t => { const x = `${-(t / 6000 % 1) * 200}% 0`; a.style.backgroundPosition = glow.style.backgroundPosition = x; });
    },
    'word-stagger'(vis, text, o) {
      const words = text.split(/\s+/); let last;
      words.forEach((w, i) => { last = h('fx-word fx-rel'); last.append(h('', w, 'position:relative;z-index:1;display:inline-block')); vis.append(last, ' ');
        anim(last.firstChild, [{ transform: 'translateY(-60px)', filter: 'blur(16px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 520, delay: i * 140, easing: OUT }); });
      const bar = h('fx-bar'); last.prepend(bar);
      anim(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 360, delay: words.length * 140 + 380, easing: INOUT });
    },
    'variable-weight'(vis, text, o, run) { // needs a variable font
      const ls = letters(vis, text), lo = +(o.min || 200), hi = +(o.max || 800);
      vis.style.display = 'inline-block'; vis.style.minWidth = vis.offsetWidth + 'px';
      loop(run, vis, t => ls.forEach((l, i) => { l.style.fontVariationSettings = `"wght" ${Math.round(lo + (hi - lo) * (.5 + .5 * Math.cos(t / 1400 * 6.283 - i * .6)))}`; }));
    },
    'marker'(vis, text) {
      const w = h('fx-word fx-rel'), svg = s('svg', { viewBox: '0 0 300 60', preserveAspectRatio: 'none', class: 'fx-marker' },
        s('path', { d: 'M6 9 L88 6 L190 9 L294 5 L289 17 L297 28 L290 41 L295 53 L180 56 L70 53 L4 57 L10 43 L2 31 L9 19Z', fill: 'var(--fx)' }),
        s('path', { d: 'M4 57 L70 53 L180 56 L295 53 L293 46 L180 49 L70 46 L8 49Z', fill: '#0002' }));
      w.append(svg, h('', text, 'position:relative')); vis.append(w);
      anim(svg, [{ clipPath: 'inset(-5% 100% -5% 0)' }, { clipPath: 'inset(-5% 0 -5% 0)' }], { duration: 700, easing: INOUT });
    },
    'odometer'(vis, text) {
      const n = (text.match(/\d/g) || []).length; let k = 0; vis.classList.add('fx-num');
      for (const c of text) {
        if (!/\d/.test(c)) { vis.append(h('', c)); continue; }
        const turns = Math.min(k, 5), col = h('fx-col'), strip = h('fx-strip'); 
        for (let i = 0; i <= turns * 10 + +c; i++) strip.append(h('', i % 10));
        col.append(strip); vis.append(col);
        anim(strip, [{ transform: 'translateY(0)' }, { transform: `translateY(${-(turns * 10 + +c) * 1.2}em)` }], { duration: 800, delay: k * 70, easing: OUT }); k++;
      }
    },
    async 'rotating-word'(vis, text, o, run) {
      const words = [text, ...(o.words || 'better|today').split('|')], slot = h('fx-slot'); let i = 0, cur = h('fx-rot', words[0]); slot.append(cur); vis.append(slot);
      slot.style.width = cur.offsetWidth + 'px';
      while (run.live) {
        await wait(1700); if (!run.live || !slot.isConnected) return; if (paused || !slot.checkVisibility()) continue;
        const old = cur; cur = h('fx-rot', words[i = (i + 1) % words.length]); slot.append(cur);
        const p = { duration: 350, easing: INOUT }; // width is animated on purpose: one tiny box, so the words before it stay put
        anim(slot, [{ width: old.offsetWidth + 'px' }, { width: cur.offsetWidth + 'px' }], p); 
        anim(old, [{ transform: 'none' }, { transform: 'translateY(-110%)' }], p); await anim(cur, [{ transform: 'translateY(110%)' }, { transform: 'none' }], p).finished; old.remove();
      }
    },
    'scroll-reveal'(vis, text, o, run) {
      const ws = text.split(/\s+/).map(w => { const e = h('', w, 'opacity:.16'); vis.append(e, ' '); return e; });
      const upd = () => { const b = vis.getBoundingClientRect(), p = (innerHeight * .85 - b.top) / (innerHeight * .5 + b.height); ws.forEach((w, i) => { w.style.opacity = Math.min(1, Math.max(.16, .16 + (p * (ws.length + 3) - i) / 3 * .84)); }); };
      vis.style.display = 'block'; addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
      run.stops.push(() => { removeEventListener('scroll', upd); removeEventListener('resize', upd); });
    },
    'outline-fill'(vis, text, o, run) {
      const id = 'fx' + ++uid, t = s('text', { x: 0, y: 0 }, text), clip = t.cloneNode(true), wave = s('path', { fill: 'var(--fx)', 'clip-path': `url(#${id})` });
      t.setAttribute('class', 'fx-line'); const svg = s('svg', { class: 'fx-svg' }, s('clipPath', { id }, clip), wave, t); vis.append(svg);
      const b = t.getBBox(), pad = 3; svg.setAttribute('viewBox', `${b.x - pad} ${b.y} ${b.width + pad * 2} ${b.height}`); svg.setAttribute('width', b.width + pad * 2); svg.setAttribute('height', b.height);
      loop(run, vis, ms => {
        const p = io(Math.min(ms / 900, 1)), y = b.y + b.height + 14 - (b.height + 28) * p; if (p === 1 && run.full) return; run.full = p === 1;
        let d = `M${b.x - 5} ${b.y + b.height + 20}`; for (let x = -5; x <= b.width + 5; x += 6) d += `L${b.x + x} ${y + Math.sin(x / 28 + ms / 130) * 12}`; wave.setAttribute('d', d + `L${b.x + b.width + 5} ${b.y + b.height + 20}Z`);
      });
    },
    'glitch'(vis, text, o, run) {
      vis.classList.add('fx-rel', 'fx-glitch'); const mk = c => { const e = h('fx-copy', text); if (c) e.style.color = c; vis.append(e); return e; };
      const red = mk('#ff2b4a'), cyan = mk('#19e3ff'); vis.append(h('', text, 'position:relative')); const bands = [mk(), mk(), mk()]; let next = 0;
      const R = n => (Math.random() * 2 - 1) * n;
      // bursts of 400 ms every 2.6 s; no full-screen flashing, and never more than 3 flashes a second
      loop(run, vis, t => { if (t < next) return; const on = t % 2600 < 400; next = t + (on ? 140 : 50);
        red.style.transform = `translate(${on ? R(14) : -2}px,${on ? R(4) : 0}px)`; cyan.style.transform = `translate(${on ? R(14) : 2}px,${on ? R(4) : 0}px)`;
        bands.forEach(b => { const y = Math.random() * 85; b.style.visibility = on ? '' : 'hidden'; b.style.clipPath = `inset(${y}% 0 ${100 - y - 9}% 0)`; b.style.transform = `translateX(${R(32)}px)`; }); });
    },
    'text-path'(vis, text, o, run) {
      const id = 'fx' + ++uid, r = 78, len = (2 * Math.PI * r).toFixed(1), g = s('g', {}, s('text', { class: 'fx-ring' }, s('textPath', { href: '#' + id, textLength: len, lengthAdjust: 'spacing' }, (text + ' \u00b7 ').repeat(2))));
      vis.append(s('svg', { viewBox: '-100 -100 200 200', class: 'fx-badge' }, s('defs', {}, s('path', { id, d: `M0 ${-r}A${r} ${r} 0 1 1 -.01 ${-r}` })), g,
        s('circle', { r: 48, fill: 'var(--fx)' }), s('path', { d: 'M-15 15L15 -15M-8 -15H15V8', stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })));
      loop(run, vis, t => g.setAttribute('transform', `rotate(${t / 10000 * 360 % 360})`));
    },
    'squiggle'(vis, text, o, run) {
      const w = h('fx-word fx-rel', text), p = s('path', { fill: 'none', stroke: 'var(--fx)', 'stroke-width': 7, 'stroke-linecap': 'round', pathLength: 1 }), svg = s('svg', { class: 'fx-under' }, p); w.append(svg); vis.append(w);
      const W = w.offsetWidth; svg.setAttribute('viewBox', `0 0 ${W} 28`);
      const draw = ph => { let d = ''; for (let x = 4; x <= W - 4; x += 5) d += (d ? 'L' : 'M') + x + ' ' + (14 + Math.sin(x / 110 * 6.283 + ph) * 8).toFixed(1); p.setAttribute('d', d); };
      draw(0); p.style.strokeDasharray = 1; anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 600, easing: INOUT, fill: 'backwards' }).finished.then(() => { p.style.strokeDasharray = 'none'; loop(run, vis, t => draw(t / 450)); }).catch(() => {});
    },
    'extrude'(vis, text, o, run) { // text-shadow repaints, so use it on one short headline, not on paragraphs
      const e = h('fx-word fx-3d', text); vis.append(e);
      loop(run, vis, t => { const depth = eo(Math.min(t / 600, 1)), a = (90 + Math.sin(t / 1800) * 35) * Math.PI / 180, k = depth * 1.1;
        e.style.textShadow = Array.from({ length: 24 }, (_, i) => `${(Math.cos(a) * k * (i + 1)).toFixed(1)}px ${(Math.sin(a) * k * (i + 1)).toFixed(1)}px 0 color-mix(in oklab,var(--fx) ${96 - i * 2}%,#000)`).join(); });
    },
    'text-mask'(vis, text, o, run) {
      const img = o.image ? `url("${CSS.escape(o.image).replace(/\\([./:_-])/g, '$1')}")` : 'conic-gradient(from 40deg at 30% 60%,#17364a,#e2703a,#f2c57c,#3f7d6b,#17364a)';
      const e = h('fx-word fx-photo', text); e.style.backgroundImage = img; vis.append(e);
      loop(run, vis, t => { e.style.backgroundPosition = `${50 + Math.sin(t / 4000) * 45}% ${50 + Math.cos(t / 5200) * 45}%`; });
      const box = vis.closest('[data-fx-dive]'); // optional: click the box to dive through the letters into the picture
      if (box) { const full = h('fx-full'); full.style.backgroundImage = img; box.append(full); let open = false;
        const go = () => { open = !open; const p = { duration: open ? 600 : 300, easing: open ? IN : OUT }; anim(e, open ? [{ transform: 'none' }, { transform: 'scale(9)' }] : [{ transform: 'scale(9)' }, { transform: 'none' }], p); anim(full, open ? [{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], p); };
        box.addEventListener('click', go); run.stops.push(() => { box.removeEventListener('click', go); full.remove(); }); }
    },
    'strike-replace'(vis, text, o) {
      const box = h('fx-word fx-rel'), old = h('fx-old', text), line = h('fx-strike'), neu = h('fx-gold', o.to || 'Premium'); old.append(line); box.append(old, neu); vis.append(box); box.style.minWidth = old.offsetWidth + 'px';
      anim(line, [{ transform: 'rotate(-3deg) scaleX(0)' }, { transform: 'rotate(-3deg) scaleX(1)' }], { duration: 350, delay: 250, easing: INOUT });
      anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-85%) scale(.55)', opacity: .6 }], { duration: 450, delay: 750, easing: INOUT });
      anim(neu, [{ transform: 'translateY(45%)', filter: 'blur(10px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 450, delay: 850, easing: OUT });
      anim(neu, [{ backgroundPosition: '130% 0,0 0' }, { backgroundPosition: '-60% 0,0 0' }], { duration: 800, delay: 1350, easing: INOUT });
    },
  };

  const FINAL = { 'strike-replace': (t, o) => o.to || 'Premium' };
  function play(el, name = el.dataset.fx) {
    if (!FX[name]) throw new Error(`TextFX: no effect called "${name}". Try: ${Object.keys(FX).join(', ')}`);
    const text = el.fxText ??= el.textContent.trim().replace(/\s+/g, ' ');
    const prev = runs.get(el); if (prev) { prev.live = false; prev.stops.forEach(f => f()); }
    const o = el.dataset, run = { live: true, stops: [] }; runs.set(el, run);
    if (o.color) el.style.setProperty('--fx', o.color);
    if (reduced()) { el.textContent = FINAL[name]?.(text, o) ?? text; el.style.visibility = 'visible'; return; }
    // Real text once for screen readers, animated pieces hidden from them.
    const vis = h('fx-vis fx-is-' + name); vis.setAttribute('aria-hidden', 'true');
    el.replaceChildren(h('fx-sr', FINAL[name] ? `${text}, now ${FINAL[name](text, o)}` : text), vis);
    el.style.visibility = 'visible'; FX[name](vis, text, o, run);
  }

  const css = `
[data-fx]{--fx:#ff5c39}.js-fx [data-fx]{visibility:hidden}
.fx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.fx-word{display:inline-block;white-space:nowrap}.fx-l{display:inline-block}.fx-rel{position:relative;display:inline-block}
.fx-mask{overflow:hidden;padding:.12em .06em .18em;margin:-.12em -.06em -.18em;vertical-align:bottom}
.fx-is-split-flap{display:inline-flex;flex-wrap:wrap;gap:.07em;font-family:ui-monospace,Consolas,monospace;font-weight:700}
.fx-flap{position:relative;width:.82em;height:1.25em;perspective:420px;color:#f4efe2}
.fx-half{position:absolute;left:0;right:0;height:calc(50% - 1.5px);overflow:hidden;background:#24272b;text-align:center}
.fx-half span{position:absolute;inset:0 0 auto;height:1.25em;line-height:1.25em;white-space:pre}
.fx-t{top:0;border-radius:.09em .09em 0 0;transform-origin:50% calc(100% + 1.5px)}.fx-b{bottom:0;border-radius:0 0 .09em .09em;transform-origin:50% -1.5px}.fx-b span{inset:auto 0 0}.fx-turn{backface-visibility:hidden}
.fx-caret{display:inline-block;width:0;height:1em;vertical-align:-.12em;position:relative}.fx-caret::after{content:"";position:absolute;left:.05em;width:.07em;height:100%;background:var(--fx)}.fx-blink{animation:fx-blink .52s steps(2,jump-none) 8}@keyframes fx-blink{from{opacity:1}to{opacity:0}}
.fx-flow{background-size:200% 100%;background-clip:text;-webkit-background-clip:text;color:transparent;position:relative}.fx-glow{position:absolute;inset:0;filter:blur(28px);opacity:.5}
.fx-bar{position:absolute;inset:.08em -.12em;background:var(--fx);transform-origin:0 50%;border-radius:.05em}
.fx-marker{position:absolute;left:-.15em;top:.08em;width:calc(100% + .3em);height:1em;rotate:-1.5deg;overflow:visible;mix-blend-mode:multiply}
.fx-num{font-variant-numeric:tabular-nums;display:inline-flex;line-height:1.2}.fx-col{display:inline-block;height:1.2em;overflow:hidden;mask-image:linear-gradient(#0000,#000 16%,#000 84%,#0000)}.fx-strip,.fx-strip span{display:block}.fx-strip span{height:1.2em}
.fx-slot{display:inline-block;position:relative;height:1.2em;line-height:1.2;overflow:hidden;vertical-align:bottom;color:var(--fx)}.fx-rot{position:absolute;left:0;top:0;white-space:nowrap}
.fx-svg{display:inline-block;overflow:visible;max-width:100%;height:auto;vertical-align:bottom}.fx-svg text{font:inherit;letter-spacing:inherit}.fx-line{fill:none;stroke:currentColor;stroke-width:2}
.fx-copy{position:absolute;left:0;top:0;white-space:nowrap}
.fx-badge{width:11rem;display:block}.fx-ring{font-size:15px;font-weight:600;fill:currentColor;letter-spacing:.02em}.fx-badge circle{transition:transform .25s ${OUT}}.fx-badge:hover circle{transform:scale(1.06)}
.fx-under{position:absolute;left:0;bottom:-.32em;width:100%;height:28px;overflow:visible}
.fx-3d{-webkit-text-stroke:1px #0004}
.fx-photo{background-size:260% 260%;background-clip:text;-webkit-background-clip:text;color:transparent;font-weight:900}.fx-full{position:absolute;inset:0;opacity:0;background-size:cover;pointer-events:none}[data-fx-dive]{position:relative;overflow:hidden;cursor:pointer}
.fx-old{position:absolute;left:0;top:0;transform-origin:0 100%}.fx-strike{position:absolute;left:-.05em;right:-.05em;top:52%;height:.11em;background:#d8281c;transform-origin:0 50%}
.fx-gold{display:inline-block;background-image:linear-gradient(105deg,#fff0 40%,#fffd 50%,#fff0 60%),linear-gradient(#fbeeb0,#d9a93a 42%,#8a5a12 55%,#e0b54c 72%,#f9e59a);background-size:60% 100%,100% 100%;background-repeat:no-repeat;background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-stroke:.6px #6b4510}
`;
  document.head.prepend(Object.assign(document.createElement('style'), { textContent: css }));
  document.documentElement.classList.add('js-fx'); // hidden only once this script has run, so no-JS visitors see the text

  const start = async () => {
    await Promise.race([document.fonts.ready, wait(1500)]); // several effects measure glyphs
    const ob = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ob.unobserve(e.target); play(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-fx]').forEach(e => ob.observe(e));
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
  window.TextFX = { play, pause: v => { paused = v; }, names: Object.keys(FX) };
})();
