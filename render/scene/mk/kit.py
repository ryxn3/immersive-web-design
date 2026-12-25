# Part builders and baked-in realism for the model library. Z up, front is -Y, models are about 1.5 units tall and stand on z = 0.
import numpy as np, os
C=None; CUR='Body'; NODES={}; CLIPS=[]; KEEP=set(); PI=math.pi; TAU=math.tau
def V3(a): return Vector(a)
def node(name='Body',piv=(0,0,0),parent=None):   # everything built after this belongs to a separate, movable part
    global CUR; CUR=name; NODES.setdefault(name,(V3(piv),parent)); return name
def spin(n,axis='z',sec=4,turns=1,clip=None): CLIPS.append(('spin',n,'xyz'.index(axis),sec,turns,clip or n+'_Spin'))
def swing(n,axis,deg,sec=1.6,clip=None,loop=False): CLIPS.append(('swing',n,'xyz'.index(axis),sec,deg,clip or n+'_Open',loop))
def lift(n,vec,sec=1.6,clip=None): CLIPS.append(('lift',n,vec,sec,0,clip or n+'_Lift'))
def reg(o): o['nd']=CUR; return o
# ---------- shapes
def bx(s,loc,m,bev=.02,rot=(0,0,0),seg=3,**k): return reg(box('p',s,loc,m,C,bev,seg,rot,**k))
def la(prof,m,loc=(0,0,0),rot=(0,0,0),seg=56,**k): return reg(lathe('p',prof,m,C,seg,loc,rot,**k))
def rprof(r,h,b=.02,n=4): # rounded cylinder profile
    b=min(b,r*.95,h*.49); P=[(0,0)]; P+=[(r-b+b*math.sin(i/n*PI/2),b-b*math.cos(i/n*PI/2)) for i in range(n+1)]; P+=[(r-b+b*math.cos(i/n*PI/2),h-b+b*math.sin(i/n*PI/2)) for i in range(n+1)]; return P+[(0,h)]
def cy(r,h,loc,m,rot=(0,0,0),bev=.02,seg=48): return la(rprof(r,h,bev),m,loc,rot,seg)
def between(a,b,r,m,seg=20,bev=.005): a,b=V3(a),V3(b); d=b-a; return cy(r,d.length,a,m,d.to_track_quat('Z','Y').to_euler(),bev,seg)
def sp(r,loc,m,sc=(1,1,1),rot=(0,0,0),u=48,v=28):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=r); bmesh.ops.scale(bm,vec=sc,verts=bm.verts); return reg(obj('p',bm,m,C,loc,rot))
def tb(pts,r,m,closed=False,seg=14,cap=True,flat=1,loc=(0,0,0),rot=(0,0,0),smooth=0,twist=0): # tube along points; r is a number or a function of 0..1
    P=[V3(p) for p in pts]
    for _ in range(smooth):
        Q=[]; n=len(P)
        if not closed: Q.append(P[0])
        for i in range(n if closed else n-1): a,b=P[i],P[(i+1)%n]; Q+=[a.lerp(b,.25),a.lerp(b,.75)]
        if not closed: Q.append(P[-1])
        P=Q
    n=len(P); T=[(P[(i+1)%n]-P[i-1]).normalized() if closed or 0<i<n-1 else ((P[1]-P[0]) if i==0 else (P[-1]-P[-2])).normalized() for i in range(n)]
    N=T[0].orthogonal().normalized(); bm=bmesh.new(); R_=[]
    fr=[]
    for i in range(n):
        N=(N-T[i]*N.dot(T[i])).normalized(); fr.append(N.copy())
    for i in range(n):
        N=fr[i]; Bn=T[i].cross(N); q=r(i/(n-1)) if callable(r) else r; tw=twist*i/n; R_.append([bm.verts.new(P[i]+(N*math.cos(a+tw)+Bn*math.sin(a+tw)*flat)*q) for a in [k/seg*TAU for k in range(seg)]])
    for i in range(n if closed else n-1):
        A,B=R_[i],R_[(i+1)%n]; off=0
        if closed and i==n-1: off=min(range(seg),key=lambda o:(A[0].co-B[o].co).length)
        for k in range(seg): bm.faces.new([A[k],A[(k+1)%seg],B[(k+1+off)%seg],B[(k+off)%seg]])
    if cap and not closed: bm.faces.new(R_[0][::-1]); bm.faces.new(R_[-1])
    return reg(obj('p',bm,m,C,loc,rot))
def ring(R0,r,loc,m,rot=(0,0,0),seg=64,s2=14,flat=1,arc=1): return tb([(R0*math.cos(i/seg*TAU*arc),R0*math.sin(i/seg*TAU*arc),0) for i in range(seg if arc==1 else seg+1)],r,m,arc==1,s2,True,flat,loc,rot)
def ex(poly,d,m,loc=(0,0,0),rot=(0,0,0),bev=.02,seg=3,holes=()): # flat outline (x,y) pushed up z by d
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; b=min(bev,d*.49); cu.extrude=d/2-b; cu.bevel_depth=b; cu.bevel_resolution=seg; cu.offset=-b
    for pl in [poly,*holes]:
        s=cu.splines.new('POLY'); s.points.add(len(pl)-1); s.use_cyclic_u=True
        for i,(x,y) in enumerate(pl): s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new('c',cu); C.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.translate(bm,vec=(0,0,d/2),verts=bm.verts); q=reg(obj('p',bm,m,C,loc,rot,axis=1)); flat35(q); return q
def flat35(o,a=32):
    bpy.context.view_layer.objects.active=o; smart(o,a); return o
def rr(w,h,r,n=8): return [(sx*(w/2-r)+r*math.cos(a0+i/n*PI/2),sy*(h/2-r)+r*math.sin(a0+i/n*PI/2)) for sx,sy,a0 in ((1,1,0),(-1,1,PI/2),(-1,-1,PI),(1,-1,PI*1.5)) for i in range(n+1)]
def circ(r,n=48,x=0,y=0): return [(x+r*math.cos(i/n*TAU),y+r*math.sin(i/n*TAU)) for i in range(n)]
def spl(pts,n=8,closed=True): # smooth outline through points
    P=[V3((*p,0)) if len(p)==2 else V3(p) for p in pts]; k=len(P); out=[]
    for i in range(k if closed else k-1):
        g=lambda j:P[j%k] if closed else P[max(0,min(k-1,j))]; a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for q in range(n): t=q/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return [(p.x,p.y) if len(pts[0])==2 else tuple(p) for p in out]
def mod(o,*ms): # ('SUBSURF',dict(levels=2)) ...
    for t,k in ms:
        q=o.modifiers.new('m',t); [setattr(q,a,b) for a,b in k.items()]
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); o.modifiers.clear(); o.data=me; me.shade_smooth(); return o
def sub(o,n=2): return mod(o,('SUBSURF',dict(levels=n,render_levels=n)))
def warp(o,f): # f(Vector)->Vector on every point
    for v in o.data.vertices: v.co=f(v.co.copy())
    o.data.update(); return o
def lump(o,a,k,seed=0,oct=3): # soft organic unevenness along the normals
    ns=[v.normal.copy() for v in o.data.vertices]
    for v,n in zip(o.data.vertices,ns): v.co+=n*a*noise.fractal(v.co*k+V3((seed*7.1,seed*3.3,seed)),1,2,oct)
    o.data.update(); return o
def quad(w,h,loc,m,rot=(PI/2,0,0),r=.0): # flat picture area with clean 0..1 texture coordinates, corners rounded by r
    pl=rr(w,h,r,8) if r else [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]
    bm=bmesh.new(); u=bm.loops.layers.uv.new('UVMap'); v=[bm.verts.new((x,y,0)) for x,y in pl]; f=bm.faces.new(v)
    for l in f.loops: l[u].uv=(l.vert.co.x/w+.5,l.vert.co.y/h+.5)
    o=obj('p',bm,m,C,loc,rot); o['quad']=1; return reg(o)
def text(s,size,loc,m,d=.01,rot=(PI/2,0,0),font='C:/Windows/Fonts/ariblk.ttf',al='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.extrude=d; c.align_x=al; c.align_y='CENTER'; c.font=bpy.data.fonts.load(font,check_existing=True); c.resolution_u=4; o=bpy.data.objects.new('t',c); C.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); bm=bmesh.new(); bm.from_mesh(me); q=reg(obj('p',bm,m,C,loc,rot,smooth=False)); return q
def dup(o,loc=None,rot=None,sc=None):
    q=o.copy(); q.data=o.data.copy(); C.objects.link(q); q['nd']=CUR
    if loc is not None: q.location=loc
    if rot is not None: q.rotation_euler=rot
    if sc is not None: q.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc
    return q
# ---------- materials, made once per look
_M={}
def once(f):
    def g(*a,**k):
        q=(f.__name__,a,tuple(sorted(k.items())))
        if q not in _M: _M[q]=f(f.__name__+str(len(_M)),*a,**k)
        return _M[q]
    return g
def _edge(g,d=.02): x=g.n('AmbientOcclusion',samples=8,inside=True); x.inputs['Distance'].default_value=d; return g.rng(x.outputs['AO'],.42,.8,1,0)
G.edge=_edge
def shade(h,k): h=h.lstrip('#'); return '#'+''.join('%02x'%max(0,min(255,int(int(h[i:i+2],16)*k))) for i in(0,2,4))
@once
def paint(n,h,rough=.32,wear=.0,under='#8b8782',coat=1,dirt=.35,um=1):
    g=G(n); p=g.attr('grain'); a,_=g.noise(p,3,5,.6); b,_=g.noise(p,38,5,.7); s,_=g.noise(p,260,2); c=g.mix(g.rng(a,.3,.7,0,.35),h,shade(h,.86)); r=g.math('ADD',g.rng(a,.3,.7,rough*.8,rough*1.25),g.rng(b,.5,.75,0,.12)); H=g.math('MULTIPLY',s,.12); me=0
    if wear: e=g.math('MULTIPLY',g.edge(.03),g.rng(b,.36,.5)); w=g.math('MAXIMUM',e,g.rng(g.math('ADD',b,g.math('MULTIPLY',a,.35)),.90-wear*.2,.94-wear*.2)); c=g.mix(w,c,under); r=g.mix(w,r,.45); me=g.math('MULTIPLY',w,um); H=g.math('SUBTRACT',H,g.math('MULTIPLY',w,.8))
    return g.done(c,r,H,.35,.003,me,dirt=('#17120d',dirt))
@once
def metal(n,h='#c9ccd0',rough=.28,brush=0,dirt=.4,tarn=None):
    g=G(n); p=g.attr('grain'); a,_=g.noise(p,4,6,.6); f,_=g.noise(p,(9,9,240) if brush==1 else (240,240,5) if brush else 70,4,.7); c=g.mix(g.rng(f,.3,.7,0,.35),h,shade(h,.82))
    if tarn: c=g.mix(g.rng(g.math('ADD',a,g.math('MULTIPLY',f,.25)),.56,.74,0,.75),c,tarn)
    return g.done(c,g.math('ADD',g.rng(a,.3,.72,rough*.75,rough*1.5),g.rng(f,.4,.7,0,.08)),f,.18,.002,1,dirt=('#0f0c09',dirt))
@once
def plast(n,h,rough=.45,grainy=1,dirt=.3): g=G(n); p=g.attr('grain'); a,_=g.noise(p,3.5,5); s,_=g.noise(p,210,3,.6); return g.done(g.mix(g.rng(a,.3,.7,0,.25),h,shade(h,.9)),g.rng(a,.3,.7,rough*.85,rough*1.2),s,.25*grainy,.003,0,dirt=('#0b0a09',dirt))
@once
def leather(n,h,k=1,gr=1.):
    g=G(n); p=g.attr('grain'); a,_=g.noise(p,3,6,.6); v=g.voro(g.vec('ADD',p,g.vec('MULTIPLY',g.noise(p,9,3)[1],(.05,.05,.05))),(52*k,52*k,52*k),'DISTANCE_TO_EDGE'); w=g.rng(v,0,.16); e=g.edge(.05); c=g.mix(g.rng(a,.32,.7),shade(h,.72),h); c=g.mix(g.math('MULTIPLY',e,.35*gr),c,shade(h,1.5)); c=g.mix(g.math('MULTIPLY',g.math('SUBTRACT',1,w),.5*gr),c,shade(h,.45)); return g.done(c,g.rng(a,.3,.7,.42,.62),g.math('ADD',g.math('MULTIPLY',w,gr),g.math('MULTIPLY',a,.8)),.5*(.35+.65*gr),.006,0)
@once
def cloth(n,h,k=1,mel=.4):
    g=G(n); p=g.attr('grain'); x=g.n('SeparateXYZ'); g.L.new(p,x.inputs[0]); s=lambda i:g.math('SINE',g.math('MULTIPLY',x.outputs[i],190*k)); w=g.math('ADD',g.math('MULTIPLY',s(0),s(2)),g.math('MULTIPLY',s(1),s(2))); a,_=g.noise(p,3,5); b,_=g.noise(p,130,4,.7); c=g.mix(g.rng(b,.3,.7,0,mel),h,shade(h,1.35)); c=g.mix(g.rng(a,.3,.7,0,.35),c,shade(h,.75)); c=g.mix(g.rng(w,-.2,-1,0,.4),c,shade(h,.5)); return g.done(c,.93,g.math('ADD',w,g.math('MULTIPLY',b,1.6)),.45,.004,0)
@once
def blotch(n,cols,k=6,rough=.6,bump=.4,fine=60,dirt=.3,dist=.01,det=6):
    g=G(n); p=g.attr('grain'); a,_=g.noise(p,k,det,.62); b,_=g.noise(p,fine,4,.65); t=g.math('ADD',g.math('MULTIPLY',a,.72),g.math('MULTIPLY',b,.28)); return g.done(g.ramp(t,[(.32,cols[0]),(.5,cols[1]),(.68,cols[2])]),g.rng(a,.3,.7,rough*.85,min(1,rough*1.15)),g.math('ADD',a,g.math('MULTIPLY',b,.5)),bump,dist,0,dirt=('#1a0f08',dirt))
@once
def heightcol(n,stops,rough=.6,k=5,wob=.15,ax=2,bump=.4): # colour by height on the part itself, for toasted buns, fruit, planets
    g=G(n); x=g.n('SeparateXYZ'); g.L.new(g.attr('cen'),x.inputs[0]); a,_=g.noise(g.attr('grain'),k,6,.6); b,_=g.noise(g.attr('grain'),70,4,.7); t=g.math('ADD',x.outputs[ax],g.math('MULTIPLY',g.math('SUBTRACT',a,.5),wob*2)); t=g.math('ADD',t,g.math('MULTIPLY',g.math('SUBTRACT',b,.5),wob*.5)); return g.done(g.ramp(t,list(stops)),rough,g.math('ADD',a,g.math('MULTIPLY',b,.4)),bump,.008,0,dirt=('#1a0f08',.25))
def glass(h='#ffffff',a=.16,rough=.03,name='Glass'):
    m=mat(f'{name}_{h[1:]}_{int(a*100)}',h,rough,0,0,a); m.blend_method='BLEND'; m.surface_render_method='BLENDED'; KEEP.add(m.name); return m
def liquid(h,a=.8): return glass(h,a,.05,'Liquid')
def glow(h,e=2,name='Glow'): m=mat(f'{name}_{h[1:]}',h,.5,0,e); KEEP.add(m.name); return m
def screen(img='wall'):
    nm='Screen'; m=bpy.data.materials.get(nm)
    if m: return m
    m=bpy.data.materials.new(nm); m.use_nodes=True; b=bsdf(m); x=m.node_tree.nodes.new('ShaderNodeTexImage'); x.image=bpy.data.images.load(D+'wall.png',check_existing=True); m.node_tree.links.new(x.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1; b.inputs['Base Color'].default_value=(.01,.01,.01,1); b.inputs['Roughness'].default_value=.12; KEEP.add(nm); return m
def oak(k=1.6): return _w('oak',k,('#6e4a2a','#a8794a','#cfa06a'),.1)
def walnut(k=1.6): return _w('walnut',k,('#2a170d','#4e2d1a','#734a2c'),.04)
def pine(k=1.5): return _w('pine',k,('#a4713a','#d19c5c','#ecc48a'),.05)
def oldwood(k=1.2): return _w('oldwood',k,('#2f2117','#5a4431','#86705a'),.55)
def _w(n,k,c,gr):
    q=(n,k)
    if q not in _M: _M[q]=wood(n+str(k),c,k,1,1 if n=='oldwood' else .25,.6 if n!='walnut' else .2,gr,None,(.38,.62) if n!='oldwood' else (.62,.92),.45)
    return _M[q]
def stone(cols=('#4b4844','#7d7870','#a8a297'),k=1.2,moss=None):
    q=('stone',cols,k,moss)
    if q not in _M: _M[q]=rock('stone'+str(len(_M)),cols,k,moss,.9,.8,.2)
    return _M[q]
def rust(base='#2a2a2c',a=.45):
    q=('rust',base,a)
    if q not in _M: _M[q]=rusty('rust'+str(len(_M)),base,a)
    return _M[q]
CHROME=lambda:metal('#e2e5e8',.08); STEEL=lambda:metal('#b7bbc0',.3,2); DARK=lambda:metal('#3b3d41',.38); GOLD=lambda:metal('#e8b04a',.2,0,.5); BRASS=lambda:metal('#c69a4b',.3,0,.6,'#6b4a22'); COPPER=lambda:metal('#c9744a',.3,0,.5,'#5d3524'); RUBBER=lambda:plast('#17181a',.78)
