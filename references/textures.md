# Photographed textures

`assets/textures.js` and `assets/textures/` hold 102 real materials, photographed by [Poly Haven](https://polyhaven.com) and in the public domain (CC0). Every one repeats without a seam. Browse them in `assets/templates/playground.html` under **Photo textures**. Makers are listed in `assets/textures/CREDITS.md`.

## On a page

```html
<script src="textures.js"></script>
<section data-texture="herringbone_parquet" data-size="900" data-calm=".3"> ... </section>
```

| Option | What it does |
|---|---|
| `data-size` | Width of one tile in pixels. The file is 1536 px wide, so up to about 1000 stays sharp on most screens |
| `data-calm` | 0 to 1, pulls everything towards the average colour. Use .3 to .6 behind text |
| `data-tint` | Gives it another colour and keeps the light and shadow |
| `data-fixed` | Stays still while the page scrolls |

It is only a CSS background, so it works without WebGL. For a page that should not need the script, copy `textures/<name>.webp` and write `background: #9c7b56 url(textures/oak_veneer.webp) 0 0 / 900px`.

## On a 3D object

```js
import * as THREE from 'three'; // textures.js is loaded with a normal script tag before this
wall.material = Textures.material(THREE, 'red_brick', { repeat: [3, 2] });
```

This loads colour, bumps, shine and the shadows in the cracks from `textures/maps/`. Metal parts need an environment map to look like metal: see `materials-and-lighting.md`. Work out `repeat` from the real size: `Textures.info[name].metres` says how wide one tile is, so a wall of 6 m with a 2 m brick texture repeats 3 times.

## Surfaces or textures?

- **`surfaces.js`** is drawn by code: no download, sharp at any size, any colour, light that follows the mouse. Best for calm backgrounds such as paper and plaster.
- **`textures.js`** is photographed: 150 to 700 KB each, but wood, brick, denim, moss and stone look real because they are. Best when the material itself is the point, and on 3D objects.

## Using them well

- One texture per page is usually enough, on one large area. Put plain areas next to it.
- Choose a material from the business: denim for a tailor, slate for a restaurant menu, cork-like particle board for a workshop.
- Real photos are busy. Check that text on them passes 4.5 to 1 contrast everywhere, not only in the middle, or put the text on a plain panel.
- Preload it only if it is in the first screen, otherwise let it load late.
