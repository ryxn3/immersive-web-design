# Landscapes and realistic places

How to make a dune field, forest, winter night or coast that looks like a photo and still loads quickly.

## Contents
1. Picture with depth, or real 3D? 2. Using landscapes.html 3. Rendering your own place 4. What makes it look real 5. Real 3D worlds 6. Keeping it fast

## 1. Picture with depth, or real 3D?

| | Picture with depth (`landscapes.html`) | Real 3D (`fly-through.html`) |
|---|---|---|
| Look | As good as the renderer: soft light, millions of needles | Good, limited by the visitor's graphics chip |
| Movement | Look around a little, step forward a little | Go anywhere |
| Download | Under 1 MB per place, less on phones | About 7 MB in total |
| Good for | Hero sections, chapters, travel, food, games | Journeys, maps, games |

Choose the picture unless the visitor has to travel through the place.

## 2. Using landscapes.html

Each `<section data-scene="dunes">` uses `assets/landscapes/dunes.webp`, `dunes-small.webp` (phones) and `dunes-data.webp`. In the data picture red means near, green means water and blue means sky. The shader moves near pixels further than far ones, ripples the green area and drifts the blue one at night.

- `data-focus` (0 to 1) is the part of the picture a tall phone screen keeps in view.
- `AIR` sets what floats in front: sand, snow, pollen, spray.
- Keep the movement small. Past about 3% of the width, the areas hidden behind near objects start to smear.
- Without WebGL the plain pictures are shown, so write real `alt` text.

## 3. Rendering your own place

Any Blender scene with a camera works:

```
blender -b place.blend -P scripts/blender_depth_photo.py -- --name canyon --out renders --width 2400 --water-level 0
```

Add `--water-tolerance 1.5` for a sea with waves. Then make the web versions: the picture at WebP quality 84, a 1400px copy as `-small`, and the data picture at 1200px and quality 92. Before saving the data picture, close the small holes in the red channel (a maximum filter of 21px, then a minimum filter of 17px). Otherwise trees smear into stripes and outlines tear when the view moves.

A photo works too, if a depth-estimation tool makes the red channel. Check the photo's licence.

Render small first (640px, 12 samples) and fix the composition and the light there. Only then render at full size.

## 4. What makes it look real

- **Low sun from the side.** 5 to 15 degrees up. Light from behind the camera is flat, and a shadowed foreground looks dead.
- **Something near, something middle, something far.** Footprints or boulders, then trees or a cabin, then ridges.
- **Air.** Mix in haze by distance, more of it low down, in the colour of the sky at the horizon. Too much turns mountains into cardboard.
- **Shapes from nature's rules.** Mountains need water erosion, not only noise. Dunes have a gentle side and a steep one of about 32 degrees, with ripples that fade in the distance.
- **Break up every surface** at three sizes: big patches, medium stains, fine grain.
- **Leaves let light through.** Mix in about 40% translucency. In Cycles raise the transparent bounces to 128 or more, or dense trees turn black.
- **Hide repeats** by rotating, scaling and tinting copies, and by leaving clearings.

## 5. Real 3D worlds

`fly-through.html` shows the parts:

- **Ground**: one mesh, with grass, pebbles and rock chosen by height and slope in the shader. Rock is mapped from two sides so cliffs don't stretch. Each picture is sampled at two sizes to hide the repeat.
- **Trees**: a trunk plus flat branch cards with a see-through picture. Point the normals outwards from the tree, and light both sides the same, or the cards look like paper. Near trees have 1,660 triangles and far ones 308.
- **Copies**: `InstancedMesh`, refilled as the camera moves, so only nearby trees and grass are detailed.
- **Water**: a `Reflector` with a wave shader on computers, a painted sky on phones.
- `alphaToCoverage` on needles gave white sparkles here. `alphaTest` at 0.36 did not.

## 6. Keeping it fast

- Measure on an ordinary laptop with built-in graphics.
- Watch the time between frames and lower quality in steps: sharpness, and how often shadows and the mirror update. Don't switch shadows off while it runs, because that rebuilds every shader and freezes the page. `pace()` in `fly-through.html` does this.
- Leave out trees behind the fog, behind the camera and off to the side.
- Phones: no mirror, no shadows, half the trees, a smaller cabin texture.
