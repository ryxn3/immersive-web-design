# Libraries

Versions and licences were read from npm on 2026-12-23. `scripts/check-versions.mjs` compares the main ones with today.

## Contents
1. Picking a set 2. 3D 3. Particles and shaders 4. Motion and scroll 5. UI pieces 6. Charts 7. Sound 8. Physics 9. Frameworks 10. Loading from a CDN 11. Known clashes

## 1. Picking a set

- **One page, no build:** three + GSAP + Lenis through an import map.
- **React or Next.js:** three + @react-three/fiber + @react-three/drei, with motion for the UI.
- **No 3D:** often no library. CSS transitions, scroll timelines and View Transitions cover a lot.

Use one animation library per page. GSAP and Motion both writing to the same element's transform will fight.

## 2. 3D

| Package | Version | Licence | Use it for |
|---|---|---|---|
| three | 0.188.0 | MIT | The default for 3D on the web |
| @react-three/fiber | 9.8.2 | MIT | three.js as React components. Needs React 19 (below 19.4) |
| @react-three/drei | 10.7.9 | MIT | Ready helpers for fiber: environment, controls, bounds, text, scroll |
| @google/model-viewer | 4.4.0 | Apache-2.0 | One HTML tag that shows a model, with AR on phones |
| @splinetool/runtime | 2.0.259 | none stated on npm | Showing scenes made in the Spline editor. Heavy, check their terms |
| babylonjs | 9.40.0 | Apache-2.0 | Full engine with physics, GUI and inspector. Good for games |
| @babylonjs/core | 9.40.0 | Apache-2.0 | The same engine in pieces, so a page only loads what it uses |
| playcanvas | 2.25.0 | MIT | Game engine with an online editor. Good on phones |
| aframe | 1.8.0 | MIT | 3D and VR written as HTML tags. Quick for headsets |
| zdog | 1.1.3 | MIT | Round, flat-coloured pseudo 3D. No release since 2022 |
| ogl | 1.0.11 | Unlicense | Very small WebGL layer when one shader is all you need |
| three-mesh-bvh | 0.10.1 | MIT | Fast raycasting on heavy models |
| troika-three-text | 0.54.0 | MIT | Sharp text inside a 3D scene |
| @sparkjsdev/spark | 2.4.0 | MIT | Gaussian splats (scanned real places) in three.js |
| three-html-render | 0.2.1 | MIT | Lets `THREE.HTMLTexture` work in browsers without HTML-in-canvas |
| globe.gl | 2.46.2 | MIT | Data on a globe |
| cobe | 2.2.1 | MIT | Tiny decorative globe |
| maath | 0.10.8 | MIT | Damping, easing and random-point helpers |
| lil-gui | 0.21.0 | MIT | Sliders for tuning values while you design. Remove before launch |
| stats-gl | 4.2.3 | MIT | Frame-rate and GPU time readout |
| detect-gpu | 5.0.70 | MIT | Guessing a device's GPU tier |

## 3. Particles and shaders

| Package | Version | Licence | Use it for |
|---|---|---|---|
| three `Points` + shader | with three | MIT | Large counts, morphs, cursor forces. See the template |
| three `WebGPURenderer` + TSL | with three | MIT | Compute particles and node shaders. See `webgpu.md` |
| three.quarks | 0.18.0 | MIT | Fire, smoke, sparks, trails inside a three.js scene |
| @tsparticles/slim | 4.6.0 | MIT | Configurable 2D particles: snow, confetti, links |
| @paper-design/shaders | 0.0.84 | Apache-2.0 | Ready backgrounds. Still 0.0.x, so pin the exact version |
| @shadergradient/react | 2.4.20 | MIT | Moving 3D gradients in React |
| pixi.js | 8.24.0 | MIT | Fast 2D: sprites, filters, thousands of images |
| postprocessing | 6.39.6 | Zlib | Merged effects such as bloom and depth of field. Needs three below 0.188 |
| @react-three/postprocessing | 3.2.2 | MIT | The same for React |
| vanta | 0.5.24 | MIT | Animated backgrounds. No release since 2022 and seen on many sites, `backgrounds.js` is fresher |
| p5 | 2.4.0 | LGPL-2.1 | Sketches and generative art |

Skip `vanta` and `curtainsjs` for new work. They have had no release since 2022 and 2024.

## 4. Motion and scroll

| Package | Version | Licence | Use it for |
|---|---|---|---|
| gsap | 3.15.1 | GSAP standard licence, free of charge | Timelines, ScrollTrigger, SplitText, MorphSVG, Flip, Draggable. All plugins are in the package |
| lenis | 1.3.32 | MIT | Smooth scroll that keeps native scrolling, sticky and anchors |
| motion | 15.0.3 | MIT | React animation: springs, layout, exit. Formerly Framer Motion |
| animejs | 5.1.0 | MIT | Small framework-free timelines, SVG, draggable, scroll |
| @lottiefiles/dotlottie-web | 0.85.0 | MIT | Playing After Effects animations |
| @rive-app/canvas | 2.61.0 | MIT | Interactive animations with states, made in Rive |
| @react-spring/web | 10.1.2 | MIT | Spring movement for React |
| locomotive-scroll | 5.1.2 | MIT | Smooth scroll with parallax attributes, built on Lenis |
| swup | 4.10.0 | MIT | Page transitions for normal multi-page sites. The browser's own View Transitions often do the job, see `design-techniques.md` |
| @barba/core | 2.10.3 | MIT | The same, older, usually paired with GSAP |
| lottie-web | 5.13.0 | MIT | Older Lottie player. Prefer dotlottie-web, whose files are smaller |
| splitting | 1.1.0 | MIT | Splits text into letters for CSS. GSAP SplitText does more |
| aos | 2.3.4 | MIT | Fade in on scroll. No release since 2022, and CSS scroll animation replaces it |
| typed.js | 3.0.0 | GPL-3.0 | Typing text. The licence doesn't suit closed projects, `text-effects.js` has the same effect |
| fullpage.js | 4.0.41 | GPL-3.0 or paid | Full-screen snapping. CSS `scroll-snap` does it for free |
| @theatre/core | 0.7.2 | Apache-2.0 | Visual timeline editor. No release since 2024 |

The GSAP licence is not MIT. It is free on commercial sites, but read it before building a competing animation tool: https://gsap.com/standard-license

motion and animejs had major releases recently. Read their current docs instead of relying on remembered syntax.

## 5. UI pieces

`photoswipe` 5.4.4 (MIT, picture viewer with pinch zoom), `embla-carousel` 8.6.0 (MIT, small carousel), `swiper` 14.5.0 (MIT, feature-heavy carousel), `@floating-ui/react` 0.27.20 (MIT, menus and tooltips), `sonner` 2.0.8 (MIT, toasts), `vaul` 1.1.2 (MIT, bottom sheet, no release since 2024), `@number-flow/react` 0.6.2 (MIT, rolling numbers).

## 6. Charts

`echarts` 6.1.0 (Apache-2.0), `echarts-gl` 2.1.0 (MIT, 3D bars and globes for ECharts), `d3` 7.9.2 (ISC, custom work).

## 7. Sound

`howler` 2.2.4 (MIT, plays files reliably), `tone` 15.1.22 (MIT, synthesises sound). A few clicks need neither: `new Audio('click.mp3').play()` inside a click handler is enough.

## 8. Physics

`@dimforge/rapier3d-compat` 0.21.0 (Apache-2.0, 3D, the default, see `physics-playground.html`), `@react-three/rapier` 2.2.0 (React), `matter-js` 0.20.0 (MIT, 2D, good for falling tags and stickers). `cannon-es` has had no release since 2022.

## 9. Frameworks

`vite` 8.4.5 for apps and single pages, `astro` 7.5.3 for content sites with a few interactive islands, `next` 16.5.3 when a React site needs a server, `tailwindcss` 4.3.5 if the project already uses it.

## 10. Loading from a CDN

```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/",
  "gsap": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/index.js",
  "gsap/": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/",
  "lenis": "https://cdn.jsdelivr.net/npm/lenis@1.3.32/dist/lenis.mjs"
} }
</script>
```

The import map goes before the first module script. Always pin exact versions: `@latest` breaks a live site the day a major comes out. For a production site prefer `npm install` and a bundler, which drops unused code and avoids depending on someone else's server.

## 11. Known clashes

- `postprocessing` 6.39.6 accepts three 0.168 up to, not including, 0.188.
- `@google/model-viewer` 4.4.0 expects three 0.183 from npm. Use its bundled file from a CDN on pages that also run another three version.
- React Three Fiber 9 needs React 19. React 18 projects need fiber 8 and drei 9.
- `echarts-gl` 2 works with ECharts 5.1.2 and up, and with 6.
