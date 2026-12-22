/* The house calculator's part of the scene: the concrete structure that goes up floor by floor, and the garden. */
import { Group } from 'three';
import { Boxes, FLOOR } from './building.js';

export const GARDEN = 3.2; /* metres of garden around the house */

/* a detached house with the visitor's floor area, a little wider than deep */
export const footprint = (area) => { const w = Math.round(Math.sqrt(area * 1.2) * 10) / 10; return [w, Math.round((area / w) * 10) / 10]; };

export function buildStructure(w, d, floors, mats) {
  const group = new Group(), levels = [], line = (len) => { const n = Math.max(1, Math.round(len / 4.2)); return Array.from({ length: n + 1 }, (_, i) => -len / 2 + 0.17 + ((len - 0.34) * i) / n); };
  const xs = line(w), zs = line(d), grid = xs.flatMap((x) => zs.map((z) => [x, z]));

  const base = new Boxes(), bars = new Boxes();
  for (const [x, z] of grid) {
    base.add(x, 0.12, z, 1.1, 0.24, 1.1).add(x, 0.34, z, 0.5, 0.22, 0.5);
    for (const a of [-1, 1]) for (const b of [-1, 1]) bars.add(x + a * 0.1, 0.8, z + b * 0.1, 0.03, 1.2, 0.03);
  }
  for (const z of zs) base.add(0, 0.18, z, w, 0.3, 0.3);
  for (const x of xs) base.add(x, 0.18, 0, 0.3, 0.3, d);
  const footing = new Group();
  footing.add(base.mesh(mats.concrete), bars.mesh(mats.steel));
  group.add(footing);

  for (let f = 0; f < floors; f++) {
    const y = f * FLOOR, columns = new Boxes(), slab = new Boxes(), props = new Boxes(), form = new Boxes(), starters = new Boxes();
    for (const [x, z] of grid) {
      columns.add(x, 1.44, z, 0.3, 2.88, 0.3);
      if (f < floors - 1) for (const a of [-1, 1]) for (const b of [-1, 1]) starters.add(x + a * 0.1, FLOOR + 0.45, z + b * 0.1, 0.03, 0.9, 0.03);
    }
    slab.add(0, FLOOR - 0.1, 0, w - 0.02, 0.18, d - 0.02);
    for (const z of zs) slab.add(0, FLOOR - 0.36, z, w - 0.06, 0.4, 0.26);
    for (const x of xs) slab.add(x, FLOOR - 0.36, 0, 0.26, 0.4, d - 0.06);
    /* timber formwork and its props, taken away when the bricklayers start */
    form.add(0, FLOOR - 0.6, 0, w + 0.1, 0.05, d + 0.1);
    for (let x = -w / 2 + 0.6; x < w / 2; x += 1.3) for (let z = -d / 2 + 0.5; z < d / 2; z += 1.3) props.add(x, 1.2, z, 0.08, 2.4, 0.08);
    const level = { columns: columns.mesh(mats.concrete), slab: slab.mesh(mats.concrete), timber: new Group() };
    level.timber.add(props.mesh(mats.timber), form.mesh(mats.timber));
    if (starters.p.length) { level.starters = starters.mesh(mats.steel); level.slab.add(level.starters); }
    for (const m of [level.columns, level.slab, level.timber]) { m.position.y = y; group.add(m); }
    levels.push(level);
  }
  const p = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  /* base: 0–1 foundations; raised: 0–floors, how much of the structure stands; walls: 0–1 brickwork */
  const pose = (found, raised, walls) => {
    footing.visible = found > 0 && walls < 0.02; footing.position.y = -0.5 * (1 - found); footing.scale.y = Math.max(0.01, found);
    levels.forEach((l, f) => {
      const t = raised - f;
      l.columns.visible = t > 0; l.columns.scale.y = Math.max(0.01, p(t, 0, 0.35));
      l.timber.visible = t > 0.3 && raised < f + 2.2 && walls <= 0; l.timber.scale.y = Math.max(0.01, p(t, 0.3, 0.5));
      l.slab.visible = t > 0.5; l.slab.scale.set(Math.max(0.01, p(t, 0.5, 0.95)), 1, 1); l.slab.position.x = -w * 0.5 * (1 - p(t, 0.5, 0.95));
      if (l.starters) l.starters.visible = raised < f + 1.3;
    });
  };
  return { group, pose };
}

/* lawn, path, low wall with railings and a gate; before the finish there is only sand */
export function buildGarden(w, d, door, mats) {
  const X = w / 2 + GARDEN, Z = d / 2 + GARDEN, soil = new Boxes().add(0, -0.03, 0, X * 2, 0.1, Z * 2).mesh(mats.soil, false), done = new Group();
  const path = new Boxes().add(door, 0.04, d / 2 + GARDEN / 2 + 0.35, 1.9, 0.08, GARDEN - 0.7), low = new Boxes(), cap = new Boxes(), rail = new Boxes();
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const bar = (b, y, h, t) => b.add(cx, y, cz, alongX ? len : t, h, alongX ? t : len);
    bar(low, 0.35, 0.7, 0.22); bar(cap, 0.73, 0.07, 0.32); bar(rail, 1.55, 0.04, 0.04); bar(rail, 0.92, 0.04, 0.04);
    for (let a = 0.12; a < len; a += 0.16) rail.add(x0 + ((x1 - x0) * a) / len, 1.2, z0 + ((z1 - z0) * a) / len, 0.022, 0.8, 0.022);
  };
  const e = 0.15, gate = 1.05;
  run(-X + e, Z - e, door - gate, Z - e); run(door + gate, Z - e, X - e, Z - e); run(X - e, Z - e, X - e, -Z + e); run(-X + e, Z - e, -X + e, -Z + e); run(-X + e, -Z + e, X - e, -Z + e);
  for (const [x, z] of [[door - gate, Z - e], [door + gate, Z - e], [-X + e, Z - e], [X - e, Z - e], [-X + e, -Z + e], [X - e, -Z + e]]) { low.add(x, 0.95, z, 0.4, 1.9, 0.4); cap.add(x, 1.94, z, 0.52, 0.1, 0.52); }
  done.add(new Boxes().add(0, -0.02, 0, X * 2, 0.12, Z * 2).mesh(mats.lawn, false), path.mesh(mats.path, false), low.mesh(mats.cornice), cap.mesh(mats.slab), rail.mesh(mats.rail));
  return { soil, done };
}
