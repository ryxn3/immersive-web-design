# Sound

548 effects in `assets/sounds/*.mp3` (20 MB together, but most are under 30 KB and only the ones you use travel with the page), a player in `assets/sounds.js`, and a page to listen and mix in `assets/templates/sound-library.html`. All were made by script for this skill, so they are free to use. `scripts/make_sounds/` builds them again.

## Use

```html
<script src="sounds.js"></script>
<button data-sound="click-soft">Save</button>
<a data-sound-hover="hover-tick" href="/work">Work</a>
<section data-sound-loop="waves" data-volume=".3">…</section>
<button data-sound-toggle>Sound</button>
```
```js
Sounds.play('whoosh', { volume: .5, rate: 1.1, pan: -.4 });
const rain = Sounds.loop('rain', { volume: .3 }); rain.volume = .1; rain.stop();
```

Copy only the mp3 files you use, in a `sounds/` folder next to `sounds.js`. Names, lengths and hints are in `sounds/index.json`.

## Should this page make sound?

Yes for games, music, stories, product films, installations, kids. Rarely for shops and companies. Never for forms, news, public services. If you hesitate, leave it out.

- Nothing plays before the first click. Browsers forbid it, and people hate it.
- A visible switch on every page. It remembers the choice.
- Everything must be understandable without sound.
- Quiet: clicks at .3 to .5, background at .15 to .35. Nobody complains about too soft.

## Which sound

| Moment | Good | Careful |
|---|---|---|
| Press a button | `click-soft`, `click-wood`, `click-plastic` | Not on every link |
| Switch | `switch-on`, `switch-off` as a pair | |
| Point at something | `hover-tick`, very soft | Only in playful places |
| Open and close | `open-panel`, `close-panel` | |
| It worked | `success`, `done`, `coin` | One per task, not per field |
| It did not | `error-soft` | `error-hard` only in games |
| Page or scene change | `whoosh-short`, `swish-soft` | Under half a second |
| Something heavy lands | `boom-short`, `stone-drop` | Once per page |
| Build-up to a reveal | `rise-short`, then `hit-soft` exactly at the end | |
| A place | `rain`, `waves`, `fire`, `crickets`, `wind-trees` | Two layers at most three |

## Sets that belong together

One material for every control, so the whole page feels like one object. Each has five: `tick-` (pointing), `click-`, `on-`, `off-`, `drop-`.

`wood` `glass` `metal` `ceramic` `rubber` `stone` `brass` `tin` `bamboo` `felt` `card` `shell` `leather`

One instrument for every message. Each has five: `notify-`, `success-`, `reminder-`, `error-`, `finish-`.

`piano` `epiano` `vibes` `musicbox` `harp` `tone` `hang` `flute` `koto`

| Page | Controls | Messages | Behind it |
|---|---|---|---|
| Furniture, joinery | `wood` | `vibes` | `room-workshop` |
| Jewellery, watches | `glass` or `brass` | `harp` | nothing |
| Pottery, cafe | `ceramic` | `epiano` | `rain-tent`, very soft |
| Fashion, bags | `leather` or `felt` | `piano` | nothing |
| Outdoor, travel | `stone` | `flute` | `river`, `breeze`, `harbour` |
| Tea, Japan | `bamboo` | `koto` | `brook` |
| Kids, toys | `rubber` | `musicbox` | `bees` |
| Games, retro | `game-select`, `game-confirm`, `game-back` | `game-level`, `game-over` | |
| Technology | `metal` | `tone` | `room-server`, `room-space` |

Weather, water and rooms are loops: 57 of them, in `nature` and `places`. Trailers have their own set: `braam`, `rise-strings`, `hit-taiko`, `reverse-cymbal`.

Stay in one material. Wooden clicks with wooden knocks, glass with bells. A mix of laser, coin and harp sounds like a toy box.

## In time with the picture

- Start the sound with the event, not with the animation that follows. More than 80 ms late feels broken. `load()` it beforehand.
- For something that lands, the loud point must meet the contact frame. Look up where the peak is in `index.json` (`peak` has 36 steps across the length) and start earlier by that much.
- Same sound many times: `play()` already changes the pitch a little and ignores repeats within 45 ms.
- Things on the left sound left: `pan: x / innerWidth * 2 - 1`.
- Large objects lower (`rate: .8`), small ones higher (`rate: 1.25`).
- Loops overlap their own ends, because MP3 files carry a tiny silence.
