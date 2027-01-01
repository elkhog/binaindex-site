#!/usr/bin/env python3
"""Builds the material calculators (bricks, concrete, plaster, tiles) for Egypt + 5 Gulf countries, AR+EN, from an existing calculator page of each country,
and links them from the calculators pages, the Egyptian calculator chips and the sitemaps. Address: [en/][sa|ae|..]/building-calculators/<slug>.
The maths is in assets/matcalc.js, the 3D model in assets/matcalc3d.js, the picture card in assets/calcpic.js. Safe to re-run: python3 tools/matcalc/build.py"""
import html, os, re, sys, datetime
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
DIR = 'building-calculators/'  # not calculators/: that is the hub page, and a folder of the same name sends Apache round in a redirect loop
V = '20270101m1'; B = 'https://binaindex.com/'
NAME = {'eg': ('مصر', 'Egypt'), 'sa': ('السعودية', 'Saudi Arabia'), 'ae': ('الإمارات', 'the UAE'), 'kw': ('الكويت', 'Kuwait'), 'qa': ('قطر', 'Qatar'), 'bh': ('البحرين', 'Bahrain')}
rd = lambda p: open(p, encoding='utf-8').read()
def wr(p, s): os.makedirs(os.path.dirname(p) or '.', exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
esc = lambda s: html.escape(s, quote=True)
STY = 'style="display:inline-flex;align-items:center;text-decoration:none"'

# title, description, heading, line under it, chip/crumb name, card heading, card line : Egyptian / Gulf Arabic / English (Egypt) / English (Gulf). {c} = country
T = dict(
  bricks=dict(
    eg=('حاسبة الطوب: عدد الطوب والمونة والتكلفة | مؤشر البناء', 'احسب عدد الطوب الأحمر للحيطة بالأبواب والشبابيك والهالك، ومعاه الأسمنت والرمل والتكلفة بأسعار السوق، وشوف الحيطة وهي بتتبني.', 'حاسبة الطوب', 'اكتب مقاس الحيطة واعرف محتاج كام طوبة وكام شيكارة أسمنت ورمل قد إيه، وتكلفتهم.', 'الطوب', 'حاسبة الطوب والمونة', 'عدد الطوب والأسمنت والرمل لأي حيطة بالأبواب والشبابيك، وشوفها وهي بتتبني.'),
    gulf=('حاسبة البلوك في {c}: العدد والمونة والتكلفة | مؤشر البناء', 'احسب عدد البلوك لأي جدار في {c} مع خصم الأبواب والنوافذ وإضافة الهدر، ومعه أسمنت المونة ورملها، وشاهد الجدار بنموذج ثلاثي الأبعاد.', 'حاسبة البلوك', 'أدخل مقاس الجدار لتعرف عدد البلوك وأكياس الأسمنت وكمية الرمل، والتكلفة حيث يوجد سعر منشور.', 'البلوك', 'حاسبة البلوك والمونة', 'عدد البلوك والأسمنت والرمل لأي جدار، مع نموذج ثلاثي الأبعاد ←'),
    en=('Brick calculator: bricks, mortar and cost | Bina Index', 'Work out the red bricks for a wall with its doors, windows and waste, plus the cement, sand and cost at market prices, and watch the wall go up.', 'Brick calculator', 'Enter the wall size to get the bricks, bags of cement and sand you need, and what they cost.', 'Bricks', 'Brick and mortar calculator', 'Bricks, cement and sand for any wall with its doors and windows, and watch it go up.'),
    eng=('Block calculator for {c}: blocks, mortar and cost | Bina Index', 'Work out the concrete blocks for a wall in {c}, less doors and windows and with waste, plus mortar cement and sand, with a 3D model of the wall.', 'Block calculator', 'Enter the wall size to get the blocks, bags of cement and sand, and the cost where a price is published.', 'Blocks', 'Block and mortar calculator', 'Blocks, cement and sand for any wall, with a 3D model →')),
  concrete=dict(
    eg=('حاسبة الخرسانة: المتر المكعب والأسمنت والحديد | مؤشر البناء', 'احسب خرسانة السقف أو القواعد أو الأعمدة أو الكمرات بالمتر المكعب، جاهزة أو خلط في الموقع، مع وزن الحديد والتكلفة التقريبية.', 'حاسبة الخرسانة', 'اختار العنصر واكتب مقاساته، واعرف كام متر مكعب خرسانة وكام طن حديد، جاهزة أو خلط في الموقع.', 'الخرسانة', 'حاسبة الخرسانة والحديد', 'سقف أو قواعد أو أعمدة أو كمرات: كام متر خرسانة وكام طن حديد، وشوف الحديد من جوه.'),
    gulf=('حاسبة الخرسانة في {c}: الكمية والحديد والتكلفة | مؤشر البناء', 'احسب خرسانة السقف أو القواعد أو الأعمدة أو الكمرات بالمتر المكعب في {c}، جاهزة أو مخلوطة في الموقع، مع وزن الحديد التقديري.', 'حاسبة الخرسانة', 'اختر العنصر وأدخل مقاساته لتعرف حجم الخرسانة ووزن الحديد، جاهزة أو مخلوطة في الموقع.', 'الخرسانة', 'حاسبة الخرسانة والحديد', 'حجم الخرسانة ووزن الحديد للسقف والقواعد والأعمدة والكمرات، مع نموذج ثلاثي الأبعاد ←'),
    en=('Concrete calculator: volume, cement and steel | Bina Index', 'Work out the concrete for a slab, footings, columns or beams in cubic metres, ready-mix or mixed on site, with steel weight and estimated cost.', 'Concrete calculator', 'Choose the element and enter its sizes to get the concrete and steel, ready-mix or mixed on site.', 'Concrete', 'Concrete and steel calculator', 'Slab, footings, columns or beams: the concrete, the steel, and a look at the cage inside.'),
    eng=('Concrete calculator for {c}: volume, steel and cost | Bina Index', 'Work out the concrete for a slab, footings, columns or beams in {c}, ready-mix or mixed on site, with an estimated steel weight and a 3D model.', 'Concrete calculator', 'Choose the element and enter its sizes to get the concrete and steel, ready-mix or mixed on site.', 'Concrete', 'Concrete and steel calculator', 'Concrete and steel for slabs, footings, columns and beams, with a 3D model →')),
  plaster=dict(
    eg=('حاسبة المحارة: الأسمنت والرمل والتكلفة | مؤشر البناء', 'احسب مساحة محارة الأوضة بعد خصم الأبواب والشبابيك، وكام شيكارة أسمنت ورمل قد إيه حسب السُمك، والتكلفة التقريبية للمتر.', 'حاسبة المحارة', 'اكتب مقاسات الأوضة والسُمك، واعرف مساحة المحارة وكام شيكارة أسمنت ورمل قد إيه.', 'المحارة', 'حاسبة المحارة', 'مساحة المحارة والأسمنت والرمل لأي أوضة، وشوفها من الطوب لحد ما تخلص.'),
    gulf=('حاسبة اللياسة في {c}: الأسمنت والرمل والمساحة | مؤشر البناء', 'احسب مساحة لياسة الغرفة في {c} بعد خصم الأبواب والنوافذ، وكمية الأسمنت والرمل حسب السماكة، مع نموذج ثلاثي الأبعاد للغرفة.', 'حاسبة اللياسة', 'أدخل مقاسات الغرفة والسماكة لتعرف مساحة اللياسة وعدد أكياس الأسمنت وكمية الرمل.', 'اللياسة', 'حاسبة اللياسة', 'المساحة والأسمنت والرمل لأي غرفة، مع نموذج ثلاثي الأبعاد ←'),
    en=('Plaster calculator: cement, sand and cost | Bina Index', 'Work out the plaster area of a room less its doors and windows, the bags of cement and the sand for your thickness, and the cost per square metre.', 'Plaster calculator', 'Enter the room sizes and thickness to get the plaster area, bags of cement and sand.', 'Plaster', 'Plaster calculator', 'Plaster area, cement and sand for any room, from bare brick to the finished wall.'),
    eng=('Plaster calculator for {c}: area, cement and sand | Bina Index', 'Work out the plaster area of a room in {c} less its doors and windows, with the cement and sand for your thickness and a 3D model of the room.', 'Plaster calculator', 'Enter the room sizes and thickness to get the plaster area, bags of cement and sand.', 'Plaster', 'Plaster calculator', 'Area, cement and sand for any room, with a 3D model →')),
  tiles=dict(
    eg=('حاسبة السيراميك: كام متر وكام كرتونة والتكلفة | مؤشر البناء', 'احسب سيراميك الأرضية أو الحوائط بالمتر والكرتونة مع الهالك، واللاصق والترويبة، والتكلفة بأسعار المعارض، وشوف البلاط مرصوص في المكان.', 'حاسبة السيراميك والبورسلين', 'اكتب مقاس المكان ومقاس البلاطة، واعرف هتشتري كام متر وكام كرتونة، وشوف البلاط مرصوص والقص فين.', 'السيراميك', 'حاسبة السيراميك والبورسلين', 'كام متر وكام كرتونة بالهالك، واللاصق والترويبة، وشوف القص هييجي فين.'),
    gulf=('حاسبة البلاط والسيراميك في {c}: الأمتار والكراتين | مؤشر البناء', 'احسب بلاط الأرضية أو الجدران في {c} بالمتر والكرتون مع الهدر، واللاصق والترويبة، وشاهد توزيع البلاط وأماكن القص بنموذج ثلاثي الأبعاد.', 'حاسبة البلاط والسيراميك', 'أدخل مقاس المكان ومقاس البلاطة لتعرف كم مترًا وكم كرتونًا تشتري، وأين يقع القص.', 'البلاط', 'حاسبة البلاط والسيراميك', 'الأمتار والكراتين واللاصق والترويبة، مع توزيع البلاط في المكان ←'),
    en=('Tile calculator: square metres, boxes and cost | Bina Index', 'Work out floor or wall tiles in square metres and boxes with waste, plus adhesive, grout and cost at showroom prices, and see the tiles laid out.', 'Tile calculator', 'Enter the room and tile size to see how many metres and boxes to buy, and where the cuts fall.', 'Tiles', 'Ceramic and porcelain calculator', 'Metres and boxes with waste, adhesive and grout, and see where the cuts fall.'),
    eng=('Tile calculator for {c}: square metres and boxes | Bina Index', 'Work out floor or wall tiles in {c} in square metres and boxes with waste, plus adhesive and grout, and see the layout and cuts on a 3D model.', 'Tile calculator', 'Enter the room and tile size to see how many metres and boxes to buy, and where the cuts fall.', 'Tiles', 'Tile calculator', 'Metres, boxes, adhesive and grout, with the tiles laid out in the room →')))
PIC = dict(bricks='half', concrete='conc-slab-cage', plaster='plast-done', tiles='tile-beige-60')
READ = dict(bricks=['article-red-brick-sizes-count', 'article-red-cement-lightweight-brick'], concrete=['article-ready-mix-vs-site-mixed-concrete', 'article-concrete-curing-guide'], plaster=['article-cement-vs-gypsum-plaster', 'article-ac-rough-in-before-plaster'], tiles=['article-bathroom-kitchen-tiles-guide', 'article-ceramic-vs-porcelain'])
GROUP = dict(bricks=['blocks'], concrete=['concrete', 'steel'], plaster=['cement'], tiles=['tiles'])

def form(k, cc, en):
    gulf = cc != 'eg'; M = lambda a, m, e: e if en else m if gulf else a; L = lambda a, e: e if en else a
    f = lambda lab, name, v='', ph='', attr='': f'<label class="field"{attr}>{lab}<input name="{name}" inputmode="decimal" value="{v}"{f" placeholder={chr(34)}{ph}{chr(34)}" if ph else ""}></label>'
    s = lambda lab, name, opts, attr='': f'<label class="field"{attr}>{lab}<select name="{name}">{opts}</select></label>'
    two = lambda *a: '<div class="mat-two">' + ''.join(a) + '</div>'; three = lambda *a: '<div class="mat-three">' + ''.join(a) + '</div>'
    opt = M('اختياري', 'اختياري', 'optional'); more = lambda *a: f'<details><summary>{M("النسب والأسعار (تقدر تغيّرها)", "النسب والأسعار (يمكنك تغييرها)", "Rates and prices (you can change them)")}</summary>' + ''.join(a) + '</details>'
    waste = M('هالك %', 'هدر %', 'Waste %'); lab = f(M('مصنعية المتر المربع', 'أجرة التنفيذ للمتر المربع', 'Labour per m²'), 'labour', '', opt)
    doors = f(M('عدد الأبواب (90×210 سم)', 'عدد الأبواب (90×210 سم)', 'Doors (90×210 cm)'), 'doors', '1' if k != 'bricks' else '0'); wins = f(M('عدد الشبابيك (120×120 سم)', 'عدد النوافذ (120×120 سم)', 'Windows (120×120 cm)'), 'windows', '1')
    if k == 'bricks':
        if gulf:
            if cc == 'ae': kind = ''.join(f'<option value="{v}" data-f="39,19,20" data-re="^{r}">{t}</option>' for v, r, t in (('hollow', 'Hollow', L('مفرغ', 'Hollow')), ('solid', 'Solid', L('مصمت', 'Solid')), ('thermal', 'Thermal', L('حراري (عازل)', 'Thermal (insulated)'))))
            else: kind = f'<option value="block" data-f="39,19,20"{" data-div=1000" if cc == "sa" else ""}>{L("بلوك خرساني 40×20 سم", "Concrete block 40×20 cm")}</option>'
            th = ''.join(f'<option value="{t}"{" data-re=" + chr(34) + chr(92) + "b" + str(t) + " cm" + chr(34) if cc == "sa" and t != 10 else ""}{" selected" if t == 20 else ""}>{t} {L("سم", "cm")}</option>' for t in (10, 15, 20))
            pick = two(s(L('نوع البلوك', 'Block'), 'kind', kind), s(L('سماكة البلوك', 'Block thickness'), 'thick', th)); pl = L('سعر الألف بلوكة', 'Price per 1,000 blocks') if cc == 'sa' else L('سعر البلوكة', 'Price per block')
        else:
            kind = ''.join(f'<option value="{i}" data-f="{a}" data-re="{r}" data-div="1000">{t}</option>' for i, a, r, t in ((0, '19,6,9', '19×9×6$', '19×9×6'), (1, '19,12,9', '19×9×12$', '19×9×12'), (2, '25,12,12', '25×12×12$', '25×12×12')))
            pick = two(s(L('مقاس الطوبة (سم)', 'Brick size (cm)'), 'kind', kind), s(L('نوع الحيطة', 'Wall'), 'wall', f'<option value="1">{L("نص طوبة", "Half brick")}</option><option value="2">{L("طوبة كاملة", "Full brick")}</option>')); pl = L('سعر ألف طوبة', 'Price per 1,000 bricks')
        return pick + two(f(M('طول الحيطة (متر)', 'طول الجدار (متر)', 'Wall length (m)'), 'l', '4'), f(L('الارتفاع (متر)', 'Height (m)'), 'h', '3')) + two(doors, wins) + more(two(f(waste, 'waste', '5'), f(L('أسمنت المونة (كجم لمتر الرمل)', 'Mortar cement (kg per m³ of sand)'), 'mix', '300')), two(f(pl, 'price', '', M('سعر السوق لو فاضي', opt, 'market price if empty') if cc in ('eg', 'sa', 'ae') else opt), lab))
    if k == 'concrete':
        els = [('slab', M('سقف', 'سقف', 'Slab'), '10,10,15,1', 100, L('الطول (متر)|العرض (متر)|السُمك (سم)' if not gulf else 'الطول (متر)|العرض (متر)|السماكة (سم)', 'Length (m)|Width (m)|Thickness (cm)')), ('footing', L('قواعد', 'Footings'), '1.5,1.5,50,6', 75, L('الطول (متر)|العرض (متر)|الارتفاع (سم)', 'Length (m)|Width (m)|Depth (cm)')), ('column', L('أعمدة', 'Columns'), '3,30,30,8', 155, L('الارتفاع (متر)|العرض (سم)|العمق (سم)', 'Height (m)|Width (cm)|Depth (cm)')), ('beam', L('كمرات وسملات' if not gulf else 'كمرات وميدات', 'Beams'), '5,25,60,4', 125, L('الطول (متر)|العرض (سم)|الارتفاع (سم)', 'Length (m)|Width (cm)|Depth (cm)'))]
        eo = ''.join(f'<option value="{v}" data-v="{d}" data-steel="{st}" data-l="{la}">{t}</option>' for v, t, d, st, la in els); z = lambda n, lab_, v: f'<label class="field"><span data-lab="{n}">{lab_}</span><input name="{n}" inputmode="decimal" value="{v}"></label>'; la = els[0][4].split('|')
        grade = ''
        if cc == 'sa': grade = s('نوع الخرسانة' if not en else 'Concrete', 'grade', ''.join(f'<option value="{e}">{a if not en else e}</option>' for a, e in (('عادية 250', 'Plain concrete grade 250'), ('مقاومة 250', 'Resistant concrete grade 250'), ('عادية 350', 'Plain concrete grade 350'), ('مقاومة 350', 'Resistant concrete grade 350'))), ' data-how="ready"')
        if cc == 'ae': grade = s('نوع الخرسانة' if not en else 'Concrete', 'grade', ''.join(f'<option value="{e}">{a if not en else e[:-5]}</option>' for a, e in (('مسلحة', 'Reinforced concrete (m³)'), ('عادية', 'Plain concrete (m³)'))), ' data-how="ready"')
        return two(s(M('هتصب إيه؟', 'ماذا ستصب؟', 'What are you pouring?'), 'el', eo), s(M('طريقة الخرسانة', 'طريقة الخلط', 'How'), 'how', f'<option value="ready">{L("خرسانة جاهزة", "Ready-mix")}</option><option value="site">{L("خلط في الموقع", "Mixed on site")}</option>')) + three(z('a', la[0], '10'), z('b', la[1], '10'), z('c', la[2], '15')) + two(f(L('العدد', 'How many'), 'n', '1'), grade or f(waste, 'waste', '5')) + more(*([two(f(waste, 'waste', '5'), f(L('حديد (كجم لكل م³)', 'Steel (kg per m³)'), 'steel', '100'))] if grade else [f(L('حديد (كجم لكل م³)', 'Steel (kg per m³)'), 'steel', '100')]),
            '<div style="height:12px"></div>', two(f(L('سعر متر الخرسانة الجاهزة', 'Ready-mix price per m³'), 'price', '', opt, ' data-how="ready"'), f(L('أسمنت الخلطة (كجم لكل م³)', 'Cement in the mix (kg per m³)'), 'cem', '350', '', ' data-how="site" hidden'), f(M('مصنعية المتر المكعب', 'أجرة التنفيذ للمتر المكعب', 'Labour per m³'), 'labour', '', opt)))
    if k == 'plaster':
        return three(f(M('طول الأوضة (متر)', 'طول الغرفة (متر)', 'Room length (m)'), 'l', '5'), f(L('العرض (متر)', 'Width (m)'), 'w', '4'), f(L('الارتفاع (متر)', 'Height (m)'), 'h', '2.8')) + two(doors, wins) + two(f(M('سُمك المحارة (سم)', 'سماكة اللياسة (سم)', 'Thickness (cm)'), 't', '2'), f'<label class="opt" style="align-self:end;min-height:48px;box-sizing:border-box"><input type="checkbox" name="ceil">{M("ضيف السقف", "أضف السقف", "Add the ceiling")}</label>') + more(two(f(waste, 'waste', '10'), f(L('أسمنت (كجم لمتر الرمل)', 'Cement (kg per m³ of sand)'), 'mix', '350')), lab.replace('class="field"', 'class="field" style="margin-top:12px"'))
    sizes = ''.join(f'<option value="{v}"{" selected" if v == "60x60" else ""}>{v.replace("x", "×")}</option>' for v in ('30x30', '30x60', '40x40', '60x60', '60x120')); wa = ' data-wall hidden'
    return two(s(M('هتركّب فين؟', 'أين ستركّب؟', 'Where?'), 'where', f'<option value="floor">{L("أرضية", "Floor")}</option><option value="wall">{M("حوائط", "جدران", "Walls")}</option>'), s(L('مقاس البلاطة (سم)', 'Tile size (cm)'), 'size', sizes)) + two(f(M('طول المكان (متر)', 'طول المكان (متر)', 'Room length (m)'), 'l', '5'), f(L('العرض (متر)', 'Width (m)'), 'w', '4')) + two(f(M('ارتفاع السيراميك (متر)', 'ارتفاع البلاط (متر)', 'Tile height (m)'), 'h', '2.4'), f(L('عدد الأبواب (90×210 سم)', 'Doors (90×210 cm)'), 'doors', '1')).replace('<div class="mat-two">', '<div class="mat-two"' + wa + '>') + two(s(L('طريقة الرص' if not gulf else 'طريقة التركيب', 'Layout'), 'lay', f'<option value="straight">{L("عدل", "Straight") if not gulf else L("مستقيم", "Straight")}</option><option value="diag">{L("ديجونال" if not gulf else "قطري (45°)", "Diagonal")}</option>'), f(waste, 'waste', '10')) + '<input type="hidden" name="look" value="beige">' + more(two(f(M('الكرتونة فيها كام م²', 'كم م² في الكرتون', 'm² per box'), 'box', '1.44'), f(M('سعر متر البلاط', 'سعر متر البلاط', 'Tile price per m²'), 'price', '', M('سعر المعرض لو فاضي', opt, 'showroom price if empty') if not gulf else opt)), two(f(M('العرموس (مم)', 'الفاصل (مم)', 'Joint (mm)'), 'joint', '2'), f(L('اللاصق (كجم لكل م²)', 'Adhesive (kg per m²)'), 'glue', '5')), lab.replace('class="field"', 'class="field" style="margin-top:12px"'))

HOW = dict(
  bricks=(['عدد الطوب في المتر = ١ ÷ (طول الطوبة + ١ سم) × (ارتفاعها + ١ سم). والطوبة الكاملة ضعف العدد.', 'المونة هي الفراغ اللي بين الطوب: حجم الحيطة ناقص حجم الطوب، وزوّدنا ٢٠٪ هالك مونة.', 'الأسمنت ٣٠٠ كجم لكل متر مكعب رمل، حسب <a href="https://archive.org/details/mahmoudarahim_yahoo_20190323" target="_blank" rel="noopener nofollow">دليل أعمال المباني</a>.'],
          ['عدد البلوك في المتر = ١ ÷ (الطول + ١ سم) × (الارتفاع + ١ سم)، أي ١٢٫٥ بلوكة لمقاس ٤٠×٢٠ سم.', 'المونة هي حجم الجدار ناقص حجم البلوك، مع ٢٠٪ هدرًا. والبلوك المفرغ قد يحتاج أكثر لأن المونة تدخل فراغاته.', 'الأسمنت ٣٠٠ كجم لكل متر مكعب رمل، قيمة شائعة يمكنك تغييرها حسب مواصفات مشروعك.'],
          ['Units per m² = 1 ÷ (length + 1 cm) × (height + 1 cm).', 'Mortar is the space between the units: the wall volume less their volume, plus 20% waste. Hollow blocks may need more.', 'Cement is 300 kg per m³ of sand, a common value you can change to match your specification.']),
  concrete=(['الحجم = الطول × العرض × السُمك × العدد، وزوّدنا ٥٪ هالك.', 'الخلط في الموقع: ٣٥٠ كجم أسمنت و٠٫٤ م³ رمل و٠٫٨ م³ زلط لكل متر، زي <a href="article-ready-mix-vs-site-mixed-concrete">مقال الخرسانة الجاهزة</a>.', 'وزن الحديد متوسطات من <a href="https://www.daftra.com/hub/حساب-كميات-الخرسانة" target="_blank" rel="noopener nofollow">دفترة</a>: قواعد ٧٥ وأسقف ١٠٠ وكمرات ١٢٥ وأعمدة ١٥٥ كجم لكل م³. ماتشتريش على الرقم ده قبل لوحات المهندس.'],
            ['الحجم = الطول × العرض × السماكة × العدد، مع ٥٪ هدرًا.', 'الخلط في الموقع: ٣٥٠ كجم أسمنت و٠٫٤ م³ رمل و٠٫٨ م³ ركام لكل متر مكعب.', 'وزن الحديد متوسطات من <a href="https://www.daftra.com/hub/حساب-كميات-الخرسانة" target="_blank" rel="noopener nofollow">دفترة</a>: قواعد ٧٥ وأسقف ١٠٠ وكمرات ١٢٥ وأعمدة ١٥٥ كجم لكل م³. لا تشترِ بناءً عليها قبل مخططات المهندس.'],
            ['Volume = length × width × thickness × count, plus 5% waste.', 'Mixed on site: 350 kg of cement, 0.4 m³ of sand and 0.8 m³ of gravel per m³.', 'Steel weights are averages from <a href="https://www.daftra.com/hub/حساب-كميات-الخرسانة" target="_blank" rel="noopener nofollow">Daftra</a>: footings 75, slabs 100, beams 125, columns 155 kg per m³. Do not buy on them before the engineer’s drawings.']),
  plaster=(['المساحة = محيط الأوضة × الارتفاع، ناقص الأبواب والشبابيك، وزائد السقف لو اخترته.', 'كمية المونة = المساحة × السُمك، وزوّدنا ١٠٪ هالك.', 'الأسمنت ٣٥٠ كجم لكل متر مكعب رمل، زي <a href="article-cement-vs-gypsum-plaster">مقال محارة الأسمنت والجبس</a>.'],
           ['المساحة = محيط الغرفة × الارتفاع، بعد خصم الأبواب والنوافذ، مع إضافة السقف إذا اخترته.', 'كمية المونة = المساحة × السماكة، مع ١٠٪ هدرًا.', 'الأسمنت ٣٥٠ كجم لكل متر مكعب رمل، قيمة شائعة يمكنك تغييرها حسب مواصفات مشروعك.'],
           ['Area = room perimeter × height, less doors and windows, plus the ceiling if you add it.', 'Mortar = area × thickness, plus 10% waste.', 'Cement is 350 kg per m³ of sand, a common value you can change to match your specification.']),
  tiles=(['زوّد ١٠٪ هالك للرص العدل و١٥٪ للديجونال، واشتري بالكرتونة الكاملة من نفس اللوط.', 'اللاصق من ٣ لـ ٧ كجم للمتر حسب المقاس والمشط، وحطينا ٥ (<a href="https://www.middleeast.weber/files/sodamco/2024-04/TDS_webercol_fix-Egypt.pdf" target="_blank" rel="noopener nofollow">نشرة ويبر مصر</a>).', 'الترويبة بمعادلة <a href="https://www.middleeast.weber/files/sodamco/2019-01/weberjoint%20perfect.pdf" target="_blank" rel="noopener nofollow">ويبر</a> لبلاطة سُمكها ٩ مم. مساحة الكرتونة بتختلف، فاقراها من على الكرتونة.'],
         ['أضف ١٠٪ هدرًا للتركيب المستقيم و١٥٪ للقطري، واشترِ كراتين كاملة من التشغيلة نفسها.', 'اللاصق من ٣ إلى ٧ كجم للمتر حسب المقاس والمشط، واعتمدنا ٥ (<a href="https://www.middleeast.weber/files/sodamco/2024-04/TDS_webercol_fix-Egypt.pdf" target="_blank" rel="noopener nofollow">نشرة ويبر</a>).', 'الترويبة بمعادلة <a href="https://www.middleeast.weber/files/sodamco/2019-01/weberjoint%20perfect.pdf" target="_blank" rel="noopener nofollow">ويبر</a> لبلاطة بسماكة ٩ مم. تختلف مساحة الكرتون، فاقرأها على العبوة.'],
         ['Add 10% waste for a straight layout and 15% for a diagonal one, and buy full boxes from one batch.', 'Adhesive runs from 3 to 7 kg per m² with tile size and trowel; we use 5 (<a href="https://www.middleeast.weber/files/sodamco/2024-04/TDS_webercol_fix-Egypt.pdf" target="_blank" rel="noopener nofollow">Weber data sheet</a>).', 'Grout uses <a href="https://www.middleeast.weber/files/sodamco/2019-01/weberjoint%20perfect.pdf" target="_blank" rel="noopener nofollow">Weber’s formula</a> for a 9 mm tile. Boxes differ, so read the area on yours.']))
PICT = dict(bricks=(('الحيطة وهي بتتبني', 'من أول مدماك لحد ما تخلص.'), ('الجدار أثناء البناء', 'من أول مدماك حتى يكتمل.'), ('The wall going up', 'From the first course to the last.')),
  concrete=(('قبل الصب وبعده', 'الحديد الأول، وبعده الخرسانة.'), ('قبل الصب وبعده', 'الحديد أولًا، ثم الخرسانة.'), ('Before and after the pour', 'Steel first, then concrete.')),
  plaster=(('الأوضة من الطوب للمحارة', 'طوب، وبعده طرطشة، وبعدها محارة.'), ('الغرفة من البلوك إلى اللياسة', 'بلوك، ثم طرطشة، ثم لياسة.'), ('From bare wall to plaster', 'Bare wall, spatter coat, then plaster.')),
  tiles=(('شوف الأرضية في ريسبشن', 'اختار شكل البلاط.'), ('شاهد الأرضية في غرفة معيشة', 'اختر شكل البلاط.'), ('See the floor in a living room', 'Choose the look of the tile.')))

def page(k, cc, en):
    gulf = cc != 'eg'; d = ('en/' if en else '') + ('' if not gulf else cc + '/'); t = T[k][('eng' if gulf else 'en') if en else 'gulf' if gulf else 'eg']; c = NAME[cc][en]; t = [x.replace('{c}', c) for x in t]
    M = lambda a, m, e: e if en else m if gulf else a; L = lambda a, e: e if en else a; i = 2 if en else 1 if gulf else 0
    src = 'calculator-rebar-weight' if gulf else 'calculator-cement-bags'; h = rd(d + src + '.html'); slug = DIR + k; pre = '../' * d.count('/')
    h = h.replace(src, slug)
    h = re.sub(r'<title>.*?</title>', lambda m: f'<title>{esc(t[0])}</title>', h); h = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + esc(t[0]), h); h = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda m: m[1] + esc(t[1]), h)
    first = {'bricks': 'brick-block-half' if gulf else 'brick-red-half'}.get(k, PIC[k]); up = f'../{cc}/' if gulf else ''
    crumb = re.search(r'<p class="crumb">.*?</p>', h)[0]; parts = crumb.rsplit(' / ', 1)[0]
    if 'calculators"' not in parts: parts += f' / <a href="{up}calculators">{L("حاسبة البناء", "Building calculator")}</a>'
    h1 = t[2] + (f' | {c}' if gulf and not en else f' | {NAME[cc][1].replace("the ", "")}' if gulf else '')
    intro = f'''<div class="wrap" style="padding-top:28px">
{parts} / {t[4]}</p>
<h1 style="margin:0 0 6px;font-size:36px">{h1}</h1>
<p style="margin:0;max-width:820px">{t[3]}</p>
</div>
'''
    nav = re.search(r'<nav class="wrap chips".*?</nav>', rd(d + src + '.html'), re.S)[0]
    if not gulf: nav = chips(nav, k, en)
    bare = f'''<button type="button" data-pic-replay>{M("شغّل من الأول", "أعد العرض", "Play again")}</button>''' if k != 'tiles' else ''
    pic = f'''<div class="card f3 pic" data-pic="{k}" data-form='form[data-mat="{k}"]'>
<div class="f3-head"><h2>{PICT[k][i][0]}</h2><p class="muted2">{PICT[k][i][1]}</p></div>
<div class="f3-stage" data-pic-stage>
<img data-pic-first src="{pre}assets/calc/{first}.webp?v={V}" alt="" width="1280" height="720">
<p class="f3-step" data-pic-step></p>
{f'<div class="f3-btns">{bare}</div>' if bare else ''}</div>
{f'<div class="f3-mats" data-pic-options role="group" aria-label="{M("اختار شكل البلاط", "اختر شكل البلاط", "Choose the tile look")}"></div>' if k == 'tiles' else ''}<div class="f3-foot"><p><span data-pic-note></span>{L("صورة تخيّلية للتوضيح.", "An imagined picture.")}</p></div>
</div>'''
    cut = f'<button type="button" data-m3-cut aria-pressed="false">{M("وريني القص", "أظهر القص", "Show the cuts")}</button>' if k == 'tiles' else ''
    m3 = f'''<div class="card f3 m3" data-m3>
<div class="f3-head"><h2>{M("مجسم 3D بمقاساتك", "نموذج ثلاثي الأبعاد بمقاساتك", "3D model at your sizes")}</h2><p class="muted2">{M("غيّر أي رقم والمجسم يتغير معاه.", "غيّر أي رقم ليتغير النموذج معه.", "Change any number and the model follows.")}</p></div>
<div class="f3-stage" data-m3-stage>
<canvas tabindex="0" role="img" aria-label="{M("مجسم بيلف بالسحب أو بالأسهم", "نموذج يدور بالسحب أو بالأسهم", "Model you can turn by dragging or with the arrow keys")}"></canvas>
<p class="f3-hint">{M("اسحب عشان تلفّه", "اسحب لتدويره", "Drag to turn it")}</p>
<div class="f3-btns">{cut}<button type="button" data-m3-play>{M("شوف التنفيذ", "شاهد التنفيذ", "Watch it built")}</button></div></div>
<div class="f3-foot"><p data-m3-cap></p></div>
</div>'''
    frm = f'''<form class="card pad calc" data-mat="{k}"{f' data-gulf-cc="{cc}"' if gulf else ''}>
<h2>{M("اكتب المقاسات", "أدخل المقاسات", "Enter the sizes")}</h2>
{form(k, cc, en)}
<div class="calc-out" data-out aria-live="polite"></div>
</form>'''
    how = f'''<section class="wrap" style="padding-top:22px"><div class="card pad"><h2 style="margin:0 0 10px;font-size:19px">{M("بنحسبها إزاي؟", "كيف نحسبها؟", "How it is worked out")}</h2><ul style="margin:0;padding-inline-start:18px;display:flex;flex-direction:column;gap:8px">{"".join(f"<li>{x}</li>" for x in HOW[k][i])}</ul></div></section>
'''
    body = intro + nav + f'\n<section class="wrap" id="{k}" style="padding-top:22px"><div class="mat-grid">\n{frm}\n<div class="mat-pics">\n{pic}\n{m3}\n</div>\n</div></section>\n' + how
    if gulf:
        
        for g in GROUP[k]:
            if os.path.exists(f'{d}prices-{g}.html'):
                lab = {'blocks': ('البلوك', 'Block'), 'concrete': ('الخرسانة', 'Concrete'), 'steel': ('الحديد', 'Steel'), 'cement': ('الأسمنت', 'Cement'), 'tiles': ('البلاط', 'Tile')}[g]
                body += f'<section class="wrap" style="padding-top:22px"><div class="sec-head"><h2>{L(f"سعر {lab[0]} في {c}", f"{lab[1]} prices in {c}")}</h2><a href="{up}prices-{g}">{L("كل الأسعار", "All prices")}</a></div><div data-gulf="{cc}" data-g="{g}"></div></section>\n'; break
    else:
        li = ''
        for a in READ[k]: li += f'<li><a href="{a}">{re.sub("<[^>]+>", "", re.search(r"<h1[^>]*>(.*?)</h1>", rd(d + a + ".html"), re.S)[1]).strip()}</a></li>'
        body += f'<section class="wrap" style="padding-top:22px"><div class="card pad"><h2 style="margin:0 0 10px;font-size:19px">{L("اقرأ قبل ما تحسب", "Read before you calculate")}</h2><ul style="margin:0;padding-inline-start:18px;display:flex;flex-direction:column;gap:8px">{li}</ul></div></section>\n'
    main = re.search(r'<main id="main">(.*)</main>', h, re.S)[1]; ad = re.search(r'<section class="wrap"[^>]*>\s*<a class="ad-lyne.*?</section>\n?', main, re.S); tail = re.search(r'<section class="wrap sec">.*', main, re.S)
    h = h.replace(main, '\n' + body + (ad[0] if ad else '') + (tail[0] if tail else '\n'))
    h = re.sub(r'(<link rel="stylesheet" href="[^"]*facade3d\.css[^>]*>)', lambda m: m[1] + f'\n<link rel="stylesheet" href="{pre}assets/matcalc.css?v={V}">', h, count=1)
    h = re.sub(r'<script src="[^"]*calcpic\.js[^>]*></script>', f'<script src="{pre}assets/matcalc.js?v={V}"></script>\n<script src="{pre}assets/matcalc3d.js?v={V}"></script>\n<script src="{pre}assets/calcpic.js?v={V}"></script>', h); assert h.count('matcalc3d.js') == 1, d
    # one folder down: every relative address goes up once more, app.js does the same for the links it draws (data-sub)
    h = re.sub(r'(\s(?:href|src|data-keep)=")(?![a-z][a-z0-9+.-]*:|[#/])', lambda m: m[1] + '../', h)
    h = h.replace('href="../' + DIR + k + '"', f'href="{k}"')
    h = re.sub(r'(<html\b[^>]*)>', r'\1 data-sub="../">', h, count=1); h = re.sub(r'(assets/app\.js\?v=)[^"]*"', r'\g<1>' + V + '"', h)
    wr(f'{d}{slug}.html', h)

KEYS = ['bricks', 'concrete', 'plaster', 'tiles']
def chips(nav, here, en):
    nav = re.sub(r'<a class="chip[^"]*" href="building-calculators/[^"]*"[^>]*>[^<]*</a>', '', nav)
    if here: nav = re.sub(r'class="chip active"([^>]*?) aria-current="page"', r'class="chip"\1', nav)
    new = ''.join(f'<a class="chip{" active" if x == here else ""}" href="{DIR}{x}"{" aria-current=" + chr(34) + "page" + chr(34) if x == here else ""} {STY}>{T[x]["en" if en else "eg"][4]}</a>' for x in KEYS)
    return nav.replace('</nav>', new + '</nav>')

def links():
    for cc in NAME:
        for en in (0, 1):
            gulf = cc != 'eg'; d = ('en/' if en else '') + ('' if not gulf else cc + '/'); pre = '../' * d.count('/'); up = f'../{cc}/' if gulf else ''; key = ('eng' if gulf else 'en') if en else 'gulf' if gulf else 'eg'
            p = d + 'calculators.html'; h = rd(p); h = re.sub(r'<a class="card pad tool-link" href="[^"]*building-calculators/(?:%s)".*?</a>' % '|'.join(KEYS), '', h, flags=re.S); new = ''
            for k in KEYS:
                t = T[k][key]; img = f'<img class="f3-go" src="{pre}assets/calc/card-{"blocks" if k == "bricks" and gulf else k}.webp?v={V}" alt="" width="800" height="480" loading="lazy">'
                new += f'<a class="card pad tool-link" href="{up}{DIR}{k}">{img}<b>{t[5]}</b><span class="muted2">{t[6]}</span></a>' if gulf else f'<a class="card pad tool-link" href="{DIR}{k}" style="display:flex;flex-direction:column;gap:6px">{img}<b style="font-size:19px">{t[5]}</b><span class="muted2">{t[6]}</span></a>'
            m = re.search(r'<a class="card pad tool-link" href="[^"]*(?:calculator-rebar-weight)"', h); assert m, p
            wr(p, h[:m.start()] + new + h[m.start():])
            if not gulf:
                for f in sorted(os.listdir(d or '.')):
                    if re.fullmatch(r'calculator-[\w-]+\.html', f):
                        x = rd(d + f); m = re.search(r'<nav class="wrap chips"[^>]*>(?:(?!</nav>).)*calculator-house.*?</nav>', x, re.S)
                        if m: wr(d + f, x.replace(m[0], chips(m[0], None, en)))
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S+00:00')
    for cc in NAME:
        p = 'sitemap-pages.xml' if cc == 'eg' else f'sitemap-{cc}.xml'; s = rd(p); s = re.sub(r'<url><loc>[^<]*/building-calculators/(?:%s)</loc>.*?</url>\n?' % '|'.join(KEYS), '', s, flags=re.S); add = ''; r = '' if cc == 'eg' else '-' + cc.upper(); q = '' if cc == 'eg' else cc + '/'
        for k in KEYS:
            a, e = f'{B}{q}{DIR}{k}', f'{B}en/{q}{DIR}{k}'
            for u in (a, e): add += f'<url><loc>{u}</loc><lastmod>{now}</lastmod><xhtml:link rel="alternate" hreflang="ar{r}" href="{a}"/><xhtml:link rel="alternate" hreflang="en{r}" href="{e}"/></url>\n'
        wr(p, s.replace('</urlset>', add + '</urlset>'))

if __name__ == '__main__':
    for cc in NAME:
        for en in (0, 1):
            for k in KEYS: page(k, cc, en)
    links(); print('built', len(KEYS) * 12)
