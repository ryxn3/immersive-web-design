# 80 colour palettes

`assets/palettes.json` (and `palettes.js` for pages without a server): 13 with two colours, 24 with three, 43 with five; 28 are dark. See and try them in `assets/templates/color-palettes.html`, or on real sections with `sections.html?palette=Riviera`.

Each entry: `name`, `mood` (search words), `colors` in the order **ground, text, strong colour, second, third**, `why`, `dark`, `contrast`. In all of them text on ground is at least 7:1 and the strong colour on ground at least 4.6:1, checked by script.

```js
const p = PALETTES.find(p => p.mood.includes('calm') && !p.dark);
const [ground, text, strong = text, second, third] = p.colors;
```

## Choosing

1. Start from the subject: its material, its place, its season, its printed things. A fishmonger has ice, slate, a red band and brown paper.
2. Search `mood` for two or three candidates and look at them **on the real page**, not as stripes.
3. Do not take the first one that is cream with terracotta, or near-black with one acid colour. Everyone does.

## Using

- Unequal amounts: about 70 percent ground, 20 second and text, 10 strong colour.
- The strong colour has one job, usually "you can click this". If it also decorates, it says nothing.
- Two colours are enough for many pages. Tints come from mixing: `color-mix(in oklab, var(--text) 8%, var(--ground))`.
- Text on the strong colour: test ground and text on it, take the better one. Mid-tones may carry only large type.
- Red, amber and green for messages come on top of the palette. Keep them away from the strong colour, and add a sign or word, because one man in twelve sees them alike.
- Changing one? Keep the lightness when you turn the hue, in OKLCH, and the contrast survives. Then run `scripts/check-design.mjs`.

## Why colours match

- **Same family, far apart in lightness**: always works, quiet. Dark green and pale lime.
- **Opposites with one of them muted**: lively. Cobalt and butter, rust and ice. Two loud opposites flicker.
- **Shared undertone**: mix a little of the ground into every colour, and strangers become relatives.
- **One stranger**: four related colours and one that does not belong. That one gets the button.
