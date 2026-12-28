/* calculator-plan, part 3: the page. Rooms in, several plans out, then changes by hand, cost, board, PDF. Everything runs in the visitor's browser. */
(function () {
  'use strict';
  var root = document.querySelector('[data-houseplan]'); if (!root || !window.HousePlan || !window.PlanDraw || !window.SITE) return;
  var HP = window.HousePlan, PD = window.PlanDraw, G = window.LandDraw, S = window.SITE, PAGE_EN = document.documentElement.lang === 'en', EN = PAGE_EN;
  var CC = root.getAttribute('data-houseplan'), GU = (window.LAND_GULF || {})[CC], MSA = GU ? window.LAND_MSA : {}, GK = GU && window.LAND_GULF_COST(GU, function () { return EN; }); if (GU) HP.local(window.LAND_GULF_ROOMS);
  var L = function (ar, en) { return EN ? en : MSA[ar] || ar; }, T2 = function (p) { return p[EN ? 1 : 0]; }, $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); }, m1 = PD.m1, esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var num = function (v) { return parseFloat(String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٫,]/g, '.').replace(/[^\d.]/g, '')) || 0; };
  var me = document.querySelector('script[src*="houseplan.js"]'), BASE = me ? me.src.replace(/houseplan\.js.*$/, '') : 'assets/', KIT = G.kit(function (p) { return (window.LAND_FILES || {})[p] || BASE + p; });
  var form = $('form'), FA = S.calc.facade, COUNT = ['master', 'bed', 'bath', 'living', 'family', 'dining', 'kitchen', 'office', 'laundry', 'store', 'maid', 'garage', 'terrace', 'balcony'];
  var matName = function (id) { var t = FA.types.filter(function (t) { return t.id === id; })[0]; return GU && id === 'hashemi' ? T2(GU.stone) : GU && id === 'graffiti' ? L('دهان خشن الملمس', 'Textured paint') : EN ? t.name_en : t.name; };
  form.mat.innerHTML = FA.types.filter(function (t) { return !GU || CC === 'sa' || t.id !== 'stone'; }).map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(matName(t.id)) + '</option>'; }).join(''); form.mat.value = 'hashemi';
  if (GU) { form.mat.value = GU.mat === 'stone' ? 'hashemi' : GU.mat; form.tone.value = GU.tone; form.fin.innerHTML = GU.levels.map(function (l) { return '<option value="' + l.id + '">' + esc(T2(l.n)) + '</option>'; }).join(''); form.fin.value = 'mid'; }
  var cost = function () { return GU ? GK.cost(B.area * B.floors.length, D.o.fin) : G.cost(S, D, EN); }, total = function (c) { return GU ? GK.span(c.lo, c.hi) : fmt(c.total); };
  var plans = [], cur = 0, B = null, level = 0, view = 'plan', sel = null, swapping = false, undo = [], turn = { a: 0.55, e: 0.92 }, D = null, made = false;
  var LV = function (l, n) { return n === 1 ? L('الدور الأرضي', 'Ground floor') : [L('الدور الأرضي', 'Ground floor'), L('الدور الأول', 'First floor'), L('الدور التاني', 'Second floor')][l]; };

  /* ---------- the form ---------- */
  function ask() { var q = { area: G.clamp(num(form.area.value), 40, 1500), floors: Number(form.floors.value), open: form.sides.value === '4' }; COUNT.forEach(function (k) { q[k] = G.clamp(Math.round(num(form[k].value)), 0, Number(form[k].max || 9)); }); return q; }
  function looks() { return { style: form.style.value, mat: form.mat.value, tone: form.tone.value, accent: form.style.value === 'modern' && form.mat.value !== 'glass', sun: 'right', lvl: form.lvl ? form.lvl.value : '', fin: form.fin.value, cc: GU ? CC : '' }; }
  $$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { var i = b.parentNode.querySelector('input'); i.value = G.clamp(num(i.value) + Number(b.getAttribute('data-step')), Number(i.min), Number(i.max)); form.dispatchEvent(new Event('input')); }); });
  var say = function (t) { var m = $('[data-msg]'); m.textContent = t || ''; m.hidden = !t; };
  /* the smallest area that works for these rooms, looked for in steps of 10% */
  function smallest(q) { for (var k = 1.1; k < 4; k *= 1.1) { var t = Object.assign({}, q, { area: q.area * k }); if (HP.generate(t).length) return Math.ceil(t.area / 10) * 10; } return 0; }
  function make(keep) {
    var q = ask(); form.area.value = q.area;
    var P = HP.generate(q); $('[data-dirty]').hidden = true;
    if (!P.length) {
      var up = smallest(q), dn = q.area / q.floors > 260;
      say(dn && !up ? L('المساحة كبيرة على دور واحد بالأوض دي. زوّد الأدوار أو الأوض.', 'This is too much area for one floor with these rooms. Add floors or rooms.') : up ? L('المساحة دي متكفيش الأوض اللي اخترتها. أقل مساحة تنفع حوالي ', 'This area is too small for the rooms you chose. The least that works is about ') + fmt(up) + L(' م². زوّد المساحة، أو قلل الأوض أو الأدوار.', ' m². Raise the area, or choose fewer rooms or floors.') : L('مقدرناش نوزّع الأوض دي. جرّب تقلل عددها أو تغيّر المساحة.', 'These rooms could not be arranged. Try fewer rooms or a different area.')); return false;
    }
    plans = P; cur = 0; made = true; undo = []; var add = P[0].added || [];
    say(add.length ? L('زوّدنا فوق ', 'To fill the upper floors we added: ') + add.map(function (k) { return HP.K[k].n[EN ? 1 : 0]; }).join(L(' و', ', ')) + L(' عشان الأدوار تبقى بنفس مساحة الأرضي.', '.') : '');
    options(); pick(0); return true;
  }
  function options() {
    var box = $('[data-options]'); box.innerHTML = '';
    plans.forEach(function (p, i) {
      var b = document.createElement('button'), c = document.createElement('canvas'), h = HP.build(p); b.type = 'button'; b.className = 'hp-opt'; b.setAttribute('aria-pressed', i === cur);
      c.width = 380; c.height = 220; var x = c.getContext('2d'), n = Math.min(2, p.floors.length); x.fillStyle = '#fff'; x.fillRect(0, 0, 380, 220); for (var l = 0; l < n; l++) PD.plan(x, h, l, 8 + l * 364 / n, 6, 364 / n - 6, 208, { thumb: 1 });
      b.appendChild(c); var s = document.createElement('span'); s.innerHTML = '<b>' + L('اختيار ', 'Option ') + (i + 1) + '</b><small>' + kind(p) + ' · <bdi dir="ltr">' + m1(h.W) + ' × ' + m1(h.H) + '</bdi>' + L(' م', ' m') + '</small>'; b.appendChild(s);
      b.addEventListener('click', function () { undo = []; pick(i); }); box.appendChild(b);
    });
  }
  var kind = function (p) { return p.wide ? L('صالة في النص', 'Central living hall') : p.dir === 'V' ? L('طرقة بالطول', 'Corridor front to back') : L('طرقة بالعرض', 'Corridor across'); };
  function pick(i) { cur = i; sel = null; swapping = false; level = Math.min(level, plans[i].floors.length - 1); $$('.hp-opt').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); }); changed(); }
  function changed() {
    B = HP.build(plans[cur]); D = HP.house(B, looks()); KIT.stop(); ext = null; board = null;
    $('[data-levels]').innerHTML = B.floors.map(function (_, l) { return '<button type="button" class="chip' + (l === level ? ' active' : '') + '" data-l="' + l + '" aria-pressed="' + (l === level) + '">' + LV(l, B.floors.length) + '</button>'; }).join('');
    $$('[data-l]').forEach(function (b) { b.addEventListener('click', function () { level = Number(b.getAttribute('data-l')); sel = null; changed0(); }); });
    showCost(); $('[data-land-link]').href = (window.LAND_PAGE || 'calculator-land') + '#plan=' + pack(); $('[data-undo]').disabled = !undo.length; draw(); lazy();
  }
  function changed0() { $$('[data-l]').forEach(function (b) { var on = Number(b.getAttribute('data-l')) === level; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); }); draw(); }
  /* the plan in the address of the land page: nothing is stored anywhere */
  function pack() {
    var p = plans[cur], r = function (v) { return Math.round(v * 1000) / 1000; }, o = looks(), c = function (a) { return a.map(function (c) { return [c.k || 0, c.in || 0, c.out || 0, r(c.len), c.fix || 0]; }); };
    return btoa(JSON.stringify({ v: 1, d: p.dir, c: p.c, w: p.wide ? 1 : 0, L: r(p.L), a: r(p.d1), b: r(p.d2), m: p.mirror ? 1 : 0, q: [p.q.open ? 1 : 0, p.q.terrace, p.q.balcony], f: p.floors.map(function (f) { return [f.spine, c(f.b1), c(f.b2)]; }), o: [o.style, o.mat, o.tone, o.lvl, o.fin] })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  /* ---------- the viewer ---------- */
  var cv = $('[data-view]'), ctx = cv.getContext('2d'), map = null;
  function draw() {
    root.querySelector('.hp-stage').setAttribute('data-show', view); $$('[data-tab]').forEach(function (b) { var on = b.getAttribute('data-tab') === view; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $('[data-levels]').hidden = view === 'board'; $('[data-edit]').hidden = view !== 'plan'; $('[data-hint]').textContent = view === 'plan' ? L('دوس على أي غرفة تغيّرها أو تبدّل مكانها، واسحب الحيطة بين غرفتين تكبّر واحدة وتصغّر التانية.', 'Tap a room to change it or swap it, and drag the wall between two rooms to resize them.') : view === '3d' ? L('لف المجسم بصباعك أو بالماوس.', 'Drag to turn the model.') : L('لوحة كاملة تنزّلها وتوريها للمهندس.', 'A full board to download and show to your engineer.');
    if (view === 'plan') { var k = innerWidth < 760 ? 0.62 : 1; cv.width = 1400 * k; cv.height = 1130 * k; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); map = PD.plan(ctx, B, level, 10, 10, cv.width - 20, cv.height - 20, { en: EN, sel: sel }); tools(); walls(); }
    if (view === '3d') model(false);
    if (view === 'board') showBoard();
  }
  var spin = 0;
  function model(quick) {
    var A = PD.model(B, level), W = innerWidth < 760 ? 760 : 1400, H = Math.round(W * 0.807); cv.width = W; cv.height = H; var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F8F6F2'); g.addColorStop(1, '#E4DFD5'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingQuality = 'high'; if (quick) ctx.drawImage(PD.render(A, W >> 1, H >> 1, turn, 1, true), 0, 0, W, H); else ctx.drawImage(PD.render(A, W, H, turn, 2), 0, 0);
    clearTimeout(spin); if (quick) spin = setTimeout(function () { if (view === '3d') model(false); }, 260);
  }
  /* walls that can be dragged: one handle between neighbours of a band */
  var hold = $('[data-handles]');
  function walls() {
    hold.innerHTML = ''; var p = plans[cur], V = p.dir === 'V', F = B.floors[level];
    ['b1', 'b2'].forEach(function (z, band) {
      p.floors[level][z].forEach(function (c, i, a) {
        var n = a[i + 1]; if (!n || c.fix || n.fix) return; var r = F.rooms.filter(function (r) { return r.band === band && r.i === i; }), x0 = Math.min.apply(null, r.map(function (r) { return r.x0; })), x1 = Math.max.apply(null, r.map(function (r) { return r.x1; })), y0 = Math.min.apply(null, r.map(function (r) { return r.y0; })), y1 = Math.max.apply(null, r.map(function (r) { return r.y1; }));
        var hx = V ? (x0 + x1) / 2 : p.mirror ? x0 : x1, hy = V ? y1 : (y0 + y1) / 2, b = document.createElement('button'); b.type = 'button'; b.className = 'hp-h' + (V ? ' v' : ''); b.style.left = map.X(hx) / cv.width * 100 + '%'; b.style.top = map.Y(hy) / cv.height * 100 + '%'; b.setAttribute('aria-label', L('حرّك الحيطة بين ', 'Move the wall between ') + name(c) + L(' و', ' and ') + name(n));
        var last = null, moved = false, go = function (dm) { if (!moved) { save(); moved = true; } var v = HP.slide(p, level, band, i, dm); if (v) quickPlan(); return v; };
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.setPointerCapture(e.pointerId); last = V ? e.clientY : e.clientX; moved = false; });
        b.addEventListener('pointermove', function (e) { if (last == null) return; var q = V ? e.clientY : e.clientX, m = (q - last) * (cv.width / cv.clientWidth) / map.s * (V ? -1 : p.mirror ? -1 : 1), v = go(m); if (v) { last = q; var t = V ? map.Y(hy += v) / cv.height : map.X(hx += p.mirror ? -v : v) / cv.width; b.style[V ? 'top' : 'left'] = t * 100 + '%'; } });
        ['pointerup', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { if (last != null) { last = null; if (moved) changed(); } }); });
        b.addEventListener('keydown', function (e) { var d = { ArrowUp: V ? 1 : 0, ArrowDown: V ? -1 : 0, ArrowRight: V ? 0 : p.mirror ? -1 : 1, ArrowLeft: V ? 0 : p.mirror ? 1 : -1 }[e.key]; if (!d) return; e.preventDefault(); moved = false; go(d * 0.1); changed(); var h = hold.querySelectorAll('.hp-h'); [].forEach.call(h, function (x) { if (x.getAttribute('aria-label') === b.getAttribute('aria-label')) x.focus(); }); });
        hold.appendChild(b);
      });
    });
  }
  var name = function (c) { return HP.K[c.k || c.in].n[EN ? 1 : 0]; };
  function quickPlan() { B = HP.build(plans[cur]); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); map = PD.plan(ctx, B, level, 10, 10, cv.width - 20, cv.height - 20, { en: EN, sel: sel }); }
  var save = function () { undo.push(JSON.stringify(plans[cur])); if (undo.length > 40) undo.shift(); };
  var room = function (id) { return B.floors[level].rooms.filter(function (r) { return r.id === id; })[0]; };
  var KINDS = { main: ['living', 'family', 'dining', 'kitchen', 'master', 'bed', 'guest', 'office', 'maid', 'laundry', 'store'], small: ['bath', 'wc', 'ens', 'dress', 'laundry', 'store'] };
  function tools() {
    var r = sel == null ? null : room(sel), t = $('[data-room]'); t.hidden = !r; if (!r) return;
    var fix = r.fix || r.spine, list = r.part ? KINDS.small : KINDS.main; if (list.indexOf(r.k) < 0) list = [r.k].concat(list);
    $('[data-room-name]').innerHTML = '<b>' + HP.K[r.k].n[EN ? 1 : 0] + '</b> <bdi dir="ltr">' + m1(r.x1 - r.x0) + ' × ' + m1(r.y1 - r.y0) + '</bdi>' + L(' م = ', ' m = ') + m1((r.x1 - r.x0) * (r.y1 - r.y0)) + L(' م²', ' m²') + (fix ? L(' · مكانها ثابت', ' · fixed in place') : r.win ? '' : L(' · من غير شباك', ' · no window'));
    var s = $('[data-kind]'); s.parentNode.hidden = fix; s.innerHTML = list.map(function (k) { return '<option value="' + k + '"' + (k === r.k ? ' selected' : '') + '>' + HP.K[k].n[EN ? 1 : 0] + '</option>'; }).join('');
    var b = $('[data-swap]'); b.hidden = fix; b.classList.toggle('on', swapping); b.textContent = swapping ? L('دوس على الغرفة التانية', 'Now tap the other room') : L('بدّل مكانها', 'Swap it');
  }
  cv.addEventListener('click', function (e) {
    if (view !== 'plan') return; var q = cv.getBoundingClientRect(), x = map.x((e.clientX - q.left) * cv.width / q.width), y = map.y((e.clientY - q.top) * cv.height / q.height), r = B.floors[level].rooms.filter(function (r) { return x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1; })[0];
    if (swapping && r && sel != null && r.id !== sel) { var a = room(sel); if (!r.fix && !r.spine && !a.spine) { save(); if (HP.swap(plans[cur], level, a, r)) { swapping = false; sel = null; changed(); return; } undo.pop(); } say(L('الغرفة دي مكانها ثابت، اختار غرفة تانية.', 'That room is fixed in place. Choose another one.')); return; }
    swapping = false; sel = r && sel !== r.id ? r.id : null; draw();
  });
  $('[data-kind]').addEventListener('change', function (e) { save(); if (!HP.setKind(plans[cur], level, room(sel), e.target.value)) undo.pop(); changed(); });
  $('[data-swap]').addEventListener('click', function () { swapping = !swapping; tools(); });
  $('[data-undo]').addEventListener('click', function () { var u = undo.pop(); if (!u) return; plans[cur] = JSON.parse(u); sel = null; changed(); });
  $('[data-mirror]').addEventListener('click', function () { save(); plans[cur].mirror = !plans[cur].mirror; sel = null; changed(); });
  $$('[data-tab]').forEach(function (b, i, a) { b.addEventListener('click', function () { view = b.getAttribute('data-tab'); draw(); }); b.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; var n = a[(i + (EN ? d : -d) + a.length) % a.length]; n.focus(); n.click(); }); });
  var drag = null; cv.addEventListener('pointerdown', function (e) { if (view === '3d') { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; turn.a += (e.clientX - drag[0]) * 0.008; turn.e = G.clamp(turn.e + (e.clientY - drag[1]) * 0.006, 0.45, 1.5); drag = [e.clientX, e.clientY]; if (!spin2) spin2 = requestAnimationFrame(function () { spin2 = 0; if (view === '3d') model(true); }); }); var spin2 = 0;
  ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { drag = null; }); });

  /* ---------- cost ---------- */
  var NOTE = function () { return L('الرقم تقديري، وشامل الأساسات لتربة عادية، ومن غير الحفر والردم والعزل وتمن الأرض والتراخيص والأسانسير والسور وتنسيق الحديقة ووحدات المطبخ. الحديد والأسمنت والطوب بأسعار المصانع النهارده، والباقي متوسطات تقديرية.', 'An estimate that includes foundations for ordinary soil and leaves out excavation, backfill, waterproofing, the land, permits, lift, fence, garden and kitchen units. Steel, cement and bricks use today\'s factory prices; the rest are average rates.'); };
  var LAW = function () { return L('ده تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ. الارتدادات ونسبة البناء والارتفاع بيحددها الحي أو جهاز المدينة، والتصميم النهائي لازم يعمله مهندس.', 'This is a concept, not an engineering drawing, and cannot be used for permits or construction. The local authority sets setbacks, coverage and height, and a licensed engineer must prepare the final design.'); };
  function showCost() {
    var c = cost(); if (GU) { $('[data-out]').innerHTML = GK.html(c); return; }
    $('[data-out]').innerHTML = '<h3>' + L('تكلفة البيت التقديرية', 'Estimated cost of the house') + '</h3><p class="lh-total"><b class="num">' + fmt(c.total) + '</b> ' + L('جنيه', 'EGP') + '</p><p class="muted2 lh-sm">' + L('المدى المتوقع ', 'Likely range ') + '<b class="num" dir="ltr">' + fmt(c.lo) + ' – ' + fmt(c.hi) + '</b> · ' + L('المتر حوالي ', 'about ') + '<b class="num">' + fmt(c.per) + '</b>' + L(' جنيه', ' EGP per m²') + '</p>' +
      c.groups.map(function (g) { return '<details><summary><span>' + esc(g.t) + '</span><b class="num">' + fmt(g.sum) + '</b></summary><table>' + g.rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '<small>' + esc(r[2]) + '</small></td><td class="num">' + fmt(r[1]) + '</td></tr>'; }).join('') + '</table></details>'; }).join('') + G.scope(S, D, c, EN) + '<p class="muted2 lh-sm">' + NOTE() + '</p>';
  }

  /* ---------- the outside view: drawn when the visitor gets near it ---------- */
  var ext = null, box = $('[data-ext]'), seen = false, timer = 0, W0 = innerWidth < 760 ? 1000 : 1300;
  function outside() { if (!ext) { var d = D; ext = KIT.street(d, W0); } return ext; }
  function lazy() { box.classList.add('busy'); clearTimeout(timer); if (seen) timer = setTimeout(paint, 400); }
  function paint() { if (!D || making) return; var d = D; outside().then(function (c) { if (d !== D) return; var v = box.querySelector('canvas'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); box.classList.remove('busy'); }); }
  new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v && !seen) { seen = true; timer = setTimeout(paint, 100); } else seen = v; }, { rootMargin: '100px' }).observe(box);

  /* ---------- the board ---------- */
  var board = null, INK = '#1C1F23', ACC = '#C2410C', text = PD.text;
  var T = function (x, s, px, py, size, o) { text(x, s, px, py, size, Object.assign({ rtl: !EN }, o || {})); };
  var elev = function (side) { return KIT.elevation(Object.assign({}, D, { o: Object.assign({}, D.o, { bare: true, sun: side ? 'left' : 'right' }) }), side ? 820 : 820, 470, side); };
  function facts(c) { var q = ['bed', 'master', 'guest']; return [[L('المباني', 'Built area'), fmt(B.area * B.floors.length) + L(' م²', ' m²')], [L('المبنى', 'Building'), m1(B.W) + ' × ' + m1(B.H) + L(' م', ' m')], [L('الأدوار', 'Floors'), String(B.floors.length)], [L('غرف النوم', 'Bedrooms'), String(HP.count(B, q))], [L('الحمامات', 'Bathrooms'), String(HP.count(B, ['bath', 'ens', 'wc']))], [L('الواجهة', 'Facade'), matName(D.o.mat)], [L('التكلفة التقديرية', 'Estimated cost') + ' (' + (GU ? GK.cur() : L('جنيه', 'EGP')) + ')', total(c)]]; }
  function makeBoard() {
    var W = 2400, H = 1697, M = 50, c = document.createElement('canvas'), x = c.getContext('2d'), n = B.floors.length, at = function (px, w) { return EN ? px : W - px - w; }; c.width = W; c.height = H;
    return Promise.all([outside(), elev(false), elev(true), document.fonts ? Promise.all(['700 20px Cairo', '400 20px Cairo'].map(function (f) { return document.fonts.load(f, 'بيت House'); })).catch(function () {}) : 0]).then(function (r) {
      x.fillStyle = '#F8F6F2'; x.fillRect(0, 0, W, H); x.fillStyle = INK; x.fillRect(0, 0, W, 104); T(x, L('تصميم بيت ', 'House design · ') + fmt(B.area * n) + L(' م²', ' m²'), EN ? M : W - M, 54, 44, { w: 700, c: '#fff', a: EN ? 'left' : 'right' }); T(x, L('مؤشر البناء', 'Bina Index') + ' · binaindex.com', EN ? W - M : M, 54, 30, { w: 600, c: '#FB923C', a: EN ? 'right' : 'left' });
      var card = function (px, py, w, h, t) { px = at(px, w); x.fillStyle = '#fff'; x.fillRect(px, py, w, h); x.strokeStyle = '#E2DED6'; x.lineWidth = 2; x.strokeRect(px, py, w, h); if (t) T(x, t, px + w / 2, py + 26, 24, { w: 700 }); return px; };
      var fit = function (i, px, py, w, h) { var k = Math.max(w / i.width, h / i.height), sw = w / k, sh = h / k; x.drawImage(i, (i.width - sw) / 2, (i.height - sh) * 0.62, sw, sh, px, py, w, h); };
      var big = n > 2, gap = 30, full = W - 2 * M, lw = big ? 780 : 1130, top = 134, eh = big ? 470 : 700, y2 = top + eh + gap, px = card(M, top, lw, eh); fit(r[0], px, top, lw, eh);
      var pw = big ? (full - gap * (n - 1)) / n : (full - lw - gap * n) / n, ph = big ? 590 : eh; for (var l = 0; l < n; l++) { px = card((big ? M : M + lw + gap) + l * (pw + gap), big ? y2 : top, pw, ph, LV(l, n)); PD.plan(x, B, l, px + 4, (big ? y2 : top) + 44, pw - 8, ph - 50, { en: EN }); }
      var y3 = big ? y2 + ph + gap : y2, h2 = big ? 370 : 760, mw = big ? pw : (lw - gap * (n - 1)) / n; for (l = 0; l < n; l++) { px = card(M + l * (mw + gap), y3, mw, h2, L('منظور ', '3D · ') + LV(l, n)); x.drawImage(PD.render(PD.model(B, l), Math.round(mw - 20), h2 - 70, { a: 0.55, e: 0.92 }, 2), px + 10, y3 + 50); }
      var ew = big ? 480 : (full - lw - 2 * gap) / 2, ey = big ? top : y2, eH = big ? eh : 440, k = Math.min((ew - 16) / 820, 1); [r[1], r[2]].forEach(function (e, i) { px = card(M + lw + 30 + i * (ew + 30), ey, ew, eH, i ? L('الواجهة الجانبية', 'Side elevation') : L('الواجهة الأمامية', 'Front elevation')); x.drawImage(e.c, px + (ew - 820 * k) / 2, ey + 56 + (eH - 70 - 470 * k) / 2, 820 * k, 470 * k); });
      var c0 = cost(), F = facts(c0), cols = big ? 2 : 4, fx = big ? M + lw + 3 * gap + 2 * ew : M + lw + gap, rw = M + full - fx, fy = big ? top : y2 + 470, fh = big ? eh : 290, rh = big ? 108 : 124; px = card(fx, fy, rw, fh); F.forEach(function (f, i) { var col = i % cols, row = Math.floor(i / cols), w = rw / cols, qx = EN ? px + 24 + col * w : px + rw - 24 - col * w, A = EN ? 'left' : 'right', y = fy + (big ? 48 : 58) + row * rh; T(x, f[0], qx, y, big ? 21 : 24, { c: '#5B6068', a: A }); x.font = '700 31px Cairo, system-ui, sans-serif'; T(x, f[1], qx, y + 40, Math.min(31, 31 * (w - 40) / x.measureText(f[1]).width), { w: 700, a: A, c: i === 6 ? ACC : INK, max: w - 20, rtl: !EN }); });
      T(x, L('تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ. التكلفة تقديرية.', 'Concept only. Not an engineering drawing; not for permits or construction. The cost is an estimate.'), EN ? M : W - M, H - 36, 24, { c: '#5B6068', a: EN ? 'left' : 'right' });
      T(x, L('الشارع والجيران للتوضيح', 'Street and neighbours are illustrative'), EN ? W - M : M, H - 36, 22, { c: '#5B6068', a: EN ? 'right' : 'left' });
      return c;
    });
  }
  var stage = root.querySelector('.hp-stage');
  function showBoard() {
    if (board) { cv.width = board.width; cv.height = board.height; ctx.drawImage(board, 0, 0); stage.classList.remove('busy'); return; }
    cv.width = 2400; cv.height = 1697; ctx.fillStyle = '#F8F6F2'; ctx.fillRect(0, 0, 2400, 1697); T(ctx, L('بنجهّز اللوحة…', 'Preparing the board…'), 1200, 820, 60, { c: '#5B6068', w: 600 }); stage.classList.add('busy');
    var d = D; if (making) return; makeBoard().then(function (c) { if (d !== D) return; board = c; if (view === 'board') showBoard(); }).catch(function (e) { stage.classList.remove('busy'); if (window.console) console.error(e); say(L('حصلت مشكلة في تجهيز اللوحة. جرّب تاني.', 'The board could not be prepared. Please try again.')); });
  }

  /* ---------- PDF ---------- */
  var PW = 1754, PH = 1240, M = 60, making = false;
  function page(i, n, t) { var c = document.createElement('canvas'); c.width = PW; c.height = PH; var x = c.getContext('2d'), s = EN ? M : PW - M, e = EN ? PW - M : M, A = EN ? 'left' : 'right', Z = EN ? 'right' : 'left'; x.fillStyle = '#fff'; x.fillRect(0, 0, PW, PH); x.fillStyle = INK; x.fillRect(0, 0, PW, 88); T(x, t, s, 45, 34, { w: 700, c: '#fff', a: A }); T(x, L('مؤشر البناء', 'Bina Index') + ' · binaindex.com', e, 45, 24, { w: 600, c: '#FB923C', a: Z }); T(x, L('تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ.', 'Concept only. Not an engineering drawing; not for permits or construction.'), s, PH - 32, 20, { c: '#5B6068', a: A }); text(x, i + ' / ' + n, e, PH - 32, 20, { c: '#5B6068', a: Z }); return { c: c, x: x, s: s, e: e, A: A, Z: Z, d: EN ? 1 : -1 }; }
  function wrap(p, t, y, size) { var l = '', x = p.x; t.split(' ').forEach(function (k) { x.font = '400 ' + size + 'px Cairo, system-ui, sans-serif'; if (x.measureText(l + k).width > PW - 2 * M) { T(x, l, p.s, y, size, { a: p.A, c: '#4B5058' }); l = ''; y += size * 1.6; } l += k + ' '; }); T(x, l, p.s, y, size, { a: p.A, c: '#4B5058' }); return y + size * 1.6; }
  var bytes = function (pages) { return Promise.all(pages.map(function (c) { return blobOf(c, 0.88).then(function (b) { return new Response(b).arrayBuffer(); }).then(function (a) { return { w: c.width, h: c.height, d: new Uint8Array(a) }; }); })); };
  function makePdf() {
    var n = B.floors.length, N = n + 4, pages = [], lang = EN;
    return makeBoard().then(function (b) {
      var c = document.createElement('canvas'); c.width = PW; c.height = PH; c.getContext('2d').imageSmoothingQuality = 'high'; c.getContext('2d').drawImage(b, 0, 0, PW, PH); pages.push(c); if (lang === PAGE_EN) board = b;
      for (var l = 0; l < n; l++) {
        var p = page(l + 2, N, LV(l, n)), px = EN ? M : PW - M - 1080; PD.plan(p.x, B, l, px, 110, 1080, 1060, { en: EN });
        var tx = EN ? PW - M - 500 : M, y = 140, rows = B.floors[l].rooms.filter(function (r) { return r.k !== 'shaft'; }).slice().sort(function (a, b) { return (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0); }), s = EN ? tx : tx + 500, e = EN ? tx + 500 : tx, h = Math.min(44, 460 / (rows.length + 1));
        T(p.x, L('الأوض والمقاسات (متر)', 'Rooms and sizes (metres)'), s, y, 26, { w: 700, a: p.A }); y += 42;
        rows.forEach(function (r) { T(p.x, HP.K[r.k].n[EN ? 1 : 0], s, y, h * 0.5, { a: p.A }); text(p.x, m1(r.x1 - r.x0) + ' × ' + m1(r.y1 - r.y0) + '  =  ' + m1((r.x1 - r.x0) * (r.y1 - r.y0)), e, y, h * 0.5, { a: p.Z, c: '#4B5058' }); p.x.fillStyle = '#E2DED6'; p.x.fillRect(tx, y + h / 2, 500, 1); y += h; });
        p.x.drawImage(PD.render(PD.model(B, l), 540, 520, { a: 0.55, e: 0.92 }, 2), tx - 20, 660); pages.push(p.c);
      }
      return Promise.all([outside(), elev(false), elev(true)]);
    }).then(function (r) {
      var p = page(n + 2, N, L('البيت من بره', 'The house from outside')), k = Math.min((PW - 2 * M) / r[0].width, 1030 / r[0].height); p.x.drawImage(r[0], (PW - r[0].width * k) / 2, 112, r[0].width * k, r[0].height * k); T(p.x, L('الشارع والبيوت اللي حواليه مرسومة للتوضيح، مش صورة لمكان حقيقي.', 'The street and the neighbours are drawn as an illustration, not a picture of a real place.'), p.s, 1165, 21, { a: p.A, c: '#4B5058' }); pages.push(p.c);
      p = page(n + 3, N, L('الواجهات', 'Elevations')); [r[1], r[2]].forEach(function (e, i) { var y = 150 + i * 520; T(p.x, i ? L('الواجهة الجانبية', 'Side elevation') : L('الواجهة الأمامية', 'Front elevation'), p.s, y - 26, 26, { w: 700, a: p.A }); p.x.drawImage(e.c, (PW - 820) / 2, y, 820, 470); T(p.x, L('الارتفاع لحد السور ', 'Height to parapet ') + m1(D.top) + L(' م', ' m'), p.e, y - 26, 21, { a: p.Z, c: '#5B6068' }); }); pages.push(p.c);
      p = page(n + 4, N, L('التكلفة التقديرية', 'Estimated cost')); var x = p.x, c = cost(), y = 120; if (GU) { GK.page(p, c, B.area, n, 140, { W: PW, M: M, text: text, law: LAW(), wrap: function (t, y) { return wrap(p, t, y, 23); } }); pages.push(p.c); return bytes(pages); }
      var rh = Math.min(46, 800 / c.groups.reduce(function (s, g) { return s + g.rows.length + 1.35; }, 1));
      c.groups.forEach(function (g) { x.fillStyle = '#F3F1EC'; x.fillRect(M, y, PW - 2 * M, rh); T(x, g.t, p.s + p.d * 16, y + rh / 2, rh * 0.52, { w: 700, a: p.A }); text(x, fmt(g.sum), p.e - p.d * 16, y + rh / 2, rh * 0.52, { w: 700, a: p.Z }); y += rh; g.rows.forEach(function (r) { T(x, r[0], p.s + p.d * 16, y + rh / 2, rh * 0.46, { a: p.A }); T(x, r[2], PW / 2 + (EN ? -60 : 60), y + rh / 2, rh * 0.42, { a: p.A, c: '#5B6068' }); text(x, fmt(r[1]), p.e - p.d * 16, y + rh / 2, rh * 0.46, { a: p.Z }); y += rh; x.fillStyle = '#E2DED6'; x.fillRect(M, y, PW - 2 * M, 1); }); y += rh * 0.35; });
      x.fillStyle = ACC; x.fillRect(M, y, PW - 2 * M, 60); T(x, L('الإجمالي التقديري', 'Estimated total'), p.s + p.d * 16, y + 31, 27, { w: 700, c: '#fff', a: p.A }); T(x, fmt(c.total) + L(' جنيه', ' EGP'), p.e - p.d * 16, y + 31, 30, { w: 700, c: '#fff', a: p.Z }); y += 90;
      y = wrap(p, L('اتحسبت يوم ', 'Calculated on ') + new Date().toLocaleDateString(EN ? 'en-GB' : 'ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) + '. ' + NOTE(), y, 20); wrap(p, LAW(), y + 2, 20); pages.push(p.c);
      return bytes(pages);
    }).then(G.pdf);
  }
  var blobOf = function (c, q) { return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', q); }); };
  function store(blob, name) { if (window.LAND_SAVE) return window.LAND_SAVE(blob, name); var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
  var busyBtn = $$('[data-pdf],[data-jpg]');
  busyBtn.forEach(function (b) {
    b.addEventListener('click', function () {
      if (making || !B) return; var t = b.textContent, jpg = b.hasAttribute('data-jpg'), en = jpg ? PAGE_EN : b.getAttribute('data-pdf') === 'en'; making = true; root.classList.add('making'); busyBtn.forEach(function (q) { q.disabled = true; }); b.textContent = en ? 'Preparing the file…' : MSA['بنجهّز الملف…'] || 'بنجهّز الملف…'; clearTimeout(timer);
      setTimeout(function () {
        Promise.resolve().then(function () { EN = en; return jpg ? (board ? board : makeBoard()) : makePdf(); }).then(function (r) { EN = PAGE_EN; return jpg ? blobOf(board = r, 0.92).then(function (f) { return store(f, 'bina-index-house-board.jpg'); }) : store(r, 'bina-index-house-plan-' + (en ? 'en' : 'ar') + '.pdf'); })
          .catch(function (e) { EN = PAGE_EN; if (window.console) console.error(e); say(L('حصلت مشكلة في تجهيز الملف. جرّب تاني.', 'The file could not be prepared. Please try again.')); }).then(function () { EN = PAGE_EN; making = false; root.classList.remove('making'); busyBtn.forEach(function (q) { q.disabled = false; }); b.textContent = t; if (view === 'board') draw(); if (seen) paint(); });
      }, 30);
    });
  });

  /* ---------- examples, buttons ---------- */
  function set(o) { for (var k in o) if (form[k]) form[k].value = o[k]; }
  $$('[data-example]').forEach(function (b) {
    var o = JSON.parse(b.getAttribute('data-example')), c = b.closest('.hp-ex').querySelector('canvas'), P = null;
    new IntersectionObserver(function (e, w) { if (!e.some(function (q) { return q.isIntersecting; })) return; w.disconnect(); var q = Object.assign(ask(), { family: 0, office: 0, maid: 0, store: 0, garage: 0, open: true }, o); COUNT.concat(['area', 'floors']).forEach(function (k) { q[k] = Number(q[k]); }); P = HP.generate(q)[0]; if (!P) return; var H = HP.build(P), x = c.getContext('2d'); x.fillStyle = '#F3F1EC'; x.fillRect(0, 0, c.width, c.height); x.drawImage(PD.render(PD.model(H, 0), c.width, c.height, turn, 2), 0, 0); }, { rootMargin: '300px' }).observe(c);
    b.addEventListener('click', function () { set({ family: 0, office: 0, maid: 0, store: 0, garage: 0, sides: '4' }); set(o); level = 0; view = 'plan'; if (make()) $('.hp-gen').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); level = 0; if (make() && innerWidth < 1000) $('.hp-res').scrollIntoView({ block: 'start' }); });
  form.addEventListener('input', function (e) { if (made && e.target !== form && /^(style|mat|tone|lvl|fin)$/.test(e.target.name)) return changed(); $('[data-dirty]').hidden = false; });
  make();
  if (document.fonts) document.fonts.load('700 20px Cairo', 'بيت').then(function () { if (B) { draw(); } });
  $('[data-dirty]').hidden = true;
})();
