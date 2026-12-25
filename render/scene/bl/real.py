# Realistic procedural surfaces. Everything reads 'grain' (local position + random offset, Z along the fibre), 'rnd' and 'cen' (local position, for end grain).
class G:
    def __init__(s, name):
        old = bpy.data.materials.get(name)
        if old: bpy.data.materials.remove(old)
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.N = s.m.node_tree.nodes; s.L = s.m.node_tree.links; s.b = bsdf(s.m)
    def n(s, t, **kw):
        x = s.N.new('ShaderNode'+t)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def put(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.L.new(v, sock)
        elif v is not None: sock.default_value = (v,v,v,1) if sock.type == 'RGBA' and isinstance(v, (int, float)) else v
    def attr(s, a, fac=False): x = s.n('Attribute', attribute_name=a); return x.outputs['Fac' if fac else 'Vector']
    def math(s, op, a, b=None, c=None, clamp=False):
        x = s.n('Math', operation=op, use_clamp=clamp); s.put(x.inputs[0], a); s.put(x.inputs[1], b)
        if c is not None: s.put(x.inputs[2], c)
        return x.outputs[0]
    def vec(s, op, a, b=None):
        x = s.n('VectorMath', operation=op); s.put(x.inputs[0], a); s.put(x.inputs[1], b); return x.outputs['Value' if op in ('LENGTH','DISTANCE','DOT_PRODUCT') else 'Vector']
    def noise(s, v, scale, detail=5, rough=.55, dist=0):
        x = s.n('TexNoise'); s.put(x.inputs['Vector'], s.vec('MULTIPLY', v, scale) if isinstance(scale, tuple) else v); x.inputs['Scale'].default_value = 1 if isinstance(scale, tuple) else scale
        x.inputs['Detail'].default_value = detail; x.inputs['Roughness'].default_value = rough; x.inputs['Distortion'].default_value = dist; return x.outputs[0], x.outputs[1]
    def voro(s, v, scale, feature='F1', rnd=1):
        x = s.n('TexVoronoi', feature=feature); s.put(x.inputs['Vector'], s.vec('MULTIPLY', v, scale)); x.inputs['Scale'].default_value = 1; x.inputs['Randomness'].default_value = rnd; return x.outputs['Distance']
    def rng(s, v, a, b, c=0, d=1, smooth=True):
        x = s.n('MapRange', interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR'); s.put(x.inputs[0], v)
        for i, k in enumerate((a, b, c, d)): x.inputs[i+1].default_value = k
        return x.outputs[0]
    def ramp(s, v, cols):
        x = s.n('ValToRGB'); e = x.color_ramp.elements
        while len(e) < len(cols): e.new(.5)
        for i, (p, h) in enumerate(cols): e[i].position = p; e[i].color = lin(h)
        s.put(x.inputs[0], v); return x.outputs[0]
    def mix(s, f, a, b, blend='MIX'):
        x = s.n('MixRGB', blend_type=blend); s.put(x.inputs[0], f)
        for i, k in ((1, a), (2, b)): s.put(x.inputs[i], lin(k) if isinstance(k, str) else k)
        return x.outputs[0]
    def pos(s): return s.n('NewGeometry').outputs['Position']
    def up(s):
        x = s.n('SeparateXYZ'); s.L.new(s.n('NewGeometry').outputs['Normal'], x.inputs[0]); return x.outputs[2]
    def ao(s, d=.12): x = s.n('AmbientOcclusion', samples=8); x.inputs['Distance'].default_value = d; return x.outputs['AO']
    def done(s, color, rough, height=None, strength=.6, dist=.01, metal=None, dirt=('#1c150e', .55), aod=.12, view='#888888'):
        if dirt: color = s.mix(s.math('MULTIPLY', s.rng(s.ao(aod), .0, .75, 1, 0), dirt[1]), color, dirt[0])
        s.put(s.b.inputs['Base Color'], color); s.put(s.b.inputs['Roughness'], rough); s.put(s.b.inputs['Metallic'], metal)
        if height is not None: x = s.n('Bump'); x.inputs['Strength'].default_value = strength; x.inputs['Distance'].default_value = dist; s.L.new(height, x.inputs['Height']); s.L.new(x.outputs[0], s.b.inputs['Normal'])
        s.m.diffuse_color = lin(view); return s.m
    def moss(s, color, rough, height, scale=2.2, cover=.58, up=.35, tone=('#1f2610','#434c20','#737a3c')):
        p = s.pos(); a, _ = s.noise(p, scale, 6, .62); f, fc = s.noise(p, 95, 4, .7); m = s.rng(s.math('ADD', a, s.math('MULTIPLY', s.math('SUBTRACT', f, .5), .16)), cover, cover+.07)
        if up is not None: m = s.math('MULTIPLY', m, s.rng(s.up(), up-.3, up+.2))
        return s.mix(m, color, s.ramp(f, [(.28,tone[0]),(.5,tone[1]),(.74,tone[2])])), s.mix(m, rough, (.97,)*3+(1,)), s.math('ADD', height, s.math('MULTIPLY', m, s.math('MULTIPLY_ADD', f, 1.6, .7)))
def wood(name, cols, k=1, lines=1, crack=1, knots=1, grey=.35, moss=None, rough=(.62,.9), strength=.75, greycol='#8d877b', paint=None):
    g = G(name); v = g.vec('MULTIPLY', g.attr('grain'), (k,k,k)); rnd = g.attr('rnd', True)
    _, wc = g.noise(v, (1.6,1.6,.5), 3); v2 = g.vec('ADD', v, g.vec('MULTIPLY', g.vec('SUBTRACT', wc, (.5,.5,.5)), (.09,.09,.09)))
    kd = g.voro(v2, (2.7,2.7,1.5)); kn = g.rng(kd, .10, .17, knots, 0); kw = g.rng(kd, .1, .5, .55*knots, 0)
    a, _ = g.noise(v2, (5.5,5.5,.42), 2, .45); ring = g.math('FRACT', g.math('ADD', g.math('MULTIPLY', a, 13*lines), g.math('MULTIPLY', kw, 3))); late = g.math('MULTIPLY', g.rng(ring, .25, .93), g.rng(ring, .93, 1, 1, 0))
    fib, _ = g.noise(v2, (150,150,3.2), 4, .65); pore, _ = g.noise(v2, (330,330,16), 2, .6); broad, _ = g.noise(v2, (3,3,.7), 4)
    ce = g.voro(g.vec('ADD', v2, g.vec('MULTIPLY', g.vec('SUBTRACT', g.noise(v2, (14,14,3), 4)[1], (.5,.5,.5)), (.05,.05,.05))), (11,11,.75), 'DISTANCE_TO_EDGE'); cm, _ = g.noise(v2, (4,4,1.1), 3)
    cr = g.math('MULTIPLY', g.rng(ce, .006, .04, 1, 0), g.rng(cm, .5, .6, 0, crack))
    tone = g.math('ADD', g.math('MULTIPLY', broad, .55), g.math('MULTIPLY', fib, .45)); c = g.ramp(tone, [(.3,cols[0]),(.5,cols[1]),(.7,cols[2])])
    c = g.mix(g.math('MULTIPLY', late, .55), c, cols[0]); c = g.mix(g.rng(pore, .58, .75, 0, .45), c, cols[0])
    if knots: kr = g.rng(g.math('SINE', g.math('MULTIPLY', kd, 210)), -.6, .8); c = g.mix(kn, c, g.mix(kr, '#23130a', '#5a3218'))
    w, _ = g.noise(v2, (2.3,2.3,1.1), 5, .6); c = g.mix(g.math('MULTIPLY', g.rng(g.math('ADD', w, g.math('MULTIPLY', g.math('SUBTRACT', fib, .5), .5)), .42, .68), grey), c, greycol)
    c = g.mix(1, c, g.ramp(rnd, [(0,'#b4aca4'),(.5,'#e4e0dc'),(1,'#ffffff')]), 'MULTIPLY'); c = g.mix(cr, c, '#0d0805')
    h = g.math('ADD', g.math('MULTIPLY', fib, .55), g.math('MULTIPLY', late, .3)); h = g.math('ADD', h, g.math('MULTIPLY', pore, .18)); h = g.math('ADD', h, g.math('MULTIPLY', kn, .35)); h = g.math('SUBTRACT', h, g.math('MULTIPLY', cr, 2.2))
    r = g.rng(fib, .3, .7, rough[1], rough[0])
    if paint:
        x, _ = g.noise(v2, (9,9,2.1), 8, .68); y, _ = g.noise(g.pos(), 1.3, 3); chip = g.rng(g.math('ADD', g.math('ADD', x, g.math('MULTIPLY', g.math('SUBTRACT', y, .5), .35)), g.math('MULTIPLY', cr, .3)), paint[3], paint[3]+.022)
        pc = g.ramp(broad, [(.3,paint[0]),(.5,paint[1]),(.75,paint[2])]); pc = g.mix(g.rng(late, .3, 1, 0, .16), pc, paint[0]); c = g.mix(chip, pc, g.mix(.45, c, greycol)); c = g.mix(g.math('MULTIPLY', cr, .75), c, '#120b07')
        h = g.mix(chip, g.math('MULTIPLY_ADD', h, .42, .95), h); r = g.mix(chip, g.rng(broad, .3, .7, .38, .55), r)
    if moss: c, r, h = g.moss(c, r, h, *moss)
    return g.done(c, r, h, strength, .006, view=(paint or cols)[1])
def endgrain(name, cols):
    g = G(name); v = g.attr('cen'); x = g.n('SeparateXYZ'); g.L.new(v, x.inputs[0]); fl = g.n('CombineXYZ'); g.L.new(x.outputs[0], fl.inputs[0]); g.L.new(x.outputs[1], fl.inputs[1]); g.put(fl.inputs[2], g.math('MULTIPLY', g.attr('rnd', True), 37)); f = fl.outputs[0]
    f0 = g.n('CombineXYZ'); g.L.new(x.outputs[0], f0.inputs[0]); g.L.new(x.outputs[1], f0.inputs[1]); d = g.vec('LENGTH', f0.outputs[0]); n, _ = g.noise(f, 9, 4); n2, _ = g.noise(f, 70, 5, .7)
    ring = g.math('FRACT', g.math('MULTIPLY', g.math('ADD', d, g.math('MULTIPLY', n, .035)), 95)); late = g.rng(ring, .3, .95)
    an = g.math('ARCTAN2', x.outputs[1], x.outputs[0]); av = g.n('CombineXYZ'); g.L.new(g.math('ADD', g.math('MULTIPLY', an, 1.9), g.math('MULTIPLY', n, 1.2)), av.inputs[0]); g.L.new(g.math('MULTIPLY', d, 3), av.inputs[1]); g.put(av.inputs[2], g.math('MULTIPLY', g.attr('rnd', True), 90))
    e = g.voro(av.outputs[0], (1,1,1), 'DISTANCE_TO_EDGE'); cr = g.math('MULTIPLY', g.rng(e, .004, .03, .85, 0), g.rng(d, .015, .05))
    c = g.ramp(g.math('ADD', g.math('MULTIPLY', n2, .6), g.math('MULTIPLY', n, .4)), [(.32,cols[0]),(.5,cols[1]),(.68,cols[2])]); c = g.mix(g.math('MULTIPLY', late, .6), c, cols[0]); c = g.mix(g.rng(d, .1, .155, 0, .55), c, '#3a2415'); c = g.mix(cr, c, '#1a0f08')
    h = g.math('SUBTRACT', g.math('ADD', g.math('MULTIPLY', n2, .7), g.math('MULTIPLY', late, .35)), g.math('MULTIPLY', cr, 2.4)); return g.done(c, .88, h, .8, .006, view=cols[1])
def rock(name, cols, k=1, moss=(2.4,.6,.35), rough=.92, strength=.9, lichen=.55):
    g = G(name); v = g.vec('MULTIPLY', g.attr('grain'), (k,k,k)); a, ac = g.noise(v, 3.2, 8, .62); b, _ = g.noise(v, 26, 8, .72); s, _ = g.noise(v, 170, 3, .7); vv = g.vec('ADD', v, g.vec('MULTIPLY', ac, (.35,.35,.35)))
    ce = g.voro(vv, (3.1,3.1,3.1), 'DISTANCE_TO_EDGE'); cr = g.math('MULTIPLY', g.rng(ce, .0, .035, 1, 0), g.rng(a, .48, .58)); pit = g.rng(g.voro(v, (34,34,34)), .12, .3, 1, 0)
    c = g.ramp(g.math('ADD', g.math('MULTIPLY', a, .55), g.math('MULTIPLY', b, .45)), [(.32,cols[0]),(.5,cols[1]),(.66,cols[2])]); c = g.mix(g.rng(s, .56, .7, 0, .5), c, cols[2]); c = g.mix(g.rng(s, .44, .3, 0, .55), c, cols[0]); c = g.mix(1, c, g.ramp(g.attr('rnd', True), [(0,'#a59c94'),(.5,'#dcdad6'),(1,'#fffaf0')]), 'MULTIPLY')
    l, _ = g.noise(v, 7.5, 7, .7); c = g.mix(g.rng(l, .62, .66, 0, lichen), c, '#a9ab8e'); c = g.mix(cr, c, '#15120f')
    h = g.math('ADD', g.math('MULTIPLY', a, 1.3), g.math('MULTIPLY', b, 1.0)); h = g.math('ADD', h, g.math('MULTIPLY', s, .22)); h = g.math('SUBTRACT', h, g.math('ADD', g.math('MULTIPLY', cr, 1.4), g.math('MULTIPLY', pit, .3))); r = rough
    if moss: c, r, h = g.moss(c, r, h, *moss)
    return g.done(c, r, h, strength, .016, view=cols[1])
def rusty(name, base='#1d1d1e', rust=.5):
    g = G(name); p = g.attr('grain'); a, _ = g.noise(p, 11, 8, .7); b, _ = g.noise(p, 90, 5, .7); f = g.rng(g.math('ADD', a, g.math('MULTIPLY', g.math('SUBTRACT', b, .5), .3)), 1-rust, 1.1-rust)
    c = g.mix(f, g.mix(b, base, '#3a3a3b'), g.ramp(b, [(.3,'#3b1a0b'),(.5,'#73371a'),(.7,'#a55a2a')])); return g.done(c, g.rng(f, 0, 1, .45, .95), g.math('ADD', g.math('MULTIPLY', a, .8), g.math('MULTIPLY', b, .5)), .5, .004, g.rng(f, 0, 1, .9, .1), view=base)
_o = obj
def obj(name, bm, m, c, *a, **k):   # also remember the plain local position
    o = _o(name, bm, m, c, *a, **k); q = o.data.attributes.new('cen', 'FLOAT_VECTOR', 'POINT')
    for i, v in enumerate(o.data.vertices): q.data[i].vector = v.co
    return o
