/* يخلي الموقع يشتغل كتطبيق ويفتح حتى لو النت ضعيف. غيّر رقم النسخة لما تعدّل الملفات. */
var CACHE = 'bina-v11';
var FILES = ['index.html', 'egypt.html', 'prices.html', 'calculators.html', 'companies.html', 'blog.html', 'app.html', 'en/index.html', 'en/egypt.html', 'en/prices.html', 'en/calculators.html',
  'assets/style.css', 'assets/icons.svg', 'assets/fonts.css', 'assets/app.js', 'assets/data.js', 'assets/icon-192.png', 'manifest.json'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
/* الشبكة الأول (عشان الأسعار تبقى جديدة)، ولو مفيش نت نرجع للنسخة المحفوظة */
self.addEventListener('fetch', function (e) {
  var req = e.request;
  /* بنتعامل بس مع طلبات GET من نفس الموقع. أي حاجة من برّه (جوجل، ميتا، تيك توك، الخطوط) بتعدّي من غير ما نخزّنها */
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  /* ملفات الأسعار والتصميم: نسأل السيرفر كل مرة لو فيه نسخة أحدث، ومانستناش كاش المتصفح (١٠ دقايق) */
  var fresh = /\/(assets\/(data|app)\.js|assets\/style\.css|assets\/inputs\.json|prices\.json)$/.test(new URL(req.url).pathname);
  e.respondWith((fresh ? fetch(req.url, { cache: 'no-cache' }) : fetch(req)).then(function (r) {
    /* بنخزّن الردود السليمة بس (200 من نفس الموقع)، عشان صفحة خطأ ما تتحفظش مكان الصفحة الحقيقية */
    if (r && r.ok && r.type === 'basic') { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return r;
  }).catch(function () { return caches.match(req, { ignoreSearch: true }); }));
});
