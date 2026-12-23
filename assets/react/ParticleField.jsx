// Particle cloud on the surface of any geometry, scattering from the cursor.
//   npm i three @react-three/fiber
//   <Canvas camera={{ position: [0, 0, 5], fov: 40 }}><ParticleField color="#ff8a5c" /></Canvas>
// For scroll morphs between several shapes, port the shader in templates/particle-hero.html.
'use client';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

const vertexShader = /* glsl */`
  attribute float aSeed; uniform float uTime, uPush, uSize; uniform vec3 uPointer; varying float vSeed;
  void main() {
    vec3 p = position; vSeed = aSeed;
    p += .02 * vec3(sin(uTime + p.y*4.), cos(uTime*.8 + p.z*4.), sin(uTime*1.1 + p.x*4.));
    vec3 d = p - uPointer; float f = exp(-dot(d.xy, d.xy) * 5.) * uPush;
    p += normalize(d + 1e-4) * f * (.4 + aSeed);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv; gl_PointSize = max(uSize * (.4 + aSeed) / -mv.z, 1.);
  }`;
const fragmentShader = /* glsl */`
  uniform vec3 uColor; varying float vSeed;
  void main() {
    float a = smoothstep(.5, .1, length(gl_PointCoord - .5)); if (a < .01) discard;
    gl_FragColor = vec4(uColor, a * (.35 + vSeed*.5));
    #include <colorspace_fragment>
  }`;

export default function ParticleField({ geometry, count = 30000, color = '#ff8a5c', size = 16, push = 0.6 }) {
  const mat = useRef(), points = useRef(), moved = useRef(0);
  const dpr = useThree(s => s.viewport.dpr);
  const geo = useMemo(() => {
    const source = geometry ?? new THREE.TorusKnotGeometry(1, 0.32, 200, 32);
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(source)).build(), p = new THREE.Vector3();
    const pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) { sampler.sample(p); p.toArray(pos, i * 3); seed[i] = Math.random(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [geometry, count]);
  useEffect(() => () => geo.dispose(), [geo]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPush: { value: 0 }, uSize: { value: 1 }, uPointer: { value: new THREE.Vector3(99, 99, 0) }, uColor: { value: new THREE.Color() } }), []);
  const reduced = useMemo(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  // Write to uniforms here. React state would re-render the tree 60 times a second.
  useFrame(({ pointer, viewport }, delta) => {
    const u = mat.current.uniforms, dt = Math.min(delta, 0.05), x = pointer.x * viewport.width / 2, y = pointer.y * viewport.height / 2;
    u.uColor.value.set(color); u.uSize.value = size * dpr;
    if (reduced) return;
    u.uTime.value += dt;
    moved.current = Math.min(1, moved.current * Math.exp(-1.1 * dt) + Math.hypot(x - u.uPointer.value.x, y - u.uPointer.value.y) * 2);
    u.uPointer.value.set(x, y, 0);
    u.uPush.value += (moved.current * push - u.uPush.value) * (1 - Math.exp(-5 * dt));
  });
  return (
    <points ref={points} geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} args={[{ uniforms, vertexShader, fragmentShader }]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}
