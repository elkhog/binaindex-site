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
    'سفرة': 'غرفة طعام', 'معيشة': 'صالة', 'ريسبشن': 'صالة', 'سلم': 'درج', 'طرقة': 'ممر', 'شقة في كل دور': 'شقة في كل دور'
  };
})();
