/* Turnable 3D model next to the material calculators, at the sizes the visitor enters (card [data-m3], form[data-mat] sends form.matModel).
   Drawn by this file on a plain 2D canvas with its own depth buffer: no WebGL, so it also works where the browser has it switched off.
   If anything fails the card hides itself; the picture card above it stays. */
(() => {
  const root = document.querySelector('[data-m3]'), form = document.querySelector('form[data-mat]');
  if (!root || !form) return;
  const EN = document.documentElement.lang === 'en', stage = root.querySelector('[data-m3-stage]'), cv = root.querySelector('canvas'), cap = root.querySelector('[data-m3-cap]'), ctx = cv.getContext && cv.getContext('2d');
  const hide = () => { root.hidden = true; };
  if (!ctx) { hide(); return; }
  const L = (ar, en) => (EN ? en : ar), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const C = { con: [150, 148, 142], ground: [203, 193, 174], steel: [92, 74, 66], ply: [205, 165, 112], white: [236, 233, 226], dark: [52, 54, 58], door: [122, 82, 52], glass: [150, 184, 205], skin: [176, 128, 98], shirt: [255, 104, 24], trou: [44, 52, 66], helm: [250, 200, 40] };
  let px = 0.01; /* metres covered by one drawn pixel: details smaller than that fade into their average colour */

  /* ---- surfaces: (axis, x, y, z) -> colour ---- */
  const flat = (c) => () => c;
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const concrete = (a, x, y, z) => { const g = 0.95 + 0.1 * hash(Math.floor(x * 40) + Math.floor(z * 40) * 57, Math.floor(y * 40)); return [C.con[0] * g, C.con[1] * g, C.con[2] * g]; };
  function masonry(len, hei, block, thick, wythes) {
    const J = 0.01, pw = len + J, ph = hei + J, base = block ? [158, 157, 153] : [178, 84, 52], mort = block ? [196, 194, 188] : [206, 196, 180], avg = mixc(base, mort, 1 - (len * hei) / (pw * ph));
    return (a, x, y, z, along) => {
      const u = along === undefined ? (a === 0 ? y : x) : along;
      if (a === 2) { /* top: holes of the brick */
        const r = (x / pw) % 1, q = block ? 2 : 5, hx = Math.abs(((r * q) % 1) - 0.5), hy = Math.abs((((y / thick) * (block ? 1 : 2 * wythes)) % 1) - 0.5); if (px > 0.02) return base;
        return hx < (block ? 0.38 : 0.28) && hy < (block ? 0.32 : 0.3) ? [base[0] * 0.3, base[1] * 0.3, base[2] * 0.3] : base;
      }
      const row = Math.floor(z / ph), s = u + (row & 1 ? pw / 2 : 0), col = Math.floor(s / pw), fx = s - col * pw, fz = z - row * ph, soft = Math.min(1, Math.max(0, (px / ph - 0.22) * 4));
      let c; if (fz > hei || fx > len) c = mort; else { const k = 0.82 + 0.34 * hash(col + 3, row * 1.7 + 5); c = [base[0] * k, base[1] * k, base[2] * k]; if (fz < px * 0.8 && soft === 0) c = [c[0] * 0.85, c[1] * 0.85, c[2] * 0.85]; }
      return soft ? mixc(c, avg, soft) : c;
    };
  }
  const LOOK = { white: [[232, 230, 224], [150, 148, 142]], beige: [[214, 186, 146], [140, 114, 82]], grey: [[126, 128, 131], [66, 67, 69]], wood: [[168, 118, 74], [84, 56, 34]] };
  function tiling(m, W, H, showCut) {
    const [tw, th] = m.size, px1 = tw + m.joint, pz1 = th + m.joint, [base, joint] = LOOK[m.look] || LOOK.white, q = Math.SQRT1_2;
    return (u, v) => {
      let a = u, b = v, cut = false;
      if (m.diag) { a = (u + v) * q; b = (v - u) * q; }
      const i = Math.floor(a / px1), j = Math.floor(b / pz1), fx = a - i * px1, fz = b - j * pz1, g = Math.max(m.joint, px * 0.8);
      if (m.diag) { for (const [p, r] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { const A = p * px1, B = r * pz1, U = (A - B) * q, V = (A + B) * q; if (U < -0.002 || V < -0.002 || U > W + 0.002 || V > H + 0.002) cut = true; } } else cut = (i + 1) * px1 - m.joint > W + 0.002 || (j + 1) * pz1 - m.joint > H + 0.002;
      if (fx > px1 - g || fz > pz1 - g) return joint;
      let k = 0.94 + 0.1 * hash(i, j + 9); if (m.look === 'wood') k *= 0.9 + 0.16 * hash(i + Math.floor((tw > th ? fz : fx) * 90), j);
      const c = [base[0] * k, base[1] * k, base[2] * k]; return showCut && cut ? mixc(c, [255, 106, 26], 0.55) : c;
    };
  }

  /* ---- solids ---- */
  const box = (A, s, x0, y0, z0, x1, y1, z1) => { if (x1 - x0 > 1e-4 && y1 - y0 > 1e-4 && z1 - z0 > 1e-4) A.push([x0, y0, z0, x1, y1, z1, typeof s === 'function' ? s : flat(s)]); };
  /* doors and windows shared out along a length; returns [from, to, low, high, isDoor] */
  function places(len, hei, doors, windows) {
    const list = []; for (let i = 0; i < doors; i++) list.push([0.9, 0, Math.min(2.1, hei - 0.2), 1]); for (let i = 0; i < windows; i++) list.push([1.2, Math.min(0.9, hei * 0.3), Math.min(2.1, hei - 0.2), 0]);
    while (list.length && list.reduce((s, o) => s + o[0] + 0.25, 0.25) > len) list.pop();
    const gap = (len - list.reduce((s, o) => s + o[0], 0)) / (list.length + 1); let at = gap; return list.map((o) => { const r = [at, at + o[0], o[1], o[2], o[3]]; at += o[0] + gap; return r; });
  }
  /* a wall from u=0..len with openings, put(u0,z0,u1,z1,kind) places each piece */
  function wall(len, top, holes, put) {
    let u = 0; for (const h of holes) { put(u, 0, h[0], top); put(h[0], 0, h[1], Math.min(top, h[2])); if (top > h[3]) { put(h[0] - 0.12, h[3], h[1] + 0.12, Math.min(top, h[3] + 0.12), 'lintel'); put(h[0], h[3] + 0.12, h[1], top); } u = h[1]; } put(u, 0, len, top);
  }
  function person(A, x, y) { const b = (c, ...v) => box(A, c, x + v[0], y + v[1], v[2], x + v[3], y + v[4], v[5]); b(C.trou, -0.16, -0.09, 0, -0.02, 0.09, 0.82); b(C.trou, 0.02, -0.09, 0, 0.16, 0.09, 0.82); b(C.shirt, -0.2, -0.11, 0.82, 0.2, 0.11, 1.42); b(C.shirt, -0.29, -0.07, 0.86, -0.21, 0.07, 1.4); b(C.shirt, 0.21, -0.07, 0.86, 0.29, 0.07, 1.4); b(C.skin, -0.09, -0.09, 1.44, 0.09, 0.09, 1.64); b(C.helm, -0.12, -0.13, 1.64, 0.12, 0.12, 1.74); }

  /* p = 0..1 how far the work has gone */
  const SCENE = {
    bricks(m, p) {
      const A = [], ph = m.unit[1] + 0.01, top = Math.min(m.h, Math.ceil(p * m.h / ph) * ph), sh = masonry(m.unit[0], m.unit[1], m.block, m.T, m.wythes), holes = places(m.l, m.h, m.doors, m.windows);
      box(A, C.ground, -0.7, -1.7, -0.12, m.l + 0.7, m.T + 0.9, 0);
      wall(m.l, top, holes, (a, z0, b, z1, k) => box(A, k ? concrete : sh, a, k ? -0.01 : 0, z0, b, m.T + (k ? 0.01 : 0), z1));
      const n = m.block ? [2, 2, 3] : [3, 5, 6], sx = Math.min(m.l * 0.62, m.l - 0.9), dep = m.unit[2]; for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { if (k === n[2] - 1 && i + j > 2) continue; const g = 0.85 + 0.3 * hash(i + k * 7, j + 2), c = m.block ? [158 * g, 157 * g, 153 * g] : [178 * g, 84 * g, 52 * g], q = 0.004; box(A, c, sx + i * (m.unit[0] + q), -1.25 + j * (dep + q), k * (m.unit[1] + q), sx + i * (m.unit[0] + q) + m.unit[0], -1.25 + j * (dep + q) + dep, k * (m.unit[1] + q) + m.unit[1]); }
      person(A, Math.min(0.6, m.l * 0.2), -0.85); return { A, text: L(`${+m.l.toFixed(2)} × ${+m.h.toFixed(2)} م، والشخص طوله 1.74 م للمقارنة`, `${+m.l.toFixed(2)} × ${+m.h.toFixed(2)} m, with a 1.74 m person for scale`) };
    },
    concrete(m, p) {
      const A = [], { el, a, b, c } = m, cut = 0.62 * p, rod = Math.max(0.014, Math.max(a, b, c) * 0.0028), step = (len) => Math.max(0.15, len / 26);
      const bars = (x0, y0, x1, y1, z) => { const sx = step(x1 - x0), sy = step(y1 - y0); for (let x = x0 + 0.04; x < x1; x += sx) box(A, C.steel, x, y0 + 0.03, z, x + rod, y1 - 0.03, z + rod); for (let y = y0 + 0.04; y < y1; y += sy) box(A, C.steel, x0 + 0.03, y, z + rod, x1 - 0.03, y + rod, z + 2 * rod); };
      /* a cage along an axis: corner and middle bars with links */
      const cage = (axis, o, s, from, to) => {
        const [u, v] = [0, 1, 2].filter((i) => i !== axis), cv3 = Math.min(0.035, s[u] * 0.15), st = Math.max(0.15, (to - from) / 40), B = (lo, hi) => box(A, C.steel, ...lo, ...hi);
        for (const i of [0, 0.5, 1]) for (const j of [0, 0.5, 1]) { if (i === 0.5 && j === 0.5) continue; const lo = [0, 0, 0], hi = [0, 0, 0]; lo[axis] = from; hi[axis] = to; lo[u] = o[u] + cv3 + i * (s[u] - 2 * cv3 - rod); hi[u] = lo[u] + rod; lo[v] = o[v] + cv3 + j * (s[v] - 2 * cv3 - rod); hi[v] = lo[v] + rod; B(lo, hi); }
        for (let t = from + 0.05; t < to - 0.02; t += st) for (const [e, f] of [[u, v], [v, u]]) for (const k of [0, 1]) { const lo = [0, 0, 0], hi = [0, 0, 0], r = rod * 0.7; lo[axis] = t; hi[axis] = t + r; lo[e] = o[e] + cv3 * 0.8; hi[e] = o[e] + s[e] - cv3 * 0.8; lo[f] = k ? o[f] + s[f] - cv3 * 0.8 - r : o[f] + cv3 * 0.8; hi[f] = lo[f] + r; B(lo, hi); }
      };
      if (el === 'slab') {
        const Z = 1.1, col = 0.3; box(A, C.ground, -0.5, -0.5, -0.1, a + 0.5, b + 0.5, 0); const nx = Math.max(1, Math.round(a / 4.5)), ny = Math.max(1, Math.round(b / 4.5));
        for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const x = (a - col) * i / nx, y = (b - col) * j / ny; box(A, concrete, x, y, 0, x + col, y + col, Z - 0.03); cage(2, [x, y, 0], [col, col, 1], Z + c, Z + c + 0.55); }
        box(A, C.ply, -0.06, -0.06, Z - 0.03, a + 0.06, b + 0.06, Z); box(A, concrete, 0, 0, Z, a * cut, b, Z + c); bars(a * cut, 0, a, b, Z + Math.min(0.03, c * 0.2)); if (c > 0.09) bars(a * cut, 0, a, b, Z + c - 0.03 - 2 * rod); person(A, a + 0.25, -0.2);
      } else if (el === 'footing') {
        box(A, C.ground, -0.7, -0.7, -0.2, a + 0.7, b + 0.7, -0.1); box(A, [176, 173, 165], -0.1, -0.1, -0.1, a + 0.1, b + 0.1, 0); const s = Math.min(0.35, a * 0.3), x = (a - s) / 2, y = (b - s) / 2;
        box(A, concrete, 0, 0, 0, a * cut, b, c); bars(a * cut, 0, a, b, 0.05); cage(2, [x, y, 0], [s, s, 1], 0.06, c + 0.9); person(A, a + 0.4, -0.35);
      } else if (el === 'column') {
        /* a = height, b × c the section */
        box(A, C.ground, -0.8, -0.8, -0.1, b + 1, c + 0.8, 0); box(A, concrete, 0, 0, 0, b, c, a * cut); cage(2, [0, 0, 0], [b, c, 1], a * cut, a + 0.5); person(A, b + 0.55, -0.1);
      } else {
        const Z = 1.2; box(A, C.ground, -0.5, -0.9, -0.1, a + 0.5, b + 0.7, 0); for (const x of [0, a - 0.3]) box(A, concrete, x, 0, 0, x + 0.3, b, Z); box(A, C.ply, 0.3, -0.03, Z - 0.03, a - 0.3, b + 0.03, Z); box(A, concrete, 0, 0, Z, a * cut, b, Z + c); cage(0, [0, 0, Z], [1, b, c], a * cut, a - 0.02); person(A, a * 0.5, -0.6);
      }
      return { A, text: L('مقطوعة من ناحية عشان يبان الحديد. شكل الحديد توضيحي، والتسليح الحقيقي من لوحات المهندس', 'Cut open on one side to show the steel. The bars are only for illustration; the real reinforcement is on the engineer’s drawings') };
    },
    plaster(m, p) { return room(m, (len, hei) => { const br = masonry(m.block ? 0.39 : 0.19, m.block ? 0.19 : 0.06, m.block, 0.2, 1), a = len * 0.72 * p, b = len * 0.86 * Math.min(1, p * 1.5); return (u, v) => { const e = 0.05 * Math.sin(v * 9) + 0.04 * Math.sin(v * 23 + 1); if (u < a + e) { const g = 0.97 + 0.05 * hash(Math.floor(u * 25), Math.floor(v * 25)); return [186 * g, 182 * g, 173 * g]; } const c = br(1, u, 0, v, u); if (u < b + e && p > 0) return hash(Math.floor(u * 45), Math.floor(v * 45)) > 0.3 ? [122, 119, 112] : c; return c; }; }, flat([176, 168, 152]), L('بالترتيب: محارة، وبعدها طرطشة، وبعدها الطوب', 'In order: plaster, then the spatter coat, then bare brick')); },
    tiles(m, p) {
      const cut = root.querySelector('[data-m3-cut]'), on = cut && cut.getAttribute('aria-pressed') === 'true', pale = [226, 220, 208], screed = [172, 168, 160];
      const text = on ? L('الملوّن بالبرتقالي هو البلاط اللي هيتقص', 'Orange tiles are the ones that will be cut') : L('البلاط مرسوم بمقاسه الحقيقي في المكان', 'Tiles are drawn at their real size in the room');
      if (m.wall) return room(Object.assign({}, m, { h: Math.max(m.h, 2.6) }), (len) => { const t = tiling(m, len, m.h, on); return (u, v) => (v < m.h && u < len * p * 1.001 ? t(u, v) : pale); }, flat([196, 190, 178]), text);
      const t = tiling(m, m.l, m.w, on); return room(Object.assign({}, m, { h: 1.1, doors: 0, windows: 0 }), () => () => pale, (a, x, y) => (y <= m.w * p * 1.001 ? t(x, y) : screed), text);
    },
  };
  /* a room with its near walls left out: paint(len, h) gives the surface of a wall, floor is the floor's */
  function room(m, paint, floor, text) {
    const A = [], T = 0.12, h = m.h, { l, w } = m, H = places(l, h, m.doors || 0, m.windows > 1 ? 1 : m.windows || 0), V = places(w, h, 0, Math.max(0, (m.windows || 0) - 1));
    box(A, (a, x, y, z) => (a === 2 && x >= 0 && y >= 0 && x <= l && y <= w ? floor(a, x, y, z) : C.con), -T, -T, -0.12, l + T, w + T, 0);
    const side = (id, len, holes) => { const s = paint(len, h); wall(len, h, holes, (a, z0, b, z1, k) => {
      const sh = (ax, x, y, z) => (ax === 2 || ax !== (id < 2 ? 1 : 0) ? [205, 199, 187] : k ? concrete(ax, x, y, z) : s(id < 2 ? x : y, z)), n = A.length;
      if (id === 0) box(A, sh, a, w, z0, b, w + T, z1); else if (id === 1) box(A, sh, a, -T, z0, b, 0, z1); else if (id === 2) box(A, sh, -T, a, z0, 0, b, z1); else box(A, sh, l, a, z0, l + T, b, z1);
      if (A.length > n) A[n].side = id;
    }); };
    side(0, l, H); side(1, l, H); side(2, w, V); side(3, w, V); person(A, l * 0.72, w * 0.45);
    return { A, text, room: true };
  }

  /* ---- drawing: parallel view, depth buffer, one sun with a shadow map ---- */
  const SUN = (() => { const v = [-0.45, -0.62, 0.9], l = Math.hypot(...v); return v.map((q) => q / l); })();
  const quad = (b, a, hi) => (a === 0 ? [[hi ? b[3] : b[0], b[1], b[2]], [hi ? b[3] : b[0], b[4], b[2]], [hi ? b[3] : b[0], b[4], b[5]], [hi ? b[3] : b[0], b[1], b[5]]] : a === 1 ? [[b[0], hi ? b[4] : b[1], b[2]], [b[3], hi ? b[4] : b[1], b[2]], [b[3], hi ? b[4] : b[1], b[5]], [b[0], hi ? b[4] : b[1], b[5]]] : [[b[0], b[1], b[5]], [b[3], b[1], b[5]], [b[3], b[4], b[5]], [b[0], b[4], b[5]]]);
  function scan(p, W, H, put) {
    const ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], az = p[1][2] - p[0][2], bx = p[3][0] - p[0][0], by = p[3][1] - p[0][1], bz = p[3][2] - p[0][2], det = ax * by - ay * bx; if (Math.abs(det) < 1e-6) return;
    const ys = p.map((q) => q[1]), lo = Math.max(0, Math.ceil(Math.min(...ys) - 0.5)), hi = Math.min(H - 1, Math.floor(Math.max(...ys) - 0.5)), du = by / det, dv = -ay / det, dz = du * az + dv * bz;
    for (let y = lo; y <= hi; y++) {
      const Y = y + 0.5; let s = 1e9, e = -1e9; for (let k = 0; k < 4; k++) { const m = p[k], n = p[(k + 1) & 3]; if ((m[1] <= Y) !== (n[1] <= Y)) { const X = m[0] + (Y - m[1]) / (n[1] - m[1]) * (n[0] - m[0]); if (X < s) s = X; if (X > e) e = X; } }
      s = Math.max(0, Math.ceil(s - 0.5)); e = Math.min(W - 1, Math.floor(e - 0.5)); if (e < s) continue;
      const X = s + 0.5 - p[0][0], V = Y - p[0][1]; let u = (X * by - V * bx) / det, v = (ax * V - ay * X) / det, z = p[0][2] + u * az + v * bz;
      for (let x = s; x <= e; x++) { put(y * W + x, z, u, v); u += du; v += dv; z += dz; }
    }
  }
  const SM = 900; let sun = null;
  function shadows(A) {
    const r = Math.hypot(SUN[0], SUN[1]), X = [SUN[1] / r, -SUN[0] / r, 0], Y = [X[1] * SUN[2], -X[0] * SUN[2], X[0] * SUN[1] - X[1] * SUN[0]], f = (x, y, z) => [X[0] * x + X[1] * y, Y[0] * x + Y[1] * y + Y[2] * z, SUN[0] * x + SUN[1] * y + SUN[2] * z];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; A.forEach((q) => { for (let k = 0; k < 8; k++) { const p = f(q[k & 1 ? 3 : 0], q[k & 2 ? 4 : 1], q[k & 4 ? 5 : 2]); a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); } });
    const s = (SM - 4) / Math.max(c - a, d - b), D = new Float32Array(SM * SM).fill(-1e9);
    A.forEach((q) => { for (let k = 0; k < 3; k++) scan(quad(q, k, SUN[k] > 0).map((v) => { const p = f(...v); return [(p[0] - a) * s + 2, (p[1] - b) * s + 2, p[2]]; }), SM, SM, (i, z) => { if (z > D[i]) D[i] = z; }); });
    const bias = 0.02 + 1.5 / s;
    return (x, y, z) => { const px1 = (X[0] * x + X[1] * y - a) * s + 2, py = (Y[0] * x + Y[1] * y + Y[2] * z - b) * s + 2, h = SUN[0] * x + SUN[1] * y + SUN[2] * z + bias; let n = 0; for (let k = 0; k < 4; k++) { const i = ((py + (k & 2 ? 0.7 : -0.7)) | 0) * SM + ((px1 + (k & 1 ? 0.7 : -0.7)) | 0); if (!(D[i] > h)) n++; } return n / 4; };
  }
  const view = { a: -0.62, e: 0.42 };
  let scene = null, progress = 1, raf = 0, timer = 0;
  function paint(fast) {
    const cw = stage.clientWidth, ch = stage.clientHeight; if (!cw || !scene) return;
    const ss = fast ? Math.min(1, 620 / cw) : Math.min(2, 1500 / cw), W = Math.round(cw * ss), H = Math.round(ch * ss), ca = Math.cos(view.a), sa = Math.sin(view.a), ce = Math.cos(view.e), se = Math.sin(view.e);
    const R = [ca, sa, 0], U = [-sa * se, ca * se, ce], N = [sa * ce, -ca * ce, se];
    /* inner faces only: a wall whose inside is turned away from the eye is left out */
    const A = scene.room ? scene.A.filter((b) => b.side === undefined || [-N[1], N[1], N[0], -N[0]][b.side] > 0.02) : scene.A;
    if (sun === null || sun.n !== A.length || sun.s !== scene) { sun = { f: shadows(A), n: A.length, s: scene }; }
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const P = (x, y, z) => [R[0] * x + R[1] * y, U[0] * x + U[1] * y + U[2] * z, N[0] * x + N[1] * y + N[2] * z];
    scene.fit.forEach((b) => { for (let k = 0; k < 8; k++) { const p = P(b[k & 1 ? 3 : 0], b[k & 2 ? 4 : 1], b[k & 4 ? 5 : 2]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } });
    const S = Math.min(W / (x1 - x0), H / (y1 - y0)) * 0.9, mx = W / 2 - (x0 + x1) / 2 * S, my = H / 2 + (y0 + y1) / 2 * S; px = 1 / S;
    const Z = new Float32Array(W * H).fill(-1e9), im = new ImageData(W, H), D = im.data, amb = [0.5, 0.56, 0.56];
    A.forEach((b) => { for (let k = 0; k < 3; k++) {
      if (Math.abs(N[k]) < 1e-3) continue; const hi = N[k] > 0, q = quad(b, k, hi); if (k === 2 && !hi) continue; const o = q[0], e1 = q[1].map((v, i) => v - o[i]), e2 = q[3].map((v, i) => v - o[i]), n = (hi ? 1 : -1) * SUN[k], sh = b[6], off = hi ? 0.012 : -0.012;
      scan(q.map((v) => { const p = P(...v); return [p[0] * S + mx, my - p[1] * S, p[2]]; }), W, H, (i, z, u, v) => {
        if (z <= Z[i]) return; Z[i] = z; const x = o[0] + u * e1[0] + v * e2[0], y = o[1] + u * e1[1] + v * e2[1], w = o[2] + u * e1[2] + v * e2[2], c = sh(k, x, y, w), l = amb[k] + (n > 0 ? 0.56 * n * sun.f(x + (k === 0 ? off : 0), y + (k === 1 ? off : 0), w + (k === 2 ? off : 0)) : 0), j = i * 4;
        D[j] = c[0] * l * 1.02; D[j + 1] = c[1] * l; D[j + 2] = c[2] * l * 0.97; D[j + 3] = 255;
      });
    } });
    cv.width = W; cv.height = H; ctx.putImageData(im, 0, 0);
  }
  const safe = (f) => { try { f(); } catch (e) { hide(); } };
  function build() { const m = form.matModel; if (!m) return; scene = SCENE[form.dataset.mat](m, progress); if (!scene.fit) { const full = progress === 1 ? scene : SCENE[form.dataset.mat](m, 1); scene.fit = full.A; } cap.textContent = scene.text; }
  const settle = () => { clearTimeout(timer); timer = setTimeout(() => safe(() => paint(false)), 140); };
  const quick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; safe(() => paint(true)); }); settle(); };
  let playing = 0;
  function play() {
    const mine = ++playing, t0 = performance.now(), T = 2600; if (calm) { progress = 1; safe(() => { build(); paint(false); }); return; }
    const step = (t) => { if (mine !== playing) return; progress = Math.min(1, Math.max(0.02, (t - t0) / T)); safe(() => { build(); paint(progress < 1); }); if (progress < 1 && !root.hidden) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  form.addEventListener('matmodel', () => { if (!seen) return; playing++; progress = 1; safe(build); quick(); });
  root.querySelector('[data-m3-play]').addEventListener('click', play);
  const cutBtn = root.querySelector('[data-m3-cut]'); if (cutBtn) cutBtn.addEventListener('click', () => { cutBtn.setAttribute('aria-pressed', cutBtn.getAttribute('aria-pressed') !== 'true'); playing++; progress = 1; safe(build); quick(); });
  let drag = null;
  cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, view.a, view.e]; cv.setPointerCapture(e.pointerId); stage.classList.add('touched'); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; view.a = drag[2] - (e.clientX - drag[0]) * 0.008; view.e = Math.max(0.12, Math.min(1.35, drag[3] + (e.clientY - drag[1]) * 0.006)); quick(); });
  ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => { drag = null; settle(); }));
  cv.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key]; if (!k) return; e.preventDefault(); stage.classList.add('touched'); view.a += k[0]; view.e = Math.max(0.12, Math.min(1.35, view.e + k[1])); quick(); });
  let seen = false; new ResizeObserver(() => { if (seen) quick(); }).observe(stage);
  new IntersectionObserver((es, ob) => { if (es.some((e) => e.isIntersecting)) { ob.disconnect(); seen = true; play(); } }, { threshold: 0.25 }).observe(stage);
})();
