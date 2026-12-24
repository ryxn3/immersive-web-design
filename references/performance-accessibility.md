# Performance and accessibility

## Targets

| What | Aim for |
|---|---|
| Largest content visible (LCP) | under 2.5s |
| Response to input (INP) | under 200ms |
| Layout shift (CLS) | 0.1 or less |
| Hero model | under 3 MB, better under 1 MB |
| Draw calls | under 100 on phones |
| Frame time | under 16ms on a mid-range phone |

## Loading

- The headline is HTML and appears before any 3D. Fade the canvas in when it's ready.
- Use a still image of the scene as a poster, so nothing is missing while it loads.
- For 3D below the fold, `import()` the scene when it comes near the screen.
- Give the canvas's box a fixed size or aspect ratio.
- Respect `navigator.connection?.saveData`: show the poster and a "Load 3D" button.
- Images in AVIF or WebP, with `width`, `height` and `loading="lazy"` below the fold. Never lazy-load the hero image.

## Rendering

- `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`, or 1.5 on phones with heavy shaders.
- Stop the loop off screen with `IntersectionObserver`. Browsers pause hidden tabs, but not a canvas scrolled out of view.
- If nothing moves, don't draw. Render on change.
- Cap delta time at 0.05s so things don't jump after a pause.
- Create vectors and colours once, outside the loop.
- Costly: real-time shadows, `transmission` glass, large blurs, full-screen passes, big transparent overlaps. Remove these first when it's slow.
- One canvas per page. For several small views, use drei's `View` or scissor rendering.
- To measure: `renderer.info`, stats-gl, and the browser's performance panel with CPU slowdown. Numbers from a hidden or background tab mean nothing.
- Lost context: listen for `webglcontextlost`, call `preventDefault()`, and show the poster if it doesn't return.

## Phones

- Test at 375px wide and in landscape.
- Use `svh` for full-height sections, because `vh` jumps when the address bar hides.
- `touch-action: pan-y` on canvases people scroll past.
- No hover, so nothing important may depend on it.
- iOS plays inline video only with `muted playsinline`.

## Reduced motion

`prefers-reduced-motion: reduce` means less movement, not less content. Drop smooth scrolling, parallax, auto-rotate, particle scatter and looping text. Keep colour changes and short fades. Movement the person starts, such as dragging a model, can stay.

Anything that moves by itself for more than five seconds needs a way to pause it. Nothing flashes more than three times a second.

## Access

- A decorative canvas gets `aria-hidden="true"`. A meaningful one gets `role="img"` and a label that describes the object.
- Whatever can be clicked in 3D also exists as a real link or button. The gallery template shows how.
- Focus is always visible. Tab order follows the reading order.
- One `h1`, headings in order, real `main`, `nav` and `footer`.
- Don't convey meaning by colour alone.
- Sound is off until someone turns it on.
- In the EU this is also a law for many shops and services sold to consumers: the European Accessibility Act, in Germany the BFSG, in force since 28 June 2025. Very small service companies are exempt. The usual yardstick is WCAG 2.1 AA. For a client project, say so early and let a lawyer decide whether it applies.

## No WebGL

Wrap setup in `try/catch`. If it throws, remove the canvas or show the poster. The rest of the page must still make sense, which it will if the content was HTML from the start.
