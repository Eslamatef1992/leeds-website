import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, Sparkles } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import Tile3D from './Tile3D';
import { parseSize } from '../lib/format';

/* Fallback tiles when the catalogue has fewer featured products. */
const SAMPLE = [
  { code: 'h1', effect: 'TRAVERTINE', color: 'BEIGE', size: '60X120', finish: 'MT' },
  { code: 'h2', effect: 'STONE', color: 'WHITE', size: '60X120', finish: 'PL' },
  { code: 'h3', effect: 'WOOD', color: 'OAK', size: '20X120', finish: 'MT' },
  { code: 'h4', effect: 'CROSS CUT', color: 'BONE', size: '60X120', finish: 'MT' },
  { code: 'h5', effect: 'CONCRETE', color: 'SAND', size: '60X120', finish: 'MT' },
  { code: 'h6', effect: 'STONE', color: 'GREIGE', size: '60X120', finish: 'MT' },
  { code: 'h7', effect: 'TRAVERTINE', color: 'MIEL', size: '60X120', finish: 'MT' },
  { code: 'h8', effect: 'WOOD', color: 'NOGAL', size: '20X120', finish: 'MT' },
  { code: 'h9', effect: 'STONE', color: 'GREY', size: '60X120', finish: 'MT' },
  { code: 'h10', effect: 'CONCRETE', color: 'ANTHRACITE', size: '60X120', finish: 'MT' },
];
const N = 5;            // tiles on stage at once
const LOOP = 14;        // seconds per show
const TILE_H = 1.6;     // every tile is shown at the same height
const FLOOR = -1.0;
const damp = THREE.MathUtils.damp;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOutBack = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/* ---- The show timeline (t = seconds into the loop) ---- */
const onAt = (i) => 0.7 + i * 0.55;
const FLICK = [1, 0, 0, 1, 0, 1, 0.25, 0, 1, 1];
function flicker(x) { if (x < 0) return 0; if (x >= 0.5) return 1; return FLICK[Math.floor((x / 0.5) * FLICK.length)]; }

/** Brightness of tile i's spotlight at time t (0 = off, >1 = flash). */
function lightLevel(i, t) {
  if (t < 8) return flicker(t - onAt(i)) * (t > 4 ? 0.75 : 1);              // flicker on, one by one
  if (t < 9.6) return Math.floor((t - 8) * 9) % N === i ? 1.3 : 0.04;       // chaser
  if (t < 10.3) return 0;                                                  // blackout
  if (t < 13.3) return 1 + 2.2 * Math.exp(-(t - 10.3) * 3.5);              // all on with a flash
  return 1 - clamp01((t - 13.3) / 0.6);                                     // fade out
}

/* Soft volumetric beam: additive cone that fades towards the floor and its edges. */
const beamMaterial = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#ffe2b8') }, uH: { value: 4.6 } },
  vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
    void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position,1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uOpacity; uniform vec3 uColor; uniform float uH; varying float vY; varying vec3 vN; varying vec3 vV;
    void main(){ float along = smoothstep(-uH*0.5, uH*0.5, vY); float edge = pow(abs(dot(vN, vV)), 1.6);
      gl_FragColor = vec4(uColor, uOpacity * along * edge); }`,
});

function ShowTile({ product, index, x, z, rtl, onPick }) {
  const g = useRef(), spot = useRef(), beam = useRef(), target = useMemo(() => new THREE.Object3D(), []);
  const mat = useMemo(beamMaterial, []);
  const [hover, setHover] = useState(false);
  const [a, b] = parseSize(product.size);
  const scale = Math.min(TILE_H / (Math.max(a, b) / 100 || 1.2), 0.8 / (Math.min(a, b) / 100 || 0.6)); // fit 1.6 tall, max 0.8 wide
  const baseY = FLOOR + TILE_H / 2;
  const turn = (rtl ? 1 : -1) * (x * 0.08);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime % LOOP;
    // rise out of the floor just before the light hits, sink back at the end
    const rise = easeOutBack(clamp01((t - (onAt(index) - 0.45)) / 0.7));
    const sink = easeInOut(clamp01((t - 13.4 - index * 0.06) / 0.55));
    const y = FLOOR - TILE_H / 2 - 0.05 + (TILE_H + 0.05) * rise - (TILE_H + 0.1) * sink + TILE_H / 2;
    g.current.position.set(x, y + (hover ? 0.12 : 0) + Math.sin(state.clock.elapsedTime * 1.4 + index) * 0.02 * rise, z);
    // a wave of full turns, then a tilt towards the viewer for the finale
    const flip = easeInOut(clamp01((t - 5.2 - index * 0.16) / 0.9)) * Math.PI * 2;
    const finale = t > 10.3 && t < 13.4 ? 1 : 0;
    g.current.rotation.y = turn + flip + (1 - rise) * 1.2 * (index % 2 ? 1 : -1);
    g.current.rotation.x = damp(g.current.rotation.x, finale * -0.06, 4, dt);
    const s = damp(g.current.scale.x, hover ? 1.08 : 1, 6, dt); g.current.scale.setScalar(s);
    // lights
    const lv = Math.max(lightLevel(index, t), hover ? 1.1 : 0);
    spot.current.intensity = lv * 26;
    mat.uniforms.uOpacity.value = Math.min(lv, 1.6) * 0.22;
    beam.current.visible = lv > 0.01;
  });
  return (
    <group>
      <group ref={g}>
        <Tile3D product={product} scale={scale} depth={0.05}
          onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = product.slug ? 'pointer' : ''; }}
          onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
          onClick={(e) => { e.stopPropagation(); if (product.slug) onPick(product.slug); }} />
      </group>
      <primitive object={target} position={[x, FLOOR + 0.6, z]} />
      <spotLight ref={spot} position={[x, 3.6, z + 1.4]} target={target} angle={0.32} penumbra={0.55} decay={1.6} distance={12} color="#ffe6c2" intensity={0} />
      <mesh ref={beam} position={[x, FLOOR + 2.3, z + 0.35]} rotation={[0.16, 0, 0]} material={mat}>
        <coneGeometry args={[0.95, 4.6, 40, 1, true]} />
      </mesh>
    </group>
  );
}

function Stage({ items, rtl }) {
  const { viewport, camera } = useThree();
  const nav = useNavigate();
  const narrow = viewport.width < 6;
  const [round, setRound] = useState(0);
  const last = useRef(0);
  const root = useRef();
  useFrame((state, dt) => {
    const el = state.clock.elapsedTime, t = el % LOOP;
    const r = Math.floor(el / LOOP);
    if (r !== last.current) { last.current = r; setRound(r); } // next set of tiles each show
    // camera: slow drift, push-in on the finale, a small kick on the flash, pointer parallax
    const push = t > 10.3 && t < 13.4 ? 1 : 0;
    const kick = t > 10.3 && t < 10.6 ? Math.sin((t - 10.3) * 40) * 0.03 : 0;
    const { x, y } = state.pointer;
    camera.position.x = damp(camera.position.x, x * 0.45 + Math.sin(el * 0.2) * 0.25 + kick, 2.5, dt);
    camera.position.y = damp(camera.position.y, 0.35 + y * 0.25, 2.5, dt);
    camera.position.z = damp(camera.position.z, 8 - push * 0.9, 1.8, dt);
    camera.lookAt(0, 0, 0);
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    root.current.position.y = (narrow ? 0.85 : 0) + scroll * 1.2;
  });
  const side = rtl ? -1 : 1;
  const gap = narrow ? 0.9 : 0.95;
  const cx = narrow ? 0 : 2.3 * side;
  return (
    <group ref={root} scale={narrow ? 0.5 : 1}>
      {Array.from({ length: N }, (_, i) => {
        const p = items[(i + round * N) % items.length];
        const off = (i - (N - 1) / 2);
        return <ShowTile key={`${round}-${i}`} product={p} index={i} rtl={rtl}
          x={cx + off * gap * side} z={-Math.abs(off) * 0.28} onPick={(slug) => nav(`/products/${slug}`)} />;
      })}
      <mesh rotation-x={-Math.PI / 2} position={[cx, FLOOR, 0]}>
        <planeGeometry args={[30, 14]} />
        <MeshReflectorMaterial resolution={narrow ? 256 : 512} blur={[300, 80]} mixBlur={1} mixStrength={2.2} mirror={0.6}
          roughness={0.85} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.3} color="#0d0d0e" metalness={0.5} />
      </mesh>
      <Sparkles count={narrow ? 25 : 50} position={[cx, 1, 0]} scale={[5, 4, 3]} size={2} speed={0.25} opacity={0.45} color="#e8cfa0" />
    </group>
  );
}

export default function Hero3D({ products = [], rtl = false }) {
  const items = SAMPLE.map((s, i) => products[i] || s);
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.35, 8], fov: 38 }} gl={{ antialias: true }}>
      <color attach="background" args={['#070708']} />
      <fog attach="fog" args={['#070708', 9, 17]} />
      <ambientLight intensity={0.05} />
      <Suspense fallback={null}>
        <Stage items={items} rtl={rtl} />
        <Environment resolution={128} environmentIntensity={0.35}>
          <Lightformer intensity={1.5} position={[0, 5, -9]} scale={[10, 10, 1]} />
          <Lightformer intensity={1} color="#ffd9a0" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
