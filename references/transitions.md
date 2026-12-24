# Transitions

Two things live here: getting from one picture to the next (`assets/transitions.js`, 41 ways, WebGL) and from one page to the next (`assets/page-transitions.css`, 16 ways, plain CSS). Try all of them in `assets/templates/transitions.html`.

## Pictures

```html
<div data-transition="burn" data-time="1.3" style="aspect-ratio:3/2">
  <img src="1.webp" alt="…"> <img src="2.webp" alt="…"> <img src="3.webp" alt="…">
</div>
<script src="transitions.js"></script>
```

A click or tap goes on, starting from the point that was touched. Arrow keys work too. `data-auto="5"` changes by itself every five seconds and waits while someone points at it, `data-hover` shows the second picture while pointed at. In script: `const t = Transitions.put(el, 'ink'); t.next(); t.to(2, 'ripple', { x: .3, y: .6 })`. The element sends a `change` event.

The pictures must come from the same address as the page, or from a server that allows it (CORS), because the graphics card may not read others. If anything fails, or if someone asked for less movement, the pictures simply change.

| Feeling | Names |
|---|---|
| Quiet, for shops and offices | fade, wipe, push, cover, iris, doors, blinds, strips, clock |
| Natural | ripple, ink, melt, burn, torn, sand, smoke, frost, curl, cloth |
| Light and glass | shatter, lens, ribbed, prism, leak, blurzoom, spin, kaleido, focus |
| Screens, games, technology | pixels, blocks, flip, hexes, glitch, tv, dots, scan |
| Bending | swirl, liquid, stretch, bulge, depth |

Choose by subject. Paper that burns suits a detective story, frost a ski hotel, a turning page a book shop, ribbed glass an architect. **Take one per website and keep it.** .6 to .9 seconds for something people click often, 1.2 to 2 for a large opening picture.

## Pages

```html
<html data-page="cover" style="--page-time:.5s">
<link rel="stylesheet" href="page-transitions.css">
```

Load the file on every page of the site. Normal links then change with the transition in Chrome, Edge and Safari. Firefox changes the page at once, which is fine. Names: fade, rise, push, cover, uncover, sheet, circle, wipe, diagonal, doors, blinds, soft, zoom, turn, stack, flash.

For a page without reloads, wrap the change: `document.startViewTransition(() => update())`.

**The best page transition is one shared thing.** Give the thumbnail on the first page and the large picture on the second the same `view-transition-name`, and it flies and grows into place. With `fade` for the rest nothing else is needed. The name must be unique on each page, so in a list set it only on the one that was clicked.

- Keep it under .5 seconds between pages. People came for the next page, not for the way there.
- Give the menu its own `view-transition-name`, so it stays still.
- The new page must be ready quickly: the browser waits for it before it moves, and gives up after four seconds.
