#!/usr/bin/env python3
"""Builds /top-contractors (AR+EN, Egypt + 5 Gulf countries) from data.py and links it from the calculators
and country pages. Safe to re-run: python3 tools/contractors/build.py   (run tools from the repo root)"""
import html, json, os, re, subprocess, sys, time
from urllib.parse import quote
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import ALLOWED, CATS, DATA, DME, FIT, HOLD_BUILD, MORE, SHOWN, SUPPLIERS
from profiles import PROFILES
from areas import AREA, LOC, EVERYWHERE
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
B, SLUG, CHECKED = 'https://binaindex.com/', 'top-contractors', ('28 ديسمبر 2026', '28 December 2026')
NAME = {'eg': ('مصر', 'Egypt'), 'sa': ('السعودية', 'Saudi Arabia'), 'ae': ('الإمارات', 'the UAE'), 'kw': ('الكويت', 'Kuwait'), 'qa': ('قطر', 'Qatar'), 'bh': ('البحرين', 'Bahrain')}
esc = lambda s: html.escape(s, quote=True)
AD = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
def ar(s):
    s = re.sub(r'(\d),(\d)', r'\1٬\2', s)
    return re.sub(r'(\d)\.(\d)', r'\1٫\2', s).translate(AD)
HELD = {cc: [c for c in DATA[cc]['build'] if HOLD_BUILD and c[1] not in ALLOWED] for cc in DATA}  # off the site until Ahmed has their permission
for _cc in DATA: DATA[_cc]['build'] = [c for c in DATA[_cc]['build'] if c not in HELD[_cc]]
MAIL = 'contact@binaindex.com'
rd = lambda p: open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)

def T(cc, en):
    n = NAME[cc][en]
    eg = cc == 'eg'
    has_dme = any(DME in c[6] for c in FIT.get(cc, []))
    if en:
        fit = 'Companies on the Design Middle East fit-out list come first, by rank; the rest follow by founding year.' if has_dme else 'We found no independent ranking of finishing companies here, so these are listed by founding year, not by quality.'
        return dict(title='Best finishing and construction companies in ' + n, desc='The best-known construction companies and contractors in %s, with what each one does, its place in published rankings, and what to check before you sign.' % n,
          lead='Names taken from published rankings and the companies’ own websites, with the source on each company’s page.', crumb='Finishing and construction companies',
          h_fit='Finishing and fit-out companies', p_fit0='They design and finish flats, villas, offices and shops.', empty='No companies listed here yet.', p_fit='For flats, villas, offices and shops. ' + fit,
          h_build='Construction companies', p_build='Mostly large contractors for towers, compounds and public projects. Ordered by their place in published rankings.',
          h_how='How this list was made', how=[('' if eg else 'MEED ranks contractors by the value of work they have under execution. ') + 'Forbes Middle East looks at projects, backlog, revenue and assets, reach and disclosure. ENR ranks the world’s top international contractors.',
            'International contractors from outside the region, such as Chinese and Turkish firms, are left out even where they rank higher.' if not eg else 'Companies that are not on a published ranking come last, described from their own websites.',
            'We have not inspected the companies’ work, and no company paid to be here.'],
          h_ask='Before you sign with any company', ask=['Ask for the commercial registration and, for construction, the contractor classification or licence.', 'Visit a recent project and speak to its owner.', 'Get at least three quotes for the same bill of quantities, with brands and thicknesses named.', 'Tie payments to finished stages, and keep a final part until the snags are fixed.', 'Write the handover date, the delay penalty and the warranty period into the contract.'],
          add='Do you own a company, or see something out of date?', addl='Contact us', src='Source', links='Links', addr='Address', tel='Phone', wa='WhatsApp', site='Company website', upd='Checked on ' + CHECKED[1],
          tools='Work out the cost before you ask for quotes', toolsl='Building calculator', card='Finishing and construction companies', cards='Well-known names in %s, with a source for each, and what to check before you sign' % n, pick='Finishing and builders', picks='Companies and what to ask them')
    e = lambda egy, msa: egy if eg else msa
    fit = ('شركات قائمة ديزاين ميدل إيست للتجهيز الداخلي أولًا حسب ترتيبها، ثم الباقي حسب سنة التأسيس.' if has_dme else
           e('مالقيناش ترتيب مستقل لشركات التشطيب، فالأسماء مرتبة حسب سنة التأسيس، مش حسب الجودة.', 'لم نجد ترتيبًا مستقلًا لشركات التشطيب هنا، فالأسماء مرتبة حسب سنة التأسيس لا حسب الجودة.'))
    return dict(title='أفضل شركات التشطيب والبناء في ' + n, desc=e('أشهر شركات البناء والمقاولات في مصر: كل شركة بتعمل إيه، وترتيبها في القوائم المنشورة، وتسأل عن إيه قبل ما تمضي.', 'أشهر شركات البناء والمقاولات في %s: ماذا تقدم كل شركة، وترتيبها في القوائم المنشورة، وما الذي تسأل عنه قبل التوقيع.' % n),
      lead=e('أسماء من قوائم منشورة ومن مواقع الشركات نفسها، والمصدر مكتوب في صفحة كل شركة.', 'أسماء من قوائم منشورة ومن مواقع الشركات نفسها، والمصدر مذكور في صفحة كل شركة.'), crumb='شركات التشطيب والبناء',
      h_fit='شركات التشطيب والتجهيز الداخلي', p_fit0=e('بتصمم وتشطّب الشقق والفيلات والمكاتب والمحلات.', 'تصمم الشقق والفلل والمكاتب والمحال وتنفذ تشطيبها.'), empty=e('لسه ماضفناش شركات هنا.', 'لم نُضف شركات هنا بعد.'), p_fit=e('للشقق والفيلات والمكاتب والمحلات. ', 'للشقق والفلل والمكاتب والمحال. ') + fit,
      h_build='شركات البناء والمقاولات', p_build=e('أغلبها شركات كبيرة للأبراج والكمبوندات والمشروعات العامة. مرتبة حسب مكانها في القوائم المنشورة، وبعدها الباقي.', 'أغلبها شركات كبيرة للأبراج والمجمعات والمشروعات العامة. مرتبة حسب مكانها في القوائم المنشورة.'),
      h_how=e('اخترنا الأسماء دي إزاي؟', 'كيف اخترنا هذه الأسماء؟'), how=[
        e('فوربس الشرق الأوسط بتبص على المشروعات والإيرادات والأصول والانتشار والإفصاح. وENR بترتب أكبر المقاولين الدوليين في العالم.', 'ميد ترتب المقاولين حسب قيمة الأعمال قيد التنفيذ. وفوربس الشرق الأوسط تنظر إلى المشروعات والإيرادات والأصول والانتشار والإفصاح. وENR ترتب أكبر المقاولين الدوليين في العالم.'),
        e('الشركات اللي مش في قائمة منشورة جت في الآخر، ووصفها من مواقعها.', 'لم نُدرج المقاولين من خارج المنطقة، مثل الشركات الصينية والتركية، حتى إن كان ترتيبهم أعلى.'),
        e('إحنا ماعايناش شغل الشركات دي، ومفيش شركة دفعت عشان تظهر هنا.', 'لم نعاين أعمال هذه الشركات، ولم تدفع أي شركة مقابل ظهورها هنا.')],
      h_ask=e('قبل ما تمضي مع أي شركة', 'قبل التوقيع مع أي شركة'), ask=e(
        ['اطلب السجل التجاري والبطاقة الضريبية، ولو فيه بناء اسأل عن القيد في اتحاد المقاولين.', 'زور مشروع اتسلم قريب واسأل صاحبه.', 'خد 3 عروض على الأقل على نفس المقايسة، ومكتوب فيها الماركات والتخانات.', 'اربط الدفعات بمراحل خلصت، وسيب دفعة أخيرة لحد ما الملاحظات تتصلح.', 'اكتب في العقد ميعاد التسليم وغرامة التأخير ومدة الضمان.'],
        ['اطلب السجل التجاري، وللبناء اطلب تصنيف المقاول أو رخصته.', 'زر مشروعًا سُلّم حديثًا وتحدث إلى صاحبه.', 'احصل على 3 عروض على الأقل لجدول الكميات نفسه، مع ذكر الماركات والسماكات.', 'اربط الدفعات بمراحل منجزة، واحتفظ بدفعة أخيرة حتى إصلاح الملاحظات.', 'اكتب في العقد موعد التسليم وغرامة التأخير ومدة الضمان.']),
      add=e('عندك شركة، أو شايف معلومة قديمة؟', 'لديك شركة، أو لاحظت معلومة قديمة؟'), addl=e('كلّمنا', 'تواصل معنا'), src='المصدر', links='روابط', addr='العنوان', tel='التليفون' if eg else 'الهاتف', wa='واتساب', site='موقع الشركة', upd=e('آخر مراجعة: ', 'آخر مراجعة: ') + CHECKED[0],
      tools=e('احسب التكلفة قبل ما تطلب عروض', 'احسب التكلفة قبل طلب العروض'), toolsl='حاسبة البناء', card='أفضل شركات التشطيب والبناء', cards=e('أسماء معروفة في مصر بالمصادر، وتسأل عن إيه قبل ما تمضي.', 'أسماء معروفة في %s مع مصادرها، وما تسأل عنه قبل التوقيع ←' % n), pick='شركات التشطيب والبناء', picks=e('أسماء ومصادر ونصايح', 'أسماء ومصادر ونصائح'))

def held(cc, en, t):
    """Page texts while the construction list is empty: nothing promises a ranked list, and companies are invited to write in."""
    n, eg, any_ = NAME[cc][en], cc == 'eg', bool(added(cc))
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if eg else g)
    t = dict(t, upd='', h_how=w('الشركات بتتضاف إزاي؟', 'كيف تُضاف الشركات؟', 'How companies are added'),
        p_build=w('مقاولين بينفذوا الفيلات والعمارات والأبراج والمشروعات الكبيرة.', 'مقاولون ينفذون الفلل والعمارات والأبراج والمشروعات الكبيرة.', 'Contractors that build villas, apartment blocks, towers and large projects.'),
        how=[w('الشركة بتبعت على %s: الاسم، واللوجو، والتليفون، والعنوان، وصور من شغلها.', 'ترسل الشركة إلى %s: الاسم والشعار والهاتف والعنوان وصورًا من أعمالها.', 'The company emails %s with its name, logo, phone number, address and photos of its work.') % MAIL,
             w('فريق الموقع بيعمل للشركة صفحة بالعربي والإنجليزي، ووصفها بيبقى من كلام الشركة نفسها.', 'يُعد فريق الموقع صفحة للشركة بالعربية والإنجليزية، ويكون وصفها بكلام الشركة نفسها.', 'Our team makes the company a page in Arabic and English, described in its own words.'),
             w('الشركات هنا من غير ترتيب، وإحنا ماعايناش شغلها. راجع بنفسك قبل ما تتعاقد.', 'لا ترتيب للشركات هنا، ولم نعاين أعمالها. راجع بنفسك قبل التعاقد.', 'Companies here are not ranked and we have not inspected their work. Do your own checks before you sign.')])
    if any_: t.update(desc=w('شركات تشطيب وتكييف ومصاعد وبناء وموردين خامات في مصر، بالعناوين والأرقام، وتسأل عن إيه قبل ما تمضي مع أي شركة.', 'شركات تشطيب وبناء في %s بعناوينها وأرقامها، وما تسأل عنه قبل التوقيع مع أي شركة.' % n, 'Finishing and building companies in %s with addresses and phone numbers, and what to check before you sign with anyone.' % n),
        lead=w('شركات بعناوينها وأرقامها. دوس على أي شركة تفتح صفحتها وتشوف شغلها.', 'شركات بعناوينها وأرقامها. اضغط على أي شركة لفتح صفحتها ومشاهدة أعمالها.', 'Companies with their addresses and phone numbers. Tap any company to open its page and see its work.'),
        cards=w('شركات بأرقامها وعناوينها، وتسأل عن إيه قبل ما تمضي.', 'شركات بأرقامها وعناوينها، وما تسأل عنه قبل التوقيع ←', 'Companies with their contact details, and what to check before you sign'), picks=w('شركات ونصايح', 'شركات ونصائح', 'Companies and what to ask them'))
    else: t.update(title='Finishing and construction companies in ' + n if en else 'شركات التشطيب والبناء في ' + n, card='Finishing and construction companies' if en else 'شركات التشطيب والبناء',
        desc='A new directory of finishing, elevator and construction companies and material suppliers in %s. Add your company by email, and see what to check before you sign with a contractor.' % n if en else 'دليل جديد لشركات التشطيب والمصاعد والبناء وموردي المواد في %s. أضف شركتك عبر البريد الإلكتروني، واعرف ما تسأل عنه قبل التوقيع مع أي مقاول.' % n,
        lead='A new directory. Is your company in %s? Email us and we will add it.' % n if en else 'دليل جديد. هل تعمل شركتك في %s؟ راسلنا ونضيفها.' % n,
        cards='Add your company, and see what to check before you sign' if en else 'أضف شركتك، واعرف ما تسأل عنه قبل التوقيع ←', picks='Add your company' if en else 'أضف شركتك')
    return t

def added(cc):
    """Every company the site owner added in this country, all categories."""
    return FIT.get(cc, []) + [c for k, _, _ in CATS for c in MORE.get(cc, {}).get(k, [])]

def check():
    """No owner-added company goes out without Ahmed's approval date, and no unknown country, category or tier."""
    keys = {k for k, _, _ in CATS}
    for cc, cats in MORE.items():
        assert cc in DATA and set(cats) <= keys, 'unknown country or category in MORE: %s %s' % (cc, sorted(cats))
    for cc in DATA:
        for c in added(cc):
            m = c[7] if len(c) > 7 else {}
            assert re.fullmatch(r'\d{4}-\d\d-\d\d', m.get('approved', '')), c[1] + ': no approval date, so it cannot be listed'
            assert m.get('tier', 'free') in ('free', 'featured'), c[1] + ': unknown tier'

paid = lambda c: len(c) > 7 and c[7].get('tier') == 'featured'
first = lambda rows: sorted(rows, key=lambda c: not paid(c))  # paid places first; the order is otherwise kept

def plate(m, up, name, cls='', alt=''):
    """Logo on a white plate (dark when the logo itself is white); without a logo file, the name."""
    dark = m.get('dark') or 'steps' in m
    tall = ' style="max-height:%dpx"' % m['tall'][1 if cls else 0] if m.get('tall') else ''  # near-square logos need more height to stay readable
    img = ('<img src="%sassets/contractors/%s-logo.png" alt="%s"%s%s>' % (up, m['logo'], esc(alt), '' if cls else ' loading="lazy"', tall)
           if m['logo'] else '<b%s>%s</b>' % ('' if cls else ' aria-hidden="true"', esc(name)))
    return '<div class="tc-l%s%s"%s>%s</div>' % (' tc-d' if dark else '', cls, ' style="background:%s;border-color:%s"' % (m['bg'], m['bg']) if m.get('bg') else '', img)

for _cc in DATA:  # a new company needs its place in areas.py, or visitors would never find it with the filter
    for _c in added(_cc) + DATA[_cc]['build']:
        assert _c[1] in LOC and all(a in AREA[_cc][1] for a, *_ in LOC[_c[1]]), 'Add "%s" to LOC in areas.py' % _c[1]
key = lambda a, city_en: a + ('/' + re.sub(r'[^a-z]+', '-', city_en.lower()).strip('-') if city_en else '')

def finder(cc, en):
    """The governorate/city form. Hidden until contractors-filter.js runs; every area is listed, also the ones without companies."""
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
    (la, le), areas = AREA[cc]
    label = le if en else la
    names = [c[1] for c in added(cc) + DATA[cc]['build']]
    n, cities = dict.fromkeys(areas, 0), {}
    for x in names:
        for a in areas if x in EVERYWHERE else {l[0] for l in LOC[x]}: n[a] += 1
        for a, ca, ce in LOC[x]:
            if ce and [key(a, ce).split('/')[1], ce if en else ca] not in cities.setdefault(a, []): cities[a].append([key(a, ce).split('/')[1], ce if en else ca])
    A = (lambda x: x) if en else ar
    allg = w('كل مصر', 'كل ' + {'المنطقة': 'المناطق', 'الإمارة': 'الإمارات', 'المحافظة': 'المحافظات', 'البلدية': 'البلديات'}[la], 'All of ' + NAME[cc][1])
    d = dict(areas={k: v[en] for k, v in areas.items()}, cities={k: sorted(v, key=lambda x: x[1]) for k, v in cities.items()}, t=dict(
        all=allg, allc=w('كل المدن والأحياء', 'كل المدن والأحياء', 'All cities and districts'), noc=w('مفيش مكاتب شركات هنا لسه', 'لا توجد مكاتب شركات هنا بعد', 'No offices listed here yet'),
        pick=w('اختار المحافظة الأول', 'اختر %s أولًا' % la, 'Choose the %s first' % le.lower()), zero=w('لسه مفيش شركات', 'لا توجد شركات بعد', 'no companies yet'), one=w('شركة واحدة', 'شركة واحدة', '1 company'),
        two=w('شركتين', 'شركتان', '2 companies'), few=w('# شركات', '# شركات', '# companies'), many=w('# شركة', '# شركة', '# companies')))
    opts = '<option value="">%s</option>' % esc(allg) + ''.join('<option value="%s">%s%s</option>' % (k, esc(v[en]), A(' (%d)' % n[k]) if n[k] else '') for k, v in areas.items())
    return """<section class="wrap sec tc-fs"><form class="card pad tc-f" id="tc-f" hidden data-f="%s"><h2>%s</h2>
<div class="field"><label for="tc-area">%s</label><select id="tc-area" name="area">%s</select></div>
<div class="field"><label for="tc-city">%s</label><select id="tc-city" name="city" disabled><option value=""></option></select></div>
<button type="button" class="btn btn-dark" hidden>%s</button><p id="tc-n" role="status"></p></form></section>""" % (
        esc(json.dumps(d, ensure_ascii=False)), w('دوّر على شركة قريبة منك', 'ابحث عن شركة قريبة منك', 'Find a company near you'), label, opts,
        w('المدينة أو الحي', 'المدينة أو الحي', 'City or district'), w('اعرض كل الشركات', 'عرض كل الشركات', 'Show all companies'))

def none(cc, en, kind):
    if kind == 'more': return '<p class="card pad tc-none" hidden>%s</p>' % ('No company in this section serves this area yet.' if en else 'مفيش شركات في القسم ده بتخدم المكان ده لسه.' if cc == 'eg' else 'لا توجد شركات في هذا القسم تخدم هذا المكان بعد.')
    return '<p class="card pad tc-none" hidden>%s</p>' % (
        ('No %s in this list has an office here yet.' % ('finishing company' if kind == 'fit' else 'construction company')) if en else
        ('مفيش %s مكتبها هنا في القايمة لسه.' if cc == 'eg' else 'لا توجد %s لها مكتب هنا في القائمة بعد.') % ('شركة تشطيب' if kind == 'fit' else 'شركة بناء'))

OWN = {c[1] for cc in DATA for c in added(cc)}
def place(cc, en, ne):
    """Office line on the card."""
    ar_ = AREA[cc][1]
    # a city with the same name as its area is written once
    out = [', '.join(dict.fromkeys([ce, ar_[a][1]] if ce else [ar_[a][1]])) if en else '، '.join(dict.fromkeys([ca, ar_[a][0]] if ca else [ar_[a][0]])) for a, ca, ce in LOC[ne]]
    lab = ('Offices' if len(out) > 1 else 'Office') if en else ('المكاتب' if len(out) > 1 else 'المكتب')
    s = '' if ne in OWN else '<p class="tc-i"><b>%s:</b> %s</p>' % (lab, esc((' · ').join(out)))  # added companies show the full address
    if ne in EVERYWHERE: s += '<p class="tc-i"><b>%s:</b> %s</p>' % (('Works in', 'the whole country') if en else ('بتشتغل في', 'كل المحافظات') if cc == 'eg' else ('تعمل في', 'كل البلاد'))
    return s

serves = lambda cc, en: 'Service area' if en else 'بتخدم' if cc == 'eg' else 'نطاق الخدمة'

def split(n, most):
    """How many go in each row, so that no row is left with a gap: split(7, 3) = [3, 2, 2]. contractors-filter.js has the same function."""
    r = -(-n // most)
    return [n // r + (i < n % r) for i in range(r)] if n else []
spans = lambda n, most: [12 // k for k in split(n, most) for _ in range(k)]  # columns out of 12 for each card

def count(n, cc, en):
    """'3 companies' beside a category name; an empty one says it is open. The filter keeps it right (contractors-filter.js, same words)."""
    eg = cc == 'eg'
    if en: return 'Open for companies' if not n else '1 company' if n == 1 else '%d companies' % n
    return ('متاح لشركتك' if not n else 'شركة واحدة' if n == 1 else ('شركتين' if eg else 'شركتان') if n == 2 else ar('%d %s' % (n, 'شركات' if n <= 10 else 'شركة')))

def panels(ps, cc, en):
    """The categories of one group side by side. ps = [(kind, html, number of cards)]. Computer: up to 5 in a row, in 60ths of the width; a long
    construction list takes the room that is left. Phone: two short categories share a row. The filter runs the same layout again on what is
    still visible (contractors-filter.js)."""
    ds, i = [], 0
    wide = any(p[0] == 'build' and p[2] > 2 for p in ps)
    for k in split(len(ps), 4 if wide else 5):
        row = [p[0] for p in ps[i:i + k]]; i += k
        s = 12 if k == 4 else 15
        ds += [60 - s * (k - 1) if x == 'build' else s for x in row] if wide and 'build' in row else [60 // k] * k
    half, i = [False] * len(ps), 0
    while i < len(ps) - 1:
        if ps[i][2] < 3 and ps[i + 1][2] < 3: half[i] = half[i + 1] = True; i += 1
        i += 1
    out = ''
    for (kind, html, n), d, h in zip(ps, ds, half):
        for a, b in zip(spans(n, max(1, round(d / 15))), [12] * n if h else spans(n, 3)): html = html.replace('style="--c"', 'style="--d:%d;--m:%d"' % (a, b), 1)
        html = html.replace('</h3>', ' <span class="tc-q%s">%s</span></h3>' % ('' if n else ' tc-q0', count(n, cc, en)), 1)
        cls = 'tc-p' + (' tc-n' if d < 21 else ' tc-w' if d > 29 else '') + (' tc-k' if n > 2 and d < 21 or d > 29 else ' tc-c' if n > 2 else '') + (' tc-h' if h else '') + (' tc-1' if n == 1 and not h else '')
        out += '<section class="%s" data-k="%s" style="--d:%d">%s</section>\n' % (cls, kind, d, html)
    return '<div class="wrap tc-ps">\n' + out + '</div>'

def cards(rows, en, t, up='', cc=''):
    out = []
    for na, ne, ba, be, ta, te, src, *more in first(rows):
        ad = bool(more) and more[0].get('tier') == 'featured'
        rel = 'sponsored nofollow noopener' if ad else 'nofollow noopener'
        name, sub = (ne, '') if en else (na, ne)
        links = ' · '.join('<a href="%s" target="_blank" rel="%s">%s</a>' % (esc(u), rel, t['site'] if l == '@site' else esc(l)) for l, u in src)
        info = ''; logo = ''; title = esc(name)
        if more:
            m = more[0]
            info = '<p class="tc-i"><b>%s:</b> %s</p>' % ((t['addr'], esc(m['addr'][1] if en else ar(m['addr'][0]))) if m.get('addr') else (serves(cc, en), esc(m['area'][en])))
            tel = ['<a href="tel:+2%s" dir="ltr">%s</a>' % (p, p) for p in m.get('phones', [m['phone']])]
            if m.get('wa'): tel.append('<a href="https://wa.me/%s" target="_blank" rel="%s">%s</a>' % (m['wa'], rel, t['wa']))
            info += '<p class="tc-i"><b>%s:</b> %s</p>' % (t['tel'], ' · '.join(tel))
            links = ' · '.join(([links] if links else []) + ['<a href="%s" target="_blank" rel="%s">%s</a>' % (esc(u), rel, l) for l, u in m['links']])
        m = more[0] if more else PROFILES.get(ne)
        if m:
            logo = plate(m, up, name)
            title = '<a class="tc-a" href="%s">%s</a>' % (m['slug'], title)
        loc = ' '.join(key(a, ce) for a, _, ce in LOC[ne])
        info = place(cc, en, ne) + info
        out.append('<article class="card tc" style="--c" data-loc="' + loc + ('" data-all' if ne in EVERYWHERE else '"') + '>%s<div class="tc-x">%s<span class="tc-b">%s</span><h4>%s</h4>%s<p class="tc-t">%s</p>%s<p class="tc-s">%s: %s</p></div></article>'
                   % (logo, '<span class="tc-b">%s</span>' % ('Ad' if en else 'إعلان مدفوع') if ad else '', esc(be if en else ar(ba) if 'ENR' not in ba else ba.replace('2026', '٢٠٢٦').replace(ba.split()[-1], ba.split()[-1].translate(AD))), title,
                      '<p class="tc-en" lang="en" dir="ltr">%s</p>' % esc(sub) if sub else '', esc(te if en else ar(ta)), info, t['links'] if more else t['src'], links))
    return '<div class="tc-g">' + ''.join(out) + '</div>'

STYLE = '''<style>
.tc h4{margin:0;font-size:19px;line-height:1.45}.tc p{margin:0}
.tc .tc-en{color:var(--muted2);font-size:14px;text-align:start}[dir=rtl] .tc .tc-en{text-align:right}
.tc-b{align-self:flex-start;background:var(--accent-soft);color:var(--accent-d);border-radius:999px;padding:3px 12px;font-size:13px;font-weight:600}
.tc .tc-i{font-size:15px}
.tc-l{display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px;margin-bottom:6px}.tc-d{background:#1c1f26;border-color:#1c1f26}.tc-l{min-height:100px;box-sizing:border-box}.tc-l b{color:#1c1f26;font-size:22px;text-align:center}.co-l b{font-size:34px}.tc-l img{display:block;width:auto;max-width:100%;max-height:64px;object-fit:contain}
.tc:has(.tc-a){position:relative}.tc-a{color:inherit;text-decoration:none}.tc-a::after{content:"";position:absolute;inset:0;border-radius:inherit}.tc:has(.tc-a):hover{border-color:var(--accent-d)}.tc-a:hover{color:var(--accent-d)}
.tc p a{position:relative;z-index:1}
.co-l{padding:34px 20px;margin:0}.co-l img{max-height:110px}
@media(max-width:760px){.co-sec{margin-top:18px}}
.co-art{max-width:780px;margin:28px 0 0;font-size:17px;line-height:1.9}.co-art h2{font-size:23px;margin:28px 0 8px;line-height:1.4}.co-art p{margin:0 0 14px}.co-art ul{margin:0 0 14px;padding-inline-start:22px}.co-art li{margin-bottom:6px}
.co-galw{margin-top:28px}.co-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.co-gal a{display:block;text-decoration:none;color:inherit;font-size:14px}.co-gal img{display:block;width:100%;height:auto;aspect-ratio:5/3;object-fit:cover;border-radius:12px;margin-bottom:6px}@media(max-width:760px){.co-gal{grid-template-columns:1fr 1fr;gap:10px}}
.co-s{margin:0;padding-inline-start:22px}.co-s li{margin-bottom:12px}.co-c p{margin:0 0 10px}
.tc .tc-s{margin-top:auto;padding-top:8px;font-size:14px;color:var(--muted2)}
.tc-two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.tc-two li{margin-bottom:8px}.tc-two ul{margin:0;padding-inline-start:20px}
/*F*/@media(max-width:760px){.tc-two{grid-template-columns:1fr}}
</style>'''

FCSS = '''.tc[hidden],.tc-none[hidden],.tc-f[hidden]{display:none}.tc-none{margin:0;text-align:center;color:var(--muted2);border-style:dashed}
.tc-fs{padding-top:16px;padding-bottom:0}.tc-f{display:grid;grid-template-columns:auto 1fr 1fr auto;gap:10px 16px;align-items:end;padding:14px 18px}.tc-f [hidden]{display:none}.tc-f h2,.tc-f p{margin:0}.tc-f h2{font-size:18px;grid-row:1;align-self:center}.tc-f p{font-weight:600;font-size:15px;grid-column:1/-1}.tc-f .field select{height:44px}.tc-f .btn{min-height:44px;font-size:15px}
.tc-gh{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin-top:22px;scroll-margin-top:90px}.tc-gh h2{margin:0;font-size:24px}.tc-gh p{margin:0;font-size:15px}.tc-gh a{margin-inline-start:auto;font-size:15px;font-weight:600}.tc-gh+.tc-ps{margin-top:10px}
.tc-ps{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:20px 16px;margin-top:22px}
.tc-p{display:flex;flex-direction:column;min-width:0}.tc-p>h3{margin:0;font-size:19px;line-height:1.4}.tc-p>p.muted{margin:0;font-size:13px;line-height:1.6}
.tc-q{display:inline-block;vertical-align:middle;background:var(--ink);color:var(--surface);border-radius:999px;padding:1px 10px;font-size:12px;font-weight:600;line-height:1.7;white-space:nowrap}.tc-q0{background:var(--accent-soft);color:var(--accent-d)}
.tc-g{flex:1;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:10px;margin-top:10px}.tc-g:not(:has(.tc:not([hidden]))){display:none}
.tc{display:flex;flex-direction:column;min-width:0;padding:14px;gap:8px}.tc-x{display:flex;flex-direction:column;gap:4px;min-width:0}.tc .tc-l{margin:0;flex:1 0 auto;padding:12px;min-height:90px}.tc h4{overflow-wrap:anywhere}
.tc-none{flex:1;margin-top:10px;display:grid;place-content:center}
.tc-0{flex:1;margin-top:10px;overflow:hidden;display:flex;flex-direction:column}.tc-0 img{display:block;width:100%;flex:1 1 150px;height:150px;min-height:110px;object-fit:cover}.tc-0>div{padding:14px 16px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}.tc-0 b{font-size:17px}.tc-0 p{margin:0;font-size:14px;line-height:1.65}.tc-0 .btn{min-height:42px;padding:0 18px;font-size:15px}.tc-0 p[dir]{font-size:13px}
@media(min-width:1181px){
.tc-ps{grid-template-columns:repeat(60,minmax(0,1fr));column-gap:0;margin-inline:auto}.tc-p{grid-column:span var(--d)}.tc-p>h3{align-self:end;font-size:18px}.tc{grid-column:span var(--d)}

.tc-ps{padding-inline:17px}.tc-p{padding-inline:7px}.tc-w .tc-0{flex-direction:row}.tc-w .tc-0 img{flex:0 0 38%;width:38%;height:auto;min-height:0}.tc-w .tc-0>div{flex:1;justify-content:center}
@supports(grid-template-rows:subgrid){.tc-p{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:subgrid;grid-row:span 3;row-gap:0}}
.tc-ps{row-gap:0}.tc-p{margin-bottom:20px}
.tc h4{font-size:17px}.tc p,.tc .tc-i{font-size:14px;line-height:1.65}.tc .tc-en,.tc .tc-s{font-size:13px;padding-top:0}.tc-b{font-size:12px;padding:2px 10px}
.tc-k .tc{flex-direction:row;align-items:center;gap:12px;padding:10px 12px}.tc-k .tc-l{flex:0 0 92px;min-height:64px;height:64px;padding:8px}.tc-k .tc-l img{max-height:48px!important}.tc-k .tc-l b{font-size:14px}.tc-k .tc-x{flex:1;gap:2px}.tc-k h4{font-size:16px}
.tc-k .tc-en,.tc-k.tc-n .tc-t,.tc-c .tc-t,.tc-c .tc-en{display:none}
.tc-c .tc{padding:10px;gap:8px}.tc-c .tc .tc-l{min-height:62px;padding:8px}.tc-c .tc .tc-l img{max-height:44px!important}.tc-c h4{font-size:15.5px}.tc-c .tc-x{gap:2px}.tc-c .tc p,.tc-c .tc .tc-i{font-size:13px;line-height:1.5}.tc-k .tc-t{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.tc-k .tc p,.tc-k .tc .tc-i{font-size:13px;line-height:1.55}}
@media(max-width:1180px){
.tc-ps{gap:16px 10px;margin-top:16px}.tc-p,.tc-0,.tc-1 .tc{grid-column:1/-1}.tc-p.tc-h{grid-column:span 6}.tc-p.tc-z{display:none}.tc{grid-column:span var(--m)}
.tc-p>h3{font-size:16px}.tc-p>p.muted{font-size:12px;line-height:1.5}.tc-q{font-size:11px;padding:0 8px}@supports(grid-template-rows:subgrid){.tc-p.tc-h{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:subgrid;grid-row:span 3;row-gap:0}.tc-h>h3{align-self:end}}.tc-g{gap:8px;margin-top:8px}
.tc{padding:8px;gap:6px}.tc-x{align-items:center;text-align:center;gap:3px}.tc .tc-l{padding:6px;min-height:52px;border-radius:9px}.tc .tc-l img{max-height:40px!important}.tc-h .tc .tc-l img{max-height:62px!important}.tc-l b{font-size:12px}
.tc h4{font-size:13px;line-height:1.4}.tc-b{align-self:center;font-size:10.5px;padding:1px 6px;white-space:nowrap}.tc .tc-en,.tc .tc-t,.tc .tc-i,.tc .tc-s{display:none}
.tc-1 .tc{flex-direction:row;align-items:center;gap:12px}.tc-1 .tc .tc-l{flex:0 0 32%;min-height:74px}.tc-1 .tc .tc-l img{max-height:78px!important}.tc-1 .tc-x{flex:1;align-items:flex-start;text-align:start}.tc-1 .tc-b{align-self:flex-start}.tc-1 h4{font-size:15px}.tc-1 .tc .tc-t{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;font-size:13px;line-height:1.55}
.tc-gh{margin-top:16px}.tc-gh h2{font-size:20px}.tc-gh p{font-size:13px}
.tc-h .tc-0{grid-template-columns:1fr;grid-template-rows:72px 1fr}.tc-h .tc-0>div{align-items:center;text-align:center;justify-content:space-between}.tc-h .tc-0 p{display:none}.tc-h .tc-0 b{font-size:13px;line-height:1.5}
.tc-0{display:grid;grid-template-columns:30% 1fr;margin-top:8px}.tc-0 img{height:100%;min-height:0;max-height:none}.tc-0>div{padding:10px 12px;gap:5px}.tc-0 b{font-size:15px}.tc-0 p{font-size:13px;line-height:1.55}.tc-0 .btn{min-height:38px;font-size:14px}}
@media(max-width:760px){main>.chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}main>.chips .chip{flex:none}main>.wrap:first-child{padding-top:16px!important}main h1{font-size:23px!important}main h1+p{font-size:14px}.tc-fs{padding-top:10px}
.tc-f{grid-template-columns:1fr 1fr;gap:8px 10px;padding:10px 12px}.tc-f h2{font-size:16px;grid-column:1/-1;grid-row:auto}.tc-f .btn{grid-column:1/-1}.tc-f p{font-size:14px}.tc-f .field select{padding:0 8px}main>.sec{margin-top:14px}}
'''  # the filter's part, left out of the company pages
STYLE = STYLE.replace('/*F*/', FCSS)

def page(cc, en):
    d = ('en/' if en else '') + ('' if cc == 'eg' else cc + '/')
    up = '../' * d.count('/')
    t = held(cc, en, T(cc, en)) if HELD[cc] else T(cc, en)
    L = t if en else {k: ([ar(x) for x in v] if isinstance(v, list) else ar(v)) for k, v in t.items()}
    if HELD[cc]: pass  # held() already says how companies get here
    elif added(cc):  # companies added by the site owner: say so instead of claiming the same criteria
        L = dict(L, how=[x.replace('no company paid', 'no construction company paid').replace('ومفيش شركة دفعت', 'ومفيش شركة بناء دفعت')
                          .replace('ولم تدفع أي شركة مقابل', 'ولم تدفع أي شركة بناء مقابل') for x in L['how']])
        if FIT.get(cc): L['how'].append('Finishing companies are added by the site team, described from their own websites.' if en else
                        'شركات التشطيب بيضيفها فريق الموقع، ووصفها من مواقعها.' if cc == 'eg' else 'شركات التشطيب يضيفها فريق الموقع، ووصفها من مواقعها.')
    if any(MORE.get(cc, {}).values()) and not HELD[cc]:
        L['how'].append('Companies in the other sections are added by the site team, described in their own words.' if en else
                        'شركات باقي الأقسام بيضيفها فريق الموقع، ووصفها من كلام الشركات نفسها.' if cc == 'eg' else 'شركات بقية الأقسام يضيفها فريق الموقع، ووصفها من كلام الشركات نفسها.')
    if any(paid(c) for c in added(cc)):  # a paid place is never presented as a recommendation
        L = dict(L, how=L['how'] + ['Cards marked “Ad” are paid places. Payment is not a check or a guarantee of quality.' if en else
                                    'الكروت اللي عليها «إعلان مدفوع» دافعة مقابل مكانها. الدفع مش مراجعة ولا ضمان للجودة.' if cc == 'eg' else 'البطاقات التي تحمل «إعلان مدفوع» مدفوعة المقابل. والدفع ليس مراجعة ولا ضمانًا للجودة.'])
    h = rd(d + 'calculators.html')
    full = t['title'] + (' | Bina Index' if en else ' | مؤشر البناء')
    h = re.sub(r'<title>.*?</title>', '<title>' + esc(full) + '</title>', h, count=1)
    h = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + esc(t['desc']), h, count=1)
    h = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + esc(full), h, count=1)
    h = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m[1] + esc(t['desc']), h, count=1)
    h = re.sub(r'(<meta property="og:image" content=")[^"]*', lambda m: m[1] + B + 'assets/contractors/building.jpg', h, count=1)
    head, rest = h.split('</head>', 1)
    head = re.sub(r'(https://binaindex\.com/(?:en/)?(?:\w\w/)?)calculators"', r'\1' + SLUG + '"', head)
    head = re.sub(r'<link rel="stylesheet" href="[^"]*facade3d\.css[^"]*">\n?', '', head)
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": t['title'], "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": c[en]} for i, c in enumerate([c for rows in [FIT.get(cc, [])] + [MORE.get(cc, {}).get(k, []) for k, _, _ in CATS if k != 'builders'] for c in first(rows)] + DATA[cc]['build'] + first(MORE.get(cc, {}).get('builders', [])))]}
    head += ('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n' if ld['itemListElement'] else '') + STYLE + '\n'
    pre, main, post = re.match(r'(.*?<main id="main">)(.*)(</main>.*)', rest, re.S).groups()
    pre = re.sub(r'(<a class="lang-switch" href="[^"]*)calculators', r'\1' + SLUG, pre)
    on = ' class="active" aria-current="page"'
    pre = pre.replace(on, '')
    if cc == 'eg': pre = pre.replace('<a href="companies">', '<a href="companies" class="active">')
    post = re.sub(r'(<nav class="tabbar".*?)(<a href="calculators") class="active"', r'\1\2', post, count=1, flags=re.S)
    if cc == 'eg': post = re.sub(r'(<nav class="tabbar".*?<a href="companies")', r'\1 class="active"', post, count=1, flags=re.S)
    crumb = re.search(r'<p class="crumb">.*?</p>', main, re.S)[0]
    crumb = re.sub(r' / [^/<]*</p>$', ' / ' + L['crumb'] + '</p>', crumb)
    chips = re.search(r'<nav class="wrap chips".*?</nav>', main, re.S)
    chips = chips[0].replace('class="chip active"', 'class="chip"').replace(' aria-current="page"', '') if chips else ''
    ad = re.search(r'<section[^>]*>\s*<a class="ad-lyne.*?</section>', main, re.S)
    lis = lambda x: '<ul>' + ''.join('<li>%s</li>' % esc(i) for i in x) + '</ul>'
    sec = '<h3>%s</h3><p class="muted">%s</p>%s'
    def invite(kind):  # an empty section: a photo, and how a company gets listed
        w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
        img, ask = {'fit': ('contractors/finishing', w('عندك شركة تشطيب؟', 'هل لديك شركة تشطيب؟', 'Do you run a finishing company?')),
            'build': ('contractors/building', w('عندك شركة مقاولات؟', 'هل لديك شركة مقاولات؟', 'Do you run a construction company?')),
            'elevators': ('contractors/elevators', w('عندك شركة مصاعد؟', 'هل لديك شركة مصاعد؟', 'Do you run an elevator company?')),
            'sanitary': ('materials/sanitary', w('بتبيع أدوات صحية أو سيراميك؟', 'هل تبيع أدوات صحية أو سيراميك؟', 'Do you sell sanitary ware or ceramics?')),
            'electricals': ('materials/electrical', w('بتبيع أدوات كهربا؟', 'هل تبيع مواد كهربائية؟', 'Do you sell electrical supplies?'))}[kind]
        subj = w('إضافة شركة: ', 'إضافة شركة: ', 'Add a company: ') + NAME[cc][en]
        return ('<div class="card tc-0"><img src="%sassets/%s.jpg" alt="" width="600" height="400" loading="lazy"><div><b>%s</b><p>%s</p><a class="btn btn-dark" href="mailto:%s?subject=%s">%s</a><p class="muted2" dir="ltr">%s</p></div></div>' % (
            up, img, ask,
            w('المكان ده مفتوح لشركتك. ابعتلنا الاسم واللوجو والتليفون والصور، وإحنا نضيفها.', 'هذا المكان متاح لشركتك. أرسل الاسم والشعار والهاتف والصور، ونحن نضيفها.', 'This space is open for your company. Send its name, logo, phone number and photos, and we will add it.'),
            MAIL, quote(subj), w('ابعت إيميل', 'أرسل بريدًا', 'Send an email'), MAIL))
    ps = [('fit', sec % (esc(L['h_fit']), esc(L['p_fit0']), cards(FIT[cc], en, t, up, cc) + none(cc, en, 'fit')), len(FIT[cc])) if FIT.get(cc) else ('fit', sec % (esc(L['h_fit']), esc(L['p_fit0']), invite('fit')), 0)]
    def more_(k):
        name, line = next((n, l) for x, n, l in CATS if x == k)
        rows = MORE.get(cc, {}).get(k)
        return [(k, sec % (esc(name[en]), esc(line[2] if en else line[0 if cc == 'eg' else 1]), cards(rows, en, t, up, cc) + none(cc, en, 'more') if rows else invite(k)), len(rows or []))] if rows or k in SHOWN else []
    for k, *_ in CATS:
        if k != 'builders' and k not in SUPPLIERS: ps += more_(k)
    ps += [('build', sec % (esc(L['h_build']), esc(L['p_build']), cards(DATA[cc]['build'], en, t, up, cc) + none(cc, en, 'build') if DATA[cc]['build'] else invite('build')), len(DATA[cc]['build']))] + more_('builders')
    sup = [x for k in SUPPLIERS for x in more_(k)]
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
    group = lambda i, a, b, more='': '<div class="wrap tc-gh" id="%s"><h2>%s</h2><p class="muted">%s</p>%s</div>\n' % (i, a, b, more)
    g1 = group('companies', w('الشركات', 'الشركات', 'Companies'), w('بتنفّذ وتركّب وتصون.', 'تنفّذ وتركّب وتصون.', 'They build, install and maintain.'),
               '<a href="#suppliers">%s ↓</a>' % w('موردين الخامات', 'موردو المواد', 'Material suppliers'))
    g2 = group('suppliers', w('موردين الخامات', 'موردو المواد', 'Material suppliers'), w('بيبيعوا الخامات للشركات والأفراد.', 'يبيعون المواد للشركات والأفراد.', 'They sell materials to companies and individuals.'))
    body = f'''
<div class="wrap" style="padding-top:28px">
{crumb}
<h1 style="margin:0 0 6px;font-size:36px">{esc(L['title'])}</h1>
<p style="margin:0" class="muted">{esc(L['lead'])}</p>
{'<p style="margin:6px 0 0;font-size:14px" class="muted2">%s</p>' % esc(L['upd']) if L['upd'] else ''}
</div>
{chips}
{finder(cc, en) if added(cc) or DATA[cc]['build'] else ''}
{g1}{panels(ps, cc, en)}
{g2}{panels(sup, cc, en)}
<section class="wrap sec tc-two"><div class="card pad"><h2 style="margin:0 0 10px;font-size:20px">{esc(L['h_ask'])}</h2>{lis(L['ask'])}<p style="margin:14px 0 0">{esc(L['tools'])}: <a href="calculators">{esc(L['toolsl'])}</a></p></div>
<div class="card pad"><h2 style="margin:0 0 10px;font-size:20px">{esc(L['h_how'])}</h2>{lis(L['how'])}<p style="margin:14px 0 0">{esc(L['add'])} <a href="{'' if cc == 'eg' else '../'}contact">{esc(L['addl'])}</a></p></div></section>
{ad[0] if ad else ''}

'''
    post = re.sub(r'(<script src="[^"]*assets/app\.js[^"]*"[^>]*></script>)', lambda m: m[1] + '\n<script src="%sassets/contractors-filter.js?v=4"></script>' % up, post, count=1)
    assert 'contractors-filter.js' in post
    wr(d + SLUG + '.html', head + '</head>' + pre + body + post)

    # card on the calculators page
    p = d + 'calculators.html'; h = rd(p)
    h = re.sub(r'<a class="card pad tool-link" href="[^"]*%s".*?</a>' % SLUG, '', h, flags=re.S)
    st = ' style="display:flex;flex-direction:column;gap:6px"' if cc == 'eg' else ''
    b = '<b style="font-size:19px">' if cc == 'eg' else '<b>'
    href = SLUG if cc == 'eg' else '../%s/%s' % (cc, SLUG)
    sub = L['cards'] + (' →' if en and cc != 'eg' else '.' if en else '')
    c = '<a class="card pad tool-link" href="%s"%s><img class="f3-go" src="%sassets/calc/card-contractors.webp" alt="" width="800" height="480" loading="lazy">%s%s</b><span class="muted2">%s</span></a>' % (href, st, up, b, esc(L['card']), esc(sub))
    last = list(re.finditer(r'<a class="card pad tool-link".*?</a>', h, re.S))[-1] if cc != 'eg' else [m for m in re.finditer(r'<a class="card pad tool-link".*?</a>', h, re.S)][-1]
    wr(p, h[:last.end()] + c + h[last.end():])

    # card on the country page
    p = d + ('egypt.html' if cc == 'eg' else 'index.html'); h = rd(p)
    h = re.sub(r'<a class="pick" href="%s">.*?</a>\n' % SLUG, '', h, flags=re.S)
    i = h.index('</nav>', h.index('picks-mat'))
    c = '<a class="pick" href="%s"><img src="%sassets/materials/contractors.jpg" alt="" width="600" height="400" loading="lazy"><b>%s</b><small>%s</small></a>\n' % (SLUG, up, esc(L['pick']), esc(L['picks']))
    wr(p, h[:i] + c + h[i:])
    if cc == 'eg':  # button at the top of the existing brands page
        p = d + 'companies.html'; h = rd(p)
        h = re.sub(r'<p class="tc-link".*?</p>\n', '', h, flags=re.S)
        i = h.index('</div>\n<section', h.index('<main'))
        wr(p, h[:i] + '<p class="tc-link" style="margin:0 0 18px"><a class="btn btn-dark" href="%s">%s</a></p>\n' % (SLUG, esc(L['title'])) + h[i:])

def articles():
    """Long text of every company page: articles/<cc>.txt, blocks "@@ <slug> ar|en", "## " heading, "- " list item, else paragraph."""
    out = {}
    for cc in DATA:
        for b in rd('tools/contractors/articles/%s.txt' % cc).split('@@ ')[1:]:
            k, t = b.split('\n', 1)
            out[tuple(k.split())] = t.strip().split('\n')
    return out
ART = articles()

def article(slug, en, A):
    """[text](page) in the text becomes a link to a page of the same country and language."""
    esc = lambda s: re.sub(r'\[([^\]]+)\]\(([a-z0-9-]+)\)', r'<a href="\2">\1</a>', html.escape(s, quote=True))
    h, li = '', False
    for l in ART[slug, 'en' if en else 'ar']:
        if li and l[:2] != '- ': h += '</ul>'; li = False
        if l[:3] == '## ': h += '<h2>%s</h2>' % esc(A(l[3:]))
        elif l[:2] == '- ':
            if not li: h += '<ul>'; li = True
            h += '<li>%s</li>' % esc(A(l[2:]))
        else: h += '<p>%s</p>' % esc(A(l))
    return '<div class="co-art">%s</div>' % (h + ('</ul>' if li else ''))

def company(cc, en, c):
    """Own page for a company in FIT, made from the finished top-contractors page of the same country and language."""
    na, ne, ba, be, ta, te, src, *more = c
    m = more[0] if more else PROFILES[ne]
    own = bool(more)  # added by the site owner, with the company's own text; the others are written by us
    d = ('en/' if en else '') + ('' if cc == 'eg' else cc + '/')
    up, t = '../' * d.count('/'), held(cc, en, T(cc, en)) if HELD[cc] else T(cc, en)
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
    name = (m['full'] if own else ne) if en else na
    desc = te if en else ta
    full = name + (' | Bina Index' if en else ' | مؤشر البناء')
    A = (lambda x: x) if en else ar
    h = rd(d + SLUG + '.html')
    old = t['title'] + (' | Bina Index' if en else ' | مؤشر البناء')
    head, rest = h.split('</head>', 1)
    head = head.replace(esc(old), esc(full)).replace(esc(t['desc']), esc(desc)).replace('/' + SLUG + '"', '/' + m['slug'] + '"')
    if m['logo']: head = head.replace('assets/contractors/building.jpg', 'assets/contractors/%s-og.jpg' % m['logo'])
    site = (src[0][1] if src else '') if own else m['site']
    phone = '+2' + m['phone'] if own else m['phone']
    ld = {"@context": "https://schema.org", "@type": m.get('schema', "HomeAndConstructionBusiness") if own else "Organization", "name": name}
    if site: ld["url"] = site
    if m['logo']: ld["logo"] = ld["image"] = B + 'assets/contractors/%s-og.jpg' % m['logo']
    if phone: ld["telephone"] = ['+2' + p for p in m['phones']] if m.get('phones') else phone
    if m.get('addr'): ld["address"] = m['addr'][en]
    if m.get('area'): ld["areaServed"] = m['area'][en]
    if own: ld["sameAs"] = [u for _, u in m['links']]
    head = re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "ItemList".*?</script>',
                  lambda _: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', head, flags=re.S)
    pre, main, post = re.match(r'(.*?<main id="main">)(.*)(</main>.*)', rest, re.S).groups()
    post = re.sub(r'\n<script src="[^"]*contractors-filter\.js[^"]*"></script>', '', post)  # list page only
    head = head.replace(FCSS, '')
    pre = re.sub(r'(<a class="lang-switch" href="[^"]*)' + SLUG, r'\1' + m['slug'], pre)
    crumb = re.search(r'<p class="crumb">.*?</p>', main, re.S)[0]
    crumb = re.sub(r' / ([^/<]*)</p>$', lambda x: ' / <a href="%s">%s</a> / %s</p>' % (SLUG, x[1], esc(ne if en else na)), crumb)
    ad = re.search(r'<section[^>]*>\s*<a class="ad-lyne.*?</section>', main, re.S)
    ext = ' target="_blank" rel="%snofollow noopener"' % ('sponsored ' if paid(c) else '')
    h2 = '<h2 style="margin:0 0 10px;font-size:22px">%s</h2>'
    card = '<div class="card pad co-c">%s</div>'
    about = m['about'][en] if own else [m['about'][en]]
    note = (w('النص من الشركة نفسها.', 'النص من الشركة نفسها.', 'The company’s own text, translated.') if own and not site else
            w('النص من موقع الشركة.', 'النص من موقع الشركة.', 'Translated from the company’s website.') if own else
            w('إحنا اللي كتبنا النبذة دي من موقع الشركة والمصادر اللي تحت.', 'كتبنا هذه النبذة اعتمادًا على موقع الشركة والمصادر أدناه.', 'We wrote this from the company’s website and the sources below.')
            if m['site'] and ne != 'Al-Hamad Building Contracting' or own else w('كتبنا النبذة من المصادر اللي تحت.', 'كتبنا هذه النبذة اعتمادًا على المصادر أدناه.', 'We wrote this from the sources below.'))
    if m.get('note'): note = m['note'][en]
    con = []
    if own and not site: con.append('<b>%s:</b> %s' % (w('اسم الشركة', 'اسم الشركة', 'Company'), esc(name)))
    if m.get('area'): con.append('<b>%s:</b> %s' % (w('نطاق الخدمة', 'نطاق الخدمة', 'Service area'), esc(m['area'][en])))
    if m.get('addr'): con.append('<b>%s:</b> %s' % (t['addr'], esc(A(m['addr'][en]))))
    if phone: con.append('<b>%s:</b> <a href="tel:%s" dir="ltr">%s</a>' % (t['tel'], phone, m['phone']))
    out = lambda ls: ' · '.join('<a href="%s"%s>%s</a>' % (esc(u), ext, l) for l, u in ls)
    if m.get('email'): con.append('<b>%s:</b> <a href="mailto:%s" dir="ltr">%s</a>' % (w('الإيميل', 'البريد الإلكتروني', 'Email'), m['email'], m['email']))
    if site: con.append('<b>%s:</b> %s' % (w('الموقع', 'الموقع', 'Website'), out([(t['site'], site)])))
    if own: con.append('<b>%s:</b> %s' % (w('السوشيال ميديا', 'حسابات التواصل', 'Social media'), out(m['links'])))
    con = ''.join('<p>%s</p>' % x for x in con)
    if m.get('wa'): con += '<p style="margin:16px 0 0"><a class="btn btn-dark" href="https://wa.me/%s"%s>%s</a></p>' % (m['wa'], ext, w('كلّم الشركة على واتساب', 'تواصل مع الشركة عبر واتساب', 'Message them on WhatsApp'))
    boxes = [card % (h2 % w('عن الشركة', 'عن الشركة', 'About the company') + ''.join('<p>%s</p>' % esc(A(x)) for x in about) + '<p style="margin:0;font-size:14px" class="muted2">%s</p>' % note)]
    if con: boxes.append(card % (h2 % w('التواصل', 'التواصل', 'Contact') + con))
    if m.get('services'):
        ul = lambda x: '<ul class="co-s">%s</ul>' % ''.join('<li>%s</li>' % esc(A(i)) for i in x)
        boxes += [card % (h2 % esc(A(a)) + ul(b)) for a, b in m['services'][en]]
        boxes.append(card % (h2 % esc(m['points'][en][0]) + ul(m['points'][en][1])))
        boxes.append(card % ''.join(h2 % esc(a) + '<p style="margin-bottom:20px">%s</p>' % esc(A(b)) for a, b in m['says'][en]))
        more_ = '<p style="margin:0;font-size:14px" class="muted2">%s</p>' % w('الخدمات والمميزات فوق مكتوبة بكلام الشركة، وإحنا ماعايناش شغلها.', 'الخدمات والمميزات أعلاه بكلام الشركة، ولم نعاين أعمالها.', 'The services and strengths above are in the company’s own words. We have not inspected its work.')
        srcs = ''
    elif own:
        more_ = '<div class="card pad">%s<ol class="co-s">%s</ol></div>' % (h2 % w('خطوات الشغل عندهم', 'خطوات العمل', 'How they work'), ''.join('<li><b>%s</b><br>%s</li>' % (esc(A(a)), esc(A(b))) for a, b in m['steps'][en]))
        srcs = ''
    else:
        ul = lambda x: '<ul class="co-s">%s</ul>' % ''.join('<li>%s</li>' % esc(A(i)) for i in x[en])
        boxes.append(card % (h2 % w('بتشتغل في إيه', 'مجالات العمل', 'What they do') + ul(m['work'])))
        if m['proj']: boxes.append(card % (h2 % w('من مشروعاتها', 'من مشروعاتها', 'Selected projects') + ul(m['proj'])))
        more_ = ''
        srcs = '<p style="margin:16px 0 0;font-size:14px" class="muted2">%s: %s</p>' % (w('المصادر', 'المصادر', 'Sources'), ' · '.join(
            '<a href="%s"%s>%s</a>' % (esc(u), ext, t['site'] if l == '@site' else esc(l)) for l, u in src + list(m['src'])))
    gal = ''
    def gallery(photos, pre, title, line):
        it = ''.join('<a href="%s" target="_blank" rel="noopener"><img src="%s" alt="%s" width="800" height="480" loading="lazy" decoding="async"><span>%s</span></a>' % (
            up + 'assets/contractors/%s-%s%d.jpg' % (m['logo'], pre, i), up + 'assets/contractors/%s-%s%d-s.jpg' % (m['logo'], pre, i), esc(x[en] + (' | ' + m['full'])), esc(x[en])) for i, x in photos)
        return '<div class="co-galw">' + h2 % title + '<p class="muted2" style="margin:0 0 12px;font-size:14px">%s</p><div class="co-gal"%s>%s</div></div>' % (line, ' style="grid-template-columns:repeat(2,minmax(0,1fr))"' if len(photos) == 4 else '', it)
    work = (w('صور من شغلهم', 'صور من أعمالهم', 'Photos of their work'), w('الصور من صفحة الشركة على %s. دوس على الصورة علشان تكبّرها.', 'الصور من صفحة الشركة على %s. اضغط على الصورة لتكبيرها.', 'Photos from the company’s %s page. Tap a picture to enlarge it.') % m.get('photos_from', ('فيسبوك', 'Facebook'))[en])
    if m.get('done'): gal += gallery(m['done'], 'w', *work)
    if m.get('photos'):
        gal += gallery(m['photos'], '', *(work if m.get('real') else (w('تصميمات من شغلهم', 'من تصاميمهم', 'Designs by the company'),
            w('دي تصميمات من موقع الشركة، مش صور من مواقع اتنفذت. دوس على الصورة علشان تكبّرها.', 'هذه تصاميم من موقع الشركة، وليست صورًا لمواقع منفذة. اضغط على الصورة لتكبيرها.', 'These are designs from the company’s website, not photos of finished sites. Tap a picture to enlarge it.'))))
    badge = '' if own else '<p style="margin:0 0 8px"><span class="tc-b">%s</span></p>' % esc(be if en else ar(ba) if 'ENR' not in ba else ba.replace('2026', '٢٠٢٦').replace(ba.split()[-1], ba.split()[-1].translate(AD)))
    call = '\n<p style="margin:16px 0 0;display:flex;flex-wrap:wrap;gap:10px">%s</p>' % ''.join('<a class="btn btn-dark" href="tel:+2%s">%s&nbsp;<span dir="ltr">%s</span></a>' % (p, w('اتصل', 'اتصل', 'Call'), p) for p in m['phones']) if m.get('phones') else ''
    top = ''
    if m.get('social_top'):  # WhatsApp and social accounts as buttons under the phone numbers
        call += '\n<p style="margin:10px 0 0;display:flex;flex-wrap:wrap;gap:10px">%s</p>' % ''.join('<a class="btn btn-line" href="%s"%s>%s</a>' % (esc(u), ext, l) for l, u in ([(t['wa'], 'https://wa.me/' + m['wa'])] if m.get('wa') else []) + m['links'])
    if m.get('project'):  # one project the page leads with, above the company boxes
        p = m['project']
        top = '\n<section class="wrap sec co-sec">%s<p style="margin:0 0 16px">%s</p><div class="tc-two">%s</div><p style="margin:12px 0 0;font-size:14px" class="muted2">%s</p>%s</section>' % (
            h2 % esc(p['title'][en]), esc(A(p['line'][en])), ''.join(card % ('<h3 style="margin:0 0 10px;font-size:18px">%s</h3>' % esc(a) + ul(b)) for a, b in p['boxes'][en]), esc(p['note'][en]),
            (gallery(p['designs'], 'd', esc(p['dtitle'][en]), esc(p['dline'][en])) if p.get('designs') else '') + gallery(p['photos'], 'p', esc(p['ptitle'][en]), work[1]))
    body = f'''
<div class="wrap" style="padding-top:28px">
{crumb}
{plate(m, up, name, ' co-l', m['full'] if own else ne)}
<h1 style="margin:18px 0 6px;font-size:36px">{esc(name)}</h1>
{badge}<p style="margin:0" class="muted">{esc(A(m["lead"][en] if m.get("lead") else desc))}</p>{call}
</div>{top}
<section class="wrap sec tc-two co-sec">{chr(10).join(boxes)}</section>
<section class="wrap sec co-sec">{more_}{gal}{article(m["slug"], en, A)}{srcs}
<p style="margin:16px 0 0"><a href="{SLUG}">{esc(w('كل شركات التشطيب والبناء', 'كل شركات التشطيب والبناء', 'All finishing and construction companies'))}</a></p></section>
{ad[0] if ad else ''}

'''
    wr(d + m['slug'] + '.html', head + '</head>' + pre + body + post)

def hold():
    """Pages of the held companies: files removed, sitemap rows removed, addresses sent to the country's companies page for now (302)."""
    slug = lambda c: PROFILES[c[1]]['slug']
    row = lambda cc, s, e, ts: '<url><loc>%s%s%s%s</loc><lastmod>%s</lastmod>%s</url>\n' % (B, e, '' if cc == 'eg' else cc + '/', s, ts, ''.join(
        '<xhtml:link rel="alternate" hreflang="%s%s" href="%s%s%s%s"/>' % (l, '' if cc == 'eg' else '-' + cc.upper(), B, x, '' if cc == 'eg' else cc + '/', s) for l, x in (('ar', ''), ('en', 'en/'))))
    rules = ''
    for cc in DATA:
        seg = '' if cc == 'eg' else cc + '/'
        p = 'sitemap-%s.xml' % ('pages' if cc == 'eg' else cc); sm = rd(p)
        for c in HELD[cc]:
            for e in ('', 'en/'):
                if os.path.exists(e + seg + slug(c) + '.html'): os.remove(e + seg + slug(c) + '.html')
                sm = re.sub(r'<url><loc>%s</loc>.*?</url>\n?' % re.escape(B + e + seg + slug(c)), '', sm)
        for c in DATA[cc]['build']:
            for e in ('', 'en/'):
                if '<loc>%s</loc>' % (B + e + seg + slug(c)) not in sm: sm = sm.replace('</urlset>', row(cc, slug(c), e, time.strftime('%Y-%m-%dT%H:%M:%S+00:00', time.gmtime())) + '</urlset>')
        wr(p, sm)
        if HELD[cc]: rules += 'RewriteRule ^((?:en/)?)%s(?:%s)(?:\\.html)?/?$ /$1%s%s [R=302,L]\n' % (seg, '|'.join(slug(c) for c in HELD[cc]), seg, SLUG)
    h = re.sub(r'# HELD COMPANIES.*?# END HELD\n\n', '', rd('.htaccess'), flags=re.S)
    if rules: h = h.replace('# Folder without its slash', '# HELD COMPANIES (written by tools/contractors/build.py): off the site until they give permission, so a temporary redirect.\n' + rules + '# END HELD\n\n# Folder without its slash', 1)
    assert not rules or '# HELD' in h
    wr('.htaccess', h)

def links():
    """Header and footer link on every page (the country picker home page has no country, so footer only)."""
    import glob
    for p in glob.glob('*.html') + glob.glob('??/*.html') + glob.glob('en/??/*.html'):
        h = o = rd(p)
        en, seg = p.startswith('en/'), p.split('/')[-2] if '/' in p else ''
        gulf = seg in DATA
        nav, foot = ('Contractors', 'Finishing and construction companies') if en else ('شركات البناء', 'شركات التشطيب والبناء')
        me = p.endswith('/' + SLUG + '.html') or p == SLUG + '.html'
        m = re.search(r'<nav class="main-nav".*?</nav>', h, re.S)
        if m and '<a href="blog"' in m[0]:
            n = re.sub(r'<a href="%s"[^>]*>.*?</a>\n' % SLUG, '', m[0])
            if me: n = n.replace(' class="active"', '').replace(' aria-current="page"', '')
            n = n.replace('<a href="blog"', '<a href="%s"%s>%s</a>\n<a href="blog"' % (SLUG, ' class="active" aria-current="page"' if me else '', nav), 1)
            n = re.sub('>Brands (&amp;|&) comparisons<', '>Brands<', n)  # keeps the English header on one row
            h = h.replace(m[0], n, 1)
        m = re.search(r'<footer class="site-footer">.*?</footer>', h, re.S)
        if m:
            n = re.sub(r'<a href="%s">.*?</a>' % SLUG, '', m[0])
            assert n.count('<a href="blog">') == 1, p
            h = h.replace(m[0], n.replace('<a href="blog">', '<a href="%s">%s</a><a href="blog">' % (SLUG, foot), 1), 1)
        if h != o: wr(p, h)


check()
urls = []
for cc in DATA:
    for en in (0, 1):
        page(cc, en)
        for c in added(cc) + DATA[cc]['build']: company(cc, en, c)
    seg = '' if cc == 'eg' else cc + '/'
    s = '' if cc == 'eg' else '-' + cc.upper()
    alt = ''.join('<xhtml:link rel="alternate" hreflang="%s%s" href="%s%s%s%s"/>' % (l, s, B, e, seg, SLUG) for l, e in (('ar', ''), ('en', 'en/')))
    urls += ['<url><loc>%s%s%s%s</loc>%s</url>' % (B, e, seg, SLUG, alt) for e in ('', 'en/')]
hold()
links()
subprocess.run([sys.executable, 'tools/seo/schema.py'], check=True)  # breadcrumb data of the rebuilt pages
if len(sys.argv) > 1: wr(sys.argv[1], '\n'.join(urls))
