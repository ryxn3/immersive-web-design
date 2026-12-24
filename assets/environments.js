/* Environments: 56 rendered places with depth. Near things move more than far things, water ripples, the air drifts.
   <div data-place="fjord"></div> <script type="module" src="environments.js"></script>     fills the box, text inside stays on top
   data-walk="1"   walks forward while the box scrolls past     data-air="off"  no floating dust, snow or petals     data-still  no movement
   data-apart  going to another place breaks the picture into 3D pieces that build the next one, differently every time; data-how="burst" keeps to one way: drop, burst, wind, lift, hole, flip, sand
   import { place, PLACES } from './environments.js';  const p = await place(element, 'fjord');  p.to('jungle'); p.to('mars', { apart: 1 }); p.stop();
   Pictures: environments/<name>.webp (1920), -small (1280), -thumb (320), -data (red = nearness, green = water, blue = sky). No library needed. */
const HERE = import.meta.url.startsWith('file:') ? 'https://raw.githubusercontent.com/ryxn3/immersive-web-design/main/assets/environments/' : new URL('./environments/', import.meta.url).href;
// name: [title, group, what stays in view on a phone 0-1, what floats, colours from the picture: dark, middle, light, fitting sound in sounds/]
const LOOSE = new Set(['cherry_blossom', 'autumn_forest', 'birch_wood', 'jungle', 'greenhouse', 'swamp', 'redwoods']); // thousands of loose leaves against the sky smear if they move far, so these get less depth
const LIST = /*LIST*/{
  canyon: ['River canyon', 'Desert', .5, 'dust', ['#201910', '#bb5932', '#b3becc'], 'stream'],
  mesa: ['Table mountains', 'Desert', .36, 'dust', ['#6d4736', '#a3723c', '#d0d3d5'], 'wind'],
  arch: ['Stone arch', 'Desert', .5, 'dust', ['#32140d', '#946a3e', '#e3e8eb'], 'wind'],
  hoodoos: ['Stone needles', 'Desert', .5, 'dust', ['#421e15', '#c46c44', '#c4d5e1'], 'wind'],
  cactus_desert: ['Cactus desert', 'Desert', .25, 'dust', ['#5b5329', '#b58943', '#d4d4d8'], 'crickets'],
  oasis: ['Oasis', 'Desert', .78, 'pollen', ['#1e300f', '#7b8832', '#d4e1ea'], 'birds'],
  salt_flat: ['Salt flat', 'Desert', .7, 'dust', ['#c5b9b6', '#ddc6b6', '#f2eae0'], 'wind'],
  volcano: ['Volcano at night', 'Fire and space', .5, 'sparks', ['#020000', '#311514', '#8e6355'], 'fire'],
  lava_field: ['Lava field', 'Fire and space', .7, 'sparks', ['#010101', '#3e1b1f', '#c4765e'], 'fire'],
  mars: ['Mars', 'Fire and space', .4, 'sand', ['#240501', '#af6849', '#d6a486'], 'wind'],
  moon: ['Moon with Earth above', 'Fire and space', .6, 'none', ['#000000', '#22201f', '#686663'], 'space'],
  ringed_planet: ['Ringed planet', 'Fire and space', .42, 'none', ['#01030b', '#114698', '#7f7e8a'], 'space'],
  ice_planet: ['Ice planet', 'Fire and space', .4, 'snow', ['#0f306b', '#235eae', '#a4afc0'], 'space'],
  nebula: ['Inside a nebula', 'Fire and space', .5, 'dust', ['#0d0411', '#651f5a', '#ad6e6b'], 'space'],
  fjord: ['Fjord', 'Mountains and ice', .62, 'mist', ['#0b1c23', '#556676', '#b8cee4'], 'waves'],
  glacier: ['Glacier', 'Mountains and ice', .4, 'snow', ['#66819b', '#9ebad1', '#cad7e3'], 'wind-snow'],
  iceberg_bay: ['Bay of icebergs', 'Mountains and ice', .65, 'snow', ['#2d536d', '#7c9cb4', '#d3d3d6'], 'waves'],
  tundra: ['Autumn tundra', 'Mountains and ice', .45, 'mist', ['#76481c', '#b57127', '#d2d6db'], 'wind'],
  above_clouds: ['Above the clouds', 'Mountains and ice', .5, 'mist', ['#90878a', '#abbbcc', '#dee0df'], 'wind'],
  snow_village: ['Village in the snow', 'Mountains and ice', .3, 'snow', ['#0a152a', '#465c7f', '#b0b1b8'], 'wind-snow'],
  ice_cave: ['Ice cave', 'Mountains and ice', .5, 'snow', ['#023e89', '#0d6ec3', '#87b4d4'], 'wind-snow'],
  hot_springs: ['Hot springs', 'Mountains and ice', .5, 'mist', ['#904e3f', '#a07c74', '#c9d6df'], 'bubbles'],
  autumn_forest: ['Autumn forest', 'Forest', .5, 'leaves', ['#1c0e0a', '#8c5218', '#d7c2ae'], 'wind-trees'],
  birch_wood: ['Birch wood', 'Forest', .4, 'pollen', ['#193212', '#5c725b', '#d8ddd2'], 'birds'],
  redwoods: ['Giant trees', 'Forest', .5, 'pollen', ['#132314', '#504238', '#d2d1ca'], 'wind-trees'],
  bamboo_grove: ['Bamboo grove', 'Forest', .5, 'pollen', ['#050c02', '#355321', '#c2cbba'], 'wind-trees'],
  jungle: ['Jungle', 'Forest', .4, 'pollen', ['#031208', '#264825', '#d7dbd0'], 'birds'],
  swamp: ['Swamp', 'Forest', .5, 'glow', ['#030603', '#878370', '#e9e7df'], 'crickets'],
  sunken_temple: ['Lost temple', 'Forest', .5, 'pollen', ['#112612', '#3f572e', '#c6ccc3'], 'birds'],
  glow_forest: ['Glowing forest', 'Forest', .5, 'glow', ['#02131b', '#2b7e90', '#9bd0d5'], 'crickets'],
  waterfall: ['Waterfall', 'Forest', .5, 'mist', ['#13201b', '#537251', '#cddce9'], 'stream'],
  cherry_blossom: ['Cherry blossom', 'Fields', .7, 'petals', ['#313732', '#9b868d', '#cfd2dd'], 'birds'],
  lavender_field: ['Lavender field', 'Fields', .5, 'pollen', ['#2a2228', '#684d88', '#f5f2ed'], 'crickets'],
  tulip_field: ['Tulip field', 'Fields', .6, 'pollen', ['#50482b', '#ae6b43', '#e0e5e8'], 'birds'],
  sunflower_field: ['Sunflowers', 'Fields', .4, 'pollen', ['#3f3713', '#da9745', '#dbe1e4'], 'crickets'],
  wheat_field: ['Wheat field', 'Fields', .36, 'pollen', ['#a06530', '#e1a872', '#efece5'], 'wind'],
  meadow: ['Flower meadow', 'Fields', .5, 'pollen', ['#5b5737', '#ae925e', '#c3cdd4'], 'birds'],
  rice_terraces: ['Rice terraces', 'Fields', .6, 'pollen', ['#152f14', '#718c57', '#dce2e6'], 'stream'],
  savanna: ['Savanna', 'Fields', .5, 'dust', ['#6d4c20', '#cb8841', '#eee9e0'], 'crickets'],
  storm_plains: ['Storm over the plains', 'Fields', .5, 'dust', ['#1c2c3c', '#775a0b', '#c5ab86'], 'thunder-far'],
  tropical_beach: ['Tropical beach', 'Water', .5, 'mist', ['#2a3d24', '#acc7dc', '#dce3e5'], 'waves'],
  karst_islands: ['Limestone islands', 'Water', .5, 'mist', ['#0c1f22', '#2f4249', '#c2d3e2'], 'waves'],
  lagoon: ['Lagoon', 'Water', .5, 'mist', ['#3c453e', '#79bbcb', '#d7e1e8'], 'waves'],
  basalt_coast: ['Basalt coast', 'Water', .5, 'mist', ['#1b191c', '#a79d94', '#fbf9f4'], 'waves'],
  lighthouse_cape: ['Lighthouse', 'Water', .5, 'mist', ['#27310d', '#8c8952', '#f7f3eb'], 'waves'],
  coral_reef: ['Coral reef', 'Water', .5, 'bubbles', ['#59583b', '#54a5b9', '#bacab9'], 'underwater'],
  kelp_forest: ['Kelp forest', 'Water', .5, 'bubbles', ['#142d19', '#54691b', '#a3ba89'], 'underwater'],
  milky_way_lake: ['Lake under the Milky Way', 'Water', .5, 'mist', ['#050b17', '#122245', '#9692a9'], 'crickets'],
  camp_night: ['Night camp', 'Fantasy and city', .5, 'sparks', ['#010101', '#28384d', '#9f8c88'], 'fire'],
  crystal_cave: ['Crystal cave', 'Fantasy and city', .5, 'glow', ['#010109', '#6e63b1', '#bab1f0'], 'warm-swell'],
  floating_islands: ['Floating islands', 'Fantasy and city', .5, 'mist', ['#2f3733', '#a8c2da', '#e4e8ea'], 'wind'],
  city_night: ['City at night', 'Fantasy and city', .5, 'dust', ['#100f1b', '#202a58', '#bcaba3'], 'rain'],
  neon_alley: ['Neon alley', 'Fantasy and city', .5, 'dust', ['#030407', '#69515f', '#e0e2e4'], 'rain'],
  gallery: ['Gallery', 'Rooms', .5, 'dust', ['#716f6d', '#aca7a4', '#e1dfdc'], 'none'],
  greenhouse: ['Greenhouse', 'Rooms', .5, 'pollen', ['#051207', '#305430', '#beced7'], 'birds'],
  studio: ['Photo studio', 'Rooms', .5, 'dust', ['#5e4f22', '#daab8c', '#e1bca4'], 'none'],
}/*END*/;
export const PLACES = Object.fromEntries(Object.entries(LIST).map(([k, [title, group, focus, air, colors, sound]]) => [k, { title, group, focus, air, colors, sound, depth: LOOSE.has(k) ? .45 : 1 }]));
// how many, size, speed x, speed y, wobble, colour, strength, reaches up to
const AIR = { dust: [150, 2.4, .02, .008, .02, '#ffe2b8', .45, .8], sand: [380, 2.4, .15, .004, .01, '#ffdcae', .5, .5], snow: [460, 4.2, .014, -.06, .02, '#ffffff', .85, 1], petals: [90, 7, .03, -.035, .05, '#ffd3de', .85, 1], leaves: [60, 8, .025, -.045, .06, '#e58a2c', .85, 1], pollen: [110, 3, .008, .006, .03, '#fff3c4', .7, .8], sparks: [170, 3.4, .012, .07, .03, '#ff8a3a', .95, .8], glow: [90, 6, .004, .006, .05, '#d8ff8a', .95, .7], bubbles: [120, 5, .002, .05, .02, '#bfeaff', .5, 1], mist: [60, 3, .02, .004, .02, '#ffffff', .35, .7], rain: [0], none: [0] };
const VS = '#version 300 es\nin vec2 p; out vec2 vUv; void main(){ vUv = p*.5+.5; gl_Position = vec4(p,0.,1.); }';
const NOISE = `float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }`;
const FS = steps => `#version 300 es
precision highp float; uniform sampler2D uA,uAd,uB,uBd; uniform float uMix,uGoA,uGoB,uTime; uniform vec4 uFitA,uFitB; uniform vec2 uLook,uSky,uDepth; in vec2 vUv; out vec4 o; const float N = ${steps}.;
${NOISE}
vec3 place(sampler2D map, sampler2D data, vec4 fit, float go, float sky, float deep, out float near){ vec2 uv = vUv*fit.xy+fit.zw, dir = (uLook*.030+(uv-vec2(.5,.46))*-go*.11)*deep; float k = 1., s = 1./N;
  for (float i = 0.; i < N; i++) { if (texture(data, uv+dir*(k-.25)).r >= k) break; k -= s; } float a = k, b = k+s; for (int i = 0; i < 5; i++) { float m = (a+b)*.5; if (texture(data, uv+dir*(m-.25)).r >= m) a = m; else b = m; }
  vec2 q = uv+dir*(a-.25); vec3 f = texture(data,q).rgb; near = f.r; float r = f.g*(.25+f.r); q += vec2(n(vec2(q.x*70.,q.y*420.-uTime*1.1))-.5, n(vec2(q.x*50.+uTime*.7,q.y*300.))-.5)*vec2(.006,.010)*r; q.x += sky*f.b*(n(vec2(q.x*5.+uTime*.06,uTime*.05))-.5)*.02*smoothstep(.5,.85,q.y); return texture(map, clamp(q,.001,.999)).rgb; }
void main(){ float na, nb = 0.; vec3 c = place(uA,uAd,uFitA,uGoA,uSky.x,uDepth.x,na); if (uMix > 0.) { vec3 b = place(uB,uBd,uFitB,uGoB,uSky.y,uDepth.y,nb); c = mix(c, b, smoothstep(0.,.35,uMix*1.35-(1.-nb)*.6-n(vUv*6.)*.4)); } c *= 1.-.2*smoothstep(.45,1.05,length(vUv-.5)*1.25); o = vec4(c+(h(vUv+fract(uTime))-.5)*.012,1.); }`;
// Falling apart: the picture and its depth are cut into some 160,000 small tiles that stand in real space. Tiles that lie close together hang on to each other as one chunk.
// The chunks crack, tumble and hit the ground, crumble into particles, turn once around the visitor's view and settle as the tiles of the next place, ground first.
// Every change is dealt anew: how it breaks, the size and shape of the pieces, the way through the air, the order of rebuilding. Nothing comes twice in a row.
export const BREAKS = ['drop', 'burst', 'wind', 'lift', 'hole', 'flip', 'sand'];
const bags = {}, draw = (name, n) => { const b = bags[name] ??= { left: [], was: -1 }; if (!b.left.length) { b.left = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - .5); if (b.left[0] === b.was) b.left.push(b.left.shift()); } return b.was = b.left.shift(); };
const deal = wish => { const R = Math.random, k = BREAKS.includes(wish) ? BREAKS.indexOf(wish) : draw('how', 7), mid = draw('mid', 6), ord = draw('ord', 6), form = draw('form', 5);
  const cut = k === 6 ? [70, 1, R() * 3, .85] : k === 5 && R() < .7 ? [7 + R() * 8, 1, R() < .5 ? 0 : .785, .02] : form === 0 ? [5 + R() * 3, 1, R() * 3, .85] : form === 1 ? [12 + R() * 6, 1, R() * 3, .85] : form === 2 ? [8 + R() * 3, 1.9 + R(), R() * 3.14, .8] : form === 3 ? [7 + R() * 5, 1, R() < .5 ? 0 : .785, .02] : [8 + R() * 3, .9 + R() * .3, R() * 3, .5];
  return { how: [k === 6 ? 0 : k, mid, ord, 0], cut, rnd: [R(), R(), R(), R()], name: BREAKS[k] }; };
const MV = `#version 300 es
precision highp float; uniform sampler2D uA,uAd,uB,uBd; uniform vec4 uFitA,uFitB; uniform vec2 uLook,uDepth,uGrid,uGo; uniform float uT,uDir,uTime,uWide; uniform vec4 uHow,uCut,uRnd; out vec2 vA,vB,vQ; out vec4 vS; out vec3 vN;
${NOISE}
const vec2 Q[6] = vec2[6](vec2(-.5),vec2(.5,-.5),vec2(-.5,.5),vec2(-.5,.5),vec2(.5,-.5),vec2(.5)); const float SEC = 3.3, FLOOR = -.52;
vec2 at(sampler2D d, vec4 f, vec2 u, float go, float deep, out float near){ vec2 q = u*f.xy+f.zw, w = (uLook*.030+(q-vec2(.5,.46))*-go*.11)*deep; near = textureLod(d,q,0.).r; q += w*(near-.25); return q; }
float far(float n){ return 1./(.13+.87*n); } vec3 room(vec2 u, float z){ return vec3((u.x-.5)*uWide*z,(u.y-.5)*z,-z); }
mat3 turn(vec3 a, float g){ float c = cos(g), s = sin(g), k = 1.-c; return mat3(c+a.x*a.x*k,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s, a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.z*a.y*k+a.x*s, a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k); }
void main(){ float id = float(gl_InstanceID); vec2 c = vec2(mod(id,uGrid.x),floor(id/uGrid.x)), u = (c+.5)/uGrid, e = Q[gl_VertexID], px = e/uGrid; vec4 r = vec4(h(c*.137+.1),h(c*.211+3.7),h(c*.173+9.2),h(c*.119+5.4));
  float na, nb, ca, cb; vA = at(uAd,uFitA,u+px*1.02,uGo.x,uDepth.x,ca); at(uAd,uFitA,u,uGo.x,uDepth.x,na); vB = at(uBd,uFitB,u+px*1.02,uGo.y,uDepth.y,cb); at(uBd,uFitB,u,uGo.y,uDepth.y,nb); ca = abs(ca-na) < .05 ? ca : na; vQ = e;
  // which chunk: the nearest of some scattered seeds, and near things apart from far ones
  float ca_ = cos(uCut.z), sa_ = sin(uCut.z); mat2 sl = mat2(ca_,sa_,-sa_,ca_); vec2 cut = vec2(uCut.x*uCut.y,uCut.x/uCut.y), g = sl*((u-.5)*vec2(uWide,1.))*cut+60.+uRnd.x*40., s = vec2(0.), k = vec2(0.); float best = 9., next = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 q = floor(g)+vec2(i,j), o = q+.5+uCut.w*(vec2(h(q*.37+1.3),h(q*.53+7.1))-.5), l_ = abs(o-g); float l = uCut.w < .2 ? max(l_.x,l_.y) : length(l_); if (l < best) { next = best; best = l; s = o; k = q; } else next = min(next,l); }
  float layer = floor(na*5.); vec2 m = k+layer*vec2(13.7,5.3); vec4 w = vec4(h(m*.31+.7),h(m*.47+2.9),h(m*.29+6.1),h(m*.41+8.3)); float zA = far(na), zc = far((layer+.5)/5.), zB = far(nb); s = (transpose(sl)*((s-60.-uRnd.x*40.)/cut))/vec2(uWide,1.)+.5;
  // how it breaks: 0 drops, 1 bursts from a point, 2 is blown away, 3 floats up, 4 is sucked into a hole, 5 flips over in a wave
  float how = uHow.x; vec2 spot = vec2(.2+.6*uRnd.y,.25+.5*uRnd.z); float away = length((s-spot)*vec2(uWide,1.))/1.35, wave = clamp(dot(s-.5,vec2(cos(uRnd.w*6.28),sin(uRnd.w*6.28)))*.8+.5,0.,1.);
  float first = how < .5 ? .62*(1.-s.y)+.38*w.x : how < 1.5 ? .80*away+.12*w.x : how < 2.5 ? .72*(uDir > 0. ? 1.-s.x : s.x)+.28*w.x : how < 3.5 ? .45*(1.-s.y)+.55*w.x : how < 4.5 ? .85*away+.10*w.x : .86*wave+.08*w.x;
  float go = .05+.20*clamp(first,0.,1.), t = max(0.,uT-go)*SEC, crack = smoothstep(0.,.05,uT-(go-.05));
  float flat_ = .82*smoothstep(0.,.05,uT-(go-.05)); vec3 p = room(u,mix(zA,zc,flat_)), o = room(s,zc), v = vec3((w.y-.5)*.9,.10+.35*w.z,(w.w-.35)*1.1)*(.5+zc*.35), nor = vec3(0.,0.,1.);
  float low = min(FLOOR,o.y-.10)+.10*w.y, gr = 2.7*(.6+zc*.16), land = (v.y+sqrt(v.y*v.y+4.*gr*max(0.,o.y-low)))/(2.*gr), f = min(t,land), after = max(0.,t-land);
  vec3 to = o+v*vec3(1.,0.,1.)*(f+.25*(1.-exp(-after*4.))); to.y = o.y+v.y*f-gr*f*f+.10*w.z*abs(sin(after*7.))*exp(-after*5.);
  float roll = (1.6+4.2*w.x)*f*(w.y>.5?1.:-1.); vec3 ax = normalize(w.yzw-.5+vec3(.01));
  if (how > .5) { low = -9.; if (how < 1.5) { vec3 heart = room(spot,zc+.55), d = normalize(o-heart+vec3(0.,.02,.05)); to = o+d*(.45+.75*w.y)*(.6+zc*.3)*(1.-exp(-t*3.6))+vec3(0.,.22*t-.75*t*t,.25*t); roll = (3.+8.*w.x)*(1.-exp(-t*2.))*(w.y>.5?1.:-1.); }
    else if (how < 2.5) { to = o+vec3(uDir*(.5*t+2.6*t*t*(.6+.8*w.y)),(.35+.5*w.z)*t*t+.10*sin(t*7.+w.x*6.)*min(t,1.),(w.w-.4)*1.2*t)*(.6+zc*.3); roll = uDir*-(1.5+5.*w.x)*t; ax = normalize(vec3((w.y-.5)*.6,.35,1.)); }
    else if (how < 3.5) { to = o+vec3((w.y-.5)*.5*t+.05*sin(t*3.+w.x*6.),(.15*t+(.5+.9*w.z)*t*t),(w.w-.35)*.7*t)*(.6+zc*.3); roll = (.6+1.6*w.x)*t*(w.y>.5?1.:-1.); }
    else if (how < 4.5) { vec3 hole = room(spot,zc*.35+2.2); float q = 1.-exp(-t*t*4.5), g2 = uDir*q*(2.6+1.4*w.x), c2 = cos(g2), s2 = sin(g2); vec3 d = o-hole; d.xy = mat2(c2,s2,-s2,c2)*d.xy; to = hole+d*(1.-q*.93); roll = uDir*(2.+5.*w.x)*q; }
    else { float q = smoothstep(0.,.55,t); to = o+vec3(0.,.12*sin(q*3.14)-1.1*max(0.,t-.45)*max(0.,t-.45)*2.,.55*sin(q*3.14)+.5*t*t); roll = 3.1416*q+1.5*max(0.,t-.5); ax = normalize(vec3(-sin(uRnd.w*6.28),cos(uRnd.w*6.28),.02)); } }
  mat3 R = turn(ax,roll); vec3 rel = (p-o)*(1.-.035*crack); vec3 P = to+R*((room(u+px*1.06,mix(far(ca),zc,flat_))-o)*(1.-.035*crack));
  P.y = mix(P.y,max(P.y,low-.05*r.x),smoothstep(0.,.3,t)); vec3 mid = to+R*rel; mid.y = max(mid.y,low-.05*r.x); nor = R*nor;
  // crumbling, the whirl, and the way into the next place
  float cr = smoothstep(0.,.13,uT-(go+.15+.05*w.z+.12*r.x)), ord = uHow.z, back = .68+.09*r.y*r.y+.20*(ord < .5 ? u.y : ord < 1.5 ? min(1.,length((u-spot)*vec2(uWide,1.))/1.2) : ord < 2.5 ? (uDir > 0. ? u.x : 1.-u.x) : ord < 3.5 ? nb : ord < 4.5 ? 1.-min(1.,length((u-.5)*vec2(uWide,1.))) : smoothstep(.28,.72,n(u*vec2(uWide,1.)*2.3+uRnd.xy*30.)*.6+n(u*vec2(uWide,1.)*7.+3.)*.28+n(u*vec2(uWide,1.)*19.)*.12)), b = clamp((uT-back+.26)/.26,0.,1.), en = b*b*(3.-2.*b), a = r.z*6.2832+uDir*(uT*7.+r.x*1.5), rad = .35+1.75*sqrt(r.w);
  float w_ = min(uWide,1.7), mv = uHow.y, y_ = r.x*2.-1., sq = sqrt(max(0.,1.-y_*y_));
  vec3 S = mv < .5 ? vec3(cos(a)*rad*min(uWide,1.5)*.8,-.50+1.05*r.x*r.x*(.4+rad*.5)+.09*sin(a*3.+uTime*2.),-2.35+sin(a)*rad)
    : mv < 1.5 ? vec3(0.,.02,-2.35)+.78*(.86+.22*r.w*r.w)*vec3(cos(a)*sq,y_*.95+.1*sin(a*2.),sin(a)*sq)
    : mv < 2.5 ? vec3(y_*w_*1.25,.44*sin(y_*4.5+uDir*uT*9.+(r.z > .5 ? 3.1416 : 0.))+(r.w-.5)*.20,-2.3+.44*cos(y_*4.5+uDir*uT*9.+(r.z > .5 ? 3.1416 : 0.))+(r.y-.5)*.20)
    : mv < 3.5 ? vec3((r.z-.5)*w_*3.2,-.16+.20*sin((r.z-.5)*9.+uT*11.*uDir)+.11*sin(r.w*8.+uT*7.)+.05*r.x,-1.3-2.6*r.w)
    : mv < 4.5 ? vec3(cos(a*1.6)*(.12+.85*r.x*r.x)+.15*sin(r.x*5.+uT*8.),-.62+1.35*r.x,-2.3+sin(a*1.6)*(.12+.85*r.x*r.x))
    : vec3((r.z-.5)*w_*2.4+uDir*(uT-.5)*1.6,.25*sin((r.z-.5)*5.-uT*6.*uDir)+(r.w-.5)*.42*(1.-abs(r.z-.5)),-2.2+.5*sin(r.z*7.+uT*4.)+(r.x-.5)*.35); S += (vec3(n(S.xy*2.+uTime*.4),n(S.yz*2.+7.),n(S.zx*2.+uTime*.3))-.5)*.5;
  vec3 loose = mid+(r.xyz-.5)*vec3(.5,.7,.5)*cr; vec3 path = mix(loose,S,smoothstep(0.,1.,clamp((uT-go-.24)/.20,0.,1.))); vec3 B = room(u,zB); path = mix(path,B,en);
  float free = cr*(1.-smoothstep(.82,1.,b)), size = mix(mix(zA,zB,en),1.45+2.6*r.y*r.y*r.y*r.y,smoothstep(0.,.6,free)); vec3 spin = turn(normalize(r.xyz-.5+vec3(.01)),(uT*24.+r.w*6.)*free)*vec3(px*vec2(uWide,1.)*size,0.);
  float loosen = step(.0001,cr); P = mix(P,path+spin,loosen); nor = mix(nor,vec3(0.,0.,1.),cr);
  float orb = uDir*(.10+.22*uRnd.z)*sin(3.1416*smoothstep(.06,.80,uT)), co = cos(orb), so = sin(orb); P.z += 2.4; P.xz = mat2(co,so,-so,co)*P.xz; P.z -= 2.4-.30*sin(3.1416*smoothstep(.08,.80,uT));
  float z = -P.z; vS = vec4(smoothstep(.34,.62,uT+(r.w-.5)*.16),free,crack*(1.-cr),smoothstep(.10,.0,next-best)); vN = nor; gl_Position = vec4(P.x*2./uWide,P.y*2.,(z-1.)*.12*z-.5*z,z); if (z < .15) gl_Position = vec4(3.,3.,3.,1.); }`;
const MF = `#version 300 es
precision highp float; uniform sampler2D uA,uB; in vec2 vA,vB,vQ; in vec4 vS; in vec3 vN; out vec4 o; void main(){ float d = length(vQ); if (d > mix(.75,.5,min(1.,vS.y*2.))) discard; vec3 c = mix(texture(uA,clamp(vA,.001,.999)).rgb,texture(uB,clamp(vB,.001,.999)).rgb,vS.x); vec3 n = normalize(vN); float l = gl_FrontFacing ? .5+.5*dot(n,normalize(vec3(.35,.75,.56))) : .22; float lit = mix(1.,.38+.85*l,vS.z*smoothstep(1.,.90,abs(n.z)));
  c *= lit*(1.-.55*vS.w*vS.z); vec2 q = vQ*2.; c *= mix(1.,.62+.62*max(0.,dot(vec3(q,sqrt(max(0.,1.-dot(q,q)))),vec3(-.42,.62,.66))),vS.y*.85); o = vec4(c,1.); }`;
// behind the pieces: an empty room with soft light, in the colours of both places
const BACK = `#version 300 es
precision highp float; uniform vec3 uC; uniform float uTime; in vec2 vUv; out vec4 o; ${NOISE} void main(){ vec2 q = vUv; float l = exp(-3.2*dot((q-vec2(.5,.42))*vec2(1.,1.3),(q-vec2(.5,.42))*vec2(1.,1.3))), g = smoothstep(.36,.30,q.y); vec3 c = uC*(.42+1.05*l)*(.88+.24*n(q*3.+vec2(uTime*.1,0.)))*mix(1.,.72+.5*smoothstep(.34,0.,q.y),g); o = vec4(c+(h(q+fract(uTime))-.5)*.014,1.); }`;
const PV = `#version 300 es
in vec4 s; uniform float uTime,uSize,uLow,uStep; uniform vec3 uVel; uniform vec2 uLook; out float vA; out float vR; void main(){ float z = .25+s.z*.75; vec2 p = fract(s.xy+uVel.xy*uTime*z+vec2(sin(uTime*.7+s.z*40.),cos(uTime*.5+s.x*40.))*uVel.z+(uLook*.06-vec2(0.,uStep*.12))*z); vR = uTime*(.5+s.w)+s.w*40.;
vA = smoothstep(0.,.08,p.y)*smoothstep(1.,.85,p.y/uLow)*(.35+.65*fract(s.z*7.)); gl_Position = vec4(p*2.2-1.1,0.,1.); gl_PointSize = uSize*z*(.6+s.z); }`;
const PF = `#version 300 es
precision mediump float; uniform vec3 uColor; uniform float uAlpha,uLeaf; in float vA,vR; out vec4 o; void main(){ vec2 q = gl_PointCoord-.5; if (uLeaf > .5) { float c = cos(vR), s = sin(vR); q = mat2(c,-s,s,c)*q; q.y *= 1.6+1.2*sin(vR*1.7); q.x *= 1.+.8*abs(q.y); } float a = uAlpha*vA*smoothstep(.5,uLeaf > .5 ? .42 : .1,length(q)); o = vec4(uColor*(uLeaf > .5 ? .8+.4*q.x : 1.)*a, a); }`;

export async function place(el, name, opt = {}) {
  el = typeof el === 'string' ? document.querySelector(el) : el; const d = { ...el.dataset, ...opt }, still = 'still' in d || matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.max(innerWidth, 0) < 800;
  if (!PLACES[name]) throw new Error('No place called ' + name); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.style.isolation = 'isolate'; el.style.overflow = 'hidden';
  const url = (n, k = '') => `${HERE}${n}${k}.webp`, flat = n => { el.style.background = `${PLACES[n].colors[1]} url("${url(n, small ? '-small' : '')}") ${PLACES[n].focus * 100}% 50% / cover`; };
  const cv = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' }); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:block'; const gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  let cur = name, api = { get name() { return cur; }, canvas: cv, to: async n => { if (!PLACES[n]) return; cur = n; flat(n); }, stop() {} }; flat(name); if (!gl) return el._place = api;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const c = {}; return { p, u: k => c[k] ??= gl.getUniformLocation(p, k) }; };
  let A, B, C, D, quad, dots, none; const cache = new Map();
  const tiles = () => { try { D = prog(VS, BACK); return prog(MV, MF); } catch (e) { console.warn('places: falling apart is not possible here', e.message); return false; } };
  const setup = () => { A = prog(VS, FS(small ? 14 : 26)); B = prog(PV, PF); none = gl.createVertexArray(); C = 'apart' in d && !still ? tiles() : null; const vao = (data, size, p, a) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const l = gl.getAttribLocation(p, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); return v; }; quad = vao(new Float32Array([-1, -1, 3, -1, -1, 3]), 2, A.p, 'p'); dots = vao(Float32Array.from({ length: 460 * 4 }, Math.random), 4, B.p, 's'); };
  const tex = async src => { const r = await fetch(src); if (!r.ok) throw new Error(src + ' ' + r.status); const bmp = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none' }), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); bmp.close(); return t; };
  const get = n => { if (!cache.has(n)) { const p = Promise.all([tex(url(n, small ? '-small' : '')), tex(url(n, '-data'))]).then(([map, data]) => ({ n, map, data, ...PLACES[n] })); cache.set(n, p); p.catch(() => cache.delete(n)); } return cache.get(n); };
  const trim = async () => { for (const [n, p] of [...cache]) if (cache.size > 4 && n !== a.n && n !== b?.n && n !== cur) { cache.delete(n); const x = await p; gl.deleteTexture(x.map); gl.deleteTexture(x.data); } }; // only a few places stay in memory
  let a, b = null, mix = 0, t0 = 0, look = [0, 0], want = [0, 0], go = 0, seen = true, raf = 0, last = 0, dirty = true, dead = false, apart = 0, next = null, lot = null, wish = d.how; // apart: 0 no, -1 or 1 the way the pieces turn
  setup(); try { a = await get(name); } catch (e) { console.warn(e.message); return el._place = api; } el.prepend(cv);
  const size = () => { const r = Math.min(devicePixelRatio, small ? 1.5 : 1.75), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } dirty = true; };
  const fit = p => { const s = cv.width / cv.height, i = 16 / 9, z = .93; let w = z, h = z; if (s < i) w *= s / i; else h *= i / s; return [w, h, Math.min(Math.max(p.focus - w / 2, .035), .965 - w), (1 - h) / 2]; };
  const move = e => { const r = el.getBoundingClientRect(); want = [Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), Math.max(-1, Math.min(1, 1 - (e.clientY - r.top) / r.height * 2))]; };
  const draw = now => { raf = 0; if (dead || !seen || document.hidden || gl.isContextLost()) return; const dt = Math.min((now - last) / 1000, .05); last = now; const e = 1 - Math.exp(-3 * dt); if (!still) t0 += dt;
    if (d.walk && !still) { const r = el.getBoundingClientRect(); go += (Math.max(-.4, Math.min(1, -r.top / Math.max(r.height, 1))) * +d.walk - go) * e; } if (!still) { look[0] += (want[0] + Math.sin(t0 * .25) * .25 - look[0]) * e; look[1] += (want[1] * .6 - look[1]) * e; }
    if (b) { mix += still ? 1 : dt / (apart ? next ? 1.1 : 3.3 : 1.3); if (mix >= 1) { a = b; b = null; mix = apart = 0; trim(); if (next) { const x = next; next = null; begin(...x); } } } const f = apart && b ? Math.max(mix, .001) : 0, m = f ? f > .5 ? 1 : 0 : b ? mix * mix * (3 - 2 * mix) : 0, n = b || a; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(A.p); gl.bindVertexArray(quad);
    [[a.map, 'uA'], [a.data, 'uAd'], [n.map, 'uB'], [n.data, 'uBd']].forEach(([t, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(A.u(k), i); }); gl.uniform4fv(A.u('uFitA'), fit(a)); gl.uniform4fv(A.u('uFitB'), fit(n)); gl.uniform1f(A.u('uMix'), f ? 0 : m); gl.uniform1f(A.u('uGoA'), go + (f ? 0 : m * .6)); gl.uniform1f(A.u('uGoB'), go - (f ? 0 : (1 - m) * .4)); gl.uniform1f(A.u('uTime'), t0); gl.uniform2fv(A.u('uLook'), look); gl.uniform2f(A.u('uSky'), 1, 1); gl.uniform2f(A.u('uDepth'), a.depth, n.depth); if (!f) gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (f) { const g = Math.min(1, Math.max(0, f * 3 - 1)), x = fog(a), y = fog(n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(D.p); gl.uniform3fv(D.u('uC'), x.map((v, i) => v + (y[i] - v) * g)); gl.uniform1f(D.u('uTime'), t0); gl.drawArrays(gl.TRIANGLES, 0, 3); const N = small ? 50000 : 160000, w = cv.width, h = cv.height, cell = Math.sqrt(w * h / N), cols = Math.ceil(w / cell), rows = Math.ceil(h / cell); gl.useProgram(C.p); gl.bindVertexArray(none); ['uA', 'uAd', 'uB', 'uBd'].forEach((k, i) => gl.uniform1i(C.u(k), i)); gl.uniform4fv(C.u('uFitA'), fit(a)); gl.uniform4fv(C.u('uFitB'), fit(n)); gl.uniform2fv(C.u('uLook'), look); gl.uniform2f(C.u('uDepth'), a.depth, n.depth); gl.uniform2f(C.u('uGo'), go, go); gl.uniform2f(C.u('uGrid'), cols, rows); gl.uniform1f(C.u('uT'), f); gl.uniform1f(C.u('uDir'), apart); gl.uniform4fv(C.u('uHow'), lot.how); gl.uniform4fv(C.u('uCut'), lot.cut); gl.uniform4fv(C.u('uRnd'), lot.rnd); gl.uniform1f(C.u('uTime'), t0); gl.uniform1f(C.u('uWide'), w / h); gl.enable(gl.DEPTH_TEST); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, cols * rows); gl.disable(gl.DEPTH_TEST); }
    const p = m > .5 ? n : a, q = AIR[p.air]; if (q?.[0] && !still && d.air !== 'off') { const c = [1, 3, 5].map(i => parseInt(q[5].slice(i, i + 2), 16) / 255); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(B.p); gl.bindVertexArray(dots); gl.uniform1f(B.u('uTime'), t0); gl.uniform1f(B.u('uSize'), q[1] * cv.width / cv.clientWidth); gl.uniform3f(B.u('uVel'), q[2], q[3], q[4]); gl.uniform3fv(B.u('uColor'), c); gl.uniform1f(B.u('uAlpha'), q[6] * (f ? Math.max(0, Math.abs(f * 2 - 1) * 2 - 1) : Math.abs(m * 2 - 1))); gl.uniform1f(B.u('uLow'), q[7]); gl.uniform1f(B.u('uStep'), go); gl.uniform1f(B.u('uLeaf'), /petals|leaves/.test(p.air) ? 1 : 0); gl.uniform2fv(B.u('uLook'), look); gl.drawArrays(gl.POINTS, 0, small ? q[0] >> 1 : q[0]); }
    if (!still || b) wake(); };
  const fog = p => [1, 3, 5].map(i => (parseInt(p.colors[0].slice(i, i + 2), 16) * .55 + parseInt(p.colors[1].slice(i, i + 2), 16) * .3) / 255), begin = (x, how) => { b = x; mix = 0; if (how && !still) C ??= tiles(); apart = how && !still && C ? how < 0 ? -1 : 1 : 0; if (apart) lot = deal(wish); flat(x.n); last = performance.now(); wake(); };
  const wake = () => { raf ||= requestAnimationFrame(draw); };
  const ro = new ResizeObserver(() => { size(); wake(); }), io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; last = performance.now(); wake(); }); ro.observe(el); io.observe(el); if (!still) addEventListener('pointermove', move, { passive: true }); const vis = () => { last = performance.now(); wake(); }; document.addEventListener('visibilitychange', vis);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.display = 'none'; }); cv.addEventListener('webglcontextrestored', async () => { cache.clear(); setup(); a = await get(cur); b = null; cv.style.display = 'block'; wake(); }); // the plain picture stays behind it
  size(); wake();
  return el._place = { get name() { return cur; }, get broke() { return lot && [lot.name, ...lot.how.slice(1, 3), lot.cut[0].toFixed(0)].join(' '); }, canvas: cv, async to(n, o = {}) { if (!PLACES[n] || n === cur) return; cur = n; const how = o.apart ?? ('apart' in d ? 1 : 0), x = await get(n); wish = o.how ?? d.how; if (cur !== n || dead) return; if (b && apart) { next = [x, how]; return; } if (b) a = b; begin(x, how); }, load: get, stop() { dead = true; ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', vis); cv.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
if (typeof document !== 'undefined') document.querySelectorAll('[data-place]').forEach(el => place(el, el.dataset.place).catch(e => console.warn(e.message)));
