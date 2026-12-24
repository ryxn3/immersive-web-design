# Icons that move

`assets/icons.js` holds 471 line icons on a 24 grid. Each has a small movement of its own: the bin lifts its lid, the coffee steams, the lorry drives off and comes back. Browse and copy them in `assets/templates/icons.html`.

```html
<button><i data-icon="bell"></i> Notifications</button>
<button data-icon="menu" aria-label="Menu" aria-expanded="false"></button>
<script src="icons.js"></script>
```

Size and colour come from the text around them (`font-size`, `color`). `--icon-line: 1.5` sets the thickness.

- `data-on="hover"` is the normal case: the icon moves when its button or link is pointed at or reached with the keyboard. `view` moves once when it comes into sight, `loop` all the time, `click` on click.
- **Two-state icons** (menu, play, like, star, save, lock, eye, sound, theme, more, chevron, copy, switch, checkbox, mute, follow, fullscreen, find, back, bell-off, wifi-off, camera-off, location-off, folderopen, mailopen, light, sent, downloaded, added, flagged, agree, view, order, panel, record-stop, choice, protect, reminder, fold-text, cloud-saved, login-state) follow `aria-pressed` or `aria-expanded` of their button. On a button they flip on click by themselves; add `data-manual` when your own code sets the state.
- **Waiting icons** (loading-ring, loading-arc, loading-dots, loading-bars, loading-rays, loading-grid, loading-square, loading-triangle, loading-endless, loading-pulse, loading-orbit, loading-echo, loading-cradle, loading-ball, loading-clock, loading-tiles, loading-turn, loading-rain, loading-steps) run by themselves. Give them `role="img" aria-label="Loading"` and take them away when the work is done. Show one only after about half a second, otherwise fast answers flicker.
- **Two tones:** `data-duo` on an icon, or `data-icons="duo"` on `<body>`, fills closed shapes softly. `--icon-fill: #ffd23f` picks that second colour.
- `Icons.svg('bell')` returns the drawing as text, `Icons.svg('bell', { alone: true })` a file that also moves by itself.

## Using them well

- **An icon needs a word beside it** unless it is one of the few everybody knows: search, close, menu, play, arrow. Without a word, the button needs an `aria-label`.
- **Icons are for things people do**, not for decorating headings. Three cards with an icon each on top is the most common sign of a generated page. Use a picture, a number or nothing instead.
- **Movement answers an action.** One `loop` on a page is already a lot; keep it for "loading" or "recording".
- **One set per site.** Match the line to the type: 1.25 to 1.5 beside thin type, 2 to 2.5 beside bold type. At 16 px, use 2.
- Tap areas stay at least 44 by 44 px, however small the icon is.

## Adding one

An entry is `name: [group, title, parts, movement of the whole]`. A part is `path>movement@x,y+delay`, parts are separated by `|`. `O12,12,9` is a circle, `R3,5,18,14,2` a rounded rectangle. The list of movements is in the same file. Draw within 2.5 to 21.5 so that nothing touches the edge.
