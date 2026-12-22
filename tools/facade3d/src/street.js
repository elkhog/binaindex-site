/* Everything around the building: street, pavements, neighbours, trees and parked cars.
   The number of finished facades decides what is there: blind sides have neighbours, open sides have a side street. */
import { Box3, BufferGeometry, BufferAttribute, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Vector3 } from 'three';
import { Boxes, FLOOR } from './building.js';
import { file } from './textures.js';

const rand = (a, b, c = 1) => { const s = Math.sin(a * 91.7 + b * 263.1 + c * 47.3) * 43758.5453; return s - Math.floor(s); };
const lin = (h, k = 1) => { const c = new Color(h); return [c.r * k, c.g * k, c.b * k]; };
const WALLS = ['#CDBB9C', '#D8CCB6', '#BBA88C', '#C9B49A', '#ACA08E', '#D6C7A8', '#C2A88C', '#B7AFA2'].map((h) => lin(h, 0.8)); /* a little darker than the finished building, which should stand out */
const TRIM = [lin('#E4DDCF'), lin('#8C8375'), lin('#55504A')];
const PAVE = 3, ROAD = 8, SIDE = 2.5, SIDEROAD = 6.5, FAR = 95;

/* reads a model written by the asset script: counts, bounds, then positions, uv, indices and normals */
export async function model(name) {
  const res = await fetch(file(name + '.bin'));
  if (!res.ok) throw new Error(name);
  const buf = await res.arrayBuffer(), [c, n] = new Uint32Array(buf, 0, 2), b = new Float32Array(buf, 8, 6);
  let at = 32;
  const q = new Uint16Array(buf, at, c * 3); at += c * 6;
  const uv = new Uint16Array(buf, at, c * 2); at += c * 4;
  const index = new Uint16Array(buf, at, n); at += n * 2;
  const pos = new Float32Array(c * 3);
  for (let i = 0; i < c * 3; i++) pos[i] = b[i % 3] + (q[i] / 65535) * b[3 + (i % 3)];
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2, true));
  g.setAttribute('normal', new BufferAttribute(new Int8Array(buf, at, c * 3), 3, true));
  g.setIndex(new BufferAttribute(index, 1));
  return g;
}

export const streetMaterials = (t) => {
  const std = (o) => new MeshStandardMaterial({ roughness: 0.92, envMapIntensity: 0.2, ...o });
  return {
    wall: std({ vertexColors: true, normalMap: t.stucco }), brickwall: std({ map: t.brick, normalMap: t.brickN, vertexColors: true }), trim: std({ vertexColors: true }),
    asphalt: std({ map: t.asphalt, normalMap: t.asphaltN, color: '#8d8f92' }), paving: std({ map: t.paving, normalMap: t.pavingN, color: new Color(1.55, 1.95, 2.6) }),
    car: std({ map: t.car, color: new Color(2.4, 2.4, 2.5) }), car2: std({ map: t.car, color: new Color(3.6, 3.1, 2.5) }),
    lampPost: std({ color: '#2B2E31', roughness: 0.5, metalness: 0.5 }), lampHead: std({ color: '#F2EBDD', emissive: '#000' }),
    tree: [t.treeA, t.treeB].map((map) => new MeshBasicMaterial({ map, alphaTest: 0.5, side: 2 })),
  };
};

class Block { /* one group of neighbours that is hidden together when the camera goes behind it */
  constructor() { this.wall = new Boxes(); this.brick = new Boxes(); this.trim = new Boxes(); this.pane = new Boxes(true); this.box = new Box3(); }
  building(x0, x1, z0, z1, floors, seed, open) {
    const h = floors * FLOOR + 0.8, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const bare = rand(seed, 3) > 0.86, paint = WALLS[Math.floor(rand(seed, 1) * WALLS.length)], trim = TRIM[Math.floor(rand(seed, 2) * 3)];
    this.box.union(new Box3(new Vector3(x0, 0, z0), new Vector3(x1, h, z1)));
    /* blind walls are bare brick between concrete slabs, as usual */
    this.brick.add(cx, h / 2, cz, w, h, d, [0.95, 0.95, 0.95]);
    for (let f = 1; f <= floors; f++) this.trim.add(cx, f * FLOOR - 0.18, cz, w + 0.02, 0.34, d + 0.02, [0.3, 0.29, 0.27]);
    this.trim.add(cx + (rand(seed, 8) - 0.5) * w * 0.4, h + 1, cz - d * 0.15, 3, 2.4, 3, [0.42, 0.38, 0.32]);
    this.trim.add(cx, h + 0.02, cz, w - 0.1, 0.06, d - 0.1, [0.36, 0.33, 0.28]);
    for (const side of open) {
      const run = side === 'front' || side === 'back' ? w : d;
      const put = (b, a, y, out, bw, bh, bd, col) => {
        if (side === 'front') b.add(x0 + a, y, z1 + out, bw, bh, bd, col);
        else if (side === 'back') b.add(x1 - a, y, z0 - out, bw, bh, bd, col);
        else if (side === 'right') b.add(x1 + out, y, z1 - a, bd, bh, bw, col);
        else b.add(x0 - out, y, z0 + a, bd, bh, bw, col);
      };
      put(bare ? this.brick : this.wall, run / 2, h / 2, 0.03, run, h, 0.08, bare ? [1, 1, 1] : paint);
      const bays = Math.max(1, Math.round(run / 3.1)), bw = run / bays, balcony = Math.floor(rand(seed, 6) * bays), ww = 1 + rand(seed, 4) * 0.6;
      for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
        const a = (b + 0.5) * bw, y = f * FLOOR, r = rand(f + seed, b, 7);
        if (f === 0 && b === 0) { put(this.trim, a, 1.35, 0.1, 2.4, 2.7, 0.06, [0.09, 0.1, 0.11]); continue; }
        const bal = f > 0 && (b === balcony || b === balcony + 2), wh = bal ? 2.2 : 1.35, wy = y + (bal ? 1.15 : 1.65);
        put(this.trim, a, wy, 0.09, ww + 0.2, wh + 0.2, 0.05, trim);
        if (r > 0.8 && !bal) put(this.trim, a, wy, 0.12, ww, wh, 0.05, [0.2, 0.17, 0.13]); /* closed shutters */
        else put(this.pane, a, wy, 0.115, ww, wh, 0.03, [rand(b, f, seed) > 0.5 ? 0.35 + r * 0.6 : 0, r, ww]);
        if (bal) {
          put(this.trim, a, y - 0.05, 0.65, bw * 0.92, 0.16, 1.2, [0.5, 0.47, 0.42]);
          put(bare ? this.brick : this.wall, a, y + 0.45, 1.2, bw * 0.92, 0.9, 0.1, bare ? [1, 1, 1] : paint.map((v) => v * 0.9));
          put(this.trim, a, y + 0.93, 1.2, bw * 0.95, 0.07, 0.16, trim);
        } else if (r < 0.22 && f > 0) put(this.trim, a + ww / 2 + 0.55, y + 1.1, 0.32, 0.8, 0.58, 0.32, [0.55, 0.54, 0.5]);
      }
    }
  }
  /* buildings side by side from x = from towards dir, up to FAR */
  row(from, dir, z1, depth, base, seed, first, face = 'front') {
    let x = from, i = 0;
    while (Math.abs(x) < FAR) {
      const w = 9 + rand(seed, i) * 7, floors = Math.max(2, Math.min(13, Math.round(base * (0.65 + rand(i, seed) * 0.65)))), to = x + dir * w;
      this.building(Math.min(x, to), Math.max(x, to), z1 - depth, z1 - (i ? rand(seed, i, 4) * 0.8 : 0.2), floors, seed * 13 + i, i ? [face] : [face, ...first]);
      x = to; i++;
    }
  }
  /* buildings one behind another along a side street */
  column(x0, x1, from, base, seed, side) {
    let z = from, i = 0;
    while (z > -FAR) {
      const d = 9 + rand(seed, i, 2) * 7;
      this.building(x0, x1, z - d, z, Math.max(2, Math.min(13, Math.round(base * (0.65 + rand(i, seed, 3) * 0.7)))), seed * 17 + i, side);
      z -= d; i++;
    }
  }
  group(m, pane) {
    const g = new Group();
    for (const [b, mat] of [[this.wall, m.wall], [this.brick, m.brickwall], [this.trim, m.trim], [this.pane, pane]]) if (b.p.length) g.add(b.mesh(mat));
    g.userData.box = this.box;
    return g;
  }
}

export function buildStreet({ w, d, n, floors }, m, pane, carShape) {
  const g = new Group(), blocks = [], trees = [], F = d / 2, base = Math.max(3, floors);
  const xl = n >= 3 ? -w / 2 - SIDE : -FAR, xr = n >= 2 ? w / 2 + SIDE : FAR, zb = n >= 4 ? -d / 2 - SIDE : -FAR;
  const R = w / 2 + SIDE + SIDEROAD, Lx = -R, Bz = -d / 2 - SIDE - SIDEROAD;

  /* ground: asphalt everywhere, raised pavements on top */
  const road = new Boxes().add(0, -0.25, 0, 700, 0.2, 700), pave = new Boxes(), curb = new Boxes(), trim = new Boxes();
  const slab = (x0, x1, z0, z1, edges) => {
    pave.add((x0 + x1) / 2, -0.1, (z0 + z1) / 2, x1 - x0, 0.2, z1 - z0);
    /* kerb stones painted black and white */
    for (const e of edges) {
      const alongX = e === 'front' || e === 'back', a = Math.max(alongX ? x0 : z0, -46), b = Math.min(alongX ? x1 : z1, 46);
      for (let t = a, i = 0; t < b - 0.05; t += 1, i++) {
        const len = Math.min(1, b - t) - 0.02, c = i % 2 ? [0.62, 0.6, 0.55] : [0.05, 0.05, 0.055], mid = t + len / 2;
        if (alongX) curb.add(mid, -0.07, (e === 'front' ? z1 : z0), len, 0.18, 0.2, c); else curb.add(e === 'right' ? x1 : x0, -0.07, mid, 0.2, 0.18, len, c);
      }
    }
  };
  slab(xl, xr, zb, F + PAVE, ['front', ...(n >= 2 ? ['right'] : []), ...(n >= 3 ? ['left'] : []), ...(n >= 4 ? ['back'] : [])]);
  if (n >= 2) slab(R, FAR, -FAR, F + PAVE, ['front', 'left']);
  if (n >= 3) slab(-FAR, Lx, -FAR, F + PAVE, ['front', 'right']);
  if (n >= 4) slab(xl, xr, -FAR, Bz, ['front', 'left', 'right']);
  slab(-FAR, FAR, F + PAVE + ROAD, F + PAVE + ROAD + 40, ['back']);
  for (let x = -60; x < 60; x += 4.5) trim.add(x, -0.146, F + PAVE + ROAD / 2, 2, 0.006, 0.12, [0.5, 0.49, 0.45]);

  const put = (apart, f) => { const b = new Block(); f(b); const x = b.group(m, pane); x.userData.apart = apart; /* across a side street, so it can come between */ blocks.push(x); g.add(x); };
  if (n < 3) put(false, (b) => b.row(-w / 2, -1, F, 13, base, 3, [])); else put(true, (b) => { b.row(Lx - 2, -1, F, 13, base, 3, ['right']); b.column(Lx - 14, Lx - 2, F - 13, base, 5, ['right']); });
  if (n < 2) put(false, (b) => b.row(w / 2, 1, F, 13, base, 7, [])); else put(true, (b) => { b.row(R + 2, 1, F, 13, base, 7, ['left']); b.column(R + 2, R + 14, F - 13, base, 8, ['left']); });
  put(n >= 3, (b) => {
    const side = [...(n >= 2 ? ['right'] : []), ...(n >= 3 ? ['left'] : [])];
    b.column(-w / 2, w / 2, n >= 4 ? Bz - 2 : -d / 2 - 0.05, base * 0.95, 11, n >= 4 ? ['front', ...side] : side);
  });
  if (n < 3) put(false, (b) => b.row(-w / 2 - 6, -1, F - 26, 13, base * 1.25, 21, []));
  if (n < 2) put(false, (b) => b.row(w / 2 + 6, 1, F - 26, 13, base * 1.25, 23, []));

  /* the far side of the street: seen only from the side or the back, and never in the way of the sun */
  put(true, (b) => { for (const dir of [-1, 1]) b.row(0, dir, F + PAVE + ROAD + PAVE + 13, 13, base, 31 + dir, [], 'back'); });
  const far = blocks[blocks.length - 1];
  far.userData.front = F + PAVE + ROAD; far.traverse((o) => { o.castShadow = false; });

  /* street lights */
  const post = new Boxes(), head = new Boxes(), lamps = [];
  for (const x of [-w / 2 - 6.5, (n >= 2 ? R + 6 : w / 2 + 7.5)]) {
    const z = F + PAVE - 0.5;
    post.add(x, 3, z, 0.12, 6, 0.12).add(x, 6, z + 0.7, 0.07, 0.07, 1.5).add(x, 0.3, z, 0.24, 0.6, 0.24);
    head.add(x, 5.93, z + 1.35, 0.22, 0.09, 0.5);
    lamps.push(new Vector3(x, 5.6, z + 1.35));
  }
  g.add(road.mesh(m.asphalt, false), pave.mesh(m.paving, false), curb.mesh(m.trim), trim.mesh(m.trim, false), post.mesh(m.lampPost), head.mesh(m.lampHead, false));

  const plant = (to, x, z, k, i) => {
    const t = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), m.tree[i]);
    t.scale.set((i ? 5 : 5.1) * k, (i ? 4 : 4.2) * k, 1); t.position.set(x, -0.03, z); t.castShadow = true;
    trees.push(t); to.add(t);
  };
  const tree = (...a) => plant(g, ...a);
  const zt = F + 1.9, x1 = n >= 2 ? R + 3 : w / 2 + 4;
  tree(-w / 2 - 3.6, zt, 1.15, 0); tree(-w / 2 - 12, zt, 1.3, 1); tree(-w / 2 - 21, zt, 1.2, 0);
  tree(x1, zt, 1.1, 1); tree(x1 + 9, zt, 1.3, 0); tree(x1 + 18, zt, 1.2, 1);
  if (n >= 2) { tree(R + 1, F - 9, 1.1, 0); tree(R + 1, F - 20, 1.25, 1); }

  const car = (x, z, turn, mat) => { const c = new Mesh(carShape, mat); c.position.set(x, -0.15, z); c.rotation.y = turn; c.castShadow = c.receiveShadow = true; g.add(c); };
  const zc = F + PAVE + 1.15;
  car(-w / 2 - 5, zc, 1.57, m.car); car(-w / 2 - 15.5, zc, 1.55, m.car2); car(x1 + 6, zc, 1.59, m.car2);
  if (n >= 2) { car(w / 2 + SIDE + 1.15, F - 5.5, 0.02, m.car); car(w / 2 + SIDE + 1.15, F - 16, 3.12, m.car2); }
  return { group: g, blocks, trees, lamps, tree: plant };
}
