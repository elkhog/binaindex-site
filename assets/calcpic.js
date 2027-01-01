/* Pictures above the calculators: ready-made photographs of what is being worked out, one fading into the next.
   They are plain images (rendered with Blender, see tools/calcpic/), so they work in every browser.
   A card is [data-pic="<kind>"]; it follows the calculator's own form and changes nothing in the calculation. */
(() => {
  const GULF = !!document.documentElement.dataset.up && /\/(sa|ae|kw|qa|bh)\//.test(location.pathname);
  const M = (eg, msa, en) => (EN ? en : GULF ? msa : eg);
  const near = (list, v) => list.reduce((a, b) => (Math.abs(Math.log(b / v)) < Math.abs(Math.log(a / v)) ? b : a));
  const VER = '?v=20270101m1', EN = document.documentElement.lang === 'en', L = (ar, en) => (EN ? en : ar);
  const base = document.currentScript.src.replace(/calcpic\.js.*$/, 'calc/');
  const FLOORS = 5; /* the tallest house there are pictures of */
  const num = (v) => parseFloat(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')) || 0;
  const file = (n) => base + n + '.webp' + VER;

  /* Every kind returns what to show for the form as it stands:
     list = [[picture, caption], ...] in order; the last one stays. from = index to start at when only a detail changed. */
  const KINDS = {
    house(form, root) {
      const FA = window.SITE.calc.facade.types, ids = ['paint', 'graffiti', 'hashemi', 'stone', 'marble', 'cladding', 'glass'];
      const types = FA.filter((t) => ids.includes(t.id)), box = root.querySelector('[data-pic-options]'), bare = root.querySelector('[data-pic-bare]');
      let pick = types.find((t) => t.id === 'hashemi') || types[0], raw = false;
      const name = (t) => t[EN ? 'name_en' : 'name'];
      types.forEach((t) => {
        const b = document.createElement('button'), i = document.createElement('img'), s = document.createElement('span');
        b.type = 'button'; b.className = 'f3-mat'; i.alt = ''; i.width = i.height = 44; i.src = file('mat-' + t.id); s.textContent = name(t); b.append(i, s);
        b.addEventListener('click', () => { pick = t; raw = false; root.refresh(); });
        box.append(b);
      });
      bare.addEventListener('click', () => { raw = !raw; root.refresh(); });
      return () => {
        const want = Math.max(1, Math.round(num(form.floors.value))), n = Math.min(FLOORS, want), p = `house-${n}-`;
        [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', !raw && types[i] === pick)); bare.setAttribute('aria-pressed', raw);
        const list = [[p + 'frame', L('الهيكل الخرساني', 'Concrete structure')], [p + 'brick', L('المباني بالطوب الأحمر', 'Red brick walls')]];
        if (form.found.checked) list.unshift([p + 'found', L('الأساسات', 'Foundations')]);
        if (!raw) list.push([p + pick.id, L('بعد التشطيب: ', 'Finished: ') + name(pick)]);
        return { list, story: n + '|' + form.found.checked, note: want > FLOORS ? L(`الصورة لحد ${FLOORS} أدوار، والسعر محسوب على عدد أدوارك. `, `The picture stops at ${FLOORS} floors; the price uses your number. `) : '' };
      };
    },

    facade(form, root) {
      const ids = ['paint', 'graffiti', 'hashemi', 'stone', 'marble', 'cladding', 'glass'], heights = [1, 2, 3, 4, 5, 6, 8, 10]; /* the buildings there are pictures of */
      const all = window.SITE.calc.facade.types, types = all.filter((t) => ids.includes(t.id)); /* the form's own list holds places in 'all' */
      const box = root.querySelector('[data-pic-options]'), bare = root.querySelector('[data-pic-bare]'), name = (t) => t[EN ? 'name_en' : 'name'];
      let raw = false;
      types.forEach((t) => {
        const b = document.createElement('button'), i = document.createElement('img'), s = document.createElement('span');
        b.type = 'button'; b.className = 'f3-mat'; b.dataset.v = t.id; i.alt = ''; i.width = i.height = 44; i.src = file('mat-' + t.id); s.textContent = name(t); b.append(i, s);
        b.addEventListener('click', () => { raw = false; form.type.value = all.indexOf(t); form.type.dispatchEvent(new Event('input', { bubbles: true })); form.type.dispatchEvent(new Event('change', { bubbles: true })); root.refresh(); });
        box.append(b);
      });
      form.type.addEventListener('change', () => { raw = false; });
      bare.addEventListener('click', () => { raw = !raw; root.refresh(); });
      return () => {
        const want = Math.max(1, Math.round(num(form.floors.value) || 1)), n = near(heights, want), p = `facade-${n}-`, pick = types.find((t) => t === all[form.type.value]) || types[0];
        [...box.children].forEach((b) => b.setAttribute('aria-pressed', !raw && b.dataset.v === pick.id)); bare.setAttribute('aria-pressed', raw);
        const list = [[p + 'bare', L('قبل التشطيب: طوب أحمر', 'Before finishing: red brick')]];
        if (!raw && form.plaster.checked) list.push([p + 'plaster', L('بعد المحارة', 'After plastering')]);
        if (!raw) list.push([p + pick.id, L('بعد التشطيب: ', 'Finished: ') + name(pick)]);
        return { list, story: n + '|' + form.plaster.checked, note: n !== want ? L(`أقرب عدد أدوار في الصورة: ${n}، والسعر محسوب على عدد أدوارك. `, `The picture shows ${n} floors, the nearest height; the price uses your own number. `) : '' };
      };
    },

    finish(form, root) {
      const box = root.querySelector('[data-pic-options]'), bare = root.querySelector('[data-pic-bare]');
      let raw = false;
      [...form.lvl.options].forEach((o) => {
        const b = document.createElement('button'), i = document.createElement('img'), s = document.createElement('span');
        b.type = 'button'; b.className = 'f3-mat'; b.dataset.v = o.value; i.alt = ''; i.width = 78; i.height = 44; i.src = file('mat-room-' + o.value); s.textContent = o.textContent; b.append(i, s);
        b.addEventListener('click', () => { raw = false; form.lvl.value = o.value; form.lvl.dispatchEvent(new Event('input', { bubbles: true })); form.lvl.dispatchEvent(new Event('change', { bubbles: true })); root.refresh(); });
        box.append(b);
      });
      form.lvl.addEventListener('change', () => { raw = false; });
      bare.addEventListener('click', () => { raw = !raw; root.refresh(); });
      return () => {
        [...box.children].forEach((b) => b.setAttribute('aria-pressed', !raw && b.dataset.v === form.lvl.value)); bare.setAttribute('aria-pressed', raw);
        const list = [['room-bare', L('قبل التشطيب', 'Before finishing')]];
        if (!raw) list.push(['room-' + form.lvl.value, L('بعد التشطيب: ', 'Finished: ') + form.lvl.selectedOptions[0].textContent]);
        return { list, story: 0 };
      };
    },
    rebar(form) {
      return () => {
        const d = Number(form.d.value), n = Math.max(1, Math.round(num(form.n.value) || 1)), k = near([1, 10, 50, 100], n);
        return {
          list: [[`rebar-${near([8, 10, 12, 16, 20, 25, 32], d)}-${k}`, M(`حديد ${d} مم، عدد الأسياخ: ${n}`, `حديد ${d} مم، عدد الأسياخ: ${n}`, `${d} mm bars, quantity: ${n}`)]], story: 0,
          note: k !== n ? L(`أقرب عدد في الصورة: ${k}. `, `The picture shows ${k}, the nearest quantity. `) : '',
        };
      };
    },
    cement(form) {
      return () => {
        const n = Math.max(1, Math.round(num(form.tons.value) * 20)), k = near([10, 20, 40, 100, 200, 400], n);
        return {
          list: [['cement-' + k, M(`عدد الشكاير: ${n}`, `عدد الأكياس: ${n}`, `Bags: ${n}`)]], story: 0,
          note: k !== n ? M(`أقرب عدد شكاير في الصورة: ${k}. `, `أقرب عدد أكياس في الصورة: ${k}. `, `The picture shows ${k} bags, the nearest quantity. `) : '',
        };
      };
    },
    alu(form) {
      return () => {
        const w = num(form.w.value) || 120, h = num(form.h.value) || 120, n = Math.max(1, Math.round(num(form.n.value) || 1)), r = w / h;
        const shape = h >= 190 ? 'door' : r > 1.3 ? 'wide' : r < 0.8 ? 'tall' : 'square';
        return {
          list: [[`alu-${shape}-${Math.min(4, n)}`, M(`${w} × ${h} سم، عدد الضلف: ${n}`, `${w} × ${h} سم، عدد الدرف: ${n}`, `${w} × ${h} cm, sashes: ${n}`)]], story: 0,
          note: n > 4 ? M('الصورة لحد 4 ضلف. ', 'تعرض الصورة 4 درف كحد أقصى. ', 'The picture stops at 4 sashes. ') : '',
        };
      };
    },
    bricks(form) {
      return () => {
        const k = GULF ? 'block' : 'red';
        return { list: [[`brick-${k}-low`, M('أول المداميك', 'المداميك الأولى', 'The first courses')], [`brick-${k}-half`, M('الحيطة بتعلى', 'الجدار يرتفع', 'The wall goes up')], [`brick-${k}-full`, M('الحيطة خلصت', 'اكتمل الجدار', 'The finished wall')]], story: 0, note: '' };
      };
    },
    concrete(form) {
      return () => {
        const e = form.el.value, t = form.el.selectedOptions[0].textContent;
        return { list: [[`conc-${e}-cage`, t + L('، الحديد قبل الصب', ', steel before the pour')], [`conc-${e}-done`, t + L('، بعد الصب', ', after the pour')]], story: e, note: '' };
      };
    },
    plaster() {
      return () => ({ list: [[GULF ? 'plast-block' : 'plast-red', M('على الطوب', 'على البلوك', GULF ? 'Bare block' : 'Bare brick')], ['plast-splash', L('بعد الطرطشة', 'After the spatter coat')], ['plast-done', M('بعد المحارة', 'بعد اللياسة', 'After plastering')]], story: 0, note: '' });
    },
    tiles(form, root) {
      const box = root.querySelector('[data-pic-options]'), names = { beige: L('بيج', 'Beige'), white: L('أبيض رخامي', 'White marble'), grey: L('رمادي', 'Grey'), wood: L('شكل خشب', 'Wood look') };
      Object.keys(names).forEach((k) => {
        const b = document.createElement('button'), i = document.createElement('img'), s = document.createElement('span');
        b.type = 'button'; b.className = 'f3-mat'; b.dataset.v = k; i.alt = ''; i.width = 78; i.height = 44; i.src = file('mat-tile-' + k); s.textContent = names[k]; b.append(i, s);
        b.addEventListener('click', () => { form.look.value = k; form.look.dispatchEvent(new Event('input', { bubbles: true })); root.refresh(); });
        box.append(b);
      });
      return () => {
        const k = form.look.value, z = form.size.value, s = { '30x30': 30, '30x60': 30, '40x40': 30, '60x60': 60, '60x120': 120 }[z];
        [...box.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === k));
        return { list: [[`tile-${k}-${s}`, names[k] + ' ' + { 30: '30×30', 60: '60×60', 120: k === 'wood' ? '20×120' : '60×120' }[s]]], story: 0, note: (z === '30x60' || z === '40x40') ? L('أقرب مقاس في الصورة: 30×30. ', 'The picture shows 30×30, the nearest size. ') : '' };
      };
    },
    cost() { return () => ({ list: [['cost', L('مواد البناء', 'Building materials')]], story: 0 }); },
  };

  document.querySelectorAll('[data-pic]').forEach((root) => {
    const kind = KINDS[root.dataset.pic], form = document.querySelector(root.dataset.form);
    if (!kind || !form || !window.SITE) return;
    const stage = root.querySelector('[data-pic-stage]'), step = root.querySelector('[data-pic-step]'), note = root.querySelector('[data-pic-note]');
    let top = root.querySelector('[data-pic-first]'), shown = top.getAttribute('src').replace(/^.*calc\/|\.webp.*$/g, ''), turn = 0, timer = 0, story = null, seen = false;
    const pattern = top.cloneNode(); pattern.removeAttribute('data-pic-first');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');

    async function show([name, label], mine) {
      if (name !== shown) {
        const img = pattern.cloneNode(); img.src = file(name); img.alt = label;
        try { await img.decode(); } catch (e) { return mine === turn; } /* not there: the picture before it stays */
        if (mine !== turn) return false;
        img.classList.add('f3-in'); top.after(img);
        const old = top; top = img; shown = name; setTimeout(() => old.remove(), 900);
      }
      step.textContent = label; top.alt = label;
      return true;
    }
    async function play(list) {
      const mine = ++turn; clearTimeout(timer);
      for (let i = 0; i < list.length; i++) {
        if (list[i + 1]) new Image().src = file(list[i + 1][0]);
        if (!(await show(list[i], mine))) return;
        if (list[i + 1]) await new Promise((r) => { timer = setTimeout(r, 1700); });
        if (mine !== turn) return;
      }
    }
    let read = null;
    root.refresh = (whole) => {
      const now = read(), restart = whole === true || (seen && story !== null && story !== now.story && !calm.matches);
      if (note) note.textContent = now.note || '';
      if (seen) { story = now.story; play(restart ? now.list : now.list.slice(-1)); }
    };
    read = kind(form, root); root.refresh();
    let wait = 0;
    const later = () => { clearTimeout(wait); wait = setTimeout(root.refresh, 250); };
    form.addEventListener('input', later); form.addEventListener('change', later);
    root.querySelector('[data-pic-replay]')?.addEventListener('click', () => root.refresh(true));
    new IntersectionObserver((es, ob) => { if (es.some((e) => e.isIntersecting)) { ob.disconnect(); seen = true; story = read().story; root.refresh(!calm.matches); } }, { threshold: 0.3 }).observe(stage);
  });
})();
