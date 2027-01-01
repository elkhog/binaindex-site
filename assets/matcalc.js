/* Quantities and cost of bricks/blocks, concrete, plaster and tiles: form[data-mat="bricks|concrete|plaster|tiles"] (data-gulf-cc = Gulf country).
   Prices come from data.js. Where a country has no published price the quantity is shown without a cost; nothing is assumed.
   Rates and where they come from:
   - bricks/m² = 1 / ((length + joint) × (height + joint)), joint 1 cm; mortar = wall volume − bricks volume
   - brick mortar 300 kg cement per m³ of sand, 20% mortar waste, 5% brick waste: Egyptian masonry-works handbook (archive.org, "أعمال المباني")
   - plaster 350 kg cement per m³ of sand: plaster-works handbook, same source as article-cement-vs-gypsum-plaster
   - concrete 350 kg cement + 0.4 m³ sand + 0.8 m³ gravel per m³: article-ready-mix-vs-site-mixed-concrete; steel kg/m³: daftra.com/hub (footing 75, slab 100, beam 125, column 120–190)
   - tile adhesive 3–7 kg/m²: webercol fix (Egypt) data sheet; grout kg/m² = 0.18 × joint mm × thickness mm × (L + W) / (L × W) in cm: weberjoint data sheet */
(() => {
  const form = document.querySelector('form[data-mat]'), S = window.SITE;
  if (!form || !S) return;
  const EN = document.documentElement.lang === 'en', CC = form.dataset.gulfCc || '', KIND = form.dataset.mat, G = CC ? (S.gulf || {})[CC] || {} : null;
  const M = (eg, msa, en) => (EN ? en : CC ? msa : eg), L = (ar, en) => (EN ? en : ar);
  const num = (v) => parseFloat(String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[^\d.]/g, '')) || 0;
  const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d }), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const val = (n) => num(form[n] && form[n].value), sel = (n) => form[n].selectedOptions[0];
  const CUR = ' ' + (CC ? L(G.cur, G.cur_en) : L('جنيه', 'EGP'));
  const M2 = L(' م²', ' m²'), M3 = L(' م³', ' m³'), KG = L(' كجم', ' kg'), BAG = M('شيكارة', 'كيس', 'bags');
  const DOOR = [0.9, 2.1], WIN = [1.2, 1.2];

  /* Egypt: delivered market prices published 11 Dec 2026 (article-sand-gravel-prices-estimate), ready-mix C250 from the Ministry of Housing report for November 2026 */
  const EGP = { sand: 530, fine: 640, gravel: 520, ready: 3549 };
  const WHEN = L('١١ ديسمبر ٢٠٢٦', '11 Dec 2026');
  const rowsOf = (id) => (CC ? ((G.groups || []).find((g) => g.id === id) || { rows: [] }).rows : (S.prices[id] || { rows: [] }).rows);
  const row = (id, re) => { const r = rowsOf(id); return (re ? r.find((x) => re.test(x.name_en || '')) : r[0]) || null; };
  /* {lo, hi, name} per unit, div = how many units the published price covers */
  const priceOf = (r, div = 1) => (r ? { lo: r.price / div, hi: (r.price_max != null ? r.price_max : r.price) / div, name: r[EN ? 'name_en' : 'name'], upd: EN ? (S.UPD_EN || {})[r.upd] || r.upd : r.upd } : null);
  const fixed = (p, name, upd) => ({ lo: p, hi: p, name, upd });
  const own = (n, div = 1) => { const v = val(n); return v ? { lo: v / div, hi: v / div, name: L('السعر اللي كتبته', 'the price you entered').replace('اللي كتبته', CC ? 'الذي أدخلته' : 'اللي كتبته') } : null; };

  const cementBag = () => (CC ? priceOf(row('cement')) : priceOf(row('cement'), 20));
  const steelTon = () => priceOf(CC ? row('steel', /\b12\b|10–40/) || row('steel') : row('steel'));
  const sandM3 = (fine) => (CC ? (CC === 'sa' ? priceOf(row('sand', /white fine/i)) : null) : fine ? fixed(EGP.fine, 'رمل ناعم', WHEN) : fixed(EGP.sand, 'رمل حرش', WHEN));
  /* cement in whole bags, as it is bought */
  const cementRow = (kg) => { const bags = Math.ceil(kg / 50 - 1e-6); return { name: M('أسمنت', 'أسمنت', 'Cement'), q: bags, unit: BAG, hint: fmt(kg) + KG, p: cementBag(), from: 1, per: M('للشيكارة', 'للكيس', 'a bag') }; };
  const sandRow = (v, fine) => ({ name: M(fine ? 'رمل ناعم' : 'رمل', fine ? 'رمل ناعم' : 'رمل', fine ? 'Fine sand' : 'Sand'), q: v, d: 2, unit: M3.trim(), p: sandM3(fine), per: L('للمتر المكعب', 'per m³') });
  const labourRow = (area) => { const p = own('labour'); return p ? [{ name: M('المصنعية', 'أجرة التنفيذ', 'Labour'), q: area, d: 1, unit: M2.trim(), p, per: L('للمتر', 'per m²') }] : []; };

  const openings = () => { const d = Math.round(val('doors')), w = Math.round(val('windows')); return { d, w, area: d * DOOR[0] * DOOR[1] + w * WIN[0] * WIN[1] }; };
  const need = (t) => ({ error: t });

  const CALC = {
    bricks() {
      const l = val('l'), h = val('h'), o = openings(); if (!l || !h) return need(M('اكتب طول الحيطة وارتفاعها.', 'أدخل طول الجدار وارتفاعه.', 'Enter the wall length and height.'));
      const kind = sel('kind'), th = form.thick ? sel('thick') : null, f = kind.dataset.f.split(',').map((v) => v / 100), J = 0.01;
      const wythes = form.wall ? Number(form.wall.value) : 1, T = th ? Number(th.value) / 100 : f[2], deep = wythes === 2 ? 2 * f[2] + J : T, gross = l * h, net = Math.max(0, gross - o.area);
      if (!net) return need(M('مساحة الأبواب والشبابيك أكبر من الحيطة.', 'مساحة الأبواب والنوافذ أكبر من الجدار.', 'The doors and windows are bigger than the wall.'));
      const per = wythes / ((f[0] + J) * (f[1] + J)), clean = net * per, n = Math.ceil(clean * (1 + val('waste') / 100) - 1e-9), vol = net * deep - clean * f[0] * f[1] * T, mortar = vol * 1.2;
      const ref = (th && th.dataset.re) || kind.dataset.re, p = own('price', Number(kind.dataset.div || 1)) || (ref ? priceOf(row(CC ? 'blocks' : 'brick', new RegExp(ref)), Number(kind.dataset.div || 1)) : null);
      const unit = M('طوبة', 'بلوكة', CC ? 'blocks' : 'bricks');
      return {
        big: [[fmt(n), unit], [fmt(net, 1), M('م² حيطة', 'م² جدار', 'm² of wall')], [fmt(per, 1), M('طوبة للمتر', 'بلوكة للمتر', unit + ' per m²')]],
        rows: [{ name: M('الطوب', 'البلوك', CC ? 'Blocks' : 'Bricks'), q: n, unit, hint: M('بالهالك ', 'مع الهدر ', 'with waste ') + val('waste') + '%', p, per: kind.dataset.div === '1000' ? L('للألف', 'per 1,000') : M('للطوبة', 'للبلوكة', 'each'), show: Number(kind.dataset.div || 1) },
          cementRow(mortar * val('mix')), sandRow(mortar), ...labourRow(net)],
        area: net, lead: M(`حيطة ${fmt(l, 2)} × ${fmt(h, 2)} م بسُمك ${fmt(deep * 100)} سم، مطروح منها ${fmt(o.area, 2)} م² فتحات.`, `جدار ${fmt(l, 2)} × ${fmt(h, 2)} م بسماكة ${fmt(deep * 100)} سم، بعد خصم ${fmt(o.area, 2)} م² للفتحات.`, `A ${fmt(l, 2)} × ${fmt(h, 2)} m wall, ${fmt(deep * 100)} cm thick, less ${fmt(o.area, 2)} m² of openings.`),
        yes: [M('الطوب بالهالك، وأسمنت ورمل مونة المباني', 'البلوك مع الهدر، وأسمنت ورمل مونة البناء', (CC ? 'Blocks' : 'Bricks') + ' with waste, and the cement and sand of the mortar')],
        no: [M('المحارة: احسبها من <a href="plaster">حاسبة المحارة</a>', 'اللياسة: احسبها من <a href="plaster">حاسبة اللياسة</a>', 'Plaster: use the <a href="plaster">plaster calculator</a>'), M('الأعتاب والأعمدة والسقالات والنقل', 'الأعتاب والأعمدة والسقالات والنقل', 'Lintels, columns, scaffolding and delivery')],
        model: { l, h, T: deep, unit: f, wythes, doors: o.d, windows: o.w, block: !!CC, tone: kind.value },
      };
    },

    concrete() {
      const el = form.el.value, a = val('a'), b = val('b'), c = val('c'), n = Math.max(1, Math.round(val('n'))); if (!a || !b || !c) return need(M('اكتب المقاسات التلاتة.', 'أدخل المقاسات الثلاثة.', 'Enter all three sizes.'));
      const flat = el === 'slab' || el === 'footing', one = flat ? a * b * c / 100 : a * b * c / 1e4, net = one * n, v = net * (1 + val('waste') / 100), kg = net * val('steel');
      const ready = form.how.value === 'ready', list = CC ? rowsOf('concrete').concat(rowsOf('cement').filter((r) => /concrete/i.test(r.name_en))) : [], pick = form.grade ? list.find((r) => r.name_en === form.grade.value) : null;
      const mix = ready ? [{ name: M('خرسانة جاهزة', 'خرسانة جاهزة', 'Ready-mix concrete'), q: v, d: 2, unit: M3.trim(), hint: M('بالهالك ', 'مع الهدر ', 'with waste ') + val('waste') + '%', p: own('price') || (CC ? priceOf(pick) : fixed(EGP.ready, 'جهد ٢٥٠', L('نوفمبر ٢٠٢٦', 'Nov 2026'))), per: L('للمتر المكعب', 'per m³') }]
        : [cementRow(v * val('cem')), sandRow(v * 0.4), { name: M('زلط', 'ركام (حصى)', 'Gravel'), q: v * 0.8, d: 2, unit: M3.trim(), p: CC ? null : fixed(EGP.gravel, 'زلط', WHEN), per: L('للمتر المكعب', 'per m³') }];
      return {
        big: [[fmt(net, 2), M('م³ خرسانة', 'م³ خرسانة', 'm³ of concrete')], [fmt(kg / 1000, 2), M('طن حديد', 'طن حديد', 't of steel')], ready ? [fmt(v, 1), M('م³ تطلبهم بالهالك', 'م³ مع الهدر', 'm³ to order')] : [fmt(Math.ceil(v * val('cem') / 50 - 1e-6)), M('شيكارة أسمنت', 'كيس أسمنت', 'bags of cement')]],
        rows: [...mix, { name: M('حديد التسليح', 'حديد التسليح', 'Rebar'), q: kg / 1000, d: 3, unit: L('طن', 't'), hint: fmt(val('steel')) + L(' كجم لكل م³', ' kg per m³'), p: steelTon(), from: 1, per: L('للطن', 'per ton') }, ...(own('labour') ? [{ name: M('المصنعية', 'أجرة التنفيذ', 'Labour'), q: net, d: 2, unit: M3.trim(), p: own('labour'), per: L('للمتر المكعب', 'per m³') }] : [])],
        area: 0, lead: n > 1 ? M(`العدد ${n}، والواحدة ${fmt(one, 3)} م³.`, `العدد ${n}، وحجم الواحدة ${fmt(one, 3)} م³.`, `${n} of them, ${fmt(one, 3)} m³ each.`) : '',
        yes: [ready ? M('الخرسانة الجاهزة بالهالك', 'الخرسانة الجاهزة مع الهدر', 'Ready-mix concrete with waste') : M('أسمنت ورمل وزلط الخلطة بالهالك', 'أسمنت الخلطة ورملها وركامها مع الهدر', 'Cement, sand and gravel of the mix, with waste'), M('وزن حديد تقديري: الرقم الحقيقي من لوحات المهندس', 'وزن حديد تقديري: الرقم الفعلي من مخططات المهندس', 'An estimated steel weight: the real one comes from the engineer’s drawings')],
        no: [M('الشدة الخشبية والمضخة وسلك الرباط', 'الشدات والمضخة وسلك الربط', 'Formwork, pump and tie wire'), M('الحفر والخرسانة العادية تحت القواعد', 'الحفر وخرسانة النظافة تحت القواعد', 'Digging and the blinding layer under footings')],
        model: { el, a, b: flat ? b : b / 100, c: c / 100 },
      };
    },

    plaster() {
      const l = val('l'), w = val('w'), h = val('h'), t = val('t'), o = openings(); if (!l || !w || !h || !t) return need(M('اكتب مقاسات الأوضة والسُمك.', 'أدخل مقاسات الغرفة والسماكة.', 'Enter the room sizes and the thickness.'));
      const walls = Math.max(0, 2 * (l + w) * h - o.area), ceil = form.ceil.checked ? l * w : 0, area = walls + ceil, v = area * t / 100 * (1 + val('waste') / 100), all = walls * 153 + ceil * 171;
      return {
        big: [[fmt(area, 1), M('م² محارة', 'م² لياسة', 'm² of plaster')], [fmt(Math.ceil(v * val('mix') / 50 - 1e-6)), M('شيكارة أسمنت', 'كيس أسمنت', 'bags of cement')], [fmt(v, 2), M('م³ رمل ناعم', 'م³ رمل ناعم', 'm³ of fine sand')]],
        rows: [cementRow(v * val('mix')), sandRow(v, true), ...labourRow(area)],
        area, lead: M(`حوائط ${fmt(walls, 1)} م²`, `جدران ${fmt(walls, 1)} م²`, `Walls ${fmt(walls, 1)} m²`) + (ceil ? L(` وسقف ${fmt(ceil, 1)} م²`, ` and ceiling ${fmt(ceil, 1)} m²`) : '') + L('، بعد خصم الفتحات.', ', after the openings.'),
        extra: CC ? '' : '<p class="mat-note">' + L(`للمقارنة: المحارة شاملة الخامات والمصنعية في القاهرة حوالي 153 جنيه لمتر الحوائط و171 للسقف، يعني حوالي <b class="num">${fmt(all)}</b> جنيه للأوضة دي (<a href="https://tashteeby.com/eg/red-brick-apartment-finishing-cost" target="_blank" rel="noopener nofollow">Tashteeby</a>، ٣١ ديسمبر ٢٠٢٦).`, `To compare: plaster with materials and labour in Cairo is about EGP 153 per m² of wall and 171 per m² of ceiling, so about EGP <b class="num">${fmt(all)}</b> for this room (<a href="https://tashteeby.com/eg/red-brick-apartment-finishing-cost" target="_blank" rel="noopener nofollow">Tashteeby</a>, 31 Dec 2026).`) + '</p>',
        yes: [M('أسمنت ورمل طبقة المحارة بالسُمك اللي كتبته، بالهالك', 'أسمنت ورمل طبقة اللياسة بالسماكة التي أدخلتها، مع الهدر', 'Cement and sand of the plaster coat at your thickness, with waste')],
        no: [M('الطرطشة والبؤج والأوتار والزوايا والشبك', 'الطرطشة (الرشة المسمارية) والزوايا والشبك', 'The spatter coat, corner beads and mesh'), M('السقالات والمعجون والدهان', 'السقالات والمعجون والدهان', 'Scaffolding, putty and paint')],
        model: { l, w, h, doors: o.d, windows: o.w, block: !!CC, ceil: !!ceil },
      };
    },

    tiles() {
      const l = val('l'), w = val('w'), wall = form.where.value === 'wall', h = wall ? val('h') : 0, size = form.size.value.split('x').map(Number); if (!l || !w || (wall && !h)) return need(M('اكتب مقاسات المكان.', 'أدخل مقاسات المكان.', 'Enter the room sizes.'));
      const door = wall ? Math.round(val('doors')) * DOOR[0] * Math.min(h, DOOR[1]) : 0, area = Math.max(0, wall ? 2 * (l + w) * h - door : l * w), buy = area * (1 + val('waste') / 100), box = val('box') || 1, boxes = Math.ceil(buy / box - 1e-9), j = val('joint');
      const glue = area * val('glue'), grout = area * 0.18 * j * 9 * (size[0] + size[1]) / (size[0] * size[1]), re = { '30x60': /30×60/, '60x60': /60×60/, '60x120': /60×120/ }[form.size.value], p = own('price') || (!CC && re ? priceOf(row('ceramic', re)) : null);
      return {
        big: [[fmt(boxes * box, 1), M('م² تشتريهم', 'م² للشراء', 'm² to buy')], [fmt(boxes), M('كرتونة', 'كرتون', 'boxes')], [fmt(Math.floor(boxes * box * 1e4 / (size[0] * size[1]) + 1e-6)), M('بلاطة', 'بلاطة', 'tiles')]],
        rows: [{ name: M('البلاط', 'البلاط', 'Tiles'), q: boxes * box, d: 2, unit: M2.trim(), hint: fmt(boxes) + M(' كرتونة، بالهالك ', ' كرتون، مع الهدر ', ' boxes, with waste ') + val('waste') + '%', p, per: L('للمتر', 'per m²') },
          { name: M('لاصق السيراميك', 'لاصق البلاط', 'Tile adhesive'), q: glue, unit: KG.trim(), hint: fmt(Math.ceil(glue / 25 - 1e-6)) + M(' شيكارة ٢٥ كجم', ' كيس ٢٥ كجم', ' bags of 25 kg'), p: null }, { name: M('ترويبة (سقية)', 'ترويبة الفواصل', 'Grout'), q: grout, d: 1, unit: KG.trim(), hint: M('عرموس ', 'فاصل ', 'joint ') + j + L(' مم', ' mm'), p: null }, ...labourRow(area)],
        area, lead: wall ? M(`حوائط محيطها ${fmt(2 * (l + w), 1)} م بارتفاع ${fmt(h, 2)} م.`, `جدران محيطها ${fmt(2 * (l + w), 1)} م بارتفاع ${fmt(h, 2)} م.`, `Walls ${fmt(2 * (l + w), 1)} m around, ${fmt(h, 2)} m high.`) : M(`أرضية ${fmt(area, 2)} م².`, `أرضية ${fmt(area, 2)} م².`, `Floor of ${fmt(area, 2)} m².`),
        yes: [M('البلاط بالكرتونة الكاملة، واللاصق والترويبة بالكيلو', 'البلاط بالكرتون الكامل، واللاصق والترويبة بالكيلو', 'Tiles in full boxes, adhesive and grout by weight')],
        no: [M('الوزر والزوايا وتسوية الأرضية والعزل', 'الوزرات والزوايا وتسوية الأرضية والعزل', 'Skirting, trims, levelling and waterproofing')],
        model: { l, w, h, wall, size: [size[0] / 100, size[1] / 100], joint: j / 1000, diag: form.lay.value === 'diag', look: form.look.value, doors: wall ? Math.round(val('doors')) : 0 },
      };
    },
  };

  const SMALL = CC === 'kw' || CC === 'bh' ? 1 : 0; /* dinars: one decimal */
  const range = (a, b, d = SMALL) => (Math.abs(b - a) < Math.max(0.005, Math.abs(b) * 0.004) || fmt(a, d) === fmt(b, d) ? fmt(a, d) : '<bdi dir="ltr">' + fmt(a, d) + '–' + fmt(b, d) + '</bdi>');
  function draw(r) {
    const out = form.querySelector('[data-out]');
    if (r.error) { out.innerHTML = '<p class="muted" style="margin:0">' + r.error + '</p>'; return; }
    let lo = 0, hi = 0, miss = 0;
    const body = r.rows.map((x) => {
      const q = Number(x.q.toFixed(x.d || 0)), c = x.p ? [x.q * x.p.lo, x.q * x.p.hi] : null, k = x.show || 1;
      if (c) { lo += c[0]; hi += c[1]; } else miss++;
      const hint = [x.hint, x.p ? range(x.p.lo * k, x.p.hi * k, 2) + CUR + ' ' + x.per + (x.p.upd ? ' (' + (x.from ? esc(x.p.name) + L('، ', ', ') : '') + esc(x.p.upd) + ')' : '') : ''].filter(Boolean).join(' · ');
      return '<tr><td>' + x.name + '<br><small class="muted2">' + hint + '</small></td><td class="num"><bdi>' + fmt(q, x.d || 0) + '</bdi> ' + x.unit + '</td><td class="num">' + (c ? range(c[0], c[1]) : '—') + '</td></tr>';
    }).join('');
    const some = miss < r.rows.length;
    out.innerHTML = '<div class="mat-big">' + r.big.map((b) => '<div><b class="num">' + b[0] + '</b><span>' + b[1] + '</span></div>').join('') + '</div>' + (r.lead ? '<p class="muted2" style="margin:10px 0 4px;font-size:14px">' + r.lead + '</p>' : '') +
      '<table class="bd mat-bd"><thead><tr><th>' + M('البند', 'البند', 'Item') + '</th><th class="num">' + L('الكمية', 'Quantity') + '</th><th class="num">' + L('التكلفة', 'Cost') + '</th></tr></thead><tbody>' + body + '</tbody></table>' +
      (some ? '<div class="bd-total"><span>' + (miss ? M('إجمالي البنود اللي ليها سعر', 'إجمالي البنود المسعّرة', 'Total of the priced items') : L('الإجمالي التقريبي', 'Estimated total')) + '</span><b class="num">' + range(lo, hi) + CUR + '</b></div>' + (r.area ? '<p class="bd-range">' + M('المتر حوالي ', 'المتر نحو ', 'About ') + '<b class="num">' + range(lo / r.area, hi / r.area) + '</b>' + CUR + L('', ' per m²') + '</p>' : '') : '') +
      (miss ? '<p class="muted2" style="margin:6px 0 0;font-size:13px">' + M('علامة — يعني مفيش سعر منشور نقدر نعتمد عليه للبند ده، فالكمية بس هي المحسوبة.', 'علامة — تعني أننا لم نجد سعرًا منشورًا موثوقًا لهذا البند، فنعرض الكمية وحدها.', 'A — means we have no reliable published price for that item, so only the quantity is shown.') + '</p>' : '') +
      (r.extra || '') + (window.BINA_SCOPE ? window.BINA_SCOPE({ msa: !!CC, yes: r.yes, no: r.no.concat(own('labour') ? [] : [M('المصنعية: اكتب سعرها فوق عشان تدخل في الإجمالي', 'أجرة التنفيذ: أدخل سعرها أعلاه لتدخل في الإجمالي', 'Labour: enter its price above to add it to the total')]) }) : '');
  }

  /* fields that follow another field */
  function shape(t) {
    if (KIND === 'concrete') {
      const el = sel('el'), d = el.dataset;
      if (!t || t === form.el) { ['a', 'b', 'c'].forEach((k, i) => { form[k].value = d.v.split(',')[i]; form.querySelector('[data-lab="' + k + '"]').textContent = d.l.split('|')[i]; }); form.n.value = d.v.split(',')[3]; form.steel.value = d.steel; }
      form.querySelectorAll('[data-how]').forEach((f) => { f.hidden = f.dataset.how !== form.how.value; });
    }
    if (KIND === 'tiles') {
      const wall = form.where.value === 'wall'; form.querySelectorAll('[data-wall]').forEach((f) => { f.hidden = !wall; });
      if (t === form.lay) form.waste.value = form.lay.value === 'diag' ? 15 : 10;
    }
  }
  function run(e) {
    shape(e && e.type !== 'submit' ? e.target : null);
    const r = CALC[KIND](); draw(r);
    if (!r.error) { form.matModel = r.model; form.dispatchEvent(new CustomEvent('matmodel')); }
  }
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', run); form.addEventListener('change', run); run();
  window.BINA_MATCALC = { run: () => CALC[KIND]() };
})();
