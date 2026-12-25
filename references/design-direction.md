# Design direction

## Contents
1. Start from the subject 2. Colour 3. Type 4. Layout 5. The generic look 6. Signature moments 7. Sites worth studying 8. Working from a reference

## 1. Start from the subject

Write three lines before any code:

- **What it is and who it's for**, concretely. "A bakery in Bergen that sells out by ten", not "a modern bakery brand".
- **What its world looks like.** Materials, tools, signs, packaging, light. These give you the palette, shapes and motion.
- **The signature moment.** The one thing a visitor would describe to a friend.

Then test the idea: would this design work just as well for a different company? If so, it isn't about this one yet.

## 2. Colour

- Take colours from the subject's world. A dive shop has wetsuit black, buoy orange and murky green before it has "ocean blue".
- One background, one text colour, one accent with a job. More colours are fine when the subject is colourful, but then commit.
- Tint the greys towards the palette.
- Dark mode is a choice for a reason (film, night, games), not a default for "techy".
- Body text needs 4.5:1 contrast, large text 3:1. Check it over the moving canvas too, at the brightest moment.

## 3. Type

Type carries most of the character. Choose the display face for its voice, and pair it with something calm, or use one family with a wide range of weights.

Go beyond the usual handful. Google Fonts has plenty with a clear voice: Bricolage Grotesque, Familjen Grotesk, Schibsted Grotesk, Unbounded, Instrument Serif, Young Serif, Gloock, Anybody, Fragment Mono. Independent sources with free fonts:

- Collletttivo (collletttivo.it): open-source faces by Italian designers.
- Death of Typography (deathoftypography.com): experimental faces from Singapore, newest ones free to use.
- Republish (republi.sh): faces based on Vietnamese shop signs.

Read each licence before using a font commercially.

Settings: large headlines get line height .95 to 1.1 and slightly tight tracking. Body text is 16 to 20px at 1.5 to 1.65, with lines of 45 to 75 characters. Use `text-wrap: balance` on headings. Host WOFF2 files yourself on live sites and preload the headline font.

## 4. Layout

- Let the content set the structure. Three features don't have to be three equal cards.
- Vary the rhythm: a dense part, then a quiet one, then one image across the full width.
- Align to a few strong lines and break them on purpose once.
- In the first screen show the subject itself. Give the headline and the 3D object each their own space.
- Design the phone version as its own layout. The 3D goes above the text or shrinks, never behind small copy.

## 5. The generic look

Each of these is a default that appears when nobody made a decision. Any one can be right for a reason. Several together say "generated".

- Purple to blue gradients, gradient headline text, glowing blobs
- Cream background, high-contrast serif and terracotta accent
- Near-black with one neon accent
- A small uppercase label above every heading, a pill badge above the headline
- Three identical cards with an icon on top, and cards inside cards
- Everything rounded to the same radius with the same soft shadow
- Glass panels without anything behind them
- Emoji as icons
- Sections numbered 01, 02, 03 when order means nothing
- Every section fading up as it scrolls in
- Invented statistics, testimonials and "trusted by" logos

## 6. Signature moments

| Feeling | Moment | Build it with |
|---|---|---|
| Precise, engineered | Product separates into parts | `scroll-story.html` |
| Alive, delicate | Shape made of dust reacts to the cursor | `particle-hero.html` |
| Confident, creative | Endless wall of work | `drag-gallery.html` |
| Friendly | A character that answers clicks | `model-viewer.html` |
| Tactile | Cloth, paper or plaster that bends and catches light | Bend shader from the gallery, or a normal map with a light at the cursor |
| Cinematic | Camera moves through one scene while the light changes | `fly-through.html` |
| Playful | A pile of things to grab and throw | `physics-playground.html` |
| Musical | The page moves with the sound | `music-visualiser.html` |
| Technical | A blueprint over the real product, wiped away by the cursor | `blueprint-reveal.html` |
| Photographic | Pictures that burn, shatter or dissolve into each other | `image-effects.html` |
| Curious | The cursor uncovers something | Spotlight in `cursor-effects.html` |
| Technical, surprising | A device whose screen really works | `html-in-3d.html` |
| Fluid, scientific | A cloud you can stir | `webgpu-particles.html` |
| Real, on location | Walk around a scan of the actual place | `gaussian-splats.md` |
| Editorial | Very large type and pictures, almost no motion | CSS only |

## 7. Sites worth studying

Collected on kenisbuilding.com/resources. Descriptions follow that list. The technique column is an estimate of how to get a similar effect, not a claim about how they built it.

| Site | What stands out | How to approach it |
|---|---|---|
| immersive-g.com | White plaster relief that follows the mouse | Displaced plane, soft shadow, light at the cursor |
| why.zero.university | Two giant hands reach out, then the screen shatters | GLB clips tied to scroll, pre-broken mesh |
| outpacestudios.com | Projects wrapped around a pillar you spin | Planes on a cylinder, drag with momentum |
| era-residence.com | Property site that reads like a magazine | Strong type, large photos, restraint |
| terminal-industries.com | Homepage like a film trailer | Scroll-scrubbed video or camera path |
| thelinestudio.com | Showreel in red behind a huge logo | Video with a blend mode and a logo mask |
| garcy.studio | Wall of projects without an end | `drag-gallery.html` |
| 6g-studio.com | Person frozen mid-jump with covers around them | GLB or scan, planes in orbit |
| mechacorp.ai | Robot dog scene where objects are buttons | Raycasting plus HTML labels |
| igloo.inc | Dust penguin that blows apart | `particle-hero.html` with `fromModel` |
| activetheory.net | Glass spine with projects spiralling around it | Helix layout, camera moves down with scroll |
| premotio.com | Posters fly in, form a tower, land in a grid | Instanced planes blending between layouts |
| hellovibe.co | Cards tumble through a ring of letters | Text on a circle, cards on a path |
| slsh.studio | Projects printed on cloth | Gallery shader with more segments |
| quang.studio | Objects fly in around a personal story | Several small GLBs on one timeline |
| firstframe.fr | One video ripples into the next | Image transition shader with `VideoTexture` |
| shopify.com/editions/spring2026 | A forest made of moving dots | Points sampled from models |

More places to look: Awwwards for judged sites, Mobbin for real app screens, Cosmos for mood boards, Refero Styles for design systems written out as files, 60fps.design for app motion.

## 8. Working from a reference

When someone says "like this site", open it and note the layout, type sizes, colours, spacing and what moves. Say which of those you'll borrow. Take the principle and keep the user's own content, name and artwork. Copying another company's logo, text, images or whole identity is not something to publish. Rebuilding a site exactly is fine for the user's own site or for private practice.
