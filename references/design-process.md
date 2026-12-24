# From wish to finished page

Read this for a whole page or site, or when someone says "make it better". For one small change, skip it.

## Contents
1. Brief · 2. Directions · 3. DESIGN.md · 4. Build order · 5. Review · 6. Rescue a generic page · 7. Match a reference

## 1. Brief

Look first: existing pages, logo, photos, texts, code. Then fill this in. Ask only for what you cannot find and what would change the result, one or two questions at most.

| Question | Why it matters |
|---|---|
| Who arrives here, from where, on what device? | A link from a phone chat needs another opening than a search for "bike repair near me" |
| What should they do before leaving? | One action. It decides what is big |
| What do they doubt? | Each doubt becomes a section. No doubt, no section |
| What is true only of this business? | Material for the picture, the words and the signature moment |
| What exists already? | Real photos and sentences beat anything generated |
| What must not change? | Logo, colour, legal text, the system it runs on |

Write the brief in five lines and show it with the first result. Do not stop and wait for approval unless the answer is expensive to undo.

## 2. Directions

One direction is a guess. When the look is open, make several quick ones and let the person point.

- **Three** for a normal page, up to ten when they ask for choice. Only the first screen, with the real headline.
- Each must differ in **layout, type and colour together**. Ten colourings of one layout are one direction.
- Give each an idea in one sentence: "a printed timetable", "a shop window at night", "the back of a seed packet". If the sentence would fit any company, drop it.
- Vary along real axes: loud or quiet, picture or words, dense or empty, light or dark, strict or handmade, still or moving.
- Put them side by side on one page with a name on each. `assets/templates/ten-directions.html` shows ten for the same text.
- After the choice, take **one** thing from the losers at most. A mix of three directions has none.

Start from the brand's own shapes. A logo with a slanted cut gives a slanted picture edge. A round letter gives a round window. A shape that comes back three times looks designed; six unrelated shapes look collected.

## 3. DESIGN.md

One text file with the decisions, kept next to the code. It makes page eight match page one, also when another person or another day builds it.

- Existing page: `node scripts/check-design.mjs <page> --save DESIGN.md` measures it and writes the file. Then fill in the idea and the "never" list by hand.
- New page: write the idea, colours with roles, two typefaces, six to eight sizes, the spacing steps, corners, shadows, how things move, and what never appears.
- Name colours by job (`--ground`, `--ink`, `--accent`), not by look (`--light-blue`), so a change of palette does not make the names lie.
- Change the file first, then the pages.

## 4. Build order

1. Real words in plain HTML, in reading order. If it bores you now, colour will not help.
2. Layout in grey, at 375 px and 1440 px.
3. Type: sizes, weights, line lengths.
4. Colour and pictures.
5. States: hover, focus, pressed, loading, empty, error, very long name, no picture.
6. The one signature moment.
7. Small motion last. Remove it again where nothing gets clearer.

## 5. Review

First the machine, then the eye.

```
node scripts/check-design.mjs index.html --shots shots
```

It finds overflow, weak contrast, missing names, broken pictures, tiny targets, page weight and the marks of a generated page. Then look at the screenshots and answer:

1. **Five seconds.** Cover everything but the first screen. What is it, for whom, what next?
2. **Squint.** Blur your eyes. Does one thing stand out? Is it the right one?
3. **Swap.** Put a competitor's name in. If the page still works, it says nothing.
4. **Delete.** Remove each section in thought. Keep the ones you would miss.
5. **Edges.** Follow the left edges down the page. Every odd one needs a reason.
6. **Worst case.** Longest name, no photo, 200 percent zoom, slow phone.
7. **Honesty.** Is every number, quote and logo real?

Fix the three worst things, look again, and stop after about three rounds.

## 6. Rescue a generic page

In this order, because each step makes the next one easier to judge:

1. **Remove.** Glows, gradient text, glass boxes, icons that say nothing, labels above headings, 01 02 03, badges, half of the cards.
2. **Words.** Replace each claim with a fact. See `copywriting.md`.
3. **One thing large.** The product, the place or the sentence, at least three times larger than the next.
4. **Space.** Close together what belongs together, far apart what does not. Uneven on purpose.
5. **Type.** One typeface with character for headlines, a quiet one for text, larger steps between sizes.
6. **Colour.** One ground, one ink, one strong colour with one job.
7. **A real thing.** Photo, model, map, table, sample of the work itself.
8. **Detail.** Focus ring, 404 page, selection colour, link underline, print view.

Show before and after. If a page is already good, say so and suggest two or three small things.

## 7. Match a reference

`node scripts/check-design.mjs mine.html --like https://example.com` puts typefaces, sizes, line heights, spacing, corners and colours side by side. Take proportions and mood: how much larger the headline is, how much air there is, how few colours they use. Do not take logo, pictures, text or the exact arrangement of somebody's page.
