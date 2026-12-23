---
name: immersive-web-design
description: Design and build striking websites, including working 3D models (GLB/GLTF), three.js and React Three Fiber scenes, particle effects, shaders, scroll-driven stories, draggable galleries, physics toys, photoreal landscapes, music visualisers, animated text and charts, and getting the site online. Use this whenever someone wants to make, redesign or polish a website, landing page, portfolio, product page or hero section, or mentions 3D on the web, three.js, WebGL, particles, a model viewer, scroll animation, parallax, GSAP, text effects, fonts, "make it look cool", "Awwwards style", or says a site looks boring, generic or AI-made, even if they don't name a library. Also use it to fix 3D or animation that is broken, black, slow or janky.
---

# Immersive web design

Build sites that look designed for one particular subject, with 3D and motion that work on a phone as well as on a fast desktop. The templates here have been run and checked, so start from one instead of writing three.js boilerplate from memory.

## Workflow

1. **Understand the subject.** Who is it for, what should they do on the page, what real content exists? If something essential is missing, ask one short question. Otherwise choose and say what you chose.
2. **Pick a direction** before writing code: one visual idea, a palette, a typeface, and one signature moment. Read `references/design-direction.md`.
3. **Pick the lightest technique that delivers the moment**, using the table below. One impressive thing done well beats five effects fighting each other.
4. **Build.** Copy the closest template, then replace its copy, colours, type and shapes. A template left recognisable is a failed design.
5. **Look at it.** Open it in a browser, at desktop width and at 375px. Scroll, drag, hover, tab through it, read the console. WebGL fails silently: a black canvas gives no error, so code that merely runs proves nothing.
6. **Check** against the list at the end.

## Which technique

| They want | Use | Start from |
|---|---|---|
| A 3D model people can turn | three.js + GLTFLoader | `assets/templates/model-viewer.html` |
| Same, with almost no code, or AR on phones | `<model-viewer>` | `references/3d-models.md` |
| Particles, dust, a shape made of dots | GPU points with a shader | `assets/templates/particle-hero.html` |
| Confetti, snow, simple floating dots | tsParticles or a small 2D canvas | `references/particles-and-shaders.md` |
| Product that comes apart, story told by scrolling | GSAP ScrollTrigger + Lenis + three.js | `assets/templates/scroll-story.html` |
| Endless wall of projects, cloth-like images | three.js planes with a bend shader | `assets/templates/drag-gallery.html` |
| An animated headline, counter or badge | `assets/text-effects.js`, no dependencies | `assets/templates/text-effects.html` |
| 3D in React or Next.js | React Three Fiber + drei | `assets/react/ModelStage.jsx`, `ParticleField.jsx` |
| Things that fall, stack and can be thrown | three.js + Rapier physics | `assets/templates/physics-playground.html` |
| Visuals that follow a song or the microphone | Web Audio analyser + instanced bars | `assets/templates/music-visualiser.html` |
| Photos that change like water, breaking glass, fire, paint, dust, a page, a dive or ink | Shaders, simulated waves, real shards | `assets/templates/image-effects.html` |
| A photoreal place as a hero: dunes, forest, winter, coast | Blender picture + depth map in a shader | `assets/templates/landscapes.html` |
| Flying through a world as you scroll, day to night | Camera path, textured terrain, Blender models | `assets/templates/fly-through.html` |
| Magnetic buttons, trail, spotlight, tilting cards | Plain JS and CSS, no libraries | `assets/templates/cursor-effects.html` |
| A working web page on a 3D screen | `THREE.HTMLTexture` + polyfill | `assets/templates/html-in-3d.html` |
| Hundreds of thousands of particles with physics | WebGPU compute, falls back to WebGL 2 | `assets/templates/webgpu-particles.html` |
| A real place or object, scanned | Gaussian splats with Spark | `references/gaussian-splats.md` |
| Moving colour background | One full-screen shader | `references/particles-and-shaders.md` |
| Ordinary UI motion | CSS first, then Motion (React) or anime.js | `references/scroll-and-motion.md` |
| Charts, globes, 3D bars | ECharts | `references/toolbox.md` |

If the site already uses a framework, stay in it. For a new page with no stack mentioned, make a single HTML file with an import map: it needs no build step and opens with a double click.

## Reference files

Read only what the task needs.

- `references/libraries.md`: every library with version, licence, when to use it, and which ones clash. Read before adding a dependency.
- `references/3d-models.md`: loading, lighting, framing, animating, shrinking and finding models, plus making realistic ones in Blender and why a scene is black.
- `references/landscapes.md`: realistic places, as a picture with depth or as real 3D. Read before building any scenery.
- `references/particles-and-shaders.md`: particle systems, morphing, cursor forces, backgrounds, post-processing.
- `references/scroll-and-motion.md`: GSAP, Lenis, CSS scroll timelines, springs, page transitions.
- `references/text-animations.md`: 18 text effects, with timings and how to pick.
- `references/ux-principles.md`: 58 interface rules with numbers. Read when building or reviewing anything people click, type into or wait on.
- `references/design-direction.md`: palettes, type, layout, avoiding the generic look, and 17 sites worth studying.
- `references/copywriting.md`: writing page copy that doesn't sound machine-made.
- `references/performance-accessibility.md`: budgets, phones, reduced motion, fallbacks. Read before finishing anything with a canvas.
- `references/webgpu.md`: when WebGPU is worth it, TSL shaders, compute particles, glow. Read before touching `three/webgpu`.
- `references/gaussian-splats.md`: capturing, shrinking and showing 3D scans.
- `references/publishing.md`: page head, link previews, icons, hosting, forms, search. Read when a site is about to go online.
- `references/toolbox.md`: component collections, charts, fonts, sounds, inspiration, and outside tools.

## Scripts

- `node scripts/serve.mjs [folder] [port]`: tiny local server. Needed once a page loads its own `.glb`, texture or JS module, because browsers block those on `file://`.
- `blender -b file.blend -P scripts/blender_bake.py -- --objects A,B --out x.glb`: turns Blender materials into a web-ready model.
- `blender -b file.blend -P scripts/blender_depth_photo.py -- --name x --out folder`: renders a place and its depth map for `landscapes.html`.
- `node scripts/check-versions.mjs`: compares pinned versions with npm and reports packages that don't accept the latest three.js. Run it if this skill is more than a few months old or an import fails.

## Things that go wrong most

- **Mismatched three.js.** Import `three` and `three/addons/` from the same version. Two copies cause odd `instanceof` failures and a "Multiple instances" warning.
- **`postprocessing` lags behind three.js.** Version 6.39.6 needs three below 0.188. Pin three to 0.187 when using it or `@react-three/postprocessing`, or use three's own `EffectComposer`.
- **Old API names.** `THREE.Clock` is deprecated (use `THREE.Timer`), and so is `PCFSoftShadowMap` (use `PCFShadowMap`). `outputEncoding` and `sRGBEncoding` are long gone (use `outputColorSpace`, `SRGBColorSpace`).
- **The canvas traps phone users.** OrbitControls sets `touch-action: none`, so a full-width viewer blocks scrolling. Set it to `pan-y` afterwards and turn zoom off.
- **Particles vanish at some angles.** If a shader moves the vertices, set `frustumCulled = false`.
- **Colours look washed out in custom shaders.** End the fragment shader with `#include <colorspace_fragment>`.
- **A web page on a 3D screen looks pale.** three 0.188 skips a colour step for `HTMLTexture`. Set `material.defines = { DECODE_VIDEO_TEXTURE: '' }`, as `html-in-3d.html` does.
- **Physics runs faster on fast screens.** Step the world in fixed 1/60 s slices, and move held objects by setting their velocity, never their position.
- **No sound.** Browsers block audio until a click. Create or resume the `AudioContext` inside the click handler.
- **`sampler.sample(p)` returns the sampler**, not the point. Read `p` on the next line.

## Before you call it done

- Looked at it in a browser on wide and phone widths, with a clean console.
- Text is readable over the canvas at every scroll position.
- The page makes sense with JavaScript or WebGL off. Real content lives in HTML, never only in the canvas.
- `prefers-reduced-motion` gives a still or nearly still version.
- Everything clickable works by keyboard and has a visible focus ring.
- The canvas stops rendering off screen, and pixel ratio is capped at 2.
- Models are compressed and credited if their licence asks for it.
- No placeholder text, no invented testimonials, numbers or client logos.
