import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000; R=np.random.default_rng(1)
def seed(s): global R; R=np.random.default_rng(s)
def T(d): return np.arange(int(d*SR))/SR
def ad(d,a=.005,tau=.2): t=T(d); return np.minimum(t/max(a,1e-5),1)*np.exp(-np.maximum(t-a,0)/tau)
def bell(d,pk=.5,up=2.,dn=2.): x=T(d)/d; return np.where(x<pk,np.clip(x/pk,0,1)**up,np.clip((1-x)/(1-pk),0,1)**dn)
def filt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'highpass',fs=SR,output='sos'),x,axis=0)
    if hi: x=sosfilt(butter(o,min(hi,SR*.49),'lowpass',fs=SR,output='sos'),x,axis=0)
    return x
def noise(d,lo=20,hi=20000,slope=0.):
    n=int(d*SR); m=max(n,256); F=np.fft.rfft(R.standard_normal(m)); f=np.maximum(np.fft.rfftfreq(m,1/SR),1); F*=(f/1000)**(slope/6.02)*1/(1+(lo/f)**4)*1/(1+(f/hi)**4); x=np.fft.irfft(F,m)[:n]; return x/(x.std()+1e-9)*.25
def shaped(d,mask,win=1024):
    """noise whose spectrum changes with time: mask(f,t) -> gain"""
    hop=win//4; n=int(d*SR); k=n//hop+6; w=np.hanning(win+1)[:-1]; x=R.standard_normal((k,win))*w; f=np.maximum(np.fft.rfftfreq(win,1/SR),20)[None]; t=np.clip((np.arange(k)-2)*hop/SR,0,d)[:,None]
    y=np.fft.irfft(np.fft.rfft(x)*mask(f,t),win)*w; o=np.zeros((k+4)*hop+win)
    for j in range(4): z=y[j::4]; o[j*hop:j*hop+z.size]+=z.ravel()
    return o[2*hop:2*hop+n]*.35
def band(c,bw=.8): return lambda f,t:np.exp(-(np.log2(f/c(t))/bw)**2)
def sweep(d,f): t=T(d); return np.sin(2*np.pi*np.cumsum(f(t)*np.ones_like(t))/SR)
def modal(d,parts,strike=0.,hi=9000):
    t=T(d); y=sum(a*np.sin(2*np.pi*f*t+R.uniform(0,6.28)*.15)*np.exp(-t/tau) for f,tau,a in parts if f<SR*.45); y=y*np.minimum(t/.0008,1)
    return y+strike*noise(d,800,hi)*np.exp(-t/.004)
def pluck(f,d,bright=.5,damp=.996):
    p=int(SR/f); buf=filt(R.standard_normal(p*3),None,1200+bright*9000)[p:2*p]; buf-=buf.mean(); n=int(d*SR); rows=n//p+1; out=np.empty((rows,p)); 
    for i in range(rows): out[i]=buf; buf=damp*(.5+.5*(1-bright)*.0+.0)*(buf+np.roll(buf,1))*1.0
    y=out.ravel()[:n]; return y/(abs(y).max()+1e-9)
def st(x,pan=0.,w=0.):
    if x.ndim==2: return x
    a=(np.clip(pan,-1,1)+1)*np.pi/4; y=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
    if w: k=int(w*SR); y[k:,1]=y[k:,1]*.6+.5*y[:-k,1]
    return y
def mix(*L,d=None):
    L=[(st(x),o) for x,o in ((l if isinstance(l,tuple) else (l,0.)) for l in L)]; n=max(int(o*SR)+len(x) for x,o in L); n=max(n,int((d or 0)*SR)); y=np.zeros((n,2))
    for x,o in L: i=int(o*SR); y[i:i+len(x)]+=x
    return y
_ir={}
def rev(x,size=.8,wet=.25,bright=6000,pre=.012,tail=True):
    x=st(x); d=size*1.6; r=np.random.default_rng(int(size*1000)+7); t=T(d); L=[]
    for c in range(2):
        y=0
        for lo,hi,k in((60,400,1.),(400,2000,.85),(2000,bright,.5)): z=filt(r.standard_normal(len(t)),lo,hi); y=y+z*np.exp(-t*6.9/(size*k))
        y*=np.minimum(t/.004,1)
        for _ in range(9): i=int(r.uniform(.004,.05)*SR); y[i]+=r.uniform(-1,1)*5
        L.append(y)
    ir=np.stack(L,1); ir/=np.sqrt((ir**2).sum(0)).mean(); p=int(pre*SR); w=np.stack([fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1); y=np.zeros((len(w)+p,2)); y[:len(x)]+=x*(1-wet*.3); y[p:]+=w*wet
    return y if tail else y[:len(x)]
def sat(x,g=2.): return np.tanh(x*g)/np.tanh(g)
def var(x,k): i=np.arange(0,len(x)-1,k); j=i.astype(int); return x[j]+(x[j+1]-x[j])*(i-j)
def note(n): return 440*2**((n-69)/12)
def wander(d,rate,lo,hi):
    k=int(d*rate)+4; p=R.uniform(lo,hi,k); t=T(d)*rate; i=t.astype(int); f=t-i; f=f*f*(3-2*f); return p[i]*(1-f)+p[i+1]*f
def grains(d,count,fn,amp=None,when=None,pan=1.):
    y=np.zeros((int(d*SR)+SR,2)); 
    for k in range(count):
        o=R.uniform(0,d) if when is None else when(); g=st(fn(),R.uniform(-pan,pan))*(R.uniform(.2,1)**2 if amp is None else amp(o/d)); i=int(o*SR); m=min(len(g),len(y)-i); y[i:i+m]+=g[:m]
    return y[:int(d*SR)]
