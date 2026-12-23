# Scroll and motion

## Contents
1. Choosing 2. Numbers 3. CSS only 4. GSAP and Lenis 5. Scroll with 3D 6. Pinning and horizontal scroll 7. Page transitions 8. Springs and dragging 9. Mistakes

## 1. Choosing

Plain CSS handles hover, press, fades and simple scroll reveals. Use GSAP for sequences, scrubbing and SVG. Use Motion in React for layout and exit animation. Choose one of the last two per page.

Decide what each animation is for: showing a change, explaining where something came from, or one moment of delight. Fading in every section as it arrives does none of these and makes the page feel slow.

## 2. Numbers

| Motion | Time | Easing |
|---|---|---|
| Hover, press | 100 to 150ms | ease-out |
| Menu, tooltip, tab | 150 to 250ms | `cubic-bezier(.16,1,.3,1)` |
| Leaving | about half of entering | `cubic-bezier(.7,0,.84,0)` |
| Moving across the screen | 250 to 400ms | `cubic-bezier(.65,0,.35,1)` |
| Headline or hero entrance | 500 to 800ms | `cubic-bezier(.16,1,.3,1)` |
| Stagger | 25 to 60ms per item, 300ms in total for lists | |

Linear only suits spinners, marquees and movement tied to scroll.

## 3. CSS only

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 10% cover 35%; }
    @keyframes rise { from { opacity: 0; translate: 0 40px } }
  }
}
```

It runs off the main thread, so it stays smooth while three.js is busy. Since Firefox 159 (October 2026) the current versions of Chrome, Edge, Safari and Firefox all support it, so use it first for reveals, progress bars, parallax and sticky headers, and keep GSAP for pinning and long sequences. Keep the `@supports` check: people on older browsers simply see the content.

`@starting-style` animates elements as they appear, and `interpolate-size: allow-keywords` lets height animate to `auto` where supported.

## 4. GSAP and Lenis

Run everything on one clock:

```js
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
```

- Skip Lenis under reduced motion, and on app-like pages with forms and tables.
- Add `data-lenis-prevent` to modals and anything that scrolls inside the page.
- Call `ScrollTrigger.refresh()` after fonts and images load, since they change the page height.
- In React use `useGSAP` from `@gsap/react`, which cleans up after itself.
- `gsap.matchMedia()` gives phones and reduced motion their own version.
- `scrub: 0.6` adds a little weight. Above 1 the page feels like it lags behind the hand.

## 5. Scroll with 3D

As in `scroll-story.html`:

- A fixed canvas behind normal HTML sections. The page scrolls normally, so text stays selectable and searchable.
- The scroll timeline only changes positions and rotations. One render loop draws them.
- Skip the frame when nothing changed. This saves a lot of battery on long pages.
- One idea per section: a change of angle, or parts separating. Give each around 100 to 150vh.
- Keep the object on the side where the text isn't. On phones put it above the text.
- With a GLB, name the parts in Blender and fetch them with `getObjectByName`.

## 6. Pinning and horizontal scroll

Use `position: sticky` inside a tall parent before reaching for `pin: true`. It is simpler and never jumps.

For sideways sections, move the track with `x: () => -(track.scrollWidth - innerWidth)`, `ease: 'none'`, `scrub: true` and `invalidateOnRefresh: true`. Show part of the next panel so people know it continues, and use a normal swipeable row on phones.

## 7. Page transitions

`@view-transition { navigation: auto }` in the CSS of both pages gives a crossfade between ordinary pages. Give the matching image the same `view-transition-name` on both and it flies from the card to its place on the next page. Unsupported browsers just navigate.

For changes inside a page: `document.startViewTransition ? document.startViewTransition(update) : update()`.

## 8. Springs and dragging

- While a finger is down, the element follows it exactly. Springs and momentum start after release.
- Frame-rate independent smoothing: `value += (target - value) * (1 - Math.exp(-k * dt))`. A k of 3 is lazy, 6 natural, 12 tight.
- Momentum: keep the release speed and multiply it by `Math.exp(-2.6 * dt)`. If the finger rested before lifting, throw nothing.

`drag-gallery.html` has all three.

## 9. Mistakes

- Animating `top`, `width` or `margin`. Use `transform` and `opacity`.
- `transition: all`. Name the properties.
- Hiding content in CSS and relying on JS to show it. If the script fails the page is blank. Add the hidden state from JS.
- Hijacking the scroll wheel to jump whole sections. People lose control of the page.
- A loading screen with a counter for a page that was ready anyway.
