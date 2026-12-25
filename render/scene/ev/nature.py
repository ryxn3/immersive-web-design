# Photographed ground, scanned stones and plants, photographed skies (Poly Haven, CC0). Loaded by env.py.
DE = (os.environ.get('NATURE') or B+'../web/de')+'/'; _im = {}
def img(f, nc=False):
    if (f,nc) not in _im:
        i = bpy.data.images.load(DE+f)
        if nc: i.colorspace_settings.name = 'Non-Color'
        _im[f,nc] = i
    return _im[f,nc]
def photo(g, n, m=2., box=False, k0=.42, k1=.58): # one real material, laid twice at different size and angle so it never repeats visibly -> colour, roughness, height
    p = g.pos(); r = g.n('VectorRotate'); g.L.new(p, r.inputs['Vector']); r.inputs['Angle'].default_value = .83; a = g.vec('MULTIPLY', p, (1/m,)*3); b = g.vec('MULTIPLY', r.outputs[0], (1/(m*1.62),)*3); w,_ = g.noise(p, .55/m, 4, .6); w = g.rng(w, k0, k1); o = []
    for s_, nc in (('Diffuse',False),('Rough',True),('Displacement',True)):
        q = []
        for v in (a,b):
            x = g.n('TexImage', projection='BOX' if box else 'FLAT'); x.image = img(f'tex/{n}-{s_}.jpg', nc); g.L.new(v, x.inputs[0]); q.append(x.outputs[0])
            if box: x.projection_blend = .3
        o.append(g.mix(w, *q))
    return o
def over(g, f, A_, B_): return [g.mix(f, a, b) for a, b in zip(A_, B_)]
def hdri(n, rot=0., strg=1.):
    w = bpy.data.worlds.new('photo'); s.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; bg = next(x for x in N if x.type=='BACKGROUND'); t = N.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(DE+f'sky/{n}_puresky.hdr'); c = N.new('ShaderNodeTexCoord'); r = N.new('ShaderNodeVectorRotate'); r.inputs['Angle'].default_value = math.radians(rot); L.new(c.outputs['Generated'], r.inputs['Vector']); L.new(r.outputs[0], t.inputs[0]); L.new(t.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strg
_sc = {}
def scan(n, only=None): # a scanned thing -> list of protos standing on their own feet, 1 = real size
    if n not in _sc:
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=DE+f'mod/{n}/{n}.gltf'); out = []; bpy.context.view_layer.update()
        for o in [o for o in bpy.data.objects if o not in old]:
            if o.type == 'MESH':
                me = o.data.copy(); me.transform(o.matrix_world); v = np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1,3); lo, hi = v.min(0), v.max(0); v -= np.array([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]]); me.vertices.foreach_set('co', v.ravel()); me.update(); q = bpy.data.objects.new(o.name, me); q['h'] = float(hi[2]-lo[2]); q['w'] = float(max(hi[:2]-lo[:2])); out.append(q)
        for o in [o for o in bpy.data.objects if o not in old and o not in out]: bpy.data.objects.remove(o)
        _sc[n] = out; say('scan', n, [(q.name[:22], round(q['w'],2), round(q['h'],2)) for q in out][:9])
    return [q for q in _sc[n] if not only or any(k in q.name for k in only)]
def lens(focus, f=4.): d = cam.data.dof; d.use_dof = True; d.focus_distance = focus; d.aperture_fstop = f

# ---------- the same real things for the older places: stones, grass, ferns, firs and ground are swapped when a place asks for them
#        ground photo, rock photo, size of the rock photo in metres, which stones
SURF = {'lagoon':('coast_sand_01','coast_sand_rocks_02',8,'dry'), 'meadow':('leafy_grass','aerial_rocks_02',30,'moss'), 'jungle':('forest_leaves_03','mossy_rock',3,'moss'), 'canyon':('red_laterite_soil_stones','cliff_side',22,'dry'), 'mesa':('red_sand','rock_face_03',26,'dry'), 'arch':('red_sand','cliff_side',14,'dry'),
        'glacier':('snow_field_aerial','dark_rock',30,'dry'), 'tundra':('aerial_grass_rock','rock_boulder_dry',20,'dry'), 'snow_village':('snow_02','rock_face_03',26,'dry'), 'milky_way_lake':('ganges_river_pebbles','dark_rock',24,'dry'),
        'hoodoos':('red_sand','rock_face_03',14,'dry'), 'cactus_desert':('dry_river_pebbles','cliff_side',18,'dry'), 'oasis':('sand_01','cliff_side',18,'dry'), 'volcano':('burned_ground_01','dark_rock',24,'dry'), 'lava_field':('burned_ground_01','dark_rock',10,'dry'), 'mars':('rocky_terrain_02','cliff_side',20,'dry'), 'moon':('moon_01','rock_boulder_dry',24,'dry'), 'ice_planet':('snow_field_aerial','dark_rock',24,'dry'), 'fjord':('aerial_grass_rock','aerial_rocks_02',40,'dry'), 'iceberg_bay':('snow_field_aerial','dark_rock',30,'dry'), 'above_clouds':('snow_field_aerial','rock_face_03',40,'dry'), 'autumn_forest':('forest_leaves_02','mossy_rock',3,'moss'), 'birch_wood':('forrest_ground_01','mossy_rock',3,'moss'), 'redwoods':('brown_mud_leaves_01','mossy_rock',3,'moss'), 'bamboo_grove':('forest_leaves_03','mossy_rock',3,'moss'), 'cherry_blossom':('sparse_grass','rock_06',6,'moss'), 'tulip_field':('brown_mud_02','rock_06',6,'dry'), 'wheat_field':('brown_mud_02','rock_06',6,'dry'), 'savanna':('withered_grass','rock_06',8,'dry'), 'swamp':('brown_mud_leaves_01','mossy_rock',3,'moss'), 'sunken_temple':('forest_floor','mossy_rock',3,'moss'), 'tropical_beach':('coast_sand_01','coast_sand_rocks_02',8,'dry'), 'karst_islands':('coast_sand_01','marble_cliff_03',30,'dry'), 'lighthouse_cape':('leafy_grass','rock_face_03',12,'dry'), 'waterfall':('forest_ground_04','mossy_rock',5,'moss'), 'hot_springs':('rocky_terrain_02','rock_06',8,'dry'), 'storm_plains':('withered_grass','rock_06',10,'dry'), 'coral_reef':('coast_sand_01','coral_gravel',4,'dry'), 'kelp_forest':('coast_sand_rocks_02','mossy_rock',4,'moss'), 'glow_forest':('forest_floor','mossy_rock',3,'moss'), 'floating_islands':('leafy_grass','aerial_rocks_02',12,'moss'), 'camp_night':('forrest_ground_01','rock_face_03',16,'moss')}
STONES = {'dry':('namaqualand_boulder_02','namaqualand_boulder_04','namaqualand_boulder_06','boulder_01'), 'moss':('rock_moss_set_01','rock_moss_set_02','boulder_01')}
old_scatter, old_rockset, old_grass, old_flower, old_tree_mats = scatter, rockset, grass, flower, tree_mats; snowy = [False]; swaps = {}
def box_of(o): v = np.empty(len(o.data.vertices)*3,'f4'); o.data.vertices.foreach_get('co', v); v = v.reshape(-1,3); return v.min(0), v.max(0)
def like(old, new, by='h', cols=None, f=.6, lay=0., z=1.): # a real thing in the size of the drawn one, coloured a little like it
    a, b = box_of(old); c, d = box_of(new); k = (b[2]-a[2])/max(1e-6,d[2]-c[2]) if by=='h' else max(b[:2]-a[:2])/max(1e-6,max(d[:2]-c[:2])); k *= z; me = new.data.copy(); v = np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1,3)*k; v[:,2] += a[2]-c[2]*k; me.vertices.foreach_set('co', v.ravel()); me.update()
    if cols: 
        for i, m in enumerate(me.materials): me.materials[i] = dyed(m, cols, f)
    o = bpy.data.objects.new(new.name+'_as_'+old.name, me); o['lay'] = lay; return o
def dyed(m, cols, f): # keeps the light and dark of the photo, moves its colour towards the place
    if m is None: return m
    m = m.copy(); b = bsdf(m); s_ = b.inputs['Base Color']
    if not s_.links: return m
    N, L = m.node_tree.nodes, m.node_tree.links; src_ = s_.links[0].from_socket; bw = N.new('ShaderNodeRGBToBW'); L.new(src_, bw.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(cols): e.new(.5)
    for i, c in enumerate(cols): e[i].position = (.02,.16,.42)[i] if len(cols)==3 else i/(len(cols)-1); e[i].color = lin(c)
    L.new(bw.outputs[0], r.inputs[0]); x = N.new('ShaderNodeMixRGB'); x.inputs[0].default_value = f; L.new(src_, x.inputs[1]); L.new(r.outputs[0], x.inputs[2]); L.new(x.outputs[0], s_); return m
def scatter(proto, P, S, yaw=None, tilt=.06): # as before, and grass lies down in patches, two ways across each other, like after wind and footsteps
    if which in SURF or which == 'river':
        if proto.name.startswith('Spruce_') and not proto.name.endswith('_far') and not snowy[0]:
            if proto.name not in swaps: fs = scan('fir_sapling_medium'); swaps[proto.name] = like(proto, fs[int(proto.name[7])%len(fs)])
            proto = swaps[proto.name]
        lay = proto.get('lay', 0.)
        if lay and len(P):
            n = len(P); yaw = rg.uniform(0,math.tau,n) if yaw is None else yaw; x, y = P[:,0], P[:,1]; u = lay*ss(.02,.30,fbm(x/3.4,y/3.4,41,3)); w = lay*.8*ss(.05,.32,fbm(x/2.6,y/2.6,57,3))*(1-ss(.1,.4,u)); X, Y = u*.86-w*.5, u*.5+w*.86; ca, sa = np.cos(yaw), np.sin(yaw)
            a = np.stack([ca,sa,rg.normal(0,tilt,n)-(ca*X+sa*Y)],1); b = np.stack([-sa,ca,rg.normal(0,tilt,n)-(ca*Y-sa*X)],1); a /= np.linalg.norm(a,axis=1,keepdims=True); b -= a*(a*b).sum(1,keepdims=True); b /= np.linalg.norm(b,axis=1,keepdims=True); h = (np.asarray(S)/2)[:,None]
            V = np.stack([P-a*h-b*h,P+a*h-b*h,P+a*h+b*h,P-a*h+b*h],1).reshape(-1,3); me = bpy.data.meshes.new('pts'); me.from_pydata(V.tolist(),[],np.arange(n*4).reshape(-1,4).tolist()); o = bpy.data.objects.new('pts',me); s.collection.objects.link(o); o.instance_type = 'FACES'; o.use_instance_faces_scale = True; o.show_instancer_for_render = False; c = bpy.data.objects.new(proto.name+'_i',proto.data); s.collection.objects.link(c); c.parent = o; return c
    return old_scatter(proto, P, S, yaw, tilt)
def tree_mats(snow): snowy[0] = bool(snow); return old_tree_mats(snow)
def rockset(cols=('#3a3631','#6b645a','#98907f'), n=3, seed=0, moss=None, k=1.4):
    old = old_rockset(cols, n, seed, moss, k)
    if which not in SURF or which == 'waterfall': return old # its rocks are placed by hand around the falls
    L_ = [q for i in STONES[SURF[which][3]] for q in scan(i)]; return [like(old[i%len(old)], q, 'w', cols, .25 if moss or SURF[which][3]=='moss' else .95 if which in ('moon','ice_planet','glacier','volcano','lava_field','iceberg_bay','above_clouds','mars') else .72) for i, q in enumerate(L_)]
def grass(cols, *a, **k):
    old = old_grass(cols, *a, **k)
    if which not in SURF: return old
    q = scan('grass_medium_01'); swaps['grass'] = swaps.get('grass',-1)+1; return like(old, q[(swaps['grass']*4+1)%len(q)], 'h', cols, .62, .9, .8)
def flower(name, kind, *a, **k):
    old = old_flower(name, kind, *a, **k)
    if which not in SURF or kind != 'fern': return old
    q = scan('fern_02'); swaps['fern'] = swaps.get('fern',-1)+1; return like(old, q[swaps['fern']%len(q)], 'w')
def mean_of(im): a = np.empty(im.size[0]*im.size[1]*im.channels,'f4'); im.pixels.foreach_get(a); a = a.reshape(-1,im.channels)[::37,:3]; return (np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4)).mean(0)
def real_ground(m, flat, steep, size): # the place keeps its colours, the photos add the grain, the stones and the bumps
    g = G.__new__(G); g.m = m; g.N = m.node_tree.nodes; g.L = m.node_tree.links; g.b = bsdf(m); c_ = g.b.inputs['Base Color']; n_ = g.b.inputs['Normal']; c0 = c_.links[0].from_socket if c_.links else tuple(c_.default_value); n0 = n_.links[0].from_socket if n_.links else None
    A, B_ = photo(g, flat, 2.4), photo(g, steep, size, True); Bf = photo(g, steep, size*9.3, True); unit = lambda q, n: g.vec('MULTIPLY', q, tuple(float(1/max(.02,v)) for v in mean_of(img(f'tex/{n}-Diffuse.jpg')))); k = g.rng(g.up(), .62, .80); far = g.n('CameraData').outputs['View Distance']
    wide = g.rng(far, size*5, size*40); col = g.mix(k, g.mix(wide, unit(B_[0], steep), unit(Bf[0], steep)), unit(A[0], flat)); # large pattern far away, so the photo does not repeat visibly
    near_ = g.math('ADD', g.math('MULTIPLY', k, g.rng(far, 25, 220, .85, .0)), g.math('MULTIPLY', g.math('SUBTRACT', 1, k), g.rng(far, 400, 5200, .85, .45))); out = g.vec('MULTIPLY', c0, col) if isinstance(c0, bpy.types.NodeSocket) else col; mx = g.mix(near_, c0, out); g.L.new(mx, c_)
    h = g.mix(k, g.mix(wide, B_[2], Bf[2]), A[2]); b = g.n('Bump'); g.L.new(near_, b.inputs['Strength']); g.L.new(h, b.inputs['Height']); g.put(b.inputs['Distance'], g.math('ADD', g.math('MULTIPLY', k, .04), g.math('MULTIPLY', g.math('SUBTRACT', 1, k), size*.02)))
    if n0: g.L.new(n0, b.inputs['Normal'])
    g.L.new(b.outputs[0], n_); say('real ground', m.name, flat, steep)
def finish():
    if which not in SURF: return
    done_ = set()
    for o in list(s.collection.objects):
        if o.type == 'MESH' and o.name.split('.')[0] in ('ground','arch') and o.data.materials and o.data.materials[0] and o.data.materials[0].name not in done_:
            m = o.data.materials[0]; b = bsdf(m)
            lo, hi = box_of(o)
            if b.inputs['Alpha'].links or b.inputs['Transmission Weight'].default_value > 0 or hi[2]-lo[2] < .01: continue # water
            done_.add(m.name); real_ground(m, *SURF[which][:3])
    if which == 'meadow': H_m = lambda x, y: ground_z(x, y); strew(scan('dandelion_01')+scan('celandine_01'), 2600, H_m, 1.3, 40, .8, 1.5, None, 1.2)
def ground_z(x, y): # height of the finished ground, straight from the mesh
    o = next(o for o in s.collection.objects if o.name.split('.')[0]=='ground'); 
    if 'gz' not in swaps:
        from mathutils.kdtree import KDTree
        v = np.empty(len(o.data.vertices)*3,'f4'); o.data.vertices.foreach_get('co', v); v = v.reshape(-1,3); v = v[np.hypot(v[:,0],v[:,1])<60]; t = KDTree(len(v)); [t.insert((float(p[0]),float(p[1]),0.),i) for i,p in enumerate(v)]; t.balance(); swaps['gz'] = (t,v)
    t, v = swaps['gz']; return np.array([v[t.find((float(a),float(b),0.))[1]][2] for a,b in zip(np.ravel(x),np.ravel(y))]).reshape(np.shape(x))

def ridged(x, y, z=0., o=8): # mountain ridges with side ridges, 0..1, instead of single spikes
    q = .22*fbm(x*1.3,y*1.3,z+5,3); x = x+q; y = y+.22*fbm(x*1.3+7,y*1.3,z+9,3); r = 0; p = 1; a = .55
    for i in range(o): n = (1-np.clip(np.sqrt(pn(x*2.05**i+i*13.7,y*2.05**i-i*7.9,z)**2+.006),0,1))**1.6; r = r+a*n*(.35+.65*p); p = np.clip(n*1.15,0,1); a *= .43
    return np.clip((r-.22)*1.15,0,1)
def e_river():
    R_ = np.random.default_rng(5); cx = lambda y: 5.2*np.sin(y/17+.5)-5.2*math.sin(.5)+2.5*np.sin(y/41); hw = lambda y: 5.3+1.0*np.sin(y/9.+1)+.012*np.clip(y,0,200)
    RP = [(8.5,.26),(17,.42),(28,.5),(43,.6),(62,.7),(88,.8),(120,.9)]; bend = lambda x,y: y+.10*(x-cx(y))+.9*np.sin((x-cx(y))*.55+y*.05)
    W_ = lambda x,y: sum(h*ss(a-.7,a+.7+.01*a,bend(x,y)) for a,h in RP)+.006*np.clip(y,0,400)
    rap = lambda x,y: sum(np.exp(-((bend(x,y)-a+.5)/(1.1+.012*a))**2) for a,h in RP)
    def H(x,y):
        u = x-cx(y); a = np.abs(u); w = hw(y); w0 = W_(x,y); r = np.hypot(x,y); o = np.clip(a-w,0,None); bed = w0-(.62+.22*fbm(x/2.3,y/2.3,1,3))*np.clip(1-(a/w)**2,0,1)
        lo = np.where(u>0,.10,.24); bank = lo*np.minimum(o,4.5)+.42*np.clip(o-4.5,0,14)*np.where(u>0,.7,1.1); hill = 95*ss(14,230,a)*(.75+.55*fbm(x/110,y/110,3,5)); far = 1050*ss(260,2700,r)*ridged(x/1500+3.1,y/1500,7)*ss(-300,1100,a*1.4+.15*y)
        return bed*(a<w)+(w0+bank)*(a>=w)+hill+far+ss(-.5,1.5,a-w)*(.07*fbm(x/.9,y/.9,2,4)+.28*fbm(x/5,y/5,4,3)*ss(1,6,o))
    at = lambda x,y,z: {'rv':np.abs(x-cx(y))-hw(y),'dp':W_(x,y)-z}
    g = G('riverground'); p = g.pos(); rv = g.attr('rv',True); dp = g.attr('dp',True); n,_ = g.noise(p,.55,6,.6); n2,_ = g.noise(p,.12,5,.6); up = g.up(); A = lambda a,b: g.math('ADD',a,b); M = lambda a,b: g.math('MULTIPLY',a,b); S = lambda a,b: g.math('SUBTRACT',a,b)
    bedl = over(g, g.rng(n,.40,.60), photo(g,'ganges_river_pebbles',1.5), photo(g,'river_small_rocks',2.4)); fl = over(g, g.rng(n2,.42,.56), photo(g,'forest_leaves_02',2.2), photo(g,'forrest_ground_01',2.)); fl = over(g, g.rng(n,.36,.56), fl, photo(g,'leafy_grass',2.)); vd = g.n('CameraData').outputs['View Distance']; fl = [g.mix(g.rng(vd,4,70,.35,.92), fl[0], g.mix(1,fl[0],'#5d6f45','MULTIPLY'))]+list(fl[1:]); rk = photo(g,'mossy_rock',3.,True)
    k = g.rng(A(rv,M(S(n,.5),4.5)),1.3,2.3); c,r,h = over(g,k,bedl,fl); st = g.rng(A(up,M(S(n,.5),.3)),.72,.60); c,r,h = over(g,M(st,g.rng(rv,2.,5.)),(c,r,h),rk)
    wet = g.rng(A(dp,M(S(n,.5),.10)),-.16,-.03); c = g.mix(wet,c,g.mix(1,c,'#8d8378','MULTIPLY')); r = g.mix(wet,r,.22); deep = g.rng(dp,.0,.95); c = g.mix(deep,c,g.mix(1,c,'#5f8c78','MULTIPLY')); c = g.mix(g.math('MULTIPLY',deep,.55),c,'#16302a')
    fan(H, g.done(c,r,h,.9,.035,dirt=None), .5, 5200, 1500, 1250, math.radians(52), at)
    # ---- stones in the water make it pile up in front and leave foam behind
    bs = scan('boulder_01')+scan('rock_moss_set_01')+scan('rock_moss_set_02'); rk_ = []
    for a,h_ in RP: rk_ += [(cx(np.float64(a))+t*hw(a),a+R_.uniform(-.8,.6),R_.uniform(.28,.62)*(1+.006*a)) for t in np.linspace(-.92,.92,6)+R_.uniform(-.12,.12,6)]
    rk_ += [(cx(np.float64(y))+R_.uniform(-.95,.95)*hw(y),y,R_.uniform(.16,.5)) for y in R_.uniform(3.2,110,46)]; rk_ = np.array([q for q in rk_ if not (q[1]<7 and abs(q[0]-1.2)<1.1)]); iw = R_.integers(0,len(bs),len(rk_))
    for i,b_ in enumerate(bs):
        q = rk_[iw==i]
        if len(q): sz = q[:,2]*2/b_['w']; scatter(b_, np.stack([q[:,0],q[:,1],W_(q[:,0],q[:,1])-sz*b_['h']*R_.uniform(.35,.6,len(q))],1), sz, tilt=.14)
    # ---- the water: a real surface with ripples, steps and foam
    nv, nu = int(1700*max(.6,QF)), int(420*max(.6,QF)); y = np.geomspace(.55,230,nv)[:,None]; t = np.linspace(-1,1,nu)[None,:]; x = cx(y)+t*(hw(y)+.35); y = y+0*t; u = x-cx(y); rp = rap(x,y); z = W_(x,y)
    lod = ss(60,12,y); z = z+(.020+.085*rp)*fbm(u*1.1,y*.8,0,4)+(.007+.030*rp)*lod*(1-2*np.abs(fbm(u*3.1+.6*fbm(u,y,4,2),y*2.1,3,4)))+.0035*lod*fbm(u*11,y*7,6,3); fo = np.clip(rp*1.15*ss(-.30,.28,fbm(u*1.5,y*1.2,9,4)),0,1); tr = np.zeros_like(z)
    for a,_h in RP: dn = a-bend(x,y); tr += np.where(dn>0,np.exp(-dn/(2.6+.03*a)),0)
    fo = np.maximum(fo,np.clip(tr,0,1)*.85*ss(.06,.34,fbm(u*2.4,y*.55,12,5)))
    for X,Y,Rr in rk_:
        d = np.hypot(x-X,y-Y-Rr*.75); z += .16*Rr*np.exp(-(d/(Rr*.75))**2); dn = Y-y; sd = np.abs(x-X); wk = np.where(dn>-.2*Rr,np.exp(-np.clip(dn,0,None)/(3.2*Rr)),0); z -= .12*Rr*np.exp(-(sd/(Rr*.8))**2)*wk; fo = np.maximum(fo,wk*np.exp(-((sd-(Rr*.75+.12*np.clip(dn,0,None)))/(Rr*.34+.05*np.clip(dn,0,None)))**2)*ss(-.35,.25,fbm(x*3,y*2,int(X*7)%50,4))*.95)
    fo *= ss(1.03,.93,np.abs(t)); w = G('riverwater'); p = w.pos(); a1,_ = w.noise(p,(9,6,9),5,.6,.6); a2,_ = w.noise(p,(38,27,38),5,.72,.5); fa = w.attr('foam',True); f = w.rng(w.math('ADD',w.math('MULTIPLY',fa,1.15),w.math('SUBTRACT',w.math('MULTIPLY',a2,.75),w.math('MULTIPLY',w.math('SUBTRACT',1,a1),.45))),.42,.78)
    cam_ = w.n('CameraData').outputs['View Distance']; hh = w.math('ADD',a1,w.math('MULTIPLY',a2,w.math('MULTIPLY',f,1.2))); wm = w.done((.80,.93,.89,1),w.math('ADD',w.rng(cam_,6,90,.015,.16,False),w.math('MULTIPLY',f,.1)),hh,.55,.03,dirt=None); w.b.inputs['IOR'].default_value = 1.33; w.b.inputs['Transmission Weight'].default_value = 1.
    fb = w.n('BsdfPrincipled'); fb.inputs['Base Color'].default_value = (.86,.90,.91,1); fb.inputs['Roughness'].default_value = .55; fb.inputs['Subsurface Weight'].default_value = .25; w.L.new(next(q for q in w.N if q.type=='BUMP').outputs[0],fb.inputs['Normal']); m1 = w.n('MixShader'); w.L.new(f,m1.inputs[0]); w.L.new(w.b.outputs[0],m1.inputs[1]); w.L.new(fb.outputs[0],m1.inputs[2]); lp = w.n('LightPath'); tb = w.n('BsdfTransparent'); tb.inputs[0].default_value = (.78,.90,.86,1); m2 = w.n('MixShader'); w.L.new(lp.outputs['Is Shadow Ray'],m2.inputs[0]); w.L.new(m1.outputs[0],m2.inputs[1]); w.L.new(tb.outputs[0],m2.inputs[2]); w.L.new(m2.outputs[0],next(q for q in w.N if q.type=='OUTPUT_MATERIAL').inputs['Surface'])
    gridmesh('river',np.stack([x,y,z],-1).reshape(-1,3),nu,nv,wm,{'foam':fo.reshape(-1)}); say('water')
    # ---- banks
    off = lambda x,y: np.abs(x-cx(y))-hw(y); pat = lambda x,y,s_,q: fbm(x/s_,y/s_,q,3)
    sm = scan('rock_07')+scan('rock_09')+scan('stone_01'); strew(sm,26000,H,1.2,70,.35,2.6,lambda x,y,z:(off(x,y)>-1.6)&(off(x,y)<2.6+2.2*pat(x,y,3,1)),1.6,.9,.35,-.02,2.6); strew(bs,900,H,3.5,150,.22,.95,lambda x,y,z:(off(x,y)>-.6)&(off(x,y)<9)&(pat(x,y,6,8)>-.15),1.5,.9,.25,-.12,2.)
    gr = scan('grass_medium_01'); [q.__setitem__('lay',.9) for q in gr]; strew(gr,17000,H,1.6,75,.45,1.15,lambda x,y,z:(off(x,y)>1.2+1.6*pat(x,y,2.5,2))&(pat(x,y,4,5)>-.22),1.5,.9,.26,-.02); strew(scan('fern_02'),3800,H,3,75,.7,1.7,lambda x,y,z:(off(x,y)>2.5)&(pat(x,y,5,14)>-.05),1.4,.9,.2); strew(scan('shrub_02'),420,H,7,110,.35,.9,lambda x,y,z:(off(x,y)>3)&(pat(x,y,9,21)>0),1.3,.9,.1); strew(scan('nettle_plant')+scan('weed_plant_02'),3600,H,2,40,.8,1.9,lambda x,y,z:off(x,y)>1.6,1.4,.9,.2); strew(scan('moss_01'),2600,H,2,30,.8,2.,lambda x,y,z:(off(x,y)>.8)&(off(x,y)<7),1.4,.9,.2)
    strew(scan('fir_sapling')+scan('pine_sapling_small'),520,H,6,120,.8,2.1,lambda x,y,z:(off(x,y)>3.2)&(pat(x,y,8,31)>-.05),1.3,.9,.06); fir = scan('fir_sapling_medium'); strew(fir,1500,H,15,330,.9,2.3,lambda x,y,z:(off(x,y)>5.5+.01*y)&(pat(x,y,24,33)>-.35),1.25,.85,.03,-.1); sprucebelt(H,60000,230,2600,1.1,2.,-9,520,lambda x,y,z:off(x,y)>9,pw=1.1)
    dt = scan('dead_tree_trunk')+scan('dead_tree_trunk_02'); 
    for i,(X,Y,r_,sc,dz) in enumerate(((-4.2,10.4,.35,1.5,.05),(6.9,14.,2.5,1.3,.1),(-6.5,24,1.1,1.7,.1))): scatter(dt[i%len(dt)],np.array([[X+cx(np.float64(Y)),Y,float(max(H(np.array([X+cx(np.float64(Y))]),np.array([Y]))[0],W_(X+cx(np.float64(Y)),np.float64(Y))-.12))+dz]]),[sc],yaw=np.array([r_]),tilt=.05)
    strew(scan('tree_stump_01')+scan('dry_branches_medium_01')+scan('root_cluster_01'),60,H,5,60,.6,1.1,lambda x,y,z:(off(x,y)>1.5)&(off(x,y)<9),1.3,.9,.12)
    X0 = .9; z0 = float(W_(np.float64(X0),np.float64(0)))+1.05; look((X0,0,z0),(cx(np.float64(24.)),24,z0+1.55),23); lens(9.,2.8); hdri('kloofendal_misty_morning',160,1.); air((.70,.77,.84),1/2600,160,14,.25,sat=1.06,wm=lambda x,y,z:(np.abs(x-cx(y))<hw(y)-.15)&(y>5)&(np.abs(z-W_(x,y))<.25))
