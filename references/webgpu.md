# WebGPU

The newer way for a page to use the graphics card. In three.js it means `WebGPURenderer` plus shaders written in JavaScript (TSL). Code here was run on three 0.188.

## When it's worth it

| Situation | Use |
|---|---|
| Particles that need memory: speed, collisions, flocking, fluid | WebGPU. The card can store and update them itself |
| More than about 200,000 moving points | WebGPU |
| A model viewer, a scroll scene, a shader background | Plain `WebGLRenderer`. Simpler, smaller, works everywhere |
| Existing GLSL shaders, `onBeforeCompile`, `EffectComposer`, `postprocessing` | Stay on WebGL. None of these carry over |

Chrome, Edge, Safari 26 and Firefox (from 141 on Windows) have WebGPU. Firefox on Linux and Android is still partial. `WebGPURenderer` switches to WebGL 2 by itself, so visitors without it still see the scene, only with fewer particles if you plan for that.

Start from `assets/templates/webgpu-particles.html`: 400,000 particles on WebGPU, 90,000 on the fallback. Add `?webgl` to its address to see the fallback.

## Setup

```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.webgpu.js",
  "three/webgpu": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.webgpu.js",
  "three/tsl": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.tsl.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"
} }
</script>
```

Point plain `three` at the WebGPU build too. Otherwise add-ons load a second copy of three.js.

```js
import * as THREE from 'three/webgpu';
const renderer = new THREE.WebGPURenderer({ antialias: true });
await renderer.init();                               // needed before compute() and before asking what you got
const gpu = renderer.backend.isWebGPUBackend === true;
const COUNT = gpu ? 400000 : 90000;
```

## Shaders in JavaScript (TSL)

You describe the maths with functions, and three.js writes WGSL or GLSL from it. Plug nodes into a normal material, and lights, shadows and fog keep working.

```js
import { color, mix, positionLocal, normalLocal, mx_noise_float, time, vec3 } from 'three/tsl';
const mat = new THREE.MeshStandardNodeMaterial({ roughness: 0.4 });
const bump = mx_noise_float(positionLocal.mul(2).add(vec3(0, time.mul(0.4), 0)));
mat.positionNode = positionLocal.add(normalLocal.mul(bump.mul(0.25)));          // move the surface
mat.colorNode = mix(color('#1b3a5c'), color('#ff7a3d'), bump.mul(0.5).add(0.5));
```

- `a.mul(b)`, `a.add(b)`: ordinary `*` and `+` don't work on nodes.
- `uniform(0)` makes a value you change from JavaScript through `.value`.
- Reusing an expression recomputes it. Add `.toVar()` inside `Fn` to keep the result.
- Conditions are `If(x.lessThan(0), () => { ... })`, not `if`.

## Particles with memory

```js
import { Fn, instancedArray, instanceIndex, hash, uniform, vec3, shapeCircle } from 'three/tsl';
const pos = instancedArray(COUNT, 'vec3'), vel = instancedArray(COUNT, 'vec3'), dt = uniform(0.016);

const start = Fn(() => {
  const r = i => hash(instanceIndex.add(i * COUNT)).sub(0.5);
  pos.element(instanceIndex).assign(vec3(r(0), r(1), r(2)).mul(4));
})().compute(COUNT);

const update = Fn(() => {
  const p = pos.element(instanceIndex), v = vel.element(instanceIndex);
  v.addAssign(p.negate().mul(dt));                   // a pull to the middle
  p.addAssign(v.mul(dt));
})().compute(COUNT);

const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false });
mat.positionNode = pos.toAttribute(); mat.scaleNode = uniform(0.01); mat.opacityNode = shapeCircle();
const cloud = new THREE.Sprite(mat); cloud.count = COUNT; cloud.frustumCulled = false; scene.add(cloud);

await renderer.computeAsync(start);
renderer.setAnimationLoop(() => { renderer.compute(update); renderer.render(scene, camera); });
```

Build each compute node once. Creating them inside the loop recompiles the shader every frame.

## Glow and other effects

```js
import { pass } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
const post = new THREE.RenderPipeline(renderer);     // called PostProcessing in older versions
const image = pass(scene, camera).getTextureNode();
post.outputNode = image.add(bloom(image, 0.6, 0.4, 0.8));   // strength, radius, threshold
renderer.setAnimationLoop(() => post.render());             // instead of renderer.render
```

The same folder has depth of field, god rays, film grain, ambient occlusion and motion blur.

## Things that go wrong

- **Nothing shows, no error:** `renderer.init()` wasn't awaited, or the first `compute` ran before it.
- **It works on `localhost` but not online:** WebGPU needs HTTPS.
- **Particles explode after switching tabs:** the time step was huge. Cap it at 0.033.
- **Particles invisible on a light page:** additive blending only works on dark. Use normal blending.
- **A device lost message:** the shader ran too long. Lower the count before anything else.
- TSL still changes between releases. Pin the version, and look at the three.js examples for that version instead of trusting memory.
