/* calculator-land, part 1: turns the visitor's answers into a house (rooms, openings, boxes) and draws it.
   The picture is ray traced on the CPU into a plain 2D canvas, so it also works on computers where WebGL is off.
   House coordinates are metres: x to the right along the street, y away from the street, z up. */
(function () {
  'use strict';
  var FH = 3.1, ZP = 0.45, T = 0.22; /* floor height, plinth, wall thickness */
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- 1. design ---------- */
  /* o: { lw, ld: plot, floors, type: villa|flat|two, cover: 0.5–0.8, style: modern|classic|heritage, cc: Gulf country or nothing for Egypt } */
  function footprint(o) {
    var villa = o.type === 'villa', w = o.lw, d = o.ld, sx = 0, front, back;
    if (villa) { /* the same setback on every side */
      var b = o.lw + o.ld, s = (b - Math.sqrt(b * b - 4 * o.lw * o.ld * (1 - o.cover))) / 4;
      sx = front = back = s; w = o.lw - 2 * s; d = o.ld - 2 * s;
    } else { /* attached to the neighbours, open in front and at the back */
      d = o.ld * o.cover; front = (o.ld - d) * 0.45; back = (o.ld - d) * 0.55;
    }
    return { x: sx, y: front, w: w, d: d, side: sx, front: front, back: back, open: villa };
  }

  function half(w, d, level, o, two) {
    var villa = o.type === 'villa', open = o.type === 'villa', g = level === 0, R = [];
    var M = clamp(d * 0.34, 3.4, 4.6), rest = d - M, F = rest * 0.54, cy = F + M - 1.2, sw = two ? 1.5 : 2.7;
    var add = function (k, x0, y0, x1, y1, more) { var r = { k: k, x0: x0, y0: y0, x1: x1, y1: y1 }; for (var i in more || {}) r[i] = more[i]; R.push(r); return r; };
    add('stair', 0, F, sw, F + M);
    /* front */
    var fx = g ? sw : 0, fw = w - fx, split = w >= 8.8 && fw >= 7;
    if (g) add('lobby', 0, 0, sw, F);
    var bx = split ? w - clamp(fw * 0.38, 3, 4.6) : w;
    add(villa && !g ? 'family' : 'living', fx, 0, bx, F);
    if (split) add(villa && g ? 'dining' : 'bed', bx, 0, w, F, { door: 'L' });
    /* services */
    var hall = clamp((w - sw) * 0.2, 1.3, 2), x = sw + hall, left = w - x, shaft = open ? 0 : 1.1, kit = left - 1.8 - shaft >= 2;
    add('hall', sw, F, w, F + M, { cx: x, cy: cy });
    if (kit) {
      var bw = Math.min(2.4, left - shaft - 2.4); if (bw < 1.8) bw = 1.8;
      add('bath', x, F, x + bw, cy, { door: 'T' });
      if (shaft) add('shaft', x + bw, F, x + bw + shaft, cy);
      add(villa && !g ? 'laundry' : 'kitchen', x + bw + shaft, F, w, cy, { door: 'T' });
    } else if (left >= 1.5) {
      var sh = left - 1.6 >= 0.9 && !open ? left - Math.max(1.6, left - 1.4) : 0;
      add('bath', x, F, w - sh, cy, { door: 'T' }); if (sh) add('shaft', w - sh, F, w, cy);
    }
    /* back */
    var n = clamp(Math.round(w / 3.7), 1, 4), names = [];
    if (n === 2 && w - sw - 1.1 < 2.7 && (kit || villa && !g)) n = 1; /* a second bedroom would be too narrow */
    for (var i = 0; i < n; i++) names.push('bed');
    if (!kit && n > 1 && !(villa && !g)) names[n - 1] = 'kitchen';
    if (villa && g) { names[0] = 'guest'; if (n > 2) names[1] = 'office'; }
    if (left < 1.5) names.push('bath'), n++;
    var first = Math.max(w / n, Math.min(sw + 1.1, w * 0.6)), each = n > 1 ? (w - first) / (n - 1) : 0, px = 0;
    names.forEach(function (k, j) { var ww = j ? each : (n > 1 ? first : w); add(k === 'bed' && j === 0 ? 'master' : k, px, F + M, px + ww, d, { door: 'B' }); px += ww; });
    return { rooms: R, F: F, M: M, cy: cy, sw: sw };
  }

  var WIN = { living: [0.66, 4.4, 0.05], family: [0.66, 4.4, 0.05], dining: [0.6, 2.4, 0.5], bed: [0.52, 2, 0.6], master: [0.52, 2.2, 0.6], guest: [0.52, 2, 0.6], office: [0.5, 1.6, 0.8], kitchen: [0.45, 1.4, 1.1], laundry: [0.4, 1, 1.4], bath: [0.35, 0.7, 1.6] };

  function design(o) {
    var f = footprint(o), two = o.type === 'two' && f.w >= 14, floors = [];
    f.two = two;
    f.ok = f.w >= 5.8 && f.d >= 9;
    for (var l = 0; l < o.floors; l++) {
      var hw = two ? f.w / 2 : f.w, h = half(hw, f.d, l, o, two), rooms;
      if (two) {
        rooms = [];
        h.rooms.forEach(function (r) {
          var a = {}, b = {}, k; for (k in r) { a[k] = r[k]; b[k] = r[k]; }
          a.x0 = hw + r.x0; a.x1 = hw + r.x1; if (r.cx) a.cx = hw + r.cx;
          b.x0 = hw - r.x1; b.x1 = hw - r.x0; if (r.cx) b.cx = hw - r.cx; b.flip = true; b.unit = 1;
          if (r.k === 'stair' || r.k === 'lobby') { a.x0 = hw - r.x1; rooms.push(a); } else rooms.push(a, b);
        });
      } else rooms = h.rooms;
      var op = [];
      rooms.forEach(function (r) {
        var rw = r.x1 - r.x0, rd = r.y1 - r.y0, q = WIN[r.k];
        if (r.k === 'lobby') { r.win = 1; op.push({ s: 'F', c: (r.x0 + r.x1) / 2, w: 1.5, sill: 0, head: 2.5, door: 1 }); return; }
        if (r.k === 'stair' && f.open && !two) { op.push({ s: 'L', c: (r.y0 + r.y1) / 2, w: 1, sill: 1, head: 2.4 }); return; }
        if (!q) return;
        var put = function (s, c, len) { op.push({ s: s, c: c, w: Math.min(q[1], len * q[0]), sill: q[2], head: r.k === 'bath' ? 2.3 : 2.5, room: r }); };
        if (r.y0 < 0.01) put('F', (r.x0 + r.x1) / 2, rw);
        if (r.y1 > f.d - 0.01) put('B', (r.x0 + r.x1) / 2, rw);
        if (f.open && r.x0 < 0.01 && r.k !== 'living') put('L', (r.y0 + r.y1) / 2, rd * 0.8);
        if (f.open && r.x1 > f.w - 0.01) put('R', (r.y0 + r.y1) / 2, rd * 0.8);
      });
      floors.push({ rooms: rooms, op: op, F: h.F, M: h.M });
    }
    var bal = [], bd = Math.min(1.4, Math.max(0.9, f.front - 0.3));
    for (l = 1; l < o.floors; l++) floors[l].rooms.forEach(function (r) { if ((r.k === 'living' || r.k === 'family') && r.y0 < 0.01) bal.push({ l: l, x0: r.x0 + 0.25, x1: r.x1 - 0.25, d: bd }); });
    var H = ZP + o.floors * FH;
    return { o: o, f: f, floors: floors, bal: bal, H: H, top: H + 0.95, area: f.w * f.d };
  }

  /* ---------- 2. boxes ---------- */
  function boxes(D, ox) {
    ox = ox || 0;
    var o = D.o, f = D.f, B = [], X = ox + f.x, Y = f.y, W = f.w, d = f.d, modern = o.style === 'modern', her = o.style === 'heritage', n = o.floors;
    var main = o.mat, side = o.side || (f.open ? o.mat : 'paint'), trim = 'trim';
    var box = function (x0, y0, z0, x1, y1, z1, m, more) { var b = { a: [X + x0, Y + y0, z0, X + x1, Y + y1, z1], m: m, h: D, ox: ox }; for (var i in more || {}) b[i] = more[i]; B.push(b); return b; };
    var stair = D.floors[0].rooms.filter(function (r) { return r.k === 'stair'; })[0], sx0 = stair ? stair.x0 : 0, sx1 = stair ? stair.x1 : 0, ent = D.ent || { x0: sx0, x1: sx1, c: (sx0 + sx1) / 2 }, ax0 = Math.max(0, ent.x0), ax1 = Math.min(W, ent.x1), gar = D.floors[0].op.filter(function (p) { return p.gar; })[0];
    box(-0.04, -0.04, 0, W + 0.04, d + 0.04, ZP, 'base');
    var wall = function (s, l, z, ops) {
      var len = s === 'F' || s === 'B' ? W : d, t0 = s === 'F' || s === 'B' ? 0 : T, end = len - t0, m = s === 'F' ? main : side;
      var seg = function (a, b, z0, z1) {
        if (b - a < 0.01 || z1 - z0 < 0.01) return;
        var mm = m;
        if (s === 'F' && modern && o.accent && a >= ax0 - 0.01 && b <= ax1 + 0.01) mm = 'accent';
        if (s === 'F') box(a, 0, z0, b, T, z1, mm); else if (s === 'B') box(a, d - T, z0, b, d, z1, mm);
        else if (s === 'L') box(0, a, z0, T, b, z1, mm); else box(W - T, a, z0, W, b, z1, mm);
      };
      ops = ops.slice(); if (s === 'F' && modern && o.accent) { [ax0, ax1].forEach(function (c) { if (!ops.some(function (p) { return p.w && Math.abs(p.c - c) < p.w / 2; })) ops.push({ cut: c }); }); }
      ops.sort(function (p, q) { return (p.cut != null ? p.cut : p.c) - (q.cut != null ? q.cut : q.c); });
      var x = t0;
      ops.forEach(function (p) {
        if (p.cut != null) { if (p.cut > x && p.cut < end) { seg(x, p.cut, z, z + FH); x = p.cut; } return; }
        var a = p.c - p.w / 2, b = p.c + p.w / 2;
        seg(x, a, z, z + FH); seg(a, b, z, z + p.sill); seg(a, b, z + p.head, z + FH); x = b;
      });
      seg(x, end, z, z + FH);
    };
    for (var l = 0; l < n; l++) {
      var z = ZP + l * FH, ops = D.floors[l].op, by = { F: [], B: [], L: [], R: [] };
      ops.forEach(function (p) { by[p.s].push(p); });
      box(T, T, z, W - T, d - T, z + FH, 'core', { l: l, by: by, big: 1 });
      ['F', 'B', 'L', 'R'].forEach(function (s) { wall(s, l, z, by[s]); });
      if (l) {
        if (modern) box(-0.05, -0.05, z - 0.14, W + 0.05, d + 0.05, z + 0.06, trim, { big: 1 });
        else if (!her) { box(-0.12, -0.12, z - 0.1, W + 0.12, d + 0.12, z + 0.05, trim, { big: 1 }); box(-0.06, -0.06, z - 0.22, W + 0.06, d + 0.06, z - 0.1, trim); }
      }
      by.F.concat(f.open ? by.L.concat(by.R) : []).forEach(function (p) {
        if (p.door || p.gar || p.w < 0.9) return;
        var a = p.c - p.w / 2, b = p.c + p.w / 2, z0 = z + p.sill, z1 = z + p.head, pr = modern ? 0.2 : 0.07, t = modern ? 0.08 : her ? 0.1 : 0.16;
        var fr = function (a, b, z0, z1) {
          var trim = her ? 'wood' : 'trim';
          if (p.s === 'F') box(a, -pr, z0, b, 0, z1, trim); else if (p.s === 'L') box(-pr, a, z0, 0, b, z1, trim); else box(W, a, z0, W + pr, b, z1, trim);
        };
        var balc = p.s === 'F' && p.sill < 0.1;
        if (modern && (balc || p.s !== 'F')) return;
        fr(a - t, a, z0, z1); fr(b, b + t, z0, z1); fr(a - t, b + t, z1, z1 + t); if (!balc) fr(a - t - (modern ? 0 : 0.06), b + t + (modern ? 0 : 0.06), z0 - t, z0);
      });
    }
    /* balconies */
    D.bal.forEach(function (b) {
      var z = ZP + b.l * FH, r = modern ? 'rail' : her ? 'screen' : 'balu', y = -b.d;
      box(b.x0, y, z - 0.18, b.x1, 0, z + 0.04, trim, { big: 1 });
      box(b.x0 + 0.05, y + 0.05, z + 0.04, b.x1 - 0.05, y + (modern ? 0.07 : 0.15), z + 1, r);
      box(b.x0 + 0.05, y + 0.07, z + 0.04, b.x0 + (modern ? 0.07 : 0.15), 0, z + 1, r);
      box(b.x1 - (modern ? 0.07 : 0.15), y + 0.07, z + 0.04, b.x1 - 0.05, 0, z + 1, r);
      var hm = modern ? 'metal' : her ? 'wood' : trim, h = modern ? 0.05 : 0.1, k = modern ? 0.09 : 0.2;
      box(b.x0 + 0.03, y + 0.03, z + 1, b.x1 - 0.03, y + 0.03 + k, z + 1 + h, hm);
      box(b.x0 + 0.03, y + 0.03 + k, z + 1, b.x0 + 0.03 + k, 0, z + 1 + h, hm);
      box(b.x1 - 0.03 - k, y + 0.03 + k, z + 1, b.x1 - 0.03, 0, z + 1 + h, hm);
    });
    /* roof */
    var H = D.H, e = modern ? 0.08 : her ? 0.02 : 0.3;
    box(-e, -e, H, W + e, d + e, H + 0.16, trim, { big: 1 });
    if (!modern && !her) box(-0.16, -0.16, H - 0.16, W + 0.16, d + 0.16, H, trim);
    [[0, 0, W, 0.16], [0, d - 0.16, W, d], [0, 0.16, 0.16, d - 0.16], [W - 0.16, 0.16, W, d - 0.16]].forEach(function (q, i) {
      box(q[0], q[1], H + 0.16, q[2], q[3], H + 0.95, i === 0 ? main : side, { big: 1 });
      box(q[0] - 0.05, q[1] - 0.05, H + 0.95, q[2] + 0.05, q[3] + 0.05, H + 1.03, trim);
    });
    if (her) { /* stepped battlements along the front and the sides */
      var teeth = function (len, put) { var c = Math.max(3, Math.round(len / 1.15)), w = len / c; for (var i = 0; i < c; i++) { put(i * w + w * 0.18, i * w + w * 0.82, H + 1.03, H + 1.3); put(i * w + w * 0.34, i * w + w * 0.66, H + 1.3, H + 1.55); } };
      teeth(W, function (a, b, z0, z1) { box(a, 0, z0, b, 0.16, z1, side); });
      if (f.open) { teeth(d, function (a, b, z0, z1) { box(0, a, z0, 0.16, b, z1, side); }); teeth(d, function (a, b, z0, z1) { box(W - 0.16, a, z0, W, b, z1, side); }); }
    }
    if (!stair) { /* one floor: flat roof */ } else if (her && o.cc !== 'sa') { /* the stair room becomes a wind tower, as in the old Gulf ports */
      var tq = Math.min(sx1 - sx0 - 0.1, stair.y1 - stair.y0, 2.8);
      box(sx0 + 0.1, stair.y0, H + 0.16, sx0 + 0.1 + tq, stair.y0 + tq, H + 4.6, 'wind', { big: 1 }); box(sx0, stair.y0 - 0.1, H + 4.6, sx0 + 0.2 + tq, stair.y0 + tq + 0.1, H + 4.75, trim);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) { box(sx0 + 0.1 + q[0] * (tq - 0.35), stair.y0 + q[1] * (tq - 0.35), H + 4.75, sx0 + 0.45 + q[0] * (tq - 0.35), stair.y0 + 0.35 + q[1] * (tq - 0.35), H + 5.15, side); });
    } else {
      box(sx0 + 0.1, stair.y0, H + 0.16, sx1, stair.y1, H + 2.75, her ? side : 'paint', { big: 1 });
      box(sx0 - 0.1, stair.y0 - 0.2, H + 2.75, sx1 + 0.2, stair.y1 + 0.2, H + 2.9, trim, { big: 1 });
    }
    if (modern && f.open && stair && W - sx1 > 4) {
      var p0 = sx1 + 0.8, p1 = Math.min(W - 0.6, p0 + 4.6), q0 = 0.7, q1 = 4;
      [[p0, q0], [p1 - 0.14, q0], [p0, q1 - 0.14], [p1 - 0.14, q1 - 0.14]].forEach(function (q) { box(q[0], q[1], H + 0.16, q[0] + 0.14, q[1] + 0.14, H + 2.5, 'wood'); });
      box(p0 - 0.2, q0, H + 2.5, p1 + 0.2, q0 + 0.12, H + 2.68, 'wood'); box(p0 - 0.2, q1 - 0.12, H + 2.5, p1 + 0.2, q1, H + 2.68, 'wood');
      for (var g = p0; g < p1; g += 0.42) box(g, q0 - 0.3, H + 2.68, g + 0.07, q1 + 0.3, H + 2.82, 'wood');
    }
    /* entrance */
    var dc = ent.c, st = Math.min(f.front, 1.1);
    if (n > 0) box(dc - 1.15, -Math.min(1.1, st + 0.2), ZP + 2.72, dc + 1.15, 0, ZP + 2.9, modern ? 'metal' : her ? 'wood' : trim, { big: 1 });
    if (st > 0.3) for (var s = 0; s < 3; s++) box(dc - 1.05 - s * 0.12, -st * (s + 1) / 3, 0, dc + 1.05 + s * 0.12, -st * s / 3, ZP - s * 0.15, 'step');
    /* plot */
    var P = function (x0, y0, z0, x1, y1, z1, m, more) { return box(x0 - f.x, y0 - Y, z0, x1 - f.x, y1 - Y, z1, m, more); };
    var L = o.lw, K = o.ld, gx0 = f.x + dc - 1.05, gx1 = f.x + dc + 1.05;
    P(0, 0, -0.02, L, K, 0.03, 'plot', { grass: f.open, gx0: ox + gx0 - 0.1, gx1: ox + gx1 + 0.1 });
    if (o.bare) { /* elevations: no fence and no hedge in front of the house */ } else if (f.open && f.front >= 1.2) {
      var fence = function (x0, y0, x1, y1) {
        P(x0, y0, 0, x1, y1, 0.7, main === 'cladding' || main === 'glass' ? 'paint' : main, { big: 1 }); P(x0 - 0.03, y0 - 0.03, 0.7, x1 + 0.03, y1 + 0.03, 0.77, trim);
        var c = x1 - x0 > y1 - y0; P(c ? x0 : x0 + 0.08, c ? y0 + 0.08 : y0, 0.77, c ? x1 : x0 + 0.12, c ? y0 + 0.12 : y1, 1.5, 'bars');
      };
      if (o.cc) { /* the Gulf villa stands behind a solid wall: lower on the visitor's house, so that the design stays visible */
        var wh = o.lived ? 2.3 : 1.25; fence = function (x0, y0, x1, y1) {
          var fm = main === 'cladding' || main === 'glass' ? 'paint' : main, c = x1 - x0 > y1 - y0; P(x0, y0, 0, x1, y1, wh, fm, { big: 1 }); P(x0 - 0.04, y0 - 0.04, wh, x1 + 0.04, y1 + 0.04, wh + 0.08, trim);
          if (!o.lived) P(c ? x0 : x0 + 0.07, c ? y0 + 0.07 : y0, wh + 0.08, c ? x1 : x0 + 0.13, c ? y0 + 0.13 : y1, 1.95, her ? 'screen' : 'slats');
        };
        if (o.lived) { P(gx0, 0.02, 0.05, gx1, 0.12, 2.15, 'gate', { big: 1 }); }
      }
      var gaps = [[gx0 - 0.2, gx1 + 0.2]], at = 0; if (gar) gaps.push([f.x + gar.c - 1.7, f.x + gar.c + 1.7]); gaps.sort(function (p, q) { return p[0] - q[0]; }).concat([[L, L]]).forEach(function (g) { if (g[0] > at + 0.05) fence(at, 0, g[0], 0.2); at = Math.max(at, g[1]); });
      if (gar) P(f.x + gar.c - 1.65, 0.05, 0.05, f.x + gar.c + 1.65, 0.1, 1.45, 'slats');
      fence(0, 0.2, 0.2, K); fence(L - 0.2, 0.2, L, K);
      [gx0 - 0.4, gx1].forEach(function (x) { var ph = o.cc ? 2.45 : 1.8; P(x, -0.05, 0, x + 0.4, 0.35, ph, main === 'glass' ? 'paint' : main, { big: 1 }); P(x - 0.05, -0.1, ph, x + 0.45, 0.4, ph + 0.1, trim); });
      at = 0.4; gaps.concat([[L - 0.2, L]]).forEach(function (g) { if (g[0] - 0.4 > at + 0.3) P(at, 0.35, 0, g[0] - 0.4, 0.85, 0.95, 'hedge', { big: 1 }); at = Math.max(at, g[1] + 0.4); });
    } else if (f.front > 1) {
      if (gx0 > 1) P(0.1, f.front - 0.6, 0, gx0 - 0.5, f.front - 0.05, 0.55, 'hedge', { big: 1 });
      if (L - gx1 > 1) P(gx1 + 0.5, f.front - 0.6, 0, L - 0.1, f.front - 0.05, 0.55, 'hedge', { big: 1 });
    }
    if (o.lived && stair) { /* neighbours: air conditioners and a water tank, so that they look lived in */
      if (!o.cc) D.floors.forEach(function (F, l) { F.op.forEach(function (p, i) { if (p.door || p.w < 1.2 || hash(i + l * 7, D.H * 10) < 0.45) return; var z = ZP + l * FH + Math.max(0.3, p.sill - 0.62), u = p.c + (p.sill < 0.1 ? p.w / 2 + 0.5 : -0.4); if (p.s === 'F') box(u, -0.36, z, u + 0.82, -0.02, z + 0.56, 'ac'); else if (p.s === 'R' && f.open) box(W + 0.02, u, z, W + 0.36, u + 0.82, z + 0.56, 'ac'); }); });
      if (!(her && o.cc !== 'sa')) box(sx0 + 0.6, stair.y0 + 0.4, H + 2.9, sx0 + 1.7, stair.y0 + 1.5, H + 4.1, 'tank');
    }
    B.push({ a: [X, Y, 0, X + W, Y + d, H + 0.95], m: 'proxy', h: D, ox: ox });
    return B.filter(function (b) { var a = b.a; return a[3] > a[0] && a[4] > a[1] && a[5] > a[2]; });
  }

  /* ---------- 3. camera ---------- */
  /* c: { p1, p2: front corners of the plot in pixels, yh: horizon, f: focal length in pixels, cx }, lw = real distance p1–p2.
     The camera is taken as level, so walls stay upright whatever the visitor marks. */
  function camera(c, lw) {
    var g = function (p) { var Z = c.f / Math.max(2, p[1] - c.yh); return [(p[0] - c.cx) / c.f * Z, Z]; };
    var a = g(c.p1), b = g(c.p2), dx = b[0] - a[0], dz = b[1] - a[1], h = lw / Math.sqrt(dx * dx + dz * dz);
    var ex = [dx * h / lw, dz * h / lw], P = [a[0] * h, a[1] * h];
    return view(ex, P, h, c);
  }
  /* ex: direction of the street in the picture plane (right, away), P: the plot's corner seen from the camera, h: height of the eye */
  function view(ex, P, h, c) {
    var ey = [-ex[1], ex[0]], cam = { h: h, f: c.f, cx: c.cx, yh: c.yh, ex: ex, ey: ey, P: P };
    cam.C = [-(P[0] * ex[0] + P[1] * ex[1]), -(P[0] * ey[0] + P[1] * ey[1]), h];
    cam.project = function (x, y, z) {
      var X = P[0] + x * ex[0] + y * ey[0], Z = P[1] + x * ex[1] + y * ey[1];
      return Z < 0.3 ? null : [c.cx + c.f * X / Z, c.yh + c.f * (h - z) / Z, c.f / Z];
    };
    return cam;
  }

  /* ---------- 4. materials ---------- */
  var LUT = new Float32Array(256), OUT = new Uint8ClampedArray(4097);
  for (var i = 0; i < 256; i++) LUT[i] = Math.pow(i / 255, 2.2);
  for (i = 0; i <= 4096; i++) OUT[i] = Math.pow(i / 4096, 1 / 2.2) * 255;
  var lin = function (h) { return [1, 3, 5].map(function (i) { return LUT[parseInt(h.slice(i, i + 2), 16)]; }); };
  var hash = function (x, y) { var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  var noise = function (x, y) {
    var a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v;
  };
  var SIZE = { hashemi: [2.4, 2.4], stone: [2, 2], marble: [3.6, 3], granite: [3.6, 3], paving: [2.4, 2.4], brick: [1.4, 1.4], asphalt: [4, 4] };
  function mips(img) {
    var out = [], w = 512, c, x;
    for (var k = 0; k < 7; k++, w >>= 1) {
      c = document.createElement('canvas'); c.width = c.height = w; x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
      x.drawImage(k ? out.last : img, 0, 0, w, w); out.last = c;
      var d = x.getImageData(0, 0, w, w).data, f = new Float32Array(w * w * 3);
      for (var i = 0, j = 0; j < f.length; i += 4) { f[j++] = LUT[d[i]]; f[j++] = LUT[d[i + 1]]; f[j++] = LUT[d[i + 2]]; }
      out.push({ w: w, d: f });
    }
    return out;
  }
  var TONES = { white: '#EFECE4', beige: '#DCC9A6', grey: '#A9A8A4', sand: '#C99E6B', terra: '#B26A48' };
  var TINT = { white: [1.12, 1.12, 1.12], beige: [1, 1, 1], grey: [0.72, 0.75, 0.8], sand: [1.02, 0.86, 0.66], terra: [0.95, 0.66, 0.5] };

  /* ---------- 5. ray tracer ---------- */
  /* s: { D, cam, tex, sun: left|right|cloud, sky, hor, ground: linear colours from the photo, expo, warm } → draws into a canvas of w × h image pixels at the given scale */
  function render(s, w, h, scale, slice, done) {
    var D = s.D, o = D.o, cam = s.cam, B = (s.near || []).reduce(function (a, n) { return a.concat(boxes(n.D, n.x)); }, boxes(D)).concat(s.more || []), N = B.length, C = cam.C, f = D.f, L = o.lw, K = o.ld;
    var W = Math.max(1, Math.round(w * scale)), H = Math.max(1, Math.round(h * scale));
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var sunOn = s.sun !== 'cloud', sd = [s.sun === 'left' ? -0.6 : 0.6, -0.56, 0.57], sl = Math.sqrt(sd[0] * sd[0] + sd[1] * sd[1] + sd[2] * sd[2]); sd = sd.map(function (v) { return v / sl; });
    var wm = s.warm || 0, sunC = [2.7 + 0.5 * wm, 2.6 - 0.3 * wm, 2.35 - 1.1 * wm], skyC = s.sky.map(function (v, i) { return 0.35 * v + 0.28 + [0, 0.02, 0.05][i]; });
    if (!sunOn) { sunC = [0, 0, 0]; skyC = skyC.map(function (v) { return v * 1.9; }); }
    var gr = s.ground, expo = s.expo * 0.62;
    var paint = function (o) { return { tone: lin(TONES[o.tone] || TONES.beige), tint: TINT[o.tone] || TINT.beige, trim: o.style === 'heritage' ? lin(TONES[o.tone] || TONES.beige).map(function (v) { return v * 1.08; }) : o.style === 'classic' ? lin('#EDE6D6') : lin(o.tone === 'white' ? '#8A8B8C' : '#EEECE6') }; };
    var own = paint(o), tone = own.tone, tint = own.tint, trimC = own.trim, hx = f.x;
    B.forEach(function (b) { if (!b.h) b.h = D; if (!b.h.pal || b.h === D) b.h.pal = paint(b.h.o); });
    var acc = lin('#7A4A2B'), metal = lin('#2B2D31'), wood = lin('#8A5530');

    var rowsOnly = false; /* a full street: no loose shadows on a photo */
    /* what can shade what: short lists per box */
    var near = function (a, b, m) { return a[0] - m < b[3] && a[3] + m > b[0] && a[1] - m < b[4] && a[4] + m > b[1] && a[2] - m < b[5] && a[5] + m > b[2]; };
    var flat = function (b) { return b.m === 'plot' || b.street; }, bigs = B.filter(function (b) { return b.m === 'proxy' || b.big && b.h === D && b.m !== 'plot'; });
    B.forEach(function (b) {
      var a = b.a, pl = flat(b);
      if (b.m === 'proxy') { b.r = [0, -9, 0, -9]; return; }
      /* the parts of one house shade each other; a neighbour counts as one block */
      var mine = B.filter(function (q) { return q !== b && !flat(q) && q.m !== 'rail' && (q.h === b.h && !b.street ? q.m !== 'proxy' : q.m === 'proxy'); });
      b.ao = (pl ? bigs : mine).filter(function (q) { return q !== b && q.m !== 'bars' && near(a, q.a, 1.3); });
      b.sh = !sunOn ? [] : (pl ? bigs : mine).filter(function (q) {
        /* the caster grown by this box, against the ray from this box's centre to the sun */
        var t0 = 0, t1 = 1e9;
        for (var i = 0; i < 3; i++) { var c = (a[i] + a[i + 3]) / 2, r = (a[i + 3] - a[i]) / 2 + 0.25, u = (q.a[i] - r - c) / sd[i], v = (q.a[i + 3] + r - c) / sd[i]; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
        return t0 < t1;
      });
      /* screen rectangle */
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cut = false;
      for (var k = 0; k < 8; k++) { var p = cam.project(a[k & 1 ? 3 : 0], a[k & 2 ? 4 : 1], a[k & 4 ? 5 : 2]); if (!p) { cut = true; break; } x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      b.r = cut ? [0, 0, W, H] : [Math.floor(x0 * scale) - 1, Math.floor(y0 * scale) - 1, Math.ceil(x1 * scale) + 1, Math.ceil(y1 * scale) + 1];
      b.t = b.m === 'rail' || b.m === 'balu' || b.m === 'bars' || b.m === 'screen' || b.m === 'slats';
    });
    if (s.more) { rowsOnly = true; }
    var ground = { a: [-30, -30, -0.02, 60, 60, 0], ao: bigs.filter(function (b) { return b.a[2] < 0.5; }), sh: sunOn ? bigs : [] };
    var gx0 = 1e9, gy0 = 1e9, gx1 = -1e9, gy1 = -1e9, reach = D.top * 1.1;
    [[-reach, -2], [L + reach, -2], [-reach, K + reach], [L + reach, K + reach]].forEach(function (q) { var p = cam.project(q[0], Math.max(q[1], C[1] + 1), 0); if (p) { gx0 = Math.min(gx0, p[0]); gx1 = Math.max(gx1, p[0]); gy0 = Math.min(gy0, p[1]); gy1 = Math.max(gy1, p[1]); } });
    var rx0 = Math.floor(gx0 * scale), ry0 = Math.floor(gy0 * scale), rx1 = Math.ceil(gx1 * scale), ry1 = Math.ceil(gy1 * scale);
    B.forEach(function (b) { rx0 = Math.min(rx0, b.r[0]); ry0 = Math.min(ry0, b.r[1]); rx1 = Math.max(rx1, b.r[2]); ry1 = Math.max(ry1, b.r[3]); });
    rx0 = clamp(rx0, 0, W); rx1 = clamp(rx1, rx0, W); ry0 = clamp(ry0, 0, H); ry1 = clamp(ry1, ry0, H);
    var RW = rx1 - rx0; if (!RW || ry1 <= ry0) return done(cv);

    var hits = function (q, px, py, pz, dx, dy, dz, far) {
      var a = q.a, i = 1 / dx, t0 = (a[0] - px) * i, t1 = (a[3] - px) * i, t; if (t0 > t1) { t = t0; t0 = t1; t1 = t; }
      i = 1 / dy; var u0 = (a[1] - py) * i, u1 = (a[4] - py) * i; if (u0 > u1) { t = u0; u0 = u1; u1 = t; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1; if (t0 > t1) return false;
      i = 1 / dz; u0 = (a[2] - pz) * i; u1 = (a[5] - pz) * i; if (u0 > u1) { t = u0; u0 = u1; u1 = t; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1;
      return t0 <= t1 && t1 > 0.001 && t0 < far;
    };
    var seed = 1, rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    var sunVis = function (list, x, y, z) {
      if (!list.length) return 1; var v = 0;
      for (var k = 0; k < 2; k++) {
        var dx = sd[0] + (rnd() - 0.5) * 0.045, dy = sd[1] + (rnd() - 0.5) * 0.045, dz = sd[2] + (rnd() - 0.5) * 0.045, ok = 1;
        for (var j = 0; j < list.length; j++) if (hits(list[j], x, y, z, dx, dy, dz, 1e9)) { ok = list[j].t ? 0.55 : 0; if (!ok) break; }
        v += ok;
      }
      return v / 2;
    };
    var occl = function (list, x, y, z, ax, sg, n, far) {
      if (!list.length) return 1; var v = 0;
      for (var k = 0; k < n; k++) {
        var r = Math.sqrt((k + rnd()) / n), a = rnd() * 6.2832, p = r * Math.cos(a) + 1e-5, q = r * Math.sin(a) + 1e-5, m = Math.sqrt(Math.max(0.02, 1 - r * r)) * sg;
        var dx = ax === 0 ? m : p, dy = ax === 1 ? m : ax === 0 ? p : q, dz = ax === 2 ? m : q, ok = 1;
        for (var j = 0; j < list.length; j++) if (hits(list[j], x, y, z, dx, dy, dz, far)) { ok = 0; break; }
        v += ok;
      }
      return v / n;
    };
    var col = [0, 0, 0];
    var set = function (c, k) { col[0] = c[0] * k; col[1] = c[1] * k; col[2] = c[2] * k; };
    var tex = function (name, u, v, px) {
      var T = s.tex[name]; if (!T) { set(tone, 0.95); return; }
      var z = SIZE[name], lod = clamp(Math.floor(Math.log2(Math.max(1, px * 512 / z[0])) + 0.2), 0, 6), m = T[lod], n = m.w;
      var x = Math.floor((u / z[0] - Math.floor(u / z[0])) * n) % n, y = Math.floor((1 - (v / z[1] - Math.floor(v / z[1]))) * n) % n, i = (y * n + x) * 3;
      col[0] = m.d[i]; col[1] = m.d[i + 1]; col[2] = m.d[i + 2];
    };
    var spec = 0; /* how much of the sky the surface mirrors */
    var glassAt = function (u, v, fw, fh) { /* u, v in metres from the lower left corner of the opening */
      var nn = Math.max(1, Math.round(fw / 1.1)), p = fw / nn, m = u % p, e = 0.045;
      if (u < e || v < e || u > fw - e || v > fh - e || (nn > 1 && (m < e / 2 || m > p - e / 2)) || (fh > 2 && v > fh - 0.6 && v < fh - 0.555)) { set(metal, 1); spec = 0; return; }
      var c = Math.min(u, fw - u) / fw, cur = c < 0.2 ? 0.16 + 0.07 * Math.sin(u * 42) : 0.022;
      col[0] = cur; col[1] = cur * 0.95; col[2] = cur * 0.86; spec = 1;
    };
    var pave = function (x, y, px) { tex('paving', x, y, px); var k = (col[0] + col[1] + col[2]) / 3; col[0] = k * 2.1; col[1] = k * 1.98; col[2] = k * 1.8; };
    var albedo = function (b, ax, sg, x, y, z, px) {
      var u = ax === 0 ? y : x, v = ax === 2 ? y : z, m = b.m, k;
      f = b.h.f; hx = b.ox + f.x; tone = b.h.pal.tone; tint = b.h.pal.tint; trimC = b.h.pal.trim;
      spec = 0;
      if (m === 'core') {
        if (ax === 2) return set(tone, 0.5);
        var side = ax === 1 ? (sg < 0 ? 'F' : 'B') : (sg < 0 ? 'L' : 'R'), q = b.by[side], c = ax === 1 ? x - hx : y - f.y, zz = z - ZP - b.l * FH;
        for (k = 0; k < q.length; k++) if (Math.abs(c - q[k].c) <= q[k].w / 2 + 0.3) {
          var p = q[k], pu = c - p.c + p.w / 2, pv = zz - p.sill;
          if (p.gar) { set([0.42, 0.43, 0.44], pv % 0.42 < 0.03 ? 0.45 : 0.95); spec = 0.06; return; }
          if (p.door) {
            var leaf = Math.abs(pu - p.w / 2), pan = Math.min(leaf, p.w / 2 - leaf);
            if (pv > 2.12) { if (pv < 2.18) return set(wood, 0.35); set([0.03, 0.03, 0.03], 1); spec = 1; return; }
            if (leaf < 0.012 || pan < 0.03) return set(wood, 0.25);
            if (leaf > 0.05 && leaf < 0.075 && pv > 0.8 && pv < 1.5) { set([0.6, 0.55, 0.45], 1); spec = 0.3; return; }
            return set(wood, (pan > 0.13 && (pv % 0.7) > 0.12 ? 0.62 : 0.45) + 0.12 * noise(pu * 60, pv * 3));
          }
          return glassAt(pu, pv, p.w, p.head - p.sill);
        }
        return set([0.02, 0.02, 0.02], 1);
      }
      if (ax === 2 && !b.street && m !== 'plot' && m !== 'hedge' && m !== 'wood' && m !== 'ac' && m !== 'tank') return set(m === 'metal' ? metal : trimC, 0.8);
      switch (m) {
        case 'hashemi': case 'stone': case 'marble': tex(m, u, v, px); col[0] *= tint[0]; col[1] *= tint[1]; col[2] *= tint[2]; if (m === 'marble') spec = 0.12; return;
        case 'graffiti': k = 0.72 + 0.36 * noise(u * 70, v * 9) * (px < 0.03 ? 1 : 0.6); k *= 0.96 + 0.08 * noise(u, v); return set(tone, k);
        case 'cladding': var cu = u % 1.5, cw = v % 1.03, j = Math.max(0.012, px * 0.7); if (cu < j || cw < j) return set(tone, 0.22); set(tone, 0.92 + 0.08 * hash(Math.floor(u / 1.5), Math.floor(v / 1.03))); spec = 0.22; return;
        case 'glass': var gu = u % 1.2, gv = (v - ZP) % FH; if (gu < 0.06 || gv < 0.07 || Math.abs(gv - 0.85) < 0.03) return set(metal, 1.2); set(gv < 0.85 ? [0.05, 0.07, 0.09] : [0.025, 0.035, 0.045], 1); spec = 1.25; return;
        case 'accent': k = 0.75 + 0.2 * hash(Math.floor(v / 0.18), 3) + 0.18 * noise(u * 5, Math.floor(v / 0.18) * 7 + v * 30); if (v % 0.18 < 0.012) k = 0.2; return set(acc, k * 1.35);
        case 'wood': return set(wood, 0.8 + 0.3 * noise(u * 9, v * 9));
        case 'trim': return set(trimC, 0.94 + 0.08 * noise(u * 1.3, v * 1.3));
        case 'metal': set(metal, 1); spec = 0.1; return;
        case 'balu': return set(trimC, 0.95);
        case 'bars': case 'slats': return set(metal, 0.9);
        case 'screen': return set(wood, 0.75 + 0.3 * noise(u * 9, v * 9));
        case 'gate': if ((u - b.a[0]) % 1.15 < 0.03 || (v % 0.42) < 0.02) return set(metal, 0.4); set(b.h.o.style === 'modern' ? metal : wood, 0.95); spec = 0.08; return;
        case 'wind': /* tall openings in the upper part of the wind tower */
          var wu0 = (ax === 0 ? y - b.a[1] : x - b.a[0]) / (b.a[3] - b.a[0]), wv0 = z - b.a[2]; if (wv0 > 1.9 && wv0 < 4.1 && wu0 > 0.12 && wu0 < 0.88 && (wu0 - 0.12) % 0.19 > 0.05) return set(tone, 0.13); return set(tone, 0.92 + 0.1 * noise(u * 2, v * 2));
        case 'base': case 'step': tex('granite', u, v, px); return;
        case 'rawbrick': /* a bare side wall, as built in Egypt: red brick between concrete columns and slabs */
          var cy = (y - f.y) % 3.6, cz = (z - ZP + 0.2) % FH; if (cz < 0.42 || cy < 0.32) { k = 0.8 + 0.3 * noise(u * 3, v * 3); return set([0.36, 0.34, 0.31], k); }
          tex('brick', u, v, px); k = 0.9 + 0.3 * noise(u * 0.7, v * 0.7); col[0] *= k; col[1] *= k; col[2] *= k; return;
        case 'ac': if (ax === 1 && Math.abs(x - b.a[0] - 0.3) < 0.24 && Math.abs(z - b.a[2] - 0.28) < 0.24) return set([0.1, 0.1, 0.1], Math.floor(z * 40) % 2 ? 1 : 2.4); return set([0.72, 0.72, 0.69], 0.9);
        case 'tank': return set([0.62, 0.66, 0.7], 0.9 - 0.25 * (Math.floor(z * 9) % 2));
        case 'asphalt': tex('asphalt', x, y, px); if (Math.abs(y - b.mid) < 0.07 && x - Math.floor(x / 4) * 4 < 2) set([0.7, 0.7, 0.66], 1); return;
        case 'curb': k = Math.floor(x / 0.9) & 1; return ax === 2 ? pave(x, y, px) : set(k ? [0.62, 0.62, 0.6] : [0.06, 0.06, 0.065], 1);
        case 'sand': k = 0.8 + 0.3 * noise(x * 0.6, y * 0.6) + 0.1 * noise(x * 7, y * 7); return set([0.42, 0.33, 0.22], k);
        case 'city': /* far blocks: one box each, windows painted on */
          if (ax === 2) return set(b.c, 0.8); var wu = u - Math.floor(u / 3.3) * 3.3, wv = z % FH, id = hash(Math.floor(u / 3.3) + b.n * 13, Math.floor(z / FH));
          if (wv < 0.2) return set(b.c, 0.7); if (wu > 0.9 && wu < 2.4 && wv > 1 && wv < 2.45) { if (id > 0.72) return set([0.3, 0.27, 0.22], 1); spec = 0.8; return set([0.03, 0.04, 0.05], 1); }
          if (id < 0.3 && wu > 2.5 && wu < 3.2 && wv > 0.6 && wv < 1.1) return set([0.6, 0.6, 0.58], 1); return set(b.c, 0.92 + 0.12 * noise(u * 0.5, z * 0.5));
        case 'hedge': k = 0.35 + 0.9 * noise(u * 14, v * 14 + x) * noise(u * 31 + 9, v * 31 + y); return set([0.085, 0.16, 0.04], k * 1.9);
        case 'plot':
          var path = x > b.gx0 && x < b.gx1 && y < f.y + 0.1;
          if (b.grass && !path && (y < f.y - 0.6 || x < hx - 0.8 || x > hx + f.w + 0.8 || y > f.y + f.d + 0.6)) { k = 0.6 + 0.5 * noise(x * 1.5, y * 1.5) * 0.7 + 0.55 * (hash(x * 60, y * 60) - 0.3) * (px < 0.05 ? 1 : 0.4); return set([0.17, 0.23, 0.075], k); }
          pave(x, y, px); return;
      }
      /* painted render */
      k = 0.93 + 0.09 * noise(u * 0.8, v * 0.8) + 0.03 * noise(u * 25, v * 25);
      if (z < ZP + 0.5) k *= 0.93; return set(tone, k);
    };
    var skyAt = function (x, y, z) {
      if (z < 0) { var g = Math.min(1, -z * 3); return [0, 1, 2].map(function (i) { return s.hor[i] * (1 - g) + gr[i] * 0.8 * g; }); }
      var t = Math.pow(z, 0.55), cl = noise(x / (z + 0.25) * 1.6 + 7, y / (z + 0.25) * 1.6) * 0.35 * (1 - t);
      return [0, 1, 2].map(function (i) { return s.hor[i] * (1 - t) + s.sky[i] * t + cl * 0.6; });
    };

    var img = ctx.createImageData(RW, 1), out = img.data, y = ry0, tz = new Float64Array(RW * 4), who = new Int32Array(RW * 4), rz = new Float64Array(RW * 4), inv = 1 / scale;
    var F1 = cam.f, ex = cam.ex, ey = cam.ey, pa = inv / 2 / F1; /* metres per sub-pixel at 1 m */
    var OFF = [[0.13, 0.38], [0.63, 0.13], [0.38, 0.87], [0.87, 0.62]];
    var see = function (b, X, Z, zz) { /* holes in balustrades and fence bars */
      if (!b.t || b.m === 'rail') return true;
      var a = b.a, u = a[3] - a[0] > a[4] - a[1] ? X : Z;
      if (b.m === 'balu') { var k = (zz - a[2]) / (a[5] - a[2]), hw = 0.035 + 0.03 * Math.sin(k * 9); return k < 0.07 || Math.abs((u - Math.floor(u / 0.17) * 0.17) - 0.085) < hw; }
      if (b.m === 'screen') return (u - Math.floor(u / 0.13) * 0.13) < 0.045 || (zz - Math.floor(zz / 0.13) * 0.13) < 0.045;
      if (b.m === 'slats') return (zz - a[2]) % 0.14 > 0.045 || (u - Math.floor(u / 1.5) * 1.5) < 0.05;
      return zz > a[5] - 0.05 || zz < a[2] + 0.12 && zz > a[2] + 0.07 || (u - Math.floor(u / 0.12) * 0.12) < 0.03;
    };
    function row() {
      var r = y - 0, list = [], k, i, q, b;
      for (i = 0; i < N; i++) if (B[i].r[1] <= r && B[i].r[3] >= r) list.push(i);
      for (q = 0; q < 4; q++) {
        var v = (r + OFF[q][1]) * inv, dz0 = -(v - cam.yh) / F1;
        for (i = q; i < RW * 4; i += 4) { tz[i] = 1e9; who[i] = -1; rz[i] = 1e9; }
        for (k = 0; k < list.length; k++) {
          b = B[list[k]]; var a = b.a, xa = Math.max(rx0, b.r[0]), xb = Math.min(rx1 - 1, b.r[2]), c0 = a[0] - C[0], c3 = a[3] - C[0], c1 = a[1] - C[1], c4 = a[4] - C[1], iz = 1 / dz0, za = (a[2] - C[2]) * iz, zb = (a[5] - C[2]) * iz, t;
          if (za > zb) { t = za; za = zb; zb = t; }
          for (var x = xa; x <= xb; x++) {
            var cu = ((x + OFF[q][0]) * inv - cam.cx) / F1, dx = cu * ex[0] + ex[1], dy = cu * ey[0] + ey[1], ix = 1 / dx, iy = 1 / dy;
            var t0 = c0 * ix, t1 = c3 * ix; if (t0 > t1) { t = t0; t0 = t1; t1 = t; }
            var u0 = c1 * iy, u1 = c4 * iy; if (u0 > u1) { t = u0; u0 = u1; u1 = t; }
            if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1; if (za > t0) t0 = za; if (zb < t1) t1 = zb;
            if (t0 > t1 || t0 < 0.05) continue;
            var id = (x - rx0) * 4 + q;
            if (t0 >= tz[id]) continue;
            if (b.t) {
              if (b.m === 'rail') { if (t0 < rz[id]) rz[id] = t0; continue; }
              if (!see(b, C[0] + dx * t0, C[1] + dy * t0, C[2] + dz0 * t0)) { /* look at the far side of the hole */ if (!see(b, C[0] + dx * t1, C[1] + dy * t1, C[2] + dz0 * t1) || t1 - t0 > 0.4) continue; }
            }
            tz[id] = t0; who[id] = list[k];
          }
        }
      }
      for (x = 0; x < RW; x++) {
        var R = 0, G = 0, Bl = 0, A = 0;
        for (q = 0; q < 4; q++) {
          i = x * 4 + q; var uu = ((x + rx0 + OFF[q][0]) * inv - cam.cx) / F1, wz = -((r + OFF[q][1]) * inv - cam.yh) / F1, wx = uu * ex[0] + ex[1], wy = uu * ey[0] + ey[1], T0 = tz[i], ax, sg, X, Y, Z;
          seed = (Math.imul(x + rx0, 73856093) ^ Math.imul(r, 19349663) ^ Math.imul(q, 83492791)) >>> 0; rnd();
          if (who[i] < 0) {
            if (wz >= 0 || rowsOnly) continue;
            T0 = -C[2] / wz; X = C[0] + wx * T0; Y = C[1] + wy * T0;
            var off = Math.max(-X, X - L, -Y, Y - K, 0); if (off > reach) continue;
            var fade = 1 - off / reach, sv = sunOn ? sunVis(ground.sh, X, Y, 0.01) : 1, oc = off < 2 ? occl(ground.ao, X, Y, 0.01, 2, 1, 3, 2) : 1;
            A += ((1 - sv) * 0.52 + (1 - oc) * 0.35) * fade; continue;
          }
          b = B[who[i]]; X = C[0] + wx * T0; Y = C[1] + wy * T0; Z = C[2] + wz * T0;
          var e = b.a, m0 = Math.min(Math.abs(X - e[0]), Math.abs(X - e[3])), m1 = Math.min(Math.abs(Y - e[1]), Math.abs(Y - e[4])), m2 = Math.min(Math.abs(Z - e[2]), Math.abs(Z - e[5]));
          if (m0 < m1 && m0 < m2) { ax = 0; sg = wx > 0 ? -1 : 1; } else if (m1 < m2) { ax = 1; sg = wy > 0 ? -1 : 1; } else { ax = 2; sg = wz > 0 ? -1 : 1; }
          albedo(b, ax, sg, X, Y, Z, T0 * pa * 2);
          var cr = col[0], cg = col[1], cb = col[2], sp = spec, nd = sd[ax] * sg, sx = X + (ax === 0 ? sg * 0.004 : 0), sy = Y + (ax === 1 ? sg * 0.004 : 0), sz = Z + (ax === 2 ? sg * 0.004 : 0);
          var sun = nd > 0 && sunOn ? nd * sunVis(b.sh, sx, sy, sz) : 0, ao = 0.25 + 0.75 * occl(b.ao, sx, sy, sz, ax, sg, 4, 1.3), up = ax === 2 ? (sg > 0 ? 1 : 0) : 0.5;
          var am = ao * up, bo = ao * (1 - up) * (sunOn ? 1.15 : 0.7);
          cr *= sun * sunC[0] + am * skyC[0] * 1.25 + bo * (gr[0] * 0.9 + 0.12); cg *= sun * sunC[1] + am * skyC[1] * 1.25 + bo * (gr[1] * 0.9 + 0.12); cb *= sun * sunC[2] + am * skyC[2] * 1.25 + bo * (gr[2] * 0.9 + 0.12);
          if (sp) {
            var len = 1 / Math.sqrt(wx * wx + wy * wy + wz * wz), co = Math.abs(ax === 0 ? wx : ax === 1 ? wy : wz) * len, fr = Math.min(1, sp * (0.34 + 0.66 * Math.pow(1 - co, 3)));
            var sk = skyAt((ax === 0 ? -wx : wx) * len, (ax === 1 ? -wy : wy) * len, (ax === 2 ? -wz : wz) * len + 0.02 * (noise(X * 2 + Y * 2, Z * 2) - 0.5)); fr *= 0.45 + 0.55 * ao;
            cr = cr * (1 - fr) + sk[0] * fr * 1.25; cg = cg * (1 - fr) + sk[1] * fr * 1.25; cb = cb * (1 - fr) + sk[2] * fr * 1.25;
          }
          if (s.haze) { var hz = 1 - Math.exp(-T0 / s.haze); cr += (s.hor[0] * 1.5 - cr) * hz; cg += (s.hor[1] * 1.5 - cg) * hz; cb += (s.hor[2] * 1.5 - cb) * hz; }
          cr *= expo; cg *= expo; cb *= expo;
          if (rz[i] < T0) { cr = cr * 0.74 + s.hor[0] * 0.13 * s.expo; cg = cg * 0.78 + s.hor[1] * 0.14 * s.expo; cb = cb * 0.78 + s.hor[2] * 0.15 * s.expo; }
          R += cr < 0.8 ? cr : 0.8 + 0.2 * (1 - Math.exp(-(cr - 0.8) * 5)); G += cg < 0.8 ? cg : 0.8 + 0.2 * (1 - Math.exp(-(cg - 0.8) * 5)); Bl += cb < 0.8 ? cb : 0.8 + 0.2 * (1 - Math.exp(-(cb - 0.8) * 5)); A += 1;
        }
        i = x * 4;
        if (!A) { out[i + 3] = 0; continue; }
        out[i] = OUT[Math.min(4096, R / A * 4096) | 0]; out[i + 1] = OUT[Math.min(4096, G / A * 4096) | 0]; out[i + 2] = OUT[Math.min(4096, Bl / A * 4096) | 0]; out[i + 3] = A * 63.75;
      }
      ctx.putImageData(img, rx0, r);
    }
    var stop = false;
    (function go() {
      if (stop) return;
      var t = Date.now() + slice;
      while (y < ry1) { row(); y++; if (slice && Date.now() > t) { setTimeout(go, 0); return; } }
      done(cv);
    })();
    return function () { stop = true; };
  }

  /* ---------- 6. the house in a street with neighbours ---------- */
  function streetOf(D) {
    var o = D.o, cc = o.cc, villa = o.type === 'villa', n = o.floors, near = [], more = [], L = o.lw, K = o.ld;
    var add = function (w, side, x, v) {
      var p = { lw: w, ld: K, floors: clamp(v.floors, 1, 8), type: villa ? 'villa' : 'flat', cover: villa ? 0.55 : 0.68, style: v.style, mat: v.mat, tone: v.tone, accent: !!v.accent, lived: true, cc: cc, side: villa ? null : v.side || (cc ? 'paint' : 'rawbrick') }, H = design(p);
      if (!H.f.ok) { p.lw = Math.max(w, 12); p.ld = Math.max(K, 17); H = design(p); }
      near.push({ D: H, x: side < 0 ? x - p.lw : x }); return p.lw;
    };
    var m = o.mat === 'stone' ? 'hashemi' : 'stone', w = villa ? 15 : 12.5, a;
    if (cc) { /* Gulf neighbours: villas of about the same height behind walls, in the colours usual there */
      var GT = { sa: ['beige', 'sand', 'white', 'beige', 'white'], ae: ['white', 'beige', 'white', 'grey', 'white'], kw: ['beige', 'sand', 'white', 'sand', 'beige'], qa: ['white', 'sand', 'beige', 'white', 'sand'], bh: ['white', 'beige', 'sand', 'white', 'beige'] }[cc], fl = villa ? 2 : n;
      a = add(w, -1, 0, { floors: fl, style: 'heritage', mat: 'paint', tone: GT[0] }); add(w + 1, -1, -a, { floors: villa ? 2 : n + 1, style: 'modern', mat: m, tone: GT[1], accent: true }); add(w, -1, -a - w - 1, { floors: fl, style: 'classic', mat: 'paint', tone: GT[2] });
      a = add(w + 0.5, 1, L, { floors: villa ? 2 : Math.max(2, n - 1), style: 'modern', mat: 'paint', tone: GT[3], accent: true }); add(w, 1, L + a, { floors: fl, style: 'classic', mat: 'hashemi', tone: GT[4] });
    } else {
    a = add(w, -1, 0, { floors: villa ? 2 : n + 1, style: 'classic', mat: 'paint', tone: 'beige' }); add(w + 1, -1, -a, { floors: villa ? 3 : n + 2, style: 'modern', mat: m, tone: 'beige' }); add(w, -1, -a - w - 1, { floors: villa ? 2 : n, style: 'modern', mat: 'graffiti', tone: 'terra' });
    a = add(w + 0.5, 1, L, { floors: villa ? 2 : Math.max(2, n - 1), style: 'modern', mat: 'graffiti', tone: o.tone === 'grey' ? 'sand' : 'grey', accent: true, side: 'paint' }); add(w, 1, L + a, { floors: villa ? 2 : n + 1, style: 'classic', mat: 'hashemi', tone: 'beige' });
    }
    var S = function (a, m, e) { var b = { a: a, m: m, street: true, ox: 0 }; for (var i in e || {}) b[i] = e[i]; more.push(b); return b; };
    S([-140, -60, -0.3, 160, 220, -0.16], 'sand'); S([-140, -2.6, -0.15, 160, -0.001, 0.03], 'curb'); S([-140, -13, -0.15, 160, -2.6, -0.12], 'asphalt', { mid: -7.8 });
    S([-140, -15, -0.15, 160, -13, 0.03], 'curb'); S([-140, -70, -0.15, 160, -15, -0.12], 'asphalt', { mid: -20 });
    var pal = cc ? ['#DCCDAE', '#E6DECE', '#D2BD97', '#ECE8DE', '#C8AE86', '#DDD3BF', '#CDB48D'] : ['#C9B48E', '#B98F68', '#D8CDB8', '#A9785A', '#BFB7A8', '#CDBB98', '#9C5F45'], k = 0;
    for (var r = 0; r < 4; r++) for (var x = -120 - r * 7; x < 140; k++) {
      var bw = 11 + hash(k, 5) * 8, h = cc ? (villa ? 6.8 : 9) + r * 1.5 + Math.floor(hash(k, 9) * 2) * FH : (villa ? 7 : 12) + r * 2.4 + Math.floor(hash(k, 9) * 4) * FH, y = K + 9 + r * 26, c = lin(pal[Math.floor(hash(k, 3) * 7)]).map(function (v) { return v; });
      S([x, y, 0, x + bw, y + 14, h], 'city', { c: c, n: k, street: false }); S([x + 2, y + 4, h, x + 5, y + 8, h + 2.7], 'city', { c: c, n: k, street: false });
      if (hash(k, 11) > 0.4) S([x + 6, y + 3, h, x + 7.3, y + 4.3, h + 1.5], 'tank'); x += bw + (hash(k, 7) > 0.7 ? 5 : 0.4);
    }
    if (cc && cc !== 'sa') for (var t = 0; t < 13; t++) { /* the towers of the city, far away in the haze */
      var tx = -330 + t * 62 + hash(t, 21) * 40, tw = 22 + hash(t, 22) * 14, ty = 520 + hash(t, 23) * 160; S([tx, ty, 0, tx + tw, ty + 24, 60 + hash(t, 24) * 110], 'city', { c: lin(['#8FA3B2', '#A9B4BC', '#C3BBAA', '#7F96A8'][t % 4]), n: t + 90, street: false });
    }
    /* parked cars leave a shadow through a hidden block */
    var cars = [[-9.5, -3.9, 1], [L + 3.2, -3.9, 0]]; cars.forEach(function (c) { more.push({ a: [c[0] + 0.15, c[1] - 0.75, 0.05, c[0] + 3.9, c[1] + 0.75, 1.1], m: 'proxy', street: true, ox: 0 }); });
    return { near: near, more: more, cars: cars };
  }
  /* a date palm, drawn once: arching fronds over a rough trunk */
  function palm() {
    var c = document.createElement('canvas'); c.width = 560; c.height = 900; var x = c.getContext('2d'), cx = 280, cy = 262, i, j;
    x.fillStyle = '#3A2F24'; x.beginPath(); x.moveTo(cx - 25, 890); x.lineTo(cx + 25, 890); x.lineTo(cx + 18, cy); x.lineTo(cx - 18, cy); x.fill();
    for (i = 0; i < 88; i++) { var ty = 885 - i * 7, w = 19 + 7 * (1 - i / 88) + (i < 5 ? 8 - i : 0), g = 74 + hash(i, 1) * 34; for (j = -4; j <= 4; j++) { var lt = 1 - 0.13 * Math.abs(j + 2); x.fillStyle = 'rgb(' + [g * 1.18 * lt, g * 0.96 * lt, g * 0.7 * lt].map(Math.round) + ')'; x.beginPath(); x.moveTo(cx + (j - 0.6) * w / 4.5, ty + 7); x.lineTo(cx + (j + 0.6) * w / 4.5, ty + 7); x.lineTo(cx + (j + 0.1) * w / 4.2, ty - 6 - hash(i, j) * 5); x.fill(); } }
    var fr = []; for (i = 0; i < 40; i++) fr.push({ a: -Math.PI / 2 + (hash(i, 31) * 2 - 1) * 2.05, l: 215 + hash(i, 32) * 60, z: hash(i, 33), s: hash(i, 34) }); fr.sort(function (p, q) { return p.z - q.z; });
    fr.forEach(function (f, n) {
      var dx = Math.cos(f.a), dy = Math.sin(f.a), px = cx, py = cy, L = 0.45 + 0.6 * f.z, fore = 0.62 + 0.38 * Math.abs(dx);
      for (var t = 0; t < 1; t += 0.02) {
        var l = f.l * fore, X = cx + dx * l * t, Y = cy + dy * l * t * 0.85 + l * (0.42 + 0.35 * f.s) * t * t, ang = Math.atan2(Y - py, X - px), len = 46 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.13)) * (0.8 + 0.3 * f.s);
        if (t > 0.06) for (j = -1; j < 2; j += 2) { var la = ang + j * (0.75 - 0.25 * t), k = L * (0.65 + 0.7 * hash(n * 90 + t * 999, j)) * (j < 0 ? 1.12 : 0.82); x.strokeStyle = 'rgb(' + [112 * k, 122 * k, 76 * k].map(Math.round) + ')'; x.lineWidth = 1.25; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(la) * len * 0.55, Y + Math.sin(la) * len * 0.55, X + Math.cos(la) * len, Y + Math.sin(la) * len + len * 0.22); x.stroke(); }
        x.strokeStyle = 'rgb(' + [132 * L, 128 * L, 74 * L].map(Math.round) + ')'; x.lineWidth = 3.4 * (1 - t) + 0.8; x.beginPath(); x.moveTo(px, py); x.lineTo(X, Y); x.stroke(); px = X; py = Y;
      }
    });
    return c;
  }
  /* the car model of the facade preview (car.bin + car.webp), drawn triangle by triangle */
  function mesh(buf) {
    var h = new Uint32Array(buf, 0, 2), q = new Float32Array(buf, 8, 6), n = h[0], at = 32, P = new Uint16Array(buf.slice(at, at += n * 6)), U = new Uint16Array(buf.slice(at, at += n * 4)), I = new Uint16Array(buf.slice(at, at += h[1] * 2));
    return { n: n, q: q, P: P, U: U, I: I };
  }
  function drawMesh(x, M, tex, cam, px, py, pz, flip, gain) {
    var V = new Float32Array(M.n * 6), i, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, long = M.q[5] > M.q[3];
    for (i = 0; i < M.n; i++) {
      var a = M.P[i * 3] / 65535 * M.q[3], b = M.P[i * 3 + 1] / 65535 * M.q[4], c = M.P[i * 3 + 2] / 65535 * M.q[5], u = long ? c : a, v = long ? a : M.q[5] - c; if (flip) { u = (long ? M.q[5] : M.q[3]) - u; v = (long ? M.q[3] : M.q[5]) - v; }
      var X = px + u, Y = py - (long ? M.q[3] : M.q[5]) / 2 + v, Z = pz + b, s = cam.project(X, Y, Z); if (!s) return;
      V.set([s[0], s[1], s[2], X, Y, Z], i * 6); x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0); var K = 2, W = Math.ceil(x1 - x0) * K, H = Math.ceil(y1 - y0) * K; if (W < 2 || H < 2 || W > 4000 || H > 4000) return;
    var im = x.createImageData(W, H), d = im.data, zb = new Float32Array(W * H), T = tex[1], L = [0.45, -0.6, 0.66];
    for (i = 0; i < M.I.length; i += 3) {
      var A = M.I[i] * 6, B = M.I[i + 1] * 6, C = M.I[i + 2] * 6, ax = (V[A] - x0) * K, ay = (V[A + 1] - y0) * K, bx = (V[B] - x0) * K, by = (V[B + 1] - y0) * K, cx = (V[C] - x0) * K, cy = (V[C + 1] - y0) * K, ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-6) continue;
      var e1 = [V[B + 3] - V[A + 3], V[B + 4] - V[A + 4], V[B + 5] - V[A + 5]], e2 = [V[C + 3] - V[A + 3], V[C + 4] - V[A + 4], V[C + 5] - V[A + 5]], nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0], nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, vx = cam.C[0] - V[A + 3], vy = cam.C[1] - V[A + 4], vz = cam.C[2] - V[A + 5]; if (nx * vx + ny * vy + nz * vz < 0) nl = -nl;
      var li = (0.5 + 0.3 * nz / nl + 1.5 * Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / nl)) * gain, ua = M.U[M.I[i] * 2], va = M.U[M.I[i] * 2 + 1];
      for (var yy = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)); yy < Math.min(H, Math.max(ay, by, cy) + 0.5); yy++) for (var xx = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)); xx < Math.min(W, Math.max(ax, bx, cx) + 0.5); xx++) {
        var w1 = ((bx - xx) * (cy - yy) - (by - yy) * (cx - xx)) / ar, w2 = ((cx - xx) * (ay - yy) - (cy - yy) * (ax - xx)) / ar, w3 = 1 - w1 - w2; if (w1 < 0 || w2 < 0 || w3 < 0) continue;
        var z = w1 * V[A + 2] + w2 * V[B + 2] + w3 * V[C + 2], j = yy * W + xx; if (z <= zb[j]) continue; zb[j] = z;
        var tu = (w1 * ua + w2 * M.U[M.I[i + 1] * 2] + w3 * M.U[M.I[i + 2] * 2]) / 65536, tv = (w1 * va + w2 * M.U[M.I[i + 1] * 2 + 1] + w3 * M.U[M.I[i + 2] * 2 + 1]) / 65536, t = (Math.floor(tv * T.w) * T.w + Math.floor(tu * T.w)) * 3; j *= 4;
        for (var k = 0; k < 3; k++) d[j + k] = OUT[Math.min(4096, T.d[t + k] * li * 4096) | 0]; d[j + 3] = 255;
      }
    }
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(im, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(cv, x0, y0, W / K, H / K);
  }

  /* ---------- 7. pictures, the street view and the elevation: shared by calculator-land and calculator-plan ---------- */
  function kit(url) {
    var tex = {}, pics = {}, img = {}, car = null, date = null, K = { tex: tex, pics: pics }, street = { pic: null, D: null, stop: null };
    var load = K.load = function (src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); };
    var need = K.need = function (n) { if (!img[n]) img[n] = load(url('facade3d/' + n + '.webp')).then(function (i) { if (!/^(tree|sky)/.test(n)) tex[n] = mips(i); pics[n] = i; return i; }, function () { img[n] = null; return null; }); return img[n]; };
    var ready = K.ready = function (o, street) { var l = ['granite', 'paving', 'treeB']; if (street) l.push('brick', 'asphalt', 'stone', 'hashemi', 'car', 'treeA'); if (['hashemi', 'stone', 'marble'].indexOf(o.mat) > -1) l.push(o.mat); return Promise.all(l.map(need)); };
    var carMesh = function () { if (!car) car = (window.LAND_CAR ? Promise.resolve(window.LAND_CAR()) : fetch(url('facade3d/car.bin')).then(function (r) { return r.arrayBuffer(); })).then(mesh).catch(function () { return null; }); return car; };
    var tree1 = function () { return date || (date = palm()); };
    function plant(x, c, ti, px, py, height, l, stem) {
      var p = ti && c.project(px, py, 0); if (!p) return;
      var h = height * p[2], w = h * ti.width / ti.height, t = document.createElement('canvas'), k = Math.min(1, 900 / w); t.width = Math.max(1, w * k); t.height = Math.max(1, h * k);
      var g = t.getContext('2d'); g.drawImage(ti, 0, 0, t.width, t.height); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(20,14,6,' + clamp(0.75 - l.expo * 0.7, 0, 0.45) + ')'; g.fillRect(0, 0, t.width, t.height);
      x.save(); x.fillStyle = 'rgba(0,0,0,.10)'; for (var i = 1; i < 5; i++) { x.beginPath(); x.ellipse(p[0], p[1], p[2] * 0.42 * i, Math.max(1, p[2] * 0.1 * i * Math.min(1, c.h / 3)), 0, 0, 7); x.fill(); } x.restore();
      x.drawImage(t, p[0] - w * stem, p[1] - h * 0.985, w, h);
    }
    /* on the pavement, at the end of the plot that hides the least of the house */
    K.tree = function (x, D, c, l) { var ti = pics.treeB, o = D.o, q = c.C[0] > o.lw / 2 + 1 ? -1.6 : o.lw + 1.6; if (o.lw >= 8) o.cc ? plant(x, c, tree1(), q, -1.2, 6.2, l, 0.5) : plant(x, c, ti, q, -1.2, 4.3, l, 0.27); };
    var DAY = { sky: lin('#7FA9D6'), hor: lin('#DCE6EE'), ground: lin('#B9AE9C'), warm: 0.1, expo: 1.05 };
    /* straight from the front, or from the left with side = true → { c: canvas, s: pixels per metre, yb: ground line, x0: left end of the plot } */
    K.elevation = function (D, W, H, side) {
      var o = D.o, len = side ? o.ld : o.lw, s = Math.min((W - 60) / (len + 1), (H - 40) / (D.top + (o.style === 'heritage' && o.cc && o.cc !== 'sa' && o.floors > 1 ? 4.6 : 2.4))), yb = H - 24, x0 = (W - len * s) / 2, h = D.top / 2, yh = yb - h * s, f = s * 400, cam;
      cam = side ? view([0, 1], [(x0 + len * s - W / 2) / s, 400], h, { f: f, cx: W / 2, yh: yh }) : camera({ p1: [x0, yb], p2: [x0 + o.lw * s, yb], yh: yh, f: f, cx: W / 2 }, o.lw);
      return ready(o).then(function () { return new Promise(function (ok) {
        render(Object.assign({ D: D, cam: cam, tex: tex, sun: o.sun }, DAY), W, H, 1, 20, function (a) { var k = document.createElement('canvas'); k.width = W; k.height = H; var x = k.getContext('2d'); x.fillStyle = '#EEF2F5'; x.fillRect(0, 0, W, yb); x.fillStyle = '#CFCAC0'; x.fillRect(0, yb, W, H - yb); x.drawImage(a, 0, 0); ok({ c: k, s: s, yb: yb, x0: x0 }); });
      }); });
    };
    K.stop = function () { if (street.stop) { street.stop(); street.stop = null; } };
    /* the house in its street (Egyptian, or Gulf when o.cc is set): neighbours, blocks behind, parked cars, real sky and trees */
    K.street = function (D, W) {
      if (street.pic && street.D === D) return Promise.resolve(street.pic); K.stop();
      var o = D.o, H = Math.round(W * 0.62), a = -0.3, villa = o.type === 'villa', size = Math.max(o.lw * (villa ? 1.5 : 1.7), D.top * 2), f = W * 0.86, dist = size * 0.86 / 0.62 + o.ld * 0.12, h = Math.max(4.6, D.top * 0.62);
      var ex = [Math.cos(a), Math.sin(a)], ey = [-ex[1], ex[0]], mx = o.lw * 0.52, my = D.f.y, P = [-(mx * ex[0] + my * ey[0]), dist - (mx * ex[1] + my * ey[1])], yh = H * 0.56 + f * (D.top * 0.5 - h) / dist, cam = view(ex, P, h, { f: f, cx: W / 2, yh: yh }), st = streetOf(D), stopped = false;
      street.stop = function () { stopped = true; };
      return Promise.all([ready(o, true), need('sky-day'), carMesh()]).then(function (r) {
        return new Promise(function (ok) {
          if (stopped) return; var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), l = { sky: lin('#5F8FCB'), hor: lin('#C9D8E6'), ground: lin('#A89A84'), warm: 0.15, expo: 1 };
          street.stop = render(Object.assign({ D: D, cam: cam, tex: tex, sun: o.sun, near: st.near, more: st.more, haze: 380 }, l), W, H, 1, 14, function (a) {
            street.stop = null; if (r[1]) x.drawImage(r[1], 1330, 60, 700, 452, 0, yh - W * 452 / 700, W, W * 452 / 700); x.fillStyle = '#C9D8E6'; x.fillRect(0, yh - 1, W, H);
            x.drawImage(a, 0, 0);
            if (r[2] && tex.car) st.cars.forEach(function (q) { drawMesh(x, r[2], tex.car, cam, q[0], q[1], -0.12, q[2], q[2] ? 2.2 : 3); });
            [[-1.2, 4.2, 'treeA'], [o.lw + 1.2, 4, 'treeB'], [-17, 4.6, 'treeB'], [o.lw + 15, 4.4, 'treeA'], [-31, 4.3, 'treeA'], [o.lw + 30, 4.3, 'treeB']].sort(function (p, q) { return Math.abs(q[0]) - Math.abs(p[0]); }).forEach(function (t) { o.cc ? plant(x, cam, tree1(), t[0], -1.3, t[1] * (t[2] === 'treeA' ? 1.75 : 1.5), l, 0.5) : plant(x, cam, pics[t[2]], t[0], -1.3, t[1], l, t[2] === 'treeA' ? 0.48 : 0.27); });
            street.pic = c; street.D = D; ok(c);
          });
        });
      });
    };
    return K;
  }
  function count(D, kinds) { return D.floors.reduce(function (s, f) { return s + f.rooms.filter(function (r) { return kinds.indexOf(r.k) > -1; }).length; }, 0); }
  /* what the house costs in Egypt, with the rates of data.js (S = window.SITE) */
  function cost(S, D, EN) {
    var FA = S.calc.facade, FI = S.calc.finish, BU = S.calc.build, L = function (ar, en) { return EN ? en : ar; }, fmt = function (n) { return Math.round(n).toLocaleString('en-US'); }, m1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('en-US'); };
    var o = D.o, a = D.area, n = o.floors, m2 = a * n + a * BU.foundationPct / 100, st = S.prices.steel.rows[0], ce = S.prices.cement.rows[0], br = S.prices.brick.rows[0];
    var sT = m2 * BU.steelKg / 1000, cT = m2 * BU.cementKg / 1000, bk = m2 * BU.bricks, sa = m2 * BU.sandM3, gv = m2 * BU.gravelM3, nm = function (r) { return EN ? r.name_en || r.name : r.name; };
    var g = [{ t: L('الهيكل والمباني', 'Structure & masonry'), rows: [
      [L('حديد تسليح', 'Rebar steel'), sT * st.price, m1(sT) + L(' طن × ', ' t × ') + fmt(st.price) + ' (' + nm(st) + ')'],
      [L('أسمنت', 'Cement'), cT * ce.price, m1(cT) + L(' طن × ', ' t × ') + fmt(ce.price)],
      [L('طوب أحمر', 'Red bricks'), bk / 1000 * br.price, fmt(bk) + L(' طوبة', ' bricks')],
      [L('رمل وزلط', 'Sand & gravel'), sa * BU.sandPrice + gv * BU.gravelPrice, fmt(sa) + ' + ' + fmt(gv) + L(' م³', ' m³')],
      [L('مصنعية الهيكل والمباني', 'Structure & masonry labour'), m2 * BU.labour[o.lvl], fmt(m2) + L(' م² × ', ' m² × ') + fmt(BU.labour[o.lvl])]
    ] }];
    var T = FA.types.filter(function (t) { return t.id === o.mat; })[0], P = FA.types[0], hh = n * FA.floorHeight, k = 1 - FA.openingsPct / 100, open = D.f.open;
    var gm = (open ? 2 * (D.f.w + D.f.d) : D.f.w) * hh, gs = open ? 0 : D.f.w * hh, pl = (T.needsPlaster ? gm : 0) + gs, fr = [[(EN ? T.name_en : T.name), gm * k * T.rate, fmt(gm * k) + L(' م² × ', ' m² × ') + fmt(T.rate)]];
    if (gs) fr.push([L('دهان الواجهة الخلفية', 'Paint for the back wall'), gs * k * P.rate, fmt(gs * k) + L(' م² × ', ' m² × ') + fmt(P.rate)]);
    if (pl) fr.push([L('محارة خارجية', 'Exterior plaster'), pl * k * FA.plaster, fmt(pl * k) + L(' م² × ', ' m² × ') + fmt(FA.plaster)]);
    fr.push([L('سقالات', 'Scaffolding'), (gm + gs) * FA.scaffold, fmt(gm + gs) + L(' م² × ', ' m² × ') + fmt(FA.scaffold)]);
    g.push({ t: L('تشطيب الواجهات', 'Facade finishing'), rows: fr });
    if (o.fin !== 'none') {
      var ba = count(D, ['bath', 'ens', 'wc']), ki = count(D, ['kitchen']);
      g.push({ t: L('التشطيب الداخلي', 'Interior finishing') + ' (' + (EN ? FI.levels_en : FI.levels)[o.fin] + ')', rows: FI.items.filter(function (i) { return !i.optional; }).map(function (i) {
        var q = i.per === 'm2' ? a * n : i.per === 'bath' ? ba : i.per === 'wet' ? ba + ki : 1, r = i.rate[o.fin];
        return [EN ? i.name_en : i.name, q * r, fmt(q) + (i.per === 'm2' ? L(' م² × ', ' m² × ') : ' × ') + fmt(r)];
      }).filter(function (r) { return r[1] > 0; }) });
    }
    g.forEach(function (x) { x.sum = x.rows.reduce(function (s, r) { return s + r[1]; }, 0); });
    var total = g.reduce(function (s, x) { return s + x.sum; }, 0);
    return { groups: g, total: total, lo: total * 0.9, hi: total * 1.15, per: total / (a * n), built: a * n, beds: count(D, ['bed', 'master', 'guest']), baths: count(D, ['bath', 'ens', 'wc']) };
  }
  /* the "what this number covers" box for Egypt (calculator-land, calculator-plan) */
  function scope(S, D, c, EN) {
    var L = function (ar, en) { return EN ? en : ar; }, n = D.o.floors, BU = S.calc.build, p = BU.foundationPct / 100, f = Math.round(c.groups[0].sum * p / (n + p)).toLocaleString('en-US'), none = D.o.fin === 'none';
    var fin = L('التشطيب الداخلي: محارة وكهربا وسباكة وأرضيات ودهان وأبواب وتجهيز الحمامات', 'Interior finishing: plaster, electrical, plumbing, floors, paint, doors and bathroom fit-out');
    return window.BINA_SCOPE({
      lead: n === 1 ? L('دور واحد بس، هو الأرضي.', 'One floor only: the ground floor.') : L(window.BINA_FLOORS(n) + '، والأرضي محسوب منهم.', window.BINA_FLOORS(n, 1) + ', counting the ground floor.'),
      yes: [L('الأساسات (القواعد والسملات): حوالي <b class="num">' + f + '</b> جنيه، لتربة عادية', 'Foundations (footings and tie beams): about EGP <b class="num">' + f + '</b>, for ordinary soil'), L('الأعمدة وسقف خرسانة لكل دور', 'Columns and a concrete slab over each floor'), L('حيطان الطوب الأحمر', 'Red-brick walls'), L('تشطيب الواجهات', 'Facade finishing')].concat(none ? [] : [fin]),
      no: (none ? [fin] : []).concat([L('الحفر والردم والعزل', 'Excavation, backfill and waterproofing'), L('الأرض والترخيص وأتعاب المهندس', 'Land, permits and engineer’s fees'), L('الأسانسير والسور والحديقة ووحدات المطبخ', 'Lift, fence, garden and kitchen units')]),
      slab: window.BINA_SLAB_EG(EN)
    });
  }
  /* pages: [{ w, h, d: jpeg bytes }] → an A4 landscape PDF */
  function pdf(im) {
    var parts = [], len = 0, off = [], enc = new TextEncoder(), add = function (s) { var b = typeof s === 'string' ? enc.encode(s) : s; parts.push(b); len += b.length; }, obj = function (n, f) { off[n] = len; add(n + ' 0 obj\n'); f(); add('\nendobj\n'); };
    add('%PDF-1.4\n%\u00e2\u00e3\n'); obj(1, function () { add('<</Type/Catalog/Pages 2 0 R>>'); }); obj(2, function () { add('<</Type/Pages/Count ' + im.length + '/Kids[' + im.map(function (_, i) { return 3 + i * 3 + ' 0 R'; }).join(' ') + ']>>'); });
    im.forEach(function (g, i) {
      var n = 3 + i * 3, cs = 'q 841.89 0 0 595.28 0 0 cm /I Do Q';
      obj(n, function () { add('<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</I ' + (n + 1) + ' 0 R>>>>/Contents ' + (n + 2) + ' 0 R>>'); });
      obj(n + 1, function () { add('<</Type/XObject/Subtype/Image/Width ' + g.w + '/Height ' + g.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + g.d.length + '>>stream\n'); add(g.d); add('\nendstream'); });
      obj(n + 2, function () { add('<</Length ' + cs.length + '>>stream\n' + cs + '\nendstream'); });
    });
    var at = len, N = off.length; add('xref\n0 ' + N + '\n0000000000 65535 f \n'); for (var i = 1; i < N; i++) add(('0000000000' + off[i]).slice(-10) + ' 00000 n \n');
    add('trailer\n<</Size ' + N + '/Root 1 0 R>>\nstartxref\n' + at + '\n%%EOF'); return new Blob(parts, { type: 'application/pdf' });
  }

  /* the logo (mark + two-colour name, as outlines so no font is needed) and the site address, for the dark header of PDFs and boards.
     edge = the end side of the header; English runs to the right edge, Arabic to the left */
  var LOGO = { m: ["M626 328H514L477 365V424L498 445L477 466V531L514 568H626V550H521L495 524V474L515 454H596V550H614V454H626V436H614V346H626ZM596 346V436H515L495 416V373L521 346Z", "M626 328H769V346H725V427H769V445H725V459H769V477H725V550H769V568H626ZM645 346V550H707V477H668V459H707V445H668V427H707V346Z"], en: ["M824 434V343H868Q886 343 894 350Q903 356 903 367Q903 374 899 379Q896 384 890 387Q884 390 876 390L878 385Q887 385 893 388Q900 390 904 396Q907 401 907 409Q907 421 898 427Q889 434 871 434ZM845 418H870Q878 418 882 415Q886 413 886 407Q886 401 882 398Q878 396 870 396H843V380H866Q874 380 878 378Q882 375 882 370Q882 364 878 362Q874 359 866 359H845ZM922 434V364H942V434ZM932 354Q927 354 923 351Q920 348 920 343Q920 338 923 335Q927 332 932 332Q938 332 941 335Q945 338 945 343Q945 348 941 351Q938 354 932 354ZM961 434V364H981V383L977 378Q981 371 988 367Q995 363 1004 363Q1012 363 1019 366Q1025 370 1029 376Q1033 383 1033 394V434H1012V397Q1012 389 1009 385Q1005 381 998 381Q993 381 990 383Q986 385 984 389Q981 393 981 399V434ZM1094 434V420L1093 417V393Q1093 386 1089 383Q1085 379 1076 379Q1071 379 1065 381Q1060 383 1056 386L1049 371Q1055 367 1063 365Q1071 363 1079 363Q1095 363 1104 371Q1113 378 1113 394V434ZM1073 435Q1064 435 1059 432Q1053 429 1050 425Q1046 420 1046 414Q1046 408 1049 403Q1053 398 1059 396Q1066 393 1076 393H1095V405H1079Q1072 405 1069 407Q1066 409 1066 413Q1066 417 1069 419Q1072 421 1078 421Q1083 421 1087 419Q1091 417 1093 412L1096 421Q1093 428 1088 432Q1082 435 1073 435Z", "M824 564V473H845V564ZM865 564V494H885V513L881 508Q885 501 892 497Q899 493 908 493Q916 493 923 496Q929 500 933 506Q937 513 937 524V564H916V527Q916 519 913 515Q909 511 902 511Q897 511 894 513Q890 515 888 519Q885 523 885 529V564ZM986 565Q976 565 968 561Q960 556 955 548Q951 540 951 529Q951 518 955 510Q960 502 968 497Q976 493 986 493Q994 493 1001 497Q1008 501 1011 509Q1015 517 1015 529Q1015 541 1011 549Q1008 557 1001 561Q995 565 986 565ZM989 548Q994 548 998 546Q1002 544 1005 539Q1007 535 1007 529Q1007 523 1005 519Q1002 514 998 512Q994 510 989 510Q984 510 980 512Q976 514 974 519Q971 523 971 529Q971 535 974 539Q976 544 980 546Q984 548 989 548ZM1007 564V550L1008 529L1007 508V468H1027V564ZM1080 565Q1068 565 1059 560Q1050 556 1045 548Q1040 539 1040 529Q1040 518 1045 510Q1050 502 1059 498Q1067 493 1078 493Q1088 493 1096 497Q1104 502 1109 510Q1114 518 1114 529Q1114 530 1114 532Q1114 533 1114 535H1057V523H1103L1095 526Q1095 521 1093 517Q1091 513 1087 511Q1083 508 1078 508Q1073 508 1069 511Q1065 513 1062 517Q1060 521 1060 527V530Q1060 536 1063 540Q1065 544 1070 547Q1075 549 1081 549Q1086 549 1091 547Q1095 545 1098 542L1109 554Q1104 559 1097 562Q1090 565 1080 565ZM1117 564 1148 523 1148 534 1118 494H1140L1159 520L1151 520L1170 494H1192L1162 534V523L1193 564H1170L1150 536L1159 537L1139 564Z"], ar: ["M198 418Q192 418 187 416Q181 413 176 409L188 397Q191 399 193 400Q196 401 198 401H226L216 410V378Q216 376 215 371Q215 366 214 360Q213 354 212 348L231 345Q232 350 233 356Q234 363 234 369Q235 374 235 378V418ZM99 376V359H130V376ZM130 418V345H149V418ZM149 418V401H161Q166 401 168 400Q171 398 172 394Q173 390 173 381V352H192V381Q192 394 189 402Q185 410 179 414Q172 418 161 418ZM67 454Q65 454 63 454Q61 454 58 454L59 437Q62 437 64 437Q66 437 67 437Q72 437 76 433Q79 428 79 420V345H99V420Q99 430 95 438Q91 446 84 450Q77 454 67 454ZM174 309V294H191V309ZM160 331V315H179V331ZM186 331V315H205V331ZM320 418V401H336V418ZM281 454Q276 454 270 453Q264 453 257 451L260 436Q267 437 272 437Q277 437 281 437Q291 437 296 434Q301 430 301 422V358L306 362H287Q281 362 278 363Q274 364 272 369Q271 373 271 382Q271 390 272 394Q274 398 277 400Q281 401 287 401H301V418H287Q275 418 267 414Q259 410 255 402Q251 394 251 382Q251 370 255 361Q259 353 267 349Q275 345 287 345H320V422Q320 432 315 439Q311 447 302 450Q293 454 281 454ZM336 418V401Q337 401 337 402Q338 402 338 403Q338 405 338 406Q339 408 339 410Q339 411 338 413Q338 415 338 416Q338 417 337 417Q337 418 336 418ZM280 330Q277 327 275 324Q274 321 274 317Q274 312 277 308Q279 304 283 302Q288 300 293 300Q296 300 298 300Q301 301 303 303L298 312Q297 311 296 311Q295 310 293 310Q290 310 288 312Q286 314 286 317Q286 319 287 320Q288 322 289 324ZM271 331V321H306V331ZM336 418V401H411L403 409V382Q403 374 401 369Q399 365 395 363Q390 361 383 361Q377 361 371 362Q365 363 362 364L374 353Q373 356 373 361Q372 366 371 372Q371 378 371 384Q371 389 371 394Q372 400 372 404Q373 408 373 410L355 415Q354 413 353 408Q353 404 352 397Q351 391 351 384Q351 376 352 369Q353 363 354 357Q355 352 355 348Q359 347 366 346Q374 344 383 344Q396 344 405 348Q413 352 418 360Q422 368 422 382V418ZM336 418Q335 418 334 417Q334 417 333 416Q333 415 333 413Q333 411 333 410Q333 407 333 405Q333 403 334 402Q335 401 336 401Z", "M134 553Q128 546 125 539Q122 533 122 525Q122 517 125 511Q128 504 133 499Q138 495 145 492Q152 489 160 489Q166 489 172 491Q177 492 182 495L173 509Q170 508 167 507Q164 506 161 506Q155 506 151 508Q146 511 144 515Q141 519 141 525Q141 529 143 533Q145 537 149 542ZM115 556V539H189V556ZM226 556V539H243V556ZM207 556V453H226V556ZM243 556V539Q244 539 244 540Q245 540 245 541Q245 543 245 544Q246 546 246 548Q246 549 245 551Q245 553 245 554Q245 555 244 555Q244 556 243 556ZM278 556V539H293V556ZM243 556Q242 556 241 555Q241 555 240 554Q240 553 240 551Q240 549 240 548Q240 545 240 543Q240 541 241 540Q242 539 243 539ZM243 556V539H269L258 549V483H278V556ZM293 556V539Q294 539 294 540Q295 540 295 541Q296 543 296 544Q296 546 296 548Q296 549 296 551Q296 553 295 554Q295 555 294 555Q294 556 293 556ZM258 469V453H278V469ZM328 556V539H343V556ZM293 556Q292 556 292 555Q291 555 291 554Q290 553 290 551Q290 549 290 548Q290 545 290 543Q291 541 291 540Q292 539 293 539ZM293 556V539H320L308 549V483H328V556ZM343 556V539Q344 539 345 540Q345 540 345 541Q346 543 346 544Q346 546 346 548Q346 549 346 551Q346 553 345 554Q345 555 345 555Q344 556 343 556ZM308 587V570H328V587ZM360 556V453H379V556ZM343 556V539H360V556ZM343 556Q342 556 342 555Q341 555 341 554Q341 553 340 551Q340 549 340 548Q340 545 341 543Q341 541 341 540Q342 539 343 539ZM403 556V453H422V556Z"] };
  function brand(x, edge, cy, h, en) {
    var k = h / 240, size = h * 0.46, n = (en ? 369 : 364) * k, d, t = 'binaindex.com';
    x.save(); x.font = '600 ' + size + 'px Cairo, system-ui, sans-serif'; x.direction = 'ltr'; x.textAlign = en ? 'right' : 'left'; x.textBaseline = 'middle'; x.fillStyle = '#C9C5BC'; x.fillText(t, edge, cy);
    d = x.measureText(t).width + h * 0.5; x.translate(en ? edge - d - n - 824 * k : edge + d + n - 422 * k, cy - 448 * k); x.scale(k, k);
    LOGO.m.concat(LOGO[en ? 'en' : 'ar']).forEach(function (p, i) { x.fillStyle = i % 2 ? '#FF5A0F' : '#FFFFFF'; x.fill(new Path2D(p), i < 2 ? 'evenodd' : 'nonzero'); }); x.restore();
  }
  window.LandDraw = { scope: scope, brand: brand, kit: kit, cost: cost, count: count, pdf: pdf, view: view, street: streetOf, palm: palm, mesh: mesh, drawMesh: drawMesh, FH: FH, ZP: ZP, design: design, camera: camera, render: render, mips: mips, TONES: TONES, lin: lin, clamp: clamp, WALL: T };
})();
