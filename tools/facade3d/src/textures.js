/* Facade materials. Stone, marble, brick, asphalt and paving are photographs; graffiato render, cladding and
   curtain wall are drawn on a canvas as one 3.6 m × 3 m tile: a colour map and a height map that becomes a normal map. */
import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three';

export const TILE_W = 3.6, TILE_H = 3;
const PX = 1024;

const rng = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const shade = (h, f, a = 1) => {
  const c = hex(h).map((v) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)))));
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
};
const grey = (v, a = 1) => `rgba(${v},${v},${v},${a})`;

function canvas(size = PX) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

/* Both layers share one coordinate system in metres. */
function layers() {
  const col = canvas(), hgt = canvas();
  const c = col.getContext('2d'), h = hgt.getContext('2d', { willReadFrequently: true });
  [c, h].forEach((x) => x.setTransform(PX / TILE_W, 0, 0, PX / TILE_H, 0, 0));
  return { col, hgt, c, h };
}

/* Draws fn at the wrapped positions too, so that the tile repeats without a seam. */
function wrap(ctx, x, y, r, fn) {
  for (const dx of [-TILE_W, 0, TILE_W]) for (const dy of [-TILE_H, 0, TILE_H]) {
    const px = x + dx, py = y + dy;
    if (px + r < 0 || px - r > TILE_W || py + r < 0 || py - r > TILE_H) continue;
    fn(ctx, px, py);
  }
}

function speckle(ctx, rand, n, rMin, rMax, colour) {
  for (let i = 0; i < n; i++) {
    const r = rMin + rand() * (rMax - rMin), x = rand() * TILE_W, y = rand() * TILE_H;
    ctx.fillStyle = colour(rand);
    wrap(ctx, x, y, r, (g, px, py) => { g.beginPath(); g.ellipse(px, py, r, r * (0.6 + rand() * 0.4), rand() * 3, 0, 7); g.fill(); });
  }
}

function block(ctx, x, y, w, h, gap, fill) {
  for (const dx of [0, -TILE_W]) {
    ctx.fillStyle = fill;
    ctx.fillRect(x + dx + gap / 2, y + gap / 2, w - gap, h - gap);
  }
}

function normalMap(hgt, strength) {
  const n = PX, src = hgt.getContext('2d').getImageData(0, 0, n, n).data;
  const out = canvas(), ctx = out.getContext('2d'), img = ctx.createImageData(n, n), d = img.data;
  const at = (x, y) => src[(((y + n) % n) * n + ((x + n) % n)) * 4];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const nx = (at(x - 1, y) - at(x + 1, y)) / 255 * strength;
    const ny = (at(x, y + 1) - at(x, y - 1)) / 255 * strength;
    const l = 1 / Math.sqrt(nx * nx + ny * ny + 1), i = (y * n + x) * 4;
    d[i] = (nx * l * 0.5 + 0.5) * 255;
    d[i + 1] = (ny * l * 0.5 + 0.5) * 255;
    d[i + 2] = (l * 0.5 + 0.5) * 255;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

const PAINT = {
  /* rough render scratched with short, mostly vertical grooves */
  graffiti(l, base, rand) {
    l.c.fillStyle = base; l.c.fillRect(0, 0, TILE_W, TILE_H);
    l.h.fillStyle = grey(150); l.h.fillRect(0, 0, TILE_W, TILE_H);
    speckle(l.c, rand, 9000, 0.008, 0.024, (r) => shade(base, r() > 0.5 ? 0.22 : -0.2, 0.4));
    speckle(l.h, rand, 9000, 0.008, 0.024, (r) => grey(r() > 0.5 ? 215 : 95, 0.5));
    for (let i = 0; i < 2600; i++) {
      const x = rand() * TILE_W, y = rand() * TILE_H, len = 0.06 + rand() * 0.2, lean = (rand() - 0.5) * 0.05, w = 0.008 + rand() * 0.012;
      [[l.c, shade(base, -0.42, 0.55)], [l.h, grey(20, 0.85)]].forEach(([g, s]) => {
        g.strokeStyle = s; g.lineWidth = w; g.lineCap = 'round';
        wrap(g, x, y, len, (q, px, py) => { q.beginPath(); q.moveTo(px, py); q.lineTo(px + lean, py + len); q.stroke(); });
      });
    }
  },
  /* composite aluminium cassettes, 180 × 100 cm, with open dark joints */
  cladding(l, base, rand) {
    l.c.fillStyle = '#15171A'; l.c.fillRect(0, 0, TILE_W, TILE_H);
    l.h.fillStyle = grey(0); l.h.fillRect(0, 0, TILE_W, TILE_H);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
      block(l.c, k * 1.8, r, 1.8, 1, 0.024, shade(base, rand() * 0.07 - 0.035));
      block(l.h, k * 1.8, r, 1.8, 1, 0.024, grey(150));
      block(l.h, k * 1.8, r, 1.8, 1, 0.04, grey(200));
    }
  },
  /* curtain wall: 1.2 m bays, a tall vision pane and a darker spandrel on each floor */
  glass(l, base) {
    l.c.fillStyle = '#23272C'; l.c.fillRect(0, 0, TILE_W, TILE_H);
    l.h.fillStyle = grey(230); l.h.fillRect(0, 0, TILE_W, TILE_H);
    for (let k = 0; k < 3; k++) {
      const x = k * 1.2;
      [[0, 2.15, 0], [2.15, 0.85, -0.35]].forEach(([y, h, f]) => {
        block(l.c, x, y, 1.2, h, 0.06, shade(base, f));
        block(l.h, x, y, 1.2, h, 0.06, grey(120));
      });
    }
  },
};

const STRENGTH = { graffiti: 2.2, cladding: 1.6, glass: 1.2 };
const cache = new Map();

function draw(kind, base) {
  const l = layers();
  PAINT[kind](l, base, rng(kind.length * 977 + 11));
  return l;
}

const setUp = (t, space, w, h, anisotropy) => {
  t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = space; t.anisotropy = anisotropy;
  t.repeat.set(1 / w, 1 / h);
  return t;
};

/* materials that are drawn here */
export function drawn(kind, base, anisotropy) {
  const key = kind + base;
  if (!cache.has(key)) {
    const l = draw(kind, base);
    cache.set(key, {
      map: setUp(new CanvasTexture(l.col), SRGBColorSpace, TILE_W, TILE_H, anisotropy),
      normalMap: setUp(new CanvasTexture(normalMap(l.hgt, STRENGTH[kind])), NoColorSpace, TILE_W, TILE_H, anisotropy),
    });
  }
  return cache.get(key);
}

/* Photographed materials (Poly Haven, CC0) in assets/facade3d. w × h = the size of the picture in metres. */
const BASE = new URL('facade3d/', import.meta.url).href, VER = '?v=20261223a';
export const file = (name) => BASE + name + VER;
const loader = new TextureLoader();
export function photo(name, w, h, anisotropy, colour = true) {
  const key = 'file:' + name;
  if (!cache.has(key)) cache.set(key, loader.loadAsync(file(name + '.webp')).then((t) => setUp(t, colour ? SRGBColorSpace : NoColorSpace, w, h, anisotropy)));
  return cache.get(key);
}

/* A small picture of the material for the buttons. */
export function thumbnail(kind, base) {
  if (kind === 'hashemi' || kind === 'stone' || kind === 'marble') return file(kind + '_t.webp');
  const out = canvas(96), g = out.getContext('2d');
  if (PAINT[kind]) g.drawImage(draw(kind, base).col, 0, 0, PX / 2, PX / 2, 0, 0, 96, 96);
  else { g.fillStyle = base; g.fillRect(0, 0, 96, 96); }
  return out.toDataURL('image/jpeg', 0.8);
}
