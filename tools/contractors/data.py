# Facts for the /top-contractors pages. Every fact must be on the page linked in "src". Checked 23 Dec 2026.
# company = (name_ar, name_en, badge_ar, badge_en, text_ar, text_en, [(label, url), ...])
F = 'https://www.forbesmiddleeast.com/lists/top-10-construction-companies-2026/'
FORBES = ('Forbes Middle East 2026', F)
MEED = ('MEED 2026', 'https://guest.meed.com/construction-guard-undergoes-a-shift/')
MEED25 = ('MEED 2025', 'https://guest.meed.com/contractors-take-on-more-work-in-2025')
ENR = ('ENR 2026', 'https://www.fccco.com/documents/d/construccion/enr08242026_top250-pdf')
DME = ('Design Middle East', 'https://design-middleeast.com/the-fit-out-powerlist-2025/')
OFF = lambda u: ('@site', u)      # the company's own website
PT = 'https://www.protenders.com/'
def fb(s): return ('Forbes Middle East 2026', F + s + '/')
def forbes(n): return ('فوربس 2026: رقم %d' % n, 'Forbes 2026: No. %d' % n)
def meed(n): return ('ميد 2026: رقم %d' % n, 'MEED 2026: No. %d' % n)
def dme(n): return ('ديزاين ميدل إيست: رقم %d' % n, 'Design Middle East: No. %d' % n)
def est(y): return ('منذ %d' % y, 'Since %d' % y)
HAVELOCK = 'https://www.havelockone.com/about-us'

# Finishing companies shown on the site: only the ones Ahmed adds himself (23 Dec 2026). 'fit_hidden' = earlier research, not shown.
# 8th item = contact details: addr (ar, en), phone, wa, links, and
#   approved = the day Ahmed approved the company (YYYY-MM-DD). build.py stops if it is missing.
#   tier     = 'free' (default) or 'featured' (a paid place: labelled as an ad, listed first in its category). Not sold yet.
FIT = {
'eg': [
 ('البراوي للعمارة والديكور', 'Barawy', 'مدينة نصر', 'Nasr City', 'مكتب هندسي للتصميم المعماري والداخلي وتشطيب الشقق والفيلات، مع إشراف هندسي على التنفيذ. بيشتغل في القاهرة الجديدة وأكتوبر والشيخ زايد والعاصمة الإدارية وباقي مصر.', 'Engineering office for architectural and interior design and the finishing of flats and villas, with engineering supervision on site. Works in New Cairo, October, Sheikh Zayed, the New Capital and the rest of Egypt.', [OFF('https://www.barawey.com/')],
  dict(slug='company-barawy', approved='2026-12-23', logo='barawy', full='Barawy Contracting & Interior Design',
      # design pictures from barawey.com (the company agreed); replace or extend when Ahmed sends photos of finished projects
      photos=[(1, ('واجهة فيلا كلاسيك', 'Classic villa exterior')), (2, ('غرفة نوم مع جلسة', 'Bedroom with sitting area')), (3, ('ليفنج بكنبة برتقالي', 'Living room with an orange sofa')),
              (4, ('مدخل وسلم رخام', 'Marble lobby and staircase')), (5, ('ريسبشن وسفرة', 'Reception and dining')), (6, ('غرفة نوم أخضر', 'Green bedroom')),
              (7, ('مطبخ أمريكي', 'Open kitchen')), (8, ('ريسبشن أزرق غامق', 'Dark blue reception')), (9, ('ليفنج مودرن فاتح', 'Light modern living room'))],
       # 'about' = the company's own "عن البراوي" text (spelling tidied), 'steps' = its working steps, shortened
       about=(['البراوي مكتب هندسي مكوّن من مجموعة مهندسين متخصصين في أعمال التصميم والإشراف الهندسي على التنفيذ لجميع البنود، بدءًا من أعمال الخرسانة إلى أعمال التشطيبات والديكور. ولكل قسم فريق هندسي متخصص، له من الخبرة العلمية والعملية ما يؤهله لإدارة العمل بشكل احترافي ومهني يتناسب مع احترام المهنة ويليق بعملائنا الكرام.',
               'نهدف إلى ترسيخ فكرة «أعمال التشطيبات الهندسية» طبقًا لخطوات عمل واضحة.'],
              ['Barawy is an engineering office made up of engineers who specialise in design and in the engineering supervision of every item of work, from concrete to finishing and decoration. Each department has its own specialised team, with the academic and practical experience to manage the work professionally, in a way that respects the profession and our clients.',
               'Our goal is to establish the idea of “engineered finishing”, carried out in clear working steps.']),
       steps=([('معاينة الوحدة ورفع المقاسات', 'رفع كل المقاسات بالتفصيل ومعرفة النظام الإنشائي للوحدة قبل أي تعديل.'),
               ('الرسم المعماري والفرش', 'بدائل لأماكن الغرف وأبعادها، وتحديد الفرش المناسب لكل غرفة.'),
               ('لوحات الكهرباء والصحي والتكييف', 'أماكن الأفياش والمفاتيح والإنارة حسب الفرش، مع لوحة لتوزيع الأحمال.'),
               ('التصميم الداخلي والديكور', 'تصميم ثلاثي الأبعاد حسب ذوق العميل، يتراجع ويتعدّل قبل التنفيذ.'),
               ('الإشراف على التنفيذ', 'مهندسين المكتب بيشرفوا على المقاولين، ومعاهم مقايسة بالأسعار والمواصفات. والعميل يقدر يناقش المقاول أو يغيّره.')],
              [('Site visit and measurements', 'Every dimension is recorded and the structural system identified before any change.'),
               ('Architectural and furniture layout', 'Options for room positions and sizes, with furniture that suits each room.'),
               ('Electrical, plumbing and AC drawings', 'Sockets, switches and lighting follow the furniture layout, with a load distribution drawing.'),
               ('Interior design and decoration', 'A 3D design to the client’s taste, reviewed and changed before work starts.'),
               ('Supervision on site', 'The office’s engineers supervise the contractors against a priced bill of quantities and specifications. The client can question or change a contractor.')]),
       addr=('57 شارع حافظ بدوي، الحي السابع، مدينة نصر، القاهرة', '57 Hafez Badawy St., 7th District, Nasr City, Cairo'), phone='01111145163', wa='201111173909',
       links=[('Facebook', 'https://www.facebook.com/barawey')],  # instagram.com/barawey_construction (linked on their site) no longer exists, checked 31 Dec 2026
       # real photos of finished work and sites, from the company's Facebook page (Ahmed asked on 31 Dec 2026; the company agreed)
       done=[(1, ('فيلا بعد التشطيب', 'A villa after finishing')), (2, ('واجهة عمارة', 'Building facade')), (3, ('مطبخ أمريكي بعد التنفيذ', 'Finished open kitchen')),
             (4, ('ريسبشن قبل الفرش', 'Reception before furnishing')), (5, ('حمام بعد التنفيذ', 'Finished bathroom')), (6, ('واجهة أثناء التنفيذ', 'Facade work in progress'))])),
 ],
}

DATA = {
'eg': dict(build=[
 ('أوراسكوم كونستراكشون', 'Orascom Construction', *forbes(3), 'مقاول هندسة وإنشاءات للبنية التحتية والمشروعات الصناعية والتجارية، ومدرجة في بورصتي مصر وأبوظبي. حجم الأعمال المتعاقد عليها 9 مليار دولار في ديسمبر 2025.', 'Engineering and construction contractor for infrastructure, industrial and commercial projects, listed in Egypt and Abu Dhabi. Backlog of $9 billion in December 2025.', [fb('orascom-construction'), ENR]),
 ('حسن علام القابضة', 'Hassan Allam Holding', *forbes(4), 'اتأسست سنة 1936، وشغالة في 10 دول. إيراداتها 2.1 مليار دولار في 2025، ومن مشروعاتها مونوريل مركز الملك عبدالله المالي في الرياض.', 'Founded in 1936 and active in 10 countries. Revenue of $2.1 billion in 2025; projects include the KAFD Monorail in Riyadh.', [fb('hassan-allam-holding')]),
 ('المقاولون العرب', 'The Arab Contractors', *forbes(6), 'خلّصت 66 مشروع في السنة المالية المنتهية في يونيو 2025. من مشروعاتها مترو القاهرة الكبرى ومونوريل شرق النيل.', 'Completed 66 projects in the financial year ending June 2025. Projects include the Greater Cairo Metro and the East Nile monorail.', [fb('the-arab-contractors-osman-ahmed-osman-co'), ENR]),
 ('كونكورد للهندسة والمقاولات', 'Concord for Engineering & Contracting', 'ENR 2026: رقم 235', 'ENR 2026: No. 235', 'شركة مقاولات من القاهرة، ضمن قائمة ENR لأكبر 250 مقاول دولي في العالم لسنة 2026.', 'Cairo contractor on the 2026 ENR list of the world’s top 250 international contractors.', [ENR]),
 ('سياك', 'SIAC', *est(1986), 'شركة مساهمة مصرية، وبتقول إنها مصنفة فئة أولى في الاتحاد المصري لمقاولي التشييد والبناء. بتشتغل في المباني والبنية التحتية والتشطيبات المعمارية.', 'Egyptian joint stock company that says it is a first class contractor with the Egyptian contractors’ federation. Works in buildings, infrastructure and architectural finishing.', [OFF('https://www.siac.com.eg/?q=profile')]),
 ('ريدكون للتعمير', 'REDCON Construction', 'القاهرة الجديدة', 'New Cairo', 'مقاول رئيسي للأبراج والمباني السكنية والتجارية والصناعية والبنية التحتية، ومعاها شركات للألومنيوم والواجهات والخرسانة الجاهزة.', 'Principal contractor for high-rise, residential, commercial, industrial and infrastructure work, with group companies in aluminium, façades and ready-mix concrete.', [OFF('https://redconcon.com/about-us')]),
 ], fit_hidden=[
 ('جو دي إنترناشيونال', 'JOE-D International', *est(1984), 'تصميم داخلي وتشطيبات وتجديد وأعمال خشب، ومقرها مصر الجديدة. من أعمالها المعلنة سانت ريجيس القاهرة وكونراد القاهرة وشيراتون الأقصر.', 'Interior fit-out, finishing, refurbishment and wood work, based in Heliopolis. Listed work includes the St. Regis Cairo, Conrad Cairo and Sheraton Luxor.', [OFF('https://joe-d.net/')]),
 ('كرييتف ثري ديزاين', 'Creative3Design', *est(2003), 'تصميم داخلي وتشطيب كامل للشقق والفيلات والمكاتب، ومقرها التجمع الخامس. من أعمالها المعلنة فيلات في ماونتن فيو وبيفرلي هيلز وليك فيو.', 'Interior design and turnkey finishing for flats, villas and offices, based in the Fifth Settlement. Listed work includes villas in Mountain View, Beverly Hills and Lake View.', [OFF('https://creativedesignegypt.com/en')]),
 ('إيكونز', 'EI.CONS', *est(2005), 'تصميم وتنفيذ وتشطيبات للفيلات والفنادق وترميم المباني التراثية، ومقرها بالم هيلز في الجيزة. من أعمالها المعلنة شتيجنبرجر سيسل وفور سيزونز سان ستيفانو.', 'Design and build, fine finishing for villas and hotels, and heritage renovation, based in Palm Hills, Giza. Listed work includes the Steigenberger Cecil and Four Seasons San Stefano.', [OFF('https://www.ei-cons.com/')]),
 ('هايتس كونتراكتنج', 'Heights Contracting', *est(2017), 'إنشاءات وتشطيبات داخلية وأعمال كهرباء وسباكة وتكييف، ومعاها ورشة نجارة. مقرها شيراتون في القاهرة، ومن أعمالها تجديد منتجع فرعون أزور.', 'Construction, interior finishing and MEP works with its own joinery workshop. Based in Sheraton, Cairo; work includes the Pharaoh Azur Resort renovation.', [OFF('https://heightseg.net/')]),
 ('مسار', 'MASSAR', *est(2020), 'تشطيبات داخلية وتصميم وأعمال خارجية وإنشاءات للسكني والإداري والتجاري، ومقرها مدينة نصر. بتعرض 24 مشروع في سابقة أعمالها.', 'Interior finishing, design, exterior works and construction for homes, offices and shops, based in Nasr City. Shows 24 projects in its portfolio.', [OFF('https://massarfinishes.com/')]),
 ]),
'sa': dict(build=[
 ('نسما وشركاهم', 'Nesma & Partners', *meed(1), 'تأسست عام 1981، وتعمل في الطاقة والبنية التحتية والمباني. بلغت قيمة أعمالها قيد التنفيذ في الخليج نحو 8.8 مليار دولار.', 'Founded in 1981; works in energy, infrastructure and buildings. About $8.8 billion of work under execution in the GCC.', [MEED, ('PIF', 'https://pif.gov.sa/en/our-investments/our-portfolio/nesma/')]),
 ('المباني', 'Almabani', *meed(2), 'تأسست عام 1972 ومقرها جدة، وتركز على البنية التحتية والمطارات. في المركز السابع في قائمة فوربس 2026، وقيمة أعمالها قيد التنفيذ 6.5 مليار دولار.', 'Founded in 1972, based in Jeddah, focused on infrastructure and aviation. No. 7 on the Forbes 2026 list, with $6.5 billion of work under execution.', [MEED, ('PIF', 'https://www.pif.gov.sa/en/our-investments/our-portfolio/almabani'), FORBES]),
 ('مجموعة بن لادن السعودية', 'Saudi Binladin Group', *meed(3), 'تأسست عام 1931 ومقرها جدة. من مشروعاتها أبراج البيت في مكة المكرمة وبرج جدة. قيمة أعمالها قيد التنفيذ نحو 6.5 مليار دولار.', 'Founded in 1931, based in Jeddah. Projects include Abraj Al Bait in Makkah and Jeddah Tower. About $6.5 billion of work under execution.', [MEED, ('Wikiwand', 'https://wikiwand.com/en/articles/Saudi_Binladin_Group')]),
 ('السيف مهندسون مقاولون', 'El Seif Engineering Contracting', 'ميد 2025: رقم 6', 'MEED 2025: No. 6', 'من أكبر عشرة مقاولين في المملكة في ترتيب ميد لعام 2025، بأعمال قيد التنفيذ قيمتها 8.3 مليار دولار وقتها.', 'Among the Kingdom’s ten largest contractors in MEED’s 2025 ranking, with $8.3 billion of work under execution at the time.', [MEED25]),
 ('شركة البواني', 'Al Bawani', 'ميد 2025: رقم 8', 'MEED 2025: No. 8', 'تأسست عام 1991 ومقرها الرياض. تنفذ المجمعات السكنية والمستشفيات والمباني التعليمية والتجارية. بلغت أعمالها قيد التنفيذ 7.3 مليار دولار في 2025.', 'Founded in 1991, based in Riyadh. Builds housing complexes, hospitals, educational and commercial buildings. $7.3 billion of work under execution in 2025.', [MEED25, ('ProTenders', PT + 'companies/al-bawani-company')]),
 ], fit_hidden=[
 ('ألما المتقدمة للمقاولات', 'Advanced Alma Contracting (AACC)', *est(1994), 'متخصصة في أعمال التشطيب: الجبس والأسقف والرخام والسيراميك والدهانات، ولها مكتبان في جدة والرياض. من أعمالها المعلنة فنادق ريتز كارلتون ومركز الملك عبدالعزيز الثقافي العالمي.', 'Finishing specialist: gypsum, ceilings, marble, tiles and paint, with offices in Jeddah and Riyadh. Listed work includes Ritz-Carlton hotels and the King Abdulaziz Center for World Culture.', [OFF('https://aacc.co/about-us/')]),
 ('رام للمقاولات', 'RAM Contracting', *est(1999), 'تصميم وتنفيذ وتجهيز داخلي وأعمال كهروميكانيكية. بدأت في جدة ثم افتتحت مكتبًا في الرياض وتوسعت إلى الخبر. من أعمالها المعلنة مكتب دار الأركان ومعرض بورشه في جدة.', 'Design and build, fit-out and MEP works. Started in Jeddah, then opened in Riyadh and expanded to Khobar. Listed work includes the Dar Al Arkan office and the Porsche showroom in Jeddah.', [OFF('https://ramintlco.com/')]),
 ('سي آر سي', 'CRC', *est(2010), 'تصميم داخلي وتجهيز للمكاتب والفنادق مع أعمال النجارة والأثاث، ومقرها جدة.', 'Interior design and fit-out for offices and hotels, with joinery and furniture, based in Jeddah.', [OFF('https://www.crc.sa/about-us/')]),
 ('بومات', 'BAUMAT', *est(2016), 'تشطيبات وتجهيز داخلي ونجارة ودهانات وعزل، ولها مكتبان رئيسيان في جدة والرياض. من أعمالها المعلنة فندق سانت ريجيس في فيا الرياض ومستشفى الموسى للتأهيل.', 'Finishing, fit-out, joinery, painting and waterproofing, with head offices in Jeddah and Riyadh. Listed work includes the St. Regis at Via Riyadh and Almoosa Rehabilitation Hospital.', [OFF('http://baumat.com/')]),
 ]),
'ae': dict(build=[
 ('تروجان للمقاولات العامة', 'Trojan General Contracting', *meed(1), 'تتبع مجموعة تأسست عام 2012 ومقرها أبوظبي، وهي الخامسة في قائمة فوربس 2026. من مشروعاتها برج النخلة في دبي. قيمة أعمالها قيد التنفيذ 7.59 مليار دولار.', 'Part of a group founded in 2012 and based in Abu Dhabi, No. 5 on the Forbes 2026 list. Projects include The Palm Tower in Dubai. $7.59 billion of work under execution.', [MEED, FORBES, ('Wikipedia', 'https://en.wikipedia.org/wiki/Trojan_Construction_%26_Holding_Group')]),
 ('إنوفو', 'Innovo', *meed(3), 'مقاولات عامة وتصميم وتنفيذ، ولها مكاتب في دبي وأبوظبي ورأس الخيمة. من مشروعاتها سعديات لاغونز وغاف وودز. قيمة أعمالها قيد التنفيذ 5.44 مليار دولار.', 'General contracting and design-build, with offices in Dubai, Abu Dhabi and Ras Al Khaimah. Projects include Saadiyat Lagoons and Ghaf Woods. $5.44 billion of work under execution.', [MEED, ('Innovo', 'https://www.innovogroup.com/construction')]),
 ('شوبا للإنشاءات', 'Sobha Constructions', *meed(4), 'رابع أكبر مقاول في الإمارات في ترتيب ميد 2026، بأعمال قيد التنفيذ تزيد قليلًا على 5 مليارات دولار.', 'The fourth-largest contractor in the UAE in MEED’s 2026 ranking, with just over $5 billion of work under execution.', [MEED]),
 ('دوتكو', 'Dutco', *meed(5), 'دخلت المراكز الخمسة الأولى في الإمارات في ترتيب ميد 2026، بأعمال قيد التنفيذ قيمتها 4.43 مليار دولار.', 'Entered the UAE top five in MEED’s 2026 ranking, with $4.43 billion of work under execution.', [MEED]),
 ('أليك القابضة', 'ALEC Holdings', *forbes(8), 'تأسست عام 1999، ومدرجة في سوق دبي المالي منذ أكتوبر 2025. تنفذ المطارات والفنادق والمراكز التجارية ومراكز البيانات. إيراداتها 3.4 مليار دولار في 2025.', 'Founded in 1999 and listed on the Dubai Financial Market since October 2025. Builds airports, hotels, retail and data centres. Revenue of $3.4 billion in 2025.', [fb('alec-holdings')]),
 ('شركة الإنشاءات العربية', 'Arabian Construction Company (ACC)', *forbes(10), 'تنفذ المباني السكنية والتجارية والمستشفيات والفنادق. من مشروعاتها أبراج الاتحاد في أبوظبي وبرج العنوان سكاي فيو في دبي.', 'Builds residential, commercial, healthcare and hotel projects, including Etihad Towers in Abu Dhabi and Address Sky View in Dubai.', [fb('arabian-construction-company-acc')]),
 ], fit_hidden=[
 ('خانصاحب للتصميم الداخلي', 'Khansaheb Interiors', *dme(1), 'تجهيز داخلي للمحال والفنادق والمكاتب والمساكن، مع مصنع نجارة في الشارقة. تتبع شركة خانصاحب للهندسة المدنية العاملة منذ 1935.', 'Fit-out for retail, hotels, offices and homes, with a joinery factory in Sharjah. Part of Khansaheb Civil Engineering, operating since 1935.', [DME, ('Love That Design', 'https://www.lovethatdesign.com/?p=991')]),
 ('أليك للتجهيز الداخلي', 'ALEC Fitout', *dme(2), 'ذراع التجهيز الداخلي في مجموعة أليك القابضة، التي لها مكاتب في دبي وأبوظبي والرياض.', 'The interior fit-out arm of ALEC Holdings, which has offices in Dubai, Abu Dhabi and Riyadh.', [DME, OFF('https://www.alec.ae/our-businesses/alec-fitout')]),
 ('الشيراوي للتصميم الداخلي', 'Al Shirawi Interiors', *dme(3), 'تجهيز داخلي متكامل يشمل القواطع والأسقف والنجارة والأرضيات، مع تخصص في دور السينما. نفذت أكثر من 3,000 مشروع داخلي في الإمارات.', 'Turnkey fit-out covering partitions, ceilings, joinery and flooring, with a speciality in cinemas. Over 3,000 interior projects in the UAE.', [DME, ('Love That Design', 'https://www.lovethatdesign.com/?p=84142')]),
 ('هافلوك ون', 'Havelock One', *dme(4), 'تأسست عام 1998، وتعمل في التجهيز الداخلي والتصنيع حسب الطلب، ولها مكاتب في الإمارات والبحرين والسعودية والكويت وقطر.', 'Established in 1998; interior fit-out and custom manufacturing, with offices in the UAE, Bahrain, Saudi Arabia, Kuwait and Qatar.', [DME, OFF(HAVELOCK)]),
 ('سمرتاون للتصميم الداخلي', 'Summertown Interiors', *dme(7), 'تجهيز داخلي مستدام للمكاتب والعيادات والفنادق. من أعمالها المعلنة مكاتب لينكدإن وشنايدر إلكتريك في دبي.', 'Sustainable fit-out for offices, healthcare and hospitality. Listed work includes the LinkedIn and Schneider Electric offices in Dubai.', [DME, OFF('https://summertown.ae/interior-fit-out/')]),
 ]),
'kw': dict(build=[
 ('الأحمدية للمقاولات والتجارة', 'Ahmadiah Contracting & Trading', 'ميد 2026: 1.07 مليار دولار', 'MEED 2026: $1.07bn', 'تأسست عام 1954 ومقرها الشويخ الصناعية. تعمل في المباني والإسكان والأعمال المدنية والصناعية.', 'Founded in 1954, based in Shuwaikh Industrial. Works in buildings, housing, civil and industrial construction.', [MEED, ('ProTenders', PT + 'companies/ahmadiah-contracting-trading-company/profile')]),
 ('خالد علي الخرافي وإخوانه', 'Khalid Ali Al-Kharafi & Brothers', 'ميد 2026: 1.02 مليار دولار', 'MEED 2026: $1.02bn', 'تأسست عام 1975 ومقرها العارضية. مقاولات مدنية وتصنيع حديد، ومشروعاتها تشمل المجمعات السكنية والمصانع والمراكز التجارية.', 'Founded in 1975, based in Al-Ardiya. Civil contracting and steel fabrication; project types include residential complexes, factories and shopping centres.', [MEED, ('ProTenders', PT + 'en/companies/khalid-ali-al-kharafi-brothers-company')]),
 ('محمد عبدالمحسن الخرافي وأولاده', 'Mohamed Abdulmohsin Al-Kharafi & Sons', 'ميد 2026: 992 مليون دولار', 'MEED 2026: $992m', 'بدأت شركة مقاولات عام 1956 ومقرها مدينة الكويت. في المركز 87 ضمن قائمة ENR لأكبر 250 مقاولًا دوليًا لعام 2026.', 'Started as a contracting company in 1956, based in Kuwait City. No. 87 on the 2026 ENR list of the top 250 international contractors.', [MEED, ENR, ('Wikipedia', 'https://en.wikipedia.org/wiki/M._A._Kharafi_%26_Sons')]),
 ('المجموعة المشتركة للمقاولات', 'Combined Group Contracting (CGC)', *forbes(9), 'مدرجة في بورصة الكويت، ونفذت أكثر من 350 مشروعًا منذ تأسيسها. بلغت إيراداتها التشغيلية 833.5 مليون دولار في 2025.', 'Listed on Boursa Kuwait, with more than 350 projects delivered since it began. Operating revenue of $833.5 million in 2025.', [fb('combined-group-contracting-cgc'), ENR]),
 ], fit_hidden=[
 ('هافلوك ون', 'Havelock One', *dme(4), 'تأسست عام 1998. تجهيز داخلي وتصنيع حسب الطلب، ولها مكتب في الكويت ومصنعها في البحرين.', 'Established in 1998. Interior fit-out and custom manufacturing, with an office in Kuwait and a factory in Bahrain.', [OFF(HAVELOCK), DME]),
 ('كونسبت إنتيريرز', 'Concept Interiors', *est(2012), 'تصميم وتجهيز داخلي متكامل وأعمال كهروميكانيكية للمحال والمكاتب والمطاعم والعيادات، ومقرها القبلة.', 'Turnkey fit-out, design and electromechanical works for shops, offices, restaurants and clinics, based in Qibla.', [OFF('https://www.conceptkw.com/about-us/')]),
 ('الفريج', 'Alfreej', *est(2016), 'بناء الفلل الخاصة تسليم مفتاح، وتشطيب الهياكل القائمة: الجبس والحجر والنجارة والدهان. تذكر الشركة أكثر من 100 مشروع سكني.', 'Turnkey private villas, plus finishing of existing structures: gypsum, stone, joinery and paint. The company cites more than 100 residential projects.', [OFF('https://alfreej.co/')]),
 ('البناؤون', 'Al Bannaoun', *est(2017), 'بناء وتجهيز داخلي وإدارة مشروعات للفلل والأبراج السكنية والمحال والبنوك والمكاتب، ومقرها سوق الكبير.', 'Construction, fit-out and construction management for villas, residential towers, shops, banks and offices, based in Souq Al-Kabeer.', [OFF('https://www.albannaoun.com/about-us/')]),
 ]),
'qa': dict(build=[
 ('ميدماك للمقاولات', 'Midmac Contracting', *meed(1), 'تأسست عام 1975 ومقرها الدوحة. تنفذ المباني السكنية والتجارية والمستشفيات والجامعات. قيمة أعمالها قيد التنفيذ 2.08 مليار دولار.', 'Formed in 1975, based in Doha. Builds residential and commercial buildings, hospitals and universities. $2.08 billion of work under execution.', [MEED, ('ProTenders', PT + 'companies/midmac-contracting-company/profile')]),
 ('يو سي سي القابضة', 'UCC Holding', *meed(2), 'تأسست عام 2011، وهي الأولى في قائمة فوربس الشرق الأوسط 2026 لشركات الإنشاءات. من مشروعاتها قطر مول وجزيرة المها.', 'Founded in 2011 and No. 1 on the Forbes Middle East 2026 construction list. Projects include Mall of Qatar and Al Maha Island.', [MEED, fb('ucc-holding')]),
 ('كيو دي إس بي جي للإنشاءات', 'QD-SBG Construction', *meed(3), 'شراكة بين الديار القطرية ومجموعة بن لادن السعودية أُعلنت عام 2010. قيمة أعمالها قيد التنفيذ 843 مليون دولار.', 'Joint venture between Qatari Diar and Saudi Binladin Group, announced in 2010. $843 million of work under execution.', [MEED, ('Zawya', 'https://www.zawya.com/en/press-release/qatari-diar-enters-landmark-joint-venture-with-saudi-binladin-group-s9r5h87k')]),
 ('بدر للمقاولات والتجارة', 'Badr Contracting & Trading', 'ميد 2026: أكبر 10', 'MEED 2026: top 10', 'تأسست عام 1998 ومقرها الدوحة، وتعمل في الإنشاءات المدنية العامة. قيمة أعمالها قيد التنفيذ 534 مليون دولار.', 'Founded in 1998, based in Doha, in general civil construction. $534 million of work under execution.', [MEED, ('ProTenders', PT + 'en/companies/badr-contracting-trading')]),
 ('أوربكون للتجارة والمقاولات', 'Urbacon Trading & Contracting', 'ENR 2026: رقم 41', 'ENR 2026: No. 41', 'شركة مقاولات من الدوحة، في المركز 41 ضمن قائمة ENR لأكبر 250 مقاولًا دوليًا لعام 2026.', 'Doha contractor, No. 41 on the 2026 ENR list of the top 250 international contractors.', [ENR]),
 ], fit_hidden=[
 ('مصنع الخط الذهبي', 'Golden Line Factory', *est(1985), 'نجارة وأثاث حسب الطلب وأبواب وخزائن ومطابخ وتكسيات جدران، مع التركيب الكامل. مصنعها قرب الدوحة.', 'Bespoke joinery and furniture, doors, wardrobes, kitchens and wall panels with turnkey installation. Factory near Doha.', [OFF('https://goldenline.qa/')]),
 ('دايا', 'Daya', *est(1988), 'تصميم وتجهيز داخلي للمكاتب والمحال والضيافة مع أعمال النجارة، ومقرها الخليج الغربي. تذكر الشركة 148 مشروع تجهيز داخلي منجزًا في قطر.', 'Design and fit-out for offices, retail and hospitality, with joinery, based in West Bay. The company cites 148 completed fit-out projects in Qatar.', [OFF('https://www.wearedaya.com/')]),
 ('غدير للديكور الداخلي', 'Ghadeer Interior Decorations', *est(1992), 'تجهيز داخلي ومقاولات تسليم مفتاح ونجارة وتنجيد وتصميم، ومقرها بن محمود.', 'Fit-out, turnkey contracting, wood joinery, upholstery and interior design, based in Bin Mahmoud.', [OFF('https://www.ghadeerid.com/about')]),
 ('سيدارز قطر', 'Cedars Qatar', *est(2011), 'تصميم وتجهيز داخلي وأثاث ومجالس عربية وأرضيات، ولها ورشة في قطر. من أعمالها المعلنة سانت ريجيس الدوحة.', 'Interior design, fit-out, furniture, Arabic majlis and flooring, with a workshop in Qatar. Listed work includes The St. Regis Doha.', [OFF('https://cedars.qa/')]),
 ]),
'bh': dict(build=[
 ('ناس للمقاولات', 'Nass Contracting', *meed(2), 'تأسست عام 1963. تنفذ الفلل والمكاتب والمباني التجارية والطرق والأعمال البحرية. قيمة أعمالها قيد التنفيذ 639 مليون دولار.', 'Founded in 1963. Builds villas, offices, commercial buildings, roads and marine works. $639 million of work under execution.', [MEED, OFF('https://www.nasscorporation.com/nass-contracting/')]),
 ('الحمد لمقاولات البناء', 'Al-Hamad Building Contracting', *meed(3), 'تعود المجموعة إلى عام 1985 في الشارقة، وتأسس فرع البحرين عام 2004. مبانٍ سكنية وتجارية وصناعية، وقيمة أعمالها قيد التنفيذ 610 ملايين دولار.', 'The group dates to 1985 in Sharjah; its Bahrain branch was set up in 2004. Residential, commercial and industrial buildings, with $610 million of work under execution.', [MEED, ('Bahrain Business Gate', 'https://bahrainbusinessgate.bh/members-club/leading-construction-and-development-al-hamad-building/')]),
 ('صالح عبدالله كامشكي وأولاده', 'Saleh Abdulla Kameshki & Sons', *meed(4), 'رابع أكبر مقاول في البحرين في ترتيب ميد 2026، بأعمال قيد التنفيذ قيمتها 237 مليون دولار.', 'The fourth-largest contractor in Bahrain in MEED’s 2026 ranking, with $237 million of work under execution.', [MEED]),
 ('الكوهجي للمقاولات', 'Kooheji Contractors', *meed(5), 'شركة عائلية تأسست عام 1973، ولديها نجارة وأعمال كهروميكانيكية داخلية. من مشروعاتها مراسي باي ومساكن أونيكس في خليج البحرين.', 'Family company founded in 1973, with in-house joinery and MEP. Projects include Marassi Bay and Onyx Residences in Bahrain Bay.', [MEED, ('Gulf Construction', 'https://gulfconstructiononline.com/Article/386509/Kooheji_Contractors_builds_on_50-year_legacy')]),
 ('سيباركو', 'Cebarco', *meed(6), 'تأسست عام 1992. من مشروعاتها حلبة البحرين الدولية وسيتي سنتر البحرين. قيمة أعمالها قيد التنفيذ 218 مليون دولار.', 'Founded in 1992. Projects include Bahrain International Circuit and City Centre Bahrain. $218 million of work under execution.', [MEED, ('Bahrain Business Gate', 'https://bahrainbusinessgate.bh/members-club/cebarco/')]),
 ('مجموعة المؤيد للمقاولات', 'Almoayyed Contracting Group', *meed(7), 'تأسست عام 1999 تحت مظلة يوسف خليل المؤيد وأولاده، وتجمع المقاولات المدنية والكهروميكانيكية والأعمال الداخلية.', 'Established in 1999 under Y.K. Almoayyed & Sons, combining civil, electro-mechanical and interiors contracting.', [MEED, OFF('https://almoayyed.com/group-companies/acg')]),
 ], fit_hidden=[
 ('هافلوك ون', 'Havelock One', 'ديزاين ميدل إيست: رقم 4', 'Design Middle East: No. 4', 'تأسست عام 1998، ومصنعها في عسكر بالبحرين بمساحة 520 ألف قدم مربعة. تجهيز داخلي وتصنيع حسب الطلب.', 'Established in 1998, with a 520,000 sq ft factory in Askar, Bahrain. Interior fit-out and custom manufacturing.', [DME, OFF(HAVELOCK)]),
 ('أباكوس', 'Abacus', *est(2002), 'تصميم وتجهيز داخلي ونجارة وأثاث وترميم، ومقرها عسكر. من أعمالها المعلنة فرع بنك السلام في الرفاع ومتجر ماكس مارا في مراسي غاليريا.', 'Interior design, fit-out, joinery, furniture and refurbishment, based in Askar. Listed work includes an Al Salam Bank branch in Riffa and MaxMara at Marassi Galleria.', [OFF('https://abacusds.com/')]),
 ('المؤيد للتصميم الداخلي', 'Almoayyed Interiors', 'المنامة', 'Manama', 'تجهيز داخلي متكامل وتجديد وترميم. من أعمالها المعلنة فندق فيدا مراسي ومكاتب بنك سيكو.', 'Turnkey fit-out, renovation and restoration. Listed work includes the VIDA Marassi hotel and SICO Bank’s office.', [OFF('https://www.almoayyedcg.com/divisions/almoayyed-interiors/')]),
 ('النوح لتصميم الأخشاب', 'Al Nooh Wood Design', 'البحرين', 'Bahrain', 'تجهيز داخلي ونجارة وأثاث حسب الطلب، وتقول الشركة إن خبرتها في الأخشاب تزيد على 50 عامًا.', 'Fit-out, joinery and bespoke furniture; the company cites over 50 years in woodworking.', [('Gulf Construction', 'https://gulfconstructiononline.com/Article/380886/al-nooh-emerges-a-winner')]),
 ('كيوبك إنتيريرز', 'Cubic Interiors', 'السيف', 'Al Seef', 'تصميم وتجهيز داخلي ونجارة وصيانة كهروميكانيكية. من أعمالها المعلنة إتش آند إم في مراسي غاليريا وسامسونج في الجفير مول.', 'Interior design, fit-out, carpentry and MEP maintenance. Listed work includes H&M at Marassi Galleria and Samsung at Juffair Mall.', [OFF('https://cubicinteriorsco.com/')]),
 ]),
}

# Other directory categories, in page order: key, title (ar, en), line under the title (Egypt ar, Gulf ar, en).
# A category shows on a country's page only once it has a company in MORE, so visitors never see empty sections.
# Ahmed, 31 Dec 2026: the big construction companies ('build' lists) stay off the site in every country until he has spoken to each one and has its
# permission. Their data, texts and logos are kept. True = no cards and no pages; their old addresses redirect (302) to the country's companies page.
# To bring one back once he says so: add its English name to ALLOWED and run build.py (it also puts the page back in the sitemap).
HOLD_BUILD = True
ALLOWED = []
CATS = [
 # shown right after the construction list; these companies are not ranked and the page says so
 ('builders', ('شركات بناء ومقاولات محلية', 'Local building and contracting companies'), ('شركات من المحافظات بتبني عمارات وأبراج وبتبيع وحداتها. من غير ترتيب.', 'شركات من المناطق المختلفة تبني العمارات والأبراج وتبيع وحداتها. دون ترتيب.', 'Companies from around the country that build blocks and towers and sell the units. In no ranked order.')),
 ('decor', ('شركات الديكور والتصميم الداخلي', 'Decoration and interior design companies'), ('تصميم وديكور للبيوت والمكاتب والمحلات.', 'تصميم وديكور للمنازل والمكاتب والمحال.', 'Design and decoration for homes, offices and shops.')),
 ('hvac', ('شركات التكييف وفلاتر المياه', 'Air conditioning and water filter companies'), ('بتبيع وتركّب وتصون التكييفات وفلاتر المياه، وبتأسس المواسير قبل التشطيب.', 'تبيع أجهزة التكييف وفلاتر المياه وتركّبها وتصونها، وتؤسس المواسير قبل التشطيب.', 'They sell, install and maintain air conditioners and water filters, and lay the pipes before finishing.')),
 ('elevators', ('شركات المصاعد ومواتير المصاعد', 'Elevator and elevator motor companies'), ('بتورّد وتركّب وتصون المصاعد والأسانسيرات ومواتيرها.', 'تورّد المصاعد ومحركاتها وتركّبها وتصونها.', 'They supply, install and maintain elevators and their motors.')),
 ('electrical', ('شركات الكهرباء', 'Electrical companies'), ('تأسيس ولوحات وتشطيب كهرباء.', 'تأسيس ولوحات وتشطيبات كهربائية.', 'Wiring, panels and electrical finishing.')),
 ('plumbing', ('شركات السباكة', 'Plumbing companies'), ('تغذية وصرف وتركيب أدوات صحية.', 'تغذية وصرف وتركيب أدوات صحية.', 'Supply, drainage and sanitary ware installation.')),
 ('insulation', ('شركات العزل', 'Insulation companies'), ('عزل مياه وحرارة للأساسات والحمامات والأسطح.', 'عزل مائي وحراري للأساسات والحمامات والأسطح.', 'Waterproofing and thermal insulation for foundations, bathrooms and roofs.')),
 ('special', ('خدمات بناء متخصصة', 'Specialised construction services'), ('خدمات بتحتاج شركة متخصصة.', 'خدمات تحتاج إلى شركة متخصصة.', 'Work that needs a specialist company.')),
 # material suppliers: their own group under the companies (Ahmed, 31 Dec 2026)
 ('steel', ('حديد التسليح', 'Reinforcing steel'), ('موردين بيبيعوا حديد التسليح بالطن وبالمقاسات المختلفة، للمواقع والأفراد.', 'موردون يبيعون حديد التسليح بالطن وبمختلف المقاسات للمواقع والأفراد.', 'Suppliers of rebar by the tonne and in all sizes, for sites and individuals.')),
 ('cement', ('الأسمنت', 'Cement'), ('موردين بيبيعوا الأسمنت شكاير وسايب، للمواقع والأفراد.', 'موردون يبيعون الأسمنت المعبأ والسائب للمواقع والأفراد.', 'Suppliers of bagged and bulk cement, for sites and individuals.')),
 ('bricks', ('الطوب والبلوك', 'Bricks and blocks'), ('موردين بيبيعوا الطوب الأحمر والأسمنتي والخفيف والبلوك.', 'موردون يبيعون الطوب الأحمر والأسمنتي والبلوك العادي والخفيف.', 'Suppliers of red, cement and lightweight bricks and blocks.')),
 ('aluminium', ('الألومنيوم', 'Aluminium'), ('موردين بيبيعوا قطاعات الألوميتال للشبابيك والأبواب والواجهات وإكسسواراتها.', 'موردون يبيعون قطاعات الألمنيوم للنوافذ والأبواب والواجهات وملحقاتها.', 'Suppliers of aluminium sections for windows, doors and facades, and their accessories.')),
 ('modern', ('مواد البناء الحديثة', 'Modern building materials'), ('موردين بيبيعوا UPVC وجبس بورد وعزل حراري ومائي وزجاج.', 'موردون يبيعون UPVC وألواح الجبس والعزل الحراري والمائي والزجاج.', 'Suppliers of UPVC, gypsum board, thermal insulation, waterproofing and glass.')),
 ('sanitary', ('الأدوات الصحية والسيراميك', 'Sanitary ware and ceramics'), ('موردين بيبيعوا الأحواض والقواعد والخلاطات والسيراميك والبورسلين.', 'موردون يبيعون الأحواض والمراحيض والخلاطات والسيراميك والبورسلين.', 'Suppliers of basins, toilets, mixers, ceramic and porcelain tiles.')),
 ('electricals', ('الأدوات والخامات الكهربائية', 'Electrical supplies'), ('موردين بيبيعوا الأسلاك والكابلات والمفاتيح واللوحات ووحدات الإضاءة.', 'موردون يبيعون الأسلاك والكابلات والمفاتيح واللوحات ووحدات الإضاءة.', 'Suppliers of wires, cables, switches, panels and lighting.')),
]
SUPPLIERS = ['steel', 'cement', 'bricks', 'aluminium', 'modern', 'sanitary', 'electricals']  # these sell materials; every other category does the work itself
SHOWN = ['elevators'] + SUPPLIERS  # shown in every country also while empty, with the invitation to companies
# Companies in those categories, only the ones Ahmed approved: {'eg': {'elevators': [ same 8 items as in FIT, ... ]}}
# A company without a website or a street address: src=[] and, instead of addr/wa/steps, use area (service area), phones (all numbers;
# 'phone' is the one in the contact box), lead (its slogan), services [(title, [items])], points (title, [items]), says [(title, text)].
MORE = {
'eg': {'builders': [
 ('السادات للاستثمار والتطوير العقاري', 'El Sadat Group', 'المحلة الكبرى', 'El Mahalla El Kubra', 'شركة بناء ومقاولات في المحلة الكبرى، ومشروعها الجديد أبراج المحلة هايتس. بتبني وحدات سكنية وتجارية وبتبيعها، والتشطيب خدمة إضافية.', 'A building and contracting company in El Mahalla El Kubra. Its new project is the El Mahalla Heights towers. It builds and sells homes and commercial units, with finishing as an extra service.', [OFF('https://alsadatgroup2005.com/')],
  dict(slug='company-el-sadat', approved='2026-12-31', logo='el-sadat', tall=(170, 270), bg='#002925', full='El Sadat Group for Real Estate Investment & Development', schema='GeneralContractor',
       # text: Ahmed's message of 31 Dec 2026, alsadatgroup2005.com and the company's Instagram posts (vision and mission are from its poster there)
       note=('النص من الشركة: موقعها وحساباتها.', 'The company’s own text, from its website and accounts, translated.'),
       lead=('متخصصون في عالم العقارات منذ 2005. أي حاجة تخص العقار: بناء وبيع وحدات سكنية وتجارية، ومتاح خدمة التشطيب.',
             'Real estate specialists since 2005. Everything to do with property: building and selling homes and commercial units, with a finishing service available.'),
       about=(['منذ عام 2005 ونحن نبني الثقة قبل أن نبني العقارات.', 'على مدار أكثر من عشرين عامًا من الخبرة، قدّم المهندس سامح السادات مجموعة من المشروعات المتميزة في أهم مناطق المحلة الكبرى.'],
              ['Since 2005 we have built trust before building property.', 'Over more than twenty years of experience, engineer Sameh El Sadat has delivered a range of projects in the main areas of El Mahalla El Kubra.']),
       services=([('خدمات الشركة', ['أعمال البناء والمقاولات.', 'بناء وبيع الوحدات السكنية.', 'بناء وبيع الوحدات التجارية.', 'خدمة التشطيب.']),
                  ],
                 [('Services', ['Building and contracting work.', 'Building and selling homes.', 'Building and selling commercial units.', 'Finishing service.']),
                  ]),
       # the project Ahmed wants the page to lead with (31 Dec 2026): facts from alsadatgroup2005.com and the company's Instagram captions, March to July 2026
       project=dict(
         title=('مشروع أبراج المحلة هايتس', 'The El Mahalla Heights towers project'),
         line=('المشروع الجديد للسادات في المحلة الكبرى، وبتوصفه الشركة إنه أول ميني كمبوند متكامل في المدينة: 3 عمارات سكنية، ومحلات، وجراج تحت الأرض. الشغل في الموقع بدأ في مارس 2026.',
               'El Sadat’s new project in El Mahalla El Kubra. The company describes it as the city’s first complete mini compound: three residential buildings, shops and underground parking. Site work began in March 2026.'),
         boxes=([('المكان والمباني', ['شارع مجلس المدينة الجديد، بجوار معرض الكموني.', '3 عمارات مستقلة بشوارع خاصة ومحلات.', 'شقق من 150 لـ 195 متر.', 'مداخل فندقية برخام طبيعي.']),
                 ('الجراج والخدمات', ['بدروم كامل 1300 متر فيه الجراج.', 'أسانسير من الجراج لحد باب الشقة.', 'أمن 24 ساعة وكاميرات مراقبة.', 'نظافة وصيانة، وخزانات مياه، ودش مركزي.', 'منطقة ألعاب للأطفال.']),
                 ('البيت الذكي', ['تحكم في الإضاءة والتكييف.', 'كاميرات وحساسات حركة بتبعت تنبيه على الموبايل.', 'أوامر صوتية.', 'تطبيق واحد لكل أنظمة البيت.']),
                 ('الحجز والتقسيط', ['مقدم يبدأ من 25%.', 'تقسيط لحد 3 سنين.', 'خصم عند الدفع كاش.', 'الأرقام دي من إعلانات الشركة في 2026. اتأكد من العرض الحالي قبل الحجز.'])],
                [('Location and buildings', ['New City Council Street, next to the El Kamouny showroom.', 'Three separate buildings with private streets and shops.', 'Flats from 150 to 195 m².', 'Hotel-style entrances in natural marble.']),
                 ('Parking and services', ['A full 1,300 m² basement for parking.', 'A lift from the car park to your door.', '24-hour security and surveillance cameras.', 'Cleaning and maintenance, water tanks and central satellite TV.', 'A children’s play area.']),
                 ('Smart home', ['Lighting and air conditioning control.', 'Cameras and motion sensors that send phone alerts.', 'Voice commands.', 'One app for all the home systems.']),
                 ('Booking and instalments', ['Down payment from 25%.', 'Instalments over up to three years.', 'A discount for paying in cash.', 'These figures are from the company’s 2026 adverts. Check the current offer before booking.'])]),
         note=('تفاصيل المشروع من موقع الشركة وحساباتها، وإحنا ماعايناش الموقع.', 'Project details are from the company’s website and accounts. We have not inspected the site.'),
         # 3D pictures from alsadatgroup2005.com/projects (el-sadat-dN.jpg), kept apart from the real site photos below
         dtitle=('تصميمات المحلة هايتس', 'El Mahalla Heights designs'),
         dline=('دي تصميمات 3D من موقع الشركة لشكل المشروع بعد ما يخلص، مش صور حقيقية. دوس على الصورة علشان تكبّرها.', 'These are 3D designs from the company’s website, showing how the project should look when finished. They are not real photos. Tap a picture to enlarge it.'),
         designs=[(1, ('العمارات الـ3 من الشارع', 'The three buildings from the street')), (2, ('واجهة عمارة بمحلات تحتها', 'A building’s facade with shops below')), (3, ('واجهة عمارة بالبلكونات', 'A building’s facade with balconies')), (4, ('السور والممشى والزرع', 'The wall, walkway and planting'))],
         ptitle=('صور من موقع المحلة هايتس', 'Photos from the El Mahalla Heights site'),
         photos=[(1, ('حديد اللبشة من فوق', 'The raft steel from above')), (2, ('تجهيز صب خرسانة اللبشة', 'Getting ready to pour the raft concrete')), (3, ('أعمال الحفر في أول المشروع', 'Excavation at the start of the project'))]),
       points=(('مناطق مشروعات الشركة', ['المحلة الكبرى: الشعبية، وأبو راضي، والسبع بنات، وتقسيم الشامي.', 'الدقهلية: المنصورة.', 'القاهرة: الشروق والتجمع.']),
               ('Where its projects are', ['El Mahalla El Kubra: El Shaabeya, Abu Radi, El Sabaa Banat and Taqseem El Shamy.', 'Dakahlia: Mansoura.', 'Cairo: El Shorouk and El Tagamoa.'])),
       says=([('رؤيتنا', 'أن نكون الخيار الأول للراغبين في السكن والاستثمار العقاري، من خلال تقديم مشروعات متكاملة تضيف قيمة حقيقية لعملائنا.'),
              ('رسالتنا', 'بناء مستقبل أفضل عبر مشروعات عقارية تواكب التطور العمراني، وتحقق أعلى مستويات الراحة والأمان والاستثمار الناجح.')],
             [('Our vision', 'To be the first choice for people looking for a home or a property investment, through complete projects that add real value for our clients.'),
              ('Our mission', 'Building a better future through property projects that keep pace with urban development and offer the highest levels of comfort, safety and successful investment.')]),
       # address from Ahmed (31 Dec 2026), matches its Facebook page; WhatsApp and TikTok are the ones on that page, which is linked from the company's website
       addr=('شارع د. عزت الشافعي، أبو راضي، خلف مسجد الشامي، المحلة الكبرى، الغربية', 'Dr. Ezzat El Shafei St., Abu Radi, behind El Shamy Mosque, El Mahalla El Kubra, Gharbia'), phone='01009993898', phones=['01009993898', '01009376606'], email='elsadatgroup@gmail.com', social_top=True, wa='201009993898',
       real=True, photos_from=('إنستجرام', 'Instagram'),
       photos=[(1, ('برج بعد تشطيب الواجهة', 'Tower with its facade finished')), (2, ('برج سكني في مرحلة المباني', 'Residential tower at brickwork stage')), (3, ('برج سكني تحت الإنشاء', 'Residential tower under construction')),
               (4, ('هيكل خرساني أثناء التنفيذ', 'Concrete frame in progress')), (6, ('تجليد حوائط خشب', 'Wood wall panelling'))],
       links=[('Facebook', 'https://www.facebook.com/elsadatgroup/'), ('Instagram', 'https://www.instagram.com/elsadat_group/'), ('TikTok', 'https://www.tiktok.com/@elsadat_group')])),
], 'hvac': [
 ('شركة العماد للتكييف وفلاتر المياه', 'El Emad', 'المحلة الكبرى', 'El Mahalla El Kubra', 'بيع وتركيب وصيانة أجهزة التكييف وفلاتر المياه، وتأسيس مواسير التكييف قبل التشطيب.', 'Sells, installs and maintains air conditioners and water filters, and lays air conditioning pipes before finishing.', [],
  dict(slug='company-el-emad', approved='2026-12-31', logo='el-emad', tall=(124, 220), full='El Emad Air Conditioning & Water Filters', schema='HVACBusiness',
       # all of this is the company's own text, sent by Ahmed on 31 Dec 2026 (spelling tidied; the English is our translation)
       lead=('معاك من بداية التأسيس، من تجهيز ودفن مواسير التكييف قبل التشطيب ليكتمل جمال مكانك. توريد وتركيب جميع أجهزة التكييف وفلاتر المياه.',
             'With you from the very start, from preparing and burying the air conditioning pipes before finishing, so your place looks complete. Supply and installation of all air conditioners and water filters.'),
       about=(['شركة العماد للتكييف وفلاتر المياه شركة متخصصة في مجال أجهزة التكييف وفلاتر تنقية المياه، ونسعى إلى تقديم حلول عملية وعالية الجودة تساعد عملاءنا على الاستمتاع بهواء نقي ومياه نظيفة.',
               'نعتمد على اختيار المكونات الأصلية، وتقديم خدمات التركيب والتأسيس والصيانة والمتابعة، مع الاهتمام برضا العميل وبناء علاقة ثقة طويلة الأمد.'],
              ['El Emad specialises in air conditioners and water purification filters. We aim to offer practical, high-quality solutions that help our customers enjoy clean air and clean water.',
               'We rely on choosing original components and on providing installation, pipework, maintenance and follow-up, with attention to customer satisfaction and to building long-term trust.']),
       services=([('خدمات الشركة: فلاتر المياه', ['بيع وتركيب فلاتر المياه المنزلية.', 'توفير فلاتر 5 و7 مراحل بتقنية التناضح العكسي Reverse Osmosis (RO).', 'صيانة الفلاتر وتغيير الشمعات.', 'توفير قطع الغيار والمكونات الأصلية.', 'المتابعة الدورية وخدمة ما بعد البيع.', 'توفير منتجات Dew وWater World.', 'تقديم خدمات الصيانة والمتابعة مدى الحياة لعملائنا.']),
                  ('خدمات الشركة: التكييف', ['بيع وتركيب أجهزة التكييف.', 'تأسيس مواسير التكييف قبل أعمال التشطيب، لضمان تنفيذ احترافي ومنظم وإخفاء التوصيلات بما يحافظ على جمال الديكور واكتمال الشكل الجمالي للمكان.', 'صيانة أجهزة التكييف.', 'توفير أغطية وحلول حماية أجهزة التكييف خلال فصل الشتاء.', 'الاهتمام بكفاءة التشغيل وجودة التركيب.'])],
                 [('Services: Water filters', ['Sale and installation of home water filters.', '5-stage and 7-stage filters with Reverse Osmosis (RO).', 'Filter maintenance and cartridge replacement.', 'Original spare parts and components.', 'Regular follow-up and after-sales service.', 'Dew and Water World products.', 'Lifetime maintenance and follow-up services for our customers.']),
                  ('Services: Air conditioning', ['Sale and installation of air conditioners.', 'Laying air conditioning pipes before finishing work, for a professional, orderly job with hidden connections that keeps the decor looking complete.', 'Air conditioner maintenance.', 'Covers and other ways to protect air conditioners in winter.', 'Attention to running efficiency and installation quality.'])]),
       points=(('ما الذي يميزنا؟', ['الاهتمام بجودة المكونات وقطع الغيار الأصلية.', 'تقديم أسعار مناسبة مقابل الجودة.', 'الصدق والشفافية في التعامل مع العملاء.', 'الاهتمام بالتفاصيل الفنية في التركيب والتأسيس.', 'تقديم حلول مناسبة لاحتياجات كل عميل.', 'الاهتمام بخدمة ما بعد البيع.', 'الصيانة والمتابعة المستمرة.', 'بناء علاقة طويلة الأمد مع عملائنا قائمة على الثقة والجودة.']),
               ('What sets us apart?', ['Care for the quality of components and original spare parts.', 'Fair prices for the quality.', 'Honesty and transparency with customers.', 'Attention to technical detail in installation and pipework.', 'Solutions that suit each customer’s needs.', 'Care for after-sales service.', 'Continuous maintenance and follow-up.', 'Long-term relationships with our customers, built on trust and quality.'])),
       says=([('رسالتنا في التأسيس', 'بنأسس صح من البداية.. مواسير تكييف قبل التشطيب، علشان جمال مكانك يكتمل من غير توصيلات ظاهرة.'),
              ('رؤيتنا', 'أن نكون من الأسماء الموثوقة والمميزة في مجال التكييف وتنقية المياه، من خلال تقديم منتجات جيدة وخدمات احترافية وتجربة مميزة لكل عميل.'),
              ('رسالتنا', 'توفير هواء مريح ومياه نقية لكل بيت، من خلال منتجات موثوقة وخدمات متكاملة وأسعار منطقية، مع الالتزام بالجودة والاحترافية في كل خطوة.')],
             [('Our pipework promise', 'We lay it right from the start: air conditioning pipes before finishing, so your place looks complete with no visible connections.'),
              ('Our vision', 'To be one of the trusted and distinctive names in air conditioning and water purification, through good products, professional service and a special experience for every customer.'),
              ('Our mission', 'Comfortable air and pure water for every home, through reliable products, complete services and reasonable prices, with a commitment to quality and professionalism at every step.')]),
       area=('المحلة الكبرى ومحيطها، مصر', 'El Mahalla El Kubra and the surrounding area, Egypt'), phone='01010549466', phones=['01010549466', '01554540145'],
       # real photos from the company's Facebook page (Ahmed asked for them on 31 Dec 2026); its adverts were left out
       real=True, photos=[(1, ('وحدة خارجية مركّبة', 'Installed outdoor unit')), (2, ('وحدة داخلية من غير توصيلات ظاهرة', 'Indoor unit with no visible connections')), (3, ('فلتر RO تحت الحوض', 'RO filter under the sink')),
                          (4, ('تغيير شمعة فلتر: القديمة والجديدة', 'Changing a filter cartridge: old and new')), (5, ('فلتر مياه RO', 'RO water filter')), (6, ('محل الشركة', 'The company’s shop'))],
       # address, WhatsApp, Instagram and TikTok are the ones shown on its Facebook page (and TikTok profile), read 31 Dec 2026
       addr=('بجوار كوبري الرباط، المحلة الكبرى، الغربية', 'Next to El Rebat Bridge, El Mahalla El Kubra, Gharbia'), wa='201010549466',
       links=[('Facebook', 'https://www.facebook.com/elemadairconditioning'), ('Instagram', 'https://www.instagram.com/elemadairconditioning/'), ('TikTok', 'https://www.tiktok.com/@elemadairconditioning')])),
]}}
