// The 3D part of playground.html. Loaded only when a model or a material is picked.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { material, studio, xray, explode, clearGlass, MATERIALS } from '../materials.js';
import { fallApart } from '../fall-apart.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHAPES = {
  vase: () => new THREE.LatheGeometry(new THREE.CatmullRomCurve3([[.001, 0], [.2, 0], [.235, .015], [.3, .2], [.33, .42], [.25, .66], [.13, .8], [.12, .88], [.17, .98], [.16, 1], [.11, .9], [.1, .8]].map(([x, y]) => V(x, y, 0))).getPoints(120).map(p => new THREE.Vector2(Math.max(p.x, .0005), p.y)), 128),
  ball: () => new THREE.SphereGeometry(.45, 128, 96).translate(0, .45, 0),
  knot: () => new THREE.TorusKnotGeometry(.3, .105, 320, 48).translate(0, .47, 0),
  block: () => new RoundedBoxGeometry(.72, .72, .72, 8, .05).translate(0, .36, 0),
};

export function make(box, assets, say) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; box.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, .05, 60), light = studio(renderer, scene, 'softbox', { background: false }), holder = new THREE.Group(); scene.add(holder); camera.position.set(-1.1, .8, 2.2);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.ShadowMaterial({ opacity: .32 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // flat things are looked at from higher up, so you see the pizza and not its crust. The camera glides there until someone drags
  const UP = { gamepad: .8, pizza: .74, keyboard: .7, donut: .55, dice: .5, record_player: .58, sushi: .58, skateboard: .5, drone: .55, chess: .52, planet: .5, compass: .5 }; let rise = null; const ball = new THREE.Spherical(), off = new THREE.Vector3();
  const glide = k => { off.copy(camera.position).sub(controls.target); ball.setFromVector3(off); ball.phi += (rise - ball.phi) * k; camera.position.copy(controls.target).add(off.setFromSpherical(ball)); if (Math.abs(rise - ball.phi) < .002) rise = null; };
  const controls = new OrbitControls(camera, renderer.domElement); Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, minPolarAngle: .5, maxPolarAngle: 1.6, autoRotate: !reduced, autoRotateSpeed: 1.2 }); controls.addEventListener('start', () => { controls.autoRotate = false; rise = null; });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map();
  let now = null, ticket = 0, mixer = null, clips = [], ray = null, burst = null, half = .5, wide = .6, words = true, last = performance.now(), pop = 1, fx = null, then = null; // fx: one model falling apart into the next

  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); aim(); };
  const aim = () => {
    const w = box.clientWidth, h = box.clientHeight; camera.aspect = w / h;
    const slim = w / h < 1, side = words && !slim ? .5 : 1, t = Math.tan(camera.fov * Math.PI / 360), d = Math.max(half / t / (words && slim ? .5 : .74), wide / t / camera.aspect / (.84 * side));
    const dir = camera.position.clone().sub(controls.target).normalize(); controls.target.set(0, half * .97, 0); camera.position.copy(controls.target).addScaledVector(dir, d + wide * .6);
    camera.setViewOffset(w, h, words && !slim ? -w * .23 : 0, words && slim ? h * .2 : 0, w, h); camera.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(box);
  const done = () => { if (!fx) return; scene.remove(fx.group); fx.dispose(); fx = null; holder.visible = true; [half, wide] = then.to; aim(); };
  const frame = t => { const dt = Math.min((t - last) / 1000, .05); last = t; if (fx) { if (fx.update(dt)) done(); else { const k = THREE.MathUtils.smoothstep(fx.at, .3, .75); half = then.from[0] + (then.to[0] - then.from[0]) * k; wide = then.from[1] + (then.to[1] - then.from[1]) * k; aim(); } } else mixer?.update(dt); if (rise !== null) glide(.06); controls.update(dt); pop += (1 - pop) * (reduced ? 1 : 1 - Math.exp(-9 * dt)); holder.scale.setScalar(pop); renderer.render(scene, camera); };

  const load = async name => {
    if (cache.has(name)) return cache.get(name); const g = await loader.loadAsync(`${assets}models/library/${name}.glb`), b = new THREE.Box3().setFromObject(g.scene), s = b.getSize(V()), c = b.getCenter(V()), k = 1 / Math.max(s.x, s.y, s.z); let top = b.max.y;
    const mix = new THREE.AnimationMixer(g.scene), q = new THREE.Box3(); for (const clip of g.animations) { const a = mix.clipAction(clip).play(); for (let i = 0; i < 6; i++) { mix.setTime(clip.duration * i / 5.01); g.scene.updateMatrixWorld(true); top = Math.max(top, q.setFromObject(g.scene).max.y); } a.stop(); } // a lid that opens needs more room
    g.half = (top - b.min.y) * k / 2; g.wide = Math.hypot(s.x, s.z) * k / 2; g.scene.scale.setScalar(k); g.scene.position.set(-c.x * k, -b.min.y * k, -c.z * k);
    clearGlass(g.scene);
    g.scene.traverse(o => { if (!o.isMesh) return; const see = o.material.transparent; o.castShadow = o.receiveShadow = !see; if (o.material.map) o.material.map.anisotropy = 8; if (/Flame|Ember|Glow|LED|Lamp|Bulb/.test(o.material.name)) { o.material.toneMapped = false; o.material.emissiveIntensity = 1; o.material.color.multiplyScalar(.15); } });
    const out = { root: g.scene, half: g.half, wide: g.wide, clips: g.animations }; cache.set(name, out); return out;
  };
  const shape = (name, form) => { const g = SHAPES[form](), m = new THREE.Mesh(g, material(name, { repeat: 1 })); m.castShadow = m.receiveShadow = true; if (m.material.side !== undefined && form === 'vase') m.material.side = THREE.DoubleSide; g.computeBoundingBox(); const s = g.boundingBox.getSize(V()), root = new THREE.Group(); root.add(m);
    if (m.material.transmission && form !== 'knot') { const pea = new THREE.Mesh(new THREE.SphereGeometry(.12, 48, 32), new THREE.MeshStandardMaterial({ color: '#ff5a36', roughness: .45 })); pea.position.y = form === 'vase' ? .16 : s.y / 2; root.add(pea); } // glass shows itself only through what stands behind it
    return { root, half: s.y / 2, wide: Math.hypot(s.x, s.z) / 2.4, clips: [] }; };

  return { early: name => load(name).catch(() => {}), 
    pause(p) { renderer.setAnimationLoop(p ? null : frame); last = performance.now(); },
    async show([kind, name], o) {
      const key = kind + name + (kind === 'materials' ? o.shape ?? 'vase' : ''), mine = ++ticket; words = o.words;
      const clear = kind === 'materials' && MATERIALS[name].group === 'Glass'; scene.background = clear ? new THREE.Color(['bottle', 'amber'].includes(name) ? '#efe4d2' : o.paper ?? '#d8d9d5') : null; // tinted glass needs light behind it
      if (light.name !== (o.light ?? 'softbox')) light.set(o.light ?? 'softbox');
      const fresh = key !== now; if (fresh) {
        let g; try { g = kind === 'materials' ? shape(name, o.shape ?? 'vase') : await load(name); } catch (e) { console.error(e); say('This model did not load. Pick it again.'); return; }
        if (mine !== ticket) return; done(); ray?.(); ray = null; burst?.(0); burst = null; const old = holder.children[0]; holder.scale.setScalar(1);
        if (o.way && old && now && !reduced && old !== g.root) { try { const from = [half, wide]; holder.updateMatrixWorld(true); const wait = new THREE.Group(); wait.add(g.root); const next = fallApart(old, g.root, { renderer, way: o.way, how: o.how }); await renderer.compileAsync(next.group, camera, scene); if (mine !== ticket) { next.dispose(); return; } fx = next; then = { from, to: [g.half, g.wide] }; scene.add(fx.group); holder.visible = false; } catch (e) { console.warn('fall apart', e); fx = null; holder.visible = true; } }
        mixer?.stopAllAction(); holder.clear(); holder.add(g.root); now = key; if (!fx) { half = g.half; wide = g.wide; } pop = reduced || fx ? 1 : .86; controls.autoRotate = !reduced; mixer = new THREE.AnimationMixer(g.root);
        clips = g.clips.map((clip, i) => { const a = mixer.clipAction(clip), swing = /open|lift|fold|twist|press|unlock/i.test(clip.name), c = { name: clip.name.replaceAll('_', ' '), on: false, set(on) { c.on = on; a.paused = false; if (swing) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; a.timeScale = on ? 1 : -1; a.play(); } else on ? a.reset().play() : a.stop(); } }; if (!reduced && (i === 0 || !swing)) c.set(true); return c; });
      }
      if (fresh) { rise = Math.acos(kind === 'models' && UP[name] || .31); if (!fx || reduced) glide(1); } size(); if (o.xray && !ray && kind === 'models') ray = xray(holder); else if (!o.xray && ray) { ray(); ray = null; }
      if (kind === 'models' && (o.apart || burst)) { burst ??= explode(holder.children[0]); burst(o.apart ?? 0); }
    },
    buttons: press => clips.map(c => { const b = press(c.name, b => { c.set(!c.on); b.setAttribute('aria-pressed', c.on); }); b.setAttribute('aria-pressed', c.on); return b; }),
  };
}
