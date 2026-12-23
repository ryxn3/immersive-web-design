# Text animations

18 effects, all working in `assets/text-effects.js`. See them in `assets/templates/text-effects.html`. The set and its timings follow the text animations list at kenisbuilding.com/resources.

## Use

```html
<h1 data-fx="mask-rise">Bread, every morning</h1>
<script src="text-effects.js"></script>
```

The script handles real text for screen readers, reduced motion, waiting for fonts, starting when visible and stopping off screen. `TextFX.play(el, 'marker')` replays one. `TextFX.pause(true)` stops every looping effect: connect it to a visible button when a loop runs longer than five seconds (WCAG 2.2.2).

In React, call `TextFX.play(ref.current, name)` in an effect and don't let React re-render that element's text.

## Pick by job

| Job | Effect |
|---|---|
| Serious headline | `mask-rise` |
| Warm or playful headline | `word-stagger` |
| A number that matters | `odometer` |
| One word that needs attention | `marker`, `squiggle` |
| Several benefits in one line | `rotating-word` |
| Before and after | `strike-replace` |
| A long statement | `scroll-reveal` |
| Travel, timetables, events | `split-flap` |
| Code, security, terminals | `scramble`, `typewriter` |
| Music, games, night life | `glitch`, `extrude`, `variable-weight` |
| Photography, places | `text-mask` |
| Drinks, paint, liquids | `outline-fill` |
| "Available for work" badge | `text-path` |
| Colourful brand moment | `gradient-flow`. Use rarely, gradient text is an AI-site cliché |

One per screen, usually one or two per page. Never animate body copy.

## Settings and the detail that sells each one

| Effect | Options | Detail to keep |
|---|---|---|
| split-flap | | About 54ms per letter. Left tiles land first. Each half darkens as it turns |
| typewriter | | 40 to 60ms per letter, 150ms after punctuation. The caret blinks only when typing ends. Space is reserved, so centred text stays put |
| scramble | `data-color` | Fixed letter widths while the symbols change. Each lock flashes |
| mask-rise | | Letters tilt 9 degrees and straighten as they rise, 32ms apart |
| gradient-flow | `data-colors="#a\|#b\|#c"` | First colour repeats at the end so the loop has no seam |
| word-stagger | `data-color` | Words fall from above out of a blur, 140ms apart, then the last gets a block behind it |
| variable-weight | `data-min`, `data-max` | Needs a variable font. The box width is held so neighbours don't move |
| marker | `data-color` | Uneven ends, slight tilt, darker lower edge. Light backgrounds only |
| odometer | | Digits further right spin more turns and stop 70ms later |
| rotating-word | `data-words="better\|today"` | The slot's width animates too, so the line never jumps |
| scroll-reveal | | Words go from 16% to full opacity with scroll. Use 48px or larger |
| outline-fill | `data-color` | The surface keeps waving as it rises |
| glitch | | 400ms bursts with calm between them. Dark backgrounds |
| text-path | `data-color` | The text length equals the circle, so it closes exactly |
| squiggle | `data-color` | Draws itself in 600ms, then keeps moving gently |
| extrude | `data-color` | 24 layers that darken towards the back. One short word only, it repaints every frame |
| text-mask | `data-image="photo.jpg"` | Very heavy font. Put `data-fx-dive` on a parent to let a click zoom through the letters |
| strike-replace | `data-to="Premium"` | The old word shrinks away before the new one arrives in gold |

## Building your own

- The main movement takes 500 to 800ms. Under 350ms people miss it.
- Letters 25 to 40ms apart, words 120 to 150ms apart.
- Arrive with `cubic-bezier(.16,1,.3,1)`, leave with `cubic-bezier(.7,0,.84,0)`.
- Put the full text in the page once and `aria-hidden` on the split copy.
- Wrap each word in a `nowrap` box, or lines break in the middle of words.
- GSAP's `SplitText` is a good base when GSAP is already on the page. It can re-split when the width changes.
- Splitting letters breaks joined scripts such as Arabic, and many emoji. Animate by word there.
