"""Bake Blender objects with any (procedural) material into one web-ready .glb.

    blender -b scene.blend -P blender_bake.py -- --objects "Cabin,Porch" --out cabin.glb [--size 2048] [--samples 16] [--keep-origin]

All named objects share one set of images: colour, normal, and roughness/metalness. The .blend file is not changed.
Then shrink it:  npx @gltf-transform/cli optimize cabin.glb cabin.web.glb --compress meshopt --texture-compress webp --simplify false --join false
(optimize merges identical materials. If two parts must stay separate, use the `meshopt` command instead.)
"""
import argparse, math, os, sys, tempfile
import bpy
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--objects", required=True, help="comma-separated object names")
ap.add_argument("--out", required=True)
ap.add_argument("--size", type=int, default=2048)
ap.add_argument("--samples", type=int, default=16)
ap.add_argument("--keep-origin", action="store_true", help="keep object positions (default: move each one to the centre)")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

scene = bpy.context.scene
names = [n.strip() for n in a.objects.split(",") if n.strip()]
missing = [n for n in names if n not in scene.objects]
if missing:
    sys.exit(f"Not in this scene: {', '.join(missing)}. It has: {', '.join(o.name for o in scene.objects if o.type == 'MESH')}")
objs = [scene.objects[n] for n in names]
scene.render.engine = "CYCLES"
scene.cycles.use_denoising = False
for o in scene.objects:
    o.hide_render = o not in objs  # neighbours would darken the result
    o.select_set(False)
for o in objs:
    o.hide_set(False)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    o.data = o.data.copy()
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    for uv in list(o.data.uv_layers):
        o.data.uv_layers.remove(uv)
    o.data.uv_layers.new(name="UVMap")

# One shared layout, so everything fits on one set of images
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=0.2)
bpy.ops.uv.select_all(action="SELECT")
bpy.ops.uv.average_islands_scale()
bpy.ops.uv.pack_islands(margin=2.0 / a.size, rotate=True, shape_method="AABB")
bpy.ops.object.mode_set(mode="OBJECT")

mats = {m for o in objs for m in o.data.materials if m}
target = {}
for m in mats:
    m.use_nodes = True
    target[m] = m.node_tree.nodes.new("ShaderNodeTexImage")
    m.node_tree.nodes.active = target[m]
bsdf = lambda m: next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
tmp = tempfile.mkdtemp()


def bake(name, kind, samples, data):
    img = bpy.data.images.new(name, a.size, a.size, alpha=False)
    img.colorspace_settings.name = "Non-Color" if data else "sRGB"
    for m in mats:
        target[m].image = img
    scene.cycles.samples = samples
    scene.render.bake.margin = 6
    bpy.ops.object.bake(type=kind)
    print("baked", name, flush=True)
    return img


def save(img, name):
    img.filepath_raw = os.path.join(tmp, name + ".png")
    img.file_format = "PNG"
    img.save()
    return img


def show(socket):
    """Send one input of every material out as light, so EMIT can bake it without shadows."""
    for m in mats:
        b = bsdf(m)
        if not b:
            continue
        links, glow, src = m.node_tree.links, b.inputs["Emission Color"], b.inputs[socket]
        for l in list(glow.links):
            links.remove(l)
        if src.links:
            links.new(src.links[0].from_socket, glow)
        else:
            v = src.default_value
            glow.default_value = tuple(v) if hasattr(v, "__len__") else (v, v, v, 1)
        b.inputs["Emission Strength"].default_value = 1


def pixels(img):
    p = np.empty(a.size * a.size * 4, "f4")
    img.pixels.foreach_get(p)
    return p.reshape(-1, 4)


normal = save(bake("normal", "NORMAL", 8, True), "normal")
show("Roughness"); rough = pixels(bake("rough", "EMIT", 3, True))
show("Metallic"); metal = pixels(bake("metal", "EMIT", 3, True))
show("Base Color"); colour = save(bake("colour", "EMIT", a.samples, False), "colour")
packed = np.ones_like(rough)
packed[:, 1], packed[:, 2] = rough[:, 0], metal[:, 0]  # glTF wants roughness in green, metalness in blue
orm = bpy.data.images.new("orm", a.size, a.size, alpha=False)
orm.colorspace_settings.name = "Non-Color"
orm.pixels.foreach_set(packed.ravel())
save(orm, "orm")

mat = bpy.data.materials.new("Baked")
mat.use_nodes = True
N, L, b = mat.node_tree.nodes, mat.node_tree.links, bsdf(mat)


def tex(img):
    t = N.new("ShaderNodeTexImage")
    t.image = img
    return t.outputs[0]


L.new(tex(colour), b.inputs["Base Color"])
split = N.new("ShaderNodeSeparateColor")
L.new(tex(orm), split.inputs[0])
L.new(split.outputs[1], b.inputs["Roughness"])
L.new(split.outputs[2], b.inputs["Metallic"])
nm = N.new("ShaderNodeNormalMap")
L.new(tex(normal), nm.inputs["Color"])
L.new(nm.outputs[0], b.inputs["Normal"])
for o in objs:
    o.data.materials.clear()
    o.data.materials.append(mat)
    o.data.polygons.foreach_set("material_index", [0] * len(o.data.polygons))
    o.data.update()
    if not a.keep_origin:
        o.location = (0, 0, 0)
out = os.path.abspath(a.out)
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=True, export_image_format="WEBP", export_image_quality=82, export_animations=False, export_vertex_color="NONE")
print(f"DONE {out} {os.path.getsize(out) // 1024} KB, {sum(len(o.data.loop_triangles) or len(o.data.polygons) for o in objs)} faces")
