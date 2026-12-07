import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { tileCanvas, colorHex } from '../lib/textures';
import { fileUrl } from '../api';
import { parseSize } from '../lib/format';

/** Texture for a product: its uploaded photo if any, otherwise a generated surface. */
export function useTileTexture(p) {
  const generated = useMemo(() => {
    const t = new THREE.CanvasTexture(tileCanvas(p, 1024));
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [p.code, p.effect, p.color, p.size]);
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    if (!p.cover_image) return setPhoto(null);
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    let alive = true;
    loader.load(fileUrl(p.cover_image), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (alive) setPhoto(t); });
    return () => { alive = false; };
  }, [p.cover_image]);
  return photo || generated;
}

export const roughnessFor = (p) => (p.finish === 'PL' ? 0.12 : p.finish === 'LP' ? 0.35 : 0.78);

/** A tile slab with real proportions. `scale` = world units per metre. */
export default function Tile3D({ product, scale = 1.6, depth, children, ...props }) {
  const map = useTileTexture(product);
  const [a, b] = parseSize(product.size);
  const w = (Math.min(a, b) / 100) * scale;
  const h = (Math.max(a, b) / 100) * scale;
  const t = depth || Math.max(0.012, ((Number(product.thickness) || 9) / 1000) * scale * 2.2);
  const edge = useMemo(() => new THREE.Color(colorHex(product.color)).multiplyScalar(0.82), [product.color]);
  const r = roughnessFor(product);
  const glossy = product.finish === 'PL' || product.finish === 'LP';
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={[w, h, t]} />
      <meshStandardMaterial attach="material-0" color={edge} roughness={0.9} />
      <meshStandardMaterial attach="material-1" color={edge} roughness={0.9} />
      <meshStandardMaterial attach="material-2" color={edge} roughness={0.9} />
      <meshStandardMaterial attach="material-3" color={edge} roughness={0.9} />
      <meshPhysicalMaterial attach="material-4" map={map} bumpMap={map} bumpScale={glossy ? 0.2 : 1.2} roughness={r} metalness={0.02}
        clearcoat={glossy ? 1 : 0.15} clearcoatRoughness={glossy ? 0.05 : 0.6} envMapIntensity={glossy ? 1.4 : 0.9} />
      <meshStandardMaterial attach="material-5" color={edge} roughness={0.95} />
      {children}
    </mesh>
  );
}
