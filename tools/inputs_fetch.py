#!/usr/bin/env python3
"""Builds assets/inputs.json: the "input cost index" (مؤشر مدخلات البناء).

Only published market data, fetched straight from the publisher, never typed by hand:
  - Exchange rates: @fawazahmed0/currency-api daily snapshots on the npm registry (one version per day).
  - Brent, Henry Hub gas, IMF metal prices, US scrap & lumber price indexes: FRED (St. Louis Fed) CSV.
  - LME cash settlement for aluminium / copper / zinc: westmetall.com daily tables.
  - Futures (Brent, gas, hot-rolled coil, lumber): Yahoo Finance chart API, only as a fallback.
For each item the first source that answers with enough readings wins; the source and its link go into the file.
If every source of an item fails, the item keeps its previous readings (marked stale) instead of inventing any.
Runs daily from .github/workflows/inputs.yml. Standard library only.
"""
import csv, datetime as dt, io, json, os, re, sys, tarfile, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'inputs.json')
RAW = os.environ.get('INPUTS_RAW_DIR')  # optional: keep raw answers for debugging
UA = {'User-Agent': 'Mozilla/5.0 (compatible; BinaIndexBot/1.0; +https://binaindex.com/methodology)'}
TODAY = dt.date.today()
KEEP_DAYS = 200      # daily series kept in the file
KEEP_MONTHS = 15     # monthly series kept in the file
CCY = ['egp', 'sar', 'aed', 'kwd', 'qar', 'bhd', 'omr']
log = lambda *a: print(*a, file=sys.stderr)


def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            log('fetch failed', url, e)
            time.sleep(2 + 3 * i)
    return None


def raw(name, data):
    if RAW and data:
        os.makedirs(RAW, exist_ok=True)
        with open(os.path.join(RAW, re.sub(r'[^A-Za-z0-9._=-]', '_', name)), 'wb') as f:
            f.write(data)


# ---------- sources ----------
def fred(series):
    start = (TODAY - dt.timedelta(days=500)).isoformat()
    url = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=%s&cosd=%s' % (series, start)
    b = get(url); raw('fred_' + series + '.csv', b)
    if not b:
        return None
    pts = []
    for row in csv.reader(io.StringIO(b.decode('utf-8', 'replace'))):
        if len(row) < 2 or not re.match(r'\d{4}-\d\d-\d\d$', row[0]):
            continue
        try:
            pts.append([row[0], float(row[1])])
        except ValueError:
            pass  # '.' = no reading that day
    return {'pts': pts, 'url': 'https://fred.stlouisfed.org/series/' + series}


def westmetall(field):
    url = 'https://www.westmetall.com/en/markdaten.php?action=table&field=' + field
    b = get(url); raw('wm_' + field + '.html', b)
    if not b:
        return None
    html = b.decode('utf-8', 'replace')
    pts = []
    # rows look like: <td>16. December 2026</td><td>2,925.00</td>...
    for m in re.finditer(r'<tr[^>]*>\s*<td[^>]*>\s*(\d{1,2})\.\s*([A-Za-z]+)\s+(\d{4})\s*</td>\s*<td[^>]*>\s*([\d,]+\.?\d*)\s*</td>', html):
        try:
            d = dt.datetime.strptime('%s %s %s' % (m.group(1), m.group(2), m.group(3)), '%d %B %Y').date()
            pts.append([d.isoformat(), float(m.group(4).replace(',', ''))])
        except ValueError:
            pass
    pts.sort()
    return {'pts': pts, 'url': 'https://www.westmetall.com/en/markdaten.php?action=table&field=' + field}


def yahoo(sym):
    url = 'https://query1.finance.yahoo.com/v8/finance/chart/%s?range=6mo&interval=1d' % sym
    b = get(url); raw('y_' + sym + '.json', b)
    if not b:
        return None
    try:
        r = json.loads(b)['chart']['result'][0]
        ts, cl = r['timestamp'], r['indicators']['quote'][0]['close']
    except Exception:  # noqa: BLE001
        return None
    pts = [[dt.datetime.utcfromtimestamp(t).date().isoformat(), round(c, 4)] for t, c in zip(ts, cl) if c is not None]
    return {'pts': pts, 'url': 'https://finance.yahoo.com/quote/' + sym}


SRC = {'fred': fred, 'wm': westmetall, 'y': yahoo}
SRC_NAME = {'fred': 'FRED | Federal Reserve Bank of St. Louis', 'wm': 'LME cash settlement via Westmetall', 'y': 'Yahoo Finance (CME/ICE futures)'}

# id: (candidates [(source, code, freq, unit_en, unit_ar, note_en, note_ar)])
ITEMS = {
    'scrap': [('fred', 'WPU1012', 'm', 'index (1982=100)', 'مؤشر (١٩٨٢=١٠٠)', 'US producer price index for iron & steel scrap', 'مؤشر أسعار المنتجين الأمريكي لخردة الحديد والصلب')],
    'hrc': [('y', 'HRC=F', 'd', 'USD / short ton', 'دولار / طن قصير', 'US Midwest hot-rolled coil steel futures (CME)', 'عقود الصاج المدرفل على الساخن (بورصة شيكاغو)')],
    'iron_ore': [('fred', 'PIORECRUSDM', 'm', 'USD / tonne', 'دولار / طن', 'Iron ore, CFR China (IMF)', 'خام الحديد تسليم الصين (صندوق النقد)')],
    'aluminium': [('wm', 'LME_Al_cash', 'd', 'USD / tonne', 'دولار / طن', 'LME aluminium, cash settlement', 'ألومنيوم بورصة لندن للمعادن، تسوية نقدية'),
                  ('fred', 'PALUMUSDM', 'm', 'USD / tonne', 'دولار / طن', 'Aluminium, monthly average (IMF)', 'متوسط شهري للألومنيوم (صندوق النقد)')],
    'copper': [('wm', 'LME_Cu_cash', 'd', 'USD / tonne', 'دولار / طن', 'LME copper, cash settlement', 'نحاس بورصة لندن للمعادن، تسوية نقدية'),
               ('fred', 'PCOPPUSDM', 'm', 'USD / tonne', 'دولار / طن', 'Copper, monthly average (IMF)', 'متوسط شهري للنحاس (صندوق النقد)')],
    'zinc': [('wm', 'LME_Zn_cash', 'd', 'USD / tonne', 'دولار / طن', 'LME zinc, cash settlement', 'زنك بورصة لندن للمعادن، تسوية نقدية'),
             ('fred', 'PZINCUSDM', 'm', 'USD / tonne', 'دولار / طن', 'Zinc, monthly average (IMF)', 'متوسط شهري للزنك (صندوق النقد)')],
    'coal': [('fred', 'PCOALAUUSDM', 'm', 'USD / tonne', 'دولار / طن', 'Coal, Australian thermal (IMF)', 'الفحم الحراري الأسترالي (صندوق النقد)')],
    'brent': [('fred', 'DCOILBRENTEU', 'd', 'USD / barrel', 'دولار / برميل', 'Brent crude, Europe spot (EIA)', 'خام برنت، السعر الفوري (إدارة معلومات الطاقة)'),
              ('y', 'BZ=F', 'd', 'USD / barrel', 'دولار / برميل', 'Brent crude futures (ICE)', 'عقود خام برنت الآجلة')],
    'gas': [('fred', 'DHHNGSP', 'd', 'USD / MMBtu', 'دولار / مليون وحدة حرارية', 'Henry Hub natural gas spot (EIA)', 'الغاز الطبيعي هنري هب، السعر الفوري'),
            ('y', 'NG=F', 'd', 'USD / MMBtu', 'دولار / مليون وحدة حرارية', 'Henry Hub natural gas futures (CME)', 'عقود الغاز الطبيعي هنري هب')],
    'wood': [('y', 'LBR=F', 'd', 'USD / 1,000 board ft', 'دولار / ألف قدم لوحي', 'Lumber futures (CME)', 'عقود الخشب الآجلة (بورصة شيكاغو)'),
             ('fred', 'WPU081', 'm', 'index (1982=100)', 'مؤشر (١٩٨٢=١٠٠)', 'US producer price index for lumber', 'مؤشر أسعار المنتجين الأمريكي للأخشاب')],
}


def trim(pts, freq):
    pts = sorted({p[0]: p for p in pts}.values())
    if freq == 'd':
        cut = (TODAY - dt.timedelta(days=KEEP_DAYS)).isoformat()
    else:
        cut = (TODAY - dt.timedelta(days=31 * KEEP_MONTHS)).isoformat()
    return [p for p in pts if p[0] >= cut]


def commodities(prev):
    out = {}
    for key, cands in ITEMS.items():
        got = None
        for (s, code, freq, u_en, u_ar, n_en, n_ar) in cands:
            r = SRC[s](code)
            pts = trim(r['pts'], freq) if r else []
            need = 10 if freq == 'd' else 4
            # a daily source whose newest reading is older than 3 weeks is treated as broken
            fresh = pts and (TODAY - dt.date.fromisoformat(pts[-1][0])).days <= (21 if freq == 'd' else 120)
            if len(pts) >= need and fresh:
                got = {'pts': pts, 'freq': freq, 'unit': u_en, 'unit_ar': u_ar, 'note': n_en, 'note_ar': n_ar,
                       'src': SRC_NAME[s], 'url': r['url'], 'code': code}
                break
            log('source rejected', key, s, code, len(pts))
        if got:
            out[key] = got
        elif key in prev:
            out[key] = dict(prev[key], stale=True)
            log('kept previous readings for', key)
    return out


def currencies(prev):
    """One npm version per day; reuse days already in the file, fetch only the missing ones."""
    fx = {c: {'usd': [], 'eur': []} for c in CCY}
    have = {}
    for c in CCY:
        for base in ('usd', 'eur'):
            for d, v in (prev.get(c, {}).get(base) or []):
                have.setdefault(d, {}).setdefault(base, {})[c] = v
    for i in range(KEEP_DAYS):
        day = TODAY - dt.timedelta(days=i)
        iso = day.isoformat()
        if iso in have and i > 2:
            continue
        b = get('https://registry.npmjs.org/@fawazahmed0/currency-api/-/currency-api-%d.%d.%d.tgz' % (day.year, day.month, day.day), tries=1)
        if not b:
            continue
        try:
            t = tarfile.open(fileobj=io.BytesIO(b))
            u = json.load(t.extractfile('package/v1/currencies/usd.json'))
            e = json.load(t.extractfile('package/v1/currencies/eur.json'))
        except Exception as ex:  # noqa: BLE001
            log('bad currency snapshot', iso, ex)
            continue
        d = u.get('date', iso)
        have[d] = {'usd': {c: u['usd'][c] for c in CCY}, 'eur': {c: e['eur'][c] for c in CCY}}
    cut = (TODAY - dt.timedelta(days=KEEP_DAYS)).isoformat()
    for d in sorted(have):
        if d < cut:
            continue
        for base in ('usd', 'eur'):
            for c, v in (have[d].get(base) or {}).items():
                if c in fx:
                    fx[c][base].append([d, round(v, 4 if v < 10 else 3)])
    return fx


def main():
    prev = {}
    if os.path.exists(OUT):
        try:
            prev = json.load(open(OUT, encoding='utf-8'))
        except ValueError:
            prev = {}
    data = {
        'updated': dt.datetime.utcnow().replace(microsecond=0).isoformat() + 'Z',
        'fx_src': 'fawazahmed0/currency-api (daily snapshots on npm)',
        'fx_url': 'https://github.com/fawazahmed0/exchange-api',
        'fx': currencies(prev.get('fx', {})),
        'items': commodities(prev.get('items', {})),
    }
    if not data['items'] and not any(data['fx'][c]['usd'] for c in CCY):
        log('nothing fetched, keeping the old file'); sys.exit(1)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    log('items:', {k: (v['code'], len(v['pts']), v['pts'][-1]) for k, v in data['items'].items()})


if __name__ == '__main__':
    main()
