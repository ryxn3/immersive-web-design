# Layout and type in detail

`design-direction.md` helps choose. This file has the numbers and code. The live versions are in `assets/templates/design-techniques.html`.

## Contents
Grid · Space · Breakpoints · Sizes · Setting text · Pairs · Pictures · Dark version · Languages

## Grid

- One outer margin for the whole page: `--pad: clamp(1rem, 4.5vw, 5rem)`.
- Twelve columns are for you, not for the visitor. Use uneven splits: 7 and 5, 8 and 4, 3 and 9. Equal halves are the weakest.
- Let one thing break out per screen, and let the rest keep the edge.
- Named lines give full-bleed pictures without wrappers:

```css
.article { display: grid; grid-template-columns: [full-start] 1fr [text-start] minmax(0, 65ch) [text-end] 1fr [full-end] }
.article > * { grid-column: text } .article > .wide { grid-column: full }
```
- `minmax(0, 1fr)` instead of `1fr` stops long words and tables from pushing a column wider than the page.
- `subgrid` lines up titles, texts and prices across cards.

## Space

- Steps that grow: 4, 8, 12, 16, 24, 40, 64, 104, 168. Not every value from 1 to 100.
- Inside a group less than between groups, about half. Heading closer to its text than to what comes before.
- Sections do not all need the same padding. A quiet one with 10rem next to a dense one with 3rem has rhythm.
- `gap` before `margin`. Then removing an item leaves no hole.

## Breakpoints

- Ask the container, not the screen: `container-type: inline-size` and `@container (max-width: 40rem)`. The part then works in a sidebar too.
- Many layouts need no breakpoint: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr))`.
- Check 375, 768, 1024, 1440 and 1920. On very wide screens stop the text, not the pictures.
- On a phone, do not only stack. Change order, hide nothing important, turn rows into swipeable lines.
- Use `100svh`, not `100vh`, so that the phone's address bar covers nothing.

## Sizes

- Text 17 to 20 px. Small print not under 14 px.
- Six to eight sizes in total. Neighbours at least 1.2 times apart, headline to text 4 to 8 times.
- Fluid without surprises: `font-size: clamp(2.6rem, 1rem + 5.5vw, 7rem)`. Always mix in a `rem` part so that zooming still works.
- Large type gets tighter: from 60 px, line height 0.9 to 1.05 and letter spacing -0.02 to -0.05em. Small capitals get wider, +0.04em.

## Setting text

- 45 to 75 letters per line, line height 1.45 to 1.65. Shorter lines need less.
- `text-wrap: balance` on headlines, `text-wrap: pretty` on paragraphs.
- `hyphens: auto` with a correct `lang` for narrow columns, above all in German.
- `font-variant-numeric: tabular-nums` where numbers stand below each other or change.
- Real quotation marks and apostrophes, a non-breaking space in "10 km".
- Bold for one or two words. No underline that is not a link.

## Pairs

Load two families at most and only the weights you use. A pair works when the roles are clear and the shapes differ, or when it is one family with two widths.

| Headline | Text | Feels like |
|---|---|---|
| Young Serif | Figtree | Warm shop, crafts |
| Big Shoulders | Barlow | Sport, machines, posters |
| Gabarito | Karla | Friendly, young |
| Literata, light | Literata | Books, culture |
| Unbounded | Onest | Music, technology with humour |
| Anybody, narrow | Familjen Grotesk | Poster, harbour, festival |
| Bricolage Grotesque, narrow | Bricolage Grotesque | Quirky, local |
| Instrument Serif, large | Instrument Sans | Quiet, hotel |
| Archivo, expanded | Archivo | Confident company |
| Fraunces, soft | Work Sans | Food, garden |
| Space Mono for headlines only | Work Sans | Archive, technical |
| Libre Caslon Condensed | Libre Franklin | Newspaper |

- `font-display: swap` plus a fallback with `size-adjust` stops the jump while loading.
- Check ä, ö, ü, ß, é, ł and € before choosing. Free display fonts often miss them.

## Pictures

- Give `width` and `height`, `loading="lazy"` below the first screen, `fetchpriority="high"` for the main one.
- AVIF or WebP. Phone version about 900 px wide, desktop 2000 px, quality 70 to 80.
- Same light and same background in a row of products. Mixed photos look cheap whatever the layout.
- Crop with intention: very close, or with much room on one side.
- Text on a picture needs a calm area. Choose the picture for it, or let the picture fade with a mask.

## Dark version

- Not black: a very dark version of the main colour. Not white: slightly dimmed text.
- Strong colours need less saturation on dark ground, and shadows do nothing there. Use a lighter surface to lift things.
- `color-scheme: light dark` and `light-dark(#fff, #14181d)` keep both in one rule. Form fields and scrollbars follow.

## Languages

- German runs about a third longer than English, Finnish and Dutch have very long words. Test buttons and menus with the longest text.
- `margin-inline-start`, `inset-inline` and `text-align: start` make right-to-left languages work without a second stylesheet.
- Dates, numbers and prices through `Intl.DateTimeFormat` and `Intl.NumberFormat`.
