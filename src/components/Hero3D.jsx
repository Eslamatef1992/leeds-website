import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import Tile3D from './Tile3D';

const SAMPLE = [
  { code: 'h1', effect: 'TRAVERTINE', color: 'BEIGE', size: '120X280', finish: 'MT' },
  { code: 'h2', effect: 'STONE', color: 'GREIGE', size: '60X120', finish: 'MT' },
  { code: 'h3', effect: 'WOOD', color: 'OAK', size: '20X120', finish: 'MT' },
  { code: 'h4', effect: 'CROSS CUT', color: 'BONE', size: '120X120', finish: 'MT' },
  { code: 'h5', effect: 'CONCRETE', color: 'SAND', size: '60X120', finish: 'MT' },
];

// Composition sits on the right so the headline on the left stays readable
const LAYOUT = [
  { pos: [1.7, 0.2, -0.6], rot: [0.06, -0.45, 0.03], speed: 1.2 },
  { pos: [0.2, 0.9, -2.2], rot: [0.12, 0.45, -0.06], speed: 1.6 },
  { pos: [3.2, -0.5, 0.2], rot: [-0.05, -0.7, 0.12], speed: 1.4 },
  { pos: [1.1, -1.0, 0.6], rot: [-1.0, 0.2, 0.35], speed: 1.8 },
  { pos: [3.0, 1.45, -1.6], rot: [0.4, -0.3, -0.2], speed: 1.3 },
];

function Rig({ children }) {
  const g = useRef();
  useFrame((state, dt) => {
    const { x, y } = state.pointer;
    g.current.rotation.y += (x * 0.35 - g.current.rotation.y) * Math.min(1, dt * 2);
    g.current.rotation.x += (-y * 0.18 - g.current.rotation.x) * Math.min(1, dt * 2);
  });
  return <group ref={g}>{children}</group>;
}

function Composition({ items, rtl }) {
  const m = rtl ? -1 : 1; // mirror the layout when the headline sits on the right
  const { viewport } = useThree();
  // On narrow screens centre the slabs behind the copy, shrunk
  const narrow = viewport.width < 5;
  return (
    <group position={[narrow ? -1.2 * m : 0, narrow ? 1.1 : 0, 0]} scale={narrow ? 0.65 : 1}>
      {items.map((p, i) => (
        <Float key={p.code} speed={LAYOUT[i].speed} rotationIntensity={0.35} floatIntensity={0.7}>
          <Tile3D product={p} scale={0.75} position={[LAYOUT[i].pos[0] * m, LAYOUT[i].pos[1], LAYOUT[i].pos[2]]} rotation={[LAYOUT[i].rot[0], LAYOUT[i].rot[1] * m, LAYOUT[i].rot[2] * m]} />
        </Float>
      ))}
    </group>
  );
}

export default function Hero3D({ products = [], rtl = false }) {
  const items = SAMPLE.map((s, i) => products[i] || s);
  return (
    <Canvas shadows dpr={[1, 1.8]} camera={{ position: [0, 0, 6.2], fov: 38 }} gl={{ antialias: true }}>
      <color attach="background" args={['#e9e2d6']} />
      <fog attach="fog" args={['#e9e2d6', 9, 16]} />
      <ambientLight intensity={0.35} />
      <spotLight position={[4, 6, 6]} angle={0.4} penumbra={0.8} intensity={140} castShadow />
      <directionalLight position={[-5, 2, 3]} intensity={0.8} color="#ffe9cc" />
      <Suspense fallback={null}>
        <Rig>
          <Composition items={items} rtl={rtl} />
        </Rig>
        <ContactShadows position={[0, -2.4, 0]} opacity={0.35} scale={14} blur={2.6} far={4} />
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 5, -9]} scale={[10, 10, 1]} />
          <Lightformer intensity={1.2} position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} />
          <Lightformer intensity={1.2} position={[6, -1, 1]} rotation-y={-Math.PI / 2} scale={[20, 2, 1]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
