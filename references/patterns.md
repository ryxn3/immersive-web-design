# Patterns made of code

`assets/patterns.js` holds 75 repeating patterns drawn as vectors: sharp at any size, in any colours, without image files. Browse them in `assets/templates/patterns.html`, which also saves each one as an SVG for print.

```html
<section data-pattern="scales" data-colors="#12355b,#f4ead5" data-size="80"> … </section>
<script src="patterns.js"></script>
```

| Attribute | Does |
|---|---|
| `data-colors="ground,main,second,third"` | Your colours, two are enough |
| `data-size="60"` | Width of one repeat in pixels |
| `data-angle="45"` | Turns the whole pattern |
| `data-move="20 0"` | Drifts, pixels per second across and down. Stops for people who asked for less movement |
| `data-seed="4"` | Another arrangement, for the ones made by chance |
| `data-mask` | Cuts the shapes out of the element, so its own picture or gradient shows only inside them |

In script: `Patterns.css(name, options)` gives a CSS background, `Patterns.svg(name, options)` the file.

| Group | Names |
|---|---|
| Lines | pinstripe, awning, deckchair, diagonal, pencil, grid, isometric, windowpane, crosshatch, plusses, zigzag, chevron |
| Dots | polka, pindots, halftone, rings, targets, bubbles, stitches |
| Shapes | checker, harlequin, triangles, cubes, hexagons, hexflowers, bauhaus, petals, leaves4, pinwheels, stars8 |
| Curves | waves, bigwaves, ogee, fishscale, rainbows, loops, spirals, contours |
| Cloth | gingham, houndstooth, argyle, herringbone, plaid, basket, knit, fairisle |
| Heritage | scales, asanoha, shippo, arrows, greekkey, zellige, azulejo, kente, otomi, deco |
| Chance | truchet, pipes, maze, confetti, memphis, chips, cow, leopard, skyline |
| Pictures | citrus, mushrooms, fish, nightsky, cactus, ferns, eyes, paperplanes, pizza, cats |

## Using them well

- **Treat a pattern like wrapping paper**: one large area of it, next to large plain areas. A page with four patterns looks like a sample book.
- **Text never lies directly on it.** Give the words a plain label, a plain half of the page, or a card. Only pinstripes, pindots and a pale grid can carry large type.
- **Go larger than feels right.** At 200 to 400 px a repeat becomes a picture. Tiny repeats flicker and look like a default background.
- **Two close colours whisper, two far ones shout.** For a background behind a product, take the ground colour and one tone a little darker.
- **Heritage patterns belong to someone.** Seigaiha is Japanese, kente comes from Ghana, azulejo from Portugal, zellige from Morocco, otomi from Mexico. Use them where the subject has that connection, and name it.
- For paper, stone, cloth or wood that should look real, use `surfaces.js` instead.

## Adding one

Each entry in `patterns.js` is `name: [group, title, colours, size, draw]`. `draw(c, random)` returns `[width, height, shapes]`. Anything that crosses an edge of the tile has to appear again on the opposite edge; the helper `wrap` does that. Check it at a large size with four tiles in view, since a seam only shows there.
