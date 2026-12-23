"""Puts the picture card above the calculators. python tools/calcpic/pages.py house [finish rebar cement alu cost] from the repo root; safe to run again."""
import re, sys, os
V = '20261223p3'
# kind: (page, form selector, first picture, options row, bare button, replay button)
K = dict(house=('calculator-house', 'form[data-calc="house"]', 'house-3-hashemi', 1, 1, 1), facade=('calculator-facade', 'form[data-calc="facade"]', 'facade-4-paint', 1, 1, 1), finish=('calculator-finishing', 'form[data-calc="finish"]', 'room-mid', 1, 1, 0), rebar=('calculator-rebar-weight', 'form[data-calc="rebar"]', 'rebar-12-50', 0, 0, 0),
         cement=('calculator-cement-bags', 'form[data-calc="cement"]', 'cement-100', 0, 0, 0), alu=('calculator-aluminium', 'form[data-alu]', 'alu-square-2', 0, 0, 0), cost=('calculator-cost', 'form[data-gulf-cost]', 'cost', 0, 0, 0))
# texts: Egyptian, Modern Standard (Gulf), English: heading, line under it, note
T = dict(
    house=(('شوف بيتك وهو بيتبني', 'البيت بيتبني قدامك بعدد الأدوار اللي بتكتبه، وبالخامة اللي تختارها.', 'صورة تخيّلية للتوضيح، ومساحة بيتك وتصميمه هيختلفوا. السعر تحت لحد الطوب الأحمر بس، وتشطيب الواجهة احسبه من <a href="calculator-facade">حاسبة الواجهات</a>.'), None,
           ('Watch your house being built', 'The house is built in front of you with the number of floors you enter and the finish you choose.', 'An imagined picture; the size and design of your house will differ. The price below covers the house up to bare brick only; use the <a href="calculator-facade">facade calculator</a> for the finish.')),
    facade=(('شوف واجهتك قبل ما تشطبها', 'نفس العمارة على الطوب وبعد المحارة وبعد التشطيب، بعدد الأدوار والخامة اللي بتختارهم.', 'صورة تخيّلية للتوضيح. عرض واجهتك وتصميمها هيختلفوا، ودرجة الخامة الحقيقية بتختلف حسب المورد.'), None,
            ('See your facade before you finish it', 'The same building in bare brick, plastered and finished, with the floors and material you choose.', 'An imagined picture. The width and design of your facade will differ, and the real shade of the material depends on the supplier.')),
    finish=(('شوف شقتك بعد التشطيب', 'نفس الريسبشن بمستوى التشطيب اللي تختاره.', 'صورة تخيّلية للتوضيح. الفرش والنجف والستاير مش داخلين في السعر، والخامات بتختلف حسب اختيارك.'), None,
            ('See your apartment finished', 'The same living room at the finishing level you choose.', 'An imagined picture. Furniture, chandeliers and curtains are not in the price, and materials depend on your choice.')),
    rebar=(('شكل الحديد اللي بتحسبه', 'الأسياخ بالقطر والعدد اللي بتكتبهم.', 'صورة تخيّلية للتوضيح.'), ('شكل الحديد الذي تحسبه', 'الأسياخ بالقطر والعدد اللذين تدخلهما.', 'صورة تخيّلية للتوضيح.'), ('The bars you are working out', 'Bars in the size and number you enter.', 'An imagined picture.')),
    cement=(('شكل الكمية اللي بتحسبها', 'رصّة الشكاير بالكمية اللي بتكتبها.', 'صورة تخيّلية للتوضيح.'), ('شكل الكمية التي تحسبها', 'الأكياس المرصوصة بالكمية التي تدخلها.', 'صورة تخيّلية للتوضيح.'), ('The quantity you are working out', 'Stacked bags for the quantity you enter.', 'An imagined picture.')),
    alu=(('شكل الشباك اللي بتحسبه', 'الشباك أو الباب حسب المقاس وعدد الضلف.', 'صورة تخيّلية للتوضيح، والقطاع واللون بيختلفوا حسب المصنع.'), ('شكل النافذة التي تحسبها', 'النافذة أو الباب حسب المقاس وعدد الدرف.', 'صورة تخيّلية للتوضيح، ويختلف القطاع واللون حسب المصنع.'), ('The window you are working out', 'A window or door for the size and number of sashes you enter.', 'An imagined picture; the profile and colour depend on the factory.')),
    cost=(None, ('المواد التي تحسب تكلفتها', 'مواد البناء الأساسية كما تصل إلى موقعك.', 'صورة تخيّلية للتوضيح، ولا تمثّل الكميات التي تدخلها.'), ('The materials you are pricing', 'The main building materials as they reach your site.', 'An imagined picture; it does not show the quantities you enter.')))
for k in sys.argv[1:]:
    page, form, first, opt, bare, again = K[k]
    for d in ['', 'en/'] + [x + c + '/' for c in ('sa', 'ae', 'kw', 'qa', 'bh') for x in ('', 'en/')]:
        f = d + page + '.html'
        if not os.path.exists(f): continue
        en, gulf = d.startswith('en/'), d not in ('', 'en/'); t = T[k][2 if en else 1 if gulf else 0]; pre = '../' * d.count('/'); h = open(f, encoding='utf-8').read()
        L = lambda a, e: e if en else a
        btn = (f'<button type="button" data-pic-bare aria-pressed="false">{L("على الطوب", "Bare brick")}</button>' if bare else '') + (f'<button type="button" data-pic-replay>{L("شغّل من الأول", "Play again")}</button>' if again else '')
        sec = f'''<section class="wrap" id="{k}-preview" style="padding-top:22px{"" if opt else ";max-width:900px;margin-inline:auto"}">
<div class="card f3 pic" data-pic="{k}" data-form='{form}'>
<div class="f3-head"><h2>{t[0]}</h2><p class="muted2">{t[1]}</p></div>
<div class="f3-stage" data-pic-stage>
<img data-pic-first src="{pre}assets/calc/{first}.webp?v={V}" alt="" width="1280" height="720">
<p class="f3-step" data-pic-step></p>
{f'<div class="f3-btns">{btn}</div>' if btn else ''}</div>
{f'<div class="f3-mats" data-pic-options role="group" aria-label="{L("اختار", "Choose")}"></div>' if opt else ''}
<div class="f3-foot"><p><span data-pic-note></span>{t[2]}</p></div>
</div>
</section>
'''
        h = re.sub(rf'<section class="wrap" id="{k}-preview".*?</section>\n', '', h, flags=re.S)
        i = h.rindex('<section', 0, re.search(r'<form class="card pad calc', h).start()); h = h[:i] + sec + h[i:]
        h = re.sub(r'<link rel="stylesheet" href="[^"]*facade3d\.css[^>]*>\n?', '', h); h = re.sub(r'<script[^>]*(facade3d|calcpic)\.js[^>]*></script>\n?', '', h)
        h, a = re.subn(r'(<link rel="stylesheet" href="[^"]*style\.css[^>]*>\n?)', lambda m: m[1] + f'<link rel="stylesheet" href="{pre}assets/facade3d.css?v={V}">\n', h, count=1)
        h, b = re.subn(r'(<script src="[^"]*app\.js[^>]*></script>\n?)', lambda m: m[1] + f'<script src="{pre}assets/calcpic.js?v={V}"></script>\n', h, count=1); assert a == b == 1, f
        open(f, 'w', encoding='utf-8').write(h); print(f)
