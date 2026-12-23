"""Puts a picture on every card of the calculators pages (Egypt and Gulf, AR and EN). python tools/calcpic/cardpages.py from the repo root; safe to run again."""
import re, os
V = '20261223c1'
PIC = {'plan': 'plan', 'land': 'land', 'house': 'house', 'finishing': 'finishing', 'facade': 'facade', 'rebar-weight': 'rebar', 'cement-bags': 'cement', 'aluminium': 'aluminium', 'cost': 'cost'}
for d in ['', 'en/'] + [x + c + '/' for c in ('sa', 'ae', 'kw', 'qa', 'bh') for x in ('', 'en/')]:
    f = d + 'calculators.html'; pre = '../' * d.count('/'); h = open(f, encoding='utf-8').read(); n = 0
    def card(m):
        global n
        k = re.search(r'calculator-([\w-]+)$', m[2])
        if not k or k[1] not in PIC: print('  no picture:', f, m[2]); return m[0]
        n += 1; return f'{m[1]}<img class="f3-go" src="{pre}assets/calc/card-{PIC[k[1]]}.webp?v={V}" alt="" width="800" height="480" loading="lazy">'
    h = re.sub(r'(<a class="card[^"]*tool-link" href="([^"]+)"[^>]*>)(?:<img class="f3-go"[^>]*>)?', card, h)
    if 'facade3d.css' not in h: h, a = re.subn(r'(<link rel="stylesheet" href="[^"]*style\.css[^>]*>\n?)', lambda m: m[1] + f'<link rel="stylesheet" href="{pre}assets/facade3d.css?v=20261223p3">\n', h, count=1); assert a == 1, f
    open(f, 'w', encoding='utf-8').write(h); print(f, n)
