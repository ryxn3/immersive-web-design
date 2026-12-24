import sys,json,subprocess,os,numpy as np
from concurrent.futures import ProcessPoolExecutor as PP
from scipy.io import wavfile
import imageio_ffmpeg,make,more
F=imageio_ffmpeg.get_ffmpeg_exe(); O=sys.argv[1]; only=set(sys.argv[2:])
def go(n):
    ti,cat,use,lp,lv,f=make.S[n]; mp=f'{O}/{n}.mp3'
    if n in only or not os.path.exists(mp) or os.path.getmtime(mp)<os.path.getmtime(f'wav/{n}.wav'): subprocess.run([F,'-y','-v','error','-i',f'wav/{n}.wav','-c:a','libmp3lame','-q:a','5' if lp else '4',mp],check=True)
    r,x=wavfile.read(f'wav/{n}.wav'); x=x/32768.; m=x.mean(1); d=len(m)/r; sp=abs(np.fft.rfft(m))**2; fr=np.fft.rfftfreq(len(m),1/r); cen=(sp*fr).sum()/sp.sum(); w=max(1,int(.05*r)); cs=np.cumsum(np.pad(m**2,(w,0))); en=np.sqrt(np.maximum(cs[w:]-cs[:-w],0)/w); W=[]
    if abs(m[0])>.03 and not lp: W.append('start')
    if abs(m[-1])>.01 and not lp: W.append('end')
    if (abs(x)>.995).sum()>20: W.append('clip')
    if cen>6500: W.append('bright')
    if en.max()<.01: W.append('quiet')
    if lp and en.max()/np.percentile(en,5)>12: W.append('uneven')
    c=np.corrcoef(x[:,0],x[:,1])[0,1]
    if c<-.2: W.append('phase')
    a=np.argmax(en>en.max()*.25)/r
    if a>.35 and not lp and cat not in('movement','music'): W.append(f'late {a:.2f}')
    b=np.array([np.sqrt((sp[(fr>=lo)&(fr<hi)]).sum()) for lo,hi in zip(np.geomspace(40,14000,25)[:-1],np.geomspace(40,14000,25)[1:])]); b/=np.linalg.norm(b)+1e-9; ev=np.interp(np.linspace(0,1,24),np.linspace(0,1,len(en)),en); ev=ev/(np.linalg.norm(ev)+1e-9)
    return dict(name=n,title=ti,category=cat,use=use,ms=round(d*1000),kb=max(1,round(os.path.getsize(mp)/1024)),loop=lp,peak=[round(float(v),2) for v in [np.abs(k).max() for k in np.array_split(m,36)]]),W,cen,en.max(),np.r_[b*1.4,ev,min(3,np.log(d+.1))*.6]
if __name__=='__main__':
    ns=list(make.S)
    with PP(6) as p: out=list(p.map(go,ns,chunksize=8))
    idx=[o[0] for o in out]
    for o in out:
        if o[1]: print(f"{o[0]['name']:18s}{o[0]['ms']/1000:5.2f}s cen {o[2]:5.0f} loud {o[3]:.3f}",*o[1])
    F_=np.array([o[4] for o in out]); D=((F_[:,None]-F_[None])**2).sum(-1)**.5; i,j=np.triu_indices(len(ns),1); k=np.argsort(D[i,j])[:14]; print('closest:',*[f'{ns[i[q]]}~{ns[j[q]]} {D[i[q],j[q]]:.2f}' for q in k],sep='  ')
    json.dump(idx,open(f'{O}/index.json','w'),separators=(',',':')); open(f'{O}/index.js','w').write('/* Same list as index.json: window.SOUND_LIST */\nwindow.SOUND_LIST='+json.dumps(idx,separators=(',',':'))+';\n'); print(len(idx),sum(q['kb'] for q in idx),'KB',{c:sum(q['category']==c for q in idx) for c in dict.fromkeys(q['category'] for q in idx)})
