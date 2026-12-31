# Where each company is, for the governorate/city filter on /top-contractors. Addresses checked 28 Dec 2026.
# AREA[cc] = label of the first list, then key: (Arabic, English), in the order shown.
AREA = {
'eg': (('المحافظة', 'Governorate'), {
  'cairo': ('القاهرة', 'Cairo'), 'giza': ('الجيزة', 'Giza'), 'alexandria': ('الإسكندرية', 'Alexandria'), 'qalyubia': ('القليوبية', 'Qalyubia'), 'sharqia': ('الشرقية', 'Sharqia'),
  'dakahlia': ('الدقهلية', 'Dakahlia'), 'gharbia': ('الغربية', 'Gharbia'), 'monufia': ('المنوفية', 'Monufia'), 'beheira': ('البحيرة', 'Beheira'), 'kafr-el-sheikh': ('كفر الشيخ', 'Kafr El Sheikh'),
  'damietta': ('دمياط', 'Damietta'), 'port-said': ('بورسعيد', 'Port Said'), 'ismailia': ('الإسماعيلية', 'Ismailia'), 'suez': ('السويس', 'Suez'), 'fayoum': ('الفيوم', 'Fayoum'),
  'beni-suef': ('بني سويف', 'Beni Suef'), 'minya': ('المنيا', 'Minya'), 'assiut': ('أسيوط', 'Assiut'), 'sohag': ('سوهاج', 'Sohag'), 'qena': ('قنا', 'Qena'), 'luxor': ('الأقصر', 'Luxor'), 'aswan': ('أسوان', 'Aswan'),
  'red-sea': ('البحر الأحمر', 'Red Sea'), 'matrouh': ('مطروح', 'Matrouh'), 'new-valley': ('الوادي الجديد', 'New Valley'), 'north-sinai': ('شمال سيناء', 'North Sinai'), 'south-sinai': ('جنوب سيناء', 'South Sinai')}),
'sa': (('المنطقة', 'Region'), {
  'riyadh': ('الرياض', 'Riyadh'), 'makkah': ('مكة المكرمة', 'Makkah'), 'eastern': ('المنطقة الشرقية', 'Eastern Province'), 'madinah': ('المدينة المنورة', 'Madinah'), 'qassim': ('القصيم', 'Al Qassim'),
  'asir': ('عسير', 'Asir'), 'tabuk': ('تبوك', 'Tabuk'), 'hail': ('حائل', 'Hail'), 'northern-borders': ('الحدود الشمالية', 'Northern Borders'), 'jazan': ('جازان', 'Jazan'), 'najran': ('نجران', 'Najran'),
  'baha': ('الباحة', 'Al Baha'), 'jawf': ('الجوف', 'Al Jawf')}),
'ae': (('الإمارة', 'Emirate'), {
  'abu-dhabi': ('أبوظبي', 'Abu Dhabi'), 'dubai': ('دبي', 'Dubai'), 'sharjah': ('الشارقة', 'Sharjah'), 'ajman': ('عجمان', 'Ajman'), 'umm-al-quwain': ('أم القيوين', 'Umm Al Quwain'),
  'ras-al-khaimah': ('رأس الخيمة', 'Ras Al Khaimah'), 'fujairah': ('الفجيرة', 'Fujairah')}),
'kw': (('المحافظة', 'Governorate'), {
  'capital': ('العاصمة', 'Capital'), 'hawalli': ('حولي', 'Hawalli'), 'farwaniya': ('الفروانية', 'Farwaniya'), 'ahmadi': ('الأحمدي', 'Ahmadi'), 'jahra': ('الجهراء', 'Jahra'), 'mubarak-al-kabeer': ('مبارك الكبير', 'Mubarak Al-Kabeer')}),
'qa': (('البلدية', 'Municipality'), {
  'doha': ('الدوحة', 'Doha'), 'rayyan': ('الريان', 'Al Rayyan'), 'daayen': ('الظعاين', 'Al Daayen'), 'wakrah': ('الوكرة', 'Al Wakrah'), 'umm-salal': ('أم صلال', 'Umm Salal'),
  'khor': ('الخور والذخيرة', 'Al Khor and Al Thakhira'), 'shamal': ('الشمال', 'Al Shamal'), 'shahaniya': ('الشيحانية', 'Al Shahaniya')}),
'bh': (('المحافظة', 'Governorate'), {
  'capital': ('العاصمة', 'Capital'), 'muharraq': ('المحرق', 'Muharraq'), 'northern': ('الشمالية', 'Northern'), 'southern': ('الجنوبية', 'Southern')}),
}
# English company name: list of offices (area key, city or district in Arabic, in English; None = only the area is known)
LOC = {
'Barawy': [('cairo', 'مدينة نصر', 'Nasr City')],
'El Sadat Group': [('gharbia', 'المحلة الكبرى', 'El Mahalla El Kubra')],
'El Emad': [('gharbia', 'المحلة الكبرى', 'El Mahalla El Kubra')],
'Orascom Construction': [('cairo', 'كورنيش النيل', 'Corniche El Nil')],
'Hassan Allam Holding': [('cairo', 'مصر الجديدة', 'Heliopolis')],
'The Arab Contractors': [('cairo', 'وسط البلد', 'Downtown')],
'Concord for Engineering & Contracting': [('cairo', 'المعادي', 'Maadi')],
'SIAC': [('cairo', 'مصر الجديدة', 'Heliopolis')],
'REDCON Construction': [('cairo', 'القاهرة الجديدة', 'New Cairo')],
'Nesma & Partners': [('eastern', 'الخبر', 'Al-Khobar')],
'Almabani': [('makkah', 'جدة', 'Jeddah'), ('riyadh', 'الرياض', 'Riyadh')],
'Saudi Binladin Group': [('makkah', 'جدة', 'Jeddah')],
'El Seif Engineering Contracting': [('riyadh', 'الرياض', 'Riyadh')],
'Al Bawani': [('riyadh', 'الرياض', 'Riyadh')],
'Trojan General Contracting': [('abu-dhabi', 'المفرق', 'Al Mafraq')],
'Innovo': [('dubai', 'دبي هيلز', 'Dubai Hills'), ('abu-dhabi', None, None), ('ras-al-khaimah', None, None)],
'Sobha Constructions': [('dubai', None, None)],
'Dutco': [('dubai', 'جبل علي', 'Jebel Ali')],
'ALEC Holdings': [('dubai', 'دبي مارينا', 'Dubai Marina')],
'Arabian Construction Company (ACC)': [('abu-dhabi', 'جزيرة الريم', 'Al Reem Island')],
'Ahmadiah Contracting & Trading': [('capital', 'الشويخ الصناعية', 'Shuwaikh Industrial')],
'Khalid Ali Al-Kharafi & Brothers': [('farwaniya', 'العارضية', 'Al-Ardiya')],
'Mohamed Abdulmohsin Al-Kharafi & Sons': [('capital', 'الشويخ الصناعية', 'Shuwaikh Industrial')],
'Combined Group Contracting (CGC)': [('farwaniya', 'العارضية', 'Al-Ardiya')],
'Midmac Contracting': [('doha', 'الدوحة', 'Doha')],
'UCC Holding': [('daayen', 'لوسيل', 'Lusail')],
'QD-SBG Construction': [('doha', 'الدوحة', 'Doha')],
'Badr Contracting & Trading': [('doha', 'الدوحة', 'Doha')],
'Urbacon Trading & Contracting': [('doha', 'الدوحة', 'Doha')],
'Nass Contracting': [('southern', 'الحصي الصناعية', 'Al Hassay Industrial')],
'Al-Hamad Building Contracting': [('capital', 'المنامة', 'Manama')],
'Saleh Abdulla Kameshki & Sons': [('capital', 'المنامة', 'Manama')],
'Kooheji Contractors': [('capital', 'توبلي', 'Tubli')],
'Cebarco': [('capital', 'المنامة', 'Manama')],
'Almoayyed Contracting Group': [('capital', 'طشان', 'Tashan')],
}
# companies that say they work in the whole country, so they show up in every area
EVERYWHERE = {'Barawy'}
