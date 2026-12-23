/* Pictures above the calculators: ready-made photographs of what is being worked out, one fading into the next.
   They are plain images (rendered with Blender, see tools/calcpic/), so they work in every browser.
   A card is [data-pic="<kind>"]; it follows the calculator's own form and changes nothing in the calculation. */
(() => {
  const VER = '?v=20261223p1', EN = document.documentElement.lang === 'en', L = (ar, en) => (EN ? en : ar);
  const base = document.currentScript.src.replace(/calcpic\.js.*$/, 'calc/');
  const FLOORS = 3; /* the tallest house there are pictures of */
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
