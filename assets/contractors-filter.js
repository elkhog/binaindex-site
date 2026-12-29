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
  function show() {
    var n = 0, key = g.value + (c.value ? '/' + c.value : '');
    cards.forEach(function (x) {
      var on = !g.value || x.hasAttribute('data-all') || x.getAttribute('data-loc').split(' ').some(function (l) { return l === key || (!c.value && l.split('/')[0] === key); });
      x.hidden = !on; if (on) n++;
    });
    [].forEach.call(document.querySelectorAll('.tc-none'), function (p) { p.hidden = !g.value || !!p.parentNode.querySelector('.tc:not([hidden])'); });
    reset.hidden = !g.value;
    var where = !g.value ? D.t.all : (c.value ? c.options[c.selectedIndex].text : D.areas[g.value]);
    out.textContent = where + ': ' + D.t[n === 0 ? 'zero' : n === 1 ? 'one' : n === 2 ? 'two' : n <= 10 ? 'few' : 'many'].replace('#', num(n));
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
