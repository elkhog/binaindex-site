/* Turns the calculator's inputs into geometry: width, floors, number of finished facades, openings %, finish type. */
import {
  BufferGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Path, Shape, Vector2,
} from 'three';
import { drawn, photo } from './textures.js';

export const FLOOR = 3, PARAPET = 0.9, SKIN = 0.05;

/* Collects boxes in one geometry, so that a building with hundreds of windows stays a few draw calls. */
export class Boxes {
  constructor(unit) { this.p = []; this.n = []; this.c = []; this.t = []; this.i = []; this.unit = unit; } /* unit: uv 0–1 on each side instead of metres */
  add(x, y, z, w, h, d, colour) { /* x, y, z = centre */
    const a = w / 2, b = h / 2, e = d / 2, col = colour || [1, 1, 1];
    const faces = [
      [[0, 0, 1], [-a, -b, e], [a, -b, e], [a, b, e], [-a, b, e]], [[0, 0, -1], [a, -b, -e], [-a, -b, -e], [-a, b, -e], [a, b, -e]],
      [[1, 0, 0], [a, -b, e], [a, -b, -e], [a, b, -e], [a, b, e]], [[-1, 0, 0], [-a, -b, -e], [-a, -b, e], [-a, b, e], [-a, b, -e]],
      [[0, 1, 0], [-a, b, e], [a, b, e], [a, b, -e], [-a, b, -e]], [[0, -1, 0], [-a, -b, -e], [a, -b, -e], [a, -b, e], [-a, -b, e]],
    ];
    for (const [n, ...vs] of faces) {
      const k = this.p.length / 3;
      for (const v of vs) {
        const X = x + v[0], Y = y + v[1], Z = z + v[2];
        if (this.unit) this.t.push(v[0] / w + 0.5, v[1] / h + 0.5); else this.t.push(n[0] ? Z : X, n[1] ? Z : Y);
        this.p.push(x + v[0], y + v[1], z + v[2]); this.n.push(...n); this.c.push(...col);
      }
      this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    return this;
  }
  mesh(mat, cast = true) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.t, 2));
    g.setIndex(this.i);
    const m = new Mesh(g, mat);
    m.castShadow = cast; m.receiveShadow = true;
    return m;
  }
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

/* Size and place of each opening. Their total area follows the percentage the visitor typed. */
export function openings(width, floors, pct, front, flat, house) { /* flat: a modern front without balconies */
  const bays = Math.max(1, Math.round(width / 3.4)), bw = width / bays, area = bw * FLOOR * pct / 100, mid = Math.floor(bays / 2);
  const list = [];
  for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
    const cx = (b + 0.5) * bw;
    if (front && f === 0 && b === mid) { list.push({ kind: 'door', x: cx, y: 0.02, w: Math.min(1.8, bw * 0.7), h: 2.45, f, b }); continue; }
    if (pct <= 0) continue;
    const balcony = !flat && f > 0 && bays > 1 && (house ? front && (b === 0 || b === mid + 1) : bays < 4 ? b === mid : b % 3 === 1);
    let h = balcony ? 2.3 : 1.5, w = area / h * (house && balcony ? 1.25 : 1);
    if (w < 0.6) { w = 0.6; h = Math.max(0.4, area / w); }
    if (w > bw * 0.88) { w = bw * 0.88; h = Math.min(2.8, area / w); }
    const y = balcony && h > 1.9 ? 0.06 : clamp(2.55 - h, 0.1, 1.05);
    list.push({ kind: balcony ? 'balcony' : 'window', x: cx, y: f * FLOOR + y, w, h, f, b });
  }
  return { list, bw };
}

function wall(width, height, holes, grow, x0, x1, z0, depth) {
  const s = new Shape([new Vector2(x0, 0), new Vector2(x1, 0), new Vector2(x1, height), new Vector2(x0, height)]);
  for (const o of holes) {
    const a = o.w / 2 + grow, l = o.x - a, r = o.x + a, b = o.y - Math.min(grow, 0.01), t = o.y + o.h + grow;
    s.holes.push(new Path([new Vector2(l, b), new Vector2(l, t), new Vector2(r, t), new Vector2(r, b)]));
  }
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, z0);
  return g;
}

const HASH = `
varying vec3 vWall;
float fh(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float fnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(fh(i), fh(i+vec2(1,0)), f.x), mix(fh(i+vec2(0,1)), fh(i+vec2(1,1)), f.x), f.y); }`;

function patch(mat, uniforms, head, colour, normal, glow) {
  mat.customProgramCacheKey = () => head + colour + normal + glow; /* three.js would otherwise share one program between these materials */
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWall;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HASH + head)
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + colour)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + glow);
  };
  return mat;
}

/* Light from fittings at the foot of the wall, one for each bay, after dark. */
const UPLIGHT = `
  { float bx = abs(fract(vWall.x / uBay) - .5) * uBay;
    float up = exp(-vWall.y / 4.5) * exp(-bx * bx / (.25 + vWall.y * .22)) * 1.5 + .05;
    totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .72, .42) * up * uNight; }`;

/* Brick infill in a concrete frame; damp-proofing and then plaster climb over it. */
export function baseMaterial(u, bay, brick) {
  return patch(new MeshStandardMaterial({ ...brick, roughness: 0.95, envMapIntensity: 0.2 }), { uIns: u.ins, uPla: u.pla, uH: u.h, uNight: u.night, uBay: { value: bay } },
    `uniform float uIns, uPla, uH, uNight, uBay; float vCov;`,
    `float fy = mod(vWall.y, 3.), fx = abs(fract(vWall.x / uBay + .5) - .5) * uBay;
     float frame = max(step(2.62, fy), step(fx, .17));
     frame = max(frame, step(uH - .12, vWall.y));
     float grain = fnoise(vWall.xy * 14.) * .5 + fnoise(vWall.xy * 3.) * .5;
     diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30, .29, .27) * (.75 + .45 * grain), frame);
     float edge = vWall.y + (fnoise(vWall.xy * vec2(1.6, 3.)) - .5) * .9;
     float ins = step(edge, uIns * (uH + 1.) - .5), pla = step(edge, uPla * (uH + 1.) - .5);
     diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .045, .06) * (.8 + .5 * grain), ins);
     diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .40, .37) * (.86 + .25 * grain), pla);
     vCov = max(frame, max(ins, pla));`,
    `normal = normalize(mix(normal, nonPerturbedNormal, vCov * .9));`, UPLIGHT);
}

/* What each finish is laid in: block size for units, 0 for paint, which comes down from the top.
   file/size/avg: the photograph, its size in metres and its average colour, so that a shade can be applied to it. */
export const FINISH = {
  paint: { cell: [0, 0], roughness: 0.85, metalness: 0, env: 0.2 },
  graffiti: { cell: [0, 0], roughness: 0.95, metalness: 0, env: 0.15 },
  hashemi: { cell: [0.5, 0.375], roughness: 0.8, metalness: 0, env: 0.25, bond: 1, file: 'hashemi', normal: true, contrast: 1.9, size: [1.5, 1.5], avg: [0.442, 0.337, 0.194] },
  stone: { cell: [0.6, 0.43], roughness: 0.92, metalness: 0, env: 0.2, bond: 1, file: 'stone', normal: true, size: [3, 3], avg: [0.438, 0.339, 0.238] },
  marble: { cell: [1.2, 0.6], roughness: 0.14, metalness: 0, env: 0.75, file: 'marble', contrast: 1.4, size: [3.6, 3], avg: [0.655, 0.633, 0.598] },
  granite: { cell: [1.2, 0.6], roughness: 0.16, metalness: 0, env: 0.75, file: 'granite', size: [3.6, 3], avg: [0.21, 0.21, 0.21] },
  cladding: { cell: [1.8, 1], roughness: 0.3, metalness: 0.45, env: 1 },
  glass: { cell: [1.2, 3], roughness: 0.03, metalness: 0.92, env: 1.15 },
};

/* the pictures one finish needs, ready to use */
export async function finishMaps(kind, tone, bareBrick, aniso) {
  const f = FINISH[kind], maps = { color: new Color('#fff') };
  if (f.file) {
    const [map, normalMap] = await Promise.all([photo(f.file, ...f.size, aniso), f.normal ? photo(f.file + '_n', ...f.size, aniso, false) : null]);
    const c = new Color(tone);
    maps.color.setRGB(c.r / f.avg[0], c.g / f.avg[1], c.b / f.avg[2]); maps.map = map;
    if (normalMap) maps.normalMap = normalMap;
  } else if (kind === 'paint') {
    maps.color.set(tone); maps.normalMap = await photo('stucco_n', 1.8, 1.8, aniso, false);
  } else Object.assign(maps, drawn(kind, tone, aniso));
  if (bareBrick) maps.normalMap = await photo('brick_n', 1.4, 1.4, aniso, false);
  return maps;
}

export function finishMaterial(u, kind, maps, bay) {
  const f = FINISH[kind], glass = kind === 'glass', weather = kind === 'paint' || kind === 'graffiti';
  return patch(new MeshStandardMaterial({ ...maps, roughness: f.roughness, metalness: f.metalness, envMapIntensity: f.env }),
    { uP: u.fin, uH: u.h, uW: u.w, uNight: u.night, uBay: { value: bay }, uCell: { value: new Vector2(...f.cell) } },
    `uniform float uP, uH, uW, uNight, uBay; uniform vec2 uCell; float vEdge; vec2 vCell;`,
    `float r;
     ${f.contrast ? `{ vec3 avg = diffuse * vec3(${f.avg.map((v) => v.toFixed(3))}); diffuseColor.rgb = avg * pow(max(diffuseColor.rgb / avg, 0.), vec3(${f.contrast.toFixed(2)})); } /* clearer joints and veins */` : ''}
     vec2 cell = vec2(0.);
     if (uCell.x > 0.) {
       cell.y = floor(vWall.y / uCell.y + .001);
       cell.x = floor((vWall.x ${f.bond ? '+ mod(cell.y, 2.) * uCell.x * .5' : ''}) / uCell.x + .001);
       float rows = ceil(uH / uCell.y), cols = max(1., uW / uCell.x);
       float across = mod(cell.y, 2.) < 1. ? cell.x / cols : 1. - cell.x / cols;
       r = clamp((cell.y + clamp(across, 0., 1.) * 2.2 + fh(cell) * .8) / (rows + 3.), 0., 1.);
     } else {
       r = clamp(1. - vWall.y / uH + (fnoise(vWall.xy * vec2(2.2, 1.2)) - .5) * .12, 0., 1.);
     }
     vCell = cell;
     if (r > uP * 1.12 - .06) discard;
     vEdge = smoothstep(.05, 0., uP * 1.12 - .06 - r) * step(uP, .985);
     diffuseColor.rgb *= .92 + .16 * fnoise(vWall.xy * .4 + 3.);
     ${weather ? `/* rain streaks and street dust */
     diffuseColor.rgb *= 1. - .13 * smoothstep(.45, .9, fnoise(vec2(vWall.x * 5., vWall.y * .3))) * fnoise(vWall.xy * .7);
     diffuseColor.rgb *= mix(vec3(1.), vec3(.86, .80, .72), exp(-max(vWall.y, 0.) * 1.6) * .8);` : ''}`,
    f.bond || weather ? '' : `/* no two panels hang perfectly straight, so each mirrors a slightly different piece of the street */
     normal = normalize(normal + vec3(fh(vCell + 1.) - .5, fh(vCell + 9.) - .5, 0.) * ${glass ? '.022' : '.01'}
       ${glass ? '+ vec3(fnoise(vWall.xy * 1.3) - .5, fnoise(vWall.xy * 1.1 + 8.) - .5, 0.) * .012' : ''});`,
    `totalEmissiveRadiance += vec3(.95, .32, .06) * vEdge * .35;` + (glass
      ? `{ vec2 pane = vec2(floor(vWall.x / 1.2), floor(vWall.y / 3.)); vec2 q = fract(vWall.xy / vec2(1.2, 3.));
          float inside = step(.04, q.x) * step(q.x, .96) * step(.02, q.y) * step(q.y, .7);
          float lit = step(.45, fh(floor(pane / vec2(2., 1.)) + 3.)) * step(vWall.y, uH - .9);
          float ceil_ = smoothstep(.45, .68, q.y);
          totalEmissiveRadiance += vec3(1., .72, .4) * inside * lit * uNight * (.16 + .5 * ceil_) * (.6 + .5 * fh(pane)); }`
      : UPLIGHT));
}

/* One side of the building. Local x runs along the wall, y up, z out. */
export function buildFace(o, mats, u) {
  const { width, floors, pct, kind, front, finished, wrapEnds, maps } = o;
  const g = new Group(), h = floors * FLOOR + PARAPET;
  const glass = kind === 'glass', flat = glass || kind === 'cladding';
  const op = o.op || (finished ? openings(width, floors, pct, front, flat, o.house) : { list: [], bw: width / Math.max(1, Math.round(width / 3.4)) });
  const bay = op.bw, e = wrapEnds ? SKIN : 0;

  const base = new Mesh(wall(width, h, op.list, 0.01, 0, width, -0.22, 0.22), finished ? baseMaterial(u, bay, mats.brick) : mats.party(bay));
  base.castShadow = base.receiveShadow = true;
  if (o.clip) { base.material.clippingPlanes = o.clip; base.material.clipShadows = true; }
  g.add(base);
  if (!finished) return { group: g, cornice: null, later: [], units: [], fit: [] };

  const doors = op.list.filter((x) => x.kind === 'door');
  const skin = new Mesh(glass
    ? wall(width, h, doors, 0, -e * 2, width + e * 2, 0, SKIN * 2)
    : wall(width, h, op.list, 0, -e, width + e, -0.14, 0.14 + SKIN), finishMaterial(u, kind, maps, bay));
  skin.receiveShadow = true; skin.castShadow = true;
  g.add(skin);
  const fit = [skin], fix = (...m) => { fit.push(...m); g.add(...m); }; /* fit: what comes with the finish, not with the brickwork */

  const frame = new Boxes(), pane = new Boxes(true), slab = new Boxes(), rail = new Boxes();
  for (const w of op.list) {
    if (w.kind === 'void') continue;
    const z = -0.1, cy = w.y + w.h / 2, t = 0.07;
    if (glass && w.kind !== 'door') continue;
    frame.add(w.x, w.y + t / 2, z, w.w, t, 0.08).add(w.x, w.y + w.h - t / 2, z, w.w, t, 0.08)
      .add(w.x - w.w / 2 + t / 2, cy, z, t, w.h, 0.08).add(w.x + w.w / 2 - t / 2, cy, z, t, w.h, 0.08);
    const sashes = Math.max(1, Math.round(w.w / 0.95));
    for (let i = 1; i < sashes; i++) frame.add(w.x - w.w / 2 + (w.w * i) / sashes, cy, z, 0.05, w.h, 0.07);
    const lit = w.kind === 'door' ? 0.9 : rand(w.f, w.b, width) > 0.45 ? 0.45 + 0.55 * rand(w.b, w.f, 3) : 0;
    pane.add(w.x, cy, -0.12, w.w, w.h, 0.02, [lit, w.kind === 'door' ? -1 : rand(w.b, w.f, 9), w.w]);
    if (w.kind === 'balcony') {
      const bwid = Math.min(op.bw * 0.96, Math.max(w.w + 0.7, 2.2)), dep = 1.15, y = w.f * FLOOR;
      slab.add(w.x, y - 0.02, dep / 2 + SKIN, bwid, 0.16, dep);
      const top = y + 1.02, zf = dep + SKIN - 0.05;
      rail.add(w.x, top, zf, bwid, 0.05, 0.06).add(w.x, y + 0.16, zf, bwid, 0.03, 0.04);
      for (const s of [-1, 1]) rail.add(w.x + s * (bwid / 2 - 0.025), top, dep / 2 + SKIN, 0.05, 0.05, dep);
      const n = Math.round(bwid / 0.14);
      for (let i = 0; i <= n; i++) rail.add(w.x - bwid / 2 + 0.025 + ((bwid - 0.05) * i) / n, y + 0.56, zf, 0.022, 0.92, 0.022);
      for (const s of [-1, 1]) for (let i = 1; i < 8; i++) rail.add(w.x + s * (bwid / 2 - 0.025), y + 0.56, SKIN + (dep * i) / 8, 0.022, 0.92, 0.022);
    } else if (w.kind === 'window') {
      slab.add(w.x, w.y - 0.04, 0.03, w.w + 0.16, 0.07, 0.2);
    } else {
      slab.add(w.x, w.y + w.h + 0.16, 0.6, w.w + 0.9, 0.14, 1.2);
      slab.add(w.x, 0.04, 0.5, w.w + 0.8, 0.1, 1);
    }
  }
  /* the curtain wall stands clear of the brick, so the entrance needs its own lining */
  if (glass) for (const w of doors) {
    for (const s of [-1, 1]) frame.add(w.x + s * (w.w / 2 - 0.02), w.y + w.h / 2, -0.05, 0.06, w.h, 0.34);
    frame.add(w.x, w.y + w.h - 0.02, -0.05, w.w, 0.06, 0.34);
  }
  if (frame.p.length) fix(frame.mesh(mats.frame), pane.mesh(mats.pane, false));
  if (slab.p.length) fix(slab.mesh(mats.slab));
  if (rail.p.length) fix(rail.mesh(mats.rail));

  /* cornices: one band for each floor, as in the calculator (width × floors), plus window surrounds */
  let cornice = null;
  if (o.cornice) {
    cornice = [];
    const off = glass ? SKIN * 2 : SKIN;
    for (let f = 1; f <= floors; f++) {
      const b = new Boxes(), y = f * FLOOR, crown = f === floors, k = crown ? 1.7 : 1, ext = wrapEnds ? 1 : 0;
      const step = (dy, hh, d) => b.add(width / 2, y + dy * k, off + (d * k) / 2, width + ext * 2 * (off + d * k), hh * k, d * k);
      step(-0.16, 0.08, 0.07); step(-0.08, 0.08, 0.14); step(0, 0.09, 0.24);
      if (!glass) for (const w of op.list) if (w.f === f - 1 && w.kind === 'window') {
        for (const s of [-1, 1]) b.add(w.x + s * (w.w / 2 + 0.07), w.y + w.h / 2, off + 0.025, 0.14, w.h, 0.05);
        b.add(w.x, w.y + w.h + 0.09, off + 0.05, w.w + 0.4, 0.18, 0.1);
      }
      const m = b.mesh(mats.cornice);
      cornice.push(m); g.add(m);
    }
  }
  /* added at the very end of the job: a dark stone skirting and air-conditioning units */
  const later = [], units = [];
  if (!glass) {
    const skirt = new Boxes(), x0 = wrapEnds ? -SKIN - 0.02 : 0, x1 = width - x0, cuts = op.list.filter((x) => x.y < 0.45).sort((a, b) => a.x - b.x);
    let x = x0;
    for (const c of [...cuts, null]) {
      const to = c ? c.x - c.w / 2 - 0.02 : x1;
      if (to - x > 0.05) skirt.add((x + to) / 2, 0.21, SKIN + 0.015, to - x, 0.42, 0.05);
      if (c) x = c.x + c.w / 2 + 0.02;
    }
    const m = skirt.mesh(mats.skirt); later.push(m); g.add(m);
  }
  if (!flat) for (const w of op.list) {
    const room = (op.bw - w.w) / 2;
    if (w.kind === 'window' && w.f > 0 && room > 0.62 && rand(w.b, w.f, 5) > 0.62) units.push([w.x + w.w / 2 + room / 2 + 0.12, w.y + 0.02, SKIN + 0.05]);
  }
  return { group: g, cornice, later, units, fit };
}

/* Tube scaffolding in front of one side. */
export function buildScaffold(width, floors, mats) {
  const g = new Group(), h = floors * FLOOR + 1.6, tubes = new Boxes(), planks = new Boxes();
  const n = Math.max(2, Math.round(width / 3)), z0 = 1.4, z1 = 2.2, t = 0.055;
  for (let i = 0; i <= n; i++) {
    const x = (width * i) / n;
    for (const z of [z0, z1]) tubes.add(x, h / 2, z, t, h, t);
  }
  for (let y = 1.9; y < h - 0.5; y += 2) {
    for (const z of [z0, z1]) tubes.add(width / 2, y, z, width, t, t);
    planks.add(width / 2, y + 0.06, (z0 + z1) / 2, width + 0.3, 0.05, 0.7);
    for (let i = 0; i <= n; i++) tubes.add((width * i) / n, y, (z0 + z1) / 2, t, t, z1 - z0);
  }
  g.add(tubes.mesh(mats.tube, false), planks.mesh(mats.plank, false)); /* no shadows: they would hide the finish */
  return g;
}
