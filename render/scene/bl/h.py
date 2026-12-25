import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler, noise
R = random.Random(11)
def scene():
    s = bpy.data.scenes.get('Web models') or bpy.data.scenes.new('Web models')
    bpy.context.window.scene = s; return s
def col(name):
    s = scene(); c = bpy.data.collections.get(name)
    if not c: c = bpy.data.collections.new(name); s.collection.children.link(c)
    return c
def clear(name):
    c = col(name)
    for o in list(c.objects):
        d = o.data; bpy.data.objects.remove(o)
        if d is not None and d.users == 0 and isinstance(d, bpy.types.Mesh): bpy.data.meshes.remove(d)
    return c
def lin(h):
    h = h.lstrip('#'); v = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in v) + (1,)
def bsdf(m): return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
def mat(name, hexc, rough=.6, metal=0, emit=0, alpha=1, coat=0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True; b = bsdf(m)
    b.inputs['Base Color'].default_value = lin(hexc); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Alpha'].default_value = alpha
    if emit: b.inputs['Emission Color'].default_value = lin(hexc); b.inputs['Emission Strength'].default_value = emit
    m.diffuse_color = lin(hexc); return m
def grain(name, cols, scale=(14, 14, 1.1), rough=.75, bump=.35, detail=6, spots=None):
    """Procedural surface driven by the 'grain' attribute, so each part keeps its own direction and offset."""
    old = bpy.data.materials.get(name)
    if old: bpy.data.materials.remove(old)
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; N = t.nodes; L = t.links; b = bsdf(m)
    a = N.new('ShaderNodeAttribute'); a.attribute_name = 'grain'; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale; L.new(a.outputs['Vector'], mp.inputs['Vector'])
    n = N.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value = detail; n.inputs['Scale'].default_value = 1; n.inputs['Distortion'].default_value = .6; L.new(mp.outputs[0], n.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[0].color = lin(cols[0]); e[1].position = .72; e[1].color = lin(cols[2]); k = e.new(.5); k.color = lin(cols[1]); L.new(n.outputs[0], r.inputs[0])
    v = N.new('ShaderNodeAttribute'); v.attribute_name = 'rnd'; h = N.new('ShaderNodeHueSaturation'); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .72; mr.inputs[4].default_value = 1.25
    L.new(v.outputs['Fac'], mr.inputs[0]); L.new(mr.outputs[0], h.inputs['Value']); L.new(r.outputs[0], h.inputs['Color']); out = h.outputs[0]
    if spots:
        g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeTexNoise'); s.inputs['Scale'].default_value = spots[1]; s.inputs['Detail'].default_value = 5; L.new(g.outputs['Position'], s.inputs['Vector'])
        sr = N.new('ShaderNodeValToRGB'); sr.color_ramp.elements[0].position = spots[2]; sr.color_ramp.elements[1].position = spots[2]+.1; L.new(s.outputs[0], sr.inputs[0])
        mx = N.new('ShaderNodeMixRGB'); mx.inputs[2].default_value = lin(spots[0]); L.new(sr.outputs[0], mx.inputs[0]); L.new(out, mx.inputs[1]); out = mx.outputs[0]
    L.new(out, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if bump:
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    m.diffuse_color = lin(cols[1]); return m
def obj(name, bm, m, c, loc=(0,0,0), rot=(0,0,0), smooth=True, axis=2, rnd=None):
    me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for x in (m if isinstance(m, (list, tuple)) else [m]): me.materials.append(x)
    me.shade_smooth() if smooth else me.shade_flat()
    off = Vector((R.random()*50, R.random()*50, R.random()*50)); g = me.attributes.new('grain', 'FLOAT_VECTOR', 'POINT'); q = me.attributes.new('rnd', 'FLOAT', 'POINT'); rv = R.random() if rnd is None else rnd
    for i, v in enumerate(me.vertices):
        p = v.co; p = Vector((p.y, p.z, p.x)) if axis == 0 else Vector((p.x, p.z, p.y)) if axis == 1 else p
        g.data[i].vector = p + off; q.data[i].value = rv
    o = bpy.data.objects.new(name, me); o.location = loc; o.rotation_euler = rot; c.objects.link(o); return o
def box(name, s, loc, m, c, bev=.02, seg=2, rot=(0,0,0), axis=None, wob=0, rnd=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    if wob:
        for v in bm.verts: v.co += Vector((R.uniform(-1,1), R.uniform(-1,1), R.uniform(-1,1)))*wob
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(s)*.45), segments=seg, profile=.6, affect='EDGES')
    return obj(name, bm, m, c, loc, rot, axis=max(range(3), key=lambda i: s[i]) if axis is None else axis, rnd=rnd)
def lathe(name, prof, m, c, seg=48, loc=(0,0,0), rot=(0,0,0), mats=None, closed=False):
    """prof = [(r, z)], spun round Z. mats = material index per profile segment."""
    bm = bmesh.new(); rings = []
    for r, z in prof: rings.append([bm.verts.new((0,0,z))] if r < 1e-6 else [bm.verts.new((r*math.cos(i/seg*math.tau), r*math.sin(i/seg*math.tau), z)) for i in range(seg)])
    n = len(rings); pairs = [(i, (i+1) % n) for i in range(n if closed else n-1)]
    for k, (a, b) in enumerate(pairs):
        A, B = rings[a], rings[b]
        for i in range(seg):
            j = (i+1) % seg; f = [A[0], B[j], B[i]] if len(A) == 1 else [A[i], A[j], B[0]] if len(B) == 1 else [A[i], A[j], B[j], B[i]]
            if len(A) == 1 and len(B) == 1: continue
            fc = bm.faces.new(f); fc.material_index = mats[k] if mats else 0
    return obj(name, bm, m, c, loc, rot)
def smart(o, ang=35):
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]): bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = name; o.data.name = name; return o
def tris(o): return sum(len(p.vertices)-2 for p in o.data.polygons)
