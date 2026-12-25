![The word "immersive" written in thousands of glowing particles](previews/banner.jpg)

# immersive-web-design

A free, open source skill for [Claude Code](https://claude.com/claude-code) that helps it make websites people remember. It brings its own 3D models, places, surfaces, particles, icons, sounds, patterns, palettes and font pairings, working examples to start from, and guides that teach Claude to find an idea instead of filling in a template.

**[Install it](#install)** or look around first.

## Six complete example websites

Each belongs to an invented business and has one thing you can only do there: flip through a crate and hear the records, ride a bicycle by scrolling, turn a wall of tiles, travel down a mountain, get a repair estimate, search a dark desk with a lamp.

![Six very different websites: a record shop, a bicycle, painted tiles, a mountain railway, a repair shop and a detective novel](previews/sites.webp)

![Rendered places: canyons, coasts, forests, planets, caves and cities](previews/environments.webp)

## The library

| | How many | What it is |
|---|---|---|
| [3D models](assets/models/library) | 147 | 89 real scanned or hand-made objects by professional artists, 58 made for this skill, 31 of them animated. Small enough for a website |
| [Photo textures](assets/textures.js) | 102 | Photographed wood, stone, brick, cloth, leather and metal, for pages and for 3D |
| [Places with depth](assets/environments) | 56 | Canyon, fjord, jungle, coral reef, city at night. Near things move more than far things |
| [Surfaces](assets/surfaces.js) | 157 | Paper, concrete, wood, stone, metal, fabric and skies, sharp at any size, pure code |
| [Icons](assets/icons.js) | 471 | Every one moves in its own way. 41 change between two states, 19 are loading animations |
| [Patterns](assets/patterns.js) | 75 | Tiles, cloth, stripes, little pictures, in any colours |
| [Palettes](assets/palettes.json) | 80 | Two to five colours, with readable text checked |
| [Font pairings](assets/font-pairings.json) | 50 | Each with sizes, a palette and what it is good for |
| [Sounds](assets/sounds) | 548 | Clicks, whooshes, chimes, rain, waves, machines |
| [Particle effects](assets/particles.js) | 49 | Snow, sparks, fish, galaxies, confetti, one line each |
| [Transitions](assets/transitions.js) | 41 + 16 | Between pictures (burning, ink, glass) and between pages |
| [Page sections](assets/templates/sections.html) | 26 | Openings, prices, menus, bookings, footers that take any palette |
| [Interface parts](assets/templates/components.html) | 50 | Forms, windows, tables, calendars, messages, without a library |

Most of them work with one line and no installation:

```html
<section data-surface="oak">          <!-- a wooden table as background -->
<div data-particles="snow">           <!-- it snows -->
<header data-place="fjord">           <!-- a fjord you can look around in -->
<button><i data-icon="bell"></i> Notifications</button>
```

### 3D models
![Detailed 3D objects, from a typewriter to a space helmet](previews/models.webp)

### Surfaces, calculated and not photographed
![132 squares of paper, concrete, wood, stone, metal, cloth and sky](previews/surfaces.webp)

### Icons that move
![A wall of black and cream icons on yellow](previews/icons.webp)

### Patterns
![75 patterns from pinstripes to cats](previews/patterns.webp)

### Palettes
![80 colour palettes with two to five colours](previews/palettes.webp)

## One object in front of its own name

Ten poster-like first screens with a 3D object.

![Ten first screens: headphones, coffee pot, skateboard, record player, plant, loudspeaker, robot, perfume, typewriter and telescope](previews/posters.webp)

## The same words, ten directions

An observatory invites people to see Saturn. The text never changes, the idea does.

![Ten designs with the same text: timetable, star chart, eyepiece, ticket, blackboard, travel poster, field notes, type only, night picture and brass plate](previews/directions.webp)

## Sections for normal pages

![Twelve page sections in different colours](previews/sections.webp)

## Moving templates

| | |
|---|---|
| **Fly-through world.** Scroll up a river valley from dawn to night.<br>![A river valley changing from morning to night](previews/fly-through.webp) | **Photoreal landscapes.** Places you can step into.<br>![Dunes, a mountain lake, a snowy cabin and a coast](previews/landscapes.webp) |
| **Image effects.** Water, breaking glass, fire, wet paint.<br>![Landscapes changing through waves, glass and fire](previews/image-effects.webp) | **Particles.** 60,000 points that become shapes, words or a model.<br>![Particles changing from a galaxy to a word](previews/particle-hero.webp) |
| **3D model viewer.** Any `.glb` file, with animations and clickable points.<br>![A yellow robot dancing](previews/model-viewer.webp) | **Scroll story.** A product that comes apart as you scroll.<br>![A camera lens separating into seven parts](previews/scroll-story.webp) |
| **Blueprint reveal.** Twelve ways to wipe a drawing off the real thing.<br>![A bicycle blueprint washed, burned and shattered away by the cursor](previews/blueprint-reveal.webp) | **147 3D models.** Real scans and hand-made ones.<br>![Many 3D models on a shelf](previews/models.webp) |
| **Physics playground.** Letters and toys to grab and throw.<br>![Wooden letter blocks being thrown](previews/physics-playground.webp) | **Endless gallery.** Cards that bend like cloth.<br>![Project cards bending while they are dragged](previews/drag-gallery.webp) |
| **A real page inside 3D.** Type on a 3D laptop.<br>![A task being typed on the screen of a 3D laptop](previews/html-in-3d.webp) | **Music visualiser.** Moves with your song.<br>![Rings of bars moving with music](previews/music-visualiser.webp) |
| **18 text effects.** Split-flap, glitch, liquid and more.<br>![Several headline animations](previews/text-effects.webp) | **Cursor effects.** Ink, spotlight, tilting cards.<br>![A cursor drawing ink](previews/cursor-effects.webp) |

There is also a cloud of [400,000 particles with WebGPU](assets/templates/webgpu-particles.html), and React versions of the model viewer and the particle cloud in [assets/react](assets/react).

## It also checks its own work

`scripts/check-design.mjs` opens a page in Chrome, on a computer and a phone, and lists real mistakes: text that is hard to read, things that stick out of the screen, buttons too small for a finger, pictures without a description, and the habits that make a page look generated.

```bash
node scripts/check-design.mjs http://localhost:5173/sites/bicycle.html
```

## Install

### Let Claude do it

Paste this into Claude Code:

```text
Install the immersive-web-design skill for me from https://github.com/ryxn3/immersive-web-design

1. Clone the repo into my personal skills folder: ~/.claude/skills/immersive-web-design (on Windows: %USERPROFILE%\.claude\skills\immersive-web-design). Create the skills folder if it doesn't exist.
2. If that folder is already there, don't overwrite it. If it's a clone of this repo, update it with git pull. Otherwise ask me what to do.
3. Check that SKILL.md is directly inside the immersive-web-design folder.
4. Tell me where you installed it, and give me one example prompt to try in a new session.
```

### Do it yourself

macOS, Linux or Git Bash:

```bash
git clone https://github.com/ryxn3/immersive-web-design.git ~/.claude/skills/immersive-web-design
```

Windows PowerShell:

```powershell
git clone https://github.com/ryxn3/immersive-web-design.git "$HOME\.claude\skills\immersive-web-design"
```

Start a new Claude Code session and ask for something:

> make me a website for my gaming channel with a 3D model and particles

You can also type `/immersive-web-design` to start it yourself.

## Look at everything without Claude

One page shows the whole library: search it, click anything to see it large, change it and copy the code. **Show preview** opens a stage beside it, where you mix backgrounds, particles, 3D models, text effects, fonts, colours and sound.

With [Python](https://www.python.org) installed, run this in the folder. The page opens by itself:

```bash
python play.py
```

Every part has its own look: places like a park sign, transitions as film strips, models as a blueprint. `python play.py --phone` also makes it reachable from a phone in the same wifi.

![Fifteen parts of the library, each with its own colours, typeface and layout](previews/playground.webp)

Without Python, `node scripts/serve.mjs assets` does the same with [Node.js](https://nodejs.org), then open `templates/playground.html`.

Single pages worth opening:

- http://localhost:5173/sites/record-shop.html (also `bicycle`, `tile-workshop`, `mountain-railway`, `repair-shop`, `detective-novel`)
- http://localhost:5173/templates/model-library.html
- http://localhost:5173/templates/environments.html
- http://localhost:5173/templates/surfaces.html
- http://localhost:5173/templates/icons.html
- http://localhost:5173/templates/sound-library.html

All pages are in [assets/templates](assets/templates) and [assets/sites](assets/sites). They load fonts and some libraries from the internet, so you need a connection.

## What Claude reads

[SKILL.md](SKILL.md) holds the way of working and says which part suits which job. The guides are read only when they are needed:

| About | Guides |
|---|---|
| Finding a design | [Example sites and how to find an idea](references/example-sites.md), [design process](references/design-process.md), [direction](references/design-direction.md), [techniques](references/design-techniques.md), [layout and type](references/layout-and-type.md), [font pairings](references/font-pairings.md), [palettes](references/color-palettes.md) |
| Building pages | [Page recipes](references/page-recipes.md), [interface parts](references/ui-components.md), [interface rules](references/ux-principles.md), [writing](references/copywriting.md), [icons](references/icons.md) |
| 3D | [Models](references/3d-models.md), [materials and light](references/materials-and-lighting.md), [places](references/environments.md), [landscapes](references/landscapes.md), [3D scans](references/gaussian-splats.md), [WebGPU](references/webgpu.md) |
| Movement and look | [Particles and shaders](references/particles-and-shaders.md), [scrolling and motion](references/scroll-and-motion.md), [text animation](references/text-animations.md), [transitions](references/transitions.md), [surfaces](references/surfaces.md), [photo textures](references/textures.md), [patterns](references/patterns.md), [sound](references/sound.md) |
| Getting it online | [Speed and accessibility](references/performance-accessibility.md), [search engines and sharing](references/seo-and-sharing.md), [publishing](references/publishing.md) |
| Tools | [Libraries](references/libraries.md), [toolbox](references/toolbox.md) |

## Credits

- The topics, the text effects, the UX rules and many of the links come from the resources page at [kenisbuilding.com](https://kenisbuilding.com/resources). The guides are written in new words and the code is original.
- 89 of the 3D models are by artists from [Poly Haven](https://polyhaven.com) (public domain, CC0) and from the [Khronos glTF sample assets](https://github.com/KhronosGroup/glTF-Sample-Assets) (CC0 or CC BY 4.0). Every maker is named in [the model credits](assets/models/library/CREDITS.md). If you use one marked CC BY, name its maker on your page.
- The 102 photo textures are from [Poly Haven](https://polyhaven.com) (CC0), listed in [the texture credits](assets/textures/CREDITS.md).
- The other 58 models, the places and the landscapes were made for this repo in [Blender](https://www.blender.org) and have the same licence as the code.
- The robot is "RobotExpressive" by Tomás Laulhé (CC0), loaded from the three.js examples.
- The sounds are calculated with a script in [scripts/make_sounds](scripts/make_sounds), not recorded. The businesses in the example websites are invented.
- The Blender scenes behind the places are in [render](render): double-click `start.bat` on a computer with a strong graphics card to render them again.
- Built with [three.js](https://threejs.org), [GSAP](https://gsap.com), [Lenis](https://lenis.darkroom.engineering), [Rapier](https://rapier.rs) and [three-html-render](https://github.com/repalash/three-html-render).

## Licence

[MIT](LICENSE). You can use, change and share it, as long as you keep the licence text. The libraries, fonts, models and websites it links to have their own licences.
