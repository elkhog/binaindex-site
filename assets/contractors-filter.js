/* Filter by governorate and city on /top-contractors. The lists and texts come from tools/contractors/build.py. */
(function () {
  var f = document.getElementById('tc-f');
  if (!f) return;
  var D = JSON.parse(f.getAttribute('data-f')), g = f.elements.area, c = f.elements.city, out = document.getElementById('tc-n'), reset = f.querySelector('button');
  var cards = [].slice.call(document.querySelectorAll('.tc[data-loc]'));
  var ar = document.documentElement.lang === 'ar';
  var num = function (n) { return ar ? String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : n; };
  function cities() {
    var l = D.cities[g.value] || [];
    c.length = 1;
    l.forEach(function (x) { c.add(new Option(x[1], x[0])); });
    c.disabled = !l.length;
    c.options[0].text = g.value ? (l.length ? D.t.allc : D.t.noc) : D.t.pick;
  }
  // Same layout as panels() in build.py, run again on the cards that are still visible, so no row is left with a gap.
  function split(n, most) {
    var r = Math.ceil(n / most), o = [];
    for (var i = 0; i < r; i++) o.push(Math.floor(n / r) + (i < n % r ? 1 : 0));
    return o;
  }
  function spans(n, most) { var o = []; split(n, most).forEach(function (k) { for (var i = 0; i < k; i++) o.push(12 / k); }); return o; }
  function layout(total) { [].forEach.call(document.querySelectorAll('.tc-ps'), function (g) { group([].slice.call(g.querySelectorAll('.tc-p')), total); }); }
  function group(panels, total) {
    var on = panels.map(function (p) { return [].slice.call(p.querySelectorAll('.tc:not([hidden])')); });
    var gone = panels.map(function (p, i) { return !!total && !on[i].length && !p.querySelector('.tc-0'); });
    var seen = panels.map(function (p, i) { return i; }).filter(function (i) { return !gone[i]; }), half = {};
    var small = function (i) { return i !== undefined && on[i].length < 3; };
    for (var j = 0; j < seen.length; j++) if (small(seen[j]) && small(seen[j + 1])) { half[seen[j]] = half[seen[j + 1]] = true; j++; }
    panels.forEach(function (p, i) {
      var n = on[i].length, d = +p.style.getPropertyValue('--d'), a = spans(n, Math.max(1, Math.round(d / 15))), b = spans(n, 3);
      on[i].forEach(function (x, k) { x.style.setProperty('--d', a[k]); x.style.setProperty('--m', half[i] ? 12 : b[k]); });
      p.classList.toggle('tc-k', (n > 2 && d < 21) || d > 29);
      p.classList.toggle('tc-c', n > 2 && d > 20 && d < 30);
      p.classList.toggle('tc-h', !!half[i]);
      p.classList.toggle('tc-1', n === 1 && !half[i]);
      p.classList.toggle('tc-z', gone[i]);
      var q = p.querySelector('.tc-q:not(.tc-q0)');
      if (q) q.textContent = say(n);
    });
  }
  function say(n) { return D.t[n === 0 ? 'zero' : n === 1 ? 'one' : n === 2 ? 'two' : n <= 10 ? 'few' : 'many'].replace('#', num(n)); }
  function show() {
    var n = 0, key = g.value + (c.value ? '/' + c.value : '');
    cards.forEach(function (x) {
      var on = !g.value || x.hasAttribute('data-all') || x.getAttribute('data-loc').split(' ').some(function (l) { return l === key || (!c.value && l.split('/')[0] === key); });
      x.hidden = !on; if (on) n++;
    });
    [].forEach.call(document.querySelectorAll('.tc-none'), function (p) { p.hidden = !g.value || !!p.parentNode.querySelector('.tc:not([hidden])'); });
    layout(n);
    reset.hidden = !g.value;
    var where = !g.value ? D.t.all : (c.value ? c.options[c.selectedIndex].text : D.areas[g.value]);
    out.textContent = where + ': ' + say(n);
    try {
      var u = new URL(location.href);
      ['area', 'city'].forEach(function (k) { var v = f.elements[k].value; if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); });
      history.replaceState(null, '', u);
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
