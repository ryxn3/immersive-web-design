/* Environments: 56 rendered places with depth. Near things move more than far things, water ripples, the air drifts.
   <div data-place="fjord"></div> <script type="module" src="environments.js"></script>     fills the box, text inside stays on top
   data-walk="1"   walks forward while the box scrolls past     data-air="off"  no floating dust, snow or petals     data-still  no movement
   data-melt  going to another place melts the picture into particles that build the next one
   import { place, PLACES } from './environments.js';  const p = await place(element, 'fjord');  p.to('jungle'); p.to('mars', { melt: 1 }); p.stop();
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
  fjord: ['Fjord', 'Mountains and ice', .62, 'mist', ['#172731', '#8fa8c0', '#baccdd'], 'waves'],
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
// the melt: when each spot of the old picture lets go (top first, in drips) and when the new one is built there (ground first)
const MELT = `float drip(vec2 u){ return n(vec2(u.x*7.,1.))*.5+n(vec2(u.x*23.+3.*n(vec2(u.x*9.,8.)),4.))*.34+n(u*vec2(70.,38.))*.16; } float gone(vec2 u){ return .02+(1.-u.y)*.27+drip(u)*.15; } float back(vec2 u){ return .60+u.y*.24+drip(u+7.)*.12; }`;
const NOISE = `float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }`;
const FS = steps => `#version 300 es
precision highp float; uniform sampler2D uA,uAd,uB,uBd; uniform float uMix,uGoA,uGoB,uTime; uniform vec4 uFitA,uFitB; uniform vec2 uLook,uSky,uDepth; uniform float uMelt; uniform vec3 uFogA,uFogB; in vec2 vUv; out vec4 o; const float N = ${steps}.; vec2 P;
${NOISE} ${MELT}
vec3 place(sampler2D map, sampler2D data, vec4 fit, float go, float sky, float deep, out float near){ vec2 uv = P*fit.xy+fit.zw, dir = (uLook*.030+(uv-vec2(.5,.46))*-go*.11)*deep; float k = 1., s = 1./N;
  for (float i = 0.; i < N; i++) { if (texture(data, uv+dir*(k-.25)).r >= k) break; k -= s; } float a = k, b = k+s; for (int i = 0; i < 5; i++) { float m = (a+b)*.5; if (texture(data, uv+dir*(m-.25)).r >= m) a = m; else b = m; }
  vec2 q = uv+dir*(a-.25); vec3 f = texture(data,q).rgb; near = f.r; float r = f.g*(.25+f.r); q += vec2(n(vec2(q.x*70.,q.y*420.-uTime*1.1))-.5, n(vec2(q.x*50.+uTime*.7,q.y*300.))-.5)*vec2(.006,.010)*r; q.x += sky*f.b*(n(vec2(q.x*5.+uTime*.06,uTime*.05))-.5)*.02*smoothstep(.5,.85,q.y); return texture(map, clamp(q,.001,.999)).rgb; }
void main(){ P = vUv; float na, nb = 0.;
  if (uMelt > 0.) { float t = uMelt, g = gone(vUv), l = back(vUv), m = 1.-smoothstep(g-.006,g+.012,t), k = smoothstep(l,l+.035,t); vec3 c = mix(uFogA,uFogB,smoothstep(.3,.7,t))*(.6+.6*n(vUv*vec2(2.5,3.)+vec2(uTime*.12,-uTime*.05))+.45*(1.-vUv.y));
    if (m > 0.) { P = vUv+vec2(0.,.075*smoothstep(.13,0.,g-t)*(.25+n(vec2(vUv.x*41.,4.)))); c = mix(c,place(uA,uAd,uFitA,uGoA,uSky.x,uDepth.x,na),m); } if (k > 0.) { P = vUv; c = mix(c,place(uB,uBd,uFitB,uGoB,uSky.y,uDepth.y,nb),k); }
    c *= 1.-.2*smoothstep(.45,1.05,length(vUv-.5)*1.25); o = vec4(c+(h(vUv+fract(uTime))-.5)*.012,1.); return; }
  vec3 c = place(uA,uAd,uFitA,uGoA,uSky.x,uDepth.x,na); if (uMix > 0.) { vec3 b = place(uB,uBd,uFitB,uGoB,uSky.y,uDepth.y,nb); c = mix(c, b, smoothstep(0.,.35,uMix*1.35-(1.-nb)*.6-n(vUv*6.)*.4)); } c *= 1.-.2*smoothstep(.45,1.05,length(vUv-.5)*1.25); o = vec4(c+(h(vUv+fract(uTime))-.5)*.012,1.); }`;
// every particle is a small piece of both pictures: it falls out of the old one, drifts along a stream and rises to its spot in the new one
const MV = `#version 300 es
precision highp float; uniform sampler2D uA,uAd,uB,uBd; uniform vec4 uFitA,uFitB; uniform vec2 uLook,uDepth,uGrid,uGo; uniform float uT,uCell,uDir,uTime,uWide; out vec4 vC; out float vF;
${NOISE} ${MELT}
vec3 pick(sampler2D m, sampler2D d, vec4 f, vec2 u, float go, float deep){ vec2 q = u*f.xy+f.zw, w = (uLook*.030+(q-vec2(.5,.46))*-go*.11)*deep; q += w*(textureLod(d,q,0.).r-.25); return textureLod(m,clamp(q,.001,.999),0.).rgb; }
void main(){ float id = float(gl_VertexID); vec2 c = vec2(mod(id,uGrid.x),floor(id/uGrid.x)), u = (c+.5)/uGrid; vec4 r = vec4(h(c*.137+.1),h(c*.211+3.7),h(c*.173+9.2),h(c*.119+5.4)); float g = gone(u), l = back(u); gl_Position = vec4(2.,2.,0.,1.); gl_PointSize = 0.; vC = vec4(0.); vF = 0.; if (uT < g-.01 || uT > l+.075) return;
  float a = clamp((uT-g)/(.26+.12*r.x),0.,1.), b = clamp((uT-l+.32)/.32,0.,1.), e = b*b*(3.-2.*b), air = smoothstep(0.,.22,a)*(1.-smoothstep(.78,1.,b)), T = uTime*.9;
  float run = max(0.,uT-g)*(.3+.75*r.y)*uDir, x = u.x+run; vec2 s = vec2(x, .13+.42*r.z*r.z*r.z+.055*sin(x*6.+T*2.+r.y*1.5)+.03*sin(x*15.-T*3.));
  s += (vec2(n(s*5.+vec2(T*.6,r.w*2.)),n(s*5.+vec2(9.,T*.5+r.w*2.)))-.5)*vec2(.22,.26);
  float fall = a*a*(1.+.25*(1.-a)); vec2 p = vec2(mix(u.x,s.x,a*a*a),mix(u.y,s.y,fall)); float q = u.x*40.+4.*n(vec2(u.x*11.,2.))+1.2*n(vec2(u.x*37.,6.)), y = fract(q)-.5; p.x -= y*.021*(.35+.65*h(vec2(floor(q),3.)))*sin(3.1416*min(a*1.25,1.)); // gathers into running drops
  float w = e*5.+r.w*6.2832, z = sin(3.1416*e); p = mix(p,u,e)+vec2(cos(w)/uWide,sin(w))*z*(.02+.09*r.x*r.x); p.y += z*.05;
  vec3 k = mix(pick(uA,uAd,uFitA,u,uGo.x,uDepth.x),pick(uB,uBd,uFitB,u,uGo.y,uDepth.y),smoothstep(.34,.60,uT+(r.w-.5)*.16)); k *= 1.+air*(.04+.9*pow(r.y,16.)); k *= 1.-.2*smoothstep(.45,1.05,length(p-.5)*1.25);
  float big = r.x*r.x*r.x; vC = vec4(k,mix(1.,.55+.45*r.z,air)*(1.-smoothstep(l+.035,l+.075,uT))); vF = air; gl_Position = vec4(p*2.-1.,0.,1.); gl_PointSize = uCell*mix(1.5,.75+2.4*big,air); }`;
const MF = `#version 300 es
precision mediump float; in vec4 vC; in float vF; out vec4 o; void main(){ float a = vC.a*mix(1.,smoothstep(.5,.28,length(gl_PointCoord-.5)),min(1.,vF*3.)); if (a < .01) discard; o = vec4(vC.rgb*a,a); }`;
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
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const c = {}; return { p, u: k => c[k] ??= gl.getUniformLocation(p, k) }; };
  let A, B, C, quad, dots, none; const cache = new Map();
  const setup = () => { A = prog(VS, FS(small ? 14 : 26)); B = prog(PV, PF); C = null; none = gl.createVertexArray(); if ('melt' in d && !still) C = prog(MV, MF); const vao = (data, size, p, a) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const l = gl.getAttribLocation(p, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); return v; }; quad = vao(new Float32Array([-1, -1, 3, -1, -1, 3]), 2, A.p, 'p'); dots = vao(Float32Array.from({ length: 460 * 4 }, Math.random), 4, B.p, 's'); };
  const tex = async src => { const r = await fetch(src); if (!r.ok) throw new Error(src + ' ' + r.status); const bmp = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none' }), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); bmp.close(); return t; };
  const get = n => { if (!cache.has(n)) { const p = Promise.all([tex(url(n, small ? '-small' : '')), tex(url(n, '-data'))]).then(([map, data]) => ({ n, map, data, ...PLACES[n] })); cache.set(n, p); p.catch(() => cache.delete(n)); } return cache.get(n); };
  const trim = async () => { for (const [n, p] of [...cache]) if (cache.size > 4 && n !== a.n && n !== b?.n && n !== cur) { cache.delete(n); const x = await p; gl.deleteTexture(x.map); gl.deleteTexture(x.data); } }; // only a few places stay in memory
  let a, b = null, mix = 0, t0 = 0, look = [0, 0], want = [0, 0], go = 0, seen = true, raf = 0, last = 0, dirty = true, dead = false, melt = 0, next = null; // melt: 0 no, -1 or 1 the way the particles run
  setup(); try { a = await get(name); } catch (e) { console.warn(e.message); return el._place = api; } el.prepend(cv);
  const size = () => { const r = Math.min(devicePixelRatio, small ? 1.5 : 1.75), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } dirty = true; };
  const fit = p => { const s = cv.width / cv.height, i = 16 / 9, z = .93; let w = z, h = z; if (s < i) w *= s / i; else h *= i / s; return [w, h, Math.min(Math.max(p.focus - w / 2, .035), .965 - w), (1 - h) / 2]; };
  const move = e => { const r = el.getBoundingClientRect(); want = [Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), Math.max(-1, Math.min(1, 1 - (e.clientY - r.top) / r.height * 2))]; };
  const draw = now => { raf = 0; if (dead || !seen || document.hidden || gl.isContextLost()) return; const dt = Math.min((now - last) / 1000, .05); last = now; const e = 1 - Math.exp(-3 * dt); if (!still) t0 += dt;
    if (d.walk && !still) { const r = el.getBoundingClientRect(); go += (Math.max(-.4, Math.min(1, -r.top / Math.max(r.height, 1))) * +d.walk - go) * e; } if (!still) { look[0] += (want[0] + Math.sin(t0 * .25) * .25 - look[0]) * e; look[1] += (want[1] * .6 - look[1]) * e; }
    if (b) { mix += still ? 1 : dt / (melt ? next ? .9 : 2.9 : 1.3); if (mix >= 1) { a = b; b = null; mix = melt = 0; trim(); if (next) { const x = next; next = null; begin(...x); } } } const f = melt && b ? Math.max(mix, .001) : 0, m = f ? f > .5 ? 1 : 0 : b ? mix * mix * (3 - 2 * mix) : 0, n = b || a; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(A.p); gl.bindVertexArray(quad);
    [[a.map, 'uA'], [a.data, 'uAd'], [n.map, 'uB'], [n.data, 'uBd']].forEach(([t, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(A.u(k), i); }); gl.uniform4fv(A.u('uFitA'), fit(a)); gl.uniform4fv(A.u('uFitB'), fit(n)); gl.uniform1f(A.u('uMix'), f ? 0 : m); gl.uniform1f(A.u('uMelt'), f); gl.uniform3fv(A.u('uFogA'), fog(a)); gl.uniform3fv(A.u('uFogB'), fog(n)); gl.uniform1f(A.u('uGoA'), go + (f ? 0 : m * .6)); gl.uniform1f(A.u('uGoB'), go - (f ? 0 : (1 - m) * .4)); gl.uniform1f(A.u('uTime'), t0); gl.uniform2fv(A.u('uLook'), look); gl.uniform2f(A.u('uSky'), 1, 1); gl.uniform2f(A.u('uDepth'), a.depth, n.depth); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (f) { C ??= prog(MV, MF); const N = small ? 48000 : 170000, w = cv.width, h = cv.height, cell = Math.sqrt(w * h / N), cols = Math.ceil(w / cell), rows = Math.ceil(h / cell); gl.useProgram(C.p); gl.bindVertexArray(none); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); ['uA', 'uAd', 'uB', 'uBd'].forEach((k, i) => gl.uniform1i(C.u(k), i)); gl.uniform4fv(C.u('uFitA'), fit(a)); gl.uniform4fv(C.u('uFitB'), fit(n)); gl.uniform2fv(C.u('uLook'), look); gl.uniform2f(C.u('uDepth'), a.depth, n.depth); gl.uniform2f(C.u('uGo'), go, go); gl.uniform2f(C.u('uGrid'), cols, rows); gl.uniform1f(C.u('uT'), f); gl.uniform1f(C.u('uCell'), cell); gl.uniform1f(C.u('uDir'), melt); gl.uniform1f(C.u('uTime'), t0); gl.uniform1f(C.u('uWide'), w / h); gl.drawArrays(gl.POINTS, 0, cols * rows); }
    const p = m > .5 ? n : a, q = AIR[p.air]; if (q?.[0] && !still && d.air !== 'off') { const c = [1, 3, 5].map(i => parseInt(q[5].slice(i, i + 2), 16) / 255); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(B.p); gl.bindVertexArray(dots); gl.uniform1f(B.u('uTime'), t0); gl.uniform1f(B.u('uSize'), q[1] * cv.width / cv.clientWidth); gl.uniform3f(B.u('uVel'), q[2], q[3], q[4]); gl.uniform3fv(B.u('uColor'), c); gl.uniform1f(B.u('uAlpha'), q[6] * (f ? Math.max(0, Math.abs(f * 2 - 1) * 2 - 1) : Math.abs(m * 2 - 1))); gl.uniform1f(B.u('uLow'), q[7]); gl.uniform1f(B.u('uStep'), go); gl.uniform1f(B.u('uLeaf'), /petals|leaves/.test(p.air) ? 1 : 0); gl.uniform2fv(B.u('uLook'), look); gl.drawArrays(gl.POINTS, 0, small ? q[0] >> 1 : q[0]); }
    if (!still || b) wake(); };
  const fog = p => [1, 3, 5].map(i => (parseInt(p.colors[0].slice(i, i + 2), 16) * .55 + parseInt(p.colors[1].slice(i, i + 2), 16) * .3) / 255), begin = (x, how) => { b = x; mix = 0; melt = how && !still ? how < 0 ? -1 : 1 : 0; flat(x.n); last = performance.now(); wake(); };
  const wake = () => { raf ||= requestAnimationFrame(draw); };
  const ro = new ResizeObserver(() => { size(); wake(); }), io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; last = performance.now(); wake(); }); ro.observe(el); io.observe(el); if (!still) addEventListener('pointermove', move, { passive: true }); const vis = () => { last = performance.now(); wake(); }; document.addEventListener('visibilitychange', vis);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.display = 'none'; }); cv.addEventListener('webglcontextrestored', async () => { cache.clear(); setup(); a = await get(cur); b = null; cv.style.display = 'block'; wake(); }); // the plain picture stays behind it
  size(); wake();
  return el._place = { get name() { return cur; }, canvas: cv, async to(n, o = {}) { if (!PLACES[n] || n === cur) return; cur = n; const how = o.melt ?? ('melt' in d ? 1 : 0), x = await get(n); if (cur !== n || dead) return; if (b && melt) { next = [x, how]; return; } if (b) a = b; begin(x, how); }, load: get, stop() { dead = true; ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', vis); cv.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
if (typeof document !== 'undefined') document.querySelectorAll('[data-place]').forEach(el => place(el, el.dataset.place).catch(e => console.warn(e.message)));
