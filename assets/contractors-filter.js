/* Filter by governorate and city on /top-contractors and on the category pages. The lists and texts come from tools/contractors/build.py. */
(function () {
  var f = document.getElementById('tc-f');
  if (!f) return;
  var D = JSON.parse(f.getAttribute('data-f')), g = f.elements.area, c = f.elements.city, out = document.getElementById('tc-n'), reset = f.querySelector('button');
  var items = [].slice.call(document.querySelectorAll('[data-loc]'));
  var ar = document.documentElement.lang === 'ar';
  var num = function (n) { return ar ? String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : n; };
  function cities() {
    var l = D.cities[g.value] || [];
    c.length = 1;
    l.forEach(function (x) { c.add(new Option(x[1], x[0])); });
    c.disabled = !l.length;
    c.options[0].text = g.value ? (l.length ? D.t.allc : D.t.noc) : D.t.pick;
  }
  function split(n, most) {  // same as split() in build.py: no row is left with a gap
    var r = Math.ceil(n / most), o = [];
    for (var i = 0; i < r; i++) o.push(Math.floor(n / r) + (i < n % r ? 1 : 0));
    return o;
  }
  function say(n) { return D.t[n === 0 ? 'zero' : n === 1 ? 'one' : n === 2 ? 'two' : n <= 10 ? 'few' : 'many'].replace('#', num(n)); }
  function show() {
    var n = 0, key = g.value + (c.value ? '/' + c.value : '');
    items.forEach(function (x) {
      var on = !g.value || x.hasAttribute('data-all') || x.getAttribute('data-loc').split(' ').some(function (l) { return l === key || (!c.value && l.split('/')[0] === key); });
      x.hidden = !on; if (on) n++;
    });
    [].forEach.call(document.querySelectorAll('[data-cat]'), function (b) {
      var on = [].slice.call(b.querySelectorAll('[data-loc]:not([hidden])')), q = b.querySelector('.tc-q:not(.tc-q0)'), m = b.querySelector('.tc-mr'), e = b.querySelector('.tc-none');
      if (q) q.textContent = say(on.length);
      if (m) {  // category card: the first logos, then how many more
        var cut = on.length > 4 ? 3 : 4;
        on.forEach(function (x, i) { x.classList.toggle('tc-hid', i >= cut); });
        m.hidden = on.length < 5; m.textContent = '+' + num(on.length - 3);
      }
      if (e) {  // category page: rows without gaps
        e.hidden = !!on.length;
        var i = 0;
        split(on.length, 3).forEach(function (k) { for (var z = 0; z < k; z++) on[i++].style.setProperty('--k', k); });
      }
    });
    reset.hidden = !g.value;
    var where = !g.value ? D.t.all : (c.value ? c.options[c.selectedIndex].text : D.areas[g.value]);
    out.textContent = where + ': ' + say(n);
    try {
      var u = new URL(location.href);
      ['area', 'city'].forEach(function (k) { var v = f.elements[k].value; if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); });
      history.replaceState(null, '', u);
      [].forEach.call(document.querySelectorAll('[data-keep]'), function (l) { l.setAttribute('href', l.getAttribute('data-keep') + u.search); });  // the choice stays from page to page
    } catch (e) {}
  }
  g.addEventListener('change', function () { cities(); show(); });
  c.addEventListener('change', show);
  reset.addEventListener('click', function () { g.value = ''; cities(); show(); g.focus(); });
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  var q = new URLSearchParams(location.search);
  g.value = D.areas[q.get('area')] ? q.get('area') : '';
  cities();
  if (q.get('city')) { c.value = q.get('city'); if (c.selectedIndex < 0) c.value = ''; }
  f.hidden = false;
  show();
})();
