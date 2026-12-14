/* ============================================================
   ملف البيانات — حدّث الأسعار من هنا بس، وكل الصفحات (عربي وإنجليزي) والتطبيق هيتحدّثوا.
   Data file — update prices here only; Arabic + English pages and the app read it.
   الأسعار حقيقية من قوائم الشركات والأسواق — آخر مراجعة ١٣ ديسمبر ٢٠٢٦ · Real prices, last reviewed 13 Dec 2026.
   price: سعر أرض المصنع · chg: التغير % · dir: 'u' طالع / 'd' نازل / 'f' ثابت
   upd / src: بالعربي، والترجمة في UPD_EN و SRC_EN تحت
   ============================================================ */
window.SITE = {
  updated: 'الاثنين ١٤ ديسمبر ٢٠٢٦',
  updated_en: 'Mon 14 Dec 2026',

  UPD_EN: { 'النهارده': 'Today', 'امبارح': 'Yesterday', 'من ساعة': '1 hour ago', 'من ساعتين': '2 hours ago' },
  SRC_EN: { 'قائمة أسعار الشركة': 'Company price list', 'متوسط أسعار الشركات': 'Average of company prices', 'متوسط أسعار المصانع': 'Average of factory prices', 'متوسط أسعار الماركات': 'Average of brand prices', 'متوسط السوق': 'Market average', 'أسعار السوق (محاجر وتجار)': 'Market prices (quarries & dealers)', 'سعر معرض تجزئة': 'Retail showroom price' },

  prices: {
    steel: { label: 'حديد التسليح', label_en: 'Rebar steel', short: 'حديد', short_en: 'Steel', unit: 'جنيه / طن', unit_en: 'EGP / ton', rows: [
      { name: 'حديد عز (أطوال)', name_en: 'Ezz Steel (bars)', co: 'ezz', price: 40850, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'حديد بشاي', name_en: 'Beshay Steel', co: 'beshay', price: 40200, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'حديد السويس للصلب', name_en: 'Suez Steel', co: 'suezsteel', price: 39950, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'حديد المراكبي (أطوال)', name_en: 'El Marakby Steel (bars)', co: 'marakby', price: 39800, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'حديد الجارحي', name_en: 'El Garhy Steel', co: 'garhy', price: 39200, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'حديد المصريين', name_en: 'El Masreyeen Steel', co: 'masreyeen', price: 38500, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'حديد المدينة للصلب', lg: 'madina', name_en: 'El Madina Steel', co: null, price: 38000, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'حديد الجيوشي للصلب', lg: 'gioushy', name_en: 'El Geyoushy Steel', co: null, price: 36500, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' }
    ]},
    cement: { label: 'الأسمنت', label_en: 'Cement', short: 'أسمنت', short_en: 'Cement', unit: 'جنيه / طن', unit_en: 'EGP / ton', rows: [
      { name: 'أسمنت السويس', name_en: 'Suez Cement', co: 'suezcem', price: 3880, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت حلوان', lg: 'helwan', name_en: 'Helwan Cement', co: null, price: 4030, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت المخصوص', lg: 'makhsous', name_en: 'El Makhsous Cement', co: null, price: 3880, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت مصر بني سويف', name_en: 'Misr Beni Suef Cement', co: 'bsuef', price: 3780, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت العسكري', lg: 'askary', name_en: 'El Askary Cement', co: null, price: 3850, chg: 0, dir: 'f', upd: 'النهارده', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت السويدي', lg: 'sewedy', name_en: 'El Sewedy Cement', co: null, price: 3650, chg: 0, dir: 'f', upd: 'امبارح', src: 'قائمة أسعار الشركة' },
      { name: 'أسمنت رمادي (متوسط السوق)', lg: 'grey', name_en: 'Grey cement (market average)', co: null, price: 4121, chg: 0, dir: 'f', upd: 'امبارح', src: 'متوسط السوق' }
    ]},
    brick: { label: 'الطوب', label_en: 'Bricks', short: 'طوب', short_en: 'Bricks', unit: 'جنيه / ألف طوبة', unit_en: 'EGP / 1,000 bricks', rows: [
      { name: 'طوب أحمر طفلي مثقب ١٩×٩×٦', lg: 'brick', name_en: 'Hollow clay brick 19×9×6', co: null, price: 3160, chg: 0, dir: 'f', upd: 'امبارح', src: 'أسعار السوق (محاجر وتجار)' },
      { name: 'طوب أحمر طفلي مثقب ١٩×٩×١٢', lg: 'brick', name_en: 'Hollow clay brick 19×9×12', co: null, price: 3375, chg: 0, dir: 'f', upd: 'امبارح', src: 'أسعار السوق (محاجر وتجار)' },
      { name: 'طوب أحمر طفلي مثقب ٢٥×١٢×١٢', lg: 'brick', name_en: 'Hollow clay brick 25×12×12', co: null, price: 3425, chg: 0, dir: 'f', upd: 'امبارح', src: 'أسعار السوق (محاجر وتجار)' }
    ]},
    ceramic: { label: 'السيراميك', label_en: 'Ceramics', short: 'سيراميك', short_en: 'Ceramics', unit: 'جنيه / م²', unit_en: 'EGP / m²', rows: [
      { name: 'سيراميك حوائط كليوباترا ٣٠×٦٠ فرز أول', lg: 'cleopatra', name_en: 'Cleopatra wall tiles 30×60, 1st grade', co: null, price: 208, chg: 0, dir: 'f', upd: 'امبارح', src: 'سعر معرض تجزئة' },
      { name: 'سيراميك أرضيات كليوباترا ٦٠×٦٠ فرز أول', lg: 'cleopatra', name_en: 'Cleopatra floor tiles 60×60, 1st grade', co: null, price: 244, chg: 0, dir: 'f', upd: 'امبارح', src: 'سعر معرض تجزئة' },
      { name: 'بورسلين ٦٠×١٢٠ فرز أول', name_en: 'Porcelain 60×120, 1st grade', co: null, price: 343, chg: 0, dir: 'f', upd: 'امبارح', src: 'سعر معرض تجزئة' }
    ]}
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

  history: { label: 'حديد عز', label_en: 'Ezz Steel', points: [40850, 40850, 40850, 40850, 40850, 40850, 40850, 40850] },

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
