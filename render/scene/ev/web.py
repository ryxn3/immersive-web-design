# finished renders -> pictures for the web (full, small, data, strip) + list
import sys,os,glob
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor as T
d=sys.argv[1]; os.makedirs(d,exist_ok=True); force=set(sys.argv[2:])
def one(n):
    if n not in force and os.path.exists(f'{d}/{n}-data.webp') and os.path.getmtime(f'{d}/{n}-data.webp')>os.path.getmtime(f'final/{n}.png'): return
    im=Image.open(f'final/{n}.png').convert('RGB'); z=Image.open(f'final/{n}_d.png').convert('RGB')
    q=86
    while True: # busy pictures such as grass get a little less quality, so none is over 520 KB
        im.save(f'{d}/{n}.webp',quality=q,method=6)
        if os.path.getsize(f'{d}/{n}.webp')<520e3 or q<=60: break
        q-=6
    im.resize((1280,720),Image.LANCZOS).save(f'{d}/{n}-small.webp',quality=70,method=6); im.resize((320,180),Image.LANCZOS).save(f'{d}/{n}-thumb.webp',quality=72,method=6)
    r,g,b=z.resize((1200,675),Image.BOX).split(); r=r.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(17)).filter(ImageFilter.GaussianBlur(1.2))
    Image.merge('RGB',(r,g.filter(ImageFilter.GaussianBlur(1)),b.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2)))).save(f'{d}/{n}-data.webp',quality=86,method=6)
ns=sorted(os.path.basename(f)[:-6] for f in glob.glob('final/*_d.png'))
with T(4) as t: list(t.map(one,ns))
s={k:sum(os.path.getsize(f'{d}/{n}{k}.webp') for n in ns)//1024 for k in('','-small','-data','-thumb')}; print(len(ns),s,sum(s.values())//1024,'MB')
