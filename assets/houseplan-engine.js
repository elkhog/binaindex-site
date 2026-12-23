/* calculator-plan, part 1: lays rooms out by rules. No AI and no server: the browser tries thousands of arrangements and keeps the best ones.
   Every floor is two bands of rooms with a spine between them (a corridor or a living hall), so every room has a door on the way and an outside wall.
   Metres everywhere: x to the right along the street, y away from the street. */
(function () {
  'use strict';
  var FH = 3.1, ZP = 0.45;
  /* n: name · a: usual area · min: least length along the band · el: how much spare space it takes · key: 0 = near the street */
  var K = {
    living: { n: ['ريسبشن', 'Reception'], a: 26, min: 3.5, el: 1.8, key: 1 }, family: { n: ['معيشة', 'Family room'], a: 19, min: 3.2, el: 1.4, key: 4 }, dining: { n: ['سفرة', 'Dining'], a: 14, min: 2.8, el: 1, key: 2 },
    kitchen: { n: ['مطبخ', 'Kitchen'], a: 12, min: 2.4, el: 0.7, key: 3 }, master: { n: ['نوم رئيسية', 'Master bed'], a: 18, min: 3.2, el: 1.2, key: 8 }, bed: { n: ['غرفة نوم', 'Bedroom'], a: 14, min: 2.9, el: 1, key: 7 },
    guest: { n: ['غرفة ضيوف', 'Guest room'], a: 13, min: 2.9, el: 0.9, key: 5 }, office: { n: ['مكتب', 'Office'], a: 10, min: 2.5, el: 0.7, key: 2.5 }, maid: { n: ['غرفة شغالة', 'Maid room'], a: 7, min: 2, el: 0.3, key: 5.5 },
    garage: { n: ['جراج', 'Garage'], a: 19, min: 3.3, el: 0.4, key: 0 }, laundry: { n: ['غسيل', 'Laundry'], a: 5, min: 1.6, el: 0.2, key: 4.5 }, store: { n: ['مخزن', 'Store'], a: 4, min: 1.4, el: 0.2, key: 4.6 },
    bath: { n: ['حمام', 'Bathroom'], a: 5, min: 1.6, el: 0.2, key: 6 }, wc: { n: ['حمام ضيوف', 'Guest WC'], a: 3, min: 1.4, el: 0.1, key: 3.5 }, ens: { n: ['حمام خاص', 'En-suite'], a: 5, min: 1.6, el: 0.2 }, dress: { n: ['دريسنج', 'Dressing'], a: 4, min: 1.4, el: 0.2 },
    stair: { n: ['سلم', 'Stairs'], a: 11, min: 2.6, el: 0 }, lobby: { n: ['مدخل', 'Entrance'], a: 8, min: 1.9, el: 0 }, hall: { n: ['طرقة', 'Corridor'], a: 0 }, shaft: { n: ['منور', 'Shaft'], a: 3 }
  };
  var NAMES = { terrace: ['تراس', 'Terrace'], balcony: ['بلكونة', 'Balcony'] };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, rep = function (k, n) { var a = []; for (var i = 0; i < n; i++) a.push(k); return a; }, sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };

  /* ---------- 1. which room goes on which floor ---------- */
  function program(q) {
    var n = q.floors, F = [], i, beds = rep('master', q.master).concat(rep('bed', q.bed)), baths = q.bath;
    for (i = 0; i < n; i++) F.push([]);
    F[0] = rep('garage', q.garage).concat(rep('living', q.living), rep('dining', q.dining), rep('kitchen', q.kitchen), rep('office', q.office), rep('maid', q.maid), rep('laundry', q.laundry), rep('store', q.store));
    if (n === 1) { F[0] = F[0].concat(rep('family', q.family), beds, rep('bath', baths)); return F; }
    beds.forEach(function (k, j) { F[1 + j % (n - 1)].push(k); });
    for (i = 0; i < q.family; i++) F[i % 2 ? 0 : 1 + (i >> 1) % (n - 1)].push('family');
    var area = function (f) { return sum(f.map(function (k) { return K[k].a + (k === 'master' ? 6 : 0); })); }, avg = function () { return sum(F.slice(1).map(area)) / (n - 1); };
    /* bring the floors closer to the same size */
    for (var t = 0; t < 4; t++) {
      var gap = area(F[0]) - avg(), last = F[n - 1], b = last.lastIndexOf('bed');
      if (gap < -16 && b > -1 && F[n - 1].filter(function (k) { return k === 'bed' || k === 'master'; }).length > 1) { last.splice(b, 1); F[0].push('guest'); }
      else if (gap > 14 && F[0].indexOf('office') > -1) { F[0].splice(F[0].indexOf('office'), 1); F[1].push('office'); }
      else if (gap > 14 && F[0].indexOf('laundry') > -1) { F[0].splice(F[0].indexOf('laundry'), 1); F[1].push('laundry'); } else break;
    }
    /* a bathroom first for each floor with shared bedrooms, then downstairs, then the rest */
    var order = []; for (i = 1; i < n; i++) if (F[i].indexOf('bed') > -1) order.push(i); order.push(0); for (i = 1; i < n; i++) if (order.indexOf(i) < 0) order.push(i);
    for (i = 0; i < baths; i++) { var f = order[i % order.length]; F[f].push(f === 0 && F[0].indexOf('guest') < 0 && F[0].indexOf('maid') < 0 && F[0].indexOf('wc') < 0 ? 'wc' : 'bath'); }
    /* an upper floor with one or two rooms cannot fill the footprint of the house: add a sitting room, then a bedroom */
    var added = []; for (i = 1; i < n; i++) { var mains = function () { return F[i].filter(function (k) { return k !== 'bath' && k !== 'wc' && k !== 'store' && k !== 'laundry'; }); }; ['family', 'bed', 'office'].forEach(function (k) { if (mains().length < 3 && (k !== 'family' || F[i].indexOf('family') < 0)) { F[i].push(k); added.push(k); } }); if (F[i].indexOf('bath') < 0 && F[i].indexOf('bed') > -1) { F[i].push('bath'); added.push('bath'); } }
    F.added = added; return F;
  }

  /* ---------- 2. rooms → groups that stay together ---------- */
  /* a cell is one room { k }, or two small ones: { in: opens on the spine, out: on the outside wall, opens on its neighbour } */
  function groups(rooms, open) {
    var main = [], ins = [], lau = [], G = [];
    rooms.forEach(function (k) { if (k === 'bath' || k === 'wc' || k === 'store') ins.push(k); else if (k === 'laundry') lau.push(k); else main.push(k); });
    ins.sort(function (a, b) { return K[b].a - K[a].a; });
    main.forEach(function (k) { var g = [{ k: k }]; if (k === 'master') g.push({ in: ins.shift() || 'dress', out: 'ens' }); else if (k === 'kitchen' && lau.length && ins.length) { g.push({ in: ins.pop(), out: lau.pop() }); } G.push(g); });
    lau.forEach(function (k) { G.push([{ k: k }]); });
    ins.forEach(function (k) {
      if (k === 'store') { G.push([{ k: k }]); return; }
      var host = G.filter(function (g) { return g.length === 1 && (g[0].k === 'bed' || g[0].k === 'guest'); })[0];
      if (host && open) host.push({ in: k, out: 'dress' }); else G.push([{ in: k, out: open ? 'store' : 'shaft' }]);
    });
    return G;
  }
  var isStack = function (c) { return !!c.in; }, minLen = function (c, d) { return isStack(c) ? Math.max(K[c.in].min, c.out === 'shaft' ? 1.4 : K[c.out].min) : c.k === 'garage' && c.v ? 5 : K[c.k].min; };
  var want = function (c, d) { return isStack(c) ? clamp((K[c.in].a + K[c.out].a) / d, minLen(c), 2.7) : c.k === 'stair' || c.k === 'lobby' ? K[c.k].min : clamp(K[c.k].a / d, minLen(c), 9); };
  var elas = function (c) { return isStack(c) ? 0.15 : K[c.k].el; };
  /* lengths of the cells of one band, so that they fill it exactly; null if they cannot */
  function fill(cells, L, d) {
    var len = cells.map(function (c) { return want(c, d); }), free = L - sum(len), i, t, w;
    if (!cells.length) return null;
    if (free > 0) { w = sum(cells.map(elas)); if (!w) return free < 0.05 ? len : null; return len.map(function (l, i) { return l + free * elas(cells[i]) / w; }); }
    for (t = 0; t < 8 && free < -0.001; t++) {
      var room = len.map(function (l, i) { return Math.max(0, l - minLen(cells[i])); }); w = sum(room); if (w < -free - 0.001) return null;
      len = len.map(function (l, i) { return l + free * room[i] / w; }); free = L - sum(len);
    }
    return len;
  }

  /* ---------- 3. search ---------- */
  function judge(cells, len, d) { /* 0 = every room has its usual size and a good shape */
    var s = 0;
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i], l = len[i]; if (isStack(c)) { s += l > 2.8 ? 0.4 : 0; continue; } if (c.k === 'stair' || c.k === 'lobby') continue;
      var a = l * d, q = Math.log(a / K[c.k].a), r = Math.max(l, d) / Math.min(l, d);
      s += q * q * (q < 0 ? 2.2 : 0.8) + (r > 1.7 ? (r - 1.7) * (c.k === 'laundry' || c.k === 'store' ? 0.25 : 0.9) : 0);
      if (c.k === 'garage') { var cl = c.v ? l : d, cw = c.v ? d : l; if (cl < 5) s += 6; if (cw < 3) s += 6; }
    }
    return s;
  }
  function floorBest(rooms, S, level, floors, seedOrder) {
    var spineK = 'hall', list = rooms.slice(), V = S.dir === 'V';
    if (S.wide) { var i = list.indexOf('family'); if (i < 0) i = K.living.own ? -1 : list.indexOf('living'); if (i < 0) spineK = 'family'; else spineK = list.splice(i, 1)[0]; }
    var G = groups(list, S.open), n = G.length, best = null; if (n < 2 || n > 11) return null;
    G.forEach(function (g) { g.forEach(function (c) { if (c.k === 'garage') c.v = V; }); });
    var fixed = []; if (floors > 1) fixed.push({ k: 'stair', fix: 1 }); if (!V && level === 0) fixed.push({ k: 'lobby', fix: 1 });
    var key = function (g) { return g[0].k ? K[g[0].k].key : K[g[0].in].key; }, idx = G.map(function (_, i) { return i; }).sort(function (a, b) { return key(G[a]) - key(G[b]); });
    for (var m = 0; m < 1 << n; m++) for (var flip = 0; flip < 2; flip++) {
      var b1 = fixed.slice(), b2 = [], pen = 0;
      for (var j = 0; j < n; j++) {
        var g = G[idx[j]], one = m >> j & 1, b = one ? b1 : b2, k = g[0].k || g[0].in;
        if (g.length > 1 && (flip ? b.length > (one ? fixed.length : 0) : false)) b.push(g[1], g[0]); else b.push.apply(b, g);
        if (!V && level === 0) { if (one && (k === 'bed' || k === 'master')) pen += 0.35; if (!one && k === 'living') pen += 0.5; if (k === 'garage' && !one) pen += 500; }
        if (V && k === 'garage' && b.indexOf(g[0]) > 0) pen += 500;
      }
      var l1 = fill(b1, S.L, S.d1); if (!l1) continue; var l2 = fill(b2, S.L, S.d2); if (!l2) continue;
      var s = pen + judge(b1, l1, S.d1) + judge(b2, l2, S.d2); if (best && s >= best.s) continue;
      /* kitchen and dining close to each other */
      var at = function (q) { var p = 0, r = null; b1.forEach(function (c, i) { if (c.k === q) r = [p + l1[i] / 2, 0]; p += l1[i]; }); p = 0; b2.forEach(function (c, i) { if (c.k === q) r = [p + l2[i] / 2, 1]; p += l2[i]; }); return r; };
      var kt = at('kitchen'), dn = at('dining') || at('living'); if (kt && dn) s += 0.05 * Math.max(0, Math.abs(kt[0] - dn[0]) - 3);
      if (!best || s < best.s) best = { s: s, spine: spineK, b1: b1.map(function (c, i) { return Object.assign({}, c, { len: l1[i] }); }), b2: b2.map(function (c, i) { return Object.assign({}, c, { len: l2[i] }); }) };
    }
    if (best && S.wide) { var ha = S.c * S.L, w = Math.log(ha / (spineK === 'living' ? 30 : 26)); best.s += w * w * 1.6 + (list.length === rooms.length ? 0.6 : 0); }
    return best;
  }
  /* q: { area (all floors), floors, open: free on 4 sides, maxW: widest front, master, bed, living, family, dining, kitchen, bath, office, laundry, store, maid, garage, terrace, balcony } → up to 6 plans, best first */
  function generate(q) {
    var A = q.area / q.floors, prog = program(q), found = [], open = q.open !== false;
    [['V', 1.3, 0], ['H', 1.3, 0], ['V', 3.6, 1], ['V', 4.4, 1], ['H', 3.8, 1]].forEach(function (m) {
      if (!open && (m[0] === 'V' || m[2])) return;
      [0.62, 0.75, 0.88, 1, 1.15, 1.35, 1.6].forEach(function (r) {
        var front = Math.sqrt(A * r), deep = A / front; if (q.maxW && front > q.maxW + 0.01) return;
        var W = m[0] === 'V' ? front : deep, L = m[0] === 'V' ? deep : front, rest = W - m[1]; if (L < 6) return;
        [0.42, 0.5, 0.58].forEach(function (sh) {
          var d1 = rest * sh, d2 = rest - d1; if (Math.min(d1, d2) < 2.8 || Math.max(d1, d2) > 6.4) return;
          var S = { dir: m[0], c: m[1], wide: !!m[2], open: open, L: L, d1: d1, d2: d2 }, s = 0, fl = [];
          for (var i = 0; i < prog.length; i++) { var b = floorBest(prog[i], S, i, q.floors); if (!b) return; s += b.s; fl.push(b); }
          found.push({ S: S, s: s / prog.length + Math.abs(Math.log(r)) * 0.25, floors: fl, r: r, fam: m[0] + m[2] });
        });
      });
    });
    found = found.filter(function (p) { return p.s < 100; }).sort(function (a, b) { return a.s - b.s; });
    if (!found.length) return [];
    var out = [], sig = {}, push = function (p) { var k = p.fam + Math.round(Math.log(p.r) * 4); if (sig[k] || out.length > 5) return; sig[k] = 1; out.push(p); };
    ['V0', 'H0', 'V1', 'H1'].map(function (f) { return found.filter(function (p) { return p.fam === f; })[0]; }).filter(function (p) { return p && p.s < found[0].s + 2.5; }).sort(function (a, b) { return a.s - b.s; }).forEach(push);
    found.forEach(function (p) { if (p.s < found[0].s + 2) push(p); });
    return out.map(function (p, i) { return { q: q, added: prog.added || [], dir: p.S.dir, c: p.S.c, wide: p.S.wide, L: p.S.L, d1: p.S.d1, d2: p.S.d2, mirror: i % 2 === 1, floors: p.floors.map(function (f) { return { spine: f.spine, b1: f.b1, b2: f.b2 }; }), s: p.s }; });
  }

  /* ---------- 4. plan → rooms, doors, windows, walls ---------- */
  var WIN = { living: [0.62, 3.6, 0.05], family: [0.62, 3.4, 0.05], dining: [0.6, 2.4, 0.5], bed: [0.5, 2, 0.6], master: [0.5, 2.2, 0.6], guest: [0.5, 2, 0.6], office: [0.5, 1.8, 0.8], kitchen: [0.45, 1.6, 1.1], maid: [0.4, 1.1, 0.9], laundry: [0.4, 0.9, 1.4], store: [0.4, 0.7, 1.6], bath: [0.4, 0.7, 1.6], wc: [0.4, 0.6, 1.6], ens: [0.4, 0.8, 1.6], dress: [0.4, 0.7, 1.6], stair: [0.35, 1.1, 1.2], hall: [0.7, 1.1, 0.9] };
  var WIDE = { living: 2.2, family: 1.9, dining: 1.6, hall: 1.2 };
  function build(p) {
    var V = p.dir === 'V', T = p.d1 + p.c + p.d2, W = V ? T : p.L, H = V ? p.L : T, open = p.q.open !== false, fl = [];
    var R = function (s0, s1, t0, t1) { var r = V ? { x0: t0, x1: t1, y0: s0, y1: s1 } : { x0: s0, x1: s1, y0: t0, y1: t1 }; if (p.mirror) { var a = W - r.x1; r.x1 = W - r.x0; r.x0 = a; } return r; };
    p.floors.forEach(function (F, l) {
      var rooms = [], doors = [], id = 0;
      var add = function (k, s0, s1, t0, t1, m) { var r = R(s0, s1, t0, t1); r.k = k; r.id = id++; for (var i in m) r[i] = m[i]; rooms.push(r); return r; };
      /* s, t: middle of the opening; along: the wall runs along the spine */
      var door = function (s, t, w, along, into, open) { var x = V ? t : s, y = V ? s : t, hor = V ? !along : along; if (p.mirror) x = W - x; doors.push({ x: x, y: y, w: w, hor: hor, open: open, r: into }); };
      var sp = add(F.spine, 0, p.L, p.d1, p.d1 + p.c, { spine: 1 });
      [[F.b1, 0], [F.b2, 1]].forEach(function (z) {
        var cells = z[0], two = z[1], t0 = two ? p.d1 + p.c : 0, t1 = two ? T : p.d1, edge = two ? t0 : t1, s = 0, spots = [];
        cells.forEach(function (c, i) {
          var e = s + c.len, ref = { band: two, i: i, fix: c.fix }, r;
          if (isStack(c)) {
            var d = t1 - t0, di = c.out === 'shaft' ? Math.min(2.6, d - 1) : clamp(K[c.in].a / c.len, 1.5, d - 1.7), mid = two ? t0 + di : t1 - di;
            r = add(c.in, s, e, two ? t0 : mid, two ? mid : t1, Object.assign({ part: 'in' }, ref));
            var o = add(c.out, s, e, two ? mid : t0, two ? t1 : mid, Object.assign({ part: 'out' }, ref));
            if (c.in !== 'dress') door(s + c.len / 2, edge, 0.8, true, r);
            /* the outer room opens on the neighbour it belongs to */
            var good = { ens: ['master', 'bed', 'guest'], dress: ['bed', 'guest', 'master'], laundry: ['kitchen'], store: ['kitchen'] }[c.out] || [], nb = [i - 1, i + 1].filter(function (j) { return cells[j] && cells[j].k && cells[j].k !== 'stair' && cells[j].k !== 'garage'; });
            nb.sort(function (a, b) { var g = function (j) { var v = good.indexOf(cells[j].k); return v < 0 ? 9 : v; }; return g(a) - g(b); });
            if (c.out !== 'shaft') { var sd = nb.length ? (nb[0] < i ? s : e) : null; if (sd != null) { door(sd, (two ? (mid + t1) : (t0 + mid)) / 2, 0.8, false, o); if (c.in === 'dress') door(sd, two ? t0 + di / 2 : t1 - di / 2, 0.8, false, r); } else door(s + c.len / 2, mid, 0.8, true, o); }
          } else {
            r = add(c.k, s, e, t0, t1, ref);
            if (c.k === 'garage') door(e - 0.8, edge, 0.9, true, r);
            else if (WIDE[c.k] || c.k === 'lobby' || c.k === 'stair') door((s + e) / 2, edge, Math.min(c.len - 0.5, WIDE[c.k] || (c.k === 'lobby' ? 1.4 : 1.1)), true, r, 1);
            else { var near = s + 0.7, far = e - 0.7; door(two ? near : far, edge, 0.9, true, r); }
          }
          s = e;
        });
      });
      /* windows and the front door */
      var op = [];
      var put = function (side, r, w, m) { var c = side === 'F' || side === 'B' ? (r.x0 + r.x1) / 2 : (r.y0 + r.y1) / 2, q = WIN[r.k]; op.push(Object.assign({ s: side, c: c, w: w, sill: q ? q[2] : 0.6, head: q && q[2] > 1.3 ? 2.3 : 2.5, room: r }, m)); };
      var ent = l === 0 ? rooms.filter(function (r) { return V ? r.spine : r.k === 'lobby'; })[0] : null;
      rooms.forEach(function (r) {
        var q = WIN[r.k], w = r.x1 - r.x0, d = r.y1 - r.y0; r.win = 0;
        if (r === ent) { var ww = V && w > 3 ? 1.4 : Math.min(1.5, w - 0.4), at = V && w > 3 ? (p.mirror ? r.x1 - 1 : r.x0 + 1) : (r.x0 + r.x1) / 2; op.push({ s: 'F', c: at, w: ww, sill: 0, head: 2.5, door: 1, room: r }); r.win = 1; if (w > 3) op.push({ s: 'F', c: p.mirror ? r.x0 + (w - 1.7) / 2 : r.x1 - (w - 1.7) / 2, w: Math.min(2.2, w - 2.3), sill: 0.6, head: 2.5, room: r }); }
        else if (r.k === 'garage' && r.y0 < 0.01) { op.push({ s: 'F', c: (r.x0 + r.x1) / 2, w: Math.min(3, w - 0.5), sill: 0, head: 2.4, gar: 1, room: r }); r.win = 1; }
        else if (q && r.y0 < 0.01) { put('F', r, Math.min(q[1], w * q[0])); r.win = 1; }
        if (!q) return;
        if (r.y1 > H - 0.01) { put('B', r, Math.min(q[1], w * q[0])); r.win = 1; }
        if (open && !r.spine) {
          if (r.x0 < 0.01 && (!r.win || d > 3 && q[2] < 1)) { put('L', r, Math.min(q[1], d * q[0]) * (r.win ? 0.7 : 1), { sill: Math.max(q[2], 0.5) }); r.win = 1; }
          if (r.x1 > W - 0.01 && (!r.win || d > 3 && q[2] < 1)) { put('R', r, Math.min(q[1], d * q[0]) * (r.win ? 0.7 : 1), { sill: Math.max(q[2], 0.5) }); r.win = 1; }
        }
        if (open && r.spine && !V) { put('L', r, Math.min(q[1], d * 0.6), { sill: 0.6 }); put('R', r, Math.min(q[1], d * 0.6), { sill: 0.6 }); r.win = 1; }
      });
      fl.push({ rooms: rooms, doors: doors, op: op, walls: walls(rooms, doors, op, W, H), ent: ent });
      rooms.forEach(function (r) { r.items = furnish(r, doors, op, W, H); });
    });
    /* outside: a terrace behind the house, a balcony over the street */
    var out = [], bal = [];
    if (p.q.terrace) { var back = fl[0].rooms.filter(function (r) { return r.y1 > H - 0.01 && r.x1 - r.x0 > 2; }).sort(function (a, b) { var g = function (r) { return ({ living: 0, family: 1, dining: 2, hall: 3, kitchen: 4 }[r.k] || 0) + (r.k in { living: 1, family: 1, dining: 1, hall: 1, kitchen: 1 } ? 0 : 6); }; return g(a) - g(b); })[0]; if (back) out.push({ l: 0, k: 'terrace', x0: back.x0, x1: Math.max(back.x1, back.x0 + 3), y0: H, y1: H + 2.6 }); }
    if (p.q.balcony) for (var l = 1; l < fl.length; l++) { var c = fl[l].rooms.filter(function (r) { return r.y0 < 0.01 && r.win && r.x1 - r.x0 > 2.4 && r.k !== 'stair'; }).sort(function (a, b) { return (b.x1 - b.x0) - (a.x1 - a.x0); })[0]; if (c) { bal.push({ l: l, x0: c.x0 + 0.2, x1: c.x1 - 0.2, d: 1.3 }); fl[l].op.forEach(function (o) { if (o.room === c && o.s === 'F') { o.sill = 0.05; } }); out.push({ l: l, k: 'balcony', x0: c.x0 + 0.2, x1: c.x1 - 0.2, y0: -1.3, y1: 0 }); } }
    return { p: p, W: W, H: H, floors: fl, out: out, bal: bal, area: W * H };
  }
  /* walls: every edge between rooms once, with the openings taken out */
  function walls(rooms, doors, op, W, H) {
    var lines = {}, out = [];
    rooms.forEach(function (r) { [[1, r.y0, r.x0, r.x1], [1, r.y1, r.x0, r.x1], [0, r.x0, r.y0, r.y1], [0, r.x1, r.y0, r.y1]].forEach(function (e) { var k = e[0] + ':' + e[1].toFixed(2); (lines[k] = lines[k] || { hor: e[0], at: e[1], s: [] }).s.push([e[2], e[3]]); }); });
    for (var k in lines) {
      var g = lines[k], m = [], ext = g.at < 0.01 || g.at > (g.hor ? H : W) - 0.01;
      g.s.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (s) { var z = m[m.length - 1]; if (z && s[0] < z[1] + 0.02) z[1] = Math.max(z[1], s[1]); else m.push(s.slice()); });
      var cut = [];
      doors.forEach(function (d) { if (!!d.hor === !!g.hor && Math.abs((d.hor ? d.y : d.x) - g.at) < 0.02) { var c = d.hor ? d.x : d.y; cut.push({ a: c - d.w / 2, b: c + d.w / 2, t: d.open ? 'gap' : 'door' }); } });
      op.forEach(function (o) { var hor = o.s === 'F' || o.s === 'B', at = o.s === 'F' || o.s === 'L' ? 0 : hor ? H : W; if (!!g.hor === hor && Math.abs(at - g.at) < 0.02) cut.push({ a: o.c - o.w / 2, b: o.c + o.w / 2, t: o.door ? 'front' : o.gar ? 'gar' : 'win', sill: o.sill }); });
      cut.sort(function (a, b) { return a.a - b.a; });
      m.forEach(function (s) {
        var x = s[0]; cut.forEach(function (c) { if (c.a < s[0] - 0.01 || c.b > s[1] + 0.01) return; if (c.a > x) out.push({ hor: g.hor, at: g.at, a: x, b: c.a, ext: ext }); out.push({ hor: g.hor, at: g.at, a: c.a, b: c.b, ext: ext, t: c.t, sill: c.sill }); x = c.b; });
        if (s[1] > x + 0.01) out.push({ hor: g.hor, at: g.at, a: x, b: s[1], ext: ext });
      });
    }
    return out;
  }

  /* ---------- 5. furniture ---------- */
  /* an item: { t: kind, x0, y0, x1, y1, f: the side it faces (0 = +y, 1 = +x, 2 = -y, 3 = -x) } */
  function furnish(r, doors, op, W, H) {
    var x0 = r.x0 + (r.x0 < 0.01 ? 0.25 : 0.08), x1 = r.x1 - (r.x1 > W - 0.01 ? 0.25 : 0.08), y0 = r.y0 + (r.y0 < 0.01 ? 0.25 : 0.08), y1 = r.y1 - (r.y1 > H - 0.01 ? 0.25 : 0.08), w = x1 - x0, d = y1 - y0, out = [], block = [], busy = [0, 0, 0, 0], glass = [0, 0, 0, 0];
    /* walls: 0 = low y (faces +y), 1 = low x, 2 = high y, 3 = high x */
    doors.forEach(function (o) {
      var h = o.w / 2 + 0.05, z = o.open || r.k === 'ens' || r.k === 'wc' || r.k === 'bath' ? 0.65 : 0.9, e = 0.12;
      if (o.hor && o.x > r.x0 && o.x < r.x1) { if (Math.abs(o.y - r.y0) < e) { busy[0] = 1; block.push([o.x - h, y0 - 1, o.x + h, y0 + z]); } if (Math.abs(o.y - r.y1) < e) { busy[2] = 1; block.push([o.x - h, y1 - z, o.x + h, y1 + 1]); } }
      if (!o.hor && o.y > r.y0 && o.y < r.y1) { if (Math.abs(o.x - r.x0) < e) { busy[1] = 1; block.push([x0 - 1, o.y - h, x0 + z, o.y + h]); } if (Math.abs(o.x - r.x1) < e) { busy[3] = 1; block.push([x1 - z, o.y - h, x1 + 1, o.y + h]); } }
    });
    op.forEach(function (o) { if (o.room !== r) return; var i = { F: 0, L: 1, B: 2, R: 3 }[o.s]; glass[i] = o.sill < 0.3 || o.door ? 2 : 1; if (o.door) block.push([o.c - 0.8, y0 - 1, o.c + 0.8, y0 + 1.3]); });
    var hit = function (a) { return a[0] < x0 - 0.01 || a[1] < y0 - 0.01 || a[2] > x1 + 0.01 || a[3] > y1 + 0.01 || block.concat(out.filter(function (o) { return o.t !== 'rug'; }).map(function (o) { return [o.x0, o.y0, o.x1, o.y1]; })).some(function (b) { return a[0] < b[2] - 0.02 && a[2] > b[0] + 0.02 && a[1] < b[3] - 0.02 && a[3] > b[1] + 0.02; }); };
    var spot = function (i, a, l, dp, off) { off = off || 0; return i === 0 ? [a, y0 + off, a + l, y0 + off + dp] : i === 2 ? [a, y1 - off - dp, a + l, y1 - off] : i === 1 ? [x0 + off, a, x0 + off + dp, a + l] : [x1 - off - dp, a, x1 - off, a + l]; };
    var push = function (t, a, f, m) { var o = { t: t, x0: a[0], y0: a[1], x1: a[2], y1: a[3], f: f }; for (var i in m) o[i] = m[i]; out.push(o); return o; };
    /* against a wall: tries the walls in turn, in the middle and in the corners */
    var wall = function (t, l, dp, order, mids, m) {
      for (var j = 0; j < order.length; j++) { var i = order[j], lo = i % 2 ? y0 : x0, hi = i % 2 ? y1 : x1; if (hi - lo < l - 0.001) continue; var c = [(lo + hi - l) / 2, lo, hi - l]; if (mids === 0) c = [lo, hi - l, c[0]]; for (var q = 0; q < c.length; q++) { var a = spot(i, c[q], l, dp); if (!hit(a)) return push(t, a, i, m); } }
      return null;
    };
    var by = function (f) { return [0, 1, 2, 3].sort(function (a, b) { return f(a) - f(b) || a - b; }); };
    var quiet = by(function (i) { return busy[i] * 4 + glass[i]; }), solid = by(function (i) { return glass[i] * 4 + busy[i]; }), opp = function (i) { return (i + 2) % 4; };
    var sit = function () { /* sofa, table, armchairs, television */
      var big = Math.max(w, d) > 4.2 && Math.min(w, d) > 3, s = wall('sofa', big ? 2.5 : 2, 0.9, quiet) || wall('sofa', 1.7, 0.85, quiet, 0); if (!s) return;
      var i = s.f, v = i % 2, cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2, sg = i < 2 ? 1 : -1, tc = v ? [cx + sg * 1.25, cy] : [cx, cy + sg * 1.25], tb = [tc[0] - (v ? 0.28 : 0.5), tc[1] - (v ? 0.5 : 0.28), tc[0] + (v ? 0.28 : 0.5), tc[1] + (v ? 0.5 : 0.28)];
      if (!hit(tb)) { push('rug', [Math.max(x0, tb[0] - 0.7), Math.max(y0, tb[1] - 0.6), Math.min(x1, tb[2] + 0.7), Math.min(y1, tb[3] + 0.6)], i); push('table', tb, i); }
      [-1, 1].forEach(function (g) { var a = v ? [tc[0] - 0.4, tc[1] + g * 1.25 - 0.4, tc[0] + 0.4, tc[1] + g * 1.25 + 0.4] : [tc[0] + g * 1.25 - 0.4, tc[1] - 0.4, tc[0] + g * 1.25 + 0.4, tc[1] + 0.4]; if (!hit(a)) push('chair', a, v ? (g > 0 ? 2 : 0) : (g > 0 ? 3 : 1)); });
      wall('tv', 1.6, 0.4, [opp(i)]); wall('plant', 0.45, 0.45, solid, 0);
    };
    var eat = function (cx, cy) { var v = d > w, n = Math.max(w, d) > 3.8 ? 1.9 : 1.4, a = v ? [cx - 0.45, cy - n / 2, cx + 0.45, cy + n / 2] : [cx - n / 2, cy - 0.45, cx + n / 2, cy + 0.45], b = [a[0] - (v ? 0.5 : 0), a[1] - (v ? 0 : 0.5), a[2] + (v ? 0.5 : 0), a[3] + (v ? 0 : 0.5)]; if (!hit(b)) push('dine', b, v ? 1 : 0); };
    var around = function () { /* a majlis: seats along the walls, tables and a carpet in the middle */
      quiet.forEach(function (i) { var hi = i % 2 ? y1 : x1, a = i % 2 ? y0 : x0; while (a + 1.7 <= hi + 0.01) { var l = Math.min(2.4, hi - a), s = spot(i, a, l, 0.8); if (l >= 1.7 && !hit(s)) { push('sofa', s, i); a += l + 0.06; } else a += 0.1; } });
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, v = d > w, n = Math.max(w, d) > 6 ? 2 : 1; if (Math.min(w, d) < 3) return; push('rug', [x0 + 1.05, y0 + 1.05, x1 - 1.05, y1 - 1.05], 0);
      for (var j = 0; j < n; j++) { var g = n > 1 ? (j ? 1 : -1) * Math.max(w, d) * 0.17 : 0, tx = cx + (v ? 0 : g), ty = cy + (v ? g : 0), t = v ? [tx - 0.3, ty - 0.6, tx + 0.3, ty + 0.6] : [tx - 0.6, ty - 0.3, tx + 0.6, ty + 0.3]; if (!hit(t)) push('table', t, v ? 1 : 0); }
    };
    switch (r.k) {
      case 'living': case 'family':
        if (r.k === 'living' && K.living.own && !r.spine) { around(); break; }
        if (r.spine) { var y0b = y0, y1b = y1, x1b = x1, x0b = x0; if (d > w) { y0 = r.ent || r.y0 < 0.01 ? Math.max(y0, y1 - Math.max(4.6, d * 0.55)) : y0; d = y1 - y0; } sit(); y0 = y0b; d = y1 - y0; if (d > 9 && w > 3) wall('console', 1.2, 0.35, [1, 3]); break; }
        sit(); break;
      case 'dining': eat((x0 + x1) / 2, (y0 + y1) / 2); wall('console', 1.4, 0.4, solid); break;
      case 'master': case 'bed': case 'guest':
        var bw = r.k === 'master' ? 1.9 : Math.min(w, d) > 3.1 && w * d > 12 ? 1.6 : 1.2, b = wall('bed', bw + 1, 2.05, quiet, 1, { bw: bw }) || wall('bed', bw + 0.45, 2.05, quiet, 0, { bw: bw }) || wall('bed', 1.1, 2, quiet, 0, { bw: 1.1 });
        wall('robe', 2.2, 0.6, solid, 0) || wall('robe', 1.6, 0.6, solid, 0) || wall('robe', 1.1, 0.6, solid, 0); if (w * d > 13) wall('desk', 1.1, 0.5, quiet, 0); break;
      case 'office': wall('desk', 1.5, 0.7, quiet); wall('shelf', 1.6, 0.35, solid, 0); wall('chair', 0.8, 0.8, solid, 0); break;
      case 'maid': wall('bed', 1, 2, quiet, 0, { bw: 1 }); wall('robe', 1, 0.55, solid, 0); break;
      case 'kitchen':
        var g = by(function (i) { return busy[i] * 4 - glass[i]; }), i0 = g[0], full = i0 % 2 ? d : w; wall('counter', full, 0.6, [i0], 1, { sink: 1 });
        var i1 = [(i0 + 1) % 4, (i0 + 3) % 4].sort(function (a, b) { return busy[a] - busy[b]; }); for (var z = 0; z < 2; z++) { var side = i1[z] % 2 ? d : w, ln = Math.min(side - 0.6, 2.6); while (ln > 1) { if (wall('counter', ln, 0.6, [i1[z]], 0, { hob: 1 })) { z = 2; break; } ln -= 0.4; } }
        wall('fridge', 0.7, 0.7, solid, 0); if (Math.min(w, d) > 3.3) { var c0 = [(x0 + x1) / 2 - 0.6, (y0 + y1) / 2 - 0.4, (x0 + x1) / 2 + 0.6, (y0 + y1) / 2 + 0.4]; if (!hit([c0[0] - 0.5, c0[1] - 0.5, c0[2] + 0.5, c0[3] + 0.5])) push('island', c0, 0); } break;
      case 'bath': case 'ens': case 'wc':
        if (r.k !== 'wc') wall('tub', 1.6, 0.75, quiet, 0) || wall('shower', 0.9, 0.9, quiet, 0) || wall('shower', 0.8, 0.8, quiet, 0);
        wall('toilet', 0.4, 0.65, quiet, 0) || wall('toilet', 0.4, 0.65, quiet, 1); wall('basin', 0.7, 0.45, quiet, 0) || wall('basin', 0.5, 0.4, [0, 1, 2, 3], 0); break;
      case 'laundry': wall('washer', 1.25, 0.62, quiet, 0) || wall('washer', 0.62, 0.62, quiet, 0); wall('shelf', 1, 0.35, solid, 0); break;
      case 'store': wall('shelf', Math.max(w, d) - 0.1, 0.4, quiet, 0) || wall('shelf', 1, 0.4, quiet, 0); break;
      case 'dress': wall('robe', Math.max(w, d) - 0.1, 0.55, quiet, 0) || wall('robe', 1, 0.55, quiet, 0); break;
      case 'garage': var cx = (x0 + x1) / 2, cy = Math.min(y1 - 2.3, y0 + 2.6); push('car', [cx - 0.9, cy - 2.2, cx + 0.9, cy + 2.2], 0); break;
      case 'stair': push('steps', [x0, y0, x1, y1], d > w ? 0 : 1); break;
      case 'lobby': wall('console', 1.1, 0.35, solid); break;
    }
    return out;
  }

  /* ---------- 6. the same house for the picture tracer (landhouse-draw.js) ---------- */
  function house(B, o) {
    var q = B.p.q, n = B.floors.length, open = q.open !== false, m = open ? { s: 2.5, f: 3.2, b: 3 } : { s: 0, f: 1.6, b: 2 };
    var f = { x: m.s, y: m.f, w: B.W, d: B.H, side: m.s, front: m.f, back: m.b, open: open, ok: !(o.lw && o.lw < B.W - 0.05) && !(o.ld && o.ld < B.H - 0.05), two: false }, oo = Object.assign({ floors: n, type: open ? 'villa' : 'flat', lw: B.W + 2 * m.s, ld: B.H + m.f + m.b, cover: 0.6 }, o);
    if (o.lw) { f.x = Math.max(0, (o.lw - B.W) / 2); f.side = f.x; } if (o.ld) { f.y = Math.max(0, (o.ld - B.H) * 0.5); f.front = f.y; f.back = Math.max(0, o.ld - B.H - f.y); }
    var e = B.floors[0].op.filter(function (p) { return p.door; })[0], H = ZP + n * FH;
    return { o: oo, f: f, floors: B.floors, bal: B.bal.map(function (b) { return { l: b.l, x0: b.x0, x1: b.x1, d: Math.max(0.5, Math.min(b.d, f.front - 0.3)) }; }), H: H, top: H + 0.95, area: B.area, ent: { x0: e.c - 1.35, x1: e.c + 1.35, c: e.c }, plan: B };
  }

  /* ---------- 7. changes by hand ---------- */
  var cellsOf = function (p, l, band) { return p.floors[l][band ? 'b2' : 'b1']; };
  /* moves the wall after cell i by v metres along the band */
  function slide(p, l, band, i, v) { var c = cellsOf(p, l, band), a = c[i], b = c[i + 1]; if (!a || !b || a.fix || b.fix) return 0; v = clamp(v, minLen(a) - a.len, b.len - minLen(b)); a.len += v; b.len -= v; return v; }
  function swap(p, l, A, B) {
    var a = cellsOf(p, l, A.band), b = cellsOf(p, l, B.band), x = a[A.i], y = b[B.i]; if (!x || !y || x.fix || y.fix) return false;
    if (A.band === B.band) { a[A.i] = y; a[B.i] = x; return true; }
    var lx = x.len, ly = y.len; a[A.i] = Object.assign({}, y, { len: lx }); b[B.i] = Object.assign({}, x, { len: ly }); return true;
  }
  function setKind(p, l, r, k) { var c = cellsOf(p, l, r.band)[r.i]; if (!c || c.fix) return false; if (r.part) c[r.part] = k; else c.k = k; return true; }
  /* other room names and usual sizes, for a page about another country */
  function local(o) { Object.keys(o.n).forEach(function (k) { if (K[k]) K[k].n = o.n[k]; else NAMES[k] = o.n[k]; }); Object.keys(o.k).forEach(function (k) { Object.assign(K[k], o.k[k]); }); }
  /* a plan written into an address by houseplan.js (pack) → { plan, looks }, or null when it is not one */
  function unpack(t) {
    try {
      var j = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))), n = function (v) { v = Number(v); if (!(v >= 0 && v < 60)) throw 0; return v; }, c = function (a) { return a.slice(0, 20).map(function (c) { [c[0], c[1], c[2]].forEach(function (k) { if (k && !Object.prototype.hasOwnProperty.call(K, k)) throw 0; }); var o = { len: n(c[3]) }; if (c[0]) o.k = c[0]; if (c[1]) { o.in = c[1]; o.out = c[2]; } if (c[4]) o.fix = 1; return o; }); };
      if (j.v !== 1 || !j.f.length || j.f.length > 3) return null;
      var p = { q: { open: !!j.q[0], terrace: j.q[1] ? 1 : 0, balcony: j.q[2] ? 1 : 0, floors: j.f.length }, dir: j.d === 'V' ? 'V' : 'H', c: n(j.c), wide: !!j.w, L: n(j.L), d1: n(j.a), d2: n(j.b), mirror: !!j.m, floors: j.f.map(function (f) { if (!Object.prototype.hasOwnProperty.call(K, f[0])) throw 0; return { spine: f[0], b1: c(f[1]), b2: c(f[2]) }; }) };
      build(p); return { plan: p, looks: { style: String(j.o[0]), mat: String(j.o[1]), tone: String(j.o[2]), lvl: String(j.o[3]), fin: String(j.o[4]) } };
    } catch (e) { return null; }
  }
  var count = function (B, kinds) { return sum(B.floors.map(function (f) { return f.rooms.filter(function (r) { return kinds.indexOf(r.k) > -1; }).length; })); };

  window.HousePlan = { K: K, NAMES: NAMES, local: local, FH: FH, program: program, generate: generate, build: build, house: house, slide: slide, swap: swap, setKind: setKind, unpack: unpack, count: count };
})();
