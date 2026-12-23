![The word "immersive" written in thousands of glowing particles](previews/banner.jpg)

# immersive-web-design

A skill for [Claude Code](https://claude.com/claude-code) that helps it design and build websites with working 3D models, particles, scroll animation, physics, music visuals and animated text. It contains templates you can open and use, plus guides Claude reads when it needs them.

## What it can build

### 3D model viewer
Loads any `.glb` file, sizes and lights it, plays its animations and shows clickable points.

![A yellow robot dancing while it is turned around](previews/model-viewer.webp)

### Particles
60,000 points that turn into shapes, words or a 3D model as you scroll, and scatter from the cursor.

![Particles changing from a galaxy to a knot to the word hello](previews/particle-hero.webp)

### Photoreal landscapes
Dunes, a mountain lake, a winter night and a coast. They have depth, so you can look around and step into them.

![Sand dunes turning into a mountain lake, a snowy cabin under northern lights and a sunset coast](previews/landscapes.webp)

### Scroll story
A product that comes apart and closes again as the page scrolls.

![A camera lens separating into seven parts](previews/scroll-story.webp)

### Endless gallery
A wall of projects you drag in any direction. The cards bend like cloth.

![Coloured project cards bending while they are dragged](previews/drag-gallery.webp)

### 18 text effects
Split-flap, typewriter, scramble, odometer, glitch, marker, liquid fill and more, in one file without dependencies.

![Several headline animations playing in a list](previews/text-effects.webp)

### Physics playground
Letter blocks and toys that fall, pile up and can be grabbed and thrown.

![Painted wooden letter blocks and toys being shaken and thrown, and toy rockets taking off](previews/physics-playground.webp)

### Music visualiser
A disc that moves with a song you pick, the microphone, or a built-in demo tune.

![Rings of bars rising and falling with music](previews/music-visualiser.webp)

### Image effects
Eight ways to change a picture, from the spot you click: water, breaking glass, fire, wet paint, dust, a turning page, a dive into the picture, and ink.

![Realistic landscapes changing through waves, falling glass, burning edges, dripping paint and dust](previews/image-effects.webp)

### Fly-through world
Scroll to fly up a river valley while the day goes from dawn to night. The cabin, boat, rocks, trees and eagles are Blender models, and the cabin door opens when you arrive.

![A river valley changing from morning to night, ending at a cabin with smoke from its chimney and an open door](previews/fly-through.webp)

### Cursor effects
An ink trail, a button that leans towards you, a spotlight and tilting cards.

![A cursor drawing ink, lighting up hidden text and tilting cards](previews/cursor-effects.webp)

### A real page inside 3D
A 3D laptop with a working web page on its screen. You can click and type on it.

![A task being typed on the screen of a 3D laptop](previews/html-in-3d.webp)

### 400,000 particles with WebGPU
A cloud of ink you can stir. Browsers without WebGPU get a smaller version.

![A cloud of dark particles swirling red where the cursor moves](previews/webgpu-particles.webp)

There are also React versions of the model viewer and the particle cloud in [assets/react](assets/react).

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

## Try the templates without Claude

With [Node.js](https://nodejs.org) installed, run this in the folder:

```bash
node scripts/serve.mjs assets
```

Then open one of these:

- http://localhost:5173/templates/model-viewer.html
- http://localhost:5173/templates/particle-hero.html
- http://localhost:5173/templates/scroll-story.html
- http://localhost:5173/templates/drag-gallery.html
- http://localhost:5173/templates/text-effects.html
- http://localhost:5173/templates/physics-playground.html
- http://localhost:5173/templates/music-visualiser.html
- http://localhost:5173/templates/image-effects.html
- http://localhost:5173/templates/landscapes.html
- http://localhost:5173/templates/fly-through.html
- http://localhost:5173/templates/cursor-effects.html
- http://localhost:5173/templates/html-in-3d.html
- http://localhost:5173/templates/webgpu-particles.html

They load their libraries and fonts from the internet, so you need a connection.

## What's inside

| Path | Contents |
|---|---|
| [SKILL.md](SKILL.md) | The workflow, and which technique suits which job |
| [references/libraries.md](references/libraries.md) | Libraries with versions, licences and known clashes |
| [references/3d-models.md](references/3d-models.md) | Loading, lighting, shrinking and fixing 3D models, and making them in Blender |
| [references/landscapes.md](references/landscapes.md) | Realistic places, as pictures with depth or real 3D |
| [assets/models](assets/models) | Cabin, jetty, boat, rocks, trees, laptop, lens and toys, ready to use |
| [references/particles-and-shaders.md](references/particles-and-shaders.md) | Particle systems, backgrounds and image transitions |
| [references/scroll-and-motion.md](references/scroll-and-motion.md) | GSAP, Lenis, CSS scroll animation, dragging |
| [references/text-animations.md](references/text-animations.md) | The 18 effects and when to use them |
| [references/ux-principles.md](references/ux-principles.md) | 58 interface rules with numbers |
| [references/design-direction.md](references/design-direction.md) | Colour, type, layout and 17 sites worth studying |
| [references/copywriting.md](references/copywriting.md) | Page copy that sounds like a person wrote it |
| [references/performance-accessibility.md](references/performance-accessibility.md) | Speed, phones, reduced motion, fallbacks |
| [references/webgpu.md](references/webgpu.md) | Very large particle counts and shaders written in JavaScript |
| [references/gaussian-splats.md](references/gaussian-splats.md) | Showing 3D scans of real places |
| [references/publishing.md](references/publishing.md) | Hosting, link previews, icons, forms and search |
| [references/toolbox.md](references/toolbox.md) | Components, charts, fonts, sounds and other tools |
| [scripts](scripts) | A small local server, a library version checker and two Blender tools |

## Credits

- The topics, the text effects, the UX rules and many of the links come from the resources page at [kenisbuilding.com](https://kenisbuilding.com/resources). The guides are written in new words and the code is original.
- The cabin, boat, trees, laptop, lens, toys, textures and landscapes were made for this repo in [Blender](https://www.blender.org), without outside photos or models. They have the same licence as the code.
- The robot is "RobotExpressive" by Tomás Laulhé (CC0), loaded from the three.js examples.
- Built with [three.js](https://threejs.org), [GSAP](https://gsap.com), [Lenis](https://lenis.darkroom.engineering), [Rapier](https://rapier.rs) and [three-html-render](https://github.com/repalash/three-html-render).

## Licence

[MIT](LICENSE). You can use, change and share it, as long as you keep the licence text. The libraries, fonts, models and websites it links to have their own licences.
