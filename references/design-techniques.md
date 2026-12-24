# 36 design techniques

Live and ready to copy in `assets/templates/design-techniques.html`: plain CSS, no libraries, each in its own `<article>`. Take two or three that fit the subject.

## Pick by what you want

| You want | Technique |
|---|---|
| A headline that belongs to its picture | Overlap in one grid, picture inside the letters, picture that melts into the page |
| A page that does not look like boxes | Broken grid, full-bleed lines, blocks of colour instead of boxes |
| Much content without boredom | Mixed-size grid, columns that share their rows, stacked cards |
| A strong start with no picture | Headline that always fits, huge next to small, blocks of colour |
| A handmade feeling | Torn photo, printed in dots, film grain, drop cap |
| A technical feeling | Squared paper, numbers that line up, stepped corners |
| Photos from different sources to match | Two-colour print |
| Calm, expensive | One shape for all pictures, layered shadow, large empty area with one small text |
| Movement without a library | Picture that opens as you scroll, one after the other, endless line, spring in CSS |

## Trends of 2026, and what lasts

- **Lasts:** strong type as the main picture, real photos and materials, uneven grids, colours mixed in OKLCH, motion tied to scrolling through CSS.
- **Already tired:** purple gradients, frosted glass on everything, the bento grid with rounded cards as default, 3D blobs without meaning, giant grain on every page.
- **Use with a reason:** brutal looks (fits music, art, youth), pixels and terminals (fits developers, games), a page that scrolls sideways (fits a story with a clear path).

## Colour in OKLCH

Equal steps look equal, which HSL cannot do.

```css
--accent: oklch(52% .15 255);
--accent-soft: oklch(from var(--accent) 94% .03 h);
--accent-dark: oklch(from var(--accent) 32% .1 h);
background: linear-gradient(in oklch, var(--accent), #ffb27a); /* no grey in the middle */
```

## What browsers support

State of December 2026. "New" works in all current browsers but not in versions older than about a year. "Partly" needs the fallback on the right.

| Feature | State | Fallback |
|---|---|---|
| Container queries, subgrid, `color-mix()`, `light-dark()`, `linear()` easing, masks, `text-wrap: balance` | Everywhere | none needed |
| Relative colours `oklch(from …)`, `@property`, `@starting-style`, `popover` | Everywhere since 2024 or early 2025 | A plain colour line before it |
| View transitions in one page | New since October 2025 | Change without animation |
| `shape()`, style queries | New in 2026 | `polygon()` |
| `sibling-index()` | New since August 2026 | Delay set as `--i` in the markup |
| Scroll-driven animation | New since October 2026 | `@supports (animation-timeline: view())`, otherwise still |
| Anchor positioning, view transitions between pages | New since December 2026 | Centred or fixed position |
| `corner-shape` | Partly: Chrome, newest Safari | Round corners |
| `interpolate-size`, scroll-state queries, `initial-letter` | Partly: Chrome (`initial-letter` also Safari with a prefix) | Opens at once, no state, `float` |
| `if()`, customisable `select` | Partly: Chrome, Safari | Class, normal select |

Sources: [webstatus.dev](https://webstatus.dev), [web.dev Baseline](https://web.dev/baseline). Check there when the date above is more than a few months old.
