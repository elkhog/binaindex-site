/* ============================================================
   ملف البيانات — حدّث الأسعار من هنا بس، وكل الصفحات (عربي وإنجليزي) والتطبيق هيتحدّثوا.
   Data file — update prices here only; Arabic + English pages and the app read it.
   الأسعار حقيقية من قوائم الشركات والأسواق — آخر مراجعة ١٣ ديسمبر ٢٠٢٦ · Real prices, last reviewed 13 Dec 2026.
   price: سعر أرض المصنع · chg: التغير % · dir: 'u' طالع / 'd' نازل / 'f' ثابت
   upd / src: بالعربي، والترجمة في UPD_EN و SRC_EN تحت
   ============================================================ */
window.SITE = {
  updated: 'الثلاثاء ٢٢ ديسمبر ٢٠٢٦',
  updated_en: 'Tue 22 Dec 2026',

  UPD_EN: { 'النهارده': 'Today', 'امبارح': 'Yesterday', 'لم يتأكد': 'Not reconfirmed', 'من ساعة': '1 hour ago', 'من ساعتين': '2 hours ago', 'قائمة ١ ديسمبر': '1 Dec list', 'سبتمبر ٢٠٢٦': 'Sep 2026', 'أكتوبر ٢٠٢٦': 'Oct 2026', 'يونيو ٢٠٢٦': 'Jun 2026', 'نوفمبر ٢٠٢٦': 'Nov 2026', 'ديسمبر ٢٠٢٦': 'Dec 2026', 'يوليو ٢٠٢٦': 'Jul 2026', 'مايو ٢٠٢٦': 'May 2026', 'سارية منذ أبريل ٢٠٢٢': 'Valid since Apr 2022' },
  SRC_EN: { 'قائمة أسعار الشركة': 'Company price list', 'متوسط أسعار الشركات': 'Average of company prices', 'متوسط أسعار المصانع': 'Average of factory prices', 'متوسط أسعار الماركات': 'Average of brand prices', 'متوسط السوق': 'Market average', 'أسعار السوق (محاجر وتجار)': 'Market prices (quarries & dealers)', 'سعر معرض تجزئة': 'Retail showroom price', 'قائمة مصر للألومنيوم (ديسمبر)': 'Egyptalum list (December)', 'متوسط الأسعار | الهيئة العامة للإحصاء': 'Average prices | GASTAT', 'قائمة أسعار أشغال': 'Ashghal price list', 'صحيفة الخليج | استطلاع الموردين والمقاولين': 'Al Khaleej | suppliers and contractors survey', 'كالانيش (Kallanish) | تقرير سوق الحديد': 'Kallanish steel market report', 'نشرة أسعار مواد البناء | وزارة الإسكان': 'Building materials bulletin | Ministry of Housing', 'ملحق النشرة (المواد الحديثة) | وزارة الإسكان': 'Bulletin supplement (modern materials) | Ministry of Housing', 'هيئة المقاولين السعودية | تقرير أسعار مواد البناء': 'Saudi Contractors Authority | materials price report', 'أشغال | أسعار الركام (اتفاقية إطارية مع QPMC)': 'Ashghal | aggregate prices (QPMC framework)', 'اليوم السابع | تسليم أرض المصنع': 'Youm7 | ex-factory delivery', 'بي تك (B.TECH) | سعر البيع المعلن': 'B.TECH | advertised selling price', '2B | سعر البيع المعلن': '2B | advertised selling price', 'المشرقي للسيراميك | سعر البيع المعلن': 'El Mashreqy Ceramics | advertised selling price' },

  prices: {
    steel: { label: 'حديد التسليح', label_en: 'Rebar steel', short: 'حديد', short_en: 'Steel', unit: 'جنيه / طن', unit_en: 'EGP / ton', rows: [
      { name: 'حديد عز الدخيلة | أطوال', name_en: 'Ezz Dekheila | straight bars', co: 'ezz', price: 40850, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد بشاي', name_en: 'Beshay Steel', co: 'beshay', price: 40200, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد السويس للصلب', name_en: 'Suez Steel', co: 'suezsteel', price: 39950, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد المراكبي | أطوال مواصفة', name_en: 'El Marakby | straight bars (to spec)', co: 'marakby', price: 39800, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد الجارحي', name_en: 'El Garhy Steel', co: 'garhy', price: 39200, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد المصريين', name_en: 'El Masreyeen Steel', co: 'masreyeen', price: 38500, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد المدينة للصلب', lg: 'madina', name_en: 'El Madina Steel', co: null, price: 38000, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد الجيوشي للصلب', lg: 'gioushy', name_en: 'El Geyoushy Steel', co: null, price: 36500, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد عز الدخيلة | لفائف', name_en: 'Ezz Dekheila | coils', co: 'ezz', price: 38000, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد المراكبي | لفائف', name_en: 'El Marakby | coils', co: 'marakby', price: 38500, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد الجيوشي | مواصفة DWR', lg: 'gioushy', name_en: 'El Geyoushy | DWR spec', co: null, price: 38500, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد المعادي | مواصفة DWR', name_en: 'El Maadi Steel | DWR spec', co: null, price: 38000, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد النوبارية', name_en: 'El Nubaria Steel', co: null, price: 37000, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'العربية للصلب', name_en: 'Al Arabia Steel', co: null, price: 36200, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد عنتر', name_en: 'Antar Steel', co: null, price: 36100, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'مصر ستيل', name_en: 'Misr Steel', co: null, price: 36000, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد العلا', name_en: 'El Ola Steel', co: null, price: 35700, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' },
      { name: 'حديد بيانكو', name_en: 'Bianco Steel', co: null, price: 36000, chg: 0, dir: 'f', upd: 'النهارده', src: 'اليوم السابع | تسليم أرض المصنع' }
    ]},
    cement: { label: 'الأسمنت', label_en: 'Cement', short: 'أسمنت', short_en: 'Cement', unit: 'جنيه / طن', unit_en: 'EGP / ton', rows: [
      { name: 'أسمنت السويس', name_en: 'Suez Cement', co: 'suezcem', price: 3880, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت حلوان', lg: 'helwan', name_en: 'Helwan Cement', co: null, price: 4030, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت المخصوص', lg: 'makhsous', name_en: 'El Makhsous Cement', co: null, price: 3880, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت مصر بني سويف', name_en: 'Misr Beni Suef Cement', co: 'bsuef', price: 3780, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت العسكري', lg: 'askary', name_en: 'El Askary Cement', co: null, price: 3850, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت السويدي', lg: 'sewedy', name_en: 'El Sewedy Cement', co: null, price: 3650, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت رمادي (متوسط السوق)', lg: 'grey', name_en: 'Grey cement (market average)', co: null, price: 4119, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'متوسط السوق' }
    ]},
    brick: { label: 'الطوب', label_en: 'Bricks', short: 'طوب', short_en: 'Bricks', unit: 'جنيه / ألف طوبة', unit_en: 'EGP / 1,000 bricks', rows: [
      { name: 'طوب أحمر طفلي مثقب ١٩×٩×٦', lg: 'brick', name_en: 'Hollow clay brick 19×9×6', co: null, price: 3160, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'أسعار السوق (محاجر وتجار)' },
      { name: 'طوب أحمر طفلي مثقب ١٩×٩×١٢', lg: 'brick', name_en: 'Hollow clay brick 19×9×12', co: null, price: 3375, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'أسعار السوق (محاجر وتجار)' },
      { name: 'طوب أحمر طفلي مثقب ٢٥×١٢×١٢', lg: 'brick', name_en: 'Hollow clay brick 25×12×12', co: null, price: 3425, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'أسعار السوق (محاجر وتجار)' }
    ]},
    ceramic: { label: 'السيراميك', label_en: 'Ceramics', short: 'سيراميك', short_en: 'Ceramics', unit: 'جنيه / م²', unit_en: 'EGP / m²', rows: [
      { name: 'سيراميك حوائط كليوباترا ٣٠×٦٠ فرز أول', lg: 'cleopatra', name_en: 'Cleopatra wall tiles 30×60, 1st grade', co: null, price: 208, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'سعر معرض تجزئة' },
      { name: 'سيراميك أرضيات كليوباترا ٦٠×٦٠ فرز أول', lg: 'cleopatra', name_en: 'Cleopatra floor tiles 60×60, 1st grade', co: null, price: 244, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'سعر معرض تجزئة' },
      { name: 'بورسلين ٦٠×١٢٠ فرز أول', name_en: 'Porcelain 60×120, 1st grade', co: null, price: 343, chg: 0, dir: 'f', upd: 'لم يتأكد', src: 'سعر معرض تجزئة' }
    ]},
    /* الألومنيوم: قائمة مصر للألومنيوم الشهرية (أرض المصنع، نجع حمادي، من غير ضريبة القيمة المضافة ١٤٪). chg = التغير عن قائمة الشهر اللي فات */
    aluminium: { label: 'الألومنيوم', label_en: 'Aluminium', short: 'ألومنيوم', short_en: 'Aluminium', unit: 'جنيه / طن', unit_en: 'EGP / ton', rows: [
      { name: 'سلندرات ألومنيوم (خامة القطاعات)', name_en: 'Aluminium billets / cylinders (extrusion feedstock)', co: null, price: 195000, chg: 4.88, dir: 'd', upd: 'قائمة ١ ديسمبر', src: 'قائمة مصر للألومنيوم (ديسمبر)' },
      { name: 'سلك ألومنيوم H12', name_en: 'Aluminium wire H12', co: null, price: 208000, chg: 4.59, dir: 'd', upd: 'قائمة ١ ديسمبر', src: 'قائمة مصر للألومنيوم (ديسمبر)' },
      { name: 'سلك ألومنيوم H14 (٩–٩٫٥ مم)', name_en: 'Aluminium wire H14 (9–9.5 mm)', co: null, price: 208150, chg: 4.58, dir: 'd', upd: 'قائمة ١ ديسمبر', src: 'قائمة مصر للألومنيوم (ديسمبر)' },
      { name: 'لفات ألومنيوم ٦ مم', name_en: 'Aluminium coils 6 mm', co: null, price: 216500, chg: 4.42, dir: 'd', upd: 'قائمة ١ ديسمبر', src: 'قائمة مصر للألومنيوم (ديسمبر)' },
      { name: 'لفات ألومنيوم على البارد', name_en: 'Cold-rolled aluminium coils', co: null, price: 217000, chg: 4.41, dir: 'd', upd: 'قائمة ١ ديسمبر', src: 'قائمة مصر للألومنيوم (ديسمبر)' },
      { name: 'شرائح ألومنيوم على البارد', name_en: 'Cold-rolled aluminium strips', co: null, price: 219000, chg: 4.37, dir: 'd', upd: 'قائمة ١ ديسمبر', src: 'قائمة مصر للألومنيوم (ديسمبر)' }
    ]}
  },

  /* ============ مواد البناء الحديثة في مصر · Modern materials (Egypt) — نشرة وزارة الإسكان الرسمية، شاملة الضريبة ومن غير النقل ============ */
  modern: { name: 'مواد البناء الحديثة', name_en: 'Modern building materials', cur: 'جنيه', cur_en: 'EGP', period: 'يوليو ٢٠٢٦', period_en: 'July 2026',
    src: 'وزارة الإسكان | الإدارة المركزية لمواد البناء', src_en: 'Ministry of Housing | Central Administration for Building Materials', src_url: 'https://mhuc.gov.eg/',
    groups: [
        { label: 'قطاعات الألومنيوم', label_en: 'Aluminium sections', unit: 'جنيه / طن', unit_en: 'EGP / ton', rows: [
          { name: 'قطاعات ألومنيوم فضي مؤكسد', name_en: 'Aluminium sections, silver anodised', price: 275000, chg: 1.79, dir: 'd', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'قطاعات ألومنيوم ملون', name_en: 'Aluminium sections, coloured', price: 300000, chg: 3.23, dir: 'd', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' }
        ]},
        { label: 'قطاعات UPVC (شبابيك)', label_en: 'UPVC window profiles', unit: 'جنيه / م²', unit_en: 'EGP / m²', rows: [
          { name: 'UPVC سحاب ٨٨ مم | زجاج مفرد', name_en: 'UPVC sliding 88 mm, single glazing', price: 4296, chg: 3.0, dir: 'd', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'UPVC مفصلي ٧٢ مم | زجاج مفرد', name_en: 'UPVC hinged 72 mm, single glazing', price: 4402, chg: null, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' }
        ]},
        { label: 'ألواح الجبس بورد', label_en: 'Gypsum board', unit: 'جنيه / لوح ١٫٢×٣ م', unit_en: 'EGP / 1.2×3 m board', rows: [
          { name: 'جبس بورد عادي ١٢٫٥ مم', name_en: 'Standard gypsum board 12.5 mm', price: 367, chg: 1.08, dir: 'd', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'جبس بورد مقاوم للحريق ١٢٫٥ مم', name_en: 'Fire-resistant gypsum board 12.5 mm', price: 447, chg: null, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'جبس بورد مقاوم للرطوبة ١٢٫٥ مم', name_en: 'Moisture-resistant gypsum board 12.5 mm', price: 447, chg: null, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' }
        ]},
        { label: 'العزل الحراري والمائي', label_en: 'Thermal insulation and waterproofing', unit: 'جنيه', unit_en: 'EGP', rows: [
          { name: 'بوليسترين ٣٦ كجم/م³ (م³)', name_en: 'Polystyrene 36 kg/m³ (per m³)', price: 3813.3, chg: 0, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'بوليسترين ٣٢ كجم/م³ (م³)', name_en: 'Polystyrene 32 kg/m³ (per m³)', price: 3186.3, chg: 0, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'لفائف بيتومين بوليستر ٣ مم (م²)', name_en: 'Bitumen membrane, polyester, 3 mm (per m²)', price: 167, chg: 0, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'لفائف بيتومين فايبر جلاس ٣ مم (م²)', name_en: 'Bitumen membrane, fibreglass, 3 mm (per m²)', price: 141, chg: 0, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'دهان عازل حراري وصوتي (كجم)', name_en: 'Thermal and sound insulating paint (per kg)', price: 107, chg: 0, dir: 'f', upd: 'سبتمبر ٢٠٢٦', src: 'ملحق النشرة (المواد الحديثة) | وزارة الإسكان' },
          { name: 'دهان مطاطي عازل للمياه (كجم)', name_en: 'Flexible waterproof rubber paint (per kg)', price: 156, chg: 0, dir: 'f', upd: 'سبتمبر ٢٠٢٦', src: 'ملحق النشرة (المواد الحديثة) | وزارة الإسكان' }
        ]},
        { label: 'الزجاج', label_en: 'Glass', unit: 'جنيه / م²', unit_en: 'EGP / m²', rows: [
          { name: 'زجاج شفاف ٦ مم', name_en: 'Clear glass 6 mm', price: 661, chg: 0, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' },
          { name: 'زجاج سيكوريت شفاف ٦ مم', name_en: 'Toughened clear glass 6 mm', price: 798, chg: 0, dir: 'f', upd: 'يوليو ٢٠٢٦', src: 'نشرة أسعار مواد البناء | وزارة الإسكان' }
        ]}
    ]},

  /* ============ التكييفات · Air conditioners (Egypt) — سعر البيع المعلن عند موزعين معتمدين، شامل الضريبة ومن غير التركيب. مفيش سعر أرض مصنع منشور للتكييفات ============ */
  ac: { name: 'التكييفات', name_en: 'Air conditioners', cur: 'جنيه', cur_en: 'EGP', period: 'ديسمبر ٢٠٢٦', period_en: 'December 2026',
    groups: [
        { label: 'تكييف سبليت ١٫٥ حصان بارد/ساخن (١٢ ألف وحدة)', label_en: 'Split AC 1.5 HP cool/heat (12,000 BTU)', unit: 'جنيه / جهاز', unit_en: 'EGP / unit', rows: [
          { name: 'كاريير أوبتيماكس برو 53QHCT12N | عادي', name_en: 'Carrier Optimax Pro 53QHCT12N | non-inverter', price: 26985, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: '2B | سعر البيع المعلن' },
          { name: 'شارب AY-AP12ZHE | عادي', name_en: 'Sharp AY-AP12ZHE | non-inverter', price: 28390, chg: null, dir: 'f', upd: 'أكتوبر ٢٠٢٦', src: 'بي تك (B.TECH) | سعر البيع المعلن' },
          { name: 'إل جي DualCool S4-W12JA2MA | إنفرتر', name_en: 'LG DualCool S4-W12JA2MA | inverter', price: 31288, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'بي تك (B.TECH) | سعر البيع المعلن' }
        ]},
        { label: 'تكييف سبليت ٢٫٢٥ حصان بارد/ساخن (١٨ ألف وحدة)', label_en: 'Split AC 2.25 HP cool/heat (18,000 BTU)', unit: 'جنيه / جهاز', unit_en: 'EGP / unit', rows: [
          { name: 'كاريير أوبتيماكس QHCT18N | عادي', name_en: 'Carrier Optimax QHCT18N | non-inverter', price: 40348, chg: null, dir: 'f', upd: 'أكتوبر ٢٠٢٦', src: 'بي تك (B.TECH) | سعر البيع المعلن' },
          { name: 'شارب AY-AP18ZHE | عادي', name_en: 'Sharp AY-AP18ZHE | non-inverter', price: 43458, chg: null, dir: 'f', upd: 'أكتوبر ٢٠٢٦', src: 'بي تك (B.TECH) | سعر البيع المعلن' },
          { name: 'إل جي DualCool S4-W18KL2MA | إنفرتر', name_en: 'LG DualCool S4-W18KL2MA | inverter', price: 48199, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'بي تك (B.TECH) | سعر البيع المعلن' }
        ]},
        { label: 'تكييف سبليت ٣ حصان بارد/ساخن (٢٤ ألف وحدة)', label_en: 'Split AC 3 HP cool/heat (24,000 BTU)', unit: 'جنيه / جهاز', unit_en: 'EGP / unit', rows: [
          { name: 'كاريير 38QHCT24 | عادي', name_en: 'Carrier 38QHCT24 | non-inverter', price: 43999, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'بي تك (B.TECH) | سعر البيع المعلن' },
          { name: 'إل جي DualCool S4-W24K22ME | إنفرتر', name_en: 'LG DualCool S4-W24K22ME | inverter', price: 52710, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'بي تك (B.TECH) | سعر البيع المعلن' }
        ]}
    ]},

  /* ============ الأدوات الصحية · Sanitary ware (Egypt) — سعر البيع المعلن في معارض المشرقي، الأبيض، من غير التركيب ============ */
  sanitary: { name: 'الأدوات الصحية', name_en: 'Sanitary ware', cur: 'جنيه', cur_en: 'EGP', period: 'ديسمبر ٢٠٢٦', period_en: 'December 2026',
    groups: [
        { label: 'أطقم حمام (قاعدة + حوض) أبيض', label_en: 'Bathroom sets (toilet + basin), white', unit: 'جنيه / طقم', unit_en: 'EGP / set', rows: [
          { name: 'إيديال ستاندرد Space | حوض ٥٥ سم | معلّق', name_en: 'Ideal Standard Space | 55 cm basin | wall-hung', price: 6189, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'إيديال ستاندرد Plan | حوض ٦٥ سم | عمود طويل', name_en: 'Ideal Standard Plan | 65 cm basin | full pedestal', price: 7966, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'ديورافيت D-Code Plus | حوض ٥٠ سم', name_en: 'Duravit D-Code Plus | 50 cm basin', price: 10590, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'ديورافيت D-Code Plus | حوض ٤٥ سم | معلّق', name_en: 'Duravit D-Code Plus | 45 cm basin | wall-hung', price: 11855, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'ديورافيت DuraStyle | حوض ٦٠ سم | معلّق', name_en: 'Duravit DuraStyle | 60 cm basin | wall-hung', price: 16895, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'روكا New Gap | حوض ٦٥ سم', name_en: 'Roca New Gap | 65 cm basin', price: 10969, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'روكا Gap | حوض ٦٥ سم | عمود طويل', name_en: 'Roca Gap | 65 cm basin | full pedestal', price: 11099, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'روكا Meridian | حوض ٦٥ سم', name_en: 'Roca Meridian | 65 cm basin', price: 13532, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' }
        ]},
        { label: 'قواعد وخزانات دفن أبيض', label_en: 'Toilets and concealed cisterns, white', unit: 'جنيه / قطعة', unit_en: 'EGP / piece', rows: [
          { name: 'قاعدة معلّقة ديورافيت DuraStyle ٣٧×٦٢ سم', name_en: 'Duravit DuraStyle wall-hung toilet 37×62 cm', price: 7900, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'خزان دفن ديورافيت + قاعدة معلّقة D-Neo بغطاء هادئ', name_en: 'Duravit concealed cistern + D-Neo wall-hung toilet, soft-close', price: 14825, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' },
          { name: 'قاعدة كومبينيشن ديورافيت DuraStyle Comfort بغطاء هادئ', name_en: 'Duravit DuraStyle Comfort close-coupled toilet, soft-close', price: 15140, chg: null, dir: 'f', upd: 'ديسمبر ٢٠٢٦', src: 'المشرقي للسيراميك | سعر البيع المعلن' }
        ]}
    ]},

  /* ============ الخليج · Gulf — أسعار رسمية بس، بالعملة المحلية. دولة من غير مصدر موثوق تفضل soon: true ============ */
  gulf: {
    sa: { name: 'السعودية', name_en: 'Saudi Arabia', cur: 'ريال', cur_en: 'SAR', period: 'أكتوبر ٢٠٢٦', period_en: 'October 2026',
      src: 'الهيئة العامة للإحصاء | نشرة متوسط الأسعار', src_en: 'GASTAT | Average Prices Bulletin', src_url: 'https://www.stats.gov.sa/',
      groups: [
        { id: 'aluminium', label: 'قطاعات الألمنيوم', label_en: 'Aluminium sections', unit: 'ريال / عود ٥٫٨ م', unit_en: 'SAR / 5.8 m length', rows: [
          { name: 'ألمنيوم حلق جنب سعودي', name_en: 'Saudi aluminium side frame section', price: 104, chg: 0.3, dir: 'd', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' }
        ]},
        { id: 'steel', label: 'حديد التسليح', label_en: 'Rebar steel', unit: 'ريال / طن', unit_en: 'SAR / ton', rows: [
          { name: 'حديد تسليح ٦ مم', name_en: 'Rebar 6 mm', price: 4057.2, chg: 0.2, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'حديد تسليح ٨ مم', name_en: 'Rebar 8 mm', price: 3141, chg: 0.9, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'حديد تسليح ١٠ مم', name_en: 'Rebar 10 mm', price: 3193.8, chg: 1, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'حديد تسليح ١٢ مم', name_en: 'Rebar 12 mm', price: 3133.2, chg: 0.3, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'حديد تسليح ١٤ مم', name_en: 'Rebar 14 mm', price: 3137.4, chg: 0.3, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'حديد تسليح ١٦ مم', name_en: 'Rebar 16 mm', price: 3136.2, chg: 0.6, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'حديد تسليح ١٨ مم', name_en: 'Rebar 18 mm', price: 3134.1, chg: 0.4, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' }
        ]},
        { id: 'cement', label: 'الأسمنت والجبس', label_en: 'Cement and gypsum', unit: 'ريال / كيس', unit_en: 'SAR / bag', rows: [
          { name: 'أسمنت أسود (كيس ٥٠ كجم)', name_en: 'Black cement (50 kg bag)', price: 15.7, chg: 0.9, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'أسمنت أبيض وطني (كيس ٥٠ كجم)', name_en: 'National white cement (50 kg bag)', price: 38, chg: 0.5, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'جبس وطني (كيس ٤٠ كجم)', name_en: 'National gypsum (40 kg bag)', price: 15.9, chg: 0.1, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' }
        ]},
        { id: 'concrete', label: 'الخرسانة الجاهزة', label_en: 'Ready-mix concrete', unit: 'ريال / م³', unit_en: 'SAR / m³', rows: [
          { name: 'خرسانة عادية ٢٥٠', name_en: 'Plain concrete grade 250', price: 193.3, chg: 0, dir: 'f', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'خرسانة مقاومة ٢٥٠', name_en: 'Resistant concrete grade 250', price: 201.6, chg: 0, dir: 'f', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'خرسانة عادية ٣٥٠', name_en: 'Plain concrete grade 350', price: 212.3, chg: 0.1, dir: 'd', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'خرسانة مقاومة ٣٥٠', name_en: 'Resistant concrete grade 350', price: 221.8, chg: 0.1, dir: 'd', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' }
        ]},
        { id: 'cables', label: 'الأسلاك والكابلات الكهربائية', label_en: 'Electrical wires and cables', unit: 'ريال / متر', unit_en: 'SAR / m', rows: [
          { name: 'سلك كهربائي ٢٫٥ مم', name_en: 'Electrical wire 2.5 mm', price: 1.5, chg: 0.7, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'سلك كهربائي ٤ مم', name_en: 'Electrical wire 4 mm', price: 2.2, chg: 0.9, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'سلك كهربائي ٦ مم', name_en: 'Electrical wire 6 mm', price: 3.4, chg: 1.2, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'كابل ١٠ مم', name_en: 'Cable 10 mm', price: 27.5, chg: 1, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'كابل ٢٥ مم', name_en: 'Cable 25 mm', price: 60.9, chg: 0.1, dir: 'd', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'كابل ٥٠ مم', name_en: 'Cable 50 mm', price: 113, chg: 0.4, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'كابل ٧٠ مم', name_en: 'Cable 70 mm', price: 163.5, chg: 0.5, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'كابل ٩٥ مم', name_en: 'Cable 95 mm', price: 219.4, chg: 1, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'كابل ١٢٠ مم', name_en: 'Cable 120 mm', price: 268, chg: 1.5, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'كابل ٣٠٠ مم', name_en: 'Cable 300 mm', price: 664.7, chg: 1, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' }
        ]},
        { id: 'blocks', label: 'البلك الأسود', label_en: 'Black concrete block', unit: 'ريال / ١٠٠٠ بلكة', unit_en: 'SAR / 1,000 blocks', rows: [
          { name: 'بلك أسود ١٥ سم', name_en: 'Black block 15 cm', price: 1678.98, chg: null, dir: 'f', upd: 'مايو ٢٠٢٦', src: 'هيئة المقاولين السعودية | تقرير أسعار مواد البناء' },
          { name: 'بلك أسود ٢٠ سم', name_en: 'Black block 20 cm', price: 1735.95, chg: null, dir: 'f', upd: 'مايو ٢٠٢٦', src: 'هيئة المقاولين السعودية | تقرير أسعار مواد البناء' }
        ]},
        { id: 'tiles', label: 'البلاط', label_en: 'Tiles', unit: 'ريال / م²', unit_en: 'SAR / m²', rows: [
          { name: 'بلاط رخام مجروش محلي', name_en: 'Local crushed-marble tiles', price: 23.3, chg: 0.5, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' }
        ]},
        { id: 'sand', label: 'الرمل', label_en: 'Sand', unit: 'ريال / م³', unit_en: 'SAR / m³', rows: [
          { name: 'رمل أبيض ناعم', name_en: 'White fine sand', price: 79.3, chg: 3.7, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'رمل وبحص (مخلوط)', name_en: 'Sand and gravel (mixed)', price: 53.7, chg: 0.9, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' },
          { name: 'رمل أحمر', name_en: 'Red sand', price: 39.2, chg: 0.9, dir: 'u', upd: 'أكتوبر ٢٠٢٦', src: 'متوسط الأسعار | الهيئة العامة للإحصاء' }
        ]}
      ]},
    qa: { name: 'قطر', name_en: 'Qatar', cur: 'ريال قطري', cur_en: 'QAR', period: 'يونيو ٢٠٢٦', period_en: 'June 2026',
      src: 'هيئة الأشغال العامة (أشغال) | قائمة أسعار المواد', src_en: 'Ashghal | materials price list', src_url: 'https://www.ashghal.gov.qa/en/Services/Pages/PriceList.aspx?category=2',
      groups: [
        { id: 'steel', label: 'حديد التسليح', label_en: 'Rebar steel', unit: 'ريال قطري / طن', unit_en: 'QAR / ton', rows: [
          { name: 'حديد تسليح ٨ مم', name_en: 'Rebar 8 mm', price: 3125, chg: null, dir: 'f', upd: 'يونيو ٢٠٢٦', src: 'قائمة أسعار أشغال' },
          { name: 'حديد تسليح ١٠–٤٠ مم', name_en: 'Rebar 10–40 mm', price: 2990, chg: null, dir: 'f', upd: 'يونيو ٢٠٢٦', src: 'قائمة أسعار أشغال' }
        ]},
        { id: 'aggregates', label: 'الركام والرمل', label_en: 'Aggregates and sand', unit: 'ريال قطري / طن', unit_en: 'QAR / tonne', rows: [
          { name: 'رمل للخرسانة', name_en: 'Sand for concrete', price: 18, chg: null, dir: 'f', upd: 'سارية منذ أبريل ٢٠٢٢', src: 'أشغال | أسعار الركام (اتفاقية إطارية مع QPMC)' },
          { name: 'جابرو ٠–٥ مم', name_en: 'Gabbro 0–5 mm', price: 67, chg: null, dir: 'f', upd: 'سارية منذ أبريل ٢٠٢٢', src: 'أشغال | أسعار الركام (اتفاقية إطارية مع QPMC)' },
          { name: 'جابرو (باقي المقاسات)', name_en: 'Gabbro (other grades)', price: 77, chg: null, dir: 'f', upd: 'سارية منذ أبريل ٢٠٢٢', src: 'أشغال | أسعار الركام (اتفاقية إطارية مع QPMC)' },
          { name: 'جابرو مقاس واحد خشن', name_en: 'Gabbro single-sized coarse', price: 85, chg: null, dir: 'f', upd: 'سارية منذ أبريل ٢٠٢٢', src: 'أشغال | أسعار الركام (اتفاقية إطارية مع QPMC)' }
        ]}
      ]},
    ae: { name: 'الإمارات', name_en: 'UAE', cur: 'درهم', cur_en: 'AED', period: 'نوفمبر ٢٠٢٦', period_en: 'November 2026',
      src: 'صحيفة الخليج | استطلاع شهري لموردي ومقاولي البناء', src_en: 'Al Khaleej | monthly survey of suppliers and contractors', src_url: 'https://www.alkhaleej.ae/',
      groups: [
        { id: 'steel', label: 'حديد التسليح', label_en: 'Rebar steel', unit: 'درهم / طن', unit_en: 'AED / ton', rows: [
          { name: 'حديد تسليح (تسعيرة حديد الإمارات)', name_en: 'Rebar (Emirates Steel pricing)', price: 3050, chg: 0, dir: 'f', upd: 'نوفمبر ٢٠٢٦', src: 'صحيفة الخليج | استطلاع الموردين والمقاولين' }
        ]},
        { id: 'cement', label: 'الأسمنت والخرسانة', label_en: 'Cement and concrete', unit: 'درهم', unit_en: 'AED', rows: [
          { name: 'أسمنت (كيس)', name_en: 'Cement (bag)', price: 15.5, price_max: 16, chg: 0, dir: 'f', upd: 'نوفمبر ٢٠٢٦', src: 'صحيفة الخليج | استطلاع الموردين والمقاولين' },
          { name: 'خرسانة عادية (م³)', name_en: 'Plain concrete (m³)', price: 275, chg: 0, dir: 'f', upd: 'نوفمبر ٢٠٢٦', src: 'صحيفة الخليج | استطلاع الموردين والمقاولين' },
          { name: 'خرسانة مسلحة (م³)', name_en: 'Reinforced concrete (m³)', price: 300, chg: 0, dir: 'f', upd: 'نوفمبر ٢٠٢٦', src: 'صحيفة الخليج | استطلاع الموردين والمقاولين' }
        ]},
        { id: 'blocks', label: 'البلوك (من المواد الحديثة: البلوك الحراري)', label_en: 'Blocks (incl. modern thermal blocks)', unit: 'درهم / بلوكة', unit_en: 'AED / block', rows: [
          { name: 'بلوك مفرغ', name_en: 'Hollow block', price: 4.5, chg: 0, dir: 'f', upd: 'نوفمبر ٢٠٢٦', src: 'صحيفة الخليج | استطلاع الموردين والمقاولين' },
          { name: 'بلوك مصمت', name_en: 'Solid block', price: 5.3, chg: 0, dir: 'f', upd: 'نوفمبر ٢٠٢٦', src: 'صحيفة الخليج | استطلاع الموردين والمقاولين' },
          { name: 'بلوك حراري (عازل)', name_en: 'Thermal (insulated) block', price: 8.3, price_max: 8.5, chg: 0, dir: 'f', upd: 'نوفمبر ٢٠٢٦', src: 'صحيفة الخليج | استطلاع الموردين والمقاولين' }
        ]}
      ]},
    kw: { name: 'الكويت', name_en: 'Kuwait', cur: 'دينار', cur_en: 'KWD', period: 'ديسمبر ٢٠٢٦', period_en: 'December 2026',
      src: 'كالانيش (Kallanish) | تقرير سوق الحديد، ٣٠ نوفمبر ٢٠٢٦', src_en: 'Kallanish steel market report, 30 Nov 2026', src_url: 'https://www.kallanish.com/en/news/steel/market-reports/article-details/kuwaits-benchmark-mill-lifts-rebar-price-1126/',
      groups: [
        { id: 'steel', label: 'حديد التسليح', label_en: 'Rebar steel', unit: 'دينار / طن', unit_en: 'KWD / ton', rows: [
          { name: 'حديد تسليح | المصنع المرجعي (تسليم المصنع، توريد ديسمبر)', name_en: 'Rebar | benchmark mill (ex-works, December rolling)', price: 220, chg: null, dir: 'u', upd: 'ديسمبر ٢٠٢٦', src: 'كالانيش (Kallanish) | تقرير سوق الحديد' }
        ]}
      ]},
    om: { name: 'عُمان', name_en: 'Oman', cur: 'ريال عماني', cur_en: 'OMR', soon: true },
    bh: { name: 'البحرين', name_en: 'Bahrain', cur: 'دينار', cur_en: 'BHD', period: 'نوفمبر ٢٠٢٦', period_en: 'November 2026',
      src: 'كالانيش (Kallanish) | تقرير سوق الحديد، ٩ نوفمبر ٢٠٢٦', src_en: 'Kallanish steel market report, 9 Nov 2026', src_url: 'https://www.kallanish.com/en/news/steel/market-reports/article-details/bahrain-rebar-prices-steady-as-saudi-offers-ease-1126/',
      groups: [
        { id: 'steel', label: 'حديد التسليح', label_en: 'Rebar steel', unit: 'دينار / طن', unit_en: 'BHD / ton', rows: [
          { name: 'حديد تسليح سعودي (عروض، تسليم الموقع بالآجل)', name_en: 'Saudi rebar offers (delivered, on credit)', price: 265, price_max: 266, chg: null, dir: 'd', upd: 'نوفمبر ٢٠٢٦', src: 'كالانيش (Kallanish) | تقرير سوق الحديد' }
        ]}
      ]},
  },

  /* ============ افتراضات الحاسبات (تقديرية — عدّلها حسب السوق) · Calculator assumptions (demo) ============ */
  calc: {
    build: {
      steelKg: 50, cementKg: 220, bricks: 110, sandM3: 0.45, gravelM3: 0.3, foundationPct: 12,
      sandPrice: 350, gravelPrice: 570,
      labour: { econ: 900, mid: 1200, high: 1600 }
    },
    facade: {
      floorHeight: 3, openingsPct: 20,
      types: [
        { id: 'paint', name: 'دهان واجهات خارجي', name_en: 'Exterior paint', rate: 220, needsPlaster: true },
        { id: 'graffiti', name: 'دهان جرافيت / رشة', name_en: 'Textured (graffiato) paint', rate: 300, needsPlaster: true },
        { id: 'hashemi', name: 'حجر هاشمي', name_en: 'Hashemi stone', rate: 1100 },
        { id: 'stone', name: 'حجر طبيعي', name_en: 'Natural stone', rate: 900 },
        { id: 'marble', name: 'رخام / جرانيت', name_en: 'Marble / granite', rate: 1800 },
        { id: 'cladding', name: 'كلادينج (ألوكوبوند)', name_en: 'Aluminium cladding', rate: 2200 },
        { id: 'glass', name: 'واجهة زجاج (كيرتن وول)', name_en: 'Glass curtain wall', rate: 3500 }
      ],
      plaster: 250, scaffold: 80, insulation: 180, cornice: 450
    },
    finish: {
      levels: { econ: 'اقتصادي', mid: 'متوسط', high: 'سوبر لوكس' },
      levels_en: { econ: 'Economy', mid: 'Standard', high: 'Premium' },
      items: [
        { id: 'elec', name: 'كهرباء (تأسيس وتشطيب)', name_en: 'Electrical (rough-in + finish)', per: 'm2', rate: { econ: 350, mid: 550, high: 900 } },
        { id: 'plumb', name: 'سباكة (لكل حمام ومطبخ)', name_en: 'Plumbing (per bathroom & kitchen)', per: 'wet', rate: { econ: 9000, mid: 15000, high: 25000 } },
        { id: 'plaster', name: 'محارة', name_en: 'Plastering', per: 'm2', rate: { econ: 450, mid: 600, high: 800 } },
        { id: 'floor', name: 'أرضيات سيراميك / بورسلين', name_en: 'Ceramic / porcelain flooring', per: 'm2', rate: { econ: 450, mid: 800, high: 1500 } },
        { id: 'paint', name: 'دهانات', name_en: 'Painting', per: 'm2', rate: { econ: 300, mid: 500, high: 900 } },
        { id: 'gypsum', name: 'جبس بورد وأسقف', name_en: 'Gypsum board & ceilings', per: 'm2', rate: { econ: 0, mid: 350, high: 700 }, optional: true },
        { id: 'doors', name: 'أبواب وشبابيك', name_en: 'Doors & windows', per: 'm2', rate: { econ: 600, mid: 1000, high: 1800 } },
        { id: 'bath', name: 'تجهيز حمام (أدوات صحية + حوائط)', name_en: 'Bathroom fit-out (fixtures + wall tiles)', per: 'bath', rate: { econ: 25000, mid: 45000, high: 90000 } },
        { id: 'kitchen', name: 'مطبخ', name_en: 'Kitchen', per: 'one', rate: { econ: 30000, mid: 60000, high: 120000 }, optional: true }
      ]
    }
  },

  history: { label: 'حديد عز', label_en: 'Ezz Steel', points: [43050, 43050, 43050, 43050, 43050, 40850, 40850, 40850] },

  /* ============ تاريخ الأسعار · Price history ============
     قراءات حقيقية بس: كل نقطة = سعر منشور فعلاً في تاريخها، ومعاه رابط المصدر (أو null = جدول الموقع نفسه يوم التحديث).
     ممنوع نقط متخيلة أو محسوبة. المفتاح: مادة مصر (steel…) أو 'sa.steel' لمجموعة دولة خليجية.
     ref: الصف اللي بنتابعه (co = كود الشركة، أو i = رقم الصف في الجدول). التحديث اليومي يضيف [تاريخ, سعر, null] لو السعر اتغير.
     Real readings only: [ISO date, price, source URL or null = this site's own table that day]. Never invented or derived points. */
  hist: {
    steel: { ref: { co: 'ezz' }, name: 'حديد عز (أطوال)', name_en: 'Ezz Steel (bars)', note: 'سعر أرض المصنع (قائمة اليوم السابع اليومية)', note_en: 'Ex-factory price (Youm7 daily list)', pts: [
      ['2026-07-07', 39850, 'https://amwalalghad.com/2026/07/07/%d8%b9%d8%b2-%d8%b9%d9%86%d8%af-39850-%d8%ac%d9%86%d9%8a%d9%87%d9%8b%d8%a7-%d8%a7%d9%84%d9%82%d8%a7%d8%a6%d9%85%d8%a9-%d8%a7%d9%84%d9%83%d8%a7%d9%85%d9%84%d8%a9-%d9%84%d8%a3%d8%b3%d8%b9%d8%a7%d8%b1/'],
      ['2026-08-01', 39850, 'https://www.youm7.com/story/2026/8/1/%D8%B3%D8%B9%D8%B1-%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF-%D8%A7%D9%84%D9%8A%D9%88%D9%85-%D8%A7%D9%84%D8%B3%D8%A8%D8%AA-1-%D8%A3%D8%BA%D8%B3%D8%B7%D8%B3-2026-%D8%A8%D9%83%D9%85-%D8%A7%D9%84%D8%B7%D9%86/7499663'],
      ['2026-09-01', 39850, 'https://banker.news/150719'],
      ['2026-10-01', 40850, 'https://amwalalghad.com/2026/09/22/%D8%AD%D8%AF%D9%8A%D8%AF-%D8%B9%D8%B2-%D9%8A%D8%B1%D9%81%D8%B9-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF-1000-%D8%AC%D9%86%D9%8A%D9%87-%D9%84%D9%84%D8%B7%D9%86-%D8%A8%D8%AF/'],
      ['2026-10-25', 42050, 'https://amwalalghad.com/2026/10/24/%D8%B4%D8%B1%D9%83%D8%A7%D8%AA-%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF-%D8%AA%D8%B1%D9%81%D8%B9-%D8%A7%D9%84%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-1200-%D8%AC%D9%86%D9%8A%D9%87-%D9%84%D9%84%D8%B7%D9%86-%D8%A8/'],
      ['2026-11-09', 43050, 'https://www.shorouknews.com/news/view.aspx?cdate=09112026&id=4542a2eb-948e-4074-a56b-e485a36da39b'],
      ['2026-12-14', 43050, 'https://www.egyin.com/article/166580/%D8%AD%D8%AF%D9%8A%D8%AF-%D8%B9%D8%B2-%D8%B9%D9%86%D8%AF-44-6-%D8%A3%D9%84%D9%81-%D8%AC%D9%86%D9%8A%D9%87'],
      ['2026-12-16', 43050, null],
      ['2026-12-18', 40850, 'https://www.youm7.com/story/2026/12/18/%D8%B3%D8%B9%D8%B1-%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF-%D8%A7%D9%84%D9%8A%D9%88%D9%85-%D8%A7%D9%84%D8%AC%D9%85%D8%B9%D8%A9-18-%D8%AF%D9%8A%D8%B3%D9%85%D8%A8%D8%B1-2026-%D9%84%D8%AF%D9%89-%D8%A7%D9%84%D9%85%D9%88%D8%B2%D8%B9%D9%8A%D9%86/7659290']
    ]},
    cement: { ref: { co: 'suezcem' }, name: 'أسمنت السويس', name_en: 'Suez Cement', pts: [
      ['2026-11-05', 3880, 'https://www.banker.news/158997'],
      ['2026-11-30', 3880, 'https://www.banker.news/163589'],
      ['2026-12-07', 3880, 'https://www.banker.news/164919'],
      ['2026-12-14', 3880, null],
      ['2026-12-16', 3880, null]
    ]},
    aluminium: { ref: { i: 0 }, name: 'سلندرات ألومنيوم (قائمة مصر للألومنيوم)', name_en: 'Aluminium billets (Egyptalum list)', note: 'القائمة الشهرية، سارية من أول الشهر', note_en: 'Monthly list, valid from the 1st', pts: [
      ['2026-10-01', 190000, 'https://www.egyin.com/article/151766/%D8%A7%D9%84%D8%A3%D9%84%D9%88%D9%85%D9%86%D9%8A%D9%88%D9%85-%D9%8A%D8%AF%D8%AE%D9%84-%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1-%D9%85%D8%AA%D8%A3%D8%AB%D8%B1%D8%A7-%D8%A8%D8%A7%D9%84%D8%AA%D8%AD%D8%B1%D9%83%D8%A7%D8%AA-%D8%A7%D9%84%D8%B9%D8%A7%D9%84%D9%85%D9%8A%D8%A9-%C2%AB%D9%85%D8%B5%D8%B1'],
      ['2026-11-01', 205000, 'https://www.egyin.com/article/157950/%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D8%A3%D9%84%D9%88%D9%85%D9%86%D9%8A%D9%88%D9%85-%D9%81%D9%8A-%D9%85%D8%B5%D8%B1-%D8%AE%D9%84%D8%A7%D9%84-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1-2026'],
      ['2026-12-01', 195000, 'https://amwalalghad.com/ndn0']
    ]}
  },

  companies: [
    { id: 'ezz', "logo": "ezz.png", k: 'steel', name: 'حديد عز', name_en: 'Ezz Steel', kind: 'مصنع حديد', kind_en: 'Steel maker', about: 'من أكبر منتجي حديد التسليح في مصر، وسعره غالبًا بيتاخد كمرجع للسوق.', about_en: "One of Egypt's largest rebar producers; its price is often used as the market benchmark." },
    { id: 'beshay', "logo": "beshay.png", k: 'steel', name: 'حديد بشاي', name_en: 'Beshay Steel', kind: 'مصنع حديد', kind_en: 'Steel maker', about: 'من الماركات الكبيرة في حديد التسليح، ومنتشر في القاهرة والوجه البحري.', about_en: 'A major rebar brand, widely available in Cairo and the Delta.' },
    { id: 'garhy', "logo": "garhy.png", k: 'steel', name: 'حديد الجارحي', name_en: 'El Garhy Steel', kind: 'مصنع حديد', kind_en: 'Steel maker', about: 'ماركة معروفة في حديد التسليح بأسعار في الشريحة المتوسطة.', about_en: 'A well-known rebar brand in the mid price range.' },
    { id: 'suezsteel', "logo": "suezsteel.png", k: 'steel', name: 'حديد السويس للصلب', name_en: 'Suez Steel', kind: 'مصنع حديد', kind_en: 'Steel maker', about: 'من مصانع الحديد الكبيرة، وسعره عادة قريب من الشريحة العليا.', about_en: 'A major steel maker usually priced near the top tier.' },
    { id: 'masreyeen', "logo": "masreyeen.png", k: 'steel', name: 'حديد المصريين', name_en: 'El Masreyeen Steel', kind: 'مصنع حديد', kind_en: 'Steel maker', about: 'ماركة منتشرة في سوق الحديد الاستثماري.', about_en: 'A common brand in the value rebar segment.' },
    { id: 'marakby', "logo": "marakby.png", k: 'steel', name: 'حديد المراكبي', name_en: 'El Marakby Steel', kind: 'مصنع حديد', kind_en: 'Steel maker', about: 'بيعلن أسعار منفصلة للأطوال واللفائف.', about_en: 'Publishes separate prices for bars and coils.' },
    { id: 'suezcem', "logo": "suezcem.png", k: 'cement', name: 'أسمنت السويس', name_en: 'Suez Cement', kind: 'شركة أسمنت', kind_en: 'Cement producer', about: 'من أكبر منتجي الأسمنت الرمادي والمقاوم في مصر.', about_en: 'One of Egypt’s largest producers of grey and sulphate-resistant cement.' },
    { id: 'bsuef', "logo": "bsuef.png", k: 'cement', name: 'أسمنت مصر بني سويف', name_en: 'Misr Beni Suef Cement', kind: 'شركة أسمنت', kind_en: 'Cement producer', about: 'من أشهر شركات الأسمنت في الصعيد.', about_en: 'One of the best-known cement producers in Upper Egypt.' }
  ],

  posts: [
    {"slug": "egypt-building-permits-2026", "banner": "egypt-building-permits-2026.jpg", "k": "guide", "title": "رخصة البناء في مصر ٢٠٢٦: الخطوات والمستندات والمدة وآخر الأخبار", "title_en": "Building Permits in Egypt 2026: Steps, Documents, Timelines and Latest News", "excerpt": "بيان صلاحية الموقع في ٢٠ يوم عمل، والرخصة في ٢٦، والتقديم بقى أونلاين. الخطوات والمستندات وعدد الأدوار وآخر أخبار التصالح.", "excerpt_en": "Site-validity statement in 20 working days, the permit in 26, and online filing. Steps, documents, allowed floors and the latest on reconciliation.", "date": "١٦ ديسمبر ٢٠٢٦", "date_en": "16 Dec 2026", "read": "٩ دقايق", "read_en": "10 min"},
    {"slug": "red-cement-lightweight-brick", "banner": "red-cement-lightweight-brick.jpg", "k": "compare", "title": "طوب أحمر ولا أسمنتي ولا خفيف؟ مقارنة بالسعر والوزن والعزل", "title_en": "Red, cement or lightweight brick? Price, weight and insulation compared", "excerpt": "الأرخص في الألف مش دايمًا الأرخص في المتر. وأخف طوبة ممكن توفّر في الهيكل.", "excerpt_en": "Cheapest per thousand is not always cheapest per m². And the lightest block can save on the frame.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "building-materials-prices-dec-week2", "banner": "building-materials-prices-dec-week2.jpg", "k": "prices", "title": "ملخص أسعار مواد البناء: الأسبوع التاني من ديسمبر", "title_en": "Building materials prices: second week of December", "excerpt": "الحديد ثابت، والأسمنت على قائمة جديدة من غير زيادة كبيرة، والسولار زاد. إيه اللي اتغيّر وإيه معناه ليك.", "excerpt_en": "Steel steady, cement on a new list with no big rise, and diesel more expensive. What changed and what it means for you.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "bathroom-kitchen-tiles-guide", "banner": "bathroom-kitchen-tiles-guide.jpg", "k": "guide", "title": "إزاي تختار سيراميك الحمام والمطبخ من غير ما تندم", "title_en": "How to choose bathroom and kitchen tiles without regrets", "excerpt": "مطفي ولا لامع؟ أي مقاس؟ وتحتاج كام متر؟ دليل عملي بأسعار النهارده.", "excerpt_en": "Matt or gloss? Which size? How many square metres? A practical guide with current prices.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "8 min"},
    {"slug": "facade-finish-cost-compare", "banner": "facade-finish-cost-compare.jpg", "k": "compare", "title": "تشطيب الواجهات: دهان ولا حجر ولا كلادينج؟ التكلفة للمتر", "title_en": "Facade finishes: paint, stone or cladding? Cost per m²", "excerpt": "الفرق بين أرخص وأغلى واجهة ممكن يوصل عشر أضعاف. اعرف بتدفع في إيه.", "excerpt_en": "The gap between the cheapest and dearest facade can be tenfold. Know what you are paying for.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "check-rebar-weight-spec", "banner": "check-rebar-weight-spec.jpg", "k": "guide", "title": "إزاي تتأكد إن الحديد اللي وصلك مطابق للوزن والمواصفة", "title_en": "How to check that the rebar you received matches the weight and spec", "excerpt": "ميزان، ومتر، وجدول أوزان. ٢٠ دقيقة في الموقع ممكن توفّر عليك آلاف.", "excerpt_en": "A scale, a tape measure and a weight table. Twenty minutes on site can save you thousands.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "sand-gravel-prices-estimate", "banner": "sand-gravel-prices-estimate.jpg", "k": "prices", "title": "أسعار الرمل والزلط، وتحسب احتياجك منهم إزاي", "title_en": "Sand and gravel prices, and how to estimate how much you need", "excerpt": "سعر المتر في المحجر حاجة، وسعره لحد الموقع حاجة تانية خالص. والفرق ده هو النقل.", "excerpt_en": "The price per m³ at the quarry and the price delivered to site are two very different numbers. The gap is transport.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "8 min"},
    {"slug": "what-moves-rebar-prices", "banner": "what-moves-rebar-prices.jpg", "k": "news", "title": "إيه اللي بيحرّك سعر الحديد؟ الدولار والبليت والطاقة", "title_en": "What moves rebar prices? The dollar, billets and energy", "excerpt": "سعر حديد عز ثابت من أول الشهر، بس الحكومة رفعت سعر الغاز لمصانع الحديد. إيه اللي بيحدد سعر الطن، وإمتى يتحرك.", "excerpt_en": "Ezz rebar has held steady since the start of the month, but the government has just raised gas prices for steel mills. What sets the price of a ton, and when it moves.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "ordinary-vs-sulphate-resistant-cement", "banner": "ordinary-vs-sulphate-resistant-cement.jpg", "k": "compare", "title": "أسمنت عادي ولا مقاوم للكبريتات؟", "title_en": "Ordinary or sulphate-resistant cement?", "excerpt": "المقاوم مش \"أسمنت أقوى\"، ده أسمنت لظروف معينة. وفرقه في الأساسات أقل مما تتخيل.", "excerpt_en": "Sulphate-resistant isn't \"stronger cement\"; it is cement for particular conditions. And it adds less to your foundations than you might think.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "finishing-cost-120m-flat-2026", "banner": "finishing-cost-120m-flat-2026.jpg", "k": "guide", "title": "تكلفة تشطيب شقة ١٢٠ متر: اقتصادي ومتوسط وسوبر لوكس", "title_en": "Finishing a 120 m² flat: economy, standard and premium", "excerpt": "نفس الشقة ممكن تتشطب بـ ٣٠٠ ألف أو بمليون. الفرق في الخامات والبنود، مش في المساحة.", "excerpt_en": "The same flat can be finished for EGP 300,000 or for a million. The difference is in materials and scope, not area.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "cost-build-100m-house-egypt-2026", "banner": "cost-build-100m-house-egypt-2026.jpg", "k": "guide", "title": "تكلفة بناء بيت ١٠٠ متر في مصر ٢٠٢٦", "title_en": "Cost of building a 100 m² house in Egypt, 2026", "excerpt": "خامات هيكل بيت ١٠٠ متر دور واحد بالأساسات حوالي ٣٩٥ لـ ٤٢٥ ألف جنيه بأسعار ديسمبر. ده الرقم، وده اللي مش داخل فيه.", "excerpt_en": "Frame materials for a single-storey 100 m² house with foundations come to about EGP 395,000 to 425,000 at December prices. Here is the figure, and what it leaves out.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٨ دقايق", "read_en": "8 min"},
    {"slug": "ezz-vs-beshay-vs-garhy-rebar", "banner": "ezz-vs-beshay-vs-garhy-rebar.jpg", "k": "compare", "title": "حديد عز ولا بشاي ولا الجارحي؟ مقارنة الماركات بالسعر والانتشار", "title_en": "Ezz, Beshay or El Garhy? Rebar brands compared", "excerpt": "الفرق بين عز والجارحي ١٦٥٠ جنيه في الطن. في بيت محتاج ٢٥ طن، ده حوالي ٤١ ألف جنيه. يستاهل ولا لأ؟", "excerpt_en": "Ezz costs EGP 1,650 a ton more than El Garhy. On a house that needs 25 tons, that is about EGP 41,000. Is it worth it?", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "building-materials-prices-week-1-december-2026", "banner": "building-materials-prices-week-1-december-2026.jpg", "k": "prices", "title": "ملخص أسعار مواد البناء: أول أسبوع في ديسمبر ٢٠٢٦", "title_en": "Building materials prices: first week of December 2026", "excerpt": "الحديد ثابت طول الأسبوع، والأسمنت اتحرك حركة بسيطة، وخبر الغاز هو اللي يستاهل تتابعه الأسبوع الجاي.", "excerpt_en": "Rebar held all week, cement moved slightly, and the gas news is the one to watch next week.", "date": "١٣ ديسمبر ٢٠٢٦", "date_en": "13 Dec 2026", "read": "٧ دقايق", "read_en": "7 min"},
    {"slug": "ceramic-vs-porcelain", "banner": "ceramic-vs-porcelain.jpg", "k": "compare", "title": "سيراميك ولا بورسلين؟ الفرق في السعر والعمر والاستخدام", "title_en": "Ceramic or porcelain? Price, lifespan and where to use each", "excerpt": "بتدفع زيادة حوالي ٤٠٪ في المتر عشان البورسلين. إمتى تستاهل وإمتى لأ.", "excerpt_en": "Porcelain costs roughly 40% more per m². When it is worth it, and when it is not.", "date": "٥ ديسمبر ٢٠٢٦", "date_en": "5 Dec 2026", "read": "٨ دقايق", "read_en": "7 min"},
    {"slug": "red-brick-sizes-count", "banner": "red-brick-sizes-count.jpg", "k": "guide", "title": "مقاسات الطوب الأحمر وأسعاره، وتحسب عدد الطوب للمتر إزاي", "title_en": "Red brick sizes and prices, and how many bricks you need per m²", "excerpt": "الطوب بيتباع بالألف، والفرق بين المقاسات أقل مما تتخيل.", "excerpt_en": "Bricks are sold per thousand, and the gap between sizes is smaller than you think.", "date": "٥ ديسمبر ٢٠٢٦", "date_en": "5 Dec 2026", "read": "٨ دقايق", "read_en": "7 min"},
    {"slug": "cement-prices-december-2026", "banner": "cement-prices-december-2026.jpg", "k": "prices", "title": "أسعار الأسمنت في ديسمبر ٢٠٢٦: الفرق بين الشركات وسعر الشيكارة", "title_en": "Cement prices in December 2026: the gap between brands, and the price per bag", "excerpt": "الفرق بين أغلى وأرخص أسمنت رمادي حوالي ٢٣٠ جنيه في الطن.", "excerpt_en": "About EGP 230 per ton separates the dearest and cheapest grey cement.", "date": "٥ ديسمبر ٢٠٢٦", "date_en": "5 Dec 2026", "read": "٨ دقايق", "read_en": "7 min"},
    {"slug": "estimate-steel-cement-home", "banner": "estimate-steel-cement-home.jpg", "k": "guide", "title": "إزاي تحسب كمية الحديد والأسمنت لبيتك قبل ما تكلم المقاول", "title_en": "How to estimate steel and cement for your home before you call a contractor", "excerpt": "معادلات بسيطة تخليك تعرف الرقم التقريبي وتراجع أي عرض سعر.", "excerpt_en": "Simple rules of thumb to get a ballpark figure and check any quote.", "date": "٥ ديسمبر ٢٠٢٦", "date_en": "5 Dec 2026", "read": "٨ دقايق", "read_en": "8 min"},
    {"slug": "factory-vs-market-steel-price", "banner": "factory-vs-market-steel-price.jpg", "k": "prices", "title": "ليه سعر الحديد في السوق أغلى من سعر المصنع؟", "title_en": "Why does rebar cost more in the market than at the factory?", "excerpt": "النقل، والكمية، وطريقة الدفع، وتوقيت الشراء. وإزاي تقلل الفرق.", "excerpt_en": "Transport, quantity, payment terms and timing, and how to narrow the gap.", "date": "٥ ديسمبر ٢٠٢٦", "date_en": "5 Dec 2026", "read": "٨ دقايق", "read_en": "7 min"}
  ],
  postCats: { all: 'الكل', prices: 'أسعار وتحليلات', compare: 'مقارنات', guide: 'دليل المشتري', news: 'أخبار السوق' },
  postCats_en: { all: 'All', prices: 'Prices & analysis', compare: 'Comparisons', guide: 'Buying guides', news: 'Market news' },
  logos: { madina: 'madina.png', gioushy: 'gioushy.png', helwan: 'helwan.png', makhsous: 'makhsous.png', askary: 'askary.png', sewedy: 'sewedy.png', grey: 'grey.png', brick: 'brick.png', cleopatra: 'cleopatra.png' },
  tracking: { ga4: 'G-S7HNP52VP1', meta: '', tiktok: '' }
};
