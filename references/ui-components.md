# Interface parts

`assets/templates/components.html` has 50 working parts in plain HTML, CSS and a little JavaScript. Open it, find the part, take the `<article>`: style, markup and script stand together. All read the same variables (`--ink --paper --soft --accent --on-accent --warn --r`), so set those from your palette first.

In React with a component library already installed, keep using that library. These parts are for plain pages and as a reference for behaviour.

## Which one

| Need | Use | Not |
|---|---|---|
| Choose one of 2 to 4 | Segmented radio buttons | Dropdown |
| Choose one of 5 to 10 | Radio list | Dropdown, unless space is short |
| Choose one of many | Search in a list | Endless dropdown |
| On or off, applied at once | Switch | Tick box |
| On or off, saved with a form | Tick box | Switch |
| A date near today | Calendar | Three fields |
| A birthday | Three fields | Calendar |
| Confirm something that can be undone | Do it, then message with undo | "Are you sure?" |
| Confirm something final | Question window, or hold to confirm | A red button alone |
| Details beside a list | Side window | New page |
| Short result of an action | Short message, 4 to 7 seconds | Window |
| An error | Text at the place of the error | Short message |
| Explain a word | Small explanation | Hiding instructions in it |
| Related content people compare | Everything visible, or a table | Tabs |
| Waiting under 0.3 s | Nothing | Spinner flash |
| Waiting 0.3 to 10 s | Placeholder in the final size, or a busy button | Empty page |
| Waiting longer | Progress with what is happening | Endless ring |

## Forms

- Ask for less. Each field needs a reason you could say out loud.
- Label above the field, always visible. A placeholder is an example, not a label.
- One column. Two only for things that belong together, such as postcode and town.
- Field width hints at the length of the answer.
- `type`, `autocomplete` and `inputmode` bring the right keyboard and filled-in answers: `autocomplete="given-name"`, `"street-address"`, `"one-time-code"`.
- Check when leaving a field, not while typing (`:user-invalid` does this). Say how to fix it, next to the field, and keep what was typed.
- On sending with errors, move the focus to the first one.
- Never switch off paste. Accept spaces in phone and card numbers.
- Mark the few optional fields with the word "optional" instead of stars everywhere.
- The button says what happens: "Send request", "Pay €27".
- After sending: what happens next and when.

## Navigation

- Five to seven entries at the top, named by what people look for.
- Visible entries on wide screens. A menu button only where there is no room.
- Menus open by click, not only by hover.
- The current page is marked, with `aria-current="page"`.
- Bottom bar for apps on phones: three to five places, icon with word.
- Do not take over the scroll wheel in menus, or the back button anywhere.

## Built into browsers now

Use the platform before a library: `<dialog>` with `showModal()` brings focus handling, Escape and the layer on top. `popover` does the same for menus. `<details name="x">` is an accordion. Anchor positioning attaches a menu to its button. `field-sizing: content` grows a text box. `inert` switches off what lies behind.

## States every part needs

Normal, pointed at, focused by keyboard, pressed, switched off, busy, wrong, and with text twice as long. A switched-off button should say nearby why it is off.
