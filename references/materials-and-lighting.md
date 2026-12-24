# Materials and studio light

`assets/materials.js` has 50 materials, 6 studio lightings, an X-ray look and an exploded view for three.js. No picture files: patterns are drawn when needed. Try them in `assets/templates/material-studio.html`.

```js
import { material, studio, xray, explode, clearGlass } from './materials.js';
const light = studio(renderer, scene, 'window');       // softbox rim window neon sunset overcast
mesh.material = material('walnut', { repeat: 2 });     // any MeshPhysicalMaterial setting may follow: { color: '#…' }
light.set('sunset');
const off = xray(model); off();
const ex = explode(model, { amount: .4, axis: 'y' }); ex(progress);   // 0 to 1, for example from scrolling
```

**Glass in a loaded model looks like grey fog?** See-through materials in a GLB fade their reflections together with their colour. Call `clearGlass(gltf.scene)` once after loading: the middle clears, the edges and reflections stay bright. Do this for every library model with glass in it (wine, candle, perfume, potion, hourglass, snow_globe, lantern, camera and others). For your own shapes use `material('glass')`, which bends the light too but costs more.

- **Metal** chrome steel aluminium gold rosegold copper brass patina hammered iron blackmetal anodised
- **Glass** glass frosted bottle amber crystal soapfilm ice
- **Stone** marble blackmarble granite concrete terracotta porcelain terrazzo
- **Wood** oak walnut charred lacquer
- **Fabric** linen wool denim velvet silk leather blackleather
- **Plastic** plastic matteplastic rubber silicone gummy wax
- **Special** carpaint pearl foil carbon paper beetle neon

## What makes a surface believable

- **Reflections need something to reflect.** Metal in an empty scene is grey or black. The studio puts bright panels around it.
- **Glass needs something behind it.** On an empty ground it looks like flat plastic. Place an object, a stripe or a picture there.
- **Nothing is evenly shiny.** Small differences in roughness say "real" more than any colour.
- **Round the edges.** A bevel of one or two percent catches a line of light. Sharp boxes look like tests.
- **Scale of the pattern.** Weave and grain must fit the size of the object. Change `repeat` until a thumb would make sense next to it.
- **UVs** are needed for patterned ones. If a pattern smears, the model has none: use a plain material or unwrap it in Blender.

## Light for product pictures

| Light | For |
|---|---|
| `softbox` | Shop pictures, everything readable |
| `window` | Food, wood, ceramics, home |
| `rim` | Dark dramatic openings, black objects, cars |
| `sunset` | Travel, drinks, warm brands |
| `overcast` | Colour choices, honest and flat |
| `neon` | Music, games, night |

- One main light and one shadow. Two shadows look like a car park.
- Tone mapping: AgX keeps bright colours calm, Neutral keeps brand colours exact.
- Glass costs the most, because the scene is drawn again behind it. On phones keep it small or use `frosted` without transmission.

## One object, one colour, one light

The quickest strong opening: a single object, large, on a ground in one colour, with one light from the side and the name of the thing in huge letters **behind** it. The overlap gives depth before anything moves. `assets/templates/poster-heroes.html` does this with the models from the library. Use the strong colour twice at most, for example on the object and on the button.

## One model falls apart and becomes the next

`assets/fall-apart.js` changes one GLB into another the way a visitor remembers: the old model cracks into some 150 pieces of its real surface, they drop and bounce, burst, blow away, float up, get sucked in or are wrung round (a different way each time), crumble into particles in the colours of the model, and the particles whirl up and settle as the new model.

```js
import { fallApart } from './fall-apart.js';

let fx = null;
async function swap(oldModel, newModel, way = 1) {      // both already placed where they belong
  const next = fallApart(oldModel, newModel, { renderer, way });
  await renderer.compileAsync(next.group, camera, scene); // no pause at the first frame
  scene.remove(oldModel); scene.add(next.group); fx = next;
}
// in the frame loop, dt in seconds
if (fx?.update(dt)) { scene.remove(fx.group); fx.dispose(); scene.add(newModel); fx = null; }
```

| Option | Normal | What it does |
| --- | --- | --- |
| `time` | 3.4 | length in seconds; under 2.5 the fall is hard to follow |
| `how` | random | `drop`, `burst`, `wind`, `lift`, `hole` or `twist`; left out, it breaks differently every time |
| `pieces` | 70 to 300 | 70 looks like thick china, 300 like thin glass |
| `particles` | 60000, phone 20000 | particles between the two models |
| `way` | 1 | direction of the whirl; use -1 for the back arrow |
| `floor` | 0 | height of the ground the pieces land on |

- Load the next model before the visitor asks for it, or they wait for the download first.
- Use it for a step the visitor takes themselves: next product, next chapter. Three seconds are too long for something that happens by itself or many times.
- Skip it when `prefers-reduced-motion` is set and show the new model at once.
- The camera should ease from the old model's distance to the new one's while the particles are in the air (between a third and three quarters of the time, `fx.at` tells you where it is).
