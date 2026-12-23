# Gaussian splats: real places in 3D

A splat file is a scan of a real thing or place, made from photos or a video and stored as hundreds of thousands of soft coloured blobs. It looks close to a photo from every side, including hair, plants and reflections that normal 3D models struggle with.

## Is it the right choice?

| Good for | Use a normal model instead when |
|---|---|
| Rooms, shops, venues, landscapes | Colours or parts must change |
| Food, plants, fabric, old objects | It has to be animated or lit differently |
| "Look around" moments | You need under 1 MB, or AR in Quick Look |

The light is baked in: your three.js lamps don't affect a splat, and it casts no shadow.

## Getting one

- **Film it yourself.** Walk slowly around the subject in two or three circles at different heights, in even light, with nothing moving. Lock focus and exposure if the camera allows. Phone apps such as Scaniverse, Polycam and Luma make a splat from that.
- **Clean it** in SuperSplat (superspl.at/editor, free, runs in the browser). Cut away stray blobs and the background, set the floor level, and export compressed.
- **Permission.** Ask before scanning private places, artworks and people. Downloaded scans have licences like photos do.

| Format | Notes |
|---|---|
| `.ply` | The raw export. Often hundreds of MB. Keep it as the original, never put it online |
| `.spz` | About a tenth of the size. A good default |
| `.sog` | Also small, made by SuperSplat's tools |
| `.splat`, `.ksplat` | Older. They still load |

## Showing it

Spark (`@sparkjsdev/spark`, MIT) draws splats inside a normal three.js scene, so models and splats can mix.

```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/",
  "@sparkjsdev/spark": "https://cdn.jsdelivr.net/npm/@sparkjsdev/spark@2.4.0/dist/spark.module.js"
} }
</script>
```

```js
import * as THREE from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';
const renderer = new THREE.WebGLRenderer({ antialias: false });      // does nothing for splats and is slow
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));             // splats are heavy to fill
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.01, 100);
scene.add(new SparkRenderer({ renderer }));

const scan = new SplatMesh({ url: 'my-scan.spz' });
scan.quaternion.set(1, 0, 0, 0);                                     // most scans arrive upside down
scene.add(scan);
await scan.initialized;                                              // resolves once it has loaded

const box = scan.getBoundingBox(true), size = box.getSize(new THREE.Vector3()).length();
const mid = box.getCenter(new THREE.Vector3()).applyQuaternion(scan.quaternion);
camera.position.copy(mid).add(new THREE.Vector3(0, size * 0.15, size * 0.8)); camera.lookAt(mid);
renderer.setAnimationLoop(() => renderer.render(scene, camera));
```

To check your setup before you have a scan, use `https://sparkjs.dev/assets/splats/butterfly.spz` (4 MB, 177,000 splats). It belongs to the Spark project, so don't ship it.

`gaussian-splat-lite` 2.0.0 (Apache-2.0) is an alternative that also works with `WebGPURenderer`. It wasn't tested here.

## Making it work on a real page

- **Size:** aim for 5 to 15 MB and under a million splats, less for phones. Spark itself adds about 3 MB before compression.
- **Load on demand.** Show a photo of the same view first, and fetch the scan when it scrolls into view or someone presses "Look around".
- **Keep the camera where it was filmed from.** Outside that area the picture falls apart. Limit OrbitControls with `minPolarAngle`, `maxPolarAngle`, `minAzimuthAngle`, `maxAzimuthAngle` and distances, or move along a fixed path as in `fly-through.html`.
- **Phones:** set `touch-action: pan-y`, and use a smaller file.
- **Reduced motion and no WebGL:** the photo is the fallback. Describe the place in words too.
- **Black or empty?** Wrong rotation, camera inside the scan, or the file was blocked. Check the Network tab first.
