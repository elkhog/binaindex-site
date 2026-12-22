/* Procedural facade materials. Every texture is one 3.6 m × 3 m tile (one floor high), drawn on a canvas:
   a colour map and a height map, and the height map is turned into a normal map. No image files are needed. */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace } from 'three';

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

/* Running-bond blocks. Calls draw(x, y, w, h) for each block, wrapped over the side edges. */
function bond(bw, bh, draw) {
  const rows = Math.round(TILE_H / bh), cols = Math.round(TILE_W / bw);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const x = k * bw + (r % 2 ? bw / 2 : 0);
    draw(x, r * bh, bw, bh, r, k);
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
  paint(l, base, rand) {
    l.c.fillStyle = base; l.c.fillRect(0, 0, TILE_W, TILE_H);
    speckle(l.c, rand, 500, 0.05, 0.25, (r) => shade(base, r() > 0.5 ? 0.12 : -0.05, 0.05));
    l.h.fillStyle = grey(128); l.h.fillRect(0, 0, TILE_W, TILE_H);
    speckle(l.h, rand, 5000, 0.006, 0.016, (r) => grey(r() > 0.5 ? 150 : 106, 0.35));
  },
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
  /* sawn limestone, 60 × 30 cm courses, with fine bedding lines and fossils */
  hashemi(l, base, rand) {
    l.c.fillStyle = shade(base, -0.38); l.c.fillRect(0, 0, TILE_W, TILE_H);
    l.h.fillStyle = grey(30); l.h.fillRect(0, 0, TILE_W, TILE_H);
    bond(0.6, 0.3, (x, y, w, h) => {
      block(l.c, x, y, w, h, 0.014, shade(base, rand() * 0.24 - 0.12));
      block(l.h, x, y, w, h, 0.03, grey(150 + rand() * 40));
      block(l.h, x, y, w, h, 0.05, grey(190 + rand() * 30));
    });
    for (let i = 0; i < 420; i++) {
      const x = rand() * TILE_W, y = rand() * TILE_H, len = 0.1 + rand() * 0.4;
      l.c.strokeStyle = shade(base, rand() > 0.4 ? -0.3 : 0.4, 0.22); l.c.lineWidth = 0.004 + rand() * 0.012;
      wrap(l.c, x, y, len, (g, px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + len, py + 0.01); g.stroke(); });
    }
    speckle(l.c, rand, 1800, 0.004, 0.012, (r) => shade(base, r() > 0.6 ? 0.4 : -0.35, 0.4));
    speckle(l.h, rand, 2500, 0.004, 0.014, () => grey(110, 0.35));
  },
  /* split-face stone: courses of different heights and stones of different lengths */
  stone(l, base, rand) {
    l.c.fillStyle = shade(base, -0.62); l.c.fillRect(0, 0, TILE_W, TILE_H);
    l.h.fillStyle = grey(0); l.h.fillRect(0, 0, TILE_W, TILE_H);
    const tints = [base, shade(base, 0.22), shade(base, -0.18), '#A98B66', '#9C9385', '#C7A983'];
    for (const row of [0.2, 0.3, 0.15, 0.35, 0.25, 0.25, 0.2, 0.3, 0.15, 0.35, 0.25, 0.25].reduce((a, h) => [...a, [a.length ? a[a.length - 1][0] + a[a.length - 1][1] : 0, h]], [])) {
      const [y, h] = row;
      let x = 0;
      const shift = rand() * 0.5;
      while (x < TILE_W - 1e-6) {
        let w = 0.25 + rand() * 0.55;
        if (TILE_W - x - w < 0.25) w = TILE_W - x;
        const fill = tints[Math.floor(rand() * tints.length)], top = 120 + rand() * 100, r = 0.03;
        for (const dx of [shift, shift - TILE_W]) {
          l.c.fillStyle = fill; l.c.beginPath(); l.c.roundRect(x + dx + 0.01, y + 0.01, w - 0.02, h - 0.02, r); l.c.fill();
          for (let k = 0; k < 4; k++) {
            l.h.fillStyle = grey(top * (0.55 + k * 0.15)); l.h.beginPath();
            const e = 0.01 + k * 0.012; l.h.roundRect(x + dx + e, y + e, w - 2 * e, h - 2 * e, r); l.h.fill();
          }
        }
        x += w;
      }
    }
    speckle(l.c, rand, 5000, 0.01, 0.05, (r) => shade(base, r() > 0.5 ? 0.35 : -0.5, 0.12));
    speckle(l.h, rand, 4500, 0.012, 0.055, (r) => grey(r() > 0.5 ? 245 : 60, 0.16));
  },
  /* polished slabs, 120 × 60 cm, with veins that stop at the joints */
  marble(l, base, rand) {
    const dark = hex(base).reduce((a, b) => a + b) < 330;
    l.c.fillStyle = shade(base, dark ? 0.25 : -0.55); l.c.fillRect(0, 0, TILE_W, TILE_H);
    l.h.fillStyle = grey(70); l.h.fillRect(0, 0, TILE_W, TILE_H);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) {
      const x = k * 1.2, y = r * 0.6, g = l.c;
      block(l.c, x, y, 1.2, 0.6, 0.016, shade(base, rand() * 0.16 - 0.1));
      block(l.h, x, y, 1.2, 0.6, 0.018, grey(200));
      g.save(); g.beginPath(); g.rect(x + 0.006, y + 0.006, 1.188, 0.588); g.clip();
      for (let i = 0; i < 26; i++) {
        g.fillStyle = shade(base, rand() > 0.5 ? 0.25 : -0.2, 0.1);
        g.beginPath(); g.ellipse(x + rand() * 1.2, y + rand() * 0.6, 0.1 + rand() * 0.25, 0.04 + rand() * 0.1, rand() * 3, 0, 7); g.fill();
      }
      for (let i = 0; i < 9; i++) {
        let px = x - 0.1 + rand() * 1.2, py = y - 0.05;
        g.strokeStyle = shade(base, dark ? 0.6 : -0.55, (0.25 + rand() * 0.5) * (dark ? 0.3 : 1)); g.lineWidth = 0.004 + rand() * rand() * 0.035;
        g.beginPath(); g.moveTo(px, py);
        const lean = rand() * 0.16;
        for (let s = 0; s < 9; s++) { px += lean + (rand() - 0.5) * 0.12; py += 0.08; g.lineTo(px, py); }
        g.stroke();
      }
      g.restore();
    }
    speckle(l.c, rand, 5000, 0.002, 0.007, (r) => shade(base, r() > 0.5 ? 0.5 : -0.5, 0.35));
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
  /* red clay brick, the state before finishing */
  brick(l, base, rand) {
    l.c.fillStyle = '#A79C8E'; l.c.fillRect(0, 0, TILE_W, TILE_H);
    l.h.fillStyle = grey(40); l.h.fillRect(0, 0, TILE_W, TILE_H);
    bond(0.24, 0.1, (x, y, w, h) => {
      block(l.c, x, y, w, h, 0.018, shade(base, rand() * 0.3 - 0.2));
      block(l.h, x, y, w, h, 0.02, grey(150 + rand() * 70));
    });
    speckle(l.c, rand, 3000, 0.01, 0.04, (r) => shade(base, r() > 0.5 ? 0.3 : -0.4, 0.14));
  },
};

const STRENGTH = { paint: 0.35, graffiti: 2.2, hashemi: 1.5, stone: 3.2, marble: 0.8, cladding: 1.6, glass: 1.2, brick: 1.8 };
const cache = new Map();

function draw(kind, base) {
  const l = layers();
  PAINT[kind](l, base, rng(kind.length * 977 + 11));
  return l;
}

export function material(kind, base, anisotropy = 4) {
  const key = kind + base;
  if (!cache.has(key)) {
    const l = draw(kind, base);
    const tex = (c, space) => {
      const t = new CanvasTexture(c);
      t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = space; t.anisotropy = anisotropy;
      t.repeat.set(1 / TILE_W, 1 / TILE_H);
      return t;
    };
    cache.set(key, { map: tex(l.col, SRGBColorSpace), normalMap: tex(normalMap(l.hgt, STRENGTH[kind]), NoColorSpace) });
  }
  return cache.get(key);
}

/* A small picture of the material for the buttons: a 1.8 m × 1.5 m piece of the tile. */
export function thumbnail(kind, base) {
  const l = draw(kind, base), out = canvas(96);
  out.getContext('2d').drawImage(l.col, 0, 0, PX / 2, PX / 2, 0, 0, 96, 96);
  return out.toDataURL('image/jpeg', 0.8);
}
