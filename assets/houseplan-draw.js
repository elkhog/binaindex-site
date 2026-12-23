/* calculator-plan, part 2: draws a plan flat (walls, doors, furniture) and as a model seen from above that can be turned.
   The model is a small z-buffer renderer on a 2D canvas, so it needs no WebGL. */
(function () {
  'use strict';
  var HP = window.HousePlan, G = window.LandDraw, FONT = 'Cairo, system-ui, sans-serif', INK = '#1C1F23';
  var FILL = { living: '#FBEFE2', family: '#FBEFE2', dining: '#FBEFE2', bed: '#EAF0F5', master: '#EAF0F5', guest: '#EAF0F5', office: '#EFEAF4', maid: '#EAF0F5', kitchen: '#F3EBD3', laundry: '#F3EBD3', store: '#ECEAE5', garage: '#E4E3DF', bath: '#DDEBE8', wc: '#DDEBE8', ens: '#DDEBE8', dress: '#F1E7E2', stair: '#ECEAE5', lobby: '#F6F4EF', hall: '#FAF8F4', shaft: '#CFCBC2' };
  var m1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('en-US'); };
  function text(x, s, px, py, size, o) { o = o || {}; x.font = (o.w || 400) + ' ' + size + 'px ' + FONT; x.fillStyle = o.c || INK; x.textAlign = o.a || 'center'; x.textBaseline = 'middle'; x.direction = o.rtl ? 'rtl' : 'ltr'; x.fillText(s, px, py, o.max); }

  /* ---------- flat ---------- */
  /* opt: { en, thumb, sel: room id, dims } → { X, Y, s } to turn metres into pixels */
  function plan(x, B, l, bx, by, bw, bh, opt) {
    opt = opt || {}; var F = B.floors[l], th = opt.thumb, pad = th ? 4 : 46, out = B.out.filter(function (o) { return o.l === l; }), up = out.some(function (o) { return o.k === 'terrace'; }) ? 2.6 : 0, dn = out.some(function (o) { return o.k === 'balcony'; }) ? 1.3 : l === 0 ? 0.7 : 0;
    var s = Math.min((bw - pad * 2) / B.W, (bh - pad * 2) / (B.H + up + dn)), ox = bx + (bw - B.W * s) / 2, oy = by + (bh - (B.H + up + dn) * s) / 2, X = function (v) { return ox + v * s; }, Y = function (v) { return oy + (B.H + up - v) * s; };
    var rc = function (a, f, st, w) { x.beginPath(); x.rect(X(a.x0), Y(a.y1), (a.x1 - a.x0) * s, (a.y1 - a.y0) * s); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.strokeStyle = st; x.lineWidth = w || 1; x.stroke(); } };
    x.save(); x.lineCap = 'butt'; x.lineJoin = 'miter';
    out.forEach(function (o) { rc(o, '#EFEDE6', '#8b8f96', 1.2); if (th) return; x.strokeStyle = '#d6d2c8'; x.lineWidth = 1; x.beginPath(); for (var v = o.x0 + 0.6; v < o.x1; v += 0.6) { x.moveTo(X(v), Y(o.y0)); x.lineTo(X(v), Y(o.y1)); } x.stroke(); var t = o.k === 'terrace' ? ['تراس', 'Terrace'] : ['بلكونة', 'Balcony']; text(x, t[opt.en ? 1 : 0], X((o.x0 + o.x1) / 2), Y((o.y0 + o.y1) / 2), Math.min(17, s * 0.42), { w: 600, c: '#5B6068' }); });
    F.rooms.forEach(function (r) { rc(r, FILL[r.k]); });
    if (!th) F.rooms.forEach(function (r) { r.items.forEach(function (i) { item(x, i, X, Y, s); }); });
    if (opt.sel != null) F.rooms.forEach(function (r) { if (r.id === opt.sel) rc(r, 'rgba(194,65,12,.16)', '#C2410C', 4); });
    /* walls */
    F.walls.forEach(function (w) {
      var t = (w.ext ? 0.24 : 0.12) * s, in0 = w.ext ? (w.at < 0.01 ? 0.12 : -0.12) : 0, P = function (a, d) { return w.hor ? [X(a), Y(w.at + in0 + d)] : [X(w.at + in0 + d), Y(a)]; }, ln = function (a, b, d, lw, c) { var p = P(a, d), q = P(b, d); x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); };
      var e = 0.06, top = w.hor ? B.W : B.H, A = Math.max(0, w.a - e), Q = Math.min(top, w.b + e);
      if (!w.t) return ln(A, Q, 0, Math.max(th ? 1.6 : 2.5, t), INK);
      if (w.t === 'win') { ln(w.a, w.b, 0, t, '#fff'); if (th) return ln(w.a, w.b, 0, 1.4, '#7FA3BA'); [-0.1, 0, 0.1].forEach(function (d) { ln(w.a, w.b, d, d ? 1.2 : 2.4, d ? INK : '#7FA3BA'); }); return; }
      if (w.t === 'gar' && !th) { x.setLineDash([8, 5]); ln(w.a, w.b, 0, 2, '#5B6068'); x.setLineDash([]); }
      if (w.t === 'front') { ln(w.a, w.b, -0.12, 2, '#C2410C'); if (!th) { var c = (w.a + w.b) / 2, tp = [X(c), Y(-0.15)], z = 11; x.fillStyle = '#C2410C'; x.beginPath(); x.moveTo(tp[0], tp[1]); x.lineTo(tp[0] - z, tp[1] + z * 1.4); x.lineTo(tp[0] + z, tp[1] + z * 1.4); x.fill(); } }
      if ((w.t === 'door' || w.t === 'front') && !th) {
        var d = F.doors.filter(function (d) { return !d.open && !!d.hor === !!w.hor && Math.abs((d.hor ? d.y : d.x) - w.at) < 0.02 && Math.abs((d.hor ? d.x : d.y) - (w.a + w.b) / 2) < 0.02; })[0], R = d ? d.r : F.ent, L = w.b - w.a, sg = R ? ((w.hor ? (R.y0 + R.y1) / 2 : (R.x0 + R.x1) / 2) > w.at ? 1 : -1) : 1, half = w.t === 'front';
        var arc = function (hinge, dir, len) { var h = P(hinge, 0), tip = P(hinge, sg * len), end = P(hinge + dir * len, 0), a0 = Math.atan2(tip[1] - h[1], tip[0] - h[0]), a1 = Math.atan2(end[1] - h[1], end[0] - h[0]), k = a1 - a0; while (k > Math.PI) k -= 2 * Math.PI; while (k < -Math.PI) k += 2 * Math.PI; x.strokeStyle = '#5B6068'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(h[0], h[1]); x.lineTo(tip[0], tip[1]); x.arc(h[0], h[1], len * s, a0, a1, k < 0); x.stroke(); };
        if (half) { arc(w.a, 1, L / 2); arc(w.b, -1, L / 2); } else arc(w.a, 1, L);
      }
    });
    if (!th) {
      F.rooms.forEach(function (r) {
        var w = (r.x1 - r.x0) * s, h = (r.y1 - r.y0) * s, z = Math.min(20, s * 0.44), nm = HP.K[r.k].n[opt.en ? 1 : 0], cx = X((r.x0 + r.x1) / 2), cy = Y((r.y0 + r.y1) / 2), up = h > w * 1.6 && w < 64;
        if (r.spine && B.p.dir === 'V' && r.k !== 'hall') cy = Y(r.y0 + (r.y1 - r.y0) * 0.3);
        x.font = '700 ' + z + 'px ' + FONT; z = Math.max(9, z * Math.min(1, ((up ? h : w) - 8) / x.measureText(nm).width)); var two = !up && h > 60 && w > 52, ww = Math.min((up ? h : w) - 4, Math.max(x.measureText(nm).width * Math.min(1, z / 20), two ? 62 : 0) + 10);
        x.save(); x.translate(cx, cy); if (up) x.rotate(-Math.PI / 2); x.fillStyle = 'rgba(255,255,255,.78)'; x.fillRect(-ww / 2, two ? -z * 1.25 : -z * 0.75, ww, two ? z * 2.5 : z * 1.5);
        text(x, nm, 0, two ? -z * 0.55 : 0, z, { w: 700, rtl: !opt.en }); if (two) text(x, m1(r.x1 - r.x0) + ' × ' + m1(r.y1 - r.y0), 0, z * 0.7, z * 0.8, { c: '#4B5058' }); x.restore();
      });
      var dim = function (a, b, at, label, v) { x.strokeStyle = '#5B6068'; x.lineWidth = 1.4; x.beginPath(); if (v) { x.moveTo(at, a); x.lineTo(at, b); [a, b].forEach(function (q) { x.moveTo(at - 5, q + 5); x.lineTo(at + 5, q - 5); }); } else { x.moveTo(a, at); x.lineTo(b, at); [a, b].forEach(function (q) { x.moveTo(q - 5, at + 5); x.lineTo(q + 5, at - 5); }); } x.stroke(); x.save(); if (v) { x.translate(at - 13, (a + b) / 2); x.rotate(-Math.PI / 2); text(x, label, 0, 0, 16, { w: 600, c: '#4B5058' }); } else text(x, label, (a + b) / 2, at + 15, 16, { w: 600, c: '#4B5058' }); x.restore(); };
      var u = opt.en ? ' m' : ' م'; dim(X(0), X(B.W), Y(-dn) + 14, m1(B.W) + u); dim(Y(0), Y(B.H), X(0) - 16, m1(B.H) + u, true);
    }
    x.restore(); return { X: X, Y: Y, s: s, x: function (p) { return (p - ox) / s; }, y: function (p) { return B.H + up - (p - oy) / s; } };
  }
  /* furniture as thin line symbols; drawn in a frame where the item faces +y */
  function item(x, i, X, Y, s) {
    var w = i.x1 - i.x0, d = i.y1 - i.y0, side = i.f % 2, W = (side ? d : w) * s, D = (side ? w : d) * s, r = function (a, b, c, e, f, k) { x.beginPath(); if (k && x.roundRect) x.roundRect(a, b, c, e, k); else x.rect(a, b, c, e); if (f !== 0) { x.fillStyle = f || '#fff'; x.fill(); } x.stroke(); }, c = function (a, b, q, f) { x.beginPath(); x.arc(a, b, q, 0, 7); if (f) { x.fillStyle = f; x.fill(); } x.stroke(); };
    x.save(); x.translate(X((i.x0 + i.x1) / 2), Y((i.y0 + i.y1) / 2)); x.rotate([Math.PI, -Math.PI / 2, 0, Math.PI / 2][i.f]); x.translate(-W / 2, -D / 2); /* the wall is now at the top */
    x.strokeStyle = '#8b8f96'; x.lineWidth = 1.1; var g = s * 0.08;
    switch (i.t) {
      case 'bed': var bw = i.bw * s, l = (W - bw) / 2, n = l > 0.35 * s ? 0.45 * s : 0; r(l, 0, bw, D, '#fff', g); r(l, D * 0.32, bw, D * 0.68, '#F1EDE4', g); if (i.bw > 1.4) { r(l + bw * 0.06, g, bw * 0.4, D * 0.2, '#fff', g); r(l + bw * 0.54, g, bw * 0.4, D * 0.2, '#fff', g); } else r(l + bw * 0.15, g, bw * 0.7, D * 0.2, '#fff', g); if (n) { r(l - n, 0, n - 2, n); r(l + bw + 2, 0, n - 2, n); } break;
      case 'sofa': r(0, 0, W, D, '#fff', g * 2); r(D * 0.2, D * 0.28, W - D * 0.4, D * 0.72, '#F6F1E8', g); x.beginPath(); x.moveTo(W / 2, D * 0.28); x.lineTo(W / 2, D); x.stroke(); break;
      case 'chair': r(0, 0, W, D, '#fff', g * 2); r(W * 0.18, D * 0.25, W * 0.64, D * 0.75, '#F6F1E8', g); break;
      case 'rug': x.globalAlpha = 0.6; r(0, 0, W, D, '#EADBC6'); break;
      case 'table': case 'desk': case 'console': case 'island': r(0, 0, W, D, '#fff', i.t === 'table' ? g : 2); if (i.t === 'desk') c(W / 2, D + s * 0.22, s * 0.2, '#fff'); if (i.t === 'island') { c(W * 0.3, D / 2, s * 0.1); c(W * 0.6, D / 2, s * 0.1); } break;
      case 'tv': r(0, 0, W, D); x.fillStyle = '#4B5058'; x.fillRect(W * 0.1, D * 0.35, W * 0.8, 3); break;
      case 'plant': c(W / 2, D / 2, W / 2, '#DCE6CF'); c(W / 2, D / 2, W / 4); break;
      case 'dine': var e = 0.5 * s, q = Math.max(2, Math.floor(W / (0.62 * s))); for (var k = 0; k < q; k++) { var px = W * (k + 0.5) / q - 0.2 * s; r(px, e - 0.36 * s, 0.4 * s, 0.4 * s, '#F6F1E8', g); r(px, D - e - 0.04 * s, 0.4 * s, 0.4 * s, '#F6F1E8', g); } r(0, e, W, D - 2 * e, '#fff', g); break;
      case 'robe': r(0, 0, W, D); x.beginPath(); x.moveTo(0, D / 2); x.lineTo(W, D / 2); for (k = 0.18 * s; k < W; k += 0.18 * s) { x.moveTo(k, D * 0.2); x.lineTo(k + 2, D * 0.8); } x.stroke(); break;
      case 'shelf': r(0, 0, W, D); x.beginPath(); for (k = 0.4 * s; k < W; k += 0.4 * s) { x.moveTo(k, 0); x.lineTo(k, D); } x.stroke(); break;
      case 'counter': r(0, 0, W, D); if (i.sink) { r(W / 2 - 0.4 * s, D * 0.2, 0.36 * s, D * 0.6, '#EAF0F5', g); r(W / 2 + 0.02 * s, D * 0.2, 0.36 * s, D * 0.6, '#EAF0F5', g); } if (i.hob) [[-1, 0.3], [1, 0.3], [-1, 0.7], [1, 0.7]].forEach(function (p) { c(W / 2 + p[0] * 0.14 * s, D * p[1], s * 0.08); }); break;
      case 'fridge': r(0, 0, W, D); x.beginPath(); x.moveTo(0, D * 0.85); x.lineTo(W, D * 0.85); x.moveTo(0, 0); x.lineTo(W, D * 0.85); x.stroke(); break;
      case 'washer': q = Math.max(1, Math.round(W / (0.62 * s))); for (k = 0; k < q; k++) { r(W * k / q, 0, W / q, D); c(W * (k + 0.5) / q, D / 2, W / q * 0.32); } break;
      case 'tub': r(0, 0, W, D); r(g, g, W - 2 * g, D - 2 * g, '#EAF3F5', D * 0.4); c(W * 0.12, D / 2, 2.5); break;
      case 'shower': r(0, 0, W, D, '#EAF3F5'); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, D); x.moveTo(W, 0); x.lineTo(0, D); x.stroke(); c(W / 2, D / 2, 3, '#fff'); break;
      case 'toilet': r(0, 0, W, D * 0.28); x.beginPath(); x.ellipse(W / 2, D * 0.62, W * 0.42, D * 0.36, 0, 0, 7); x.fillStyle = '#fff'; x.fill(); x.stroke(); break;
      case 'basin': r(0, 0, W, D); x.beginPath(); x.ellipse(W / 2, D * 0.52, W * 0.3, D * 0.3, 0, 0, 7); x.stroke(); break;
      case 'car': r(0, 0, W, D, '#fff', W * 0.22); r(W * 0.1, D * 0.2, W * 0.8, D * 0.16, '#DDE6EC', 4); r(W * 0.12, D * 0.72, W * 0.76, D * 0.12, '#DDE6EC', 4); break;
      case 'steps': var f = W * 0.5, o0 = D * 0.2, o1 = D * 0.8; x.beginPath(); for (k = 0; k <= 9; k++) { var v = o0 + (o1 - o0) * k / 9; x.moveTo(0, v); x.lineTo(W, v); } x.moveTo(f, o0); x.lineTo(f, o1); x.stroke(); break;
    }
    x.restore();
  }

  /* ---------- the model ---------- */
  var L = G.lin, COL = { wall: L('#F1EEE7'), top: L('#4A4E55'), ext: L('#D9C7A8'), glass: L('#A9C6D6'), wood: L('#B98A5C'), oak: L('#C9A57C'), tile: L('#DCDDD8'), wet: L('#BFD3D3'), slab: L('#BDB9B0'), grass: L('#8FA05F'), pave: L('#CFC8BA'), white: L('#F4F2EE'), cloth: L('#8C9AA6'), cloth2: L('#C97B4A'), cream: L('#E9DFCC'), dark: L('#3A3D42'), steel: L('#B9BEC2'), green: L('#5E7A3C'), red: L('#9A3B24'), rug: L('#D8B892'), stone: L('#8E8A83') };
  var FLOOR = { bath: 'wet', wc: 'wet', ens: 'wet', kitchen: 'tile', laundry: 'tile', garage: 'slab', store: 'tile', stair: 'tile', lobby: 'tile', hall: 'tile', shaft: 'slab' };
  function model(B, l, hgt) { /* boxes: [x0, y0, z0, x1, y1, z1, colour, pattern] */
    var F = B.floors[l], A = [], h = hgt || 1.6, b = function (x0, y0, z0, x1, y1, z1, c, p) { A.push([x0, y0, z0, x1, y1, z1, COL[c], p || 0]); };
    if (l === 0) b(-1.8, -2, -0.35, B.W + 1.8, B.H + 3, -0.3, 'grass', 3); b(-0.15, -0.15, -0.3, B.W + 0.15, B.H + 0.15, -0.02, 'slab');
    if (l === 0) { var e = F.op.filter(function (o) { return o.door; })[0]; b(e.c - 0.9, -2, -0.3, e.c + 0.9, -0.15, -0.16, 'pave', 2); F.op.forEach(function (o) { if (o.gar) b(o.c - 1.5, -2, -0.3, o.c + 1.5, -0.15, -0.2, 'pave', 2); }); }
    B.out.forEach(function (o) { if (o.l !== l) return; b(o.x0, o.y0, -0.3, o.x1, o.y1, -0.04, 'pave', 2); if (o.k === 'balcony') { b(o.x0, o.y0, -0.04, o.x1, o.y0 + 0.08, 0.95, 'glass'); b(o.x0, o.y0 + 0.08, -0.04, o.x0 + 0.08, o.y1, 0.95, 'glass'); b(o.x1 - 0.08, o.y0 + 0.08, -0.04, o.x1, o.y1, 0.95, 'glass'); } else { var cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2; b(cx - 0.5, cy - 0.35, -0.04, cx + 0.5, cy + 0.35, 0.65, 'oak'); [-1, 1].forEach(function (g) { b(cx + g * 0.95 - 0.25, cy - 0.25, -0.04, cx + g * 0.95 + 0.25, cy + 0.25, 0.4, 'cream'); b(cx + g * 1.2 - 0.04, cy - 0.25, 0.4, cx + g * 1.2 + 0.04, cy + 0.25, 0.85, 'cream'); }); } });
    F.rooms.forEach(function (r) { var c = FLOOR[r.k] || 'wood'; b(r.x0, r.y0, -0.02, r.x1, r.y1, 0, c, c === 'wood' ? 1 : 2); r.items.forEach(function (i) { solid(i, b, h); }); });
    F.walls.forEach(function (w) {
      var t = w.ext ? 0.24 : 0.12, a0 = w.ext ? (w.at < 0.01 ? 0 : -t) : -t / 2, bx = function (a, q, z0, z1, c, thin) { var o = thin ? t / 2 - 0.02 : 0, k0 = w.at + a0 + o, k1 = w.at + a0 + t - o; if (w.hor) b(a, k0, z0, q, k1, z1, c, c === 'wall' ? 4 : 0); else b(k0, a, z0, k1, q, z1, c, c === 'wall' ? 4 : 0); }, e = 0.06;
      if (!w.t) bx(Math.max(0, w.a - e), Math.min(w.hor ? B.W : B.H, w.b + e), 0, h, 'wall'); else if (w.t === 'win') { var sl = Math.min(w.sill, h - 0.15); if (sl > 0.1) bx(w.a, w.b, 0, sl, 'wall'); bx(w.a, w.b, sl, h, 'glass', 1); } else if (w.t === 'front') bx(w.a, w.b, 0, h, 'red', 1); else if (w.t === 'gar') bx(w.a, w.b, 0, 0.5, 'steel', 1);
    });
    return A;
  }
  function solid(i, put, h) { /* one piece of furniture as a few boxes; u runs along its wall, v away from it */
    var side = i.f % 2, W = side ? i.y1 - i.y0 : i.x1 - i.x0, D = side ? i.x1 - i.x0 : i.y1 - i.y0, b = function (u0, v0, z0, u1, v1, z1, c) { var q = i.f === 0 ? [i.x0 + u0, i.y0 + v0, i.x0 + u1, i.y0 + v1] : i.f === 2 ? [i.x0 + u0, i.y1 - v1, i.x0 + u1, i.y1 - v0] : i.f === 1 ? [i.x0 + v0, i.y0 + u0, i.x0 + v1, i.y0 + u1] : [i.x1 - v1, i.y0 + u0, i.x1 - v0, i.y0 + u1]; put(q[0], q[1], z0, q[2], q[3], z1, c); }, k, n;
    switch (i.t) {
      case 'bed': var l = (W - i.bw) / 2, r = l + i.bw; b(l, 0, 0, r, 0.08, 1, 'wood'); b(l, 0.08, 0, r, D, 0.28, 'wood'); b(l + 0.03, 0.08, 0.28, r - 0.03, D - 0.03, 0.5, 'white'); b(l, D * 0.4, 0.3, r, D, 0.55, i.bw > 1.7 ? 'cloth' : 'cloth2'); n = i.bw > 1.4 ? 2 : 1; for (k = 0; k < n; k++) b(l + i.bw * (k + 0.12) / n, 0.14, 0.5, l + i.bw * (k + 0.88) / n, 0.5, 0.62, 'white'); if (l > 0.3) { b(l - 0.45, 0, 0, l - 0.03, 0.4, 0.45, 'oak'); b(r + 0.03, 0, 0, r + 0.45, 0.4, 0.45, 'oak'); } break;
      case 'sofa': b(0, 0, 0, W, 0.22, 0.8, 'cloth'); b(0, 0.22, 0, 0.2, D, 0.6, 'cloth'); b(W - 0.2, 0.22, 0, W, D, 0.6, 'cloth'); b(0.2, 0.22, 0, W / 2 - 0.01, D - 0.03, 0.44, 'cream'); b(W / 2 + 0.01, 0.22, 0, W - 0.2, D - 0.03, 0.44, 'cream'); break;
      case 'chair': b(0, 0, 0, W, 0.18, 0.75, 'cloth2'); b(0, 0.18, 0, 0.14, D, 0.55, 'cloth2'); b(W - 0.14, 0.18, 0, W, D, 0.55, 'cloth2'); b(0.14, 0.18, 0, W - 0.14, D - 0.02, 0.42, 'cream'); break;
      case 'rug': b(0, 0, 0, W, D, 0.02, 'rug'); break;
      case 'table': b(0, 0, 0.34, W, D, 0.4, 'oak'); b(0.08, 0.08, 0.02, W - 0.08, D - 0.08, 0.34, 'dark'); break;
      case 'desk': b(0, 0, 0.68, W, D, 0.74, 'oak'); b(0, 0, 0, 0.06, D, 0.68, 'oak'); b(W - 0.06, 0, 0, W, D, 0.68, 'oak'); b(W / 2 - 0.25, 0.08, 0.74, W / 2 + 0.25, 0.12, 1.08, 'dark'); b(W / 2 - 0.2, D + 0.02, 0, W / 2 + 0.2, D + 0.42, 0.45, 'cloth'); break;
      case 'console': b(0, 0, 0, W, D, 0.8, 'oak'); break; case 'tv': b(0, 0, 0, W, D, 0.42, 'oak'); b(W * 0.12, 0.05, 0.5, W * 0.88, 0.1, 1.2, 'dark'); break;
      case 'plant': b(0.08, 0.08, 0, W - 0.08, D - 0.08, 0.32, 'white'); b(0.02, 0.02, 0.32, W - 0.02, D - 0.02, 0.8, 'green'); b(0.1, 0.1, 0.8, W - 0.1, D - 0.1, 1.05, 'green'); break;
      case 'dine': b(0, 0.5, 0.7, W, D - 0.5, 0.76, 'oak'); b(W * 0.12, D / 2 - 0.12, 0, W * 0.88, D / 2 + 0.12, 0.7, 'wood'); n = Math.max(2, Math.floor(W / 0.62)); for (k = 0; k < n; k++) { var c = W * (k + 0.5) / n; b(c - 0.2, 0.14, 0, c + 0.2, 0.54, 0.45, 'cream'); b(c - 0.2, 0.1, 0.45, c + 0.2, 0.14, 0.9, 'cream'); b(c - 0.2, D - 0.54, 0, c + 0.2, D - 0.14, 0.45, 'cream'); b(c - 0.2, D - 0.14, 0.45, c + 0.2, D - 0.1, 0.9, 'cream'); } break;
      case 'robe': n = Math.max(1, Math.round(W / 0.55)); for (k = 0; k < n; k++) b(W * k / n + 0.01, 0, 0, W * (k + 1) / n - 0.01, D, Math.max(1.5, h - 0.05), 'oak'); break;
      case 'shelf': b(0, 0, 0, W, D, 1.45, 'oak'); break;
      case 'counter': b(0, 0, 0, W, D - 0.03, 0.86, 'white'); b(0, 0, 0.86, W, D, 0.91, 'dark'); if (i.sink) b(W / 2 - 0.35, 0.12, 0.91, W / 2 + 0.35, 0.5, 0.92, 'steel'); if (i.hob) b(W / 2 - 0.3, 0.08, 0.91, W / 2 + 0.3, 0.54, 0.93, 'stone'); break;
      case 'island': b(0, 0, 0, W, D, 0.86, 'oak'); b(-0.04, -0.04, 0.86, W + 0.04, D + 0.04, 0.92, 'white'); break;
      case 'fridge': b(0, 0, 0, W, D, 1.55, 'steel'); break; case 'washer': n = Math.max(1, Math.round(W / 0.62)); for (k = 0; k < n; k++) { b(W * k / n + 0.01, 0, 0, W * (k + 1) / n - 0.01, D - 0.02, 0.86, 'white'); b(W * (k + 0.28) / n, D - 0.02, 0.28, W * (k + 0.72) / n, D, 0.66, 'dark'); } break;
      case 'tub': b(0, 0, 0, W, 0.08, 0.55, 'white'); b(0, D - 0.08, 0, W, D, 0.55, 'white'); b(0, 0.08, 0, 0.08, D - 0.08, 0.55, 'white'); b(W - 0.08, 0.08, 0, W, D - 0.08, 0.55, 'white'); b(0.08, 0.08, 0, W - 0.08, D - 0.08, 0.4, 'wet'); break;
      case 'shower': b(0, 0, 0, W, D, 0.06, 'white'); b(0, D - 0.03, 0.06, W, D, 1.5, 'glass'); break;
      case 'toilet': b(0, 0, 0, W, 0.18, 0.8, 'white'); b(0.03, 0.18, 0, W - 0.03, D, 0.4, 'white'); break; case 'basin': b(0, 0, 0, W, D, 0.8, 'oak'); b(0, 0, 0.8, W, D, 0.86, 'white'); break;
      case 'car': b(0.05, 0.1, 0.25, W - 0.05, D - 0.1, 0.8, 'red'); b(0.18, D * 0.24, 0.8, W - 0.18, D * 0.8, 1.35, 'dark'); [[0, 0.7], [W - 0.2, 0.7], [0, D - 1.3], [W - 0.2, D - 1.3]].forEach(function (q) { b(q[0], q[1], 0, q[0] + 0.2, q[1] + 0.62, 0.6, 'dark'); }); break;
      case 'steps': for (k = 0; k < 9; k++) { var v0 = D * (0.2 + 0.6 * k / 9), v1 = D * (0.2 + 0.6 * (k + 1) / 9); b(0, v0, 0, W * 0.48, v1, 0.17 * (k + 1), 'tile'); } b(0, D * 0.8, 0, W, D, 1.55, 'tile'); break;
    }
  }
  /* view: { a: turn, e: height of the eye in radians } ; draws the boxes into a new canvas of w × h, ss samples per pixel side */
  function render(A, w, h, view, ss, quick, zoom) {
    var W = w * ss, H = h * ss, ca = Math.cos(view.a), sa = Math.sin(view.a), ce = Math.cos(view.e), se = Math.sin(view.e), i, j, k;
    /* screen axes: right, up, towards the eye */
    var Rv = [ca, sa, 0], Uv = [-sa * se, ca * se, ce], Nv = [sa * ce, -ca * ce, se], sun = [-0.5, -0.45, 0.74], sl = Math.hypot(sun[0], sun[1], sun[2]); sun = sun.map(function (v) { return v / sl; });
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, P = function (x, y, z) { return [Rv[0] * x + Rv[1] * y, Uv[0] * x + Uv[1] * y + Uv[2] * z, Nv[0] * x + Nv[1] * y + Nv[2] * z]; };
    A.forEach(function (b) { for (k = 0; k < 8; k++) { var p = P(b[k & 1 ? 3 : 0], b[k & 2 ? 4 : 1], b[k & 4 ? 5 : 2]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } });
    var S = Math.min(W / (x1 - x0), H / (y1 - y0)) * 0.97 * (zoom || 1), mx = W / 2 - (x0 + x1) / 2 * S, my = H / 2 + (y0 + y1) / 2 * S, Z = new Float32Array(W * H).fill(-1e9), C = new Float32Array(W * H * 3), glass = [];
    /* faces turned to the eye, and the sun's own depth map for the shadows */
    var faces = function (b, dir) { var f = []; if (dir[0] > 0) f.push([0, 1, b[3]]); else f.push([0, -1, b[0]]); if (dir[1] > 0) f.push([1, 1, b[4]]); else f.push([1, -1, b[1]]); f.push([2, 1, b[5]]); return f; };
    var ax = [sun[1], -sun[0], 0], al = Math.hypot(ax[0], ax[1]); ax = [ax[0] / al, ax[1] / al, 0]; var ay = [ax[1] * sun[2], -ax[0] * sun[2], ax[0] * sun[1] - ax[1] * sun[0]], M = quick ? 700 : 1500, sx0 = 1e9, sx1 = -1e9, sy0 = 1e9, sy1 = -1e9, D = new Float32Array(M * M).fill(-1e9);
    var Q = function (x, y, z) { return [ax[0] * x + ax[1] * y, ay[0] * x + ay[1] * y + ay[2] * z, sun[0] * x + sun[1] * y + sun[2] * z]; };
    A.forEach(function (b) { for (k = 0; k < 8; k++) { var p = Q(b[k & 1 ? 3 : 0], b[k & 2 ? 4 : 1], b[k & 4 ? 5 : 2]); sx0 = Math.min(sx0, p[0]); sx1 = Math.max(sx1, p[0]); sy0 = Math.min(sy0, p[1]); sy1 = Math.max(sy1, p[1]); } });
    var ms = (M - 2) / Math.max(sx1 - sx0, sy1 - sy0);
    var quad = function (b, f) { var v = f[2], a = f[0]; return a === 0 ? [[v, b[1], b[2]], [v, b[4], b[2]], [v, b[4], b[5]], [v, b[1], b[5]]] : a === 1 ? [[b[0], v, b[2]], [b[3], v, b[2]], [b[3], v, b[5]], [b[0], v, b[5]]] : [[b[0], b[1], v], [b[3], b[1], v], [b[3], b[4], v], [b[0], b[4], v]]; };
    /* a parallelogram under a parallel projection: rows are cut between its edges, u and v run linearly */
    var scan = function (p, ww, hh, put) {
      var e1 = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], e2 = [p[3][0] - p[0][0], p[3][1] - p[0][1], p[3][2] - p[0][2]], det = e1[0] * e2[1] - e1[1] * e2[0]; if (Math.abs(det) < 1e-6) return;
      var lo = Math.max(0, Math.ceil(Math.min(p[0][1], p[1][1], p[2][1], p[3][1]) - 0.5)), hi = Math.min(hh - 1, Math.floor(Math.max(p[0][1], p[1][1], p[2][1], p[3][1]) - 0.5)), du = e2[1] / det, dv = -e1[1] / det;
      for (var y = lo; y <= hi; y++) {
        var Y = y + 0.5, a = 1e9, c = -1e9; for (var q = 0; q < 4; q++) { var m = p[q], n = p[(q + 1) & 3]; if ((m[1] <= Y) !== (n[1] <= Y)) { var X = m[0] + (Y - m[1]) / (n[1] - m[1]) * (n[0] - m[0]); if (X < a) a = X; if (X > c) c = X; } }
        a = Math.max(0, Math.ceil(a - 0.5)); c = Math.min(ww - 1, Math.floor(c - 0.5)); if (c < a) continue;
        var dx = a + 0.5 - p[0][0], dy = Y - p[0][1], u = (dx * e2[1] - dy * e2[0]) / det, v = (e1[0] * dy - e1[1] * dx) / det, z = p[0][2] + u * e1[2] + v * e2[2], dz = du * e1[2] + dv * e2[2];
        for (var x = a; x <= c; x++) { put(y * ww + x, z, u, v); u += du; v += dv; z += dz; }
      }
    };
    A.forEach(function (b) { if (b[6] === COL.glass) return; faces(b, sun).forEach(function (f) { scan(quad(b, f).map(function (q) { var s = Q(q[0], q[1], q[2]); return [(s[0] - sx0) * ms + 1, (s[1] - sy0) * ms + 1, s[2]]; }), M, M, function (i, z) { if (z > D[i]) D[i] = z; }); }); });
    var lit = function (x, y, z) { var s = Q(x, y, z), px = (s[0] - sx0) * ms + 1, py = (s[1] - sy0) * ms + 1, v = 0, r = quick ? 0 : 1.6; if (quick) { i = (py | 0) * M + (px | 0); return D[i] > s[2] + 0.06 ? 0 : 1; } for (var q = 0; q < 4; q++) { var X = px + (q & 1 ? r : -r), Y = py + (q & 2 ? r : -r); if (X < 0 || Y < 0 || X >= M || Y >= M || D[(Y | 0) * M + (X | 0)] <= s[2] + 0.06) v++; } return v / 4; };
    var face = function (b, f, mix) {
      var q = quad(b, f), a = f[0], n = [0, 0, 0], c = b[6], pat = b[7], isTop = a === 2; n[a] = f[1]; var nl = Math.max(0, n[a] * sun[a]), am = isTop ? 0.44 : a === 0 ? 0.36 : 0.4, q0 = q[0], u1 = [q[1][0] - q0[0], q[1][1] - q0[1], q[1][2] - q0[2]], v1 = [q[3][0] - q0[0], q[3][1] - q0[1], q[3][2] - q0[2]]; if (pat === 4 && isTop) c = COL.top;
      scan(q.map(function (v) { var p = P(v[0], v[1], v[2]); return [p[0] * S + mx, my - p[1] * S, p[2]]; }), W, H, function (i, z, u, v) {
        if (z <= Z[i]) return; var x = q0[0] + u * u1[0] + v * v1[0], y = q0[1] + u * u1[1] + v * v1[1], zz = q0[2] + u * u1[2] + v * v1[2], g = 1;
        if (isTop && pat === 1) { var row = Math.floor(y / 0.16), m = x + (row * 0.73 % 1) * 1.4, id = Math.sin(row * 91.7 + Math.floor(m / 1.4) * 37.3) * 43758.5; g = 0.9 + 0.17 * (id - Math.floor(id)); if (y / 0.16 - row < 0.07) g *= 0.86; }
        else if (isTop && pat === 2) { var tu = x / 0.6 - Math.floor(x / 0.6), tv = y / 0.6 - Math.floor(y / 0.6); if (tu < 0.03 || tv < 0.03) g = 0.86; }
        else if (isTop && pat === 3) { id = Math.sin(Math.floor(x * 9) * 12.9 + Math.floor(y * 9) * 78.2) * 43758.5; g = 0.86 + 0.24 * (id - Math.floor(id)); }
        if (!isTop && zz < 0.25) g *= 0.8 + 0.2 * Math.max(0, zz) / 0.25;
        var k = g * (am + (nl > 0 ? 0.78 * nl * lit(x + n[0] * 0.02, y + n[1] * 0.02, zz + n[2] * 0.02) : 0)), j = i * 3;
        if (mix) { C[j] += (c[0] * k * 1.2 - C[j]) * mix; C[j + 1] += (c[1] * k * 1.2 - C[j + 1]) * mix; C[j + 2] += (c[2] * k * 1.25 - C[j + 2]) * mix; return; }
        Z[i] = z; C[j] = c[0] * k; C[j + 1] = c[1] * k * 0.985; C[j + 2] = c[2] * k * 0.955;
      });
    };
    A.forEach(function (b) { if (b[6] === COL.glass) { glass.push(b); return; } faces(b, Nv).forEach(function (f) { face(b, f); }); });
    glass.forEach(function (b) { faces(b, Nv).forEach(function (f) { face(b, f, 0.38); }); });
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var cx = cv.getContext('2d'), im = cx.createImageData(w, h), d = im.data, n = ss * ss;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var r = 0, gg = 0, bb = 0, al2 = 0; for (var yy = 0; yy < ss; yy++) for (var xx = 0; xx < ss; xx++) { k = (j * ss + yy) * W + i * ss + xx; if (Z[k] < -1e8) continue; al2++; k *= 3; r += Math.min(1, Math.pow(C[k], 0.4545)); gg += Math.min(1, Math.pow(C[k + 1], 0.4545)); bb += Math.min(1, Math.pow(C[k + 2], 0.4545)); } if (!al2) continue; k = (j * w + i) * 4; d[k] = r / al2 * 255; d[k + 1] = gg / al2 * 255; d[k + 2] = bb / al2 * 255; d[k + 3] = al2 / n * 255; }
    cx.putImageData(im, 0, 0); return cv;
  }
  window.PlanDraw = { plan: plan, model: model, render: render, text: text, m1: m1, FILL: FILL };
})();
