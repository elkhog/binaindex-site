/* calculator-land in the Gulf: published building costs per m² of built area, and the formal Arabic texts.
   Every range below is copied from the pages in src (seen 22–23 Dec 2026). To update a country: change lo/hi together with src and date.
   Nothing here is mixed with the Egyptian rates of data.js. */
(function () {
  'use strict';
  var bone = ['هيكل (عظم) بالمواد', 'Structure only, with materials'], mid = ['تسليم مفتاح، تشطيب متوسط', 'Finished, standard'], lux = ['تسليم مفتاح، تشطيب فاخر', 'Finished, luxury'];
  window.LAND_GULF = {
    sa: { name: ['السعودية', 'Saudi Arabia'], cur: ['ريال', 'SAR'], tone: 'beige', mat: 'hashemi', old: ['نجدي تراثي', 'Najdi heritage'], stone: ['حجر الرياض', 'Riyadh stone'], levels: [
      { id: 'bone', n: bone, lo: 550, hi: 950, src: [0, 1] }, { id: 'mid', n: mid, lo: 1400, hi: 1800, src: [0] }, { id: 'lux', n: lux, lo: 2300, hi: 3000, src: [0] }],
      src: [{ n: ['بنيان آسيا للمقاولات', 'Asia Buildings contracting'], d: ['٣٠ مارس ٢٠٢٦', '30 Mar 2026'], u: 'https://asiabuildings.sa/article/villa-construction-cost-riyadh-prices-guide' }, { n: ['بي جروب للمقاولات', 'Be Construction'], d: ['٢٣ سبتمبر ٢٠٢٦', '23 Sep 2026'], u: 'https://beconstruction.com.sa/%D8%B3%D8%B9%D8%B1-%D9%85%D8%AA%D8%B1-%D8%A7%D9%84%D8%A8%D9%86%D8%A7%D8%A1-%D8%B9%D8%B8%D9%85/' }],
      note: ['الأسعار لمدينة الرياض أو عامة للمملكة، وتختلف من مدينة إلى أخرى.', 'The prices are for Riyadh or the Kingdom in general and differ between cities.'] },
    ae: { name: ['الإمارات', 'the UAE'], cur: ['درهم', 'AED'], tone: 'white', mat: 'paint', old: ['إماراتي تراثي', 'Emirati heritage'], stone: ['حجر طبيعي بيج', 'Beige natural stone'], levels: [
      { id: 'econ', n: ['تسليم مفتاح، تشطيب عادي', 'Finished, basic'], lo: 3200, hi: 5400, src: [0] }, { id: 'mid', n: mid, lo: 5400, hi: 6500, src: [0] }, { id: 'lux', n: lux, lo: 9700, hi: 15100, src: [0] }],
      src: [{ n: ['إنجل آند فولكرز', 'Engel & Völkers'], d: ['٢٣ ديسمبر ٢٠٢٥', '23 Dec 2025'], u: 'https://www.engelvoelkers.com/ae/en/resources/construction-cost-dubai' }],
      note: ['المصدر ينشر السعر بالقدم المربعة لمدينة دبي، وحوّلناه إلى المتر. لم نجد مصدرًا موثوقًا لسعر الهيكل وحده في الإمارات.', 'The source publishes prices per square foot for Dubai; we converted them to m². We found no reliable source for the structure alone in the UAE.'] },
    kw: { name: ['الكويت', 'Kuwait'], cur: ['دينار', 'KWD'], tone: 'sand', mat: 'stone', old: ['كويتي تراثي', 'Kuwaiti heritage'], stone: ['حجر طبيعي بيج', 'Beige natural stone'], weak: 1, levels: [
      { id: 'bone', n: ['الهيكل الأسود', 'Black structure'], lo: 90, hi: 150, src: [0, 1] }, { id: 'mid', n: mid, lo: 180, hi: 250, src: [1] }, { id: 'lux', n: lux, lo: 280, hi: 450, src: [1], sum: 1 }],
      src: [{ n: ['شركة العودة للمقاولات', 'Aloda contracting'], d: ['١٨ أغسطس ٢٠٢٦', '18 Aug 2026'], u: 'https://aloda.com.kw/%D9%83%D9%85-%D9%8A%D9%83%D9%84%D9%81%D9%86%D9%8A-%D8%A7%D9%84%D9%85%D8%AA%D8%B1-%D9%81%D9%8A-%D8%A7%D9%84%D9%87%D9%8A%D9%83%D9%84-%D8%A7%D9%84%D8%A3%D8%B3%D9%88%D8%AF' }, { n: ['مقاول الكويت', 'Moqawel Kuwait'], d: ['٢٠٢٦', '2026'], u: 'https://moqawelkwait.com/asaar-almoqawalat-kuwait' }],
      note: ['المصدران موقعا مقاولين، ولم نجد جهة رسمية تنشر سعر المتر في الكويت. سعر التشطيب الفاخر جمعناه من سعر الهيكل وسعر التشطيب الفاخر في المصدر نفسه.', 'Both sources are contractors\' websites; we found no official body that publishes a price per m² in Kuwait. We added the luxury price up from the structure and luxury finishing prices of the same source.'] },
    qa: { name: ['قطر', 'Qatar'], cur: ['ريال قطري', 'QAR'], tone: 'sand', mat: 'paint', old: ['قطري تراثي', 'Qatari heritage'], stone: ['حجر طبيعي بيج', 'Beige natural stone'], weak: 1, levels: [
      { id: 'bone', n: ['بناء العظم', 'Structure only'], lo: 1000, hi: 1200, src: [0] }, { id: 'mid', n: mid, lo: 2000, hi: 3000, src: [0] }, { id: 'lux', n: lux, lo: 5000, hi: 8000, src: [1] }],
      src: [{ n: ['صروح الدوحة', 'Sorouh Al Doha'], d: ['٤ يونيو ٢٠٢٦', '4 Jun 2026'], u: 'https://sorohaldoha.com/%D9%83%D9%85-%D8%AA%D9%83%D9%84%D9%81%D8%A9-%D8%A8%D9%86%D8%A7%D8%A1-%D9%81%D9%8A%D9%84%D8%A7-400-%D9%85%D8%AA%D8%B1-%D9%81%D9%8A-%D9%82%D8%B7%D8%B1/' }, { n: ['ميقاتنا', 'Miqatona'], d: ['٢٠٢٦', '2026'], u: 'https://miqatona.com/tools/construction/build-cost' }],
      note: ['المصادر المنشورة في قطر متباعدة: بعضها يذكر ٤٠٠٠ إلى ٧٥٠٠ ريال للمتر. خذ الرقم بحذر واطلب عرض سعر.', 'Published sources in Qatar disagree widely: some quote QAR 4,000 to 7,500 per m². Treat the figure with care and get a quotation.'] },
    bh: { name: ['البحرين', 'Bahrain'], cur: ['دينار', 'BHD'], tone: 'white', mat: 'stone', old: ['بحريني تراثي', 'Bahraini heritage'], stone: ['حجر طبيعي بيج', 'Beige natural stone'], weak: 1, levels: [
      { id: 'bone', n: ['الهيكل فقط', 'Structure only'], lo: 100, hi: 120, src: [0, 1] }, { id: 'mid', n: ['تسليم مفتاح', 'Finished house'], lo: 275, hi: 420, src: [0], sum: 1 }],
      src: [{ n: ['بناء للمقاولات', 'Benaa Contracting'], d: ['١٧ أكتوبر ٢٠٢٦', '17 Oct 2026'], u: 'https://benaa.bh/ar/cost-to-build-a-villa-in-bahrain.html' }, { n: ['نيوز أوف بحرين', 'News of Bahrain'], d: ['١٢ يناير ٢٠٢٥', '12 Jan 2025'], u: 'https://www.newsofbahrain.com/bahrain/107190.html' }],
      note: ['سعر البيت الجاهز حسبناه من قاعدة المصدر نفسه: من ٢٫٥ إلى ٣٫٥ أضعاف سعر الهيكل. لم نجد سعرًا منشورًا لكل مستوى تشطيب في البحرين.', 'The finished price follows the source\'s own rule: 2.5 to 3.5 times the structure. We found no published price for each finishing level in Bahrain.'] }
  };
  /* formal Arabic for the texts that Egypt's page has in Egyptian Arabic */
  window.LAND_MSA = {
    'اكتب عرض الأرض وعمقها. المبنى نفسه لازم يطلع ٦ متر عرض و٩ متر عمق على الأقل بعد نسبة البناء، فلو الأرض صغيرة زوّد نسبة البناء أو اختار عمارة بدل فيلا.': 'أدخل عرض الأرض وعمقها. يجب ألا يقل المبنى بعد نسبة البناء عن ٦ أمتار عرضًا و٩ أمتار عمقًا، فإذا كانت الأرض صغيرة فزد نسبة البناء أو اختر شققًا بدل الفيلا.',
    'الأدوار من الأول للـ ': 'الأدوار من الأول إلى ', 'الارتفاع لحد السور: ': 'الارتفاع حتى سترة السطح: ',
    'البيت أعلى من الصورة. ابعد شوية وصوّر تاني، أو قلل الأدوار.': 'البيت أعلى من الصورة. ابتعد قليلًا والتقط صورة أخرى، أو قلّل عدد الأدوار.',
    'الشارع والبيوت اللي حواليه مرسومة للتوضيح، مش صورة للمكان الحقيقي.': 'الشارع والبيوت المجاورة مرسومة للتوضيح، وليست صورة للمكان الحقيقي.',
    'الصورة دي مش بتتفتح في المتصفح. جرّب صورة JPG أو PNG، أو خد لقطة شاشة منها وارفعها.': 'لا يستطيع المتصفح فتح هذه الصورة. جرّب صورة JPG أو PNG، أو التقط لقطة شاشة منها وارفعها.',
    'المتر حوالي ': 'المتر من ', 'المقاسات أصغر من إنها تطلع بيت، عدّلها تحت.': 'المقاسات أصغر من أن تتسع لبيت. عدّلها في الأسفل.', 'المساقط الأفقية': 'المساقط الأفقية',
    'بنرسم البيت…': 'جارٍ رسم البيت…', 'بنفتح الصورة…': 'جارٍ فتح الصورة…', 'بيتك وسط الجيران': 'بيتك بين الجيران',
    'تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ.': 'تصميم مبدئي للفكرة، وليس رسومات هندسية، ولا يصلح للترخيص أو التنفيذ.',
    'حصلت مشكلة في تجهيز الملف. جرّب تاني.': 'تعذّر تجهيز الملف. حاول مرة أخرى.',
    'ده تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ. الارتدادات ونسبة البناء والارتفاع بيحددها الحي أو جهاز المدينة، والتصميم النهائي لازم يعمله مهندس.': 'هذا تصميم مبدئي للفكرة، وليس رسومات هندسية، ولا يصلح للترخيص أو التنفيذ. تحدد البلدية أو الجهة المختصة الارتدادات ونسبة البناء والارتفاع، ويجب أن يعدّ التصميم النهائي مهندس مرخّص.',
    'شقتين في كل دور': 'شقتان في كل دور', 'شكل المنظور غريب شوية. دوس "عدّل مكان الأرض" وظبط خط الأفق والنقطتين.': 'المنظور غير مضبوط. اضغط "عدّل مكان الأرض" واضبط خط الأفق والنقطتين.',
    'عرض المبنى أقل من ١٤ متر، فحسبناه شقة واحدة في الدور.': 'عرض المبنى أقل من ١٤ مترًا، لذلك حسبناه شقة واحدة في كل دور.', 'فيلا لعيلة واحدة': 'فيلا لعائلة واحدة', 'بنجهّز الملف…': 'جارٍ تجهيز الملف…',
    /* calculator-plan */
    'الدور التاني': 'الدور الثاني',
    'المساحة كبيرة على دور واحد بالأوض دي. زوّد الأدوار أو الأوض.': 'المساحة كبيرة على دور واحد بهذه الغرف. زد عدد الأدوار أو الغرف.',
    'المساحة دي متكفيش الأوض اللي اخترتها. أقل مساحة تنفع حوالي ': 'هذه المساحة لا تكفي الغرف التي اخترتها. أقل مساحة مناسبة نحو ',
    ' م². زوّد المساحة، أو قلل الأوض أو الأدوار.': ' م². زد المساحة، أو قلّل الغرف أو الأدوار.',
    'مقدرناش نوزّع الأوض دي. جرّب تقلل عددها أو تغيّر المساحة.': 'تعذّر توزيع هذه الغرف. جرّب تقليل عددها أو تغيير المساحة.',
    'زوّدنا فوق ': 'أضفنا في الأدوار العليا: ',
    ' عشان الأدوار تبقى بنفس مساحة الأرضي.': ' لتكون الأدوار بمساحة الدور الأرضي.',
    'اختيار ': 'الخيار ',
    'صالة في النص': 'صالة في الوسط',
    'طرقة بالطول': 'ممر طولي',
    'طرقة بالعرض': 'ممر عرضي',
    'دوس على أي غرفة تغيّرها أو تبدّل مكانها، واسحب الحيطة بين غرفتين تكبّر واحدة وتصغّر التانية.': 'اضغط على أي غرفة لتغييرها أو تبديل مكانها، واسحب الجدار بين غرفتين لتغيير مقاسهما.',
    'لف المجسم بصباعك أو بالماوس.': 'أدر المجسم بإصبعك أو بالفأرة.',
    'لوحة كاملة تنزّلها وتوريها للمهندس.': 'لوحة كاملة يمكنك تنزيلها وعرضها على المهندس.',
    'حرّك الحيطة بين ': 'حرّك الجدار بين ',
    ' · من غير شباك': ' · بلا نافذة',
    'دوس على الغرفة التانية': 'اضغط على الغرفة الأخرى',
    'الغرفة دي مكانها ثابت، اختار غرفة تانية.': 'مكان هذه الغرفة ثابت. اختر غرفة أخرى.',
    'المباني': 'مساحة البناء',
    'تصميم مبدئي للفكرة، مش رسومات هندسية ولا يصلح للترخيص أو التنفيذ. التكلفة تقديرية.': 'تصميم مبدئي للفكرة، وليس رسومات هندسية، ولا يصلح للترخيص أو التنفيذ. التكلفة تقديرية.',
    'بنجهّز اللوحة…': 'جارٍ تجهيز اللوحة…',
    'حصلت مشكلة في تجهيز اللوحة. جرّب تاني.': 'تعذّر تجهيز اللوحة. حاول مرة أخرى.',
    'الأوض والمقاسات (متر)': 'الغرف والمقاسات (متر)',
    'البيت من بره': 'البيت من الخارج',
    'الشارع والبيوت اللي حواليه مرسومة للتوضيح، مش صورة لمكان حقيقي.': 'الشارع والبيوت المجاورة مرسومة للتوضيح، وليست صورة لمكان حقيقي.',
    'الارتفاع لحد السور ': 'الارتفاع حتى سترة السطح ',
    'اتحسبت يوم ': 'حُسبت يوم ',
    'الأرض أصغر من المبنى اللي صممته: ': 'الأرض أصغر من المبنى الذي صممته: ',
    ' م. اكتب عرض وعمق أكبر، أو غيّر المخطط.': ' م. أدخل عرضًا وعمقًا أكبر، أو غيّر المخطط.',
    'سفرة': 'غرفة طعام', 'معيشة': 'صالة', 'ريسبشن': 'صالة', 'سلم': 'درج', 'طرقة': 'ممر', 'شقة في كل دور': 'شقة في كل دور'
  };

  /* what the published price per m² covers, as the source pages themselves say (read 28 Dec 2026): bone = structure only, fin = finished house.
     ask = the source leaves it to the contract or does not mention it. Update together with levels/src above. */
  var P = {
    base: ['الأساسات (القواعد)', 'Foundations (footings)'], frame: ['الأعمدة والجسور والأسقف', 'Columns, beams and slabs'], block: ['جدران البلوك', 'Block walls'], dig: ['الحفر والردم', 'Excavation and backfill'], iso: ['العزل المائي والحراري', 'Waterproofing and thermal insulation'],
    all: ['الهيكل كاملًا، ومنه <b>الأساسات</b> والأعمدة والأسقف', 'The whole structure, <b>foundations</b>, columns and slabs included'], fin: ['التشطيب بالمستوى الذي اخترته', 'Finishing at the level you chose'], nofin: ['التشطيب والكهرباء والسباكة والتكييف', 'Finishing, electrical, plumbing and AC'],
    rest: ['الأرض والتراخيص والتصميم', 'Land, permits and design'], ext: ['المصعد والسور والحديقة والأثاث', 'Lift, boundary wall, garden and furniture'], silent: ['<b>الأساسات والحفر</b>: المصدر لا يذكرهما صراحة', '<b>Foundations and excavation</b>: the source does not mention them by name']
  }, no = [P.rest, P.ext];
  /* slab type: only the Saudi source (Asia Buildings) links it to the price; the other pages do not name flat slabs */
  var SLAB = ['سعر المتر المنشور لا يحدد نوع السقف. السقف الفلات (بلا كمرات) يحتاج عادةً إلى حديد وخرسانة أكثر، فقد تختلف التكلفة. حدّد النوع مع المهندس الإنشائي واذكره في العقد.', 'The published price per m² does not name the slab type. A flat slab (no beams) usually needs more steel and concrete, so the cost may differ. Settle the type with your structural engineer and write it in the contract.'],
    SLAB_SA = ['سعر المتر المنشور لا يذكر السقف الفلات، وهو يحتاج عادةً إلى حديد وخرسانة أكثر. ويذكر المصدر أن السقف المصمت العادي أقرب إلى الحد الأدنى للسعر، وأن الهوردي ذا المسافات الواسعة أقرب إلى الحد الأعلى. حدّد النوع مع المهندس الإنشائي.', 'The published price per m² does not mention flat slabs, which usually need more steel and concrete. The source says an ordinary solid slab sits near the lower price, and a wide-span hordi slab near the upper one. Settle the type with your structural engineer.'];
  var COVER = {
    sa: { bone: { yes: [P.base, P.frame, ['المواد الأساسية: الحديد والخرسانة', 'Main materials: steel and concrete']], ask: [['جدران البلوك: تختلف حسب تعريف العظم في العقد', 'Block walls: it depends on how the contract defines “structure”'], P.dig, P.iso], no: [P.nofin].concat(no) }, fin: { yes: [P.all, P.fin], ask: [P.dig, P.iso], no: no } },
    ae: { fin: { yes: [['بناء الفيلا وتشطيبها بالمستوى الذي اخترته', 'Building the villa and finishing it at the level you chose']], ask: [P.silent, P.iso], no: no } },
    kw: { bone: { yes: [P.base, P.frame, ['الطابوق الداخلي والخارجي', 'Inner and outer block walls'], ['الحفر', 'Excavation']], ask: [['الدرج الخرساني', 'Concrete stairs'], ['هل السعر بالمواد أم مصنعية فقط', 'Whether the price includes materials or is labour only']], no: [P.iso, P.nofin].concat(no) }, fin: { yes: [P.all, P.fin], ask: [P.dig, P.iso], no: no } },
    qa: { bone: { yes: [P.base, ['الأعمدة والجسور', 'Columns and beams'], ['الحفر', 'Excavation'], ['المواد الأساسية والعمالة والشدات الخشبية', 'Main materials, labour and formwork']], ask: [['الأسقف وجدران البلوك: المصدر لا يذكرها صراحة', 'Slabs and block walls: the source does not mention them by name']], no: [P.iso, P.nofin].concat(no) }, fin: { yes: [['الهيكل، ومنه <b>الأساسات</b> والأعمدة', 'The structure, <b>foundations</b> and columns included'], P.fin], ask: [P.iso], no: no }, lux: { yes: [['بناء البيت وتشطيبه تشطيبًا فاخرًا', 'Building the house with a luxury finish']], ask: [P.silent, P.iso], no: no } },
    bh: { bone: { yes: [P.base, ['الأعمدة والأسقف', 'Columns and slabs'], P.block, ['الحفر', 'Excavation'], ['اللياسة والتمديدات الأولية للكهرباء والميكانيكا', 'Plaster and first-fix electrical and mechanical work']], ask: [P.iso], no: [['التشطيب النهائي', 'Final finishing']].concat(no) }, fin: { yes: [P.all, ['التشطيب الكامل', 'Full finishing']], ask: [P.iso], no: no } }
  };
  Object.keys(COVER).forEach(function (k) { window.LAND_GULF[k].cover = COVER[k]; });

  /* the Gulf cost, used by calculator-land and calculator-plan: built area × the range that local sources publish for the chosen level */
  window.LAND_GULF_COST = function (GU, EN) { /* EN: a function, because a PDF can be made in the other language */
    var T2 = function (p) { return p[EN() ? 1 : 0]; }, CUR = function () { return T2(GU.cur); }, fmt = function (n) { return Math.round(n).toLocaleString('en-US'); }, m1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('en-US'); };
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
    function round(v) { var k = v > 2e5 ? 5000 : v > 5e4 ? 1000 : 500; return Math.round(v / k) * k; }
    function cost(a, fin) {
      var lv = GU.levels, on = lv.filter(function (l) { return l.id === fin; })[0] || lv[0];
      return { gulf: true, on: on, lo: round(a * on.lo), hi: round(a * on.hi), built: a, rows: lv.map(function (l) { return { l: l, on: l === on, lo: round(a * l.lo), hi: round(a * l.hi) }; }) };
    }
    var span = function (a, b) { return '\u2066' + fmt(a) + ' – ' + fmt(b) + '\u2069'; }; /* always low – high, also inside Arabic */
    var SRC = function (l) { return l.src.map(function (i) { return T2(GU.src[i].n) + ' (' + T2(GU.src[i].d) + ')'; }).join(EN() ? ', ' : '، '); };
    var cover = function (c) { return GU.cover[c.on.id] || GU.cover.fin; };
    var scope = function (c) { var v = cover(c), t = function (a) { return a.map(T2); }; return window.BINA_SCOPE({ msa: 1, lead: EN() ? 'The area of all floors together (' + fmt(c.built) + ' m²) × the price per m². This is what the sources say that price covers:' : 'مساحة كل الأدوار معًا (' + fmt(c.built) + ' م²) مضروبة في سعر المتر. وهذا ما يشمله سعر المتر بحسب المصادر:', yes: t(v.yes), ask: t(v.ask), no: t(v.no), slab: T2(GU === window.LAND_GULF.sa ? SLAB_SA : SLAB) }); };
    var FND = function (c) { return cover(c).ask.indexOf(P.silent) > -1 ? (EN() ? 'The source does not say whether the price covers foundations and excavation; check with the contractor. ' : 'لا يوضّح المصدر هل يشمل السعر الأساسات والحفر، فتأكد من المقاول. ') : (EN() ? 'According to the sources, the price per m² covers the foundations. ' : 'سعر المتر يشمل الأساسات بحسب المصادر. '); };
    var NOTE = function () { return (EN() ? 'An estimate: built area × the price per m² published by the sources shown. It leaves out the land, permits, design, lift, boundary wall, garden and furniture. The sources do not all say whether VAT is included, and the facade finish does not change the figure. ' : 'تقدير فقط: مساحة البناء × سعر المتر الذي نشرته المصادر المذكورة. لا يشمل الأرض والتراخيص والتصميم والمصعد والسور وتنسيق الحديقة والأثاث. ولا توضّح كل المصادر هل السعر شامل الضريبة، ونوع تشطيب الواجهة لا يغيّر الرقم. ') + T2(GU.note); };
    function html(c, facts) {
      return '<h3>' + (EN() ? 'Estimated cost of the house' : 'تكلفة البيت التقديرية') + '</h3><p class="lh-total lh-span"><b class="num" dir="ltr">' + span(c.lo, c.hi) + '</b> ' + CUR() + '</p>' +
        '<p class="muted2 lh-sm">' + esc(T2(c.on.n)) + ' · <b class="num" dir="ltr">' + span(c.on.lo, c.on.hi) + '</b> ' + CUR() + (EN() ? ' per m²' : ' للمتر المربع') + '</p>' + (facts || '') +
        '<table class="lh-lv">' + c.rows.map(function (r) { return '<tr' + (r.on ? ' class="on"' : '') + '><td>' + esc(T2(r.l.n)) + '<small><bdi dir="ltr">' + span(r.l.lo, r.l.hi) + '</bdi> ' + CUR() + (EN() ? '/m²' : ' للمتر') + ' · ' + r.l.src.map(function (i) { var s = GU.src[i]; return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener nofollow">' + esc(T2(s.n)) + '</a> (' + T2(s.d) + ')'; }).join(EN() ? ', ' : '، ') + '</small></td><td class="num" dir="ltr">' + span(r.lo, r.hi) + '</td></tr>'; }).join('') + '</table>' +
        (GU.weak ? '<p class="lh-weak">' + (EN() ? 'Published prices for this country are few, so treat this as a rough figure.' : 'الأسعار المنشورة لهذه الدولة قليلة، فاعتبر الرقم تقريبيًا.') + '</p>' : '') + scope(c) + '<p class="muted2 lh-sm">' + NOTE() + '</p>';
    }
    function page(p, c, area, floors, y, o0) { /* the cost page of the PDF */
      var PW = o0.W, M = o0.M, text = o0.text;
      var x = p.x, w = PW - 2 * M, col = [0, 0.4, 0.68], cell = function (t, i, o) { var q = p.s + p.d * (16 + w * col[i]); text(x, t, q, y + 36, 25, Object.assign({ a: p.A, max: w * 0.3 }, o || {})); };
      text(x, (EN() ? 'Built area: ' : 'مساحة البناء: ') + '\u2066' + m1(area) + ' × ' + floors + ' = ' + fmt(c.built) + '\u2069' + (EN() ? ' m²' : ' م²'), p.s, y, 25, { a: p.A, c: '#4B5058' }); y += 34;
      x.fillStyle = '#1C1F23'; x.fillRect(M, y, w, 62); [EN() ? 'Level' : 'المستوى', (EN() ? 'Published price per m²' : 'سعر المتر المنشور') + ' (' + CUR() + ')', (EN() ? 'This house' : 'هذا البيت') + ' (' + CUR() + ')'].forEach(function (t, i) { cell(t, i, { w: 700, c: '#fff' }); }); y += 62;
      c.rows.forEach(function (r) {
        x.fillStyle = r.on ? '#FFEDD5' : '#fff'; x.fillRect(M, y, w, 104); var o = { w: r.on ? 700 : 400, c: r.on ? '#9A3412' : '#1C1F23' }; cell(T2(r.l.n), 0, o); cell(span(r.l.lo, r.l.hi), 1, o); cell(span(r.lo, r.hi), 2, o);
        text(x, (EN() ? 'Source: ' : 'المصدر: ') + SRC(r.l), p.s + p.d * 16, y + 78, 20, { a: p.A, c: '#5B6068' }); y += 104; x.fillStyle = '#E2DED6'; x.fillRect(M, y - 1, w, 1);
      }); y += 26;
      x.fillStyle = '#C2410C'; x.fillRect(M, y, w, 72); text(x, (EN() ? 'Estimated total' : 'الإجمالي التقديري') + ' · ' + T2(c.on.n), p.s + p.d * 16, y + 37, 27, { w: 700, c: '#fff', a: p.A }); text(x, span(c.lo, c.hi) + ' ' + CUR(), p.e - p.d * 16, y + 37, 30, { w: 700, c: '#fff', a: p.Z }); y += 118;
      y = o0.wrap(FND(c) + NOTE(), y); y = o0.wrap(o0.law, y + 10);
      text(x, EN() ? 'Sources' : 'المصادر', p.s, y + 22, 23, { w: 700, a: p.A }); y += 62; GU.src.forEach(function (s) { text(x, T2(s.n) + ' · ' + s.u.split('/')[2].replace('www.', ''), p.s, y, 21, { a: p.A, c: '#4B5058' }); y += 36; });
    }
    return { cost: cost, html: html, page: page, note: NOTE, span: span, cur: CUR };
  };

  /* what the rooms are called in a Gulf house; the majlis stays a room of its own, never the central hall */
  window.LAND_GULF_ROOMS = {
    n: { living: ['مجلس', 'Majlis'], family: ['صالة عائلية', 'Family hall'], dining: ['غرفة طعام', 'Dining'], master: ['نوم رئيسية', 'Master bed'], maid: ['غرفة عاملة', 'Maid room'], garage: ['كراج', 'Garage'], laundry: ['غسيل', 'Laundry'], dress: ['غرفة ملابس', 'Dressing'], stair: ['درج', 'Stairs'], hall: ['ممر', 'Corridor'], shaft: ['منور', 'Shaft'], balcony: ['شرفة', 'Balcony'] },
    k: { living: { a: 30, own: 1 }, family: { a: 24 }, wc: { key: 1.2 } }
  };
})();
