// Drop-in 3D model for React 19 / Next.js.
//   npm i three @react-three/fiber @react-three/drei
//   <div style={{ height: '70vh' }}><ModelStage url="/robot.glb" clip="Idle" label="A yellow robot" /></div>
// Next.js: this file is client-only. From a client component, load it with
//   dynamic(() => import('./ModelStage'), { ssr: false })
'use client';
import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, Center, ContactShadows, Environment, Lightformer, OrbitControls, useAnimations, useGLTF } from '@react-three/drei';

function Model({ url, clip, onReady }) {
  const ref = useRef();
  const { scene, animations } = useGLTF(url);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    const action = actions[clip ?? names[0]];
    if (!action || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    action.reset().fadeIn(0.3).play();
    return () => { action.fadeOut(0.3); };
  }, [actions, names, clip]);
  useEffect(() => { onReady(); }, [scene, onReady]);
  return <primitive ref={ref} object={scene} />;
}

class Fallback extends Component { // no WebGL, or the file failed to load
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function ModelStage({ url, clip, label, fallback = <p>The 3D model could not be shown.</p> }) {
  const box = useRef();
  const [visible, setVisible] = useState(false);
  const [readyUrl, setReadyUrl] = useState(null);
  const onReady = useCallback(() => setReadyUrl(url), [url]);
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    ob.observe(box.current);
    return () => ob.disconnect();
  }, []);
  return (
    <div ref={box} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Fallback key={url} fallback={fallback}>
        {/* Plain HTML on top of the canvas. drei's <Html> as a Suspense fallback threw a removeChild error on React 19. */}
        {readyUrl !== url && <p role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0 }}>Loading 3D model</p>}
        <Canvas role="img" aria-label={label} frameloop={visible ? 'always' : 'never'} dpr={[1, 2]} camera={{ position: [1.5, 1, 4], fov: 32 }}
          onCreated={({ gl }) => { gl.domElement.style.touchAction = 'pan-y'; }}>
          <Suspense fallback={null}>
            {/* Lightformers build the studio light in code. Environment presets download an HDR from a third-party CDN. */}
            <Environment resolution={256}>
              <Lightformer intensity={2.5} position={[0, 4, 2]} rotation-x={-Math.PI / 2} scale={[6, 4, 1]} />
              <Lightformer intensity={1.5} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
              <Lightformer intensity={1} position={[4, 1, 2]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} color="#ffe2c0" />
            </Environment>
            <ambientLight intensity={0.4} />
            <directionalLight position={[3, 5, 4]} intensity={1.6} />
            <Bounds fit clip observe margin={1.15}>
              <Center top><Model url={url} clip={clip} onReady={onReady} /></Center>
            </Bounds>
            <ContactShadows opacity={0.35} blur={2.4} scale={12} far={4} />
          </Suspense>
          <OrbitControls makeDefault enablePan={false} enableZoom={false} minPolarAngle={0.6} maxPolarAngle={1.6} />
        </Canvas>
      </Fallback>
    </div>
  );
}
