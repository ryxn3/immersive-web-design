# Materials and studio light

`assets/materials.js` has 50 materials, 6 studio lightings, an X-ray look and an exploded view for three.js. No picture files: patterns are drawn when needed. Try them in `assets/templates/material-studio.html`.

```js
import { material, studio, xray, explode } from './materials.js';
const light = studio(renderer, scene, 'window');       // softbox rim window neon sunset overcast
mesh.material = material('walnut', { repeat: 2 });     // any MeshPhysicalMaterial setting may follow: { color: '#…' }
light.set('sunset');
const off = xray(model); off();
const ex = explode(model, { amount: .4, axis: 'y' }); ex(progress);   // 0 to 1, for example from scrolling
```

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
