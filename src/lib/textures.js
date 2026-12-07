// Procedural surface textures for tiles that do not have a photo yet.
// Each texture is generated on a canvas from the tile's effect + colour and cached.
import { parseSize } from './format';
import { CUSTOM_HEX } from './swatches';

const COLORS = {
  IVORY: '#e8dfcb', MIEL: '#c79f68', BEIGE: '#d4c09f', SAND: '#cbb690', BLUE: '#6f8ba1', BONE: '#e2d9c6',
  WHITE: '#efede8', BLANCO: '#ebe5da', GREIGE: '#b5ada1', CANVAS: '#d0c3ab', LIGHT: '#d6bd96', OAK: '#ae8353',
  TAUPE: '#8d7e6f', MOKA: '#6a4c39', NOGAL: '#5b3e2c', GREY: '#9a9a98', GRAY: '#9a9a98', BLACK: '#2b2b2c',
  ANTHRACITE: '#3d3d3f', CREAM: '#e9e0c9', BROWN: '#6e5038',
};

export const colorHex = (c) => CUSTOM_HEX[String(c || '').toUpperCase()] || COLORS[String(c || '').toUpperCase()] || '#cfc6b6';

function rng(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ---- Fast seeded value noise + fBm -------------------------------------------
function noiseFactory(rand) {
  const perm = new Uint8Array(512), val = new Float32Array(256);
  for (let i = 0; i < 256; i++) { perm[i] = i; val[i] = rand(); }
  for (let i = 255; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const n2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const X = xi & 255, Y = yi & 255;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = val[perm[X + perm[Y]]], b = val[perm[X + 1 + perm[Y]]];
    const c = val[perm[X + perm[Y + 1]]], d = val[perm[X + 1 + perm[Y + 1]]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, oct = 5) => {
    let s = 0, amp = 0.5, f = 1, norm = 0;
    for (let i = 0; i < oct; i++) { s += amp * n2(x * f, y * f); norm += amp; amp *= 0.5; f *= 2.03; }
    return s / norm;
  };
  return { n2, fbm };
}

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Paint every pixel: fn(u, v) returns [brightness multiplier, vein/dark amount 0..1, tint shift]. */
function paint(ctx, w, h, base, rand, fn) {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const dark = base.map((c) => c * 0.55);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [k, vein, warm = 0] = fn(x / w, y / h, x, y);
      const i = (y * w + x) * 4;
      const g = (rand() - 0.5) * 6; // fine grain
      d[i] = clamp((base[0] * k + warm * 8) * (1 - vein) + dark[0] * vein + g);
      d[i + 1] = clamp((base[1] * k + warm * 4) * (1 - vein) + dark[1] * vein + g);
      d[i + 2] = clamp((base[2] * k - warm * 2) * (1 - vein) + dark[2] * vein + g);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

const painters = {
  // Marble-like natural stone with soft warped veins
  STONE(ctx, w, h, rand, base) {
    const { n2, fbm } = noiseFactory(rand);
    const ar = h / w, ang = rand() * 3;
    paint(ctx, w, h, base, rand, (u, v) => {
      const y = v * ar;
      const wx = fbm(u * 2.2, y * 2.2), wy = fbm(u * 2.2 + 7, y * 2.2 + 3);
      const t = fbm(u * 3 + wx * 1.8, y * 3 + wy * 1.8);
      const m = Math.abs(Math.sin((u * Math.cos(ang) + y * Math.sin(ang)) * 9 + t * 11));
      const vein = (1 - smooth(0.0, 0.06, m)) * 0.55 + (1 - smooth(0.0, 0.2, m)) * 0.12;
      const cloud = fbm(u * 1.5 + 4, y * 1.5);
      const k = 0.9 + cloud * 0.18 + (n2(u * 220, y * 220) - 0.5) * 0.05;
      return [k, vein * 0.6, cloud - 0.5];
    });
  },
  // Vein-cut travertine: banded layers along the length with elongated pores
  TRAVERTINE(ctx, w, h, rand, base) {
    const { n2, fbm } = noiseFactory(rand);
    const ar = h / w;
    paint(ctx, w, h, base, rand, (u, v) => {
      const y = v * ar;
      const warp = fbm(u * 1.5, y * 0.4) * 0.9;
      const band = fbm(u * 9 + warp * 3, y * 0.35, 4);
      const bandK = 0.82 + band * 0.34;
      const layer = Math.abs(Math.sin((u * 14 + warp * 4) * Math.PI));
      const line = (1 - smooth(0, 0.05, layer)) * 0.35;
      const pore = n2(u * 70 + warp * 10, y * 9);
      const poreV = smooth(0.84, 0.93, pore) * 0.5;
      return [bandK + (n2(u * 300, y * 60) - 0.5) * 0.04, Math.max(line, poreV) * 0.7, band - 0.5];
    });
  },
  // Cross-cut travertine: cloudy, with round open pores
  'CROSS CUT'(ctx, w, h, rand, base) {
    const { n2, fbm } = noiseFactory(rand);
    const ar = h / w;
    paint(ctx, w, h, base, rand, (u, v) => {
      const y = v * ar;
      const wx = fbm(u * 2 + 3, y * 2);
      const c = fbm(u * 3.5 + wx, y * 3.5 + wx, 6);
      const pore = n2(u * 55, y * 55) * 0.7 + n2(u * 120, y * 120) * 0.3;
      const poreV = smooth(0.74, 0.84, pore) * 0.6;
      return [0.78 + c * 0.42, poreV * 0.75, c - 0.5];
    });
  },
  // Smooth concrete with soft trowel clouds and tiny aggregate specks
  CONCRETE(ctx, w, h, rand, base) {
    const { n2, fbm } = noiseFactory(rand);
    const ar = h / w;
    paint(ctx, w, h, base, rand, (u, v) => {
      const y = v * ar;
      const big = fbm(u * 1.4, y * 1.4, 4), mid = fbm(u * 6 + 9, y * 6, 5);
      const speck = n2(u * 400, y * 400);
      const dark = speck > 0.93 ? 0.45 : 0;
      const light = speck < 0.05 ? 0.08 : 0;
      return [0.86 + big * 0.16 + mid * 0.1 + light, dark * 0.6, big - 0.5];
    });
  },
  // Wood plank: growth rings, long fibres and occasional knots
  WOOD(ctx, w, h, rand, base) {
    const { n2, fbm } = noiseFactory(rand);
    const ar = h / w;
    const kx = 0.2 + rand() * 0.6, ky = (0.2 + rand() * 0.6) * ar;
    paint(ctx, w, h, base, rand, (u, v) => {
      const y = v * ar;
      const dx = u - kx, dy = (y - ky) * 0.25;
      const knot = Math.exp(-(dx * dx + dy * dy) * 220) * 0.9;
      const warp = fbm(u * 2, y * 0.25) * 2.4 + knot * 3;
      const ring = Math.sin((u * 18 + warp) * Math.PI * 2);
      const r = 0.5 + 0.5 * ring;
      const fibre = n2(u * 500, y * 6) - 0.5;
      const k = 0.82 + r * 0.22 + fibre * 0.12 + fbm(u * 3, y * 0.6) * 0.1;
      const late = smooth(0.85, 1, r) * 0.25 + knot * 0.4;
      return [k, late, r - 0.5];
    });
  },
};

const cache = new Map();

/** Returns a canvas painted for this product (portrait orientation, long side vertical). */
export function tileCanvas(p, maxSide = 768) {
  const key = `${p.code}|${p.effect}|${p.color}|${colorHex(p.color)}|${p.size}|${maxSide}`;
  if (cache.has(key)) return cache.get(key);
  const [a, b] = parseSize(p.size);
  const ratio = Math.min(a, b) / Math.max(a, b);
  const h = maxSide, w = Math.max(64, Math.round(maxSide * ratio));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const effect = String(p.effect || '').toUpperCase();
  const painter = painters[effect] || painters.STONE;
  painter(ctx, w, h, rng(key), hexToRgb(colorHex(p.color)));
  cache.set(key, c);
  return c;
}

const urlCache = new Map();
export function tileDataUrl(p, maxSide = 512) {
  const key = `${p.code}|${colorHex(p.color)}|${maxSide}`;
  if (!urlCache.has(key)) urlCache.set(key, tileCanvas(p, maxSide).toDataURL('image/jpeg', 0.82));
  return urlCache.get(key);
}
