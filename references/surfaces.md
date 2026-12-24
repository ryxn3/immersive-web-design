# Surfaces and views made of code

`assets/surfaces.js` draws 157 photo-like backgrounds on the graphics card: paper, stone, walls, ground, wood, fabric, metal, glass, made things such as wooden slats or tufted leather, and views such as mountains in mist or a night sky. No image files, sharp on every screen, about 30 KB zipped for all of them. Browse them in `assets/templates/surfaces.html`.

```html
<section data-surface="castconcrete" data-cast="window" data-calm=".2"> … </section>
<script src="surfaces.js"></script>
```

| Attribute | Does |
|---|---|
| `data-tint="#c9b79c"` | Other main colour, the darker and lighter tones follow |
| `data-scale="1.5"` | Larger pattern |
| `data-calm=".5"` | Fades towards the plain colour, for text on top |
| `data-light="40"` | Direction of the light in degrees, or `follow` for the mouse |
| `data-cast="window"` | A shadow falls across it: `window`, `leaves`, `blinds`, `palm` |
| `data-seed="7"` | Another piece of the same material |

In script: `Surfaces.put(element, name, options)`, which returns `ready` (a promise) and `stop()`. `Surfaces.names`, `Surfaces.info[name]`. `await Surfaces.picture(name, { width: 3840, height: 2160 })` gives a PNG to save, to print or to use in CSS.

## Choosing

| Subject | Try |
|---|---|
| Architecture, engineering | `castconcrete`, `boardconcrete`, `fluted`, `wavepanel` with a window shadow |
| Food, café | `coffee`, `kraft`, `slate`, `linen`, `walnut`, `sprinkles`, `chocolate`, `waffle`, `orangepeel` |
| Skin care, spa | `travertine`, `limewash`, `wetsand` with a palm shadow, `silk` |
| Books, crafts, stationery | `watercolour`, `handmade`, `crumpled`, `washi`, `papercut`, `books` |
| Fashion | `denim`, `boucle`, `leather`, `tartan`, `tufted` |
| Workshop, tools | `diamondplate`, `rust`, `weatheredwood`, `perforated`, `chainmail` |
| Jewellery, perfume | `blackmarble`, `velvet`, `goldleaf`, `onyx` |
| Garden, outdoors | `moss`, `bark`, `grass`, `pebbles`, `leaves` |
| Games, tech, toys | `circuit`, `keycaps`, `plasticbricks`, `marbles`, `coins` |
| Wellness, Japan | `tatami`, `zengarden`, `towel`, `motherofpearl` |
| Travel, stories | `fogmountains`, `seasunset`, `northernlights`, `dunesevening`, `sunrays`, `citylights`, `strata` |

## Using them well

- **One surface per page**, or two that would lie next to each other in real life: linen on oak, paper on concrete.
- **Give the words their own calm place.** A sheet of paper on the wood is stronger than text on wood grain. If text must lie on the surface, use a quiet one (`plaster`, `limewash`, `felt`), `data-calm` from .4, and large type.
- **Shadows fall in one direction.** The default light comes from top left. Let the shadows of cards fall to the lower right: `box-shadow: 0 1px 1px #0003, 0 8px 18px #0003, 0 30px 60px #0003`.
- **Keep the scale believable.** Bricks smaller than letters look like a toy. Set `data-scale` by comparing with something on the page.
- **Letters pressed into the material**: `color: color-mix(in srgb, currentColor 75%, transparent); mix-blend-mode: multiply; text-shadow: 0 1px 0 #fff6`.

## Cost

- Each surface is drawn once. After that it is a still picture and costs nothing, except with `light: follow`.
- The first time a graphics card meets a surface it takes between half a second and several seconds to prepare it. The element shows the plain colour meanwhile and fades over. For the first screen of a page that must appear at once, save the picture from the template page and use it as a normal image.
- Strong computers draw at double size and shrink it, phones do not. `fine: true` or `false` decides by hand.
- Without WebGL 2 the plain main colour stays, so choose text colours that work on it.

## Adding one

Each entry in `surfaces.js` has a height and a colour. Height returns how high a point lies, colour changes `c` (colour), `ro` (roughness) and `me` (metal). Position `p` counts in steps of 100 px, `k` says how deep in a hollow a point lies.

```js
mything: ['My thing', 'Made', ['#main', '#dark', '#light'], [.06, .2, .45],   // hollow radius, shadow length, light height
  'return f(p*3., 4) * .05;',
  'c = mix(c, B, ss(.0, .6, k) * .5); ro = .8;'],
```

Helpers: `n` smooth noise, `f` layered noise, `rd` ridges, `v` and `ve` cells (sharp, rounded), `st` single stones, `fib` curled fibres, `bl` straight blades, `wd` wood cut from tree rings, `vein` marble veins, `wp` to bend coordinates. What makes a material believable: at least three sizes of detail, wear that gathers in hollows and on edges, a slow change of tone across the whole picture, and different roughness in different places.
