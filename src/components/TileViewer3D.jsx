import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import Tile3D, { useTileTexture, roughnessFor } from './Tile3D';
import { parseSize } from '../lib/format';

/** A floor laid with this tile, with grout joints, in a simple room corner. */
function Floor({ product }) {
  const map = useTileTexture(product);
  const [a, b] = parseSize(product.size);
  const w = Math.min(a, b) / 100, h = Math.max(a, b) / 100;
  const area = 4.2; // metres square of floor
  const tiles = useMemo(() => {
    const out = [];
    const cols = Math.ceil(area / w), rows = Math.ceil(area / h);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const stagger = product.effect === 'WOOD' ? ((i * 0.37) % 1) * h : 0;
      out.push([i * w - area / 2 + w / 2, ((j * h + stagger) % (rows * h)) - area / 2 + h / 2, (i * 7 + j * 3) % 4]);
    }
    return out;
  }, [w, h, product.effect]);
  const mats = useMemo(() => [0, 1, 2, 3].map((r) => {
    const t = map.clone(); t.needsUpdate = true;
    if (product.effect !== 'WOOD') { t.center.set(0.5, 0.5); t.rotation = r % 2 ? Math.PI : 0; }
    return new THREE.MeshStandardMaterial({ map: t, roughness: roughnessFor(product), metalness: 0.02 });
  }), [map, product]);
  const gap = 0.004;
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]}>
      <mesh position={[0, 0, -0.006]} receiveShadow>
        <planeGeometry args={[area + 0.4, area + 0.4]} />
        <meshStandardMaterial color="#8a857c" roughness={1} />
      </mesh>
      {tiles.map(([x, y, m], k) => (
        <mesh key={k} position={[x, y, 0]} material={mats[m]} receiveShadow>
          <planeGeometry args={[w - gap, h - gap]} />
        </mesh>
      ))}
      <mesh position={[0, area / 2 + 0.2, 1.3]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[area + 0.4, 2.6]} />
        <meshStandardMaterial color="#e9e5de" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.25, -0.2, 0.25]} castShadow>
        <boxGeometry args={[0.9, 0.5, 0.5]} />
        <meshStandardMaterial color="#2a2928" roughness={0.6} />
      </mesh>
    </group>
  );
}

export default function TileViewer3D({ product, mode = 'slab' }) {
  const slab = mode === 'slab';
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: slab ? [0, 0, 4.4] : [2.6, 2.1, 3.4], fov: 40 }}>
      <color attach="background" args={['#efece6']} />
      <ambientLight intensity={0.5} />
      <spotLight position={[3, 5, 4]} angle={0.45} penumbra={0.8} intensity={90} castShadow shadow-mapSize={[2048, 2048]} />
      <directionalLight position={[-3, 2, 2]} intensity={0.6} color="#fff3e0" />
      <Suspense fallback={null}>
        {slab ? (
          <>
            <Tile3D product={product} scale={2.5 / (Math.max(...parseSize(product.size)) / 100)} depth={0.045} rotation={[0, -0.4, 0]} />
            <ContactShadows position={[0, -1.6, 0]} opacity={0.35} scale={8} blur={2.4} far={3} />
          </>
        ) : (
          <Floor product={product} />
        )}
        <Environment resolution={256}>
          <Lightformer intensity={2.2} position={[0, 4, 3]} scale={[8, 4, 1]} />
          <Lightformer intensity={1} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        </Environment>
      </Suspense>
      <OrbitControls enablePan={false} minDistance={1.6} maxDistance={7} maxPolarAngle={slab ? Math.PI : Math.PI / 2.1}
        autoRotate={slab} autoRotateSpeed={0.8} makeDefault />
    </Canvas>
  );
}
