import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import Tile3D from './Tile3D';

const SAMPLE = [
  { code: 'h1', effect: 'TRAVERTINE', color: 'BEIGE', size: '60X120', finish: 'MT' },
  { code: 'h2', effect: 'STONE', color: 'WHITE', size: '60X120', finish: 'PL' },
  { code: 'h3', effect: 'WOOD', color: 'OAK', size: '20X120', finish: 'MT' },
  { code: 'h4', effect: 'CROSS CUT', color: 'BONE', size: '60X120', finish: 'MT' },
  { code: 'h5', effect: 'CONCRETE', color: 'SAND', size: '60X120', finish: 'MT' },
  { code: 'h6', effect: 'STONE', color: 'GREIGE', size: '60X120', finish: 'MT' },
  { code: 'h7', effect: 'TRAVERTINE', color: 'MIEL', size: '60X120', finish: 'MT' },
  { code: 'h8', effect: 'WOOD', color: 'NOGAL', size: '20X120', finish: 'MT' },
];
const N = 8;
const damp = THREE.MathUtils.damp;

/** One slab on the carousel: flies in from deep space, then orbits, bobs and pops out on hover. */
function Slab({ product, index, ring, onPick }) {
  const g = useRef();
  const [hover, setHover] = useState(false);
  const start = useMemo(() => ({ delay: 0.25 + index * 0.16, spin: (index % 2 ? 1 : -1) * (3 + index) }), [index]);
  const angle = (index / N) * Math.PI * 2;
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const p = Math.min(1, Math.max(0, (t - start.delay) / 1.4)); // entrance progress
    const e = 1 - Math.pow(1 - p, 4);
    const r = ring.radius + (hover ? 0.55 : 0) + Math.sin(t * 0.9 + index) * 0.06;
    const tx = Math.sin(angle) * r, tz = Math.cos(angle) * r;
    const ty = Math.sin(t * 1.3 + index * 1.7) * 0.16 + (index % 2 ? 0.32 : -0.32);
    g.current.position.set(tx * e, ty * e + (1 - e) * (index % 2 ? 6 : -6), tz * e - (1 - e) * 18);
    g.current.rotation.y = angle + (1 - e) * start.spin + Math.sin(t * 0.7 + index) * 0.08;
    g.current.rotation.z = (1 - e) * start.spin * 0.4 + Math.sin(t * 0.5 + index) * 0.05;
    const s = damp(g.current.scale.x, hover ? 1.15 : 1, 6, dt);
    g.current.scale.setScalar(s);
  });
  return (
    <group ref={g} scale={0.001}>
      <Tile3D product={product} scale={1.1} depth={0.04}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = product.slug ? 'pointer' : 'grab'; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
        onClick={(e) => { e.stopPropagation(); if (product.slug) onPick(product.slug); }} />
    </group>
  );
}

function Carousel({ items, rtl }) {
  const ring = useRef();
  const { viewport } = useThree();
  const nav = useNavigate();
  const narrow = viewport.width < 6;
  const cfg = useMemo(() => ({ radius: 2.1 }), []);
  useFrame((state, dt) => {
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    ring.current.rotation.y += dt * (0.18 + scroll * 1.2);
    const { x, y } = state.pointer;
    ring.current.rotation.x = damp(ring.current.rotation.x, 0.18 - y * 0.18 + scroll * 0.4, 3, dt);
    ring.current.rotation.z = damp(ring.current.rotation.z, x * 0.12, 3, dt);
    ring.current.position.y = damp(ring.current.position.y, (narrow ? 1.9 : 0.1) + scroll * 1.5, 3, dt);
  });
  const side = rtl ? -1 : 1;
  return (
    <group position={[narrow ? 0 : 2.6 * side, 0, narrow ? -3 : -1.2]} scale={narrow ? 0.55 : 1}>
      <group ref={ring}>
        {items.map((p, i) => <Slab key={p.code + i} product={p} index={i} ring={cfg} onPick={(slug) => nav(`/products/${slug}`)} />)}
      </group>
    </group>
  );
}

/** Moving light that sweeps across the slabs so the surfaces glint. */
function LightSweep() {
  const l = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.6;
    l.current.position.set(Math.sin(t) * 6, 3 + Math.sin(t * 0.7) * 1.5, Math.cos(t) * 6);
  });
  return <pointLight ref={l} intensity={60} distance={18} color="#ffe6c4" />;
}

export default function Hero3D({ products = [], rtl = false }) {
  const items = SAMPLE.map((s, i) => products[i] || s);
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 0.4, 7.2], fov: 38 }} gl={{ antialias: true }}>
      <color attach="background" args={['#0b0b0c']} />
      <fog attach="fog" args={['#0b0b0c', 8, 18]} />
      <ambientLight intensity={0.3} />
      <spotLight position={[4, 7, 6]} angle={0.45} penumbra={0.9} intensity={160} castShadow />
      <directionalLight position={[-5, 2, 3]} intensity={0.7} color="#ffe9cc" />
      <LightSweep />
      <Suspense fallback={null}>
        <Carousel items={items} rtl={rtl} />
        <Sparkles count={70} scale={[12, 6, 6]} size={2.2} speed={0.35} opacity={0.55} color="#d9bf8f" />
        <ContactShadows position={[0, -2.5, 0]} opacity={0.55} scale={16} blur={2.8} far={5} />
        <Environment resolution={256}>
          <Lightformer intensity={2.2} position={[0, 5, -9]} scale={[10, 10, 1]} />
          <Lightformer intensity={1.4} position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} />
          <Lightformer intensity={1.4} position={[6, -1, 1]} rotation-y={-Math.PI / 2} scale={[20, 2, 1]} />
          <Lightformer intensity={0.8} color="#ffd9a0" position={[0, -4, 4]} scale={[10, 1, 1]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
