#!/usr/bin/env python3
"""Search-engine data and price links on every page, read from what the page already shows. Safe to re-run:
  python3 tools/seo/schema.py            (from anywhere; prints how many pages changed)
  python3 tools/seo/schema.py --check    (changes nothing, exits 1 if a page needs a run)
1. BreadcrumbList JSON-LD made from the visible breadcrumb line (<p class="crumb">).
2. Article JSON-LD: adds the page address, the banner image and the site as author when they are missing.
3. Gulf section chips: adds the price pages that exist in that country but have no chip (AC, paints, sanitary ware).
Run it after adding or copying pages: a copied page carries the breadcrumb data of its template until then."""
import glob, html, json, os, re, sys
from urllib.parse import urljoin
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
B = 'https://binaindex.com'
LD = re.compile(r'<script type="application/ld\+json">(.*?)</script>\n?', re.S)
CHIPS = [('prices-ac', 'المكيفات', 'Air conditioners'), ('prices-paints', 'الدهانات', 'Paints'), ('prices-sanitary', 'الأدوات الصحية', 'Sanitary ware')]
CHIP_STYLE = 'style="display:inline-flex;align-items:center;text-decoration:none"'
text = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s)).strip()
script = lambda d: '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + '</script>'

def canonical(h):
    m = re.search(r'<link rel="canonical" href="([^"]+)"', h)
    return m and m[1]

def crumbs(h, url):
    m = re.search(r'<p class="crumb"[^>]*>(.*?)</p>', h, re.S)
    if not m: return None
    links = re.findall(r'<a href="([^"]*)"[^>]*>(.*?)</a>', m[1], re.S)
    last = text(re.split(r'</a>\s*/', m[1])[-1])
    if '/article-' in url:  # the visible line ends with the category; the page itself is the article
        last = text(re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S)[1])
    if not links or not last: return None
    items = [{"@type": "ListItem", "position": i + 1, "name": text(n), "item": urljoin(url, html.unescape(u))} for i, (u, n) in enumerate(links)]
    items.append({"@type": "ListItem", "position": len(items) + 1, "name": last})
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}

def article(m, h, url):
    d = json.loads(m[1])
    if d.get('@type') != 'Article': return m[0]
    img = re.search(r'<meta property="og:image" content="([^"]+)"', h)
    d.setdefault('mainEntityOfPage', url)
    if img: d.setdefault('image', html.unescape(img[1]))
    d.setdefault('author', {"@type": "Organization", "name": d.get('publisher', {}).get('name', 'Bina Index'), "url": B + '/'})
    return script(d) + ('\n' if m[0].endswith('\n') else '')

def chips(h, path):
    cc = re.match(r'(en/)?(sa|ae|kw|qa|bh)/', path)
    m = cc and re.search(r'(<nav class="wrap chips"[^>]*>)(.*?)(</nav>)', h, re.S)
    if not m: return h
    en, cc = bool(cc[1]), cc[2]
    ref = re.search(r'href="([^"]*)calculators"', m[2])
    if not ref: return h
    nav = m[2]
    for slug, a, e in CHIPS:
        if 'prices-' in nav and slug + '"' not in nav and os.path.exists('%s%s/%s.html' % ('en/' if en else '', cc, slug)):
            on = path.endswith('/' + slug + '.html')
            chip = '<a class="chip%s" href="%s%s"%s %s>%s</a>' % (' active' if on else '', ref[1], slug, ' aria-current="page"' if on else '', CHIP_STYLE, e if en else a)
            i = re.search(r'<a [^>]*href="[^"]*calculators"', nav).start()
            nav = nav[:i] + chip + nav[i:]
    return h.replace(m[0], m[1] + nav + m[3], 1)

def run(check=False):
    n = 0
    for p in sorted(glob.glob('*.html') + glob.glob('en/*.html') + glob.glob('??/*.html') + glob.glob('en/??/*.html')
                    + glob.glob('building-calculators/*.html') + glob.glob('en/building-calculators/*.html') + glob.glob('??/building-calculators/*.html') + glob.glob('en/??/building-calculators/*.html')
                    + glob.glob('building-companies/**/*.html', recursive=True) + glob.glob('??/building-companies/**/*.html', recursive=True) + glob.glob('en/??/building-companies/**/*.html', recursive=True)):
        with open(p, encoding='utf-8', newline='') as f: h = o = f.read()
        url = canonical(h)
        if not url or '</head>' not in h: continue
        h = LD.sub(lambda m: '' if '"BreadcrumbList"' in m[1] else m[0], h)
        h = LD.sub(lambda m: article(m, h, url), h)
        c = crumbs(h, url)
        if c: h = h.replace('</head>', script(c) + '\n</head>', 1)
        h = chips(h, p)
        if h != o:
            n += 1
            if check: print('needs a run:', p)
            else:
                with open(p, 'w', encoding='utf-8', newline='') as f: f.write(h)
    return n

if __name__ == '__main__':
    check = '--check' in sys.argv
    n = run(check)
    print(n, 'pages', 'to update' if check else 'updated')
    sys.exit(1 if check and n else 0)
