// Procedural surface textures for tiles that do not have a photo yet.
// Each texture is generated on a canvas from the tile's effect + colour and cached.
import { parseSize } from './format';

const COLORS = {
  IVORY: '#e8dfcb', MIEL: '#c79f68', BEIGE: '#d4c09f', SAND: '#cbb690', BLUE: '#6f8ba1', BONE: '#e2d9c6',
  WHITE: '#efede8', BLANCO: '#ebe5da', GREIGE: '#b5ada1', CANVAS: '#d0c3ab', LIGHT: '#d6bd96', OAK: '#ae8353',
  TAUPE: '#8d7e6f', MOKA: '#6a4c39', NOGAL: '#5b3e2c', GREY: '#9a9a98', GRAY: '#9a9a98', BLACK: '#2b2b2c',
  ANTHRACITE: '#3d3d3f', CREAM: '#e9e0c9', BROWN: '#6e5038',
};

export const colorHex = (c) => COLORS[String(c || '').toUpperCase()] || '#cfc6b6';

function rng(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const shade = ([r, g, b], k) => `rgb(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0})`;
const shadeA = ([r, g, b], k, a) => `rgba(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0},${a})`;

// Smooth value noise
function makeNoise(rand, cells = 8) {
  const grid = Array.from({ length: (cells + 1) * (cells + 1) }, () => rand());
  const at = (x, y) => grid[(y % (cells + 1)) * (cells + 1) + (x % (cells + 1))];
  const s = (t) => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = u * cells, y = v * cells, xi = Math.floor(x), yi = Math.floor(y), xf = s(x - xi), yf = s(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

function grain(ctx, w, h, rand, amount = 0.06) {
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 255 * amount;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

function clouds(ctx, w, h, rand, base, strength, cells) {
  const noise = makeNoise(rand, cells);
  const noise2 = makeNoise(rand, cells * 3);
  const img = ctx.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = noise(x / w, y / h) * 0.7 + noise2(x / w, y / h) * 0.3;
    const k = 1 + (n - 0.5) * strength;
    const i = (y * w + x) * 4;
    img.data[i] = base[0] * k; img.data[i + 1] = base[1] * k; img.data[i + 2] = base[2] * k; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

const painters = {
  STONE(ctx, w, h, rand, base) {
    clouds(ctx, w, h, rand, base, 0.22, 5);
    for (let i = 0; i < 7; i++) { // soft veins
      ctx.beginPath();
      let x = rand() * w, y = 0;
      ctx.moveTo(x, y);
      while (y < h) { x += (rand() - 0.5) * 60; y += 20 + rand() * 30; ctx.lineTo(x, y); }
      ctx.strokeStyle = shadeA(base, rand() > 0.5 ? 0.78 : 1.12, 0.18 + rand() * 0.2);
      ctx.lineWidth = 0.6 + rand() * 2.2; ctx.stroke();
    }
    for (let i = 0; i < 900; i++) { ctx.fillStyle = shadeA(base, 0.6 + rand() * 0.3, 0.25); ctx.fillRect(rand() * w, rand() * h, 1.4, 1.4); }
    grain(ctx, w, h, rand, 0.05);
  },
  TRAVERTINE(ctx, w, h, rand, base) {
    clouds(ctx, w, h, rand, base, 0.12, 4);
    // vein-cut bands along the length
    let x = 0;
    while (x < w) {
      const bw = 4 + rand() * 26;
      ctx.fillStyle = shadeA(base, 0.82 + rand() * 0.3, 0.35 + rand() * 0.3);
      ctx.beginPath(); ctx.moveTo(x, 0);
      for (let y = 0; y <= h; y += 24) ctx.lineTo(x + Math.sin(y / 90 + x) * 4, y);
      for (let y = h; y >= 0; y -= 24) ctx.lineTo(x + bw + Math.sin(y / 80 + x) * 4, y);
      ctx.fill(); x += bw + rand() * 12;
    }
    for (let i = 0; i < 90; i++) { // pores
      ctx.fillStyle = shadeA(base, 0.7, 0.22 + rand() * 0.2);
      ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, 0.5 + rand() * 1.2, 1.2 + rand() * 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    grain(ctx, w, h, rand, 0.05);
  },
  'CROSS CUT'(ctx, w, h, rand, base) {
    clouds(ctx, w, h, rand, base, 0.32, 6);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = shadeA(base, 0.72, 0.18 + rand() * 0.22);
      const r = 0.6 + rand() * 2.4;
      ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, r, r * (0.6 + rand() * 0.8), rand() * 3, 0, Math.PI * 2); ctx.fill();
    }
    grain(ctx, w, h, rand, 0.06);
  },
  CONCRETE(ctx, w, h, rand, base) {
    clouds(ctx, w, h, rand, base, 0.2, 9);
    for (let i = 0; i < 40; i++) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 40 + rand() * 120);
      g.addColorStop(0, shadeA(base, 0.85 + rand() * 0.25, 0.25)); g.addColorStop(1, shadeA(base, 1, 0));
      ctx.save(); ctx.translate(rand() * w, rand() * h); ctx.fillStyle = g; ctx.fillRect(-160, -160, 320, 320); ctx.restore();
    }
    for (let i = 0; i < 500; i++) { ctx.fillStyle = shadeA(base, 0.55, 0.35); ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 1.5, 1 + rand() * 1.5); }
    grain(ctx, w, h, rand, 0.09);
  },
  WOOD(ctx, w, h, rand, base) {
    ctx.fillStyle = shade(base, 1); ctx.fillRect(0, 0, w, h);
    const noise = makeNoise(rand, 4);
    for (let x = 0; x < w; x += 1.2) { // grain runs along the plank length (vertical)
      const n = noise(x / w, 0.3);
      ctx.strokeStyle = shadeA(base, 0.72 + n * 0.5, 0.18 + rand() * 0.22);
      ctx.lineWidth = 0.6 + rand();
      ctx.beginPath(); ctx.moveTo(x, 0);
      for (let y = 0; y <= h; y += 40) ctx.lineTo(x + Math.sin(y / 160 + n * 6) * (3 + n * 8), y);
      ctx.stroke();
    }
    if (rand() > 0.5) { // occasional small knot
      const kx = rand() * w, ky = rand() * h;
      for (let r = 7; r > 1; r -= 1.5) {
        ctx.strokeStyle = shadeA(base, 0.6, 0.18); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.ellipse(kx, ky, r * 0.5, r * 1.8, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    grain(ctx, w, h, rand, 0.05);
  },
};

const cache = new Map();

/** Returns a canvas painted for this product (portrait orientation, long side vertical). */
export function tileCanvas(p, maxSide = 768) {
  const key = `${p.code}|${p.effect}|${p.color}|${p.size}|${maxSide}`;
  if (cache.has(key)) return cache.get(key);
  const [a, b] = parseSize(p.size);
  const ratio = Math.min(a, b) / Math.max(a, b);
  const h = maxSide, w = Math.max(64, Math.round(maxSide * ratio));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const effect = String(p.effect || '').toUpperCase();
  const painter = painters[effect] || painters.STONE;
  painter(ctx, w, h, rng(key), hexToRgb(colorHex(p.color)));
  cache.set(key, c);
  return c;
}

const urlCache = new Map();
export function tileDataUrl(p, maxSide = 512) {
  const key = `${p.code}|${maxSide}`;
  if (!urlCache.has(key)) urlCache.set(key, tileCanvas(p, maxSide).toDataURL('image/jpeg', 0.82));
  return urlCache.get(key);
}
