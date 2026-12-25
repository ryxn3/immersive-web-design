# Particles and shaders

## Contents
1. Picking a method 2. How the morph works 3. Looks 4. Cursor forces 5. Small 2D canvas version 6. Shader backgrounds 7. Image transitions 8. Post-processing 9. Problems

## 1. Picking a method

| Count and behaviour | Method |
|---|---|
| Up to a few hundred, simple drift | 2D canvas (section 5) or tsParticles |
| Up to about 100,000, position is a formula of time, scroll and cursor | `Points` + vertex shader. `particle-hero.html` |
| Particles that remember speed, collide or flock | Simulation on the GPU: compute shaders, `webgpu-particles.html` and `webgpu.md`. On WebGL only: `GPUComputationRenderer` in three's addons |
| Solid pieces (petals, bricks, coins) | `InstancedMesh` |
| Fire, smoke, sparks | three.quarks |

Looping over 50,000 particles in JavaScript and uploading them each frame is the usual reason a particle page stutters. Keep positions on the GPU and send only a few uniforms.

## 2. How the morph works

Every shape is a list with the same number of points. The geometry holds two at once, "from" and "to", and one uniform blends them:

```glsl
float t = smoothstep(0., 1., clamp(uMix*1.5 - aSeed.x*.5, 0., 1.)); // each point starts at its own moment
vec3 p = mix(position, aTo, t);
p += flow(p) * sin(t*3.14159) * uScatter;                            // loose in the middle, exact at both ends
```

The random offset per point is what makes the shape dissolve. Without it the whole cloud slides like one object.

Sources for shapes, all in the template: `fromGeometry` (any three.js geometry), `fromText` (draws a word on a hidden canvas and samples the filled pixels), `fromModel` (samples a GLB by triangle area), `fromGalaxy` (a formula). For a logo, draw its SVG on the canvas in `fromText`.

Wait for the web font before sampling text, or the points spell the word in the fallback font.

## 3. Looks

- **Glowing dust on dark:** additive blending, alpha 0.3 to 0.7, soft round points. Overlaps burn to white, so keep alpha low.
- **Ink on light:** additive blending is invisible on white. Use `NormalBlending` with dark colours.
- **Fine sand:** points of 1 to 2px and many of them. Vary the size a lot. Equal sizes look like a test pattern.
- **Colour:** two or three related colours mapped to height, speed or distance. Random colour per point reads as confetti.
- Turn off `depthWrite` for transparent points, or square edges cut into each other.

## 4. Cursor forces

- Turn the pointer into a 3D ray and push points away from the ray, so depth doesn't matter. If the group rotates, move the ray into the group's local space first.
- Ease the strength up and let it fade when the cursor stops, so the shape heals. A permanent hole under a resting cursor ruins words and logos.
- Phones have no hover. Drive the scene with scroll as well.
- Smooth with `1 - Math.exp(-k * dt)`. A fixed `0.1` per frame runs twice as fast on a 120Hz screen.

## 5. Small 2D canvas version

```js
const c = document.querySelector('canvas'), x = c.getContext('2d'), dpr = Math.min(devicePixelRatio, 2);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, dots = [];
function size() {
  W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
  dots = Array.from({ length: Math.min(180, W * H / 7000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() ** 3 * 2.4, v: 6 + Math.random() * 16 }));
  if (still) draw(0);
}
function draw(dt) {
  x.clearRect(0, 0, W, H); x.fillStyle = getComputedStyle(c).color;
  for (const d of dots) { d.y -= d.v * dt; if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; } x.globalAlpha = d.r / 3; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 7); x.fill(); }
}
let last = 0; const loop = t => { draw(Math.min((t - last) / 1000, .05)); last = t; requestAnimationFrame(loop); };
addEventListener('resize', size); size(); if (!still) requestAnimationFrame(loop);
```

Dots joined by thin lines are the most overused particle effect on the web. Pick something tied to the subject: steam for a café, pollen for a garden, sparks for a workshop.

## 6. Shader backgrounds

A single plane with a fragment shader covers gradients, fog, water and grain. Fold the coordinates with a few sines, then use the result to mix colours:

```glsl
vec2 p = vUv * vec2(uAspect, 1.) * 1.6;
for (float i = 1.; i < 5.; i++) p += vec2(sin(p.y*i*.9 + uTime*.2 + i), cos(p.x*i*.8 - uTime*.15)) / (i + .6);
vec3 col = mix(uA, uB, .5 + .5*sin(p.x*1.6));
col = mix(col, uC, smoothstep(.2, 1., .5 + .5*sin(p.y*1.9)));
col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) * .03; // grain hides colour banding
```

It's soft, so render it at half resolution and nobody will notice. Keep it slow, and check the contrast of text over the lightest and darkest parts.

## 7. Image transitions

`assets/templates/image-effects.html` has eight finished ones, each starting where the visitor clicks. Use it with the visitor's own pictures before writing a new one.

| Effect | What makes it look real |
|---|---|
| Water | A simulated height field on the graphics card (two swapped render targets), so waves cross and bounce. The slope bends the picture |
| Glass | Real geometry: Voronoi shards around the click, with thickness, green edges, glints, shadows and gravity |
| Fire | Noise plus distance decides when a spot burns. Brown scorch, black char, glowing rim, then sparks as points |
| Paint | A distance field of a sheet and round drips melted together with `smin`. Its slope gives the wet highlight |
| Dust | The picture lets go in patches and up to 90,000 points carry its colours away on curling noise |
| Page | A sheet rolled around a cylinder, with a paler back and a shadow on the page below |
| Dive | A depth map moves near things past the camera faster, with blur along the way |
| Ink | Noise bent by noise, with a dark cloud that clears to show the next picture |

What separates these from a cheap wipe: something has thickness, something catches light, and something casts a shadow. Pick one effect per site. Eight on one page is a demo.

For a simple one of your own:

Give both images to one shader and let a noise value decide which pixels change first:

```glsl
float n = texture2D(uNoise, vUv * 1.5).r;
float t = smoothstep(n - .15, n + .15, uProgress * 1.3 - .15);
vec2 push = vec2(n - .5) * .25;
vec4 a = texture2D(uFrom, vUv + push * t), b = texture2D(uTo, vUv - push * (1. - t));
gl_FragColor = mix(a, b, t);
```

For ripples, replace the noise with distance from the click and offset the UVs by `sin(dist * 30. - uProgress * 12.)` fading outward. Images need CORS headers, or WebGL refuses them.

## 8. Post-processing

- Built in: `EffectComposer`, `RenderPass`, `UnrealBloomPass`, then `OutputPass` last. Without `OutputPass` tone mapping and colour space are lost.
- Bloom: set the threshold so only bright things glow. If everything glows, the image just looks blurry.
- Each pass redraws the whole screen. One or two on desktop, usually none on phones.
- A CSS overlay does vignette and grain for free.

## 9. Problems

- Nothing shows: `gl_PointSize` missing or zero, or a shader error in the console.
- Vanishes when the camera turns: `frustumCulled = false`.
- Points look tiny on phones: multiply size by the pixel ratio.
- Slow only when zoomed in: overlapping transparent points. Cut the size before cutting the count.
- Dull colours: add `#include <colorspace_fragment>` at the end of the fragment shader.

## Blueprint reveal

`assets/blueprint-reveal.js` lays a technical drawing over the real thing. The cursor makes the drawing go away and after a moment it comes back. The drawing is made from the picture or model by itself, so both always match.

```html
<figure data-blueprint data-effect="liquid" style="aspect-ratio: 3/2"><img src="house.webp" alt="The finished house"></figure>
<script src="blueprint-reveal.js"></script>
```

- Effects with a lot of character: `liquid` (a real fluid simulation), `burn`, `tiles`, `shatter`, `watercolour`, `dust`. Simple ones: `fade`, `circle`, `ripple`, `pixels`, `stripes`, `dots`. Pick one per site and let the subject decide: burn for a forge or a kitchen, tiles for architecture, circle or fade when the page is already busy.
- Cut-out pictures and 3D models look best. Choose what stands behind them with `data-behind` (a colour or one of the photo textures).
- `BlueprintReveal.model(THREE, element, object, { light, height })` uses a GLB and writes real measurements on the sheet. `bp.turn(angle)` turns the drawing and the model together.
- Always offer a button that calls `bp.show(true)`: a cursor effect alone hides the real thing from people who use a keyboard.
- People who asked for less motion get a soft reveal without swirling. When nothing moves, nothing is drawn, so it does not heat up a laptop.
