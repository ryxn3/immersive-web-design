"""Render the active camera of a .blend into the two pictures landscapes.html needs.

    blender -b place.blend -P blender_depth_photo.py -- --name canyon --out folder [--width 2400] [--samples 48] [--water-level 0] [--water-tolerance 0.1]

folder/canyon.png       the picture
folder/canyon-data.png  red = how near, green = water (where the surface sits at --water-level), blue = sky
Convert both to WebP: npx sharp-cli, squoosh, or Pillow. Keep the data picture at quality 90 or more.
"""
import argparse, os, sys
import bpy
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--name", required=True)
ap.add_argument("--out", default=".")
ap.add_argument("--width", type=int, default=2400)
ap.add_argument("--samples", type=int, default=48)
ap.add_argument("--water-level", type=float)
ap.add_argument("--water-tolerance", type=float, default=0.1, help="raise it for a sea with waves")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

s = bpy.context.scene
cam = s.camera
if not cam:
    sys.exit("This scene has no active camera.")
W, H = a.width, round(a.width * 9 / 16)
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W, H, 100
s.render.engine = "CYCLES"
s.cycles.samples = a.samples
s.cycles.use_denoising = True
s.cycles.transparent_max_bounces = max(128, s.cycles.transparent_max_bounces)  # fewer turns dense leaves black
s.view_layers[0].use_pass_z = True
im = s.render.image_settings
if hasattr(im, "media_type"):
    im.media_type = "MULTI_LAYER_IMAGE"
im.file_format, im.color_depth = "OPEN_EXR_MULTILAYER", "32"
os.makedirs(a.out, exist_ok=True)
base = os.path.join(os.path.abspath(a.out), a.name)
s.render.filepath, s.render.use_file_extension = base + ".exr", False
bpy.ops.render.render(write_still=True)

import OpenImageIO as oiio
f, i, layers = oiio.ImageInput.open(base + ".exr"), 0, {}
while f.seek_subimage(i, 0):
    spec = f.spec()
    px = f.read_image(i, 0, 0, spec.nchannels, "float")
    layers.update({n: px[..., k] for k, n in enumerate(spec.channelnames)})
    i += 1
f.close()
rgb = np.stack([next(v for k, v in layers.items() if k.endswith("Combined." + c)) for c in "RGB"], -1)
dist = next(v for k, v in layers.items() if "Depth" in k)
sky = dist > 5e4


def image(name, data, colour):
    img = bpy.data.images.new(name, W, H, alpha=False, float_buffer=colour)
    if not colour:
        img.colorspace_settings.name = "Non-Color"
    px = np.ones((H, W, 4), "f4")
    px[..., :3] = data[::-1]
    img.pixels.foreach_set(px.ravel())
    return img


if hasattr(im, "media_type"):
    im.media_type = "IMAGE"
im.file_format, im.color_mode, im.color_depth = "PNG", "RGB", "8"
image("photo", rgb, True).save_render(base + ".png", scene=s)  # goes through the scene's own colour look

sw, d = cam.data.sensor_width, None
u, v = np.meshgrid((np.arange(W) + 0.5) / W - 0.5, 0.5 - (np.arange(H) + 0.5) / H)
d = np.stack([u * sw, v * sw * H / W, np.full_like(u, -cam.data.lens)], -1)
d = (d / np.linalg.norm(d, axis=-1, keepdims=True)) @ np.array(cam.matrix_world.to_3x3()).T
height = cam.matrix_world.translation.z + d[..., 2] * np.minimum(dist, 5e4)
near = np.percentile(dist[~sky], 0.5)
data = np.zeros((H, W, 3), "f4")
data[..., 0] = np.sqrt(np.clip(near / dist, 0, 1))
if a.water_level is not None:
    data[..., 1] = (np.abs(height - a.water_level) < a.water_tolerance) & ~sky
data[..., 2] = sky
img = image("data", data, False)
img.filepath_raw, img.file_format = base + "-data.png", "PNG"
img.save()
os.remove(base + ".exr")
print("DONE", base + ".png", base + "-data.png")
