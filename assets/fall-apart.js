/* Fall apart: one 3D model breaks into pieces that drop and tumble, crumbles into particles, and the particles build the next model.
   import { fallApart } from './fall-apart.js';
   const fx = fallApart(oldModel, newModel, { renderer, way: 1 });  scene.remove(oldModel); scene.add(fx.group);
   in the frame loop:  if (fx && fx.update(seconds)) { scene.remove(fx.group); fx.dispose(); scene.add(newModel); fx = null; }
   Both models have to stand where they are meant to stand (parents and all) when you call it. The floor is at y = `floor` (0).
   It breaks differently every time; how: 'burst' keeps to one way (drop, burst, wind, lift, hole, twist).
   Options: time 3.4 seconds, pieces (70 to 300 when you leave it out), particles 60000 (a third of that on a phone), way 1 or -1 for the direction of the whirl.
   The pieces are the real triangles with their real materials, so light and shadows stay right while they fall. */
import * as THREE from 'three';

const LIB = /* glsl */`
uniform float uT, uFloor, uHigh, uDir, uWide; uniform vec4 uHow, uRnd; // uHow: how it breaks, the way through the air, the order of building
 float fh(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)*7.); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float fn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float up(float y){ return clamp((y-uFloor)/uHigh,0.,1.); }
float order(vec3 p){ float o = uHow.z; vec2 q = p.xz/(uWide*1.2); return clamp(o < .5 ? up(p.y) : o < 1.5 ? 1.-up(p.y) : o < 2.5 ? .5+.5*uDir*dot(q,vec2(.94,.34)) : o < 3.5 ? length(vec3(q,up(p.y)*1.6-.8))*.8 : o < 4.5 ? fract(atan(q.y,q.x)*.1592+up(p.y)*.9+uRnd.x) : smoothstep(.25,.75,fn(p/uHigh*4.+uRnd.xyz*9.)*.7+fn(p/uHigh*13.)*.3),0.,1.); }`;
const FALL = /* glsl */`
attribute vec3 aSeed; attribute vec4 aRnd;
vec3 spot(){ return vec3((uRnd.x-.5)*uWide,uFloor+uHigh*(.15+.6*uRnd.y),(uRnd.z-.5)*uWide); }
float start(vec3 c, vec4 w){ float h = uHow.x, away = length(c-spot())/(uWide+uHigh); return .03+.17*clamp(h < .5 ? .59*w.x+.41*(1.-up(c.y)) : h < 1.5 ? .85*away+.10*w.x : h < 2.5 ? .7*(.5-.5*uDir*c.x/uWide)+.3*w.x : h < 3.5 ? .4*(1.-up(c.y))+.6*w.x : h < 4.5 ? away+.12*w.x : .8*up(c.y)+.2*w.x,0.,1.); }
mat3 turnBy(vec3 a, float g){ float c = cos(g), s = sin(g), k = 1.-c; return mat3(c+a.x*a.x*k,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s, a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.z*a.y*k+a.x*s, a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k); }
vec3 fall(vec3 p, vec3 c, vec4 w, out mat3 R){ float go = start(c,w), t = max(0.,uT-go)*3.4, low = min(c.y,uFloor+(.03+.05*w.y)*uHigh); vec3 v = vec3(c.x,0.,c.z)*(.7+w.z)+vec3(w.y-.5,.35+.75*w.z,w.w-.5)*vec3(.9,1.,.9)*uHigh; float G = 5.2*uHigh;
  float land = (v.y+sqrt(v.y*v.y+4.*G*.5*max(0.,c.y-low)))/G, f = min(t,land), after = max(0.,t-land); R = turnBy(normalize(w.yzw-.5+vec3(.013)),(2.+7.*w.x)*f*(w.z>.5?1.:-1.));
  vec3 to = c+v*vec3(1.,0.,1.)*(f+.16*(1.-exp(-after*5.))); to.y = c.y+v.y*f-.5*G*f*f+.10*uHigh*w.w*abs(sin(after*8.))*exp(-after*5.5); vec3 q = to+R*(p-c)*(1.-.03*smoothstep(0.,.02,uT-go+.02)); q.y = max(q.y,min(p.y,uFloor+.003)); if (uHow.x < .5) return q;
  // the other ways: 1 bursts, 2 is blown away, 3 floats up, 4 is sucked into a point, 5 is wrung round like a cloth
  float s = w.y > .5 ? 1. : -1., H = uHigh, k = .97+.03*(1.-smoothstep(0.,.02,uT-go+.02)); vec3 ax = normalize(w.yzw-.5+vec3(.013)), o = c;
  if (uHow.x < 1.5) { vec3 d = normalize(c-spot()+vec3(0.,.12*H,0.)+(w.yzw-.5)*.2*H); o = c+d*H*(.35+.75*w.y)*(1.-exp(-t*4.)); o.y += (.5*t-1.5*t*t)*H; R = turnBy(ax,(3.+8.*w.x)*(1.-exp(-t*2.))*s); }
  else if (uHow.x < 2.5) { o = c+vec3(uDir*(.35*t+2.2*t*t*(.6+.8*w.y)),(.3+.6*w.z)*t*t+.05*sin(t*8.+w.x*6.)*min(t,1.),(w.w-.5)*1.1*t)*H; R = turnBy(normalize(vec3((w.y-.5)*.8,.3,1.)),-uDir*(2.+6.*w.x)*t); }
  else if (uHow.x < 3.5) { o = c+vec3((w.y-.5)*.5*t+.03*sin(t*3.+w.x*6.),.1*t+(.35+.9*w.z)*t*t,(w.w-.5)*.5*t)*H; R = turnBy(ax,(.6+1.8*w.x)*t*s); }
  else if (uHow.x < 4.5) { float e = 1.-exp(-t*t*5.), a = uDir*e*(3.+1.5*w.x), x = cos(a), z = sin(a); vec3 d = c-spot(); d.xz = mat2(x,z,-z,x)*d.xz; o = spot()+d*(1.-e*.92); R = turnBy(vec3(0.,1.,0.),-a); }
  else { float a = uDir*t*t*(2.+7.*up(c.y)), x = cos(a), z = sin(a), g = 1.+t*t*1.6*(.4+w.x); o.xz = mat2(x,z,-z,x)*c.xz*g; o.y = c.y+(w.z-.35)*.9*t*t*H; R = turnBy(vec3(0.,1.,0.),-a)*turnBy(ax,(1.+3.*w.x)*t*t*s); }
  q = o+R*(p-c)*k; q.y = max(q.y,min(p.y,uFloor+.003)); return q; }`;
const VERT = /* glsl */`#include <common>
${LIB} ${FALL} attribute vec3 aTo, aColA, aColB; attribute vec4 aR; uniform float uTime, uPx; varying vec3 vC; varying float vL;
void main(){ mat3 R; float go = start(aSeed,aRnd), gone = go+.17+.17*fn(position/uHigh*9.)+.02*aR.x; vec3 a = fall(position,aSeed,aRnd,R); float back = .66+.20*order(aTo)+.09*aR.y*aR.y, b = clamp((uT-back+.24)/.24,0.,1.), e = b*b*(3.-2.*b);
  float g = aR.z*6.2832+uDir*(uT*8.5+aR.x*1.4), rad = uWide*(.22+.95*sqrt(aR.w)); float W = uWide, H = uHigh, y = aR.x*2.-1., sq = sqrt(max(0.,1.-y*y)), m_ = uHow.y, L = max(W,H*.55), tw = aR.z > .5 ? 3.1416 : 0.; vec3 S = m_ < .5 ? vec3(cos(g)*rad,uFloor+H*(.03+1.02*aR.x*aR.x+.05*sin(g*2.+uTime*2.)),sin(g)*rad)
    : m_ < 1.5 ? vec3(0.,uFloor+L*.95,0.)+L*.85*(.9+.15*aR.w)*vec3(cos(g)*sq,y,sin(g)*sq)
    : m_ < 2.5 ? vec3(cos(y*5.+uT*9.*uDir+tw)*L*.5,uFloor+H*(.04+aR.x),sin(y*5.+uT*9.*uDir+tw)*L*.5)+(vec3(aR.y,aR.w,fract(aR.y*7.))-.5)*L*.22
    : m_ < 3.5 ? vec3(cos(g*1.5)*L*(.08+.9*aR.x*aR.x),uFloor+H*1.15*aR.x,sin(g*1.5)*L*(.08+.9*aR.x*aR.x))
    : m_ < 4.5 ? vec3(cos(g)*L*(.8+.24*cos(aR.x*6.28)),uFloor+L*(.75+.24*sin(aR.x*6.28)+.45*cos(g-.6)),sin(g)*L*(.8+.24*cos(aR.x*6.28)))
    : vec3((aR.z-.5)*L*2.4,uFloor+H*.42+H*.16*sin(aR.z*9.+uT*10.*uDir)+H*.1*sin(aR.w*7.+uT*8.),(aR.w-.5)*L*2.); S += (vec3(fn(S*3./uHigh+uTime*.5),fn(S*3./uHigh+9.),fn(S*3./uHigh-uTime*.4))-.5)*.35*uHigh; S.y = max(S.y,uFloor+.004);
  float m = clamp((uT-gone)/.24,0.,1.); m = m*m*(3.-2.*m); vec3 p = mix(a+(aR.xyz-.5)*.22*uHigh*m,S,m); p.y = max(p.y,uFloor+.003); p = mix(p,aTo,e); vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
  float air = smoothstep(gone-.012,gone+.02,uT)*(1.-smoothstep(back+.03,back+.09,uT)); vC = mix(aColA,aColB,smoothstep(.36,.62,uT+(aR.w-.5)*.16)); vL = air; gl_PointSize = air <= 0. ? 0. : uPx*uHigh*(.0062+.016*pow(aR.y,9.))*(.75+.25*air)/-mv.z; if (air <= 0.) gl_Position = vec4(3.,3.,3.,1.); }`;
const FRAG = /* glsl */`varying vec3 vC; varying float vL; void main(){ vec2 q = (gl_PointCoord-.5)*vec2(2.,-2.); float d = dot(q,q); if (d > 1.) discard; vec3 n = vec3(q,sqrt(1.-d)); float l = .42+.95*max(0.,dot(n,normalize(vec3(-.45,.7,.55))))+.35*pow(max(0.,dot(n,normalize(vec3(-.3,.6,.9)))),24.); gl_FragColor = vec4(vC*l,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

const pixels = new WeakMap(); // small copies of the pictures, to give every particle the colour of its spot
const look = map => { const i = map?.image; if (!i || !(i.width > 0)) return null; if (!pixels.has(i)) { let d = null; try { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 256, 256); d = x.getImageData(0, 0, 256, 256).data; } catch {} pixels.set(i, d); } return pixels.get(i); };
const lin = Float32Array.from({ length: 256 }, (_, i) => (i /= 255) <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4);

function take(root) { // every visible triangle in world space, grouped by material
  root.updateWorldMatrix(true, true); const parts = new Map(), v = new THREE.Vector3(), n = new THREE.Matrix3();
  root.traverseVisible(o => { if (!o.isMesh || !o.geometry.attributes.position) return; const g = o.geometry, ix = g.index, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, count = ix ? ix.count : P.count, mats = [o.material].flat(), sets = g.groups.length && mats.length > 1 ? g.groups : [{ start: 0, count, materialIndex: 0 }]; n.getNormalMatrix(o.matrixWorld);
    for (const s of sets) { const m = mats[s.materialIndex] ?? mats[0]; if (!parts.has(m)) parts.set(m, { m, p: [], n: [], u: [] }); const k = parts.get(m); for (let i = s.start; i < Math.min(count, s.start + s.count); i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(P, j).applyMatrix4(o.matrixWorld); k.p.push(v.x, v.y, v.z); N ? v.fromBufferAttribute(N, j).applyMatrix3(n).normalize() : v.set(0, 1, 0); k.n.push(v.x, v.y, v.z); U ? k.u.push(U.getX(j), U.getY(j)) : k.u.push(0, 0); } } });
  return [...parts.values()];
}
function cut(k, max) { // big flat triangles are cut in half until they are small enough to break nicely
  const P = [], N = [], U = [], go = [], lim = max * max, at = (a, w, i) => [a[i * w], a[i * w + 1], w === 3 ? a[i * w + 2] : 0], mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
  const long = (i, j) => (k.p[i] - k.p[j]) ** 2 + (k.p[i + 1] - k.p[j + 1]) ** 2 + (k.p[i + 2] - k.p[j + 2]) ** 2 > lim;
  for (let i = 0; i < k.p.length / 3; i += 3) { const o = i * 3; if (!long(o, o + 3) && !long(o + 3, o + 6) && !long(o + 6, o)) { for (let j = 0; j < 9; j++) { P.push(k.p[o + j]); N.push(k.n[o + j]); } for (let j = 0; j < 6; j++) U.push(k.u[i * 2 + j]); continue; }
    go.push([0, 1, 2].map(j => [at(k.p, 3, i + j), at(k.n, 3, i + j), at(k.u, 2, i + j)]));
    while (go.length) { const t = go.pop(), d = [0, 1, 2].map(j => { const a = t[j][0], b = t[(j + 1) % 3][0]; return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; }), m = d.indexOf(Math.max(...d));
      if (d[m] <= lim || P.length > 1.5e6) { for (const v of t) { P.push(...v[0]); N.push(...v[1]); U.push(v[2][0], v[2][1]); } continue; }
      const a = t[m], b = t[(m + 1) % 3], c = t[(m + 2) % 3], h = a.map((v, i) => mid(v, b[i])); go.push([a, h, c], [h, b, c]); } }
  k.p = P; k.n = N; k.u = U; return k;
}
function spread(parts) { // running total of the surface, to scatter points evenly
  const sum = [], at = []; let t = 0; parts.forEach((k, a) => { const p = k.p, one = k.m.transparent ? .35 : 1; for (let i = 0; i < p.length; i += 9) { const x1 = p[i + 3] - p[i], y1 = p[i + 4] - p[i + 1], z1 = p[i + 5] - p[i + 2], x2 = p[i + 6] - p[i], y2 = p[i + 7] - p[i + 1], z2 = p[i + 8] - p[i + 2]; t += Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2) * one; sum.push(t); at.push(a, i / 9); } });
  return () => { const r = Math.random() * t; let lo = 0, hi = sum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; } return [at[lo * 2], at[lo * 2 + 1]]; };
}
function scatter(parts, count) {
  const pick = spread(parts), pos = new Float32Array(count * 3), col = new Float32Array(count * 3), who = new Int32Array(count * 2);
  for (let i = 0; i < count; i++) { const [a, t] = pick(), k = parts[a], s = Math.sqrt(Math.random()), q = Math.random(), w = [1 - s, s * (1 - q), s * q]; let x = 0, y = 0, z = 0, u = 0, v = 0; for (let j = 0; j < 3; j++) { const o = (t * 3 + j) * 3, b = (t * 3 + j) * 2; x += k.p[o] * w[j]; y += k.p[o + 1] * w[j]; z += k.p[o + 2] * w[j]; u += k.u[b] * w[j]; v += k.u[b + 1] * w[j]; }
    pos.set([x, y, z], i * 3); who.set([a, t], i * 2); const m = k.m, d = look(m.map), c = m.color ?? { r: .7, g: .7, b: .7 }, e = m.emissive && m.emissiveIntensity && !m.emissiveMap ? m.emissive : null; const dim = m.map ? 1 : 1 - .55 * (m.metalness ?? 0); let r = c.r * dim, g = c.g * dim, l = c.b * dim;
    if (d) { u = u * m.map.repeat.x + m.map.offset.x; v = v * m.map.repeat.y + m.map.offset.y; u -= Math.floor(u); v -= Math.floor(v); if (m.map.flipY) v = 1 - v; const o = (Math.min(255, v * 256 | 0) * 256 + Math.min(255, u * 256 | 0)) * 4; r *= lin[d[o]]; g *= lin[d[o + 1]]; l *= lin[d[o + 2]]; } if (e) { r += e.r * .8; g += e.g * .8; l += e.b * .8; } col.set([r, g, l], i * 3); }
  return { pos, col, who };
}
const patch = (m, u, mode) => { const key = 'fall-apart-' + mode, was = m.onBeforeCompile, old = m.customProgramCacheKey?.(); return (c => { c.onBeforeCompile = (s, r) => { was?.call(m, s, r); Object.assign(s.uniforms, u); const put = (w, a, b) => { s[w] = s[w].replace(a, b + '\n' + a); };
    put('vertexShader', 'void main() {', `varying vec3 vFrom; varying float vGo; ${LIB} ${mode === 'fall' ? FALL : ''}`); put('fragmentShader', 'void main() {', `varying vec3 vFrom; varying float vGo; ${LIB}`);
    if (mode === 'fall') { put('vertexShader', '#include <defaultnormal_vertex>', '{ mat3 R_; fall(position,aSeed,aRnd,R_); objectNormal = R_*objectNormal; }'); put('vertexShader', '#include <project_vertex>', 'vFrom = position; vGo = start(aSeed,aRnd); { mat3 R_; transformed = fall(position,aSeed,aRnd,R_); }'); put('fragmentShader', '#include <clipping_planes_fragment>', 'if (uT > vGo+.17+.17*fn(vFrom/uHigh*9.)+.02*fn(vFrom/uHigh*70.)) discard;'); }
    else { put('vertexShader', '#include <project_vertex>', 'vFrom = position; vGo = 0.;'); put('fragmentShader', '#include <clipping_planes_fragment>', 'if (uT < .675+.20*order(vFrom)+.09*fn(vFrom/uHigh*26.)) discard;'); } }; c.customProgramCacheKey = () => key + old; return c; })(m.clone()); };

// Every change is dealt anew: how it breaks, the shape of the pieces, the way through the air, the order of building. Nothing comes twice in a row.
export const BREAKS = ['drop', 'burst', 'wind', 'lift', 'hole', 'twist'];
const bags = {}, draw = (name, n) => { const b = bags[name] ??= { left: [], was: -1 }; if (!b.left.length) { b.left = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - .5); if (b.left[0] === b.was) b.left.push(b.left.shift()); } return b.was = b.left.shift(); };
const deal = how => ({ k: BREAKS.includes(how) ? BREAKS.indexOf(how) : draw('how', 6), mid: draw('mid', 6), ord: draw('ord', 6), form: draw('form', 5) });

export function fallApart(from, to, { renderer, time = 3.4, pieces = 0, how, particles = matchMedia('(max-width: 800px)').matches ? 20000 : 60000, way = 1, floor = 0 } = {}) {
  const lot = deal(how), R_ = Math.random; if (!pieces) pieces = Math.round(lot.form === 1 ? 300 : lot.form === 0 ? 70 : 150); const flatten = lot.form === 2 ? [1, 3.5, 1] : lot.form === 3 ? [3, .8, 3] : [1, 1, 1];
  const A = take(from), B = take(to), group = new THREE.Group(), box = new THREE.Box3(), v = new THREE.Vector3(), trash = []; for (const k of [...A, ...B]) for (let i = 0; i < k.p.length; i += 3) box.expandByPoint(v.set(k.p[i], k.p[i + 1], k.p[i + 2]));
  const s = box.getSize(new THREE.Vector3()), u = { uT: { value: 0 }, uFloor: { value: floor }, uHigh: { value: Math.max(.001, s.y) }, uDir: { value: way < 0 ? -1 : 1 }, uHow: { value: new THREE.Vector4(lot.k, lot.mid, lot.ord, 0) }, uRnd: { value: new THREE.Vector4(R_(), R_(), R_(), R_()) }, uTime: { value: 0 }, uPx: { value: 1000 }, uWide: { value: Math.max(s.x, s.z, s.y * .5) * .5 } };
  A.forEach(k => cut(k, Math.max(s.x, s.y, s.z) * .07));
  // seeds: every triangle belongs to the nearest one, and moves with it
  const pick = spread(A), seeds = Array.from({ length: pieces }, () => { const [a, t] = pick(), p = A[a].p, o = t * 9; return [(p[o] + p[o + 3] + p[o + 6]) / 3, (p[o + 1] + p[o + 4] + p[o + 7]) / 3, (p[o + 2] + p[o + 5] + p[o + 8]) / 3, Math.random(), Math.random(), Math.random(), Math.random()]; });
  const near = (x, y, z) => { let b = 1e9, k = 0; for (let i = 0; i < seeds.length; i++) { const q = seeds[i], d = ((q[0] - x) * flatten[0]) ** 2 + ((q[1] - y) * flatten[1]) ** 2 + ((q[2] - z) * flatten[2]) ** 2; if (d < b) { b = d; k = i; } } return k; };
  const mesh = (k, mode) => { const g = new THREE.BufferGeometry(), set = (n, a, i) => g.setAttribute(n, new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), i)); set('position', k.p, 3); set('normal', k.n, 3); set('uv', k.u, 2);
    if (mode === 'fall') { const n = k.p.length / 9, S = new Float32Array(n * 9), W = new Float32Array(n * 12); k.seed = new Int32Array(n); for (let t = 0; t < n; t++) { const o = t * 9, p = k.p, i = k.seed[t] = near((p[o] + p[o + 3] + p[o + 6]) / 3, (p[o + 1] + p[o + 4] + p[o + 7]) / 3, (p[o + 2] + p[o + 5] + p[o + 8]) / 3), q = seeds[i]; for (let j = 0; j < 3; j++) { S.set([q[0], q[1], q[2]], o + j * 3); W.set([q[3], q[4], q[5], q[6]], t * 12 + j * 4); } } set('aSeed', S, 3); set('aRnd', W, 4); }
    const m = patch(k.m, u, mode), o = new THREE.Mesh(g, m); if (mode === 'fall' && !m.transparent) m.side = THREE.DoubleSide; o.frustumCulled = false; if (!m.transparent) { o.castShadow = o.receiveShadow = true; o.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), u, mode); trash.push(o.customDepthMaterial); } trash.push(g, m); group.add(o); };
  A.forEach(k => mesh(k, 'fall')); B.forEach(k => mesh(k, 'build'));
  const a = scatter(A, particles), b = scatter(B, particles), S = new Float32Array(particles * 3), W = new Float32Array(particles * 4), g = new THREE.BufferGeometry(); for (let i = 0; i < particles; i++) { const q = seeds[A[a.who[i * 2]].seed[a.who[i * 2 + 1]]]; S.set([q[0], q[1], q[2]], i * 3); W.set([q[3], q[4], q[5], q[6]], i * 4); }
  for (const [n, d, i] of [['position', a.pos, 3], ['aColA', a.col, 3], ['aTo', b.pos, 3], ['aColB', b.col, 3], ['aSeed', S, 3], ['aRnd', W, 4], ['aR', Float32Array.from({ length: particles * 4 }, Math.random), 4]]) g.setAttribute(n, new THREE.BufferAttribute(d, i));
  const dust = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG })); dust.frustumCulled = false; group.add(dust); trash.push(g, dust.material); const px = new THREE.Vector2();
  dust.onBeforeRender = (r, _, cam) => { r.getDrawingBufferSize(px); u.uPx.value = px.y * cam.projectionMatrix.elements[5] / 2 * (cam.view?.enabled ? 1 : 1); dust.material.uniformsNeedUpdate = true; };
  return { group, how: BREAKS[lot.k], get at() { return u.uT.value; }, set at(t) { u.uT.value = t; }, update(dt) { u.uTime.value += dt; u.uT.value = Math.min(1, u.uT.value + dt / time); return u.uT.value >= 1; }, dispose() { trash.forEach(x => x.dispose()); } };
}
