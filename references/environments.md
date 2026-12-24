# Environments

`assets/environments.js` shows a rendered place with depth: near things move more than far things, water ripples, and dust, snow, petals or sparks drift past. 56 places in eight groups: desert, fire and space, mountains and ice, forest, fields, water, fantasy and city, rooms. See them all in `assets/templates/environments.html`.

```html
<header data-place="fjord" data-walk="1">
  <h1>Your words</h1>
</header>
<script type="module" src="environments.js"></script>
```

The box needs a height (`min-height: 100svh`). Text inside stays on top.

| Setting | Does |
|---|---|
| `data-place="fjord"` | Which place. The names are in the list at the top of `environments.js` |
| `data-walk="1"` | Walks forward while the box scrolls past. Use a box taller than the screen with a sticky inside |
| `data-air="off"` | No dust, snow, petals or sparks |
| `data-still` | No movement at all |

By hand: `const p = await place(element, 'fjord')`, then `p.to('jungle')` travels there and `p.stop()` cleans up. `p.to('jungle', { apart: 1 })` is the big version: the place cracks and falls apart in 3D chunks, which crumble into 160,000 particles (50,000 on a phone). They swirl to the right (`-1`: to the left) and settle as the next place, in about three seconds. No two changes in a row look the same: the place drops, bursts from a point, is blown away, floats up, is sucked into a hole, flips over in a wave or turns to sand, in pieces of a different size and shape, and the particles take one of six ways through the air and rebuild in one of six orders. `how: 'burst'` or `data-how="burst"` keeps to one way (`drop`, `burst`, `wind`, `lift`, `hole`, `flip`, `sand`). Pass `apart` in the options, or write `data-apart`, to make every change do this. Use it for a deliberate step the visitor takes, such as an arrow or a chapter, not for something that repeats by itself. `PLACES.fjord` holds `title`, `group`, `focus` (what stays in view on a phone), `colors` (dark, middle and light, measured from the picture) and `sound` (a loop from `assets/sounds` that fits).

## Using them well

- **The place has to mean something.** A tea shop gets the rice terraces, a sleep app the lake under the Milky Way. A volcano behind an accounting page is decoration.
- **Take the page colours from the picture.** Use `PLACES[name].colors` for the section after it, so the page seems to continue the place.
- **Find the calm part for the text**: usually the sky or the water. Move the text there instead of darkening the whole picture. If it must be darker, use one gradient from the edge where the text is.
- **One place per page**, or a journey through several with `p.to()` as the reader scrolls. Three to five are a story, ten are a slide show.
- **Let people hear it, but only when they ask.** `Sounds.loop(PLACES[name].sound, { volume: .35 })` behind a button.
- **Put something real in front.** A model from the library, lit from the same side as the sun in the picture, makes it feel like a set. The `studio` room has space for exactly that.

## Weight and fallbacks

Each place loads about 300 to 600 KB on a computer and half of that on a phone. Without WebGL 2 the plain picture stays, and with reduced motion the picture stands still. Only copy the places you use: `<name>.webp`, `<name>-small.webp`, `<name>-data.webp`.

Preload the first one, because it is the largest thing on the page: `<link rel="preload" as="image" href="environments/fjord.webp" crossorigin>`.

## Your own places

Any picture works if you have a data map for it: red is nearness (white near, black far), green marks water, blue marks sky. `scripts/blender_depth_photo.py` makes the map from a Blender scene, and [landscapes.md](landscapes.md) explains how the scenes are built. For a photo, a depth model such as Depth Anything gives the red part. Paint green and blue by hand, or leave them black.
