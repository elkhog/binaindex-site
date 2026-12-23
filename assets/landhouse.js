/* calculator-land, part 2: the page itself. The visitor's photo never leaves the browser: it is read, drawn on and saved here.
   Prices come from data.js (window.SITE), with the same rates as the house, facade and finishing calculators. Gulf pages (data-land="sa" …) use landhouse-gulf.js instead. */
(function () {
  'use strict';
  var root = document.querySelector('[data-land]'); if (!root || !window.LandDraw || !window.SITE) return;
  var G = window.LandDraw, S = window.SITE, PAGE_EN = document.documentElement.lang === 'en', EN = PAGE_EN;
  var CC = root.getAttribute('data-land'), GU = (window.LAND_GULF || {})[CC], MSA = GU ? window.LAND_MSA : {};
  var L = function (ar, en) { return EN ? en : MSA[ar] || ar; }, T2 = function (p) { return p[EN ? 1 : 0]; }, CUR = function () { return GU ? T2(GU.cur) : EN ? 'EGP' : 'جنيه'; }, $ = function (s) { return root.querySelector(s); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); }, m1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var num = function (v) { return parseFloat(String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٫,]/g, '.').replace(/[^\d.]/g, '')) || 0; };
  var me = document.querySelector('script[src*="landhouse.js"]'), BASE = me ? me.src.replace(/landhouse\.js.*$/, '') : 'assets/';
  var url = function (p) { return (window.LAND_FILES || {})[p] || BASE + p; };
  var form = $('form'), stage = $('[data-stage]'), cv = $('[data-canvas]'), ctx = cv.getContext('2d'), msg = $('[data-msg]'), out = $('[data-out]');
  var FA = S.calc.facade, FI = S.calc.finish, BU = S.calc.build;
  var matName = function (id) { var t = FA.types.filter(function (t) { return t.id === id; })[0]; return GU && id === 'hashemi' ? T2(GU.stone) : GU && id === 'graffiti' ? L('دهان خشن الملمس', 'Textured paint') : EN ? t.name_en : t.name; };
  form.mat.innerHTML = FA.types.filter(function (t) { return !GU || CC === 'sa' || t.id !== 'stone'; }).map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(matName(t.id)) + (GU ? '' : ' (' + fmt(t.rate) + L(' ج/م²', ' EGP/m²') + ')') + '</option>'; }).join('');
  form.mat.value = 'hashemi';
  if (GU) {
    form.mat.value = GU.mat === 'stone' ? 'hashemi' : GU.mat; form.tone.value = GU.tone;
    form.fin.innerHTML = GU.levels.map(function (l) { return '<option value="' + l.id + '">' + esc(T2(l.n)) + '</option>'; }).join(''); form.fin.value = 'mid';
  }

  var photo = null, sample = false, mode = 'empty', cam = null, tex = {}, img = {}, D = null, light = null, cancel = null, shown = null, pad = 0, job = 0;

  /* ---------- pictures ---------- */
  var load = function (src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); };
  var need = function (n) { if (!img[n]) img[n] = load(url('facade3d/' + n + '.webp')).then(function (i) { if (!/^(tree|sky)/.test(n)) tex[n] = G.mips(i); pics[n] = i; return i; }, function () { img[n] = null; return null; }); return img[n]; };
  var ready = function (o, street) { var l = ['granite', 'paving', 'treeB']; if (street) l.push('brick', 'asphalt', 'stone', 'hashemi', 'car', 'treeA'); if (['hashemi', 'stone', 'marble'].indexOf(o.mat) > -1) l.push(o.mat); return Promise.all(l.map(need)); };

  function usePhoto(i, isSample) {
    var k = Math.min(1, 1500 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    photo = c; sample = isSample;
    var W = c.width, H = c.height, yh = isSample ? H * 0.497 : horizon(c), y = yh + (H - yh) * (isSample ? 0.42 : 0.5);
    cam = { p1: isSample ? [W * 0.4, H * 0.645] : [W * 0.24, y], p2: isSample ? [W * 0.76, H * 0.735] : [W * 0.76, y], yh: yh, f: 0.75 * Math.max(W, H), cx: W / 2 };
    light = measure();
    if (!form.sun.dataset.touched) form.sun.value = isSample ? 'right' : light.side;
    setMode(isSample ? 'result' : 'mark');
    refresh();
  }
  function small(c, w, h) { var s = document.createElement('canvas'); s.width = w; s.height = h; var x = s.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }
  /* first guess of the horizon: the row that best separates the colours above it from the colours below it */
  function horizon(c) {
    var w = 24, h = 72, d = small(c, w, h), rows = [], best = 0, at = h * 0.45;
    for (var y = 0; y < h; y++) { var s = [0, 0, 0]; for (var x = 0; x < w; x++) for (var k = 0; k < 3; k++) s[k] += d[(y * w + x) * 4 + k] / w; rows.push(s); }
    for (y = Math.round(h * 0.25); y < h * 0.72; y++) {
      var v = 0;
      for (k = 0; k < 3; k++) { var a = 0, b = 0; rows.forEach(function (r, i) { if (i < y) a += r[k] / y; else b += r[k] / (h - y); }); v += (a - b) * (a - b); }
      v *= (y / h) * (1 - y / h); if (v > best) { best = v; at = y; }
    }
    return c.height * (at / h < 0.42 ? 0.5 : at / h); /* a higher line is usually the tops of buildings */
  }
  function measure() {
    var w = 32, h = 32, d = small(photo, w, h), hy = G.clamp(cam.yh / photo.height * h, 3, h - 3), LIN = function (v) { return Math.pow(v / 255, 2.2); };
    var avg = function (y0, y1, x0, x1) { var s = [0, 0, 0], n = 0; for (var y = Math.max(0, Math.floor(y0)); y < Math.min(h, Math.max(y1, y0 + 1)); y++) for (var x = x0 || 0; x < (x1 || w); x++) { n++; for (var k = 0; k < 3; k++) s[k] += LIN(d[(y * w + x) * 4 + k]); } return s.map(function (v) { return v / n; }); };
    var sky = avg(0, hy * 0.35), hor = avg(hy * 0.7, hy * 0.97, 0, w), gr = avg(hy + (h - hy) * 0.4, h), lum = function (c) { return Math.pow(c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, 1 / 2.2); };
    return { sky: sky, hor: hor, ground: gr, warm: G.clamp(Math.max((hor[0] - hor[2]) * 2.5, (gr[0] - gr[2]) / (gr[0] + gr[2] + 0.02) * 0.9), 0, 1), expo: G.clamp(0.55 + 0.9 * (lum(gr) * 0.6 + lum(hor) * 0.4), 0.45, 1.15), side: lum(avg(0, hy, 0, 12)) > lum(avg(0, hy, 20, 32)) ? 'left' : 'right' };
  }

  /* ---------- answers, cost ---------- */
  function answers() {
    return { lw: G.clamp(num(form.lw.value), 0, 60), ld: G.clamp(num(form.ld.value), 0, 80), floors: G.clamp(Math.round(num(form.floors.value)) || 1, 1, 8), type: form.type.value, cover: Number(form.cover.value), style: form.style.value, mat: form.mat.value, tone: form.tone.value, accent: form.style.value === 'modern' && form.mat.value !== 'glass', sun: form.sun.value, lvl: form.lvl ? form.lvl.value : '', fin: form.fin.value, cc: GU ? CC : '' };
  }
  function count(D, kinds) { return D.floors.reduce(function (s, f) { return s + f.rooms.filter(function (r) { return kinds.indexOf(r.k) > -1; }).length; }, 0); }
  function round(v) { var k = v > 2e5 ? 5000 : v > 5e4 ? 1000 : 500; return Math.round(v / k) * k; }
  /* the Gulf: built area × the range that local sources publish for the chosen level */
  function gulfCost(D) {
    var a = D.area * D.o.floors, lv = GU.levels, on = lv.filter(function (l) { return l.id === D.o.fin; })[0] || lv[0];
    return { gulf: true, on: on, lo: round(a * on.lo), hi: round(a * on.hi), built: a, rows: lv.map(function (l) { return { l: l, on: l === on, lo: round(a * l.lo), hi: round(a * l.hi) }; }), beds: count(D, ['bed', 'master', 'guest']), baths: count(D, ['bath']) };
  }
  var span = function (a, b) { return '\u2066' + fmt(a) + ' – ' + fmt(b) + '\u2069'; } /* always low – high, also inside Arabic */;
  function cost(D) {
    if (GU) return gulfCost(D);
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
      var ba = count(D, ['bath']), ki = count(D, ['kitchen']);
      g.push({ t: L('التشطيب الداخلي', 'Interior finishing') + ' (' + (EN ? FI.levels_en : FI.levels)[o.fin] + ')', rows: FI.items.filter(function (i) { return !i.optional; }).map(function (i) {
        var q = i.per === 'm2' ? a * n : i.per === 'bath' ? ba : i.per === 'wet' ? ba + ki : 1, r = i.rate[o.fin];
        return [EN ? i.name_en : i.name, q * r, fmt(q) + (i.per === 'm2' ? L(' م² × ', ' m² × ') : ' × ') + fmt(r)];
      }).filter(function (r) { return r[1] > 0; }) });
    }
    g.forEach(function (x) { x.sum = x.rows.reduce(function (s, r) { return s + r[1]; }, 0); });
    var total = g.reduce(function (s, x) { return s + x.sum; }, 0);
    return { groups: g, total: total, lo: total * 0.9, hi: total * 1.15, per: total / (a * n), built: a * n, beds: count(D, ['bed', 'master', 'guest']), baths: count(D, ['bath']) };
  }
  var SRC = function (l) { return l.src.map(function (i) { return T2(GU.src[i].n) + ' (' + T2(GU.src[i].d) + ')'; }).join(EN ? ', ' : '، '); };
  var NOTE = function () { if (GU) return (EN ? 'An estimate: built area × the price per m² published by the sources shown. It leaves out the land, permits, design, lift, boundary wall, garden and furniture. The sources do not all say whether VAT is included, and the facade finish does not change the figure. ' : 'تقدير فقط: مساحة البناء × سعر المتر الذي نشرته المصادر المذكورة. لا يشمل الأرض والتراخيص والتصميم والمصعد والسور وتنسيق الحديقة والأثاث. ولا توضّح كل المصادر هل السعر شامل الضريبة، ونوع تشطيب الواجهة لا يغيّر الرقم. ') + T2(GU.note); return L('الرقم تقديري ومن غير تمن الأرض والتراخيص والأسانسير والسور وتنسيق الحديقة والمطبخ. الحديد والأسمنت والطوب بأسعار المصانع النهارده، والباقي متوسطات تقديرية.', 'An estimate that leaves out the land, permits, lift, fence, garden and kitchen units. Steel, cement and bricks use today\'s factory prices; the rest are average rates.'); };
  var LAW = function () { return L('ده تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ. الارتدادات ونسبة البناء والارتفاع بيحددها الحي أو جهاز المدينة، والتصميم النهائي لازم يعمله مهندس.', 'This is a concept, not an engineering drawing, and cannot be used for permits or construction. The local authority sets setbacks, coverage and height, and a licensed engineer must prepare the final design.'); };

  function showCost(c) {
    var o = D.o, facts = '<ul class="lh-facts"><li><b class="num">' + fmt(D.area) + '</b> ' + L('م² للدور', 'm² per floor') + '</li><li><b class="num">' + fmt(c.built) + '</b> ' + L('م² مباني', 'm² built') + '</li><li><b class="num">' + c.beds + '</b> ' + L('غرف نوم', 'bedrooms') + '</li><li><b class="num">' + c.baths + '</b> ' + L('حمامات', 'bathrooms') + '</li></ul>';
    if (c.gulf) out.innerHTML = '<h3>' + L('تكلفة البيت التقديرية', 'Estimated cost of the house') + '</h3><p class="lh-total lh-span"><b class="num" dir="ltr">' + span(c.lo, c.hi) + '</b> ' + CUR() + '</p>' +
      '<p class="muted2 lh-sm">' + esc(T2(c.on.n)) + ' · <b class="num" dir="ltr">' + span(c.on.lo, c.on.hi) + '</b> ' + CUR() + (EN ? ' per m²' : ' للمتر المربع') + '</p>' + facts +
      '<table class="lh-lv">' + c.rows.map(function (r) { return '<tr' + (r.on ? ' class="on"' : '') + '><td>' + esc(T2(r.l.n)) + '<small><bdi dir="ltr">' + span(r.l.lo, r.l.hi) + '</bdi> ' + CUR() + (EN ? '/m²' : ' للمتر') + ' · ' + r.l.src.map(function (i) { var s = GU.src[i]; return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener nofollow">' + esc(T2(s.n)) + '</a> (' + T2(s.d) + ')'; }).join(EN ? ', ' : '، ') + '</small></td><td class="num" dir="ltr">' + span(r.lo, r.hi) + '</td></tr>'; }).join('') + '</table>' +
      (GU.weak ? '<p class="lh-weak">' + (EN ? 'Published prices for this country are few, so treat this as a rough figure.' : 'الأسعار المنشورة لهذه الدولة قليلة، فاعتبر الرقم تقريبيًا.') + '</p>' : '') + '<p class="muted2 lh-sm">' + NOTE() + '</p>';
    else out.innerHTML = '<h3>' + L('تكلفة البيت التقديرية', 'Estimated cost of the house') + '</h3><p class="lh-total"><b class="num">' + fmt(c.total) + '</b> ' + L('جنيه', 'EGP') + '</p>' +
      '<p class="muted2 lh-sm">' + L('المدى المتوقع ', 'Likely range ') + '<b class="num">' + fmt(c.lo) + ' – ' + fmt(c.hi) + '</b> · ' + L('المتر حوالي ', 'about ') + '<b class="num">' + fmt(c.per) + '</b>' + L(' جنيه', ' EGP per m²') + '</p>' +
      facts +
      c.groups.map(function (g, i) { return '<details' + (i ? '' : ' open') + '><summary><span>' + esc(g.t) + '</span><b class="num">' + fmt(g.sum) + '</b></summary><table>' + g.rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '<small>' + esc(r[2]) + '</small></td><td class="num">' + fmt(r[1]) + '</td></tr>'; }).join('') + '</table></details>'; }).join('') +
      '<p class="muted2 lh-sm">' + NOTE() + '</p>';
    var nt = [];
    if (o.type === 'two' && !D.f.two) nt.push(L('عرض المبنى أقل من ١٤ متر، فحسبناه شقة واحدة في الدور.', 'The building is under 14 m wide, so it is planned as one flat per floor.'));
    form.querySelector('[data-note]').textContent = nt.join(' ');
  }

  /* ---------- picture on the photo ---------- */
  function setMode(m) {
    mode = m; stage.setAttribute('data-mode', m);
    root.querySelectorAll('[data-when]').forEach(function (e) { e.hidden = e.getAttribute('data-when').split(' ').indexOf(m) < 0; });
  }
  function say(t) { msg.textContent = t || ''; msg.hidden = !t; }
  function scene(o, c) { return { D: D, cam: c, tex: tex, sun: o.sun, sky: light.sky, hor: light.hor, ground: light.ground, warm: light.warm, expo: light.expo }; }
  var pics = {}, date = null, palm = function () { return date || (date = G.palm()); };
  function plant(x, c, ti, px, py, height, l, stem) {
    var p = ti && c.project(px, py, 0); if (!p) return;
    var h = height * p[2], w = h * ti.width / ti.height, t = document.createElement('canvas'), k = Math.min(1, 900 / w); t.width = Math.max(1, w * k); t.height = Math.max(1, h * k);
    var g = t.getContext('2d'); g.drawImage(ti, 0, 0, t.width, t.height); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(20,14,6,' + G.clamp(0.75 - l.expo * 0.7, 0, 0.45) + ')'; g.fillRect(0, 0, t.width, t.height);
    x.save(); x.fillStyle = 'rgba(0,0,0,.10)'; for (var i = 1; i < 5; i++) { x.beginPath(); x.ellipse(p[0], p[1], p[2] * 0.42 * i, Math.max(1, p[2] * 0.1 * i * Math.min(1, c.h / 3)), 0, 0, 7); x.fill(); } x.restore();
    x.drawImage(t, p[0] - w * stem, p[1] - h * 0.985, w, h);
  }
  /* on the pavement, at the end of the plot that hides the least of the house */
  function tree(x, c, ti, l) { var o = D.o, q = c.C[0] > o.lw / 2 + 1 ? -1.6 : o.lw + 1.6; if (o.lw >= 8) GU ? plant(x, c, palm(), q, -1.2, 6.2, l, 0.5) : plant(x, c, ti, q, -1.2, 4.3, l, 0.27); }
  function compose(x, layer, c, ti, W, H) { x.drawImage(layer, 0, 0, W, H); tree(x, c, ti, light); }
  /* the photo, with more sky painted on top when the house is taller than the picture */
  function backdrop(p) {
    var c = document.createElement('canvas'); c.width = photo.width; c.height = photo.height + p; var x = c.getContext('2d');
    if (p) { var s = document.createElement('canvas'); s.width = 16; s.height = 2; var g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(photo, 0, 0, photo.width, Math.max(2, photo.height * 0.03), 0, 0, 16, 2); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, 16, 1, 0, 0, c.width, p + 2); }
    x.drawImage(photo, 0, p); return c;
  }
  function shifted(p) { return { p1: [cam.p1[0], cam.p1[1] + p], p2: [cam.p2[0], cam.p2[1] + p], yh: cam.yh + p, f: cam.f, cx: cam.cx }; }

  var files = root.querySelectorAll('[data-pdf]'), making = false, waiting = false;
  var locks = function (v) { files.forEach(function (b) { b.disabled = v; }); $('[data-img]').disabled = v; };
  function refresh() {
    if (making) { waiting = true; return; } /* the file being made may be in the other language: finish it first */
    var o = answers(), id = ++job; if (cancel) cancel(); cancel = null; shown = null; locks(true); streetDirty();
    D = o.lw && o.ld ? G.design(o) : null;
    if (!D || !D.f.ok) {
      D = null; out.innerHTML = '<p class="muted">' + L('اكتب عرض الأرض وعمقها. المبنى نفسه لازم يطلع ٦ متر عرض و٩ متر عمق على الأقل بعد نسبة البناء، فلو الأرض صغيرة زوّد نسبة البناء أو اختار عمارة بدل فيلا.', 'Enter the plot width and depth. After the coverage ratio the building itself must be at least 6 m wide and 9 m deep: for a small plot, raise the coverage or choose flats instead of a villa.') + '</p>';
      $('[data-plans]').innerHTML = ''; if (photo) { drawMark(); if (mode === 'result') say(L('المقاسات أصغر من إنها تطلع بيت، عدّلها تحت.', 'These dimensions are too small for a house. Change them below.')); } return;
    }
    var c = cost(D); showCost(c); plansOnPage();
    if (!photo) return;
    if (mode === 'mark') return drawMark();
    say(L('بنرسم البيت…', 'Drawing the house…')); stage.classList.add('busy');
    var k0 = G.camera(cam, o.lw), tops = [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (q) { var p = k0.project(D.f.x + q[0] * D.f.w, D.f.y + q[1] * D.f.d, D.H + 3); return p ? p[1] : 0; });
    pad = Math.round(G.clamp(30 - Math.min.apply(null, tops), 0, photo.height * 0.8)); if (pad < 32) pad = 0;
    var cs = shifted(pad), k = G.camera(cs, o.lw), back = backdrop(pad), W = back.width, H = back.height;
    ready(o).then(function (r) {
      if (id !== job) return;
      cv.width = W; cv.height = H;
      var put = function (layer) { ctx.drawImage(back, 0, 0); compose(ctx, layer, k, r[2], W, H); };
      var q = Math.min(0.3, 420 / W);
      cancel = G.render(scene(o, k), W, H, q, 12, function (a) {
        if (id !== job) return; put(a);
        cancel = G.render(scene(o, k), W, H, window.innerWidth < 760 ? Math.min(1, 1100 / W) : 1, 14, function (b) {
          if (id !== job) return; put(b); stage.classList.remove('busy'); shown = { D: D, c: c, tree: r[2] };
          var h = k.h, low = tops.some(function (t) { return t + pad < 0; });
          say(low ? L('البيت أعلى من الصورة. ابعد شوية وصوّر تاني، أو قلل الأدوار.', 'The house is taller than the picture. Take the photo from further away or use fewer floors.') :
            h < 0.7 || h > 14 ? L('شكل المنظور غريب شوية. دوس "عدّل مكان الأرض" وظبط خط الأفق والنقطتين.', 'The perspective looks off. Press "Move the plot" and adjust the horizon line and the two points.') : '');
          locks(false);
        });
      });
    });
  }

  /* ---------- marking the plot ---------- */
  var hs = {}; root.querySelectorAll('[data-h]').forEach(function (b) { hs[b.getAttribute('data-h')] = b; });
  function drawMark() {
    if (!photo) return; stage.classList.remove('busy');
    var W = photo.width, H = photo.height, o = answers(), u = W / Math.max(1, cv.clientWidth || 800);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    pad = 0; ctx.drawImage(photo, 0, 0);
    ctx.lineWidth = 2 * u; ctx.setLineDash([9 * u, 7 * u]); ctx.strokeStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 4 * u;
    ctx.beginPath(); ctx.moveTo(0, cam.yh); ctx.lineTo(W, cam.yh); ctx.stroke(); ctx.setLineDash([]);
    if (D) {
      var k = G.camera(cam, o.lw), pt = function (x, y, z) { return k.project(x, y, z) || [-9e3, 9e3]; }, poly = function (a, fill, line, w) { ctx.beginPath(); a.forEach(function (p, i) { ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = line; ctx.lineWidth = w * u; ctx.stroke(); };
      poly([pt(0, 0, 0), pt(o.lw, 0, 0), pt(o.lw, o.ld, 0), pt(0, o.ld, 0)], 'rgba(194,65,12,.38)', '#FB923C', 3);
      var f = D.f, x0 = f.x, x1 = f.x + f.w, y0 = f.y, y1 = f.y + f.d, z = D.H; ctx.shadowBlur = 0;
      poly([pt(x0, y1, 0), pt(x1, y1, 0), pt(x1, y1, z), pt(x0, y1, z)], null, 'rgba(255,255,255,.55)', 1.2);
      poly([pt(x0, y0, z), pt(x1, y0, z), pt(x1, y1, z), pt(x0, y1, z)], null, 'rgba(255,255,255,.55)', 1.2);
      poly([pt(x0, y0, 0), pt(x1, y0, 0), pt(x1, y0, z), pt(x0, y0, z)], 'rgba(255,255,255,.2)', '#fff', 2);
    }
    ctx.shadowBlur = 0;
    var at = function (b, x, y) { b.style.left = x / W * 100 + '%'; b.style.top = y / H * 100 + '%'; };
    at(hs.a, cam.p1[0], cam.p1[1]); at(hs.b, cam.p2[0], cam.p2[1]); at(hs.m, (cam.p1[0] + cam.p2[0]) / 2, (cam.p1[1] + cam.p2[1]) / 2); at(hs.h, W * (EN ? 0.94 : 0.06), cam.yh);
  }
  function move(key, dx, dy) {
    var W = photo.width, H = photo.height, low = H * 0.025, cl = G.clamp;
    if (key === 'h') cam.yh = cl(cam.yh + dy, H * 0.03, Math.min(cam.p1[1], cam.p2[1], H * 0.95) - low);
    if (key === 'a' || key === 'm') cam.p1 = [cam.p1[0] + dx, cam.p1[1] + dy];
    if (key === 'b' || key === 'm') cam.p2 = [cam.p2[0] + dx, cam.p2[1] + dy];
    var gap = W * 0.06;
    if (key === 'a') cam.p1[0] = Math.min(cam.p1[0], cam.p2[0] - gap); if (key === 'b') cam.p2[0] = Math.max(cam.p2[0], cam.p1[0] + gap);
    ['p1', 'p2'].forEach(function (p) { cam[p] = [cl(cam[p][0], -W * 0.3, W * 1.3), cl(cam[p][1], cam.yh + low, H * 1.15)]; });
    drawMark();
  }
  Object.keys(hs).forEach(function (key) {
    var b = hs[key], last = null;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.focus(); try { b.setPointerCapture(e.pointerId); } catch (x) {} last = [e.clientX, e.clientY]; });
    b.addEventListener('pointermove', function (e) { if (!last) return; var u = photo.width / cv.clientWidth; move(key, (e.clientX - last[0]) * u, (e.clientY - last[1]) * u); last = [e.clientX, e.clientY]; });
    ['pointerup', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { last = null; light = measure(); }); });
    b.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); var s = photo.width / (e.shiftKey ? 60 : 300); move(key, d[0] * s, d[1] * s); });
  });

  /* ---------- drawings ---------- */
  var FONT = "Cairo, system-ui, sans-serif";
  var ROOM = { living: ['ريسبشن', 'Reception'], family: ['معيشة', 'Family room'], dining: ['سفرة', 'Dining'], bed: ['غرفة نوم', 'Bedroom'], master: ['نوم رئيسية', 'Master bed'], guest: ['غرفة ضيوف', 'Guest room'], office: ['مكتب', 'Office'], kitchen: ['مطبخ', 'Kitchen'], laundry: ['غسيل', 'Laundry'], bath: ['حمام', 'Bath'], stair: ['سلم', 'Stairs'], lobby: ['مدخل', 'Entrance'], hall: ['طرقة', 'Hall'], shaft: ['منور', 'Shaft'] };
  var FILL = { living: '#FBEFE2', family: '#FBEFE2', dining: '#FBEFE2', bed: '#EAF0F5', master: '#EAF0F5', guest: '#EAF0F5', office: '#EAF0F5', kitchen: '#F3EBD3', laundry: '#F3EBD3', bath: '#DDEBE8', stair: '#ECEAE5', lobby: '#ECEAE5', hall: '#FFFFFF', shaft: '#CFCBC2' };
  function text(x, s, px, py, size, o) { o = o || {}; x.font = (o.w || 400) + ' ' + size + 'px ' + FONT; x.fillStyle = o.c || '#1C1F23'; x.textAlign = o.a || 'center'; x.textBaseline = o.b || 'middle'; x.direction = o.ltr ? 'ltr' : EN ? 'ltr' : 'rtl'; x.fillText(s, px, py, o.max); }
  function dim(x, a, b, y, label, vert) { /* dimension line from a to b */
    x.save(); x.strokeStyle = '#5B6068'; x.lineWidth = 1.5; x.beginPath();
    if (vert) { x.moveTo(y, a); x.lineTo(y, b); [a, b].forEach(function (q) { x.moveTo(y - 6, q + 6); x.lineTo(y + 6, q - 6); }); } else { x.moveTo(a, y); x.lineTo(b, y); [a, b].forEach(function (q) { x.moveTo(q - 6, y + 6); x.lineTo(q + 6, y - 6); }); }
    x.stroke();
    if (vert) { x.translate(y - 14, (a + b) / 2); x.rotate(-Math.PI / 2); text(x, label, 0, 0, 18, { w: 600, c: '#4B5058' }); } else text(x, label, (a + b) / 2, y + 17, 18, { w: 600, c: '#4B5058' });
    x.restore();
  }
  var MT = function () { return L(' م', ' m'); };
  function plan(x, D, l, bx, by, bw, bh) { /* fits floor l into the box */
    var f = D.f, F = D.floors[l], bd = D.bal.length ? D.bal[0].d : 0, s = Math.min((bw - 60) / f.w, (bh - 60) / (f.d + bd)), ox = bx + 44 + (bw - 60 - f.w * s) / 2, oy = by + (bh - 60 - (f.d + bd) * s) / 2, X = function (v) { return ox + v * s; }, Y = function (v) { return oy + (f.d - v) * s; };
    var line = function (x0, y0, x1, y1, w, c) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X(x0), Y(y0)); x.lineTo(X(x1), Y(y1)); x.stroke(); };
    var th = Math.max(2.5, 0.12 * s), ink = '#1C1F23';
    x.save(); x.lineCap = 'butt'; x.lineJoin = 'miter';
    F.rooms.forEach(function (r) {
      x.beginPath();
      var p = r.k === 'hall' ? (r.flip ? [[r.x1, r.y0], [r.cx, r.y0], [r.cx, r.cy], [r.x0, r.cy], [r.x0, r.y1], [r.x1, r.y1]] : [[r.x0, r.y0], [r.cx, r.y0], [r.cx, r.cy], [r.x1, r.cy], [r.x1, r.y1], [r.x0, r.y1]]) : [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]];
      p.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1])); }); x.closePath(); x.fillStyle = FILL[r.k]; x.fill(); x.strokeStyle = ink; x.lineWidth = th; x.stroke();
    });
    x.strokeStyle = ink; x.lineWidth = Math.max(5, 0.25 * s); x.strokeRect(X(0) + x.lineWidth / 2, Y(f.d) + x.lineWidth / 2, f.w * s - x.lineWidth, f.d * s - x.lineWidth);
    var ow = x.lineWidth;
    /* balconies */
    D.bal.forEach(function (b) { if (b.l === l) { x.fillStyle = '#F8F6F2'; x.strokeStyle = '#5B6068'; x.lineWidth = 2; x.fillRect(X(b.x0), Y(0), (b.x1 - b.x0) * s, b.d * s); x.strokeRect(X(b.x0), Y(0), (b.x1 - b.x0) * s, b.d * s); } });
    /* windows and the entrance */
    F.op.forEach(function (p) {
      var hor = p.s === 'F' || p.s === 'B', a = p.c - p.w / 2, b = p.c + p.w / 2, q = ow / 2 / s, k = p.s === 'F' ? q : p.s === 'B' ? f.d - q : p.s === 'L' ? q : f.w - q;
      var ln = function (w, c) { if (hor) line(a, k, b, k, w, c); else line(k, a, k, b, w, c); };
      ln(ow + 1.5, '#fff'); if (!p.door) { ln(ow, '#9DB7C9'); ln(ow * 0.45, '#fff'); }
    });
    /* doors */
    var door = function (px, py, w, hor, sx, sy, col) { /* hinge at px,py; opens towards sx/sy */
      if (hor) line(px, py, px + w, py, th + 1.5, col); else line(px, py, px, py + w, th + 1.5, col);
      x.strokeStyle = '#5B6068'; x.lineWidth = 1.5; x.beginPath();
      var hx = X(px), hy = Y(py), R = Math.abs(w) * s, a0 = hor ? (w > 0 ? 0 : Math.PI) : (w > 0 ? -Math.PI / 2 : Math.PI / 2), a1 = hor ? (sy > 0 ? -Math.PI / 2 : Math.PI / 2) : (sx > 0 ? 0 : Math.PI);
      var d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      x.moveTo(hx, hy); x.lineTo(hx + R * Math.cos(a1), hy + R * Math.sin(a1)); x.arc(hx, hy, R, a1, a0, d > 0); x.stroke();
    };
    F.rooms.forEach(function (r) {
      var H = F.rooms.filter(function (h) { return h.k === 'hall' && (h.unit || 0) === (r.unit || 0); })[0], c = FILL[r.k], n = r.flip ? -1 : 1, near = r.flip ? r.x1 : r.x0;
      if (r.k === 'hall') { var u = r.flip ? r.x1 : r.x0; line(u + n * 0.12, r.y0, r.cx - n * 0.06, r.y0, th + 1.5, '#fff'); door(u, r.cy + 0.1, 0.95, false, n, 0, '#fff'); }
      if (r.door === 'T') door(near + n * 0.2, r.y1, n * 0.8, true, 0, -1, c);
      if (r.door === 'B') { var from = r.flip ? Math.min(r.x1, H.x1) : Math.max(r.x0, H.x0); door(from + n * 0.2, r.y0, n * 0.85, true, 0, 1, c); }
      if (r.door === 'L') door(near, r.y1 - 0.25, -0.9, false, n, 0, c);
      if (r.k === 'lobby') { line(r.x0 + 0.1, r.y1, r.x1 - 0.1, r.y1, th + 1.5, c); }
    });
    /* stairs, labels */
    F.rooms.forEach(function (r) {
      var cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, w = r.x1 - r.x0, h = r.y1 - r.y0;
      if (r.k === 'stair') { x.strokeStyle = '#8b8f96'; x.lineWidth = 1.2; x.beginPath(); var t0 = r.y0 + 0.95, t1 = r.y1 - 1.05; for (var v = t0; v <= t1 + 0.01; v += (t1 - t0) / 8) { x.moveTo(X(r.x0 + 0.15), Y(v)); x.lineTo(X(r.x1 - 0.15), Y(v)); } x.moveTo(X(cx), Y(t0)); x.lineTo(X(cx), Y(t1)); x.stroke(); cy = r.y0 + 0.5; }
      if (r.k === 'hall') { cy = (r.cy + r.y1) / 2; cx = r.flip ? (r.x0 + r.cx) / 2 : (r.cx + r.x1) / 2; w = Math.abs((r.flip ? r.x0 : r.x1) - r.cx); h = 1; }
      var z = Math.min(19, s * 0.42), nm = GU && r.k === 'living' ? (D.o.type === 'villa' ? T2(['مجلس', 'Majlis']) : L('صالة', 'Living')) : L(ROOM[r.k][0], ROOM[r.k][1]); if (r.k === 'shaft') z *= 0.8;
      x.font = '700 ' + z + 'px ' + FONT; var fit = Math.min(1, (w * s - 10) / x.measureText(nm).width); z = Math.max(9, z * fit);
      if (r.k === 'stair' || r.k === 'hall' || r.k === 'shaft' || h * s < 46) text(x, nm, X(cx), Y(cy), z, { w: 700 });
      else { text(x, nm, X(cx), Y(cy) - z * 0.6, z, { w: 700 }); text(x, m1(w) + ' × ' + m1(h), X(cx), Y(cy) + z * 0.7, z * 0.85, { c: '#4B5058', ltr: 1 }); }
    });
    var bb = D.bal.some(function (b) { return b.l === l; }) ? Math.max.apply(null, D.bal.map(function (b) { return b.d; })) * s : 0;
    dim(x, X(0), X(f.w), Y(0) + bb + 18, m1(f.w) + MT()); dim(x, Y(0), Y(f.d), X(0) - 18, m1(f.d) + MT(), true);
    x.restore();
  }
  function levels(D) { /* the floors worth drawing, with their names */
    var o = D.o, a = [[0, L('الدور الأرضي', 'Ground floor')]];
    if (o.floors > 1) a.push([1, o.floors === 2 ? L('الدور الأول', 'First floor') : L('الأدوار من الأول للـ ', 'Floors 1 to ') + (o.floors - 1)]);
    return a;
  }
  function plansOnPage() {
    var box = $('[data-plans]'); box.innerHTML = '';
    levels(D).forEach(function (l) {
      var fig = document.createElement('figure'), c = document.createElement('canvas'), k = Math.min(1.5, D.f.d / D.f.w); c.width = 900; c.height = Math.round(840 * k + 110);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); plan(x, D, l[0], 10, 14, 880, c.height - 24);
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', l[1]); var t = document.createElement('figcaption'); t.textContent = l[1]; fig.appendChild(t); fig.appendChild(c); box.appendChild(fig);
    });
  }
  function site(x, D, bx, by, bw, bh) {
    var o = D.o, f = D.f, s = Math.min((bw - 60) / o.lw, (bh - 90) / o.ld), ox = bx + 44 + (bw - 60 - o.lw * s) / 2, oy = by, Y = function (v) { return oy + (o.ld - v) * s; };
    x.fillStyle = f.open ? '#DDE6CF' : '#EEEAE3'; x.fillRect(ox, oy, o.lw * s, o.ld * s); x.strokeStyle = '#C2410C'; x.lineWidth = 3; x.setLineDash([12, 7]); x.strokeRect(ox, oy, o.lw * s, o.ld * s); x.setLineDash([]);
    x.fillStyle = '#4B5058'; x.fillRect(ox + f.x * s, Y(f.y + f.d), f.w * s, f.d * s); text(x, L('المبنى', 'House'), ox + (f.x + f.w / 2) * s, Y(f.y + f.d / 2) - 13, 21, { w: 700, c: '#fff' }); text(x, m1(f.w) + ' × ' + m1(f.d), ox + (f.x + f.w / 2) * s, Y(f.y + f.d / 2) + 14, 19, { c: '#fff', ltr: 1 });
    dim(x, ox, ox + o.lw * s, Y(0) + 18, m1(o.lw) + MT()); dim(x, Y(0), Y(o.ld), ox - 18, m1(o.ld) + MT(), true);
    text(x, L('الشارع', 'Street'), ox + o.lw * s / 2, Y(0) + 62, 19, { w: 700, c: '#C2410C' });
  }
  var snap = function (o, W, H, c, back) { /* a view without the photo */
    return new Promise(function (ok) {
      var l = light; light = { sky: G.lin('#7FA9D6'), hor: G.lin('#DCE6EE'), ground: G.lin('#B9AE9C'), warm: 0.1, expo: 1.05 }; var s = scene(o, c), mine = light; light = l;
      G.render(s, W, H, 1, 20, function (a) { var k = document.createElement('canvas'); k.width = W; k.height = H; var x = k.getContext('2d'); back(x); x.drawImage(a, 0, 0); if (c.f < W * 5) tree(x, c, shown && shown.tree, mine); ok(k); });
    });
  };
  function elevation(D, W, H) {
    var o = D.o, s = Math.min((W - 60) / (o.lw + 1), (H - 40) / (D.top + 2.4)), yb = H - 24, x0 = (W - o.lw * s) / 2, h = D.top / 2, yh = yb - h * s;
    return snap(o, W, H, G.camera({ p1: [x0, yb], p2: [x0 + o.lw * s, yb], yh: yh, f: s * 400, cx: W / 2 }, o.lw), function (x) { x.fillStyle = '#EEF2F5'; x.fillRect(0, 0, W, yb); x.fillStyle = '#CFCAC0'; x.fillRect(0, yb, W, H - yb); }).then(function (c) { return { c: c, s: s, yb: yb, x0: x0 }; });
  }
  /* the house in its street (Egyptian, or Gulf on the Gulf pages): neighbours on both sides, blocks behind, parked cars, real sky and trees */
  var street = { pic: null, D: null, stop: null };
  function streetPic(D) {
    if (street.pic && street.D === D) return Promise.resolve(street.pic);
    if (street.stop) street.stop();
    var o = D.o, W = window.innerWidth < 760 ? 1200 : 1500, H = Math.round(W * 0.62), a = -0.3, villa = o.type === 'villa', size = Math.max(o.lw * (villa ? 1.5 : 1.7), D.top * 2), f = W * 0.86, dist = size * 0.86 / 0.62 + o.ld * 0.12, h = Math.max(4.6, D.top * 0.62);
    var ex = [Math.cos(a), Math.sin(a)], ey = [-ex[1], ex[0]], mx = o.lw * 0.52, my = D.f.y, P = [-(mx * ex[0] + my * ey[0]), dist - (mx * ex[1] + my * ey[1])], yh = H * 0.56 + f * (D.top * 0.5 - h) / dist, pr = function (x) { var Z = P[1] + x * ex[1]; return [W / 2 + f * (P[0] + x * ex[0]) / Z, yh + f * h / Z]; };
    var cam = G.camera({ p1: pr(0), p2: pr(o.lw), yh: yh, f: f, cx: W / 2 }, o.lw), st = G.street(D);
    return Promise.all([ready(o, true), need('sky-day'), carMesh()]).then(function (r) {
      return new Promise(function (ok, no) {
        var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), l = { sky: G.lin('#5F8FCB'), hor: G.lin('#C9D8E6'), ground: G.lin('#A89A84'), warm: 0.15, expo: 1 };
        var s = { D: D, cam: cam, tex: tex, sun: o.sun, sky: l.sky, hor: l.hor, ground: l.ground, warm: l.warm, expo: l.expo, near: st.near, more: st.more, haze: 380 };
        street.stop = G.render(s, W, H, 1, 14, function (a) {
          street.stop = null; if (r[1]) x.drawImage(r[1], 1330, 60, 700, 452, 0, yh - W * 452 / 700, W, W * 452 / 700); x.fillStyle = '#C9D8E6'; x.fillRect(0, yh - 1, W, H);
          x.drawImage(a, 0, 0);
          if (r[2] && tex.car) st.cars.forEach(function (q) { G.drawMesh(x, r[2], tex.car, cam, q[0], q[1], -0.12, q[2], q[2] ? 2.2 : 3); });
          [[-1.2, 4.2, 'treeA'], [o.lw + 1.2, 4, 'treeB'], [-17, 4.6, 'treeB'], [o.lw + 15, 4.4, 'treeA'], [-31, 4.3, 'treeA'], [o.lw + 30, 4.3, 'treeB']].sort(function (p, q) { return Math.abs(q[0]) - Math.abs(p[0]); }).forEach(function (t) { GU ? plant(x, cam, palm(), t[0], -1.3, t[1] * (t[2] === 'treeA' ? 1.75 : 1.5), l, 0.5) : plant(x, cam, img[t[2]] && pics[t[2]], t[0], -1.3, t[1], l, t[2] === 'treeA' ? 0.48 : 0.27); });
          street.pic = c; street.D = D; ok(c);
        });
      });
    });
  }
  var car = null, carMesh = function () { if (!car) car = (window.LAND_CAR ? Promise.resolve(window.LAND_CAR()) : fetch(url('facade3d/car.bin')).then(function (r) { return r.arrayBuffer(); })).then(G.mesh).catch(function () { return null; }); return car; };
  /* on the page: drawn when the visitor scrolls near it, after the picture on the photo */
  var stBox = $('[data-street]'), stSeen = false, stTimer = 0;
  function streetDirty() { if (street.stop) { street.stop(); street.stop = null; } clearTimeout(stTimer); stBox.classList.add('busy'); if (stSeen) stTimer = setTimeout(streetShow, 500); }
  function streetShow() {
    if (!D || making) { stBox.classList.toggle('busy', !!D); return; } if (cancel && !shown && mode === 'result') { stTimer = setTimeout(streetShow, 400); return; }
    var d = D; streetPic(d).then(function (c) { if (d !== D) return; var v = stBox.querySelector('canvas'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); stBox.classList.remove('busy'); });
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v && !stSeen) { stSeen = true; stTimer = setTimeout(streetShow, 100); } else stSeen = v; }, { rootMargin: '150px' }).observe(stBox); else stSeen = true;

  /* ---------- the PDF: four A4 pages, each one a picture, so Arabic looks right everywhere ---------- */
  var PW = 1754, PH = 1240, M = 60;
  function page(n, title) {
    var c = document.createElement('canvas'); c.width = PW; c.height = PH; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, PW, PH);
    x.fillStyle = '#1C1F23'; x.fillRect(0, 0, PW, 88); var s = EN ? M : PW - M, e = EN ? PW - M : M, A = EN ? 'left' : 'right', Z = EN ? 'right' : 'left';
    text(x, title, s, 45, 34, { w: 700, c: '#fff', a: A }); text(x, L('مؤشر البناء', 'Bina Index') + ' · binaindex.com', e, 45, 24, { w: 600, c: '#FB923C', a: Z });
    text(x, L('تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ.', 'Concept only. Not an engineering drawing; not for permits or construction.'), s, PH - 32, 20, { c: '#5B6068', a: A }); text(x, n + ' / 5', e, PH - 32, 20, { c: '#5B6068', a: Z, ltr: 1 });
    return { c: c, x: x, s: s, e: e, A: A, Z: Z, d: EN ? 1 : -1 };
  }
  function head(p, t, px, py) { text(p.x, t, px, py, 27, { w: 700, a: p.A }); }
  function wrap(p, t, px, py, w, size, c) { var l = '', y = py; p.x.font = '400 ' + size + 'px ' + FONT; t.split(' ').forEach(function (k) { p.x.font = '400 ' + size + 'px ' + FONT; if (p.x.measureText(l + k).width > w) { text(p.x, l, px, y, size, { a: p.A, c: c }); l = ''; y += size * 1.6; } l += k + ' '; }); text(p.x, l, px, y, size, { a: p.A, c: c }); return y + size * 1.6; }
  function gulfPage(p, c, D, y) { /* page 5 of a Gulf design */
    var x = p.x, w = PW - 2 * M, col = [0, 0.4, 0.68], cell = function (t, i, o) { var q = p.s + p.d * (16 + w * col[i]); text(x, t, q, y + 36, 25, Object.assign({ a: p.A, max: w * 0.3 }, o || {})); };
    text(x, m1(D.area) + ' × ' + D.o.floors + ' = ' + fmt(c.built) + L(' م²', ' m²') + (EN ? ' built area' : ' مساحة البناء'), p.s, y, 25, { a: p.A, c: '#4B5058' }); y += 34;
    x.fillStyle = '#1C1F23'; x.fillRect(M, y, w, 62); [EN ? 'Level' : 'المستوى', (EN ? 'Published price per m²' : 'سعر المتر المنشور') + ' (' + CUR() + ')', (EN ? 'This house' : 'هذا البيت') + ' (' + CUR() + ')'].forEach(function (t, i) { cell(t, i, { w: 700, c: '#fff' }); }); y += 62;
    c.rows.forEach(function (r) {
      x.fillStyle = r.on ? '#FFEDD5' : '#fff'; x.fillRect(M, y, w, 104); var o = { w: r.on ? 700 : 400, c: r.on ? '#9A3412' : '#1C1F23' }; cell(T2(r.l.n), 0, o); cell(span(r.l.lo, r.l.hi), 1, o); cell(span(r.lo, r.hi), 2, o);
      text(x, (EN ? 'Source: ' : 'المصدر: ') + SRC(r.l), p.s + p.d * 16, y + 78, 20, { a: p.A, c: '#5B6068' }); y += 104; x.fillStyle = '#E2DED6'; x.fillRect(M, y - 1, w, 1);
    }); y += 26;
    x.fillStyle = '#C2410C'; x.fillRect(M, y, w, 72); text(x, L('الإجمالي التقديري', 'Estimated total') + ' · ' + T2(c.on.n), p.s + p.d * 16, y + 37, 27, { w: 700, c: '#fff', a: p.A }); text(x, span(c.lo, c.hi) + ' ' + CUR(), p.e - p.d * 16, y + 37, 30, { w: 700, c: '#fff', a: p.Z }); y += 118;
    y = wrap(p, NOTE(), p.s, y, w, 23, '#4B5058'); y = wrap(p, LAW(), p.s, y + 10, w, 23, '#4B5058');
    text(x, EN ? 'Sources' : 'المصادر', p.s, y + 22, 23, { w: 700, a: p.A }); y += 62; GU.src.forEach(function (s) { text(x, T2(s.n) + ' · ' + s.u.split('/')[2].replace('www.', ''), p.s, y, 21, { a: p.A, c: '#4B5058' }); y += 36; });
  }
  function makePdf() {
    var D = shown.D, c = cost(shown.D), o = D.o, pic = cv, pages = [];
    var kind = { villa: L('فيلا لعيلة واحدة', 'Single-family villa'), flat: L('شقة في كل دور', 'One flat per floor'), two: D.f.two ? L('شقتين في كل دور', 'Two flats per floor') : L('شقة في كل دور', 'One flat per floor') }[o.type];
    var p = page(1, L('تصميم بيتك على أرضك', 'Your house on your land')), x = p.x, bw = PW - 2 * M, bh = 880, k = Math.min(bw / pic.width, bh / pic.height);
    x.drawImage(pic, (PW - pic.width * k) / 2, 112 + (bh - pic.height * k) / 2, pic.width * k, pic.height * k);
    var facts = [[L('الأرض', 'Plot'), m1(o.lw) + ' × ' + m1(o.ld) + MT()], [L('النوع', 'Type'), kind], [L('الأدوار', 'Floors'), String(o.floors)], [L('المباني', 'Built area'), fmt(c.built) + L(' م²', ' m²')], [L('الواجهة', 'Facade'), matName(o.mat)], [L('التكلفة التقديرية', 'Estimated cost') + ' (' + CUR() + ')', c.gulf ? span(c.lo, c.hi) : fmt(c.total)]], fw = bw / facts.length;
    facts.forEach(function (f, i) { var q = p.s + p.d * i * fw; text(x, f[0], q, 1040, 21, { a: p.A, c: '#5B6068' }); text(x, f[1], q, 1080, 27, { w: 700, a: p.A, max: fw - 18, c: i === 5 ? '#C2410C' : '#1C1F23' }); });
    text(x, (c.gulf ? T2(c.on.n) + ' · ' + T2(GU.name) + (EN ? ' · calculated on ' : ' · حُسبت يوم ') : L('المدى المتوقع: ', 'Likely range: ') + fmt(c.lo) + ' – ' + fmt(c.hi) + L(' جنيه · اتحسبت يوم ', ' EGP · calculated on ')) + new Date().toLocaleDateString(EN ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }), p.s, 1134, 21, { a: p.A, c: '#4B5058' });
    pages.push(p.c);
    p = page(3, L('المساقط الأفقية', 'Floor plans')); var lv = levels(D), w = (PW - 2 * M - 40 * (lv.length - 1)) / lv.length;
    lv.forEach(function (l, i) { var bx = EN ? M + i * (w + 40) : PW - M - w - i * (w + 40); text(p.x, l[1] + ' · ' + fmt(D.area) + L(' م²', ' m²'), bx + w / 2, 128, 27, { w: 700 }); plan(p.x, D, l[0], bx, 165, w, 1000); });
    pages.push(p.c);
    return streetPic(D).then(function (v) {
      var q = page(2, L('بيتك وسط الجيران', 'Your house in its street')), k = (PW - 2 * M) / v.width; q.x.drawImage(v, M, 112, v.width * k, v.height * k); text(q.x, L('الشارع والبيوت اللي حواليه مرسومة للتوضيح، مش صورة للمكان الحقيقي.', 'The street and the neighbours are drawn as an illustration, not a picture of the real place.'), q.s, 1162, 22, { a: q.A, c: '#4B5058' }); pages.splice(1, 0, q.c);
      return elevation(D, 1000, 900);
    }).then(function (e) {
      p = page(4, L('الواجهة والموقع العام', 'Elevation and site plan')); var x = p.x, ex = EN ? M : PW - M - 1000, sx = EN ? M + 1040 : M;
      head(p, L('الواجهة الأمامية', 'Front elevation'), EN ? M : PW - M, 126); x.drawImage(e.c, ex, 150); var yb = 150 + e.yb, hx = ex + Math.max(34, e.x0 - 26);
      dim(x, yb, yb - D.top * e.s, hx, m1(D.top) + MT(), true); dim(x, ex + e.x0, ex + e.x0 + o.lw * e.s, 1068, m1(o.lw) + MT());
      head(p, L('الموقع العام', 'Site plan'), EN ? sx : sx + 594, 126); site(x, D, sx, 150, 594, 680);
      var tx = EN ? M + 1040 : M + 594;
      head(p, L('مواصفات التصميم', 'Design notes'), tx, 868); var y = 912;
      [L('الارتفاع لحد السور: ', 'Height to parapet: ') + m1(D.top) + MT(), L('ارتفاع الدور: ', 'Floor height: ') + G.FH + MT(), L('ارتداد أمامي: ', 'Front setback: ') + m1(D.f.front) + MT() + L(' · خلفي: ', ' · back: ') + m1(D.f.back) + MT() + L(' · جانبي: ', ' · sides: ') + m1(D.f.side) + MT(), L('نسبة البناء: ', 'Coverage: ') + Math.round(o.cover * 100) + '%', L('غرف النوم: ', 'Bedrooms: ') + c.beds + L(' · الحمامات: ', ' · bathrooms: ') + c.baths].forEach(function (t) { text(x, t, tx, y, 22, { a: p.A, c: '#4B5058', max: 590 }); y += 42; });
      pages.push(p.c);
      p = page(5, L('التكلفة التقديرية', 'Estimated cost')); x = p.x; y = 134; if (c.gulf) return gulfPage(p, c, D, y), pages.push(p.c), Promise.all(pages.map(jpeg)); var rows = c.groups.reduce(function (s, g) { return s + g.rows.length + 1.35; }, 1), rh = Math.min(46, 830 / rows);
      c.groups.forEach(function (g) {
        x.fillStyle = '#F3F1EC'; x.fillRect(M, y, PW - 2 * M, rh); text(x, g.t, p.s + p.d * 16, y + rh / 2, rh * 0.52, { w: 700, a: p.A }); text(x, fmt(g.sum), p.e - p.d * 16, y + rh / 2, rh * 0.52, { w: 700, a: p.Z, ltr: 1 }); y += rh;
        g.rows.forEach(function (r) { text(x, r[0], p.s + p.d * 16, y + rh / 2, rh * 0.46, { a: p.A }); text(x, r[2], PW / 2 + (EN ? -60 : 60), y + rh / 2, rh * 0.42, { a: p.A, c: '#5B6068' }); text(x, fmt(r[1]), p.e - p.d * 16, y + rh / 2, rh * 0.46, { a: p.Z, ltr: 1 }); y += rh; x.fillStyle = '#E2DED6'; x.fillRect(M, y, PW - 2 * M, 1); }); y += rh * 0.35;
      });
      x.fillStyle = '#C2410C'; x.fillRect(M, y, PW - 2 * M, 60); text(x, L('الإجمالي التقديري', 'Estimated total'), p.s + p.d * 16, y + 31, 27, { w: 700, c: '#fff', a: p.A }); text(x, fmt(c.total) + L(' جنيه', ' EGP'), p.e - p.d * 16, y + 31, 30, { w: 700, c: '#fff', a: p.Z }); y += 90;
      y = wrap(p, NOTE(), p.s, y, PW - 2 * M, 20, '#4B5058'); wrap(p, LAW(), p.s, y + 2, PW - 2 * M, 20, '#4B5058');
      pages.push(p.c); return Promise.all(pages.map(jpeg));
    }).then(pdf);
  }
  var blobOf = function (c, q) { return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', q); }); };
  var jpeg = function (c) { return blobOf(c, 0.88).then(function (b) { return new Response(b).arrayBuffer(); }).then(function (a) { return { w: c.width, h: c.height, d: new Uint8Array(a) }; }); };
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
  function save(blob, name) {
    if (window.LAND_SAVE) return window.LAND_SAVE(blob, name);
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }

  /* ---------- buttons ---------- */
  var err = function () { say(L('الصورة دي مش بتتفتح في المتصفح. جرّب صورة JPG أو PNG، أو خد لقطة شاشة منها وارفعها.', 'This picture does not open in the browser. Try a JPG or PNG, or upload a screenshot of it.')); };
  function open(file) {
    if (!file) return; say(L('بنفتح الصورة…', 'Opening the picture…'));
    var r = new FileReader(); r.onload = function () { load(r.result).then(function (i) { say(''); usePhoto(i, false); }).catch(err); }; r.onerror = err; r.readAsDataURL(file);
  }
  root.querySelectorAll('input[type=file]').forEach(function (i) { i.addEventListener('change', function () { open(i.files[0]); i.value = ''; }); });
  $('[data-sample]').addEventListener('click', function () { say(L('بنفتح الصورة…', 'Opening the picture…')); load(url('landhouse/sample-land.jpg')).then(function (i) { usePhoto(i, true); }).catch(err); });
  ['dragover', 'dragleave', 'drop'].forEach(function (t) { stage.addEventListener(t, function (e) { e.preventDefault(); stage.classList.toggle('drop', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) open(e.dataTransfer.files[0]); }); });
  $('[data-draw]').addEventListener('click', function () { setMode('result'); refresh(); });
  $('[data-edit]').addEventListener('click', function () { setMode('mark'); say(''); refresh(); hs.a.focus({ preventScroll: true }); });
  $('[data-img]').addEventListener('click', function () { if (shown) blobOf(cv, 0.92).then(function (b) { save(b, 'bina-index-house.jpg'); }); });
  files.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!shown || making) return; var t = b.textContent, en = b.getAttribute('data-pdf') === 'en'; making = true; b.classList.add('wait'); b.textContent = en ? 'Preparing the file…' : MSA['بنجهّز الملف…'] || 'بنجهّز الملف…';
      Promise.all(['700 20px Cairo', '400 20px Cairo'].map(function (f) { return document.fonts ? document.fonts.load(f, 'بيت House') : 0; })).then(function () { EN = en; return makePdf(); }).then(function (p) { EN = PAGE_EN; return save(p, 'bina-index-house-design-' + (en ? 'en' : 'ar') + '.pdf'); })
        .catch(function (e) { EN = PAGE_EN; if (window.console) console.error(e); say(L('حصلت مشكلة في تجهيز الملف. جرّب تاني.', 'The file could not be prepared. Please try again.')); }).then(function () { making = false; b.classList.remove('wait'); b.textContent = t; if (waiting) { waiting = false; refresh(); } });
    });
  });
  var timer = 0, later = function () { clearTimeout(timer); timer = setTimeout(refresh, 250); };
  form.addEventListener('input', function (e) { if (e.target.name === 'sun') e.target.dataset.touched = 1; later(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  setMode('empty'); refresh();
  if (document.fonts) document.fonts.load('700 20px Cairo', 'بيت').then(function () { if (D) plansOnPage(); });
})();
