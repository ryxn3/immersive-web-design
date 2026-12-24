"""Makes the sounds in assets/sounds from nothing but maths. Needs numpy, scipy and ffmpeg.
   python make.py <folder> [name ...]        without names it makes all of them
   Change a recipe below, or add one to S: name -> (title, category, use, loop, loudness, function)."""
import sys,json,os,subprocess
import numpy as np, dsp
from dsp import *
S={}
def s(name,title,cat,use,loop=False,level=-1.5):
    def w(f): S[name]=(title,cat,use,loop,level,f); return f
    return w
e=np.exp
# ---------------------------------------------------------------- buttons and controls: short, dry, not shrill
def click(f=1800,body=320,tau=.012,n=.5,d=.12,q=1.): return mix(modal(d,[(f,tau*.5,.6),(f*1.52,tau*.35,.3),(body,tau*2.2,.8*q),(body*1.9,tau,.35)],n,6000)*.7)
for nm,ti,a in [('click-soft','Soft click',(1250,240,.014,.22)),('click-wood','Wooden click',(980,410,.02,.3)),('click-glass','Glass click',(3300,1150,.03,.15)),('click-plastic','Plastic click',(2100,620,.009,.7)),('click-deep','Deep click',(760,150,.024,.3)),('click-crisp','Crisp click',(2800,520,.007,.9))]:
    S[nm]=(ti,'buttons','Pressing a button',False,-6,(lambda a:lambda:rev(click(*a),.14,.10))(a))
@s('switch-on','Switch on','buttons','Turning something on',level=-5)
def _(): return rev(mix(click(1500,300,.01,.6)*.7,(click(2300,520,.012,.6),.045)),.15,.1)
@s('switch-off','Switch off','buttons','Turning something off',level=-6)
def _(): return rev(mix(click(2000,460,.01,.5)*.7,(click(1200,230,.014,.5),.045)),.15,.1)
@s('hover-tick','Hover tick','buttons','Pointing at a menu item, very quiet',level=-14)
def _(): return modal(.05,[(2400,.006,.5),(900,.008,.5)],.1)
@s('hover-soft','Soft hover','buttons','Pointing at a picture',level=-13)
def _(): t=T(.16); return sweep(.16,lambda t:520+180*t/.16)*np.sin(np.pi*t/.16)**2*.6+noise(.16,500,3000)*np.sin(np.pi*t/.16)**2*.3
@s('checkbox','Tick a box','buttons','Checking an item off',level=-6)
def _(): return rev(mix(click(1700,480,.01,.5)*.6,(modal(.25,[(1318,.05,.6),(2637,.03,.2)],.1),.04)),.2,.12)
@s('dial-step','Dial step','buttons','Each step of a slider or wheel',level=-10)
def _(): return modal(.06,[(1900,.005,.6),(520,.01,.7)],.5,5000)
@s('open-panel','Panel opens','buttons','A menu or drawer sliding open',level=-7)
def _(): d=.34; return rev(mix(shaped(d,band(lambda t:400+2600*(t/d)**1.4,.9))*bell(d,.6,1.4,1.6)*1.2,(click(1300,260,.012,.3)*.5,.27)),.2,.12)
@s('close-panel','Panel closes','buttons','A menu or drawer sliding shut',level=-7)
def _(): d=.3; return rev(mix(shaped(d,band(lambda t:2800-2400*(t/d)**.7,.9))*bell(d,.35,1.2,1.6)*1.2,(click(800,170,.02,.3)*.8,.23)),.2,.12)
@s('delete','Delete','buttons','Throwing something away',level=-5)
def _(): d=.4; return rev(mix(grains(d,60,lambda:noise(.02,700,5000)*ad(.02,.001,.005),lambda x:(1-x)**1.2)*1.4,(modal(.3,[(140,.06,1),(210,.04,.4)],.2)*.8,.24)),.25,.14)
@s('drop-in-place','Drop into place','buttons','Letting go of a dragged item',level=-4)
def _(): return rev(modal(.3,[(170,.05,1),(262,.04,.5),(620,.018,.4),(1500,.006,.3)],.5,4000),.2,.13)
@s('snap','Snap','buttons','Something locking to a grid',level=-4)
def _(): return rev(modal(.15,[(1050,.012,.8),(2350,.007,.6),(390,.02,.5)],1.4,8000),.18,.12)
@s('error-soft','Gentle no','buttons','A form that needs fixing',level=-6)
def _(): f=lambda n,d=.2:modal(d,[(note(n),.07,.8),(note(n)*2,.04,.25),(note(n)*3.01,.02,.1)],.08); return rev(mix(f(57),(f(53,.35),.11)),.3,.14)
@s('error-hard','Blocked','buttons','Something that did not work',level=-5)
def _(): d=.13; b=lambda:sat(sweep(d,lambda t:116+0*t)+.6*sweep(d,lambda t:117.5+0*t)+.35*sweep(d,lambda t:233+0*t),2.4)*bell(d,.1,1,.5)*.7; return rev(mix(b(),(b(),.17)),.18,.1)
# ---------------------------------------------------------------- messages
def bellnote(n,d=1.1,tau=.35,a=1.): f=note(n); return modal(d,[(f,tau,.8*a),(f*2.0,tau*.6,.28*a),(f*2.99,tau*.35,.14*a),(f*5.4,tau*.12,.10*a)],.05)
def mar(n,d=.7,tau=.16): f=note(n); return modal(d,[(f,tau,1),(f*3.93,tau*.28,.28),(f*9.2,tau*.1,.09)],.12,4000)
for nm,ti,use,ns,gap,fn in [('success','Success','An order or form went through',(72,76,79),.085,mar),('success-big','Big success','Something people worked for',(67,72,76,79,84),.075,bellnote),('done','Done','A small job finished',(76,83),.10,mar),('notify','New message','A message arrives',(79,84),.12,bellnote),('notify-low','Quiet message','Less urgent news',(67,74),.13,mar),('reminder','Reminder','A timer or date',(76,72,76),.16,bellnote),('welcome','Welcome','The first visit or a login',(60,67,72,76),.12,mar),('goodbye','Goodbye','Logging out',(76,72,67,60),.12,mar),('achievement','Achievement','A badge or goal',(72,76,79,84,88,91),.06,bellnote),('question','Question','A choice is needed',(69,74),.14,mar)]:
    S[nm]=(ti,'messages',use,False,-4,(lambda ns,gap,fn:lambda:rev(mix(*[(st(fn(n),(i/(len(ns))-.4)*.5),i*gap) for i,n in enumerate(ns)]),.9,.22))(ns,gap,fn))
@s('send','Send','messages','Sending a message',level=-5)
def _(): d=.42; return rev(mix(st(shaped(d,band(lambda t:500+5200*(t/d)**1.8,.7))*bell(d,.62,1.8,1.6)*1.3,np.linspace(-.4,.7,int(d*SR))),(mar(84,.4,.06)*.35,.05)),.4,.18)
@s('receive','Receive','messages','A message lands',level=-5)
def _(): d=.25; return rev(mix(shaped(d,band(lambda t:3000-2200*t/d,.8))*bell(d,.4)*.8,(mar(76,.5),.17)),.4,.18)
@s('coin','Coin','messages','Points or money',level=-4)
def _(): c=lambda k,d:modal(d,[(2093*k,.16,.6),(3322*k,.13,.45),(5230*k,.09,.3),(7480*k,.05,.2)],.3,12000); return rev(mix(c(.9,.3),(c(1.2,.8),.075)),.35,.13)
@s('coins','Handful of coins','messages','A payout',level=-3)
def _(): return rev(grains(.75,26,lambda:modal(.35,[(R_()*2100+1900,.07,.6),(R_()*2500+3600,.05,.5),(R_()*3000+6000,.03,.3)],.3,12000),lambda x:.3+.7*(1-x)),.4,.14)
def R_(): return dsp.R.uniform(0,1)
@s('count-up','Counting up','messages','A number that rolls up to its value',level=-7)
def _(): n=22; at=np.cumsum(np.linspace(1,2.2,n)**1.6); at=at/at[-1]*1.05; return rev(mix(*[(modal(.08,[(1500+i*38,.008,.6),(620,.01,.5)],.4)*(.6+.4*i/n),x) for i,x in enumerate(at)],(mar(84,.6)*.9,at[-1]+.05)),.3,.12)
# ---------------------------------------------------------------- everyday objects
@s('camera','Camera shutter','objects','A photo opens or is saved',level=-3)
def _(): c=lambda f,b:modal(.09,[(f,.006,.7),(f*1.6,.004,.5),(b,.014,.7)],1.2,9000); return rev(mix(c(2600,420),(c(1900,300)*.7,.022),(noise(.05,1200,7000)*bell(.05,.3)*.6,.03),(c(2200,360)*.9,.085),(c(1500,240)*.5,.102)),.16,.12)
@s('camera-old','Old film camera','objects','A photo album',level=-3)
def _(): c=lambda f,b:modal(.12,[(f,.01,.7),(f*1.42,.007,.5),(b,.03,.9)],1.,6000); w=grains(.55,34,lambda:modal(.02,[(2700,.002,.6),(1400,.003,.6)],.8),lambda x:.5); return rev(mix(c(1400,190),(c(1700,260)*.8,.07),(w*.45,.2),(c(1100,170)*.6,.74)),.2,.13)
@s('key-press','Key press','objects','Typing, one key',level=-6)
def _(): return rev(mix(modal(.12,[(2350,.005,.5),(780,.013,.7),(215,.022,.9)],.9,6500),(modal(.06,[(2900,.004,.5),(1150,.007,.4)],.6)*.35,.075)),.12,.09)
@s('key-space','Space bar','objects','Typing, the wide key',level=-5)
def _(): return rev(mix(modal(.16,[(1650,.006,.4),(520,.016,.7),(140,.03,1.1)],.8,4500),(modal(.08,[(2100,.005,.5),(820,.01,.4)],.6)*.4,.09)),.14,.1)
@s('typing','Typing','objects','Text that writes itself',level=-5)
def _():
    at=np.cumsum(dsp.R.uniform(.055,.15,17)); return rev(mix(*[(st(modal(.12,[(2350*k,.005,.5),(780*k,.013,.7),(215*k,.022,.9)],.9,6500)*v,p),x) for x in at for k,v,p in [(dsp.R.uniform(.86,1.16),dsp.R.uniform(.5,1),dsp.R.uniform(-.4,.4))]]),.14,.1)
@s('typewriter','Typewriter','objects','Old-style text',level=-4)
def _(): h=lambda k:mix(modal(.14,[(3100*k,.012,.5),(1870*k,.016,.6),(610,.012,.6),(170,.02,.6)],1.6,9000)); at=np.cumsum(dsp.R.uniform(.09,.19,9)); return rev(mix(*[(h(dsp.R.uniform(.93,1.08))*dsp.R.uniform(.6,1),x) for x in at],(bellnote(98,1.3,.4)*.5,at[-1]+.2)),.3,.12)
@s('page-turn','Page turn','objects','The next chapter or slide',level=-4)
def _(): d=.62; m=lambda f,t:np.exp(-(np.log2(f/(1300+3200*np.sin(np.pi*np.clip(t/d,0,1))**1.5))/1.15)**2); fl=.45+.55*np.clip(wander(d,38,-.2,1.3),0,1); return rev(st(shaped(d,m)*bell(d,.55,1.3,1.5)*fl*1.8,np.linspace(.5,-.6,int(d*SR))),.22,.12)
@s('paper-crumple','Crumpled paper','objects','Throwing out a draft',level=-3)
def _(): d=.9; return rev(grains(d,240,lambda:noise(dsp.R.uniform(.004,.03),900,9000)*np.hanning(1)[0]*0+0 if False else (lambda z:z*np.exp(-np.arange(len(z))/len(z)*5))(noise(dsp.R.uniform(.005,.03),1000,9000)),lambda x:np.sin(np.pi*min(x*1.1,1))**.7*dsp.R.uniform(.1,1)**2*1.6),.2,.12)
@s('zip','Zip','objects','A bag or jacket opening',level=-5)
def _(): d=.5; n=70; at=np.cumsum(1/np.linspace(80,230,n)); at=at/at[-1]*d; return rev(mix(*[(modal(.02,[(2600+i*32,.003,.6),(4300+i*28,.002,.4)],1.,9000)*(.5+.5*i/n),x) for i,x in enumerate(at)]),.16,.12)
@s('lock','Lock','objects','Something becomes private',level=-4)
def _(): return rev(mix(click(1700,330,.014,.7),(modal(.22,[(260,.035,.9),(590,.025,.7),(1480,.012,.5)],.9,5000),.10)),.25,.14)
@s('unlock','Unlock','objects','Access granted',level=-4)
def _(): return rev(mix(modal(.15,[(420,.02,.8),(980,.016,.6),(2300,.008,.4)],.8),(modal(.4,[(1180,.09,.4),(2660,.06,.3),(320,.03,.8)],.7),.09)),.28,.16)
@s('knock','Knock on wood','objects','Someone is at the door',level=-3)
def _(): k=lambda:modal(.25,[(185,.04,1),(305,.03,.7),(520,.018,.5),(910,.01,.3)],.5,3000); return rev(mix(k(),(k()*.85,.19),(k()*.95,.38)),.45,.18)
@s('door','Heavy door','objects','Entering a new part',level=-2)
def _(): d=.9; return rev(mix(shaped(d,band(lambda t:260+120*np.sin(t*9),.7))*bell(d,.5)*.5,(sat(modal(.7,[(62,.14,1),(97,.1,.7),(168,.06,.5),(350,.03,.4)],1.1,2500),1.6),.8)),1.6,.28)
@s('cork','Cork','objects','Opening a bottle',level=-3)
def _(): t=T(.16); return rev(mix(sweep(.16,lambda t:260+900*np.exp(-t/.012)*0+520*t/.16)*np.exp(-t/.028)*1.1+noise(.16,500,4000)*np.exp(-t/.006)*1.4,(noise(.5,2500,12000)*np.exp(-T(.5)/.14)*.10,.04)),.3,.16)
@s('pour','Pouring a drink','objects','Food and drink',level=-5)
def _(): d=1.9; return rev(grains(d,420,lambda:bub(dsp.R.uniform(380,1500)),lambda x:np.sin(np.pi*x)**.5*dsp.R.uniform(.1,.7))*.8+st(shaped(d,band(lambda t:900+700*t/d,1.2))*bell(d,.4,.5,.6)*.35),.2,.1)
def bub(f,d=.05): t=T(d); return sweep(d,lambda t:f*(1+t*9))*np.exp(-t/(.010+5/f))*np.minimum(t/.001,1)
@s('glass-clink','Glasses clink','objects','A toast',level=-3)
def _(): g=lambda k:modal(1.4,[(2050*k,.34,.6),(3340*k,.26,.45),(5710*k,.14,.35),(8800*k,.06,.2)],.3,12000); return rev(mix(g(1.),(g(1.09)*.8,.008)),.5,.16)
@s('scissors','Scissors','objects','Cutting or removing',level=-4)
def _(): d=.2; return rev(mix(shaped(d,band(lambda t:4200+2600*t/d,.45))*bell(d,.75,1.,3.)*1.6,(modal(.1,[(4900,.012,.5),(3100,.009,.5),(1300,.006,.4)],1.),.16)),.15,.1)
@s('ratchet','Ratchet','objects','A tool or gear turning',level=-4)
def _(): return rev(mix(*[(modal(.05,[(2100,.006,.6),(3300,.004,.5),(640,.009,.6)],1.)*(.7+.3*(i%2)),i*.052) for i in range(11)]),.18,.12)
@s('lighter','Lighter','objects','A flame starts',level=-4)
def _(): d=.5; return rev(mix(grains(.09,22,lambda:noise(.008,2500,11000)*ad(.008,.0005,.002),lambda x:1.)*1.4,(shaped(d,band(lambda t:500-250*t/d,1.1))*ad(d,.05,.16)*1.3,.10)),.2,.12)
@s('vinyl-start','Needle on a record','objects','Music starts',level=-6)
def _(): d=2.2; return mix(modal(.3,[(75,.06,1),(180,.03,.6)],.6,3000)*.9,(vinyl(d)*np.minimum(T(d)/.1,1)[:,None]*np.minimum((d-T(d))/.5,1)[:,None],.05))
def vinyl(d): return grains(d,int(d*26),lambda:noise(.004,1200,9000)*ad(.004,.0003,.0011),lambda x:dsp.R.uniform(.05,1)**3*2)+st(noise(d,60,5000,-4)*.05)
@s('tape-stop','Tape stops','objects','Everything halts',level=-3)
def _(): t=T(1.); f=lambda t:np.maximum(1-t/.85,0)**1.4; y=sum(sat(sweep(1.,lambda t,k=k:note(k)*f(t)),1.6)*a for k,a in((57,.5),(60,.4),(64,.4),(45,.5))); return rev(filt(y,30,3800)*np.minimum((1-t)/.1,1),.3,.12)
# ---------------------------------------------------------------- movement
def whoosh(d,lo,hi,pk=.5,bw=.9,up=2.2,dn=1.8,pan=(-.8,.8),low=.4,wet=.2):
    c=lambda t:lo+(hi-lo)*np.exp(-((t/d-pk)/.23)**2); b=bell(d,pk,up,dn); x=np.linspace(*pan,int(d*SR)); fl=1+.18*wander(d,14,-1,1)
    return rev(mix(st(shaped(d,band(c,bw))*b*fl*1.5,x),st(shaped(d,band(lambda t:c(t)*2.4,.6))*b**1.6*.5,x*.7),st(shaped(d,band(lambda t:c(t)*.28,.8))*b*low*1.4,x*.5)),.5,wet)
for nm,ti,use,a in [('whoosh-short','Short whoosh','A card or picture flies in',(.32,500,2600,.55)),('whoosh','Whoosh','Moving to the next part',(.6,300,1900,.55)),('whoosh-long','Long whoosh','A slow, big move',(1.3,180,1300,.6)),('whoosh-heavy','Heavy whoosh','Something large passes',(.9,90,620,.55,1.1,2.,1.6,(-.9,.9),1.2,.28)),('whoosh-air','Airy whoosh','Light things, cloth, paper',(.8,1400,5200,.5,1.2,2.,2.,(-.6,.6),.1,.3)),('whoosh-tight','Tight whoosh','Fast cuts',(.22,700,3400,.6,.6)),('whoosh-back','Whoosh back','Going back',(.5,300,1900,.4,.9,1.8,2.2,(.8,-.8))),('swish','Swish','A quick swipe',(.17,1500,5200,.5,.8,1.6,1.6,(-.5,.5),.05,.1)),('swish-soft','Soft swish','Hovering over a card',(.26,900,2800,.5,1.,1.8,2.,(-.3,.3),.05,.12)),('swish-blade','Blade','Something sharp and fast',(.38,2400,8200,.42,.42,2.4,1.4,(-.7,.7),.0,.28)),('fly-by','Fly-by','A ship or bird crosses the page',(1.7,140,1100,.5,.7,3.4,2.6,(-1,1),1.,.3))]:
    S[nm]=(ti,'movement',use,False,-3,(lambda a:lambda:whoosh(*a))(a))
@s('rope-swing','Swinging rope','movement','Something that sways',level=-5)
def _(): return mix(*[(whoosh(.42,260,900+i*160,.5,.9,2,2,((-.6,.6) if i%2 else (.6,-.6)),.2,.1)*(.6+.2*i),i*.40) for i in range(3)])
@s('rise-short','Short build-up','movement','Before a reveal, one second',level=-3)
def _(): return riser(1.,300,7000)
@s('rise','Build-up','movement','Before a reveal, two and a half seconds',level=-3)
def _(): return riser(2.5,200,8000)
@s('rise-long','Long build-up','movement','An intro of five seconds',level=-3)
def _(): return riser(5.,140,9000)
@s('rise-tone','Rising tone','movement','Tension with a note in it',level=-4)
def _(): d=2.6; t=T(d); y=sum(sat(sweep(d,lambda t,k=k:110*k*2**(t/d*1.0)),1.5)*a for k,a in((1,.5),(1.005,.5),(2.01,.3),(3.,.18),(1.5,.25))); tr=.6+.4*np.sin(2*np.pi*np.cumsum(3+13*(t/d)**2)/SR); return rev(mix(filt(y,80,5200)*(t/d)**1.7*tr*np.minimum((d-t)/.02,1),riser(d,300,7000)[:int(d*SR)]*.4),1.2,.24)
def riser(d,lo,hi):
    t=T(d); u=t/d; g=u**2.2*np.minimum((d-t)/.015,1); L=[shaped(d,band(lambda t:lo*(hi/lo)**((t/d)**1.3),.8)) for _ in(0,1)]; return rev(np.stack(L,1)*g[:,None]*1.6+st(sweep(d,lambda t:55*2**(t/d*1.6))*g*.35),.7,.2)
@s('fall','Falling tone','movement','Something shrinks or closes',level=-4)
def _(): d=.8; t=T(d); return rev(mix(sweep(d,lambda t:900*e(-t*3.2)+90)*np.exp(-t*2.6)*.8,shaped(d,band(lambda t:3200*np.exp(-t*4)+200,.7))*np.exp(-t*3)*.8),.6,.2)
@s('suck-in','Pulled in','movement','Closing into a point',level=-3)
def _(): x=rev(modal(.5,[(180,.1,1),(430,.08,.5),(1700,.05,.4),(3900,.04,.3)],1.2),1.1,.6)[:int(.9*SR)]; return x[::-1]*np.linspace(0,1,len(x))[:,None]**1.3
@s('bounce','Bounce','movement','A ball or springy button',level=-4)
def _(): return rev(mix(*[(sweep(.12,lambda t:170*e(-t*9)+70)*ad(.12,.001,.035)*.82**i*1.1+modal(.12,[(420,.012,.4)],.3,2500)*.82**i*.6,x) for i,x in enumerate([0,.30,.53,.70,.83,.92,.985])]),.25,.12)
@s('spring','Spring','movement','A toy or a playful popup',level=-5)
def _(): d=.7; t=T(d); return rev(sweep(d,lambda t:330+150*np.sin(2*np.pi*(17*t+9*t*t))*np.exp(-t*3)+130*t)*np.exp(-t*5)*.8+modal(d,[(1450,.05,.3),(2610,.04,.2)],.5)*.5,.25,.13)
# ---------------------------------------------------------------- impact
def boom(d,f0,f1,k,tau,crack=.6,dirt=1.8,size=1.8,wet=.3):
    t=T(d); return rev(sat(sweep(d,lambda t:f1+(f0-f1)*np.exp(-t*k))*np.exp(-t/tau)*np.minimum(t/.002,1)*1.1+noise(d,60,1800,-4)*np.exp(-t/.05)*crack*2+noise(d,1500,7000)*np.exp(-t/.012)*crack*.7,dirt),size,wet,3500)
for nm,ti,use,a in [('boom','Boom','A big headline lands',(1.6,150,38,16,.42)),('boom-deep','Deep boom','Slow and huge',(2.6,95,28,8,.8,.35,1.6,3.,.38)),('boom-short','Short boom','A picture lands',(.7,190,48,26,.16,.7,2.,.6,.2)),('hit-soft','Soft hit','A calm reveal',(.8,130,55,20,.18,.15,1.2,1.1,.25)),('punch','Punch','Fast and dry',(.3,240,60,40,.06,1.1,2.8,.25,.12))]:
    S[nm]=(ti,'impact',use,False,-1.5,(lambda a:lambda:boom(*a))(a))
@s('sub-drop','Sub drop','impact','The floor falls away',level=-2)
def _(): d=2.; t=T(d); return st(sat(sweep(d,lambda t:26+78*np.exp(-t*2.1))*np.exp(-t/.85)*np.minimum(t/.01,1),1.7))
@s('film-hit','Film trailer hit','impact','A title card',level=-1.5)
def _(): d=2.4; t=T(d); b=sum(sat(sweep(d,lambda t,k=k:k*(1+.004*np.sin(t*5+k))),2.6)*a for k,a in((55,.6),(55.4,.6),(82.5,.4),(110.3,.4),(164.8,.22))); b=filt(b,30,1700)*np.minimum(t/.03,1)*np.exp(-t/.75); return rev(mix(b*.9,boom(1.4,150,36,14,.35)*.8),2.4,.3)
@s('metal-hit','Metal hit','impact','Machines and tools',level=-2)
def _(): fs=[218,347,561,804,1190,1733,2411,3380,4720]; return rev(modal(2.,[(f,.55/(1+i*.35),.6/(1+i*.18)) for i,f in enumerate(fs)],1.4,9000),1.4,.22)
@s('anvil','Anvil','impact','Craft and forging',level=-2)
def _(): return rev(modal(2.2,[(1270,.5,.5),(2890,.7,.6),(4410,.4,.4),(6230,.2,.3),(640,.08,.5)],1.2,12000),.8,.16)
@s('stone-drop','Stone falls','impact','Something heavy and dry',level=-2)
def _(): k=lambda s:modal(.3,[(120*s,.03,1),(270*s,.022,.7),(640*s,.012,.5),(1500*s,.006,.3)],1.5,4500); return rev(mix(k(1),(k(1.3)*.45,.13),(k(1.6)*.25,.21),(grains(.4,30,lambda:noise(.01,900,6000)*ad(.01,.0005,.003))*.3,.05)),.5,.18)
@s('wood-hit','Wood hit','impact','Warm and close',level=-2)
def _(): return rev(modal(.35,[(142,.06,1),(233,.045,.8),(411,.028,.6),(760,.014,.4)],.7,3200),.35,.16)
@s('glass-break','Glass breaks','impact','A picture shatters',level=-2)
def _():
    p=lambda:modal(dsp.R.uniform(.12,.6),[(dsp.R.uniform(2200,5200),dsp.R.uniform(.02,.12),.6),(dsp.R.uniform(5000,11000),dsp.R.uniform(.01,.06),.5)],.3,14000)
    return rev(mix(noise(.25,1500,14000)*ad(.25,.0006,.03)*2.4,modal(.2,[(310,.02,.8),(720,.015,.6)],1.),(grains(.85,70,p,lambda x:(1-x)**1.5*.8),.012)),.6,.15)
@s('ice-crack','Ice cracks','impact','Cold, breaking apart',level=-2)
def _(): c=lambda:noise(.05,700,9000)*ad(.05,.0004,.007)*1.6+modal(.05,[(dsp.R.uniform(700,2600),.01,.6)],0); return rev(mix(grains(.5,16,c,lambda x:(1-x)),(sweep(.7,lambda t:1900*e(-t*9)+180)*ad(.7,.002,.12)*.5,.1)),1.,.24)
@s('splash','Splash','impact','Something falls into water',level=-3)
def _(): d=1.1; t=T(d); return rev(mix(shaped(d,band(lambda t:2600*np.exp(-t*2.4)+500,1.3))*ad(d,.015,.2)*2,sweep(.3,lambda t:230*e(-t*7)+80)*ad(.3,.002,.07),(grains(.9,120,lambda:bub(dsp.R.uniform(500,2600)),lambda x:(1-x)**1.4*.5),.1)),.4,.16)
@s('explosion','Explosion','impact','Games and dramatic reveals',level=-1.5)
def _(): d=3.; t=T(d); return rev(sat(mix(np.stack([shaped(d,lambda f,t:1/(1+(f/(4200*np.exp(-t*4)+160))**2)) for _ in(0,1)],1)*(np.minimum(t/.004,1)*np.exp(-t/.55))[:,None]*3.2,boom(1.4,140,30,9,.5)*.9,(grains(2.,80,lambda:noise(.03,300,3500)*ad(.03,.001,.009),lambda x:(1-x)**2)*.6,.25)),1.4),2.2,.25)
@s('thunder','Thunder','nature','A storm, close by',level=-1.5)
def _(): return thunder(5.,1.)
@s('thunder-far','Distant thunder','nature','A storm on its way',level=-4)
def _(): return filt(thunder(6.,0.),None,420)*2.5
def thunder(d,crack):
    t=T(d); L=[]; g=np.clip(wander(d,5,-.3,1.2),0,None)*np.exp(-t/1.6)+np.exp(-t/.5)*.7
    for _ in(0,1): L.append(shaped(d,lambda f,t:1/(1+(f/(900*np.exp(-t*1.6)+110))**2.2),2048)*g)
    y=np.stack(L,1)*3; c=grains(.35,30,lambda:noise(.03,500,9000)*ad(.03,.0005,.008),lambda x:(1-x)*1.6); return rev(sat(mix(y*np.minimum(t/.02,1)[:,None],c*crack*1.1),1.3)*np.minimum((d-0*1)/1,1),2.6,.25,2500)
# ---------------------------------------------------------------- nature, loops
def two(f): return np.stack([f(),f()],1)
@s('rain','Rain','nature','A calm background',True,-8)
def _(): d=14; dr=lambda:noise(.012,1500,11000)*ad(.012,.0004,.002) if dsp.R.random()<.6 else bub(dsp.R.uniform(1200,4200),.03); return two(lambda:noise(d,500,9000,-1.5)*.20)+grains(d,5200,dr,lambda x:dsp.R.uniform(.05,1)**3*.8)
@s('rain-window','Rain on a window','nature','Cosy, indoors',True,-8)
def _(): d=14; dr=lambda:modal(.05,[(dsp.R.uniform(500,1100),.008,.6),(dsp.R.uniform(1500,2600),.004,.3)],.5,3500); return filt(two(lambda:noise(d,150,1800,-3)*.22),None,1800)+grains(d,900,dr,lambda x:dsp.R.uniform(.05,1)**2*.7)
@s('wind','Wind','nature','Open country, height',True,-7)
def _(): d=16; 
def windy(d,lo,hi,bw,s_):
    c=wander(d,.55,lo,hi); g=.35+.65*wander(d,.4,0,1)**1.4; h=1024//4; cc=c[::h]; k=lambda t:cc[np.minimum((t*SR/h).astype(int),len(cc)-1)]; return two(lambda:shaped(d,lambda f,t:np.exp(-(np.log2(f/k(t))/bw)**2)+.25*np.exp(-(np.log2(f/(k(t)*.45))/.9)**2)))*g[:,None]*s_
S['wind']=('Wind','nature','Open country, height',True,-7,lambda:windy(16,260,820,.75,1.5))
S['wind-snow']=('Icy wind','nature','Snow and mountains',True,-7,lambda:windy(16,600,1900,.38,1.6)+windy(16,200,500,.9,.7))
S['wind-trees']=('Wind in the trees','nature','Forests and gardens',True,-8,lambda:windy(16,2200,4200,1.3,1.1)+grains(16,1400,lambda:noise(.02,2500,9000)*ad(.02,.004,.006),lambda x:dsp.R.uniform(0,1)**3*.25))
@s('waves','Waves on a beach','nature','Sea and travel',True,-6)
def _():
    d=20; t=T(d); y=0
    for o,per,p in((0,6.7,.3),(2.4,10.,-.35),(5.1,20/3,.0)):
        ph=((t+o)%per)/per; g=np.where(ph<.34,(ph/.34)**2.2,np.exp(-(ph-.34)*4.4)); cc=(500+3600*g)[::256]; k=lambda tt:cc[np.minimum((tt*SR/256).astype(int),len(cc)-1)]; y=y+st(shaped(d,lambda f,tt:1/(1+(f/k(tt))**1.8)*(f/(f+180)))*g,p)*.9
    return y+two(lambda:noise(d,60,600,-3)*.10)
@s('stream','Stream','nature','Forest and quiet places',True,-7)
def _(): d=14; return grains(d,5200,lambda:bub(dsp.R.uniform(420,2600),.06),lambda x:dsp.R.uniform(.05,1)**2*.5)+two(lambda:noise(d,500,5000,-2)*.10)
@s('fire','Campfire','nature','Warm, evening',True,-6)
def _(): d=14; cr=lambda:noise(dsp.R.uniform(.004,.02),900,10000)*1.; return grains(d,430,lambda:(lambda z:z*np.exp(-np.arange(len(z))/len(z)*6))(cr()),lambda x:dsp.R.uniform(.05,1)**4*3)+two(lambda:shaped(d,lambda f,t:1/(1+(f/260)**1.8)))*(.55+.45*wander(d,6,0,1))[:,None]*.9
@s('crickets','Summer night','nature','Dark pages, camping',True,-9)
def _():
    d=14; t=T(d); y=two(lambda:noise(d,200,3000,-4)*.05)
    for f,r,p,a,o in((4300,2.,-.7,.5,.1),(4650,2.5,.6,.4,.33),(3900,1.5,.1,.3,.6),(5200,3.,-.2,.18,.2)): 
        ph=((t*r+o)%1); g=np.where(ph<.42,np.sin(np.pi*ph/.42)**.6*(np.sin(np.pi*((ph/.42*4)%1))**1.6),0); y=y+st(np.sin(2*np.pi*f*t)*g*a*.35*(.5+.5*wander(d,.3,.2,1)),p)
    return rev(y,1.2,.12)[:len(t)]
@s('birds','Morning birds','nature','Gardens and mornings',True,-8)
def _():
    d=16; 
    def bird():
        k=dsp.R.integers(0,3); f=dsp.R.uniform(2600,4600); L=[]; x=0
        for i in range(dsp.R.integers(2,7)):
            m=dsp.R.uniform(.05,.14); a=dsp.R.uniform(-.35,.45); tt=T(m); L.append((sweep(m,lambda t,a=a:f*(1+a*t/m+.05*np.sin(2*np.pi*(28 if k else 9)*t)))*np.sin(np.pi*tt/m)**1.2*.5,x)); x+=m+dsp.R.uniform(.02,.09)
            if k==1: f*=dsp.R.uniform(.9,1.12)
        return mix(*L)
    y=np.zeros((int(d*SR)+3*SR,2))
    for _ in range(26): b=bird(); p=dsp.R.uniform(-.9,.9); b=b*np.array([1-p*.7,1+p*.7])*dsp.R.uniform(.1,1)**1.6; i=int(dsp.R.uniform(0,d)*SR); y[i:i+len(b)]+=b
    return (rev(y,1.5,.3)[:int(d*SR)])+two(lambda:noise(d,300,4000,-3)*.03)
@s('underwater','Under water','nature','Diving, deep blue pages',True,-7)
def _(): d=16; return two(lambda:noise(d,30,420,-3)*.5)*(.6+.4*wander(d,.5,0,1))[:,None]+filt(grains(d,60,lambda:mix(*[(bub(dsp.R.uniform(260,700),.09),i*dsp.R.uniform(.05,.09)) for i in range(dsp.R.integers(1,6))]),lambda x:dsp.R.uniform(.1,.6)),None,1400)
for nm,ti,use,f in [('drop-small','Small water drop','A tiny detail lands',1500),('drop','Water drop','One thing at a time',900),('drop-deep','Deep water drop','Caves and calm',520)]:
    S[nm]=(ti,'nature',use,False,-4,(lambda f:lambda:rev(mix(modal(.03,[(f*2.4,.004,.5)],.3),(sweep(.22,lambda t:f*(1+t*4.5))*ad(.22,.002,.045),.03)),1.3 if f<1000 else .6,.28))(f))
@s('bubbles','Bubbles','nature','Playful, drinks, sea',level=-4)
def _(): at=np.cumsum(dsp.R.uniform(.03,.13,14)); return rev(mix(*[(st(sweep(.12,lambda t,f=f:f*(1+t*8))*ad(.12,.002,.022),dsp.R.uniform(-.6,.6))*dsp.R.uniform(.3,1),x) for x in at for f in [dsp.R.uniform(420,1300)]]),.4,.15)
@s('pop','Pop','nature','A bubble or a playful button',level=-4)
def _(): return rev(sweep(.09,lambda t:380+1500*t/.05)*ad(.09,.001,.016)*1.1+noise(.09,900,5000)*ad(.09,.0005,.003)*.6,.2,.12)
@s('step-snow','Step in snow','nature','Winter walks',level=-4)
def _(): return rev(grains(.34,170,lambda:noise(.012,500,4800)*ad(.012,.001,.004),lambda x:np.sin(np.pi*min(x*1.2,1))**.8*dsp.R.uniform(.2,1)),.15,.08)
@s('step-leaves','Step in leaves','nature','Autumn',level=-4)
def _(): return rev(grains(.4,80,lambda:noise(dsp.R.uniform(.006,.022),1500,10000)*(lambda n:np.exp(-np.arange(n)/n*5))(1) if False else (lambda z:z*np.exp(-np.arange(len(z))/len(z)*5))(noise(dsp.R.uniform(.006,.022),1500,10000)),lambda x:(1-x)**.7*dsp.R.uniform(.1,1)**1.5*1.4)+st(modal(.4,[(95,.03,.5)],0)),.18,.1)
@s('step-gravel','Step on gravel','nature','Paths and gardens',level=-4)
def _(): return rev(grains(.34,60,lambda:modal(.02,[(dsp.R.uniform(1500,4200),.003,.7),(dsp.R.uniform(700,1500),.004,.5)],.8,8000),lambda x:np.sin(np.pi*min(x*1.3,1))**.7*dsp.R.uniform(.2,1)),.18,.1)
# ---------------------------------------------------------------- magic and machines
@s('sparkle','Sparkle','magic','Something special appears',level=-6)
def _(): sc=[84,86,88,91,93,96,98,100,103]; return rev(grains(.8,24,lambda:modal(.6,[(note(sc[dsp.R.integers(0,9)]),.13,.5),(note(sc[dsp.R.integers(0,9)])*2.7,.05,.15)],.02),lambda x:.3+.7*(1-x)),1.5,.32)
@s('shimmer-up','Shimmer up','magic','A wish, a reward',level=-6)
def _(): sc=[72,74,76,79,81,84,86,88,91,93,96,98,100]; return rev(mix(*[(st(modal(.8,[(note(n),.2,.5),(note(n)*2.76,.07,.15)],.03),i/6-1),i*.045) for i,n in enumerate(sc)]),1.8,.34)
@s('shimmer-down','Shimmer down','magic','Something fades away',level=-6)
def _(): sc=[72,74,76,79,81,84,86,88,91,93,96,98,100][::-1]; return rev(mix(*[(st(modal(.8,[(note(n),.2,.5),(note(n)*2.76,.07,.15)],.03),1-i/6),i*.045) for i,n in enumerate(sc)]),1.8,.34)
@s('spell','Spell','magic','Games and fantasy',level=-4)
def _(): d=1.1; t=T(d); return rev(mix(st(shaped(d,band(lambda t:700+4200*np.sin(np.pi*t/d)**2,.5))*bell(d,.45)*1.2,np.sin(t*9)*.7),sweep(d,lambda t:420+520*t/d+60*np.sin(2*np.pi*11*t))*bell(d,.5)*.3,(grains(.7,18,lambda:modal(.4,[(note(dsp.R.integers(86,104)),.09,.4)],.02))*.7,.45)),1.6,.32)
@s('teleport','Teleport','magic','Jumping to another page',level=-3)
def _(): d=.9; t=T(d); return rev(mix(riser(.5,300,9000)[:int(.5*SR)]*.9,(sweep(.5,lambda t:1900*np.exp(-t*8)+120)*ad(.5,.002,.13),.5),(noise(.4,3000,14000)*ad(.4,.001,.08)*.7,.5)),1.4,.3)
for nm,ti,use,f0,f1,k,d in [('laser','Laser','Games and gadgets',2600,240,14,.32),('laser-small','Small laser','Quick taps in games',3800,900,30,.16),('laser-heavy','Heavy laser','Big machines',1300,70,8,.6)]:
    S[nm]=(ti,'magic',use,False,-4,(lambda f0,f1,k,d:lambda:rev(filt(sat(sweep(d,lambda t:f1+(f0-f1)*np.exp(-t*k))+.4*sweep(d,lambda t:1.503*(f1+(f0-f1)*np.exp(-t*k))),2.)*ad(d,.001,d*.32),90,7500)+noise(d,1500,9000)*ad(d,.0005,.012)*.6,.5,.2))(f0,f1,k,d))
@s('power-up','Power up','magic','A machine wakes',level=-4)
def _(): d=1.5; t=T(d); u=t/d; y=sum(sat(sweep(d,lambda t,k=k:k*(60+300*(1-np.exp(-t*2.6)))),1.8)*a for k,a in((1,.5),(2.01,.3),(3.,.16))); return rev(filt(y,40,4200)*np.minimum(u*4,1)*np.minimum((d-t)/.35,1)*(.8+.2*np.sin(t*70*u)),.7,.18)
@s('power-down','Power down','magic','A machine sleeps',level=-4)
def _(): d=1.5; t=T(d); y=sum(sat(sweep(d,lambda t,k=k:k*(34+330*np.exp(-t*2.7))),1.8)*a for k,a in((1,.5),(2.01,.3),(3.,.16))); return rev(filt(y,30,3800)*np.minimum(t/.01,1)*(1-t/d)**1.2,.7,.18)
def glitch(d,n):
    y=np.zeros((int(d*SR),2)); x=0
    while x<d-.02:
        m=dsp.R.choice([.012,.02,.03,.05,.08]); k=dsp.R.integers(0,5); f=dsp.R.uniform(200,4200)
        g=[lambda:noise(m,300,9000),lambda:np.sign(sweep(m,lambda t:f+0*t))*.3,lambda:np.repeat(noise(m,200,20000)[::24],24)[:int(m*SR)],lambda:np.zeros(int(m*SR)),lambda:sweep(m,lambda t:f*(1+3*t/m))*.5][k](); i=int(x*SR); g=st(g*np.minimum(1,np.minimum(np.arange(len(g)),np.arange(len(g))[::-1])/40),dsp.R.uniform(-.8,.8))[:len(y)-i]; r=dsp.R.integers(1,n+1)
        for j in range(r):
            a=i+j*len(g); 
            if a+len(g)<=len(y): y[a:a+len(g)]+=g
        x+=m*r
    return rev(filt(y,120,11000),.15,.07)
for nm,ti,use,d,n in [('glitch','Glitch','A digital hiccup',.42,3),('glitch-short','Short glitch','A flicker on hover',.16,2),('glitch-long','Long glitch','A screen that breaks up',1.1,5)]: S[nm]=(ti,'magic',use,False,-6,(lambda d,n:lambda:glitch(d,n))(d,n))
@s('scan','Scanner','magic','Searching or checking',level=-6)
def _(): d=1.2; t=T(d); return rev(mix(sweep(d,lambda t:900+700*np.sin(np.pi*t/d))*bell(d,.5,1,1)*.35*(.6+.4*np.sin(2*np.pi*24*t)),shaped(d,band(lambda t:1800+2600*np.sin(np.pi*t/d),.35))*bell(d,.5,1,1)*.6),.6,.18)
@s('beep','Beep','magic','Machines and medical',level=-8)
def _(): d=.14; return rev((sweep(d,lambda t:1040+0*t)+.2*sweep(d,lambda t:2080+0*t))*np.clip(np.minimum(T(d)/.006,(d-T(d))/.02),0,1)*.5,.2,.1)
@s('radar','Radar ping','magic','Maps and location',level=-5)
def _(): return rev(modal(1.6,[(1180,.35,.8),(1184,.35,.4),(2362,.12,.15)],.02),2.4,.4)
@s('computer-talk','Computer thinks','magic','Loading in a robot voice',level=-8)
def _(): n=13; return rev(mix(*[(modal(.06,[(dsp.R.choice([880,1175,1320,1568,1760,2093]),.03,.5)],.02)*np.clip((.06-T(.06))/.01,0,1),i*.072) for i in range(n)]),.25,.12)
@s('engine-hum','Engine hum','magic','Space ships and machines',True,-9)
def _(): d=12; t=T(d); y=sum(np.sin(2*np.pi*round(f*d)/d*t+p)*a for f,a,p in((52,.5,0),(104.2,.3,1),(155.7,.16,2),(208.4,.1,.5),(52.5,.4,3))); return rev(st(sat(y,1.3)*(.85+.15*np.sin(2*np.pi*4/d*2*t))),1.5,.1)[:len(t)]*.7+two(lambda:noise(d,80,900,-3)*.16)
@s('space','Space','magic','Planets and night skies',True,-8)
def _():
    d=20; t=T(d); y=0
    for n,p in((36,0),(43,.4),(48,-.4),(55,.6),(60,-.6),(67,.2)): f=round(note(n)*d)/d; g=.5+.5*np.sin(2*np.pi*(dsp.R.integers(1,4))/d*t+dsp.R.uniform(0,6)); y=y+st((np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*(f+1/d*3)*t)+.18*np.sin(2*np.pi*f*2*t))*g*.16,p)
    return rev(y+windy(d,500,1600,.4,.18),3.5,.5)[:len(t)]
@s('portal','Portal','magic','A gateway or a loading ring',True,-8)
def _(): d=12; t=T(d); return rev(st(sum(np.sin(2*np.pi*round(f*d)/d*t+2.*np.sin(2*np.pi*round(r*d)/d*t))*.22 for f,r in((92,2.),(138,3.),(184,1.5))),np.sin(2*np.pi*6/d*t)*.8)+two(lambda:shaped(d,band(lambda t:900+600*np.sin(2*np.pi*t/3),.5)))*.5,1.4,.25)[:len(t)]
# ---------------------------------------------------------------- music
def kal(n,d=1.6): f=note(n); return modal(d,[(f,.42,1),(f*5.4,.06,.18),(f*2.01,.18,.12)],.10,3000)
def harp(n,d=2.2): y=pluck(note(n),d,.35); return y*np.minimum((d-T(d))/.3,1)*.7
def pad(ns,d,a=.6,r=1.2): t=T(d); g=np.clip(np.minimum(t/a,(d-t)/r),0,1); g=g*g*(3-2*g); return np.stack([sum(np.sin(2*np.pi*note(n)*(1+c*k)*t+n*c)*w*(1/h) for n in ns for k,w in((.0012,.5),(-.0009,.4)) for h,_ in((1,0),)) + .22*sum(np.sin(2*np.pi*2*note(n)*(1-c*.0013)*t) for n in ns) for c in(1.,-1.3)],1)*g[:,None]*.22
for nm,ti,use,f in [('chime','Chime','A soft beginning',lambda:rev(mix((bellnote(84,2,.6)),(bellnote(88,2,.6)*.8,.12),(bellnote(91,2.2,.7)*.7,.24)),2.2,.3)),('bell-small','Small bell','A shop door, a counter',lambda:rev(modal(1.8,[(2640,.4,.6),(5430,.24,.35),(7920,.12,.2),(2652,.4,.4)],.15,12000),.7,.18)),('bell-big','Big bell','A clock tower',lambda:rev(modal(6,[(110,2.6,.5),(220,2.,.8),(262,1.6,.6),(330,1.3,.4),(440,1.1,.5),(662,.7,.3),(890,.4,.2)],.3,3000),2.6,.25)),('gong','Gong','A calm, grand opening',lambda:rev(modal(6,[(f_*(1+dsp.R.uniform(-.01,.01)),2.4/(1+i*.16),.55/(1+i*.12)) for i,f_ in enumerate((68,103,139,187,241,309,398,512,655,840,1090))],.2,1800)*np.minimum(T(6)/.03,1),2.8,.25)),('singing-bowl','Singing bowl','Yoga, spa, pause',lambda:rev(modal(7,[(262,3.4,.8),(263.1,3.4,.5),(712,2.,.35),(1335,1.1,.18),(2090,.6,.08)],.03,2000)*np.minimum(T(7)/.02,1),2.4,.22)),('kalimba','Kalimba','Friendly and handmade',lambda:rev(mix(*[(kal(n),i*.13) for i,n in enumerate((72,79,76,84))]),.9,.2)),('marimba','Marimba','Playful, quick',lambda:rev(mix(*[(mar(n),i*.09) for i,n in enumerate((67,71,74,79))]),.6,.17)),('harp-up','Harp up','A curtain opens',lambda:rev(mix(*[(st(harp(n),i/10-.6),i*.05) for i,n in enumerate((60,62,64,67,69,72,74,76,79,81,84,88))]),2.,.28)),('harp-down','Harp down','A curtain closes',lambda:rev(mix(*[(st(harp(n),.6-i/10),i*.05) for i,n in enumerate((88,84,81,79,76,74,72,69,67,64,62,60))]),2.,.28)),('pluck','Plucked string','One quiet accent',lambda:rev(harp(69,1.6),.9,.2)),('guitar-chord','Guitar chord','Warm and human',lambda:rev(mix(*[(st(harp(n,3.2),i*.15-.4),i*.022) for i,n in enumerate((40,47,52,56,59,64))]),1.,.18)),('warm-swell','Warm swell','A picture opens slowly',lambda:rev(pad((48,55,60,64,67),4.,1.6,1.8),2.6,.35)),('hope-swell','Hopeful swell','The good news',lambda:rev(mix(pad((45,52,57,61,64),2.2,.8,1.2),(pad((50,57,62,66,69),3.4,.9,2.),1.5)),2.6,.35)),('dark-swell','Dark swell','Tension',lambda:rev(mix(filt(pad((33,40,45,46,52),4.4,2.,1.8),None,1400)*1.4,boom(1.5,90,30,8,.6,.2)*.25),3.,.35))]:
    S[nm]=(ti,'music',use,False,-3,f)
@s('drum-roll','Drum roll','music','Announcing a winner',level=-3)
def _(): d=1.9; n=52; at=np.linspace(0,d,n); return rev(mix(*[(snare(.12,.35)*(.25+.55*(i/n)**1.4)*dsp.R.uniform(.85,1),x) for i,x in enumerate(at)],(snare(.4,1.)*1.3+0,d+.03),(sum_kick()*1.1,d+.03)),.8,.18)
def snare(d,b): t=T(d); return (noise(d,900,9000)*np.exp(-t/.05)*1.5*b+modal(d,[(188,.05,.7),(331,.035,.4)],.6))*.8
def sum_kick(): return sat(sweep(.4,lambda t:150*np.exp(-t*30)+48)*ad(.4,.001,.11)*1.1,1.6)+noise(.4,1500,6000)*ad(.4,.0004,.004)*.5
S['kick']=('Kick drum','music','A beat for loaders and games',False,-1.5,lambda:rev(sum_kick(),.2,.05)); S['snare']=('Snare drum','music','A beat for loaders and games',False,-2,lambda:rev(snare(.35,1.),.4,.14))
S['hat']=('Hi-hat','music','A beat for loaders and games',False,-8,lambda:rev(noise(.09,6500,16000)*ad(.09,.0005,.018)*1.6,.15,.06)); S['clap']=('Clap','music','A beat or applause',False,-3,lambda:rev(mix(*[(noise(.15,900,5200)*ad(.15,.0006,.006 if i<3 else .05)*1.6,x) for i,x in enumerate((0,.011,.021,.03))]),.5,.2))
@s('cymbal-swell','Cymbal swell','music','Before the big moment',level=-4)
def _(): d=2.2; t=T(d); y=two(lambda:shaped(d,lambda f,t:(f/9000)**.6/(1+(f/15000)**6)*(f>1800)))+st(sum(np.sin(2*np.pi*f*t+f)*.02 for f in (2310,3170,4123,5290,6710,8230))); return rev(y*((t/d)**2.4*np.minimum((d-t)/.02,1))[:,None]*1.4,1.6,.2)
@s('applause','Applause','music','Thanks at the end',level=-4)
def _(): d=3.6; g=lambda x:min(x*5,1)*min((1-x)*2.2,1); return rev(grains(d,1500,lambda:noise(.02,dsp.R.uniform(600,1300),dsp.R.uniform(2600,6000))*ad(.02,.0008,.005),lambda x:g(x)*dsp.R.uniform(.15,1)*.7),.9,.2)
S['vinyl']=('Record crackle','music','Under music, retro pages',True,-14,lambda:vinyl(12.)); S.pop('wind-snow') if False else None

def finish(y,level,loop):
    y=st(np.nan_to_num(y)); y=y-y.mean(0); y=filt(y,28)
    if loop: k=int(1.*SR); y=y[int(.05*SR):]; r=np.linspace(0,1,k)[:,None]**.5; b=y[:len(y)-k].copy(); b[:k]=b[:k]*r+y[-k:]*r[::-1]; y=b
    pk=abs(y).max(); y=y/pk*10**(level/20)
    if not loop:
        en=np.convolve(abs(y).max(1),np.ones(480)/480,'same'); th=10**(-62/20)*max(1,1); last=np.nonzero(en>th)[0]; y=y[:min(len(y),(last[-1] if len(last) else len(y))+1200)]; f=min(len(y)//4,int(.03*SR)); y[-f:]*=np.linspace(1,0,f)[:,None]**2; y[:24]*=np.linspace(0,1,24)[:,None]
    return y
if __name__=='__main__':
    from scipy.io import wavfile
    from multiprocessing import Pool
    out=sys.argv[1]; only=sys.argv[2:]
    names=only or list(S)
    k,m=int(os.environ.get('K','0')),int(os.environ.get('M','1'))
    for n in names[k::m]:
        try:
            ti,cat,use,loop,level,f=S[n]; dsp.seed(sum(map(ord,n))*7+len(n)); y=finish(f(),level,loop); p=os.path.join(out,n+'.wav'); wavfile.write(p,SR,(np.clip(y,-1,1)*32767).astype(np.int16))
            subprocess.run(['ffmpeg','-y','-v','error','-i',p,'-c:a','libmp3lame','-q:a','4' if loop else '3','-joint_stereo','1',f'{out}/{n}.mp3'],check=True); os.remove(p)
        except Exception as ex: print('FAIL',n,type(ex).__name__,ex)
