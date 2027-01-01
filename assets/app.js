/* dark theme: every visitor starts in light mode (the device setting is ignored); dark only after they pick it with the header or footer button; the choice is kept in localStorage (bina_theme) */
(function () {
  var KEY = 'bina_theme', root = document.documentElement, saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  var isDark = function () { return root.getAttribute('data-theme') === 'dark'; };
  var en = (root.lang || '').indexOf('en') === 0;
  var hdr = document.querySelector('.site-header .wrap');
  if (!hdr) return;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'theme-btn';
  b.innerHTML = '<svg class="ic-moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>' +
    '<svg class="ic-sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  /* the same switch also sits in the footer (theme-foot), with a text label */
  var fb = document.createElement('button');
  fb.type = 'button'; fb.className = 'theme-foot';
  var label = function () {
    var t = isDark() ? (en ? 'Light mode' : 'الوضع الفاتح') : (en ? 'Dark mode' : 'الوضع الليلي');
    b.setAttribute('aria-label', t); b.title = t; b.setAttribute('aria-pressed', isDark() ? 'true' : 'false');
    fb.innerHTML = b.innerHTML + '<span>' + t + '</span>'; fb.setAttribute('aria-pressed', isDark() ? 'true' : 'false');
  };
  label();
  var flip = function () { var next = isDark() ? 'light' : 'dark'; root.setAttribute('data-theme', next); try { localStorage.setItem(KEY, next); } catch (e) {} label(); };
  b.addEventListener('click', flip); fb.addEventListener('click', flip);
  /* right next to the WhatsApp button when there is one, else before the language switch */
  var wa = hdr.querySelector('.wa-cta'), ls = hdr.querySelector('.lang-switch');
  if (wa) { b.className += ' theme-wa'; hdr.insertBefore(b, wa.nextSibling); } else hdr.insertBefore(b, ls || null);
  var copy = document.querySelector('.site-footer .copy');
  if (copy) copy.parentNode.insertBefore(fb, copy);
})();

/* "what this number covers": the same box under the result of every calculator that prices a house or its materials (also used by landhouse*.js and houseplan.js).
   Rows are HTML; ask = things the published source does not settle. */
window.BINA_SCOPE = function (o) {
  var EN = document.documentElement.lang === 'en', MSA = document.documentElement.getAttribute('data-up') === '../' || !!o.msa;
  var part = function (cls, mark, t, rows) {
    return rows && rows.length ? '<div class="scope-' + cls + '"><b>' + t + '</b><ul>' + rows.map(function (r) { return '<li><span aria-hidden="true">' + mark + '</span><div>' + r + '</div></li>'; }).join('') + '</ul></div>' : '';
  };
  return '<section class="scope"><h4>' + (EN ? 'What does this number cover?' : MSA ? 'ماذا يشمل هذا الرقم؟' : 'الرقم ده بيحسب إيه؟') + '</h4>' + (o.lead ? '<p>' + o.lead + '</p>' : '') +
    part('in', '✓', EN ? 'Included' : 'محسوب', o.yes) + part('out', '✕', EN ? 'Not included' : MSA ? 'غير محسوب' : 'مش محسوب', o.no) +
    part('ask', EN ? '?' : '؟', EN ? 'Check with the contractor' : 'تأكد منه مع المقاول', o.ask) +
    (o.slab ? '<div class="scope-slab"><b>' + (EN ? 'Flat slab or slab with beams?' : MSA ? 'سقف فلات أم بكمرات؟' : 'سقف فلات ولا بكمرات؟') + '</b><p>' + o.slab + '</p></div>' : '') + '</section>';
};
/* Egypt: one average rate for every slab type (data.js calc.build); no sourced rate per type yet, so the box says so */
window.BINA_SLAB_EG = function (en) {
  return en ? 'The calculator uses one average rate for steel and concrete and <b>does not tell the two apart</b>. A flat slab (no beams) usually needs more steel and concrete, so it may cost more than this number. Your structural engineer decides the type.'
    : 'الحاسبة بتستخدم متوسط واحد للحديد والخرسانة، و<b>مش بتفرّق بين النوعين</b>. السقف الفلات (من غير كمرات) في العادة بيحتاج حديد وخرسانة أكتر، فممكن يتكلف أكتر من الرقم ده. والنوع بيحدده المهندس الإنشائي.';
};
/* Arabic count of floors: دور واحد، دورين (MSA: دوران)، 3 أدوار، 11 دور */
window.BINA_FLOORS = function (n, en, msa) { return en ? n + (n === 1 ? ' floor' : ' floors') : n === 1 ? 'دور واحد' : n === 2 ? (msa ? 'دوران' : 'دورين') : n + (n <= 10 ? ' أدوار' : msa ? ' دورًا' : ' دور'); };

(function () {
  var S = window.SITE;
  var EN = document.documentElement.lang === 'en';
  var L = function (ar, en) { return EN ? en : ar; };
  var T = function (o, k) { return EN && o[k + '_en'] != null ? o[k + '_en'] : o[k]; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return n == null || isNaN(n) ? '—' : Math.round(n).toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var num = function (v) { return parseFloat(String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d.]/g, '')) || 0; };
  var upd = function (r) { return EN ? (S.UPD_EN[r.upd] || r.upd) : r.upd; };
  var src = function (r) { return EN ? (S.SRC_EN[r.src] || r.src) : r.src; };
  var own = function (o, k) { return !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); };
  var safe = function (s) { return String(s == null ? '' : s).replace(/[^a-z0-9._-]/gi, ''); }; /* file names / slugs used inside URLs */
  var params = new URLSearchParams(location.search);
  var KEYS = Object.keys(S.prices);
  var UP = ((document.documentElement.getAttribute('data-up') === '../') ? '../' : '') + (document.documentElement.getAttribute('data-sub') || ''); /* data-sub: pages in a section folder (building-companies/finishing/) */
  var FLAGS = (function () { var sc = document.querySelector('script[src*="app.js"]'); return sc ? sc.src.replace(/app\.js(\?.*)?$/, 'flags/') : 'assets/flags/'; })(); /* pages in a country folder (sa/, en/sa/) link up one level */
  var flag = function (k) { return '<img src="' + FLAGS + safe(k) + '-round-s.jpg" alt="" width="28" height="28" decoding="async" style="width:28px;height:28px;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.12);flex:none;display:block">'; };
  var PRE = (EN ? '../' : '') + UP;
  var MSA = document.documentElement.getAttribute('data-up') === '../' || /\/gulf(\.html)?$/.test(location.pathname); /* Gulf pages are in Modern Standard Arabic */
  var LA = function (eg, msa, en) { return EN ? en : (MSA ? msa : eg); };
  var LOGO = {}; (S.companies || []).forEach(function (c) { if (c.logo) LOGO[c.id] = c.logo; }); Object.keys(S.logos || {}).forEach(function (k) { LOGO[k] = S.logos[k]; });
  var logo = function (id, sz) { return id && own(LOGO, id) ? '<img class="co-logo" src="' + PRE + 'assets/logos/' + safe(LOGO[id]) + '" alt="" width="' + sz + '" height="' + sz + '" loading="lazy" style="width:' + sz + 'px;height:' + sz + 'px">' : ''; };

  /* home = country picker (html[data-home]); country page = material picker (html[data-hub="eg|sa|..."]) */
  var HOME = document.documentElement.hasAttribute('data-home'), HUB = document.documentElement.getAttribute('data-hub');
  (function () {
    var KEY = 'bina_country', last = null;
    if (HUB) { try { localStorage.setItem(KEY, HUB); } catch (e) {} }
    if (HOME) {
      try { last = localStorage.getItem(KEY); } catch (e) {}
      var el = /^[a-z]{2}$/.test(last || '') && $('.pick[data-cc="' + last + '"]');
      if (el) { el.classList.add('pick-last'); $('small', el).textContent = L('آخر اختيار لك', 'Your last choice'); }
    }
    /* price range under each material: lowest and highest published price of the group */
    $$('[data-range]').forEach(function (el) {
      var p = el.getAttribute('data-range').split(':'), g = null;
      if (p[0] === 'eg') g = own(S.prices, p[1]) ? S.prices[p[1]] : null;
      else if (own(S.gulf || {}, p[0])) { var gs = (S.gulf[p[0]].groups || []).filter(function (x) { return x.id === p[1]; }); if (gs.length) g = { unit: gs[0].unit, unit_en: gs[0].unit_en, rows: [].concat.apply([], gs.map(function (x) { return x.rows || []; })) }; }
      if (!g || !g.rows || !g.rows.length || String(g.unit).indexOf('/') < 0) return;
      var v = []; g.rows.forEach(function (r) { [r.price, r.price_max].forEach(function (n) { if (typeof n === 'number') v.push(n); }); });
      if (!v.length) return;
      var f = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: n < 1000 ? 2 : 0 }); }, lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
      el.innerHTML = '<bdi dir="ltr">' + f(lo) + (hi > lo ? ' – ' + f(hi) : '') + '</bdi> ' + esc(T(g, 'unit'));
    });
  })();

  function chg(r) {
    if (r.dir === 'f' || !r.chg) return '<span class="flat">' + L('ثابت', 'Unchanged') + '</span>';
    var v = '<bdi dir="ltr">' + Math.abs(r.chg).toFixed(2) + '%</bdi>';
    return r.dir === 'u' ? '<span class="up">▲ ' + v + '</span>' : '<span class="down">▼ ' + v + '</span>';
  }

  /* header */
  var mb = $('.menu-btn');
  if (mb) mb.addEventListener('click', function () { var n = $('.main-nav'); n.classList.toggle('open'); mb.setAttribute('aria-expanded', n.classList.contains('open')); });
  $$('[data-updated]').forEach(function (el) { el.textContent = T(S, 'updated'); });
  $$('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); var m = $('.form-msg', f); if (m) { m.textContent = f.getAttribute('data-demo'); m.hidden = false; } });
  });

  /* Gulf country pages: the same scrolling ticker on top, filled with that country's own published rows (S.gulf[cc]) */
  (function () {
    var m = location.pathname.match(/\/(sa|ae|kw|qa|bh)(\/|$)/), G = S.gulf || {};
    if (!m || !own(G, m[1]) || !G[m[1]].groups || $('[data-ticker]')) return;
    var hd = $('.site-header'); if (!hd) return;
    var bar = document.createElement('div'); bar.className = 'topbar';
    bar.innerHTML = '<div class="wrap ticker" data-ticker="' + m[1] + '"></div>';
    hd.parentNode.insertBefore(bar, hd);
  })();
  var gnum = function (n) { return n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: n < 100 ? 2 : 0 }); };
  /* ticker: stock-exchange style, scrolling (green = up, red = down) */
  $$('[data-ticker]').forEach(function (el) {
    var items = [], cc = el.getAttribute('data-ticker');
    if (cc && own(S.gulf || {}, cc)) {
      var GP = { sa: 'aluminium steel cement concrete cables blocks tiles sand', ae: 'steel cement blocks', kw: 'steel', qa: 'steel aggregates', bh: 'steel' }[cc] || '';
      (S.gulf[cc].groups || []).forEach(function (g) { if (g.retail) return; (g.rows || []).forEach(function (r) {
        var cls = r.dir === 'u' && r.chg ? 'tk-up' : r.dir === 'd' && r.chg ? 'tk-down' : 'tk-flat';
        var v = r.chg ? '<bdi dir="ltr">' + (r.dir === 'u' ? '▲ +' : '▼ −') + Math.abs(r.chg).toFixed(2) + '%</bdi>' : '';
        var pr = r.price_max != null ? '<bdi dir="ltr">' + gnum(r.price) + '–' + gnum(r.price_max) + '</bdi>' : gnum(r.price);
        var href = (' ' + GP + ' ').indexOf(' ' + g.id + ' ') >= 0 ? 'prices-' + safe(g.id) : 'prices';
        items.push('<a class="tk-item ' + cls + '" href="' + href + '"><span class="tk-name">' + esc(T(r, 'name')) + '</span> <b class="tk-price">' + pr + '</b> <span class="tk-cur" style="font-size:12px;opacity:.75">' + esc(T(g, 'unit') || (EN ? S.gulf[cc].cur_en : S.gulf[cc].cur) || '') + '</span>' + (v ? ' <span class="tk-chg">' + v + '</span>' : '') + '</a>');
      }); });
      var base = items.slice(); while (base.length && items.length < 8) items = items.concat(base); /* short lists repeat so the strip stays full */
      var h = items.join('');
      el.innerHTML = '<div class="tk-track">' + h + h + '</div>';
      el.classList.add('tk-live');
      el.firstChild.style.animationDuration = Math.max(40, items.length * 4) + 's';
      return;
    }
    KEYS.forEach(function (k) { S.prices[k].rows.forEach(function (r) {
      var cls = r.dir === 'u' && r.chg ? 'tk-up' : r.dir === 'd' && r.chg ? 'tk-down' : 'tk-flat';
      var v = r.chg ? '<bdi dir="ltr">' + (r.dir === 'u' ? '▲ +' : '▼ −') + Math.abs(r.chg).toFixed(2) + '%</bdi>' : '<bdi dir="ltr">● 0.00%</bdi>';
      items.push('<a class="tk-item ' + cls + '" href="' + UP + 'prices-' + safe(k) + '">' + logo(r.co || r.lg, 18) + '<span class="tk-name">' + esc(T(r, 'name')) + '</span> <b class="tk-price">' + fmt(r.price) + '</b> <span class="tk-chg">' + v + '</span></a>');
    }); });
    var half = items.join('');
    el.innerHTML = '<div class="tk-track">' + half + half + '</div>';
    el.classList.add('tk-live');
    var tr = el.firstChild; tr.style.animationDuration = Math.max(40, items.length * 4) + 's';
  });

  /* countries list in the header menu (a dropdown) and as a footer column: flag + name, linking to each country's hub */
  (function () {
    var G = S.gulf || {};
    if (!Object.keys(G).length) return;
    var m = location.pathname.match(/\/(sa|ae|kw|qa|bh)(\/|$)/), here = m ? m[1] : (HOME || /\/gulf(\.html)?$/.test(location.pathname) ? '' : 'eg');
    var list = [{ k: 'eg', name: 'مصر', name_en: 'Egypt' }].concat(['sa', 'ae', 'kw', 'qa', 'bh', 'om'].filter(function (k) { return own(G, k); }).map(function (k) { return { k: k, name: G[k].name, name_en: G[k].name_en, soon: G[k].soon }; }));
    var links = function (cls) {
      return list.map(function (c) {
        var label = flag(c.k) + '<span>' + esc(L(c.name, c.name_en)) + '</span>';
        if (c.soon) return '<span class="' + cls + ' cty-soon">' + label + ' <small>' + L('قريبًا', 'soon') + '</small></span>';
        var href = c.k === 'eg' ? UP + 'egypt' : UP + safe(c.k) + '/';
        return '<a class="' + cls + '" href="' + href + '"' + (c.k === here ? ' aria-current="page"' : '') + '>' + label + '</a>';
      }).join('') + '<a class="' + cls + ' cty-all" href="' + UP + 'gulf">' + L('كل الدول', 'All countries') + '</a>';
    };
    var nav = $('.site-header .main-nav');
    if (nav) {
      var w = document.createElement('div'); w.className = 'nav-cty';
      w.innerHTML = '<button type="button" class="nav-cty-btn" aria-expanded="false" aria-haspopup="true">' + L('الدول', 'Countries') + ' <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="cty-menu" hidden>' + links('cty-link') + '</div>';
      nav.appendChild(w);
      var bt = w.firstChild, mn = w.lastChild;
      var set = function (o) { bt.setAttribute('aria-expanded', o ? 'true' : 'false'); mn.hidden = !o; };
      bt.addEventListener('click', function (e) { e.stopPropagation(); set(mn.hidden); });
      document.addEventListener('click', function (e) { if (!w.contains(e.target)) set(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    }
    var cols = $('.site-footer .cols');
    if (cols) {
      var d = document.createElement('div'); d.className = 'foot-cty';
      d.innerHTML = '<b>' + L('الدول', 'Countries') + '</b>' + links('cty-foot');
      var last = cols.lastElementChild;
      cols.insertBefore(d, last && cols.children.length > 2 ? last : null);
    }
    /* footer: the site description sits under the logo and slogan; About/Methodology/Privacy/Terms/Contact, the contact email
       and Cookie settings get their own column (foot-links), one per line */
    if (cols) {
      var ds = cols.querySelectorAll(':scope>div'), first = ds[0], ab = ds[ds.length - 1];
      var sp = ab && ab !== first && !ab.className ? ab.querySelectorAll(':scope>span') : [];
      if (sp.length >= 2) {
        sp[0].className = 'foot-about'; first.appendChild(sp[0]);
        ab.className = 'foot-links';
        var hd = ab.querySelector(':scope>b'); if (hd) ab.removeChild(hd);
        [].slice.call(sp[1].querySelectorAll('a')).forEach(function (a) { ab.insertBefore(a, sp[1]); });
        ab.removeChild(sp[1]);
        /* the contact email goes under the description, in the first column */
        var em = ab.querySelector(':scope>span'); if (em) { em.className = 'foot-mail'; first.appendChild(em); }
      }
      /* after the cookie-settings link is added: in each column, items from shortest text to longest (headings stay on top,
         "All countries" stays last); columns after the logo column from the most items to the fewest */
      setTimeout(function () {
        var items = function (c) { return [].slice.call(c.children).filter(function (e) { return e.tagName !== 'B'; }); };
        var len = function (e) { return (e.textContent || '').replace(/\s+/g, ' ').trim().length; };
        var cs = [].slice.call(cols.children).filter(function (e) { return e.tagName === 'DIV'; });
        cs.slice(1).forEach(function (c) {
          var it = items(c), keep = it.filter(function (e) { return /cty-all/.test(e.className); });
          it.filter(function (e) { return keep.indexOf(e) < 0; })
            .map(function (e, i) { return { e: e, i: i }; })
            .sort(function (a, b) { return len(a.e) - len(b.e) || a.i - b.i; })
            .concat(keep.map(function (e) { return { e: e }; }))
            .forEach(function (o) { c.appendChild(o.e); });
        });
        cs.slice(1).map(function (c, i) { return { c: c, n: items(c).length, i: i }; })
          .sort(function (a, b) { return b.n - a.n || a.i - b.i; })
          .forEach(function (o) { cols.appendChild(o.c); });
      }, 0);
    }
  })();

  /* country switcher: a strip of flags under the header on every page, so a visitor looking for another country's prices finds its section */
  (function () {
    var mainEl = $('main#main'), G = S.gulf || {};
    if (!mainEl || !Object.keys(G).length || HOME || HUB) return; /* home and country pages are pickers themselves */
    var m = location.pathname.match(/\/(sa|ae|kw|qa|bh)(\/|$)/), here = m ? m[1] : (HOME || /\/gulf(\.html)?$/.test(location.pathname) ? '' : 'eg');
    var list = [{ k: 'eg', name: 'مصر', name_en: 'Egypt' }].concat(['sa', 'ae', 'kw', 'qa', 'bh', 'om'].filter(function (k) { return own(G, k); }).map(function (k) { return { k: k, name: G[k].name, name_en: G[k].name_en, soon: G[k].soon }; }));
    var chip = 'display:inline-flex;align-items:center;gap:6px;text-decoration:none;min-height:38px;padding:0 12px;font-size:14px;flex:none;white-space:nowrap';
    var nav = document.createElement('nav');
    nav.className = 'wrap chips';
    nav.setAttribute('data-country-bar', '');
    nav.setAttribute('aria-label', L('أسعار الدول', 'Prices by country'));
    nav.style.cssText = 'padding-top:14px;padding-bottom:4px;align-items:center;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none';
    nav.innerHTML = '<span class="muted2" style="font-size:14px;margin-inline-end:4px;flex:none;white-space:nowrap">' + LA('بتدوّر على أسعار بلدك؟', 'تبحث عن أسعار بلدك؟', 'Looking for your country?') + '</span>' +
      list.map(function (c) {
        var label = flag(c.k) + esc(L('أسعار ' + c.name, c.name_en + ' prices'));
        if (c.soon) return '<span class="chip" style="' + chip + ';opacity:.6;cursor:default">' + label + ' <small>' + L('قريبًا', 'soon') + '</small></span>';
        var href = c.k === 'eg' ? UP + 'egypt' : UP + safe(c.k) + '/';
        var on = c.k === here;
        return '<a class="chip' + (on ? ' active' : '') + '" href="' + href + '"' + (on ? ' aria-current="page"' : '') + ' style="' + chip + '">' + label + '</a>';
      }).join('') +
      '<a href="' + UP + 'gulf" class="muted2" style="font-size:14px;margin-inline-start:4px;flex:none;white-space:nowrap">' + L('كل الدول ←', 'All countries →') + '</a>';
    mainEl.parentNode.insertBefore(nav, mainEl);
  })();

  /* a picture beside every material: assets/mats/<key>.webp (3D pictures made by tools/mats/mats.py). The key comes from the English name;
     g = group id (steel, cement, ac…). A new kind of item: add its picture and one line here. No match: the group's general picture (MATG), or none. */
  var MATS = [
    [/upvc.*hinged/, 'upvc_hinge'], [/upvc/, 'upvc_slide'],
    [/gypsum board.*fire|fire.*gypsum board/, 'gyp_fire'], [/moisture.*gypsum board/, 'gyp_moist'], [/gypsum board/, 'gyp_std'],
    [/polystyrene/, 'foam'], [/bitumen|membrane/, 'membrane'], [/insulating paint/, 'paint_thermal'], [/rubber paint/, 'paint_rubber'],
    [/toughened|tempered/, 'glass_tough'], [/glass \d/, 'glass_clear'],
    [/push plate.*chrome/, 'plate_chrome'], [/^(?!.*cistern).*push plate/, 'plate_white'], [/concealed/, 'cistern'], [/mixer/, 'mixer'],
    [/(toilet|wc).*basin/, 'bath_set'], [/basin/, 'basin_ped'], [/wall-hung/, 'toilet_wall'], [/toilet|\bwc\b|p-trap bowl/, 'toilet'],
    [/flexible.*wire/, 'wire_flex'], [/aluminium wire/, 'alu_wire'], [/\bwire/, 'wire_stranded'], [/cable/, 'cable'], [/socket/, 'socket'], [/switch/, 'switch'], [/curve|breaker/, 'breaker'],
    [/billet/, 'billets'], [/aluminium strips/, 'alu_strip'], [/aluminium coils \d/, 'alu_coil6'], [/aluminium coils/, 'alu_coil'], [/section.*coloured/, 'alu_section_color'], [/aluminium.*section/, 'alu_section'],
    [/white cement/, 'cement_white'], [/gypsum/, 'gypsum'], [/reinforced concrete/, 'conc_rc'], [/concrete grade/, 'truck'], [/plain concrete/, 'conc_cube'], [/cement/, 'cement'],
    [/thermal.*block/, 'block_thermal'], [/solid block/, 'block_solid'], [/black block/, 'block_black'], [/block/, 'block_hollow'],
    [/brick.*×6$/, 'brick6'], [/brick 25/, 'brick25'], [/brick/, 'brick12'],
    [/marble tile/, 'tile_marble'], [/porcelain/, 'porcelain'], [/floor tile/, 'tile_floor'], [/tile/, 'tile_wall'],
    [/gabbro 0/, 'gabbro_fine'], [/gabbro.*coarse/, 'gabbro_coarse'], [/gabbro/, 'gabbro_mix'], [/sand and gravel/, 'sand_gravel'], [/red sand/, 'sand_red'], [/white.*sand/, 'sand_white'], [/sand/, 'sand_conc'],
    [/texture/, 'paint_tex'], [/jotashield|exterior|protective/, 'paint_ext']
  ];
  var MATG = { steel: 'rebar', cement: 'cement', brick: 'brick12', ceramic: 'tile_wall', aluminium: 'alu_section', concrete: 'truck', cables: 'cable', blocks: 'block_hollow', tiles: 'tile_floor', sand: 'sand_conc', aggregates: 'gabbro_mix', ac: 'ac_white', paints: 'paint_int' };
  function matKey(r, g) {
    var n = String(r.name_en || '').toLowerCase();
    if (g === 'steel') return /\bcoils?\b/.test(n) ? 'coils' : 'rebar'; /* brand names only, so the words below don't apply */
    if (g === 'ac') return /\bblack\b/.test(n) ? 'ac_black' : 'ac_white';
    for (var i = 0; i < MATS.length; i++) if (MATS[i][0].test(n)) return MATS[i][1];
    return own(MATG, g) ? MATG[g] : '';
  }
  function matPic(r, g) { var k = matKey(r, g); return k ? '<img class="mat-pic" src="' + PRE + 'assets/mats/' + k + '.webp" alt="" width="56" height="56" loading="lazy" decoding="async">' : ''; }

  /* Gulf country prices: [data-gulf="sa"] renders every group of S.gulf.sa; [data-gulf-list] lists the countries */
  var fmt2 = function (n) { return n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  var pv = function (r) { return r.price_max != null ? '<bdi dir="ltr">' + fmt2(r.price) + '–' + fmt2(r.price_max) + '</bdi>' : fmt2(r.price); };
  /* rows with srcs: list each seller's price under the item name (the price cell shows the lowest–highest range) */
  function srcList(r) {
    if (!r.srcs || !r.srcs.length) return '';
    return '<ol class="srcs muted2" style="margin:6px 0 0;padding-inline-start:18px;font-size:13px;line-height:1.6">' + r.srcs.map(function (x) {
      var nm = EN ? (x.n_en || x.n) : x.n;
      return '<li>' + (x.u ? '<a href="' + esc(x.u) + '" target="_blank" rel="noopener nofollow">' + esc(nm) + '</a>' : esc(nm)) + ': <bdi dir="ltr">' + fmt2(x.p) + '</bdi></li>';
    }).join('') + '</ol>';
  }
  function groupsHtml(c, kind) {
    return (c.groups || []).map(function (g) {
      return '<div class="card tbl-box" style="margin-bottom:20px"><h2 style="margin:0;padding:16px 18px 6px;font-size:21px">' + esc(T(g, 'label')) + ' <small class="muted2" style="font-size:14px">(' + esc(T(g, 'unit')) + ')</small></h2>' +
        '<table class="prices" style="min-width:560px"><thead><tr><th>' + L('الصنف', 'Item') + '</th><th>' + L('السعر', 'Price') + '</th><th>' + L('التغير الشهري', 'Monthly change') + '</th><th>' + L('الفترة', 'Period') + '</th><th>' + L('المصدر', 'Source') + '</th></tr></thead><tbody>' +
        g.rows.map(function (r) { return '<tr><td><div class="mat">' + matPic(r, g.id || kind) + '<div>' + esc(T(r, 'name')) + srcList(r) + '</div></div></td><td class="num">' + pv(r) + '</td><td>' + (r.chg == null ? '—' : chg(r)) + '</td><td class="muted">' + esc(upd(r)) + '</td><td class="muted2">' + esc(src(r)) + '</td></tr>'; }).join('') +
        '</tbody></table></div>';
    }).join('');
  }
  $$('[data-gulf]').forEach(function (box) {
    var id = box.getAttribute('data-gulf'), G = S.gulf || {};
    if (!own(G, id) || G[id].soon) { box.innerHTML = '<div class="card pad"><p class="muted" style="margin:0">' + LA('الأسعار قريبًا: بنجمعها من مصادر رسمية وقوائم الموزعين.', 'الأسعار قريبًا: نجمعها حاليًا من مصادر رسمية وقوائم الموزعين.', 'Prices coming soon: we are collecting them from official sources and distributor lists.') + '</p></div>'; return; }
    var only = box.getAttribute('data-g'), c = G[id];
    box.innerHTML = groupsHtml(only ? { groups: (c.groups || []).filter(function (g) { return g.id === only; }) } : c);
  });
  $$('[data-groups]').forEach(function (box) { var k = box.getAttribute('data-groups'); if ((k === 'modern' || k === 'ac' || k === 'sanitary' || k === 'electrical') && S[k]) box.innerHTML = groupsHtml(S[k], k); });
  $$('[data-gulf-list]').forEach(function (el) {
    var G = S.gulf || {};
    el.innerHTML = Object.keys(G).map(function (k) {
      var c = G[k];
      return c.soon
        ? '<div class="card pad" style="display:flex;flex-direction:column;gap:6px;opacity:.75"><b style="font-size:19px;display:flex;align-items:center;gap:8px">' + flag(k) + esc(T(c, 'name')) + '</b><span class="muted2">' + L('قريبًا', 'Coming soon') + ' · ' + esc(T(c, 'cur')) + '</span></div>'
        : '<a class="card pad tool-link" href="' + UP + safe(k) + '/" style="display:flex;flex-direction:column;gap:6px"><b style="font-size:19px;display:flex;align-items:center;gap:8px">' + flag(k) + esc(T(c, 'name')) + '</b><span class="muted2">' + L('أسعار ', 'Prices for ') + esc(T(c, 'period')) + ' · ' + esc(T(c, 'cur')) + ' ←</span></a>';
    }).join('');
  });

  /* Gulf materials cost calculator: form[data-gulf-cost="sa"] lists every published row with a quantity box and sums quantity × price */
  var gc = $('form[data-gulf-cost]');
  if (gc) {
    var GCc = (S.gulf || {})[gc.getAttribute('data-gulf-cost')] || {}, gcur = ' ' + L(GCc.cur, GCc.cur_en), rowsBox = $('[data-cost-rows]', gc), items = [];
    (GCc.groups || []).forEach(function (g) {
      if (g.retail) return;
      g.rows.forEach(function (r) { items.push({ r: r, g: g.id, unit: T(g, 'unit') }); });
    });
    rowsBox.innerHTML = items.map(function (it, i) {
      return '<label class="field"><span class="mat">' + matPic(it.r, it.g) + '<span>' + esc(T(it.r, 'name')) + ' <small class="muted2">(' + pv(it.r) + ' ' + esc(it.unit) + ')</small></span></span><input name="q' + i + '" inputmode="decimal" placeholder="0"></label>';
    }).join('');
    var runGc = function () {
      var lo = 0, hi = 0, lines = [];
      items.forEach(function (it, i) {
        var q = num(gc['q' + i].value);
        if (!q) return;
        var a1 = q * it.r.price, a2 = q * (it.r.price_max != null ? it.r.price_max : it.r.price);
        lo += a1; hi += a2;
        lines.push('<tr><td>' + esc(T(it.r, 'name')) + ' × ' + fmt2(q) + '</td><td class="num">' + (a1 === a2 ? fmt(a1) : '<bdi dir="ltr">' + fmt(a1) + '–' + fmt(a2) + '</bdi>') + gcur + '</td></tr>');
      });
      var scope = window.BINA_SCOPE({
        msa: 1, yes: [L('ثمن المواد التي أدخلت كمياتها فقط، بالسعر المنشور لكل مادة', 'Only the materials you entered a quantity for, at the published price of each')],
        no: [L('<b>الأساسات والأعمدة والأسقف لا تُضاف تلقائيًا</b>: أدخل حديدها وخرسانتها ضمن الكميات، وهي تختلف بين السقف الفلات والسقف بكمرات والهوردي', '<b>Foundations, columns and slabs are not added for you</b>: put their steel and concrete in the quantities. They differ between flat, beamed and hollow-block (hordi) slabs'), L('المصنعية، والنقل، والتشطيب، والتراخيص', 'Labour, transport, finishing and permits')]
      }) + '<p class="muted2" style="margin:10px 0 0;font-size:14px">' + L('تريد تكلفة بيت كامل بالمساحة وعدد الأدوار؟ جرّب <a href="calculator-plan">مخطط البيت</a>.', 'Want the cost of a whole house from its area and floors? Try the <a href="calculator-plan">house plan tool</a>.') + '</p>';
      $('[data-cost-out]', gc).innerHTML = (lines.length ? '<table class="bd">' + lines.join('') + '<tr><th>' + L('الإجمالي', 'Total') + '</th><th class="num">' + (lo === hi ? fmt(lo) : '<bdi dir="ltr">' + fmt(lo) + '–' + fmt(hi) + '</bdi>') + gcur + '</th></tr></table>' : '<p class="muted2" style="margin:0">' + L('أدخل كمية مادة واحدة على الأقل.', 'Enter a quantity for at least one material.') + '</p>') + scope;
    };
    gc.addEventListener('input', runGc); gc.addEventListener('submit', function (e) { e.preventDefault(); runGc(); }); runGc();
  }

  /* aluminium window/door calculator: the visitor enters the section weight and the kg price they were quoted; nothing is assumed */
  var af = $('form[data-alu]');
  if (af) {
    var runAlu = function () {
      var w = num(af.w.value) / 100, h = num(af.h.value) / 100, n = Math.max(1, Math.round(num(af.n.value) || 1)), q = Math.max(1, Math.round(num(af.q.value) || 1));
      var fk = num(af.fk.value), sk = num(af.sk.value), kg = num(af.kg.value), gl = num(af.gl.value), acc = num(af.acc.value);
      var frameM = 2 * (w + h), sashM = n * 2 * (w / n + h), area = w * h;
      var kgs = (frameM * fk + sashM * sk) * q, secCost = kgs * kg, glCost = area * q * gl, accCost = acc * q, total = secCost + glCost + accCost;
      var cu = (af.getAttribute('data-cur') || 'ج|EGP').split('|'), unit = ' ' + L(cu[0], cu[1]);
      var rows = [[L('القطاعات', 'Sections') + ' (' + fmt2(Math.round(kgs * 10) / 10) + L(' كجم)', ' kg)'), secCost], [L('الزجاج', 'Glass') + ' (' + fmt2(Math.round(area * q * 100) / 100) + ' m²)', glCost], [L('الإكسسوارات', 'Accessories'), accCost]];
      $('[data-alu-out]').innerHTML = '<table class="bd">' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="num">' + fmt(r[1]) + unit + '</td></tr>'; }).join('') + '<tr><th>' + LA('الإجمالي التقريبي (من غير تركيب)', 'الإجمالي التقريبي (دون التركيب)', 'Approximate total (excluding installation)') + '</th><th class="num">' + fmt(total) + unit + '</th></tr></table>' +
        '<p class="muted2" style="margin:10px 0 0">' + LA('طول القطاعات: الحلق ', 'طول القطاعات: الإطار ', 'Section length: frame ') + fmt2(Math.round(frameM * q * 100) / 100) + L(' م، الضلف ', ' m, sashes ') + fmt2(Math.round(sashM * q * 100) / 100) + L(' م.', ' m.') + '</p>';
    };
    af.addEventListener('input', runAlu); af.addEventListener('change', runAlu); af.addEventListener('submit', function (e) { e.preventDefault(); runAlu(); }); runAlu();
  }

  /* price history chart (S.hist): real dated readings only, drawn as a step line (a list price holds until the next reading).
     Time runs left→right in both languages. Shown under the stats on Egypt price pages, under each Gulf material page,
     and in the home card [data-history]. With fewer than two readings it says so in words instead of drawing a line. */
  var HIST = S.hist || {}, DAY = 864e5;
  var MON = EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var adig = function (n) { return EN ? String(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); };
  var dlab = function (t) { var d = new Date(t); return adig(d.getUTCDate()) + ' ' + MON[d.getUTCMonth()] + ' ' + adig(d.getUTCFullYear()); };
  var fmtv = function (n) { return n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  var host = function (u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  var nice = function (x) { var p = Math.pow(10, Math.floor(Math.log10(x))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
  function histSeries(key, rows) {
    var h = own(HIST, key) ? HIST[key] : null, ref = rows && rows[0];
    if (h && h.ref && rows) { var got = false; rows.forEach(function (r, i) { if (!got && ((h.ref.co && r.co === h.ref.co) || h.ref.i === i)) { ref = r; got = true; } }); }
    var pts = h ? h.pts.map(function (p) { return { t: Date.parse(p[0] + 'T00:00:00Z'), v: p[1], u: p[2] }; }) : [];
    /* the table moved but the log was not updated yet: end the line on the table's price, labelled with the table's update date */
    if (pts.length && ref && typeof ref.price === 'number' && pts[pts.length - 1].v !== ref.price) {
      var now = new Date();
      pts.push({ t: Math.max(pts[pts.length - 1].t + DAY, Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())), v: ref.price, u: null, live: true });
    }
    return { h: h, ref: ref, pts: pts };
  }
  function histCard(box, key, rows, unit, opt) {
    opt = opt || {};
    var s = histSeries(key, rows), pts = s.pts, h = s.h || {}, months = 6;
    var name = s.h ? T(h, 'name') : (s.ref ? T(s.ref, 'name') : '');
    var head = '<h2 style="margin:0 0 4px;font-size:' + (opt.compact ? 18 : 20) + 'px">' + L('تاريخ السعر', 'Price history') + ': ' + esc(name) + '</h2>' +
      '<p class="muted2" style="margin:0 0 10px;font-size:13px">' + esc(unit) + (s.h && h.note ? ' · ' + esc(T(h, 'note')) : '') + '</p>';
    if (pts.length < 2) {
      var since = pts.length ? dlab(pts[0].t) : (opt.period || T(S, 'updated'));
      box.innerHTML = head + '<p class="num" style="margin:0;font-size:28px;font-weight:700">' + (s.ref ? fmtv(s.ref.price) : '—') + '</p>' +
        '<p class="muted" style="margin:6px 0 0;font-size:14px">' + LA('بدأنا نسجل السعر ده من ' + since + '. الرسم هيظهر أول ما يبقى عندنا قراءة تانية منشورة، ومش بنحط أرقام قديمة من غير مصدر.',
          'بدأنا تسجيل هذا السعر من ' + since + '. يظهر الرسم عند نشر القراءة التالية، ولا نضيف أرقامًا قديمة بلا مصدر.',
          'We started recording this price on ' + since + '. The chart appears with the next published reading; we never add old figures without a source.') + '</p>';
      return;
    }
    var srcCell = function (p) { return p.u ? '<a href="' + esc(p.u) + '" target="_blank" rel="noopener nofollow">' + esc(host(p.u)) + '</a>' : L('جدول مؤشر البناء', 'Bina Index table'); };
    var dateOf = function (p) { return p.live ? T(S, 'updated') : dlab(p.t); };
    box.innerHTML = head +
      (opt.compact ? '' : '<div class="chips" role="group" aria-label="' + L('المدة', 'Period') + '" data-hr style="margin:0 0 10px">' + [3, 6].map(function (m) { return '<button type="button" class="chip" data-m="' + m + '" style="min-height:36px">' + LA('آخر ' + adig(m) + ' شهور', 'آخر ' + adig(m) + ' أشهر', 'Last ' + m + ' months') + '</button>'; }).join('') + '</div>') +
      '<p data-hs style="margin:0 0 6px;font-size:14px"></p>' +
      '<div style="position:relative" dir="ltr"><svg tabindex="0" style="width:100%;height:' + (opt.compact ? 170 : 220) + 'px;display:block;outline-offset:4px" role="img" aria-label="' + esc(L('منحنى تاريخ سعر ', 'Price history chart: ') + name) + '"></svg>' +
      '<div data-tip hidden style="position:absolute;top:0;pointer-events:none;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:13px;line-height:1.5;box-shadow:0 6px 18px rgba(0,0,0,.12);white-space:nowrap" dir="' + (EN ? 'ltr' : 'rtl') + '"></div></div>' +
      '<p class="muted2" style="margin:8px 0 0;font-size:12px">' + LA('كل نقطة = سعر اتنشر فعلًا في تاريخه، والخط بيفضل ثابت لحد القراءة اللي بعدها.', 'كل نقطة سعر نُشر فعلًا في تاريخه، ويبقى الخط ثابتًا حتى القراءة التالية.', 'Each dot is a price actually published on that date; the line holds until the next reading.') + '</p>' +
      (opt.compact ? '<p style="margin:8px 0 0;font-size:13px"><a href="' + esc(opt.more) + '" style="font-weight:600">' + L('التفاصيل والمصادر ←', 'Details and sources →') + '</a></p>'
        : '<details style="padding:10px 0 0;margin-top:10px"><summary>' + L('جدول القراءات والمصادر', 'Readings and sources') + '</summary><div class="tbl-box"><table class="prices" style="margin-top:8px"><thead><tr><th>' + L('التاريخ', 'Date') + '</th><th>' + L('السعر', 'Price') + '</th><th>' + L('المصدر', 'Source') + '</th></tr></thead><tbody>' +
          pts.slice().reverse().map(function (p) { return '<tr><td>' + esc(dateOf(p)) + '</td><td class="num">' + fmtv(p.v) + '</td><td class="muted2">' + srcCell(p) + '</td></tr>'; }).join('') + '</tbody></table></div></details>');
    var svg = $('svg', box), tip = $('[data-tip]', box), sum = $('[data-hs]', box), sel = -1, geo = null;
    function draw() {
      var W = svg.clientWidth || 600, H = svg.clientHeight || 220, pT = 12, pB = 26, pL = 64, pR = 14;
      var td = new Date(), end = Math.max(pts[pts.length - 1].t, Date.UTC(td.getFullYear(), td.getMonth(), td.getDate())), start = end - months * 30.44 * DAY, prev = null; /* the last price holds until today */
      pts.forEach(function (p) { if (p.t < start) prev = p; });
      var vis = pts.filter(function (p) { return p.t >= start; });
      var line = (prev ? [{ t: start, v: prev.v, carry: true }] : []).concat(vis);
      var t0 = line[0].t, t1 = Math.max(end, t0 + 7 * DAY);
      var vs = line.map(function (p) { return p.v; }), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs);
      var span = (mx - mn) || mx * 0.04, step = nice(span / 3), lo = Math.floor((mn - span * 0.15) / step) * step, hi = Math.ceil((mx + span * 0.15) / step) * step;
      var x = function (t) { return pL + (t - t0) / (t1 - t0) * (W - pL - pR); };
      var y = function (v) { return pT + (hi - v) / (hi - lo) * (H - pT - pB); };
      var g = '';
      for (var v = lo; v <= hi + step / 2; v += step) g += '<line x1="' + pL + '" x2="' + (W - pR) + '" y1="' + y(v) + '" y2="' + y(v) + '" style="stroke:var(--line2)"/><text x="' + (pL - 8) + '" y="' + (y(v) + 4) + '" font-size="12" text-anchor="end" style="fill:var(--muted2)">' + fmtv(v) + '</text>';
      var d0 = new Date(t0), mt = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + (d0.getUTCDate() === 1 ? 0 : 1), 1), every = W < 480 && months > 3 ? 2 : 1, k = 0;
      for (; mt <= t1; mt = Date.UTC(new Date(mt).getUTCFullYear(), new Date(mt).getUTCMonth() + 1, 1), k++) {
        if (k % every) continue;
        g += '<line x1="' + x(mt) + '" x2="' + x(mt) + '" y1="' + (H - pB) + '" y2="' + (H - pB + 4) + '" style="stroke:var(--field)"/><text x="' + x(mt) + '" y="' + (H - 6) + '" font-size="12" text-anchor="middle" style="fill:var(--muted2)">' + MON[new Date(mt).getUTCMonth()] + '</text>';
      }
      g += '<line x1="' + pL + '" x2="' + (W - pR) + '" y1="' + (H - pB) + '" y2="' + (H - pB) + '" style="stroke:var(--field)"/>';
      var path = 'M' + x(line[0].t) + ',' + y(line[0].v);
      line.forEach(function (p, i) { if (i) path += 'H' + x(p.t) + 'V' + y(p.v); });
      path += 'H' + x(t1);
      g += '<path d="' + path + '" fill="none" style="stroke:var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
      g += '<line data-cx y1="' + pT + '" y2="' + (H - pB) + '" style="stroke:var(--muted2);visibility:hidden" stroke-dasharray="3 3"/>';
      vis.forEach(function (p, i) { g += '<circle data-i="' + i + '" cx="' + x(p.t) + '" cy="' + y(p.v) + '" r="' + (p.live ? 5 : 4.5) + '" style="fill:' + (p.live ? 'var(--surface)' : 'var(--accent)') + ';stroke:' + (p.live ? 'var(--accent)' : 'var(--surface)') + '" stroke-width="2"/>'; });
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.innerHTML = g;
      geo = { vis: vis, x: x, y: y, W: W };
      var a = line[0].v, b = line[line.length - 1].v, dv = b - a, from = line[0].carry ? dlab(line[0].t) : dateOf(line[0]);
      sum.innerHTML = dv === 0 ? '<span class="flat">' + L('ثابت', 'Unchanged') + '</span> <span class="muted">' + L('من ' + from, 'since ' + from) + ' · ' + fmtv(b) + '</span>'
        : '<span class="' + (dv > 0 ? 'up' : 'down') + '">' + (dv > 0 ? '▲ ' : '▼ ') + '<bdi dir="ltr">' + (dv > 0 ? '+' : '−') + fmtv(Math.abs(dv)) + ' (' + (dv > 0 ? '+' : '−') + Math.abs(dv / a * 100).toFixed(1) + '%)</bdi></span> <span class="muted">' + L('من ' + from + ' لحد ' + dateOf(line[line.length - 1]), 'from ' + from + ' to ' + dateOf(line[line.length - 1])) + '</span>';
      $$('[data-hr] button', box).forEach(function (bt) { var on = +bt.getAttribute('data-m') === months; bt.classList.toggle('active', on); bt.setAttribute('aria-pressed', on); });
      show(sel >= 0 && sel < vis.length ? sel : -1);
    }
    function show(i) {
      sel = i; var cx = $('[data-cx]', svg);
      $$('circle', svg).forEach(function (c) { c.setAttribute('r', +c.getAttribute('data-i') === i ? 7 : (geo.vis[+c.getAttribute('data-i')].live ? 5 : 4.5)); });
      if (i < 0 || !geo) { tip.hidden = true; if (cx) cx.style.visibility = 'hidden'; return; }
      var p = geo.vis[i], px = geo.x(p.t);
      cx.setAttribute('x1', px); cx.setAttribute('x2', px); cx.style.visibility = 'visible';
      tip.innerHTML = '<b>' + esc(dateOf(p)) + '</b><br><span class="num" style="font-weight:700">' + fmtv(p.v) + '</span> <span class="muted2">' + esc(unit) + '</span><br><span class="muted2">' + L('المصدر: ', 'Source: ') + (p.u ? esc(host(p.u)) : L('جدول مؤشر البناء', 'Bina Index table')) + '</span>';
      tip.hidden = false;
      var tw = tip.offsetWidth, left = px + 12 + tw > geo.W ? px - 12 - tw : px + 12;
      tip.style.left = Math.max(0, left) + 'px'; tip.style.top = Math.max(0, geo.y(p.v) - tip.offsetHeight - 8) + 'px';
      svg.setAttribute('aria-label', L('منحنى تاريخ سعر ', 'Price history chart: ') + name + ' | ' + dateOf(p) + ': ' + fmtv(p.v));
    }
    var near = function (cx) { var best = -1, bd = 1e9; geo.vis.forEach(function (p, i) { var dd = Math.abs(geo.x(p.t) - cx); if (dd < bd) { bd = dd; best = i; } }); return best; };
    svg.addEventListener('pointermove', function (e) { var r = svg.getBoundingClientRect(); show(near((e.clientX - r.left) * geo.W / r.width)); });
    svg.addEventListener('pointerleave', function () { show(-1); });
    svg.addEventListener('blur', function () { show(-1); });
    svg.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); var n = geo.vis.length;
      show(sel < 0 ? n - 1 : Math.min(n - 1, Math.max(0, sel + (e.key === 'ArrowRight' ? 1 : -1))));
    });
    box.addEventListener('click', function (e) { var bt = e.target.closest('[data-hr] button'); if (bt) { months = +bt.getAttribute('data-m'); sel = -1; draw(); } });
    if (window.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(svg);
    draw();
  }
  /* home: Ezz card */
  $$('[data-history]').forEach(function (card) { if (S.prices.steel) histCard(card, 'steel', S.prices.steel.rows, T(S.prices.steel, 'unit'), { compact: true, more: 'prices-steel' }); });
  /* Gulf material pages: one card under the group, from S.hist['sa.steel'] etc. */
  $$('[data-gulf][data-g]').forEach(function (gb) {
    var cc = gb.getAttribute('data-gulf'), gid = gb.getAttribute('data-g'), C = (S.gulf || {})[cc];
    if (!C || !C.groups) return;
    var grp = C.groups.filter(function (x) { return x.id === gid; })[0];
    if (!grp || grp.retail || !grp.rows || !grp.rows.length) return;
    var card = document.createElement('div'); card.className = 'card pad'; card.setAttribute('data-hist', ''); card.style.margin = '0 0 20px';
    var after = gb.nextElementSibling && gb.nextElementSibling.tagName === 'P' ? gb.nextElementSibling : gb;
    after.parentNode.insertBefore(card, after.nextSibling);
    histCard(card, cc + '.' + gid, grp.rows, T(grp, 'unit'), { period: T(C, 'period') });
  });
  /* Egypt price pages: under the stats; follows the material tab on prices.html */
  var histMount = function (box, k) {
    var st = $('.grid.stats', box); if (!st) return;
    var old = $('[data-hist]', box), card = document.createElement('div'); /* a fresh card per tab, so listeners never pile up */
    card.className = 'card pad'; card.setAttribute('data-hist', '');
    if (old) old.parentNode.replaceChild(card, old); else st.parentNode.insertBefore(card, st.nextSibling);
    var c = S.prices[k]; histCard(card, k, c.rows, T(c, 'unit'));
  };

  /* price tables */
  $$('[data-prices]').forEach(function (box) {
    var full = box.getAttribute('data-prices') === 'full';
    var tabs = $('[data-price-tabs]', box), body = $('tbody', box);
    var fixed = box.getAttribute('data-m'); /* one page per material: prices-<k>.html */
    var cur = own(S.prices, fixed) ? fixed : own(S.prices, params.get('m')) ? params.get('m') : 'steel';
    function render() {
      var c = S.prices[cur];
      if (fixed) tabs.innerHTML = KEYS.map(function (k) { return '<a class="chip' + (k === cur ? ' active' : '') + '" href="prices-' + safe(k) + '"' + (k === cur ? ' aria-current="page"' : '') + ' style="display:inline-flex;align-items:center;text-decoration:none">' + esc(T(S.prices[k], 'label')) + '</a>'; }).join('');
      else tabs.innerHTML = KEYS.map(function (k) { return '<button type="button" class="chip' + (k === cur ? ' active' : '') + '" data-k="' + safe(k) + '" aria-pressed="' + (k === cur) + '">' + esc(full ? T(S.prices[k], 'label') : T(S.prices[k], 'short')) + '</button>'; }).join('');
      body.innerHTML = c.rows.map(function (r) {
        var name = '<span class="co-name">' + matPic(r, cur) + (r.lg === 'brick' || r.lg === 'grey' ? '' : logo(r.co || r.lg, 30)) + (r.co ? '<a href="companies#' + safe(r.co) + '" style="color:inherit">' + esc(T(r, 'name')) + '</a>' : esc(T(r, 'name'))) + '</span>';
        return full
          ? '<tr><td>' + name + '</td><td class="num">' + fmt(r.price) + '</td><td>' + chg(r) + '</td><td class="muted">' + esc(upd(r)) + '</td><td class="muted2">' + esc(src(r)) + '</td></tr>'
          : '<tr><td>' + name + '</td><td class="num">' + fmt(r.price) + '</td><td>' + chg(r) + '</td></tr>';
      }).join('');
      var ps = c.rows.map(function (r) { return r.price; });
      var avg = ps.reduce(function (a, b) { return a + b; }, 0) / ps.length;
      $$('[data-price-unit]').forEach(function (el) { el.textContent = T(c, 'unit'); });
      $$('[data-price-label]').forEach(function (el) { el.textContent = T(c, 'label'); });
      $$('[data-stat="hi"]').forEach(function (el) { el.textContent = fmt(Math.max.apply(null, ps)); });
      $$('[data-stat="lo"]').forEach(function (el) { el.textContent = fmt(Math.min.apply(null, ps)); });
      $$('[data-stat="avg"]').forEach(function (el) { el.textContent = fmt(avg); });
      $$('[data-stat="gap"]').forEach(function (el) { el.textContent = fmt(Math.max.apply(null, ps) - Math.min.apply(null, ps)); });
      if (full) histMount(box, cur);
    }
    tabs.addEventListener('click', function (e) { if (fixed) return; var b = e.target.closest('[data-k]'); if (b) { cur = b.getAttribute('data-k'); render(); } });
    render();
  });

  /* app page: phone mock-up and sample WhatsApp post use today's real prices */
  var appRows = [S.prices.steel.rows[0], S.prices.steel.rows[1], S.prices.cement.rows[0], S.prices.brick.rows[0]];
  $$('[data-app-mini]').forEach(function (el) {
    el.innerHTML = appRows.map(function (r) { return '<div class="mini"><span class="co-name">' + logo(r.co || r.lg, 20) + esc(T(r, 'name')) + '</span><b class="num">' + fmt(r.price) + '</b></div>'; }).join('');
  });
  var arrow = function (r) { return r.dir === 'u' ? ' ▲' : r.dir === 'd' ? ' ▼' : ''; };
  $$('[data-app-post]').forEach(function (el) {
    var line = function (r) { return '• ' + esc(T(r, 'name')) + ': ' + fmt(r.price) + arrow(r); };
    var head = function (c) { return esc(T(c, 'label')) + ' (' + esc(T(c, 'unit')) + ')'; };
    el.innerHTML = [head(S.prices.steel), line(appRows[0]), line(appRows[1]), head(S.prices.cement), line(appRows[2])].join('<br>');
  });

  /* companies */
  var co = $('[data-companies]');
  if (co) {
    var cf = 'all', clabels = { all: L('الكل', 'All'), steel: L('حديد', 'Steel'), cement: L('أسمنت', 'Cement') };
    var priceOf = function (id) { var hit = null; KEYS.forEach(function (k) { S.prices[k].rows.forEach(function (r) { if (!hit && r.co === id) hit = r; }); }); return hit; };
    function renderCo() {
      $('[data-co-chips]').innerHTML = Object.keys(clabels).map(function (k) { return '<button type="button" class="chip' + (k === cf ? ' active' : '') + '" data-k="' + safe(k) + '">' + clabels[k] + '</button>'; }).join('');
      co.innerHTML = S.companies.filter(function (c) { return cf === 'all' || c.k === cf; }).map(function (c) {
        var r = priceOf(c.id), nm = T(c, 'name'), ini = EN ? nm.replace(/^(El|Al)\s+/i, '')[0] : (c.name.split(' ')[1] || c.name).replace(/^ال/, '')[0];
        return '<article class="card pad" id="' + safe(c.id) + '" style="display:flex;flex-direction:column;gap:10px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">' + (own(LOGO, c.id) ? logo(c.id, 64) : '<div class="cat-ico k-' + safe(c.k) + '" style="width:52px;height:52px;font-size:22px">' + esc(ini) + '</div>') + '<span class="badge">' + esc(T(c, 'kind')) + '</span></div>' +
          '<h3 style="margin:0;font-size:19px">' + esc(nm) + '</h3><p style="margin:0;font-size:14px" class="muted">' + esc(T(c, 'about')) + '</p>' +
          (r ? '<div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line2);padding-top:10px"><span class="muted2" style="font-size:13px">' + L('سعر المصنع النهارده', "Today's factory price") + '</span><span><b class="num" style="font-size:19px">' + fmt(r.price) + '</b> ' + chg(r) + '</span></div>' : '') +
          '<a class="btn btn-line" style="min-height:44px;font-size:14px" href="prices-' + safe(c.k) + '">' + L('قارن بباقي الماركات', 'Compare with other brands') + '</a></article>';
      }).join('');
    }
    $('[data-co-chips]').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) { cf = b.getAttribute('data-k'); renderCo(); } });
    renderCo();
  }

  /* compare two brands */
  var cmp = $('form[data-compare]');
  if (cmp) {
    var steel = S.prices.steel.rows;
    var opts = steel.map(function (r, i) { return '<option value="' + i + '">' + esc(T(r, 'name')) + '</option>'; }).join('');
    cmp.a.innerHTML = opts; cmp.b.innerHTML = opts; cmp.b.value = '3';
    function runCmp() {
      var A = steel[cmp.a.value], B = steel[cmp.b.value], t = num(cmp.t.value);
      var diff = Math.abs(A.price - B.price), cheap = A.price <= B.price ? A : B;
      $('[data-cmp-out]').innerHTML = A === B ? L('اختار ماركتين مختلفين.', 'Pick two different brands.') :
        L('الفرق في الطن: ', 'Difference per ton: ') + '<b class="num">' + fmt(diff) + L(' جنيه', ' EGP') + '</b> · ' + L('الأرخص: ', 'Cheaper: ') + '<b class="co-name">' + logo(cheap.co || cheap.lg, 24) + esc(T(cheap, 'name')) + '</b><br>' +
        L('على ' + t + ' طن هتوفر حوالي ', 'On ' + t + ' tons you save about ') + '<b class="num">' + fmt(diff * t) + L(' جنيه', ' EGP') + '</b>' + L(' بسعر المصنع.', ' at factory prices.');
    }
    cmp.addEventListener('input', runCmp); cmp.addEventListener('submit', function (e) { e.preventDefault(); runCmp(); });
    runCmp();
  }

  /* breakdown renderer */
  function breakdown(rows, total, area, note) {
    return '<table class="bd">' + rows.map(function (r) {
      return '<tr><td>' + r[0] + (r[2] ? '<br><small class="muted2">' + r[2] + '</small>' : '') + '</td><td class="num">' + fmt(r[1]) + '</td></tr>';
    }).join('') + '</table>' +
      '<div class="bd-total"><span>' + L('الإجمالي التقريبي', 'Estimated total') + '</span><b class="num">' + fmt(total) + L(' جنيه', ' EGP') + '</b></div>' +
      '<p class="bd-range">' + L('المدى المتوقع: ', 'Likely range: ') + '<b class="num">' + fmt(total * 0.9) + ' – ' + fmt(total * 1.15) + '</b>' + L(' جنيه · المتر حوالي ', ' EGP · about ') + '<b class="num">' + fmt(total / (area || 1)) + '</b>' + L(' جنيه', ' EGP per m²') + '</p>' +
      '<p class="muted2" style="margin:0;font-size:13px">' + note + '</p>';
  }
  var M2 = L(' م²', ' m²'), TON = L(' طن', ' t');

  /* house build */
  var hf = $('form[data-calc="house"]');
  if (hf) {
    var B = S.calc.build, st = S.prices.steel.rows;
    hf.steel.innerHTML = st.map(function (r, i) { return '<option value="' + i + '">' + esc(T(r, 'name')) + ' (' + fmt(r.price) + ')</option>'; }).join('');
    $('[data-found-pct]').textContent = B.foundationPct;
    var runHouse = function () {
      var a = num(hf.area.value), f = Math.max(1, Math.round(num(hf.floors.value))), out = $('[data-house-out]');
      if (!a) { out.innerHTML = '<p class="muted">' + L('اكتب مساحة الدور.', 'Enter the floor area.') + '</p>'; return; }
      var m2 = a * f + (hf.found.checked ? a * B.foundationPct / 100 : 0);
      var sp = st[hf.steel.value].price, cp = S.prices.cement.rows[0].price, bp = S.prices.brick.rows[0].price;
      var sT = m2 * B.steelKg / 1000, cT = m2 * B.cementKg / 1000, br = m2 * B.bricks, sa = m2 * B.sandM3, gr = m2 * B.gravelM3;
      var rows = [
        [L('حديد التسليح', 'Rebar steel'), sT * sp, sT.toFixed(1) + TON + ' × ' + fmt(sp)],
        [L('أسمنت', 'Cement'), cT * cp, cT.toFixed(1) + TON + ' (' + Math.round(cT * 20) + L(' شيكارة', ' bags') + ')'],
        [L('طوب أحمر', 'Red bricks'), br / 1000 * bp, fmt(br) + L(' طوبة', ' bricks')],
        [L('رمل', 'Sand'), sa * B.sandPrice, sa.toFixed(0) + L(' م³', ' m³')],
        [L('زلط', 'Gravel'), gr * B.gravelPrice, gr.toFixed(0) + L(' م³', ' m³')],
        [L('مصنعية الهيكل والمباني', 'Structure & masonry labour'), m2 * B.labour[hf.lvl.value], fmt(m2) + M2 + ' × ' + fmt(B.labour[hf.lvl.value])]
      ];
      var total = rows.reduce(function (s, r) { return s + r[1]; }, 0);
      var on = hf.found.checked, base = a * B.foundationPct / 100, fnd = total * base / m2, fl = window.BINA_FLOORS(f, EN);
      var scope = window.BINA_SCOPE({
        lead: f === 1 ? L('دور واحد بس، مساحته ' + fmt(a) + ' م².', 'One floor only, ' + fmt(a) + ' m².') : L(fl + '، كل دور ' + fmt(a) + ' م²، يعني ' + fmt(a * f) + ' م² مباني. الأرضي محسوب منهم.', fl + ' of ' + fmt(a) + ' m² each, so ' + fmt(a * f) + ' m² in total. The ground floor is one of them.'),
        yes: [
          f === 1 ? L('الأعمدة وسقف خرسانة واحد', 'Columns and one concrete roof slab') : L('الأعمدة وسقف خرسانة لكل دور (' + (f === 2 ? 'سقفين' : f + (f <= 10 ? ' أسقف' : ' سقف')) + ')', 'Columns and a concrete slab over each floor (' + f + ' slabs)'),
          L('حيطان الطوب الأحمر', 'Red-brick walls'), L('الخامات والمصنعية للبنود دي', 'Materials and labour for these items')
        ].concat(on ? [L('الأساسات (القواعد والسملات): حوالي <b class="num">' + fmt(fnd) + '</b> جنيه من الإجمالي، لتربة عادية', 'Foundations (footings and tie beams): about EGP <b class="num">' + fmt(fnd) + '</b> of the total, for ordinary soil')] : []),
        no: (on ? [] : [L('<b>الأساسات (القواعد والسملات)</b>: هتزوّد حوالي <b class="num">' + fmt(fnd) + '</b> جنيه في التربة العادية. علّم على «ضيف الأساسات» عشان تدخل في الرقم.', '<b>Foundations (footings and tie beams)</b>: they add about EGP <b class="num">' + fmt(fnd) + '</b> on ordinary soil. Tick “Add the foundations” to count them.')]).concat([
          L('الحفر والردم والعزل', 'Excavation, backfill and waterproofing'), L('التشطيب: محارة وكهربا وسباكة وأرضيات ودهان وواجهات', 'Finishing: plaster, electrical, plumbing, floors, paint and facades'), L('الأرض والترخيص وأتعاب المهندس', 'Land, permits and engineer’s fees')]),
        slab: window.BINA_SLAB_EG(EN)
      });
      out.innerHTML = '<h3 style="margin:0 0 4px;font-size:18px">' + L('تكلفة بيت ' + fl + ' × ' + fmt(a) + ' م²', 'A ' + f + '-floor house × ' + fmt(a) + ' m²') + '</h3>' +
        '<p class="scope-line">' + L('على الطوب الأحمر، ', 'Bare brick, ') + (on ? L('<b>بالأساسات</b>', '<b>with foundations</b>') : L('<b>من غير الأساسات</b>', '<b>without foundations</b>')) + '</p>' +
        breakdown(rows, total, a * f, L('الحديد والأسمنت والطوب بأسعار المصانع النهارده، والرمل والزلط والمصنعية تقديرية. المهندس الإنشائي هو المرجع للكميات.', "Steel, cement and bricks use today's factory prices; sand, gravel and labour are estimates. Your structural engineer has the final say on quantities.")) + scope;
    };
    hf.addEventListener('input', runHouse); hf.addEventListener('change', runHouse); hf.addEventListener('submit', function (e) { e.preventDefault(); });
    runHouse();
  }

  /* apartment finishing */
  var ff = $('form[data-calc="finish"]');
  if (ff) {
    var F = S.calc.finish;
    $('[data-finish-items]').innerHTML = F.items.map(function (it) {
      return '<label class="opt"><input type="checkbox" name="it" value="' + esc(it.id) + '"' + (it.optional ? '' : ' checked') + '>' + esc(T(it, 'name')) + '</label>';
    }).join('');
    var runFinish = function () {
      var a = num(ff.area.value), baths = Math.max(0, Math.round(num(ff.baths.value))), lvl = ff.lvl.value, out = $('[data-finish-out]');
      if (!a) { out.innerHTML = '<p class="muted">' + L('اكتب مساحة الشقة.', 'Enter the apartment area.') + '</p>'; return; }
      var on = $$('input[name="it"]:checked', ff).map(function (c) { return c.value; });
      var rows = F.items.filter(function (it) { return on.indexOf(it.id) > -1; }).map(function (it) {
        var r = it.rate[lvl], q = it.per === 'm2' ? a : it.per === 'bath' ? baths : it.per === 'wet' ? baths + 1 : 1;
        var hint = it.per === 'm2' ? fmt(a) + M2 + ' × ' + fmt(r) : it.per === 'bath' ? baths + L(' حمام × ', ' bathrooms × ') + fmt(r) : it.per === 'wet' ? (baths + 1) + L(' (حمامات + مطبخ) × ', ' (bathrooms + kitchen) × ') + fmt(r) : '';
        return [esc(T(it, 'name')), r * q, hint];
      }).filter(function (r) { return r[1] > 0; });
      var total = rows.reduce(function (s, r) { return s + r[1]; }, 0);
      out.innerHTML = '<h3 style="margin:0 0 10px;font-size:18px">' + L('تشطيب ' + esc(F.levels[lvl] || '') + ' لشقة ' + fmt(a) + ' م²', esc(F.levels_en[lvl] || '') + ' finish · ' + fmt(a) + ' m² apartment') + '</h3>' +
        (rows.length ? breakdown(rows, total, a, L('الأسعار شاملة الخامات والمصنعية وتقديرية. بتختلف حسب المنطقة والماركات اللي هتختارها.', 'Includes materials and labour; estimates that vary by area and the brands you choose.')) : '<p class="muted">' + L('اختار بند واحد على الأقل.', 'Select at least one item.') + '</p>');
    };
    ff.addEventListener('input', runFinish); ff.addEventListener('change', runFinish); ff.addEventListener('submit', function (e) { e.preventDefault(); });
    runFinish();
  }

  /* facade finishing */
  var fc = $('form[data-calc="facade"]');
  if (fc) {
    var FA = S.calc.facade;
    fc.type.innerHTML = FA.types.map(function (t, i) { return '<option value="' + i + '">' + esc(T(t, 'name')) + ' (' + fmt(t.rate) + L(' ج/م²', ' EGP/m²') + ')</option>'; }).join('');
    fc.open.value = FA.openingsPct;
    var runFacade = function () {
      var w = num(fc.w.value), fl = Math.max(1, Math.round(num(fc.floors.value))), n = Number(fc.n.value), out = $('[data-facade-out]');
      var op = Math.min(80, num(fc.open.value)), t = FA.types[fc.type.value];
      fc.plaster.disabled = !t.needsPlaster; if (!t.needsPlaster) fc.plaster.checked = false;
      if (!w) { out.innerHTML = '<p class="muted">' + L('اكتب عرض الواجهة.', 'Enter the facade width.') + '</p>'; return; }
      var h = fl * FA.floorHeight, gross = w * h * n, net = gross * (1 - op / 100), nm = esc(T(t, 'name'));
      var rows = [[nm, net * t.rate, fmt(net) + M2 + ' × ' + fmt(t.rate)]];
      if (fc.plaster.checked) rows.push([L('محارة الواجهة', 'Facade plastering'), net * FA.plaster, fmt(net) + M2 + ' × ' + fmt(FA.plaster)]);
      if (fc.ins.checked) rows.push([L('عزل رطوبة', 'Damp-proofing'), net * FA.insulation, fmt(net) + M2 + ' × ' + fmt(FA.insulation)]);
      if (fc.cornice.checked) { var lm = w * n * fl; rows.push([L('كرانيش وبروفايلات', 'Cornices & profiles'), lm * FA.cornice, fmt(lm) + L(' م طولي × ', ' linear m × ') + fmt(FA.cornice)]); }
      if (fc.scaffold.checked) rows.push([L('سقالات', 'Scaffolding'), gross * FA.scaffold, fmt(gross) + M2 + ' × ' + fmt(FA.scaffold)]);
      var total = rows.reduce(function (s, r) { return s + r[1]; }, 0);
      out.innerHTML = '<h3 style="margin:0 0 4px;font-size:18px">' + L('واجهة ', 'Facade: ') + nm + '</h3>' +
        '<p class="muted2" style="margin:0 0 10px;font-size:14px">' + L('الارتفاع ', 'Height ') + h + L(' م · المساحة ', ' m · area ') + fmt(gross) + M2 + L(' · بعد خصم الفتحات ', ' · after openings ') + fmt(net) + M2 + '</p>' +
        breakdown(rows, total, net, L('شامل الخامات والمصنعية، وتقديري. السعر بيختلف حسب نوع الحجر أو الخامة ودرجة التفاصيل في التصميم.', 'Includes materials and labour; estimates only. Prices vary with the stone or material and the level of design detail.'));
    };
    fc.addEventListener('input', runFacade); fc.addEventListener('change', runFacade); fc.addEventListener('submit', function (e) { e.preventDefault(); });
    runFacade();
  }

  /* rebar weight */
  var rb = $('form[data-calc="rebar"]');
  if (rb) {
    var runRb = function () {
      var d = num(rb.d.value), len = num(rb.len.value) || 12, n = num(rb.n.value);
      var kgm = d * d / 162, bar = kgm * len, perTon = bar ? Math.floor(1000 / bar) : 0, out = $('[data-out]', rb);
      out.hidden = false;
      out.innerHTML = L('وزن المتر: ', 'Weight per metre: ') + '<b class="num">' + kgm.toFixed(3) + L(' كجم', ' kg') + '</b> · ' + L('وزن السيخ (' + len + ' م): ', 'Bar weight (' + len + ' m): ') + '<b class="num">' + bar.toFixed(2) + L(' كجم', ' kg') + '</b><br>' +
        L('عدد الأسياخ في الطن: ', 'Bars per ton: ') + '<b class="num">' + perTon + '</b>' + (n ? ' · ' + L('وزن ' + n + ' سيخ: ', n + ' bars weigh: ') + '<b class="num">' + (bar * n / 1000).toFixed(3) + TON + '</b>' : '') +
        '<br><small class="muted2">' + L('المعادلة: الوزن (كجم/م) = القطر² ÷ ١٦٢', 'Formula: weight (kg/m) = diameter² ÷ 162') + '</small>';
    };
    rb.addEventListener('input', runRb); rb.addEventListener('submit', function (e) { e.preventDefault(); runRb(); });
    runRb();
  }

  /* cement bags */
  var cb = $('form[data-calc="cement"]');
  if (cb) {
    var runCb = function () {
      var tons = num(cb.tons.value), out = $('[data-out]', cb), gcc = cb.getAttribute('data-gulf-cc');
      out.hidden = false;
      if (gcc) {
        var GC = (S.gulf || {})[gcc] || {}, grp = (GC.groups || []).filter(function (g) { return g.id === 'cement'; })[0], r0 = grp && grp.rows[0];
        if (!r0) { out.innerHTML = ''; return; }
        var bags = Math.round(tons * 20), cur = ' ' + L(GC.cur, GC.cur_en);
        var cost = r0.price_max != null ? '<bdi dir="ltr">' + fmt(bags * r0.price) + '–' + fmt(bags * r0.price_max) + '</bdi>' : fmt(bags * r0.price);
        out.innerHTML = tons ? '<b class="num">' + tons + TON + '</b> = <b class="num">' + bags + L(' كيس', ' bags') + '</b>' + L(' (٥٠ كجم)', ' (50 kg)') + '<br>' +
          L('التكلفة بسعر الكيس المنشور: ', 'Cost at the published bag price: ') + '<b class="num">' + cost + cur + '</b> · ' + L('سعر الكيس ', 'bag price ') + '<b class="num">' + pv(r0) + cur + '</b> (' + esc(upd(r0)) + ')' : L('أدخل عدد الأطنان.', 'Enter the number of tons.');
        return;
      }
      var pr = S.prices.cement.rows[0].price;
      out.innerHTML = tons ? '<b class="num">' + tons + TON + '</b> = <b class="num">' + Math.round(tons * 20) + L(' شيكارة', ' bags') + '</b>' + L(' (٥٠ كجم)', ' (50 kg)') + '<br>' +
        L('التكلفة بسعر المصنع: ', 'Cost at factory price: ') + '<b class="num">' + fmt(tons * pr) + L(' جنيه', ' EGP') + '</b> · ' + L('الشيكارة حوالي ', 'about ') + '<b class="num">' + fmt(pr / 20) + L(' جنيه', ' EGP per bag') + '</b>' : L('اكتب عدد الأطنان.', 'Enter the number of tons.');
    };
    cb.addEventListener('input', runCb); cb.addEventListener('submit', function (e) { e.preventDefault(); runCb(); });
    runCb();
  }

  /* qty (legacy quick calc) */
  var q = $('form[data-calc="qty"]');
  if (q) q.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = num(q.area.value), f = num(q.floors.value), out = $('[data-out]', q);
    out.hidden = false;
    if (!a || !f) { out.textContent = L('اكتب المساحة وعدد الأدوار بالأرقام.', 'Enter the area and number of floors.'); return; }
    var m2 = a * f, stl = m2 * 0.05, ce = m2 * 0.2, cost = stl * S.prices.steel.rows[0].price + ce * S.prices.cement.rows[0].price;
    out.innerHTML = L('حديد تقريبًا ', 'Steel ≈ ') + '<b class="num">' + stl.toFixed(1) + TON + '</b> · ' + L('أسمنت تقريبًا ', 'Cement ≈ ') + '<b class="num">' + ce.toFixed(1) + TON + '</b> (' + Math.round(ce * 20) + L(' شيكارة', ' bags') + ')<br>' +
      L('التكلفة التقريبية بسعر المصنع: ', 'Estimated cost at factory prices: ') + '<b class="num">' + fmt(cost) + L(' جنيه', ' EGP') + '</b>';
  });

  /* blog */
  var cats = EN ? S.postCats_en : S.postCats;
  function postCard(p, i) {
    var sub = document.documentElement.getAttribute('data-sub') || ''; /* pages in a section folder */
    return '<a class="pcard" href="' + sub + 'article-' + safe(p.slug) + '"><img src="' + sub + (document.documentElement.lang === 'en' ? '../' : '') + 'assets/banners/' + safe(p.banner || (p.slug + '-' + document.documentElement.lang + '.png')) + (p.banner ? '' : '?v=2') + '" alt="" loading="lazy" width="1200" height="630" style="width:100%;height:auto;display:block;aspect-ratio:1200/630;object-fit:cover;background:#1C1F23"><div class="body">' +
      '<span style="font-size:13px;color:var(--accent);font-weight:700">' + esc(own(cats, p.k) ? cats[p.k] : '') + '</span><h3 style="margin:0;font-size:18px">' + esc(T(p, 'title')) + '</h3>' +
      '<p style="margin:0;font-size:14px" class="muted2">' + esc(T(p, 'excerpt')) + '</p><span style="font-size:13px" class="muted2">' + esc(T(p, 'date')) + ' · ' + esc(T(p, 'read')) + '</span></div></a>';
  }
  var blog = $('[data-blog]');
  if (blog) {
    var bc = own(cats, params.get('c')) ? params.get('c') : 'all';
    var renderBlog = function () {
      $('[data-blog-chips]').innerHTML = Object.keys(cats).map(function (k) { return '<button type="button" class="chip' + (k === bc ? ' active' : '') + '" data-k="' + esc(k) + '">' + esc(cats[k]) + '</button>'; }).join('');
      blog.innerHTML = S.posts.slice(1).filter(function (p) { return bc === 'all' || p.k === bc; }).map(postCard).join('') || '<p class="muted">' + L('مفيش مقالات في القسم ده لسه.', 'No articles in this section yet.') + '</p>';
    };
    $('[data-blog-chips]').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) { bc = b.getAttribute('data-k'); renderBlog(); } });
    renderBlog();
  }
  /* Gulf blog pages (static cards): category chips filter the .pcard grid */
  var gblog = $('[data-gblog]'), gchips = $('[data-gblog-chips]');
  if (gblog && gchips) {
    gchips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return;
      var k = b.getAttribute('data-k');
      $$('[data-k]', gchips).forEach(function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('.pcard', gblog).forEach(function (c) { c.style.display = (k === 'all' || c.getAttribute('data-k') === k) ? '' : 'none'; });
    });
  }
  $$('[data-latest]').forEach(function (el) {
    var only = el.getAttribute('data-only'), not = el.getAttribute('data-not');
    var self = not && S.posts.filter(function (p) { return p.slug === not; })[0];
    /* في صفحة المقال: مقالات نفس القسم الأول، وبعدها الأحدث */
    var list = S.posts.filter(function (p) { return (!only || p.k === only) && p.slug !== not; });
    if (self) list = list.filter(function (p) { return p.k === self.k; }).concat(list.filter(function (p) { return p.k !== self.k; }));
    el.innerHTML = list.slice(0, Number(el.getAttribute('data-latest')) || 3).map(postCard).join('');
  });

  /* WhatsApp daily post generator (Arabic channel) */
  var wa = $('[data-wa-post]');
  if (wa) {
    var lines = ['*مؤشر البناء | سعر النهارده.. من المصنع* 🏗️', S.updated, ''];
    KEYS.forEach(function (k) {
      var c = S.prices[k];
      lines.push('*' + c.label + '* (' + c.unit + ')');
      c.rows.forEach(function (r) { lines.push('• ' + r.name + ': ' + fmt(r.price) + (r.dir === 'u' ? ' 🔺' : r.dir === 'd' ? ' 🔻' : ' ➖')); });
      lines.push('');
    });
    lines.push('الأسعار أسعار أرض المصنع واسترشادية.', 'التفاصيل والحاسبات: [رابط الموقع]');
    wa.value = lines.join('\n');
    var cp = $('[data-copy]');
    cp.addEventListener('click', function () {
      var done = function () { cp.textContent = 'اتنسخ ✓'; setTimeout(function () { cp.textContent = 'انسخ المنشور'; }, 1500); };
      try { navigator.clipboard.writeText(wa.value).then(done, function () { wa.select(); }); } catch (e) { wa.select(); }
    });
  }

  /* installable app (real hosting only) */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; $$('[data-install]').forEach(function (b) { b.hidden = false; }); });
  $$('[data-install]').forEach(function (b) { b.addEventListener('click', function () { if (deferred) { deferred.prompt(); deferred = null; } }); });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.hostname)) {
    try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {}
  }
})();

/* cookie consent + ad/analytics trackers (loaded ONLY after the visitor accepts) */
(function () {
  var S = window.SITE || {}, EN = document.documentElement.lang === 'en';
  var L = function (ar, en) { return EN ? en : ar; };
  var MSA = document.documentElement.getAttribute('data-up') === '../' || /\/gulf(\.html)?$/.test(location.pathname);
  var LA = function (eg, msa, en) { return EN ? en : (MSA ? msa : eg); };
  var KEY = 'bina_consent_v1';
  var get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
  var loaded = false;
  function loadTrackers() {
    if (loaded) return; loaded = true;
    var t = S.tracking || {};
    /* only accept well-formed IDs, so a bad value in data.js can never inject code */
    var ok = function (v, re) { return typeof v === 'string' && re.test(v) ? v : ''; };
    t = { ga4: ok(t.ga4, /^G-[A-Z0-9]{4,20}$/), meta: ok(t.meta, /^\d{6,20}$/), tiktok: ok(t.tiktok, /^[A-Z0-9]{10,30}$/) };
    if (t.ga4) {
      var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(t.ga4); document.head.appendChild(g);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', t.ga4);
    }
    /* Google AdSense: only after consent */
    var ADS = 'ca-pub-8207419370767576';
    if (/^ca-pub-\d{16}$/.test(ADS)) { var ad = document.createElement('script'); ad.async = true; ad.crossOrigin = 'anonymous'; ad.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(ADS); document.head.appendChild(ad); }
    if (t.meta) {
      !function (f, b, e, v, n, tt, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; tt = b.createElement(e); tt.async = !0; tt.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(tt, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', t.meta); window.fbq('track', 'PageView');
    }
    if (t.tiktok) {
      !function (w, d, tn) { w.TiktokAnalyticsObject = tn; var q = w[tn] = w[tn] || []; q.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']; q.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < q.methods.length; i++) q.setAndDefer(q, q.methods[i]); q.instance = function (id) { for (var e = q._i[id] || [], n = 0; n < q.methods.length; n++) q.setAndDefer(e, q.methods[n]); return e; }; q.load = function (id, o) { var u = 'https://analytics.tiktok.com/i18n/pixel/events.js'; q._i = q._i || {}; q._i[id] = []; q._i[id]._u = u; q._t = q._t || {}; q._t[id] = +new Date(); q._o = q._o || {}; q._o[id] = o || {}; var s = d.createElement('script'); s.async = !0; s.src = u + '?sdkid=' + id + '&lib=' + tn; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(s, a); }; q.load(t.tiktok); q.page(); }(window, document, 'ttq');
    }
  }
  /* when the visitor says no after a yes: delete the analytics/ad cookies and reload, so no tracker keeps running */
  function clearTrackerCookies() {
    var h = location.hostname.split('.'), doms = [''];
    for (var i = 0; i < h.length - 1; i++) { var d = h.slice(i).join('.'); doms.push('; domain=' + d, '; domain=.' + d); }
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_ttp|_tt_|ttcsid|tt_|__gads|__gpi|__eoi)/.test(n)) doms.forEach(function (d) { document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d; });
    });
  }
  function close(b) { if (b && b.parentNode) b.parentNode.removeChild(b); }
  function banner() {
    if (document.getElementById('cookie-bar')) return;
    var pre = ((document.documentElement.getAttribute('data-up') === '../') ? '../' : '') + (document.documentElement.getAttribute('data-sub') || ''); /* country folders link up one level */
    var b = document.createElement('div'); b.id = 'cookie-bar'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', L('إعدادات الكوكيز', 'Cookie settings'));
    b.innerHTML = '<div class="cb-txt"><b>' + LA('بنستخدم الكوكيز 🍪', 'نستخدم ملفات تعريف الارتباط 🍪', 'We use cookies 🍪') + '</b><span>' +
      LA('بنستخدم كوكيز ضرورية عشان الموقع يشتغل، ولو وافقت هنستخدم كوكيز للتحليلات والإعلانات (زي جوجل وميتا وتيك توك) عشان نحسّن الموقع ونوصلك بمحتوى يهمك. ', 'نستخدم ملفات ضرورية لتشغيل الموقع، وإذا وافقت فسنستخدم ملفات للتحليلات والإعلانات (مثل جوجل وميتا وتيك توك) لتحسين الموقع وعرض محتوى يهمك. ', 'We use essential cookies to run the site. If you agree, we also use analytics and advertising cookies (such as Google, Meta and TikTok) to improve the site and show you relevant content. ') +
      '<a href="' + pre + 'privacy">' + L('سياسة الخصوصية', 'Privacy policy') + '</a></span></div>' +
      '<div class="cb-btns"><button type="button" class="btn btn-line" data-c="no">' + LA('الضروري بس', 'الضرورية فقط', 'Essential only') + '</button><button type="button" class="btn btn-accent" data-c="yes">' + LA('موافق على الكل', 'أوافق على الكل', 'Accept all') + '</button></div>';
    b.addEventListener('click', function (e) { var x = e.target.closest('[data-c]'); if (!x) return; var v = x.getAttribute('data-c'); set(v); close(b); if (v === 'yes') loadTrackers(); else if (loaded) { clearTrackerCookies(); location.reload(); } });
    document.body.appendChild(b);
  }
  var c = get();
  if (c === 'yes') loadTrackers(); else { if (c === 'no') clearTrackerCookies(); else banner(); }
  /* footer link to change the choice later */
  var f = document.querySelector('.site-footer');
  if (f) { var a = document.createElement('a'); a.href = '#'; a.className = 'cb-reopen'; a.textContent = L('إعدادات الكوكيز', 'Cookie settings'); a.addEventListener('click', function (e) { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (er) {} banner(); }); var p = document.createElement('p'); p.style.cssText = 'margin:8px 0 0;font-size:13px'; p.appendChild(a); (f.querySelector('.foot-links') || f.querySelector('.wrap') || f).appendChild(p); }
})();

/* clean URLs (/prices-steel, /sa/) are served by GitHub Pages on binaindex.com; anywhere else (preview, app bundle) map them back to the .html files */
(function () {
  if (/(^|\.)binaindex\.com$/.test(location.hostname)) return;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var t = e.target, el = t && t.closest ? t.closest('a[href]') : null;
    if (!el || el.target === '_blank') return;
    var v = el.getAttribute('href');
    if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(v)) return;
    var m = v.match(/^([^?#]*)(.*)$/), p = m[1];
    if (/\.[a-z0-9]+$/i.test(p)) return;
    p = (p === '' || p === '.' || /\/$/.test(p)) ? p.replace(/^\.?$/, './') + 'index.html' : p + '.html';
    e.preventDefault();
    location.href = p + m[2];
  });
})();

/* input cost index [data-inputs="eg|sa|ae|kw|qa|bh"]: exchange rates and world prices of what factories buy (scrap, metals, energy, wood).
   Reads assets/inputs.json, which .github/workflows/inputs.yml refreshes every morning from the publishers (see tools/inputs_fetch.py).
   Nothing here is typed by hand: a card is drawn only when the file has readings for it, and the note under the cards is built from those readings. */
(function () {
  var boxes = [].slice.call(document.querySelectorAll('[data-inputs]'));
  if (!boxes.length || !window.fetch) return;
  var EN = document.documentElement.lang === 'en';
  var sc = document.querySelector('script[src*="app.js"]');
  var url = sc ? sc.src.replace(/app\.js(\?.*)?$/, 'inputs.json') : 'assets/inputs.json';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var adig = function (n) { return EN ? String(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); };
  var MON = EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var dlab = function (iso, monthly) { var d = new Date(iso + 'T00:00:00Z'); return monthly ? MON[d.getUTCMonth()] + ' ' + adig(d.getUTCFullYear()) : adig(d.getUTCDate()) + ' ' + MON[d.getUTCMonth()]; };
  var nf = function (v) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: v < 20 ? 2 : v < 1000 ? 1 : 0, maximumFractionDigits: v < 20 ? (v < 1 ? 4 : 3) : v < 1000 ? 1 : 0 }); };
  var host = function (u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  var CUR = { eg: ['egp', 'جنيه', 'EGP'], sa: ['sar', 'ريال', 'SAR'], ae: ['aed', 'درهم', 'AED'], kw: ['kwd', 'دينار', 'KWD'], qa: ['qar', 'ريال', 'QAR'], bh: ['bhd', 'دينار', 'BHD'], om: ['omr', 'ريال', 'OMR'] };
  var NAME = {
    scrap: ['الخردة', 'Steel scrap'], iron_ore: ['خام الحديد', 'Iron ore'], hrc: ['الصاج المدرفل', 'Hot-rolled coil'],
    aluminium: ['الألومنيوم', 'Aluminium'], copper: ['النحاس', 'Copper'], zinc: ['الزنك', 'Zinc'],
    coal: ['الفحم', 'Coal'], brent: ['خام برنت', 'Brent crude'], gas: ['الغاز الطبيعي', 'Natural gas'], wood: ['الخشب', 'Lumber']
  };
  var ORDER = ['scrap', 'iron_ore', 'hrc', 'aluminium', 'copper', 'zinc', 'coal', 'brent', 'gas', 'wood'];
  var PER = [[30, 'شهر', 'شهر', '1 month'], [90, '٣ شهور', '٣ أشهر', '3 months'], [180, '٦ شهور', '٦ أشهر', '6 months']];

  function since(pts, days) { /* readings from `days` ago until the last one; the change compares with the last reading on/before the start */
    if (!pts.length) return { pts: [], pct: null };
    var end = Date.parse(pts[pts.length - 1][0]), start = end - days * 864e5, base = null, vis = [];
    pts.forEach(function (p) { var t = Date.parse(p[0]); if (t <= start) base = p; else vis.push(p); });
    if (base) vis.unshift(base);
    var a = vis[0][1], b = vis[vis.length - 1][1];
    return { pts: vis, pct: vis.length > 1 && a ? (b - a) / a * 100 : null };
  }
  function spark(pts, cls) {
    if (pts.length < 2) return '';
    var vs = pts.map(function (p) { return p[1]; }), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs), sp = (mx - mn) || 1;
    var t0 = Date.parse(pts[0][0]), t1 = Date.parse(pts[pts.length - 1][0]) || t0 + 1;
    var xy = pts.map(function (p) { return ((Date.parse(p[0]) - t0) / ((t1 - t0) || 1) * 100).toFixed(2) + ',' + (27 - (p[1] - mn) / sp * 24).toFixed(2); });
    var col = cls === 'up' ? 'var(--red)' : cls === 'dn' ? 'var(--green)' : 'var(--muted2)';
    return '<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" dir="ltr"><polyline points="' + xy.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  var cls = function (p) { return p == null ? 'fl' : p >= 0.5 ? 'up' : p <= -0.5 ? 'dn' : 'fl'; };
  var pctTxt = function (p) { return p == null ? '—' : '<bdi dir="ltr">' + (p > 0 ? '▲ +' : p < 0 ? '▼ −' : '') + Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0) + '%</bdi>'; };

  function render(box, D, days) {
    var cc = box.getAttribute('data-inputs'), MSA = cc !== 'eg', L = function (eg, msa, en) { return EN ? en : (MSA ? msa : eg); };
    var cur = CUR[cc] || CUR.eg, fx = (D.fx || {})[cur[0]] || {}, items = D.items || {}, cards = [], ch = {};
    ['usd', 'eur'].forEach(function (b) {
      var pts = fx[b] || []; if (pts.length < 2) return;
      var s = since(pts, days), last = pts[pts.length - 1], k = cls(s.pct); ch[b] = s.pct;
      cards.push('<div class="inp"><h3>' + (b === 'usd' ? L('الدولار الأمريكي', 'الدولار الأمريكي', 'US dollar') : L('اليورو', 'اليورو', 'Euro')) + '</h3>' +
        '<div class="v"><b>' + nf(last[1]) + '</b><span class="ch ' + k + '">' + pctTxt(s.pct) + '</span></div>' +
        '<span class="u">' + (EN ? cur[2] + ' per 1 ' + b.toUpperCase() : cur[1] + ' ' + L('لكل', 'لكل', '') + ' ' + (b === 'usd' ? 'دولار' : 'يورو')) + '</span>' +
        spark(s.pts, k) + '<span class="meta">' + L('سعر السوق', 'سعر السوق', 'Market rate') + ' · ' + dlab(last[0]) + '</span></div>');
    });
    ORDER.forEach(function (key) {
      var it = items[key]; if (!it || !it.pts || it.pts.length < 2) return;
      var m = it.freq === 'm', s = since(it.pts, m ? Math.max(days, 35) : days), sp = m ? since(it.pts, Math.max(days, 186)) : s, last = it.pts[it.pts.length - 1], k = cls(s.pct); ch[key] = s.pct;
      cards.push('<div class="inp"><h3>' + esc(NAME[key][EN ? 1 : 0]) + (m ? '<small>' + L('شهري', 'شهري', 'monthly') + '</small>' : '') + '</h3>' +
        '<div class="v"><b>' + nf(last[1]) + '</b><span class="ch ' + k + '">' + pctTxt(s.pct) + '</span></div>' +
        '<span class="u">' + esc(EN ? it.unit : it.unit_ar) + '</span>' + spark(sp.pts, k) +
        '<span class="meta">' + esc(EN ? it.note : it.note_ar) + ' · ' + dlab(last[0], m) + (it.stale ? ' · ' + L('مستني تحديث المصدر', 'بانتظار تحديث المصدر', 'awaiting source update') : '') +
        ' · <a href="' + esc(it.url) + '" target="_blank" rel="noopener nofollow">' + esc(host(it.url)) + '</a></span></div>');
    });
    if (!cards.length) { box.hidden = true; return; }
    box.hidden = false;
    var dir = function (p) { return p == null ? null : p >= 2 ? 1 : p <= -2 ? -1 : 0; };
    var pv = function (key) { var p = ch[key]; return p == null ? '' : esc(NAME[key] ? NAME[key][EN ? 1 : 0] : '') + ' <bdi dir="ltr">' + (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p).toFixed(1) + '%</bdi>'; };
    var word = function (d) { return d === 2 ? L('متباينة', 'متباينة', 'mixed') : d === 1 ? L('طالعة', 'في ارتفاع', 'rising') : d === -1 ? L('نازلة', 'في انخفاض', 'falling') : L('مستقرة تقريبًا', 'مستقرة تقريبًا', 'roughly flat'); };
    var avg = function (ks) { var a = ks.filter(function (k) { return ch[k] != null; }), ds = a.map(function (k) { return dir(ch[k]); }); return a.length ? { d: ds.indexOf(1) >= 0 && ds.indexOf(-1) >= 0 ? 2 : ds.indexOf(1) >= 0 ? 1 : ds.indexOf(-1) >= 0 ? -1 : 0, list: a.map(pv).join(EN ? ', ' : '، ') } : null; };
    var lines = [], st = avg(['scrap', 'iron_ore', 'hrc']), en = avg(['coal', 'gas', 'brent']), al = avg(['aluminium']), cu = avg(['copper', 'zinc']);
    if (st) lines.push(L('<b>الحديد:</b> مدخلاته ' + word(st.d) + ' (' + st.list + ').', '<b>الحديد:</b> مدخلاته ' + word(st.d) + ' (' + st.list + ').', '<b>Rebar:</b> its inputs are ' + word(st.d) + ' (' + st.list + ').'));
    if (en) lines.push(L('<b>الطاقة (للأسمنت والحديد):</b> ' + word(en.d) + ' (' + en.list + ').', '<b>الطاقة (للأسمنت والحديد):</b> ' + word(en.d) + ' (' + en.list + ').', '<b>Energy (for cement and steel):</b> ' + word(en.d) + ' (' + en.list + ').'));
    if (al) lines.push(L('<b>قطاعات الألومنيوم:</b> المعدن ' + word(al.d) + ' (' + al.list + ').', '<b>قطاعات الألمنيوم:</b> المعدن ' + word(al.d) + ' (' + al.list + ').', '<b>Aluminium sections:</b> the metal is ' + word(al.d) + ' (' + al.list + ').'));
    if (cu) lines.push(L('<b>الكابلات والصاج المجلفن:</b> ' + word(cu.d) + ' (' + cu.list + ').', '<b>الكابلات والصاج المجلفن:</b> ' + word(cu.d) + ' (' + cu.list + ').', '<b>Cables and galvanised sheet:</b> ' + word(cu.d) + ' (' + cu.list + ').'));
    var fxl = ch.usd == null ? '' : MSA
      ? L('', 'العملة المحلية مربوطة بالدولار، فتغيّر الأسعار العالمية ينتقل إلى السعر المحلي كما هو تقريبًا؛ وارتفاع اليورو يرفع كلفة ما يُستورد من أوروبا.', 'The local currency is pegged to the dollar, so world price moves pass through almost one-to-one; a stronger euro raises the cost of imports from Europe.')
      : L('الدولار ' + (['نازل', 'ثابت تقريبًا', 'طالع'])[dir(ch.usd) + 1] + ' قصاد الجنيه (<bdi dir="ltr">' + (ch.usd > 0 ? '+' : ch.usd < 0 ? '−' : '') + Math.abs(ch.usd).toFixed(1) + '%</bdi>)، وده بيضاعف أو بيقلل أثر الأسعار العالمية على المصانع اللي بتستورد خردة وبليت وألومنيوم.', '', 'The dollar is ' + word(dir(ch.usd)) + ' against the pound (<bdi dir="ltr">' + (ch.usd > 0 ? '+' : ch.usd < 0 ? '−' : '') + Math.abs(ch.usd).toFixed(1) + '%</bdi>), which amplifies or softens world prices for mills that import scrap, billets and aluminium.');
    var per = PER.filter(function (p) { return p[0] === days; })[0];
    box.innerHTML = '<div class="sec-head"><div><h2>' + L('مؤشر مدخلات البناء', 'مؤشر مدخلات البناء', 'Building input cost index') + '</h2>' +
      '<p class="muted2" style="margin:4px 0 0;font-size:14px">' + L('الأسعار العالمية والعملة اللي بتحدد تكلفة الطن على المصنع', 'الأسعار العالمية وسعر الصرف التي تحدد تكلفة الطن على المصنع', 'World prices and exchange rates behind what a tonne costs the factory') + '</p></div>' +
      '<div class="chips" role="group" aria-label="' + L('المدة', 'المدة', 'Period') + '">' + PER.map(function (p) { return '<button type="button" class="chip' + (p[0] === days ? ' active' : '') + '" data-d="' + p[0] + '" aria-pressed="' + (p[0] === days) + '" style="min-height:36px">' + (EN ? p[3] : (MSA ? p[2] : p[1])) + '</button>'; }).join('') + '</div></div>' +
      '<div class="inp-grid">' + cards.join('') + '</div>' +
      '<div class="inp-note"><p><b>' + L('يعني إيه ده لأسعار ', 'ماذا يعني ذلك للأسعار في ', 'What it means for prices in ') + esc(L('مصر', ({ sa: 'السعودية', ae: 'الإمارات', kw: 'الكويت', qa: 'قطر', bh: 'البحرين', om: 'عُمان' })[cc] || '', ({ eg: 'Egypt', sa: 'Saudi Arabia', ae: 'the UAE', kw: 'Kuwait', qa: 'Qatar', bh: 'Bahrain', om: 'Oman' })[cc] || '')) +
      L('؟', '؟', '?') + '</b> ' + L('خلال آخر ', 'خلال آخر ', 'Over the last ') + (EN ? per[3] : (MSA ? per[2] : per[1])) + L(' (المؤشرات الشهرية: مقارنة بالشهر اللي قبله على الأقل)', ' (المؤشرات الشهرية: مقارنة بالشهر السابق على الأقل)', ' (monthly series: against at least the previous month)') + ':</p>' + (fxl ? '<p>' + fxl + '</p>' : '') + lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') +
      '<p class="muted2" style="font-size:13px">' + L('ده مش توقع لسعر بكرة: المصانع بتعدّل قوايمها بعد أسابيع وعلى حسب المخزون والعقود. الأحمر = تكلفة طالعة، والأخضر = نازلة.', 'هذا ليس توقعًا لسعر الغد: تعدّل المصانع قوائمها بعد أسابيع وحسب المخزون والعقود. الأحمر = كلفة مرتفعة، والأخضر = منخفضة.', 'This is not a forecast: factories adjust their lists weeks later, depending on stock and contracts. Red = cost rising, green = falling.') + '</p></div>' +
      '<p class="inp-foot">' + L('المصادر: ', 'المصادر: ', 'Sources: ') + 'FRED (St. Louis Fed: EIA, IMF, BLS), LME via Westmetall, Yahoo Finance (CME), ' + L('أسعار الصرف من ', 'أسعار الصرف من ', 'exchange rates from ') + '<a href="' + esc(D.fx_url || '#') + '" target="_blank" rel="noopener nofollow">currency-api</a>. ' +
      L('بتتحدث أوتوماتيك كل يوم الساعة ٦ الصبح بتوقيت القاهرة من المصدر مباشرة، من غير ما حد يكتب رقم بإيده. آخر تحديث: ', 'تُحدَّث تلقائيًا كل يوم الساعة ٦ صباحًا بتوقيت القاهرة من المصدر مباشرة، دون إدخال يدوي. آخر تحديث: ', 'Refreshed automatically every day at 06:00 Cairo time straight from the source, with no figures typed by hand. Last update: ') +
      '<bdi dir="ltr">' + esc(String(D.updated || '').slice(0, 10)) + '</bdi></p>';
    [].slice.call(box.querySelectorAll('[data-d]')).forEach(function (b) { b.addEventListener('click', function () { render(box, D, +b.getAttribute('data-d')); }); });
  }
  fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (D) { if (D) boxes.forEach(function (b) { render(b, D, 30); }); }).catch(function () {});
})();

/* تنبيه "النتيجة تقديرية" تحت كل حاسبة + خانة "اطلب سعر خامة" في صفحات الأسعار */
(function () {
  var EN = document.documentElement.lang === 'en';
  var MSA = document.documentElement.getAttribute('data-up') === '../' || /\/gulf(\.html)?$/.test(location.pathname);
  var L = function (eg, msa, en) { return EN ? en : (MSA ? msa : eg); };
  var outs = document.querySelectorAll('.calc-out,[data-alu-out],[data-cmp-out],[data-cost-out],[data-facade-out],[data-finish-out],[data-house-out]');
  [].slice.call(outs).forEach(function (o) {
    if (o.nextElementSibling && o.nextElementSibling.className === 'calc-note') return;
    var p = document.createElement('p');
    p.className = 'calc-note';
    p.setAttribute('role', 'note');
    p.innerHTML = '<b>' + L('⚠️ الرقم ده تقديري:', '⚠️ هذا الرقم تقديري:', '⚠️ This is an estimate:') + '</b> ' +
      L('الحاسبة بتحسب أوتوماتيك من متوسطات وأسعار المصانع، عشان تعرف الميزانية التقريبية. السعر الفعلي بيختلف حسب التاجر والمنطقة والكمية والتصميم، والمهندس هو المرجع النهائي.',
        'تحسب الحاسبة تلقائياً من متوسطات وأسعار منشورة لتقدير الميزانية التقريبية. يختلف السعر الفعلي حسب المورّد والمنطقة والكمية والتصميم، والمهندس هو المرجع النهائي.',
        'The calculator works it out automatically from averages and published prices, to give you a rough budget. Real prices vary by supplier, area, quantity and design; your engineer has the final say.');
    o.parentNode.insertBefore(p, o.nextSibling);
  });

  if (!/\/prices(-[a-z]+)?(\.html)?$/.test(location.pathname)) return;
  var main = document.getElementById('main');
  if (!main || main.querySelector('.ask-price')) return;
  var m = location.pathname.match(/\/(sa|ae|kw|qa|bh|om)\//), cc = m ? m[1] : 'eg';
  var NAMES = { eg: ['مصر', 'Egypt'], sa: ['السعودية', 'Saudi Arabia'], ae: ['الإمارات', 'UAE'], kw: ['الكويت', 'Kuwait'], qa: ['قطر', 'Qatar'], bh: ['البحرين', 'Bahrain'], om: ['عُمان', 'Oman'] };
  var country = NAMES[cc][EN ? 1 : 0];
  var subj = (EN ? 'Price request - ' : 'طلب سعر خامة - ') + country;
  var body = EN ? 'Material:\nSize / grade / brand:\nQuantity:\nCity:\n' : 'الخامة:\nالمقاس / النوع / الماركة:\nالكمية:\nالمدينة:\n';
  var href = 'mailto:contact@binaindex.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
  var s = document.createElement('section');
  s.className = 'wrap ask-price';
  s.style.paddingTop = '22px';
  s.innerHTML = '<div class="card pad"><h2 style="margin:0 0 8px;font-size:19px">' +
    L('مش لاقي الخامة اللي بتدور عليها؟', 'لم تجد الخامة التي تبحث عنها؟', "Can't find the material you need?") + '</h2>' +
    '<p style="margin:0 0 12px">' + L('ابعتلنا اسم الخامة والمقاس والكمية والمدينة على الإيميل، وهنرد عليك بسعرها.', 'أرسل لنا اسم الخامة والمقاس والكمية والمدينة عبر البريد الإلكتروني، وسنرد عليك بسعرها.', "Email us the material, size, quantity and city, and we'll reply with a price.") + '</p>' +
    '<p class="calc-note" style="margin:0 0 14px">' + L('السعر اللي هنرد بيه <b>تقديري</b> من السوق، مش سعر مصنع بيتحدث كل يوم زي الحديد والأسمنت والطوب.', 'السعر الذي نرد به <b>تقديري</b> من السوق، وليس سعر مصنع يُحدَّث يومياً مثل الحديد والأسمنت.', 'The price we send is a <b>market estimate</b>, not a daily-updated factory price like steel, cement and bricks.') + '</p>' +
    '<a class="btn btn-accent" href="' + href + '">' + L('اطلب سعر خامة', 'اطلب سعر خامة', 'Request a price') + '</a></div>';
  main.appendChild(s);
})();
