# Example websites, and how each got its idea

`assets/sites/` holds complete one-page websites for invented businesses. They are not templates to recolour. They show how far an idea from the subject itself carries a page: each has one thing you can only do there, its own type and colours, real working functions, and a phone layout that was drawn, not shrunk.

| File | Business | The one idea | Works for real | Built with |
|---|---|---|---|---|
| `tile-workshop.html` | Tile maker in Portugal | The first screen is a wall of tiles that turn over from where you click | Area and price calculator, samples | SVG tiles, CSS 3D |
| `mountain-railway.html` | Mountain railway in Norway | Scrolling is the journey: 1,610 m down to the fjord, with height and temperature | Next train by the clock, ticket prices | `environments.js` |
| `repair-shop.html` | Repair shop | Broken things lie on the bench, their faults are numbered like on a repair ticket | Estimate, honest "not worth it" answers | Models from the library |
| `detective-novel.html` | A crime novel | The page is a dark desk and you hold the lamp. Six clues are hidden | The game, the first chapter | `environments.js` photo, CSS masks |
| `bicycle.html` | One bicycle | Scrolling rides it: the wheels turn as far as the page moves, night falls for the lamp | Paint and leather on the model, frame size from body height | `bicycle.glb`, a small paint shader |
| `record-shop.html` | Second-hand records | Flip through the crate, put one on. Hold the record and it slows down | Twelve tunes played live, a pile that stays, offer for your collection, opening hours | `patterns.js`, `surfaces.js`, Web Audio |

Open them from a small web server (`node scripts/serve.mjs assets`). They load their parts from the folders next to them, so copy those too when you take one over.

## How to find such an idea

1. **Write down what people do there with their hands.** Flip through a crate, hold a tile to the light, ride. The best first screen lets the visitor do that.
2. **Ask what changes over time or place in this business.** Height on a railway, daylight on a bicycle, the week's delivery in a shop. That is what scrolling can move.
3. **Take the colours from the thing, then push one of them until it fills the page.** The bicycle page is entirely the colour that goes with the paint. A cream page with one accent is what you get when nobody decides.
4. **Choose type that the business could have on its sign.** Say it aloud: "a record shop would paint this on the window". If it would fit any company, keep looking.
5. **Give the page one job with a real answer**: a price, a time, a size, a date. Calculate it instead of asking for an email address.
6. **Write as the owner talks.** "It is hard for two weeks and then it is yours" beats "premium comfort". Admit a weakness, it makes the rest believable.
7. **Decide what the phone version is about.** The lamp follows the scroll there, the crate is moved with a thumb, the turntable gets its own screen.

## What they have in common

- Everything can be reached with the keyboard, and nothing important exists only as movement.
- With reduced motion the page is complete and quiet. Without WebGL a picture takes over.
- Sound starts only after a click on something that obviously makes sound.
- Every invented business says so in its footer. Do the same for a demo, and never invent reviews, customers or awards for a real client.
