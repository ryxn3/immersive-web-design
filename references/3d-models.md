# 3D models

## Contents
1. Fastest route 2. What a good viewer needs 3. Lighting 4. Framing 5. Animation clips 6. Hotspots and clicks 7. Shrinking files 8. Getting models 9. React 10. Why is it black or missing? 11. Making realistic models in Blender

## 1. Fastest route

One tag, when the page only has to show a model:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js"></script>
<model-viewer src="chair.glb" alt="Oak chair with a curved back" camera-controls touch-action="pan-y"
  auto-rotate shadow-intensity="1" ar style="width:100%;height:70vh"></model-viewer>
```

Use `assets/templates/model-viewer.html` when the design needs its own lighting, transitions, hotspots or scroll control.

## 2. What a good viewer needs

The template already does all of this. Keep it when you adapt the code.

- GLB format. It packs mesh, materials and textures in one file. Convert FBX and OBJ first (Blender: File, Export, glTF 2.0).
- Draco and Meshopt decoders attached, so compressed files load.
- Scale and origin normalised. Downloaded models can be 0.01 or 5000 units tall and centred anywhere.
- A loading state with progress, and a readable message on failure.
- Zoom off and `touch-action: pan-y`, so the wheel and thumb still scroll the page.
- Rendering stopped while off screen.

## 3. Lighting

Metal and glass reflect their surroundings, so with no environment they render nearly black. Always set `scene.environment`.

- `RoomEnvironment` through `PMREMGenerator`: soft studio light with nothing to download. The default.
- An HDR from Poly Haven (CC0): most realistic. Use 1K for lighting, since 4K only helps when it's visible in the background.
- Add one directional light for a clear shadow. A model with no shadow under it looks pasted on.
- Tone mapping: `ACESFilmicToneMapping` for contrast, `AgXToneMapping` for gentle highlights, `NeutralToneMapping` when product colours have to match the brand.
- Colour textures need `colorSpace = SRGBColorSpace`. GLTFLoader does that; textures you load yourself don't. Leave normal, roughness and metalness maps alone.

## 4. Framing

Fit the camera to the bounding sphere, using whichever of the vertical and horizontal angles is smaller, or tall phones cut the model off. See `frame()` in the template.

Use a field of view of 25 to 40 for products. Wider ones distort the shape like a phone selfie.

For animated characters pass `true` as the second argument of `Box3.setFromObject` so the posed shape is measured.

## 5. Animation clips

```js
const mixer = new THREE.AnimationMixer(model);
const next = mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, 'Walk'));
next.reset().play();
current?.crossFadeTo(next, 0.35, true);  // blending is what stops it looking cheap
mixer.update(delta);                     // every frame
```

Skinned meshes can disappear because their bounds are computed from the rest pose: set `frustumCulled = false` on them. To scrub a clip with scroll, call `mixer.setTime(progress * clip.duration)`.

Several copies of a rigged model need `SkeletonUtils.clone`, and each copy needs its own mixer. A plain `.clone()` leaves them all sharing one skeleton.

Ready to use from `assets/models/`:

| File | Clip | Used for |
|---|---|---|
| `cabin.glb`, `cabin-small.glb` | `Door_Open` | Scrubbed, so the door can stop halfway and close again. `Doorway` is a picture of the lit room behind it |
| `eagle.glb` | `Fly` | Loops: three wing beats and a glide. Faces +Z |
| `toys.glb` | `Car_Drive` | Wheels only. Set `timeScale` from the real speed, or they slide |
| `toys.glb` | `Rocket_Thrust`, `Duck_Waddle` | Flame flicker, and a rocking walk on the spot |

Keep travel out of the clip when physics or a path moves the object. The clip moves the parts, the page moves the whole.

## 6. Hotspots and clicks

Make hotspots real `<button>` elements placed over the canvas by projecting a 3D point to the screen. They get focus, labels and hover styles for free. Hide them when their normal points away from the camera.

For clicking parts of a model use `Raycaster.intersectObjects(list, true)`. Compare pointer-down and pointer-up positions, or every drag counts as a click. With more than about 100,000 triangles, add three-mesh-bvh.

## 7. Shrinking files

Aim for under 3 MB for a hero model, and under 1 MB if you can.

```
npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024
npx @gltf-transform/cli inspect out.glb
```

- Textures are usually most of the weight. Try 1024px, then see whether anyone can tell.
- Texture memory on the GPU ignores file compression: a 4096px texture takes around 85 MB with mipmaps, even as a small WebP. KTX2 is the format that stays small on the GPU. It needs `KTX2Loader`.
- Compare before and after on screen. `optimize` also joins and simplifies meshes, which can remove part names your code relies on. Turn that off with `--join false --simplify false`.
- Check `renderer.info.render.calls`. Under 100 is comfortable on phones. Use `InstancedMesh` for repeated objects.

## 8. Getting models

- Poly Haven: CC0 models, HDRs and textures.
- Khronos glTF Sample Assets: good test files, each with its own licence.
- Sketchfab and Poly Pizza: many styles. Filter by licence and credit the author when it's CC BY.
- img2threejs (`github.com/img2threejs/img2threejs`, Apache-2.0): a coding-agent tool that rebuilds the object in a photo as three.js code.
- Blender or a text-to-3D tool, if the session has one connected.
- Simple shapes in code: `LatheGeometry` for anything round, `ExtrudeGeometry` for logos from SVG, `RoundedBoxGeometry` for devices. Fine for abstract things, but a house or a laptop made this way looks like a toy: model it (section 11) or use one from `assets/models/`.
- Already in this skill, free to use: log cabin, jetty, rowing boat, boulders, spruces, grass, laptop, camera lens, wooden toys and letter blocks.

Check the licence before publishing, and don't use characters or products that belong to someone else.

## 9. React

`assets/react/ModelStage.jsx` is a full component. Habits that matter:

- Change things in `useFrame` through refs. Calling `setState` every frame re-renders the tree 60 times a second.
- Put `Suspense` around anything that loads, and an error boundary around the canvas. Show the loading text as normal HTML above the canvas: drei's `Html` as a Suspense fallback threw a `removeChild` error in testing with React 19.
- `useGLTF` caches by URL. Showing the same model twice needs `Clone` from drei or `SkeletonUtils.clone`.
- `<Environment preset="...">` downloads an HDR from a third-party server. Use `Lightformer`s or your own file on a live site.
- In Next.js load the component from a client component with `dynamic(..., { ssr: false })`.
- `npx gltfjsx model.glb` turns a model into a component with named parts.

## 10. Why is it black or missing?

Go down this list in order.

1. Console. A CORS error or a 404 means the file never arrived. On `file://`, start `scripts/serve.mjs`.
2. Put a `MeshNormalMaterial` cube at the origin. If you can't see it, the problem is the camera, the canvas size or the render loop.
3. Canvas height is 0. The parent needs a height.
4. Log the bounding box. The model may be tiny, huge or far away.
5. Shape visible but black: no environment map, or metalness is 1 with nothing to reflect.
6. Visible from one side only: flipped faces. Fix normals in Blender, or use `DoubleSide` for a quick test.
7. Flickering surfaces: `near` is too small compared with `far`, or two faces overlap.
8. "No DRACOLoader instance provided": attach the decoder.
9. Works at first, dies after navigating around: contexts leak. Browsers keep about 16. Call `renderer.dispose()` when leaving, and dispose geometries, materials and textures.

## 11. Making realistic models in Blender

If a Blender connection (MCP) is available, or Blender is installed, build the object there and bake it. Browsers can't run Blender's procedural materials, so baking turns them into pictures.

1. **Model the parts that catch light**: every edge gets a small bevel, boards are separate boards with slightly different sizes and angles, and there are real screws, hinges, handles and gaps.
2. **Material from the thing's history**: base material, then wear on edges, dirt in corners, then stains from above. For wood, stretch the noise along the grain of each board and give each one its own offset and tint.
3. **Look closely.** Render from near by and fix what gives it away: perfect repeats, straight lines, one flat colour.
4. **Bake**:

```
blender -b house.blend -P scripts/blender_bake.py -- --objects "House,Porch" --out house.glb --size 2048
npx @gltf-transform/cli optimize house.glb house.web.glb --compress meshopt --texture-compress webp --simplify false --join false
```

- `optimize` merges identical materials. The toys have a second material called "Paint" that the page recolours, so they were packed with the `meshopt` command instead.
- Paint you want to tint on the page has to be baked nearly white, then multiplied with `material.color`.
- Keep moving parts (lid, focus ring, boat) as separate objects with sensible names and the pivot at the hinge.
- Animations: push each action to an NLA track and give tracks that belong together the same name. Export with `export_animation_mode='NLA_TRACKS'` and they become one clip. Set the strips to extrapolation "Nothing", and move to a frame outside them before exporting, or the resting pose will be wrong.
- Smoke and fire simulations can't be saved in a .glb. Make those on the page with sprites and noise (see the chimney in `fly-through.html`).
- Model or bake the text and keys on devices. People notice when they are missing.
- A 4096px bake can take half an hour without a supported graphics card. Try 1024px first.
