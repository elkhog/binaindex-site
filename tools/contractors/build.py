#!/usr/bin/env python3
"""Builds the companies section (AR+EN, Egypt + 5 Gulf countries) from data.py and links it from the calculators
and country pages. Addresses (Ahmed, 31 Dec 2026): domain / main section / subsection / page, inside each country's folder:
  /building-companies/   /building-companies/finishing/   /building-companies/finishing/barawy   (/en/sa/building-companies/ ...)
The addresses used before that date (OLD, /company-*) are redirected by the block this script writes in .htaccess. Safe to re-run: python3 tools/contractors/build.py   (run tools from the repo root)"""
import html, json, os, re, subprocess, sys, time
from urllib.parse import quote
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import ALLOWED, CATS, DATA, DME, FIT, HOLD_BUILD, MORE, SHOWN, SUPPLIERS
from profiles import PROFILES
from areas import AREA, LOC, EVERYWHERE
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
B, SLUG, OLD, CHECKED = 'https://binaindex.com/', 'building-companies/', 'top-contractors', ('28 ديسمبر 2026', '28 December 2026')
NAME = {'eg': ('مصر', 'Egypt'), 'sa': ('السعودية', 'Saudi Arabia'), 'ae': ('الإمارات', 'the UAE'), 'kw': ('الكويت', 'Kuwait'), 'qa': ('قطر', 'Qatar'), 'bh': ('البحرين', 'Bahrain')}
esc = lambda s: html.escape(s, quote=True)
AD = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
def ar(s):
    s = re.sub(r'(\d),(\d)', r'\1٬\2', s)
    return re.sub(r'(\d)\.(\d)', r'\1٫\2', s).translate(AD)
HELD = {cc: [c for c in DATA[cc]['build'] if HOLD_BUILD and c[1] not in ALLOWED] for cc in DATA}  # off the site until Ahmed has their permission
for _cc in DATA: DATA[_cc]['build'] = [c for c in DATA[_cc]['build'] if c not in HELD[_cc]]
MAIL = 'contact@binaindex.com'
CHAT = 'https://wa.me/binaindex.mena'  # our own WhatsApp chat (not the channel)
rd = lambda p: open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
FLAT = {}  # finished section pages before put() moved them down: company() starts from these
def fname(slug): return slug + ('index.html' if slug.endswith('/') else '.html')
def put(d, slug, h):
    """Pages are written as if they sat in the country's folder d; here every relative address goes up to match the page's real folder."""
    FLAT[d, slug] = h
    sub = '../' * slug.count('/')
    h = re.sub(r'(\s(?:href|src|data-keep)=")(?![a-z][a-z0-9+.-]*:|[#/])', lambda m: m[1] + sub, h)
    h = re.sub(r'(<html\b[^>]*)>', r'\1 data-sub="%s">' % sub, h, count=1)  # app.js puts it before the links it draws
    os.makedirs(os.path.dirname(d + slug), exist_ok=True)
    wr(d + fname(slug), h)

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
        how=[w('الشركة بتبعت على %s أو على واتساب: الاسم، واللوجو، والتليفون، والعنوان، وصور من شغلها.', 'ترسل الشركة إلى %s أو عبر واتساب: الاسم والشعار والهاتف والعنوان وصورًا من أعمالها.', 'The company sends us, at %s or on WhatsApp, its name, logo, phone number, address and photos of its work.') % MAIL,
             w('فريق الموقع بيعمل للشركة صفحة بالعربي والإنجليزي، ووصفها بيبقى من كلام الشركة نفسها.', 'يُعد فريق الموقع صفحة للشركة بالعربية والإنجليزية، ويكون وصفها بكلام الشركة نفسها.', 'Our team makes the company a page in Arabic and English, described in its own words.'),
             w('الشركات هنا من غير ترتيب، وإحنا ماعايناش شغلها. راجع بنفسك قبل ما تتعاقد.', 'لا ترتيب للشركات هنا، ولم نعاين أعمالها. راجع بنفسك قبل التعاقد.', 'Companies here are not ranked and we have not inspected their work. Do your own checks before you sign.')])
    if any_: t.update(desc=w('شركات تشطيب وتكييف ومصاعد وبناء وموردين خامات في مصر، بالعناوين والأرقام، وتسأل عن إيه قبل ما تمضي مع أي شركة.', 'شركات تشطيب وبناء في %s بعناوينها وأرقامها، وما تسأل عنه قبل التوقيع مع أي شركة.' % n, 'Finishing and building companies in %s with addresses and phone numbers, and what to check before you sign with anyone.' % n),
        lead=w('اختار القسم وشوف الشركات اللي جواه، أو دوس على لوجو الشركة تفتح صفحتها.', 'اختر القسم لعرض شركاته، أو اضغط على شعار الشركة لفتح صفحتها.', 'Choose a category to see its companies, or tap a logo to open that company’s page.'),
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

def finder(cc, en, names):
    """The governorate/city form. Hidden until contractors-filter.js runs; every area is listed, also the ones without companies."""
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
    (la, le), areas = AREA[cc]
    label = le if en else la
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

def none(cc, en):
    return '<p class="card pad tc-none" hidden>%s</p>' % ('No company in this section serves this area yet.' if en else 'مفيش شركات في القسم ده بتخدم المكان ده لسه.' if cc == 'eg' else 'لا توجد شركات في هذا القسم تخدم هذا المكان بعد.')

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
def count(n, cc, en):
    """'3 companies' beside a category name; an empty one says it is open. The filter keeps it right (contractors-filter.js, same words)."""
    eg = cc == 'eg'
    if en: return 'Open for companies' if not n else '1 company' if n == 1 else '%d companies' % n
    return ('متاح لشركتك' if not n else 'شركة واحدة' if n == 1 else ('شركتين' if eg else 'شركتان') if n == 2 else ar('%d %s' % (n, 'شركات' if n <= 10 else 'شركة')))

CSLUG = {k: SLUG + v + '/' for k, v in dict(fit='finishing', hvac='air-conditioning', elevators='elevators', build='construction', builders='local-builders',
    steel='steel', cement='cement', bricks='bricks', aluminium='aluminium', modern='modern-materials', sanitary='sanitary-ceramics', electricals='electrical-supplies', decor='decoration', electrical='electrical-works',
    plumbing='plumbing', insulation='insulation', special='specialists').items()}  # each category's folder
def curl(cc, c):
    """A company's address: its category's folder + its name."""
    m = c[7] if len(c) > 7 else PROFILES[c[1]]
    k = 'fit' if c in FIT.get(cc, []) else next((k for k, r in MORE.get(cc, {}).items() if c in r), 'build')
    return CSLUG[k] + m['slug'].replace('company-', '')
CIMG = dict(fit='contractors/finishing', hvac='materials/ac', elevators='contractors/elevators', build='contractors/building', builders='materials/blocks',
    steel='materials/steel', cement='materials/cement', bricks='materials/brick', aluminium='materials/aluminium', modern='materials/modern', sanitary='materials/sanitary', electricals='materials/electrical')

def cats(cc, en):
    """Every category this country shows, in page order: dict(k, slug, name, line, rows). An empty one is there when it is in SHOWN."""
    t = held(cc, en, T(cc, en)) if HELD[cc] else T(cc, en)
    more = {k: dict(k=k, name=n[en] if cc == 'eg' else n[en].replace('الألومنيوم', 'الألمنيوم'), line=l[2] if en else l[0 if cc == 'eg' else 1], rows=first(MORE.get(cc, {}).get(k, []))) for k, n, l in CATS}
    build = dict(k='build', name=t['h_build'], line=t['p_build'], rows=DATA[cc]['build'])
    out = [dict(k='fit', name=t['h_fit'], line=t['p_fit0'], rows=first(FIT.get(cc, [])))] + [more[k] for k in more if k != 'builders' and k not in SUPPLIERS] + [build, more['builders']] + [more[k] for k in SUPPLIERS]
    return [dict(c, slug=CSLUG[c['k']], img=CIMG.get(c['k'], 'contractors/building')) for c in out if c['rows'] or c['k'] in SHOWN + ['fit', 'build']]

def loc(ne): return 'data-loc="%s"%s' % (' '.join(key(a, ce) for a, _, ce in LOC[ne]), ' data-all' if ne in EVERYWHERE else '')

def grid(cs, cc, en, up):
    """Category cards: picture, name, count, short description and the logos of the companies inside (each logo opens its company).
    --k and --km = cards in this row on a computer and on a phone, so no row is left with a gap."""
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
    ks = [k for k in split(len(cs), 5) for _ in range(k)]
    kms = [2] * len(cs)
    if len(cs) % 2: kms[-1] = 1
    out = ''
    for c, k, km in zip(cs, ks, kms):
        n = len(c['rows']); logos = ''
        for x in c['rows']:
            m = x[7] if len(x) > 7 else PROFILES[x[1]]
            name = x[1] if en else x[0]
            logos += '<a class="tc-lg%s" href="%s" title="%s" %s%s>%s</a>' % (' tc-d' if m.get('dark') or 'steps' in m else '', curl(cc, x), esc(name), loc(x[1]), ' style="background:%s;border-color:%s"' % (m['bg'], m['bg']) if m.get('bg') else '',
                '<img src="%sassets/contractors/%s-logo.png" alt="%s" loading="lazy">' % (up, m['logo'], esc(name)) if m['logo'] else '<b>%s</b>' % esc(name))
        out += ('<article class="card tc-cc%s%s" data-cat style="--k:%d;--km:%d"><img class="tc-ph" src="%sassets/%s.jpg" alt="" width="600" height="400"><div class="tc-cb"><h3><a class="tc-a" href="%s" data-keep="%s">%s</a></h3>'
            '<span class="tc-q%s">%s</span><p>%s</p>%s<span class="tc-go" aria-hidden="true">%s %s</span></div></article>\n') % (
            ' tc-w' if k < 3 else '', ' tc-1' if km == 1 else '', k, km, up, c['img'], c['slug'], c['slug'], esc(c['name']), '' if n else ' tc-q0', count(n, cc, en), esc(c['line']),
            '<div class="tc-lgs">%s<span class="tc-mr" hidden></span></div>' % logos if n else '', w('شوف الشركات', 'عرض الشركات', 'See companies') if n else w('ضيف شركتك', 'أضف شركتك', 'Add your company'), '→' if en else '←')
    return '<div class="wrap tc-cs">\n' + out + '</div>'

def invite(c, cc, en, up):
    """How a company gets listed in this category."""
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
    ask = {'fit': w('عندك شركة تشطيب؟', 'هل لديك شركة تشطيب؟', 'Do you run a finishing company?'), 'hvac': w('عندك شركة تكييف أو فلاتر مياه؟', 'هل لديك شركة تكييف أو فلاتر مياه؟', 'Do you run an air conditioning or water filter company?'),
        'elevators': w('عندك شركة مصاعد؟', 'هل لديك شركة مصاعد؟', 'Do you run an elevator company?'), 'sanitary': w('بتبيع أدوات صحية أو سيراميك؟', 'هل تبيع أدوات صحية أو سيراميك؟', 'Do you sell sanitary ware or ceramics?'),
        'steel': w('بتبيع حديد تسليح؟', 'هل تبيع حديد التسليح؟', 'Do you sell reinforcing steel?'), 'cement': w('بتبيع أسمنت؟', 'هل تبيع الأسمنت؟', 'Do you sell cement?'),
        'bricks': w('بتبيع طوب أو بلوك؟', 'هل تبيع الطوب أو البلوك؟', 'Do you sell bricks or blocks?'), 'aluminium': w('بتبيع قطاعات ألومنيوم؟', 'هل تبيع قطاعات الألمنيوم؟', 'Do you sell aluminium sections?'), 'modern': w('بتبيع مواد بناء حديثة؟', 'هل تبيع مواد بناء حديثة؟', 'Do you sell modern building materials?'),
        'electricals': w('بتبيع أدوات كهربا؟', 'هل تبيع مواد كهربائية؟', 'Do you sell electrical supplies?')}.get(c['k'], w('عندك شركة مقاولات؟', 'هل لديك شركة مقاولات؟', 'Do you run a construction company?') if c['k'] in ('build', 'builders') else w('عندك شركة في المجال ده؟', 'هل لديك شركة في هذا المجال؟', 'Do you run a company in this field?'))
    subj = w('إضافة شركة: ', 'إضافة شركة: ', 'Add a company: ') + c['name'] + ' - ' + NAME[cc][en]
    return '<div class="card tc-0">%s<div><b>%s</b><p>%s</p><p class="tc-ask"><a class="btn btn-green" href="%s" target="_blank" rel="noopener">%s</a><a class="btn btn-dark" href="mailto:%s?subject=%s">%s</a></p><p class="muted2" dir="ltr">%s</p></div></div>' % (
        '' if c['rows'] else '<img src="%sassets/%s.jpg" alt="" width="600" height="400">' % (up, c['img']), ask,
        w('المكان ده مفتوح لشركتك. ابعتلنا الاسم واللوجو والتليفون والصور، وإحنا نضيفها.', 'هذا المكان متاح لشركتك. أرسل الاسم والشعار والهاتف والصور، ونحن نضيفها.', 'This space is open for your company. Send its name, logo, phone number and photos, and we will add it.'),
        CHAT, w('كلمنا واتساب', 'راسلنا عبر واتساب', 'Chat on WhatsApp'), MAIL, quote(subj), w('ابعت إيميل', 'أرسل بريدًا', 'Send an email'), MAIL)

def cards(rows, en, t, up='', cc=''):
    out = []
    ks = [k for k in split(len(rows), 3) for _ in range(k)]
    for row in first(rows):
        na, ne, ba, be, ta, te, src, *more = row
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
            title = '<a class="tc-a" href="%s">%s</a>' % (curl(cc, row), title)
        info = place(cc, en, ne) + info
        out.append('<article class="card tc" style="--k:%d" ' % ks[len(out)] + loc(ne) + '>%s<div class="tc-x">%s<span class="tc-b">%s</span><h4>%s</h4>%s<p class="tc-t">%s</p>%s<p class="tc-s">%s: %s</p></div></article>'
                   % (logo, '<span class="tc-b">%s</span>' % ('Ad' if en else 'إعلان مدفوع') if ad else '', esc(be if en else ar(ba) if 'ENR' not in ba else ba.replace('2026', '٢٠٢٦').replace(ba.split()[-1], ba.split()[-1].translate(AD))), title,
                      '<p class="tc-en" lang="en" dir="ltr">%s</p>' % esc(sub) if sub else '', esc(te if en else ar(ta)), info, t['links'] if more else t['src'], links))
    return '<div class="tc-cs tc-g">' + ''.join(out) + '</div>'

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

FCSS = '''[data-loc][hidden],.tc-none[hidden],.tc-f[hidden],.tc-mr[hidden]{display:none}.tc-none{margin:0;text-align:center;color:var(--muted2);border-style:dashed}
.tc-fs{padding-top:16px;padding-bottom:0}.tc-f{display:grid;grid-template-columns:auto 1fr 1fr auto;gap:10px 16px;align-items:end;padding:14px 18px}.tc-f [hidden]{display:none}.tc-f h2,.tc-f p{margin:0}.tc-f h2{font-size:18px;grid-row:1;align-self:center}.tc-f p{font-weight:600;font-size:15px;grid-column:1/-1}.tc-f .field select{height:44px}.tc-f .btn{min-height:44px;font-size:15px}.tc-gh{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin-top:22px;scroll-margin-top:90px}.tc-gh h2{margin:0;font-size:24px}.tc-gh p{margin:0;font-size:15px}.tc-gh a{margin-inline-start:auto;font-size:15px;font-weight:600}
.tc-q{display:inline-block;align-self:flex-start;background:var(--ink);color:var(--surface);border-radius:999px;padding:1px 10px;font-size:12px;font-weight:600;line-height:1.7;white-space:nowrap}.tc-q0{background:var(--accent-soft);color:var(--accent-d)}
.tc-cs{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;--g:14px}.tc-cs>.card{box-sizing:border-box;min-width:0;width:calc((100% - (var(--k) - 1)*var(--g))/var(--k))}
.tc-cc{position:relative;overflow:hidden;display:flex;flex-direction:column}.tc-cc:hover{border-color:var(--accent-d)}.tc-ph{display:block;width:100%;height:150px;object-fit:cover}
.tc-cb{flex:1;display:flex;flex-direction:column;gap:6px;padding:12px 14px 14px;min-width:0}.tc-cb h3{margin:0;font-size:17px;line-height:1.45}.tc-cb p{margin:0;font-size:14px;line-height:1.6;color:var(--muted)}
.tc-go{margin-top:auto;padding-top:4px;color:var(--accent-d);font-weight:600;font-size:14px}.tc-lgs{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.tc-lg,.tc-mr{position:relative;z-index:1;box-sizing:border-box;flex:0 1 92px;height:50px;padding:5px 8px;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid var(--line);border-radius:9px;text-decoration:none}.tc-lg img{display:block;max-width:100%;max-height:100%;object-fit:contain}.tc-lg b{font-size:10px;line-height:1.3;color:#1c1f26;text-align:center;overflow:hidden}.tc-lg.tc-d{background:#1c1f26;border-color:#1c1f26}.tc-lg:hover{border-color:var(--accent-d)}.tc-mr{flex:0 0 46px;background:var(--soft);color:var(--ink);font-weight:600;font-size:14px}.tc-lg.tc-hid{display:none}
.tc{display:flex;flex-direction:column;padding:16px;gap:10px}.tc-x{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}.tc .tc-l{margin:0;padding:14px;min-height:120px}.tc h4{overflow-wrap:anywhere}.tc p,.tc .tc-i{font-size:15px;line-height:1.7}
.tc-0{overflow:hidden;display:flex}.tc-0 img{display:block;flex:0 0 36%;width:36%;min-height:230px;object-fit:cover}.tc-0>div{flex:1;padding:18px 22px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;justify-content:center}.tc-0 b{font-size:19px}.tc-0 p{margin:0;line-height:1.65}.tc-0 p[dir]{font-size:14px}.tc-0 .tc-ask{display:flex;flex-wrap:wrap;gap:10px}.tc-ask .btn{text-align:center}
.tc-ot{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.tc-ot .chip{display:inline-flex;align-items:center;text-decoration:none}
@media(min-width:761px){.tc-w{flex-direction:row}.tc-w .tc-ph{flex:0 0 40%;width:40%;height:auto;min-height:180px}.tc[style*="--k:1"]{flex-direction:row;gap:22px;align-items:stretch}.tc[style*="--k:1"] .tc-l{flex:0 0 34%}.tc-w .tc-cb{justify-content:center}.tc-w .tc-go{margin-top:0}}
@media(min-width:761px) and (max-width:1100px){.tc-cc:not(.tc-w){--k:3!important;flex-grow:1}}
@media(max-width:760px){.tc-cs{gap:10px;--g:10px;margin-top:8px}.tc-cs>.tc-cc{width:calc((100% - (var(--km) - 1)*10px)/var(--km))}.tc-cs>.tc{width:100%}
.tc-gh{margin-top:16px}.tc-gh h2{font-size:20px}.tc-gh p{font-size:13px}.tc-ph{height:84px}.tc-cb{padding:8px 10px 10px;gap:4px}.tc-cb h3{font-size:14px}.tc-cb p{font-size:12px;line-height:1.5}.tc-q{font-size:11px;padding:0 8px}.tc-go{font-size:12.5px}
.tc-lg{flex:0 1 74px;height:40px;padding:4px 6px}.tc-mr{flex-basis:38px;height:40px}.tc-cc.tc-1{flex-direction:row}.tc-cc.tc-1 .tc-ph{flex:0 0 34%;width:34%;height:auto}
.tc{flex-direction:row;padding:10px;gap:12px;align-items:flex-start}.tc .tc-l{flex:0 0 30%;padding:8px;min-height:84px}.tc .tc-l img{max-height:84px!important}.tc-x{gap:3px}.tc h4{font-size:16px}.tc p,.tc .tc-i{font-size:13px;line-height:1.55}.tc-b{font-size:11px;padding:1px 8px}.tc .tc-en{font-size:12px}.tc .tc-s{font-size:12px;padding-top:2px}
.tc-0 img{flex-basis:32%;width:32%;min-height:0}.tc-0>div{padding:12px 14px;gap:6px}.tc-0 b{font-size:16px}.tc-0 p{font-size:13.5px}.tc-0 .btn{min-height:40px;font-size:15px}
main>.chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}main>.chips .chip{flex:none}main>.wrap:first-child{padding-top:16px!important}main h1{font-size:23px!important}main h1+p{font-size:14px}.tc-fs{padding-top:10px}
.tc-f{grid-template-columns:1fr 1fr;gap:8px 10px;padding:10px 12px}.tc-f h2{font-size:16px;grid-column:1/-1;grid-row:auto}.tc-f .btn{grid-column:1/-1}.tc-f p{font-size:14px}.tc-f .field select{padding:0 8px}main>.sec{margin-top:14px}}
'''  # the filter's part, left out of the company pages
STYLE = STYLE.replace('/*F*/', FCSS)

def page(cc, en, cat=None):
    """/top-contractors: the category cards. With cat: that category's own page, with its companies (or the invitation, kept out of search)."""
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
    w = (lambda a, g, x: x) if en else (lambda a, g, x: a if cc == 'eg' else g)
    A = (lambda x: x) if en else ar
    cs = cats(cc, en); slug = cat['slug'] if cat else SLUG
    if cat:
        ttl = '%s %s %s' % (cat['name'], 'in' if en else 'في', NAME[cc][en])
        if cat['k'] in SUPPLIERS: ttl = w('موردين ', 'موردو ', 'Suppliers of ') + (ttl[0].lower() + ttl[1:] if en else ttl)  # not to be taken for the price pages
        t = dict(t, title=ttl, desc='%s: %s %s' % (ttl, cat['line'], w('شوف العناوين والأرقام.', 'العناوين وأرقام الهواتف.', 'See addresses and phone numbers.') if cat['rows'] else w('ضيف شركتك.', 'أضف شركتك.', 'Add your company.')))
    h = rd(d + 'calculators.html')
    full = t['title'] + (' | Bina Index' if en else ' | مؤشر البناء')
    h = re.sub(r'<title>.*?</title>', '<title>' + esc(full) + '</title>', h, count=1)
    h = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + esc(t['desc']), h, count=1)
    h = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + esc(full), h, count=1)
    h = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m[1] + esc(t['desc']), h, count=1)
    h = re.sub(r'(<meta property="og:image" content=")[^"]*', lambda m: m[1] + B + 'assets/%s.jpg' % (cat['img'] if cat else 'contractors/building'), h, count=1)
    head, rest = h.split('</head>', 1)
    head = re.sub(r'(https://binaindex\.com/(?:en/)?(?:\w\w/)?)calculators"', r'\1' + slug + '"', head)
    head = re.sub(r'<link rel="stylesheet" href="[^"]*facade3d\.css[^"]*">\n?', '', head)
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": t['title'], "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": c[en],
        "url": '%s%s%s' % (B, d, curl(cc, c))} for i, c in enumerate(r for x in ([cat] if cat else cs) for r in x['rows'])]}
    if cat and not cat['rows']: head = head.replace('<title>', '<meta name="robots" content="noindex, follow">\n<title>', 1)  # nothing in it yet
    head += ('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n' if ld['itemListElement'] else '') + STYLE + '\n'
    pre, main, post = re.match(r'(.*?<main id="main">)(.*)(</main>.*)', rest, re.S).groups()
    pre = re.sub(r'(<a class="lang-switch" href="[^"]*)calculators', r'\1' + slug, pre)
    on = ' class="active" aria-current="page"'
    pre = pre.replace(on, '')
    pre = pre.replace(' class="active"', '')
    pre = pre.replace('<a href="%s">' % SLUG, '<a href="%s" class="active"%s>' % (SLUG, '' if cat else ' aria-current="page"'), 1)
    post = re.sub(r'(<nav class="tabbar".*?)(<a href="calculators") class="active"', r'\1\2', post, count=1, flags=re.S)
    if cc == 'eg': post = re.sub(r'(<nav class="tabbar".*?<a href="companies")', r'\1 class="active"', post, count=1, flags=re.S)
    crumb = re.search(r'<p class="crumb">.*?</p>', main, re.S)[0]
    crumb = re.sub(r' / [^/<]*</p>$', ' / ' + ('<a href="%s" data-keep="%s">%s</a> / %s' % (SLUG, SLUG, L['crumb'], esc(cat['name'])) if cat else L['crumb']) + '</p>', crumb)
    chips = re.search(r'<nav class="wrap chips".*?</nav>', main, re.S)
    chips = chips[0].replace('class="chip active"', 'class="chip"').replace(' aria-current="page"', '') if chips else ''
    ad = re.search(r'<section[^>]*>\s*<a class="ad-lyne.*?</section>', main, re.S)
    lis = lambda x: '<ul>' + ''.join('<li>%s</li>' % esc(i) for i in x) + '</ul>'
    names = [r[1] for x in ([cat] if cat else cs) for r in x['rows']]
    find = finder(cc, en, names) if names else ''
    if cat:
        n = len(cat['rows'])
        lst = cards(cat['rows'], en, t, up, cc) + none(cc, en) if n else ''
        others = ''.join('<a class="chip" href="%s" data-keep="%s">%s</a>' % (c['slug'], c['slug'], esc(c['name'])) for c in cs if c['k'] != cat['k'])
        top = '<p style="margin:0" class="muted">%s</p>\n<p style="margin:8px 0 0"><span class="tc-q%s">%s</span></p>' % (esc(cat['line']), '' if n else ' tc-q0', count(n, cc, en))
        mid = '%s\n<section class="wrap sec" data-cat>%s</section>\n<section class="wrap sec">%s</section>\n<section class="wrap sec"><h2 style="margin:0;font-size:20px">%s</h2><div class="tc-ot">%s</div></section>' % (
            find, lst, invite(cat, cc, en, up), w('أقسام تانية', 'أقسام أخرى', 'Other categories'), others)
        if not n: mid = mid.replace('\n<section class="wrap sec" data-cat></section>', '')
    else:
        group = lambda i, a, b, more='': '<div class="wrap tc-gh" id="%s"><h2>%s</h2><p class="muted">%s</p>%s</div>\n' % (i, a, b, more)
        sup = w('موردين الخامات', 'موردو المواد', 'Material suppliers')
        top = '<p style="margin:0" class="muted">%s</p>' % esc(L['lead']) + ('\n<p style="margin:6px 0 0;font-size:14px" class="muted2">%s</p>' % esc(L['upd']) if L['upd'] else '')
        mid = '\n'.join([chips, find, group('companies', w('الشركات', 'الشركات', 'Companies'), w('بتنفّذ وتركّب وتصون.', 'تنفّذ وتركّب وتصون.', 'They build, install and maintain.'), '<a href="#suppliers">%s ↓</a>' % sup)
            + grid([c for c in cs if c['k'] not in SUPPLIERS], cc, en, up), group('suppliers', sup, w('بيبيعوا الخامات للشركات والأفراد.', 'يبيعون المواد للشركات والأفراد.', 'They sell materials to companies and individuals.'))
            + grid([c for c in cs if c['k'] in SUPPLIERS], cc, en, up)])
    body = f'''
<div class="wrap" style="padding-top:28px">
{crumb}
<h1 style="margin:0 0 6px;font-size:36px">{esc(t['title'] if cat else L['title'])}</h1>
{top}
</div>
{mid}
<section class="wrap sec tc-two"><div class="card pad"><h2 style="margin:0 0 10px;font-size:20px">{esc(L['h_ask'])}</h2>{lis(L['ask'])}<p style="margin:14px 0 0">{esc(L['tools'])}: <a href="calculators">{esc(L['toolsl'])}</a></p></div>
<div class="card pad"><h2 style="margin:0 0 10px;font-size:20px">{esc(L['h_how'])}</h2>{lis(L['how'])}<p style="margin:14px 0 0">{esc(L['add'])} <a href="{'' if cc == 'eg' else '../'}contact">{esc(L['addl'])}</a></p></div></section>
{ad[0] if ad else ''}

'''
    post = re.sub(r'(<script src="[^"]*assets/app\.js[^"]*"[^>]*></script>)', lambda m: m[1] + '\n<script src="%sassets/contractors-filter.js?v=5"></script>' % up, post, count=1)
    assert 'contractors-filter.js' in post
    put(d, slug, head + '</head>' + pre + body + post)
    if cat: return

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
    me, h = curl(cc, c), FLAT[d, SLUG]
    old = t['title'] + (' | Bina Index' if en else ' | مؤشر البناء')
    head, rest = h.split('</head>', 1)
    head = head.replace(esc(old), esc(full)).replace(esc(t['desc']), esc(desc)).replace('/' + SLUG + '"', '/' + me + '"')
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
    pre = pre.replace(' aria-current="page"', '')
    pre = re.sub(r'(<a class="lang-switch" href="[^"]*)' + SLUG, r'\1' + me, pre)
    own_cat = next(x for x in cats(cc, en) if any(r[1] == ne for r in x['rows']))
    crumb = re.search(r'<p class="crumb">.*?</p>', main, re.S)[0]
    crumb = re.sub(r' / ([^/<]*)</p>$', lambda x: ' / <a href="%s">%s</a> / <a href="%s">%s</a> / %s</p>' % (SLUG, x[1], own_cat['slug'], esc(own_cat['name']), esc(ne if en else na)), crumb)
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
    put(d, me, head + '</head>' + pre + body + post)

STRAY = {'finishing-companies': 'fit', 'ac-companies': 'hvac', 'local-builders': 'builders'}  # listed in the sitemap by mistake on 31 Dec 2026, never pages

def hold():
    """Sitemap rows for every page that has something in it, held companies' pages removed, and the redirects from the old addresses."""
    old = lambda c: (c[7] if len(c) > 7 else PROFILES[c[1]])['slug']
    row = lambda cc, s, e, ts: '<url><loc>%s%s%s%s</loc><lastmod>%s</lastmod>%s</url>\n' % (B, e, '' if cc == 'eg' else cc + '/', s, ts, ''.join(
        '<xhtml:link rel="alternate" hreflang="%s%s" href="%s%s%s%s"/>' % (l, '' if cc == 'eg' else '-' + cc.upper(), B, x, '' if cc == 'eg' else cc + '/', s) for l, x in (('ar', ''), ('en', 'en/'))))
    now = time.strftime('%Y-%m-%dT%H:%M:%S+00:00', time.gmtime())
    moved = 'RewriteRule ^((?:en/)?(?:(?:%s)/)?)%s(?:\\.html)?/?$ /$1%s [R=301,L]\n' % ('|'.join(c for c in DATA if c != 'eg'), OLD, SLUG)
    for k, v in STRAY.items(): moved += 'RewriteRule ^((?:en/)?)%s(?:\\.html)?/?$ /$1%s [R=301,L]\n' % (k, CSLUG[v])
    off = ''
    for cc in DATA:
        seg = '' if cc == 'eg' else cc + '/'
        p = 'sitemap-%s.xml' % ('pages' if cc == 'eg' else cc); sm = rd(p)
        live = added(cc) + DATA[cc]['build']
        want = [SLUG] + [x['slug'] for x in cats(cc, 0) if x['rows']] + [curl(cc, c) for c in live]
        files = {fname(x) for x in want + [x['slug'] for x in cats(cc, 0)]}
        for e in ('', 'en/'):
            for r, _, fs in os.walk(e + seg + SLUG):  # pages of held companies and of categories no longer shown
                for f in fs:
                    if os.path.relpath(os.path.join(r, f), e + seg or '.') not in files: os.remove(os.path.join(r, f))
            sm = re.sub(r'<url><loc>%s(?:%s|company-|(?:%s)<)[^<]*(?:</loc>|/loc>).*?</url>\n?' % (re.escape(B + e + seg), OLD, '|'.join(STRAY)), '', sm)
            sm = re.sub(r'<url><loc>%s(%s[^<]*)</loc>.*?</url>\n?' % (re.escape(B + e + seg), SLUG), lambda m: m[0] if m[1] in want else '', sm)
            for u in want:
                if '<loc>%s</loc>' % (B + e + seg + u) not in sm: sm = sm.replace('</urlset>', row(cc, u, e, now) + '</urlset>')
        wr(p, sm)
        for c in live: moved += 'RewriteRule ^((?:en/)?)%s%s(?:\\.html)?/?$ /$1%s%s [R=301,L]\n' % (seg, old(c), seg, curl(cc, c))
        if HELD[cc]: off += 'RewriteRule ^((?:en/)?)%s(?:%s)(?:\\.html)?/?$ /$1%s%s [R=302,L]\n' % (seg, '|'.join(old(c) for c in HELD[cc]), seg, CSLUG['build'])
    h = re.sub(r'# HELD COMPANIES.*?# END HELD\n\n|# COMPANIES SECTION.*?# END COMPANIES\n\n', '', rd('.htaccess'), flags=re.S)
    new = '# COMPANIES SECTION (written by tools/contractors/build.py): addresses used before 31 Dec 2026.\n' + moved
    if off: new += '# Companies off the site until they give permission, so a temporary redirect.\n' + off
    assert '# Folder without its slash' in h
    wr('.htaccess', h.replace('# Folder without its slash', new + '# END COMPANIES\n\n# Folder without its slash', 1))

def links():
    """Header and footer link on every page (the country picker home page has no country, so footer only)."""
    import glob
    for p in glob.glob('*.html') + glob.glob('??/*.html') + glob.glob('en/??/*.html'):
        h = o = rd(p)
        h = re.sub(r'(href="(?:[^":]*/)?)%s(["?#])' % OLD, r'\1%s\2' % SLUG, h)  # a page copied from an old one
        en, seg = p.startswith('en/'), p.split('/')[-2] if '/' in p else ''
        gulf = seg in DATA
        nav, foot = ('Contractors', 'Finishing and construction companies') if en else ('شركات البناء', 'شركات التشطيب والبناء')
        m = re.search(r'<nav class="main-nav".*?</nav>', h, re.S)
        if m and '<a href="blog"' in m[0]:
            n = re.sub(r'<a href="%s"[^>]*>.*?</a>\n' % SLUG, '', m[0])
            n = n.replace('<a href="blog"', '<a href="%s">%s</a>\n<a href="blog"' % (SLUG, nav), 1)
            n = re.sub('>Brands (&amp;|&) comparisons<', '>Brands<', n)  # keeps the English header on one row
            h = h.replace(m[0], n, 1)
        m = re.search(r'<footer class="site-footer">.*?</footer>', h, re.S)
        if m:
            n = re.sub(r'<a href="%s">.*?</a>' % SLUG, '', m[0])
            assert n.count('<a href="blog">') == 1, p
            h = h.replace(m[0], n.replace('<a href="blog">', '<a href="%s">%s</a><a href="blog">' % (SLUG, foot), 1), 1)
        if h != o: wr(p, h)


check()
links()  # first: the section's pages are made from calculators.html and take its header and footer
urls = []
for cc in DATA:
    for en in (0, 1):
        page(cc, en)
        for c in cats(cc, en): page(cc, en, c)
        for c in added(cc) + DATA[cc]['build']: company(cc, en, c)
    seg = '' if cc == 'eg' else cc + '/'
    s = '' if cc == 'eg' else '-' + cc.upper()
    alt = ''.join('<xhtml:link rel="alternate" hreflang="%s%s" href="%s%s%s%s"/>' % (l, s, B, e, seg, SLUG) for l, e in (('ar', ''), ('en', 'en/')))
    urls += ['<url><loc>%s%s%s%s</loc>%s</url>' % (B, e, seg, SLUG, alt) for e in ('', 'en/')]
hold()
subprocess.run([sys.executable, 'tools/seo/schema.py'], check=True)  # breadcrumb data of the rebuilt pages
if len(sys.argv) > 1: wr(sys.argv[1], '\n'.join(urls))
