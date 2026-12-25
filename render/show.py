"""Builds a place inside an open Blender so you can look around in it. Nothing is rendered.
In Blender: Scripting > Open > show.py > Run. Then use the "Places" tab in the side bar (press N in the 3D view)."""
import bpy, bmesh, math, os, sys, time, traceback
import numpy as np
HERE = globals().get('RENDER_DIR') or os.path.dirname(os.path.abspath(bpy.context.space_data.text.filepath if getattr(bpy.context.space_data, 'text', None) else __file__)); HERE = HERE.replace('\\', '/'); S = HERE+'/scene'
KINDS = ('objects', 'meshes', 'materials', 'images', 'worlds', 'cameras', 'lights', 'scenes', 'collections', 'node_groups', 'curves')
state = globals().get('state') or {'made': {}, 'log': ''}
DEEP = 4000 # the 3D view also draws the original of every copied plant: keep those far below the ground
light = {}
LIMIT = 4_000_000 # triangles on screen; the render still uses everything

def clean():
    for k in ('scenes', 'objects', 'meshes', 'materials', 'images', 'worlds', 'cameras', 'lights', 'curves', 'node_groups', 'collections'):
        names = state['made'].get(k, ()); box = getattr(bpy.data, k)
        for n in names:
            x = box.get(n)
            if x and not (k == 'scenes' and len(bpy.data.scenes) == 1): box.remove(x)
    state['made'] = {}

SKY = (.42, .55, .70)
def average(im): # mean colour of a picture, leaving out see-through parts
    if im.name not in light:
        w, h = im.size; k = im.copy(); k.scale(min(w, 32), min(h, 32)); a = np.empty(len(k.pixels), 'f4'); k.pixels.foreach_get(a); bpy.data.images.remove(k); a = a.reshape(-1, 4); light[im.name] = tuple((a[:, :3]*a[:, 3:]).sum(0)/max(1e-3, a[:, 3].sum())) if len(a) and a[:, 3].sum() > 0 else (.5, .5, .5)
    return light[im.name]
def colour(sock, deep=0): # follow the wires of a material back to its main colour
    if not sock.is_linked or deep > 14: v = sock.default_value; return tuple(v[:3]) if hasattr(v, '__len__') else (v, v, v)
    n = sock.links[0].from_node; mix = lambda a, b, f: tuple(x*(1-f)+y*f for x, y in zip(a, b))
    if n.type == 'TEX_IMAGE': return average(n.image) if n.image else (.5, .5, .5)
    if n.type == 'VALTORGB': c = n.color_ramp.evaluate(.5); return tuple(c[:3])
    if n.type in ('MIX_RGB', 'MIX'):
        q = [i for i in n.inputs if i.enabled]; f, a, b = q[0], q[-2], q[-1]; f = .5 if f.is_linked else (f.default_value if not hasattr(f.default_value, '__len__') else .5); A, B = colour(a, deep+1), colour(b, deep+1); return mix(A, tuple(x*y for x, y in zip(A, B)) if n.blend_type == 'MULTIPLY' else B, f)
    if n.type == 'VECT_MATH' and n.operation == 'MULTIPLY': A, B = colour(n.inputs[0], deep+1), colour(n.inputs[1], deep+1); return tuple(x*y for x, y in zip(A, B))
    for i in n.inputs:
        if i.type == 'RGBA': return colour(i, deep+1)
    return (.5, .5, .5)
def paint(s): # simple colours for the light view
    for m in {m for o in s.collection.all_objects if o.type == 'MESH' for m in o.data.materials if m}:
        b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m.node_tree else None
        if not b: continue
        try: c = colour(b.inputs['Base Color'])
        except Exception: c = (.5, .5, .5)
        a = b.inputs['Alpha']; m.diffuse_color = (*[min(1, max(0, float(x))) for x in c], 1 if a.is_linked else a.default_value)
        if b.inputs['Transmission Weight'].default_value > .5: m.diffuse_color = (.20, .36, .40, 1)
def tris(me): return max(1, len(me.loops)-2*len(me.polygons))
def simple(me, want): # a light stand-in: fewer but larger leaves for plants, a coarser shape for stones
    key = (me.name, int(math.log2(max(1, want))));
    if key in light: return light[key]
    n = tris(me); f = want/n
    if f >= .8: light[key] = me; return me
    nv = len(me.vertices); e = np.empty(len(me.edges)*2, 'i4'); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); lab = np.arange(nv)
    for _ in range(60): # which corners belong together
        m = np.minimum(lab[e[:, 0]], lab[e[:, 1]]); new = lab.copy(); np.minimum.at(new, e[:, 0], m); np.minimum.at(new, e[:, 1], m); new = new[new]
        if (new == lab).all(): break
        lab = new
    _, lab, size = np.unique(lab, return_inverse=True, return_counts=True); lab = lab.ravel(); out = me.copy()
    if len(size) > 60:
        big = size > .02*nv; keep = big | (np.random.default_rng(3).random(len(size)) < f); grow = min(3., f**-.5); v = np.empty(nv*3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); mid = np.stack([np.bincount(lab, v[:, k]) for k in range(3)], 1)/size[:, None]
        g = np.where(big, 1., grow)[lab][:, None]; v = mid[lab]+(v-mid[lab])*g; out.vertices.foreach_set('co', v.astype('f4').ravel()); bm = bmesh.new(); bm.from_mesh(out); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[int(q)] for q in np.flatnonzero(~keep[lab])], context='VERTS'); bm.to_mesh(out); bm.free()
    if tris(out) > want*1.6:
        o = bpy.data.objects.new('tmp', out); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = max(.004, want/tris(out)); dg = bpy.context.evaluated_depsgraph_get(); out2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); out = out2
    light[key] = out; return out

def tree_for(c): # young firs have half a million triangles each: a plain spruce of the same height stands in
    if not c.name.startswith(('fir_', 'pine_')): return None
    a = next((m for m in bpy.data.meshes if m.name == 'Spruce_%d' % (len(c.name) % 3+1)), None)
    if not a: return None
    key = ('tree', c.data.name)
    if key not in light:
        z = lambda me: (min(v.co.z for v in me.vertices), max(v.co.z for v in me.vertices)); b, d = z(a), z(c.data); me = a.copy(); k = (d[1]-d[0])/(b[1]-b[0]); v = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)*k; v[:, 2] += d[0]-b[0]*k; me.vertices.foreach_set('co', v.ravel()); me.update(); light[key] = me
    return light[key]

def lighten(s): # the screen shows light stand-ins, and the real scans close to the camera. The render uses the real ones everywhere
    light.clear(); P = [o for o in s.collection.objects if o.instance_type == 'FACES' and o.children]; proto = {o: next((c for c in o.children if c.type == 'MESH'), None) for o in P}; P = [o for o in P if proto[o]]
    n = {o: len(o.data.polygons)*tris(proto[o].data) for o in P}; total = sum(n.values()); root = sum(v**.4 for v in n.values()) or 1; shown = 0; eye = np.array(s.camera.location)
    def put(o, c, v, me): # one group of copies
        nonlocal shown
        k = len(v)
        if not k: return
        shown += k*tris(me); v = v.copy(); v[..., 2] += DEEP; q = bpy.data.meshes.new('screen'); q.from_pydata(v.reshape(-1, 3).tolist(), [], np.arange(k*4).reshape(-1, 4).tolist()); q = bpy.data.objects.new('screen_'+o.name, q); s.collection.objects.link(q); q.location.z = -DEEP; q.instance_type = 'FACES'; q.use_instance_faces_scale = True; q.show_instancer_for_viewport = False; q.hide_render = True
        d = bpy.data.objects.new('screen_'+c.name, me); s.collection.objects.link(d); d.parent = q; d.matrix_basis = c.matrix_basis; d.hide_render = True
        for q in d.material_slots: # recoloured stones: show the new colour, not the photo
            m = q.material; b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m and m.node_tree else None
            if b and not b.inputs['Alpha'].is_linked and any(n.type == 'RGBTOBW' for n in m.node_tree.nodes):
                w = light.get(('plain', m.name)) or bpy.data.materials.new('screen_'+m.name); light[('plain', m.name)] = w; w.use_nodes = True; w.diffuse_color = (*[float(x) for x in colour(b.inputs['Base Color'])], 1); next(n for n in w.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = w.diffuse_color; q.link = 'OBJECT'; q.material = w
    for o in P:
        c = proto[o]; f = len(o.data.polygons); one = tris(c.data); share = max(6000, LIMIT*n[o]**.4/root) if total > LIMIT else n[o]; v = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 4, 3)
        if f*one <= share: put(o, c, v, c.data)
        else:
            v = v[np.argsort(np.linalg.norm(v.mean(1)-eye, axis=1))]; tree = tree_for(c); near = 0 if tree else min(f, int(share*.4/one)); rest = f-near; want = max(60, share*.6/max(1, rest)); me = tree or simple(c.data, want); k = min(rest, max(1, int(share*.9/tris(me)))); w = v[near:]
            if k < rest: w = w[np.sort(np.argsort(np.arange(rest)*np.random.default_rng(1).uniform(.35, 1, rest))[:k])]
            put(o, c, v[:near], c.data); put(o, c, w, me)
        o.hide_viewport = True
        for d in o.children: d.hide_viewport = True
    return total, int(shown)

def show(name):
    ed = bpy.context.preferences.edit; undo = ed.use_global_undo; ed.use_global_undo = False # undo steps of whole landscapes would fill the memory
    try: build(name)
    finally: ed.use_global_undo = undo
def build(name):
    t = time.time(); clean(); before = {k: set(getattr(bpy.data, k).keys()) for k in KINDS}
    with bpy.data.libraries.load(S+'/bl/web-models.blend', link=False) as (a, b): b.scenes = ['Web models']
    old = sys.argv; sys.argv = ['x', name, '1100', '1', S+'/bl/']; os.environ.pop('CHECK', None); g = {'__name__': 'place'}
    try:
        code = open(S+'/ev/env.py', encoding='utf8').read().split('# ---------- render, then add air')[0]; exec(compile(code, 'env.py', 'exec'), g); s = g['s']
        for c in s.collection.children: c.hide_viewport = c.hide_render # the originals of the copies
        full, shown = lighten(s)
        for o in s.collection.objects:
            if o.instance_type == 'FACES': o.show_instancer_for_viewport = False
        paint(s); s.name = name; s.render.engine = 'CYCLES'; s.eevee.taa_samples = 4; s.view_settings.exposure = g.get('haze', {}).get('expo', 0) if isinstance(g.get('haze'), dict) else 0
        w = bpy.context.window or bpy.context.window_manager.windows[0]; w.scene = s
        for a in w.screen.areas:
            if a.type == 'VIEW_3D': v = a.spaces.active; v.clip_end = 60000; v.region_3d.view_perspective = 'CAMERA'; v.shading.type = 'SOLID'; v.shading.light = 'STUDIO'; v.shading.color_type = 'TEXTURE'; v.shading.show_shadows = False; v.shading.show_cavity = False; v.shading.show_object_outline = False; v.shading.show_backface_culling = False; v.shading.background_type = 'VIEWPORT'; v.shading.background_color = SKY; v.overlay.show_overlays = False
        state['log'] = f'{name}: ready after {time.time()-t:.0f} s, {len(s.collection.objects)} objects, {full/1e6:.1f} million triangles, {shown/1e6:.1f} on screen'
    except Exception: state['log'] = name+': '+traceback.format_exc()[-900:]
    finally: sys.argv = old; state['made'] = {k: set(getattr(bpy.data, k).keys())-before[k] for k in KINDS}
    print(state['log'], flush=True)

def picture(folder): # what the 3D view shows, as a small file
    w = bpy.context.window_manager.windows[0]; s = w.scene; a = next(a for a in w.screen.areas if a.type == 'VIEW_3D'); q = s.render; q.resolution_x, q.resolution_y, q.resolution_percentage = 960, 540, 100
    if hasattr(q.image_settings, 'media_type'): q.image_settings.media_type = 'IMAGE'
    q.image_settings.file_format = 'JPEG'; q.filepath = f'{folder}/{s.name}.jpg'
    with bpy.context.temp_override(window=w, area=a, region=next(r for r in a.regions if r.type == 'WINDOW')): bpy.ops.wm.redraw_timer(type='DRAW_WIN_SWAP', iterations=1); bpy.ops.render.opengl(write_still=True, view_context=True)
def tour(names, folder=None): # one place after another
    state['tour'] = list(names); state['done'] = []; state['folder'] = folder; state['step'] = 'build'
    def go():
        if state['step'] == 'picture':
            state['step'] = 'build'
            try: picture(state['folder'])
            except Exception as e: state['done'][-1] += '  no picture: '+str(e)[:200]
            return 2.
        if not state['tour']: return None
        show(state['tour'].pop(0)); state['done'].append(state['log'])
        if state['folder']: state['step'] = 'picture'
        return 2. if state['tour'] or state['folder'] else None
    bpy.app.timers.register(go, first_interval=.5)
class PLACE_OT_tour(bpy.types.Operator):
    bl_idname = 'place.tour'; bl_label = 'Build all, one after another'; bl_description = 'Press again to stop after the current one'
    def execute(self, c):
        if state.get('tour'): state['tour'] = []
        else: tour(NAMES)
        return {'FINISHED'}
def places():
    import re; return re.search(r"WAITING = '([^']*)'", open(HERE+'/render.py', encoding='utf8').read())[1].split()
class PLACE_OT_show(bpy.types.Operator):
    bl_idname = 'place.show'; bl_label = 'Build this place'; bl_description = 'Builds the place in this Blender. Takes about a minute, nothing is rendered'; name: bpy.props.StringProperty()
    def execute(self, c): show(self.name); self.report({'INFO'}, state['log'][:200]); return {'FINISHED'}
class PLACE_PT_list(bpy.types.Panel):
    bl_label = 'Places'; bl_idname = 'PLACE_PT_list'; bl_space_type = 'VIEW_3D'; bl_region_type = 'UI'; bl_category = 'Places'
    def draw(self, c):
        self.layout.label(text='Click one to build it'); self.layout.operator('place.tour', text='Stop after this one' if state.get('tour') else 'Build all, one after another'); f = self.layout.grid_flow(columns=2, align=True)
        for n in NAMES: f.operator('place.show', text=n.replace('_', ' ').capitalize()).name = n
NAMES = places()
for k in (PLACE_OT_show, PLACE_OT_tour, PLACE_PT_list):
    old = getattr(bpy.types, k.__name__, None)
    if old: bpy.utils.unregister_class(old)
    bpy.utils.register_class(k)
