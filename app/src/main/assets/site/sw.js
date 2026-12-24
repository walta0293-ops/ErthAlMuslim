// عامل خدمة: هيكل الموقع للعمل دون اتصال بعد أول زيارة. لا يخزن بيانات حساب ولا ردود API ولا صفحات حساسة.
const CACHE = 'erth-almuslim-v105';
const PAGES_CACHE = 'erth-mushaf-pages-v1'; // صفحات مصحف المدينة المزارة فقط، لا تُحذف بتحديث هيكل الموقع
const CORE = ['/', '/tools.html', '/assets/site.css?v=20261225j', '/assets/common.js?v=20261225j', '/assets/tools-calc.js?v=20261225j', '/assets/favicon.svg', '/manifest.webmanifest?v=20261225j', '/assets/site120.js?v=20261225j', '/assets/site130.js?v=20261225j', '/my-library.html', '/site-guide.html', '/assets/assistant158.js?v=20261225j', '/idea-complete.html', '/assets/idea-complete.js?v=20261225j', '/adhkar.html', '/mushaf.html', '/zakat.html', '/prayer-times.html', '/install-app.html', '/assets/home.js?v=20261225j', '/assets/daily.js?v=20261225j', '/assets/mushaf140.js?v=20261225j', '/assets/division.js?v=20261225j', '/assets/icon-192.png', '/assets/icon-512.png', '/assets/diversity.js?v=20261225j', '/assets/browsing.js?v=20261225j', '/assets/browsing.css?v=20261225j', '/sitemap.xml', '/robots.txt', '/content-blueprint.html', '/fiqh-detailed.html', '/topics-more.html', '/topics-first.html', '/hadith-topics.html', '/tajweed.html', '/assets/tajweed-more.js?v=20261225j', '/assets/hadith-more.js?v=20261225j', '/assets/content-blueprint.js?v=20261225j', '/assets/adhkar.js?v=20261225j', '/assets/hisn-complete.js?v=20261225j', '/assets/tools.js?v=20261225j', '/assets/site157.js?v=20261225j', '/assets/quran-tanzil.txt', '/assets/fonts/UthmanicHafs_V22.ttf', '/assets/fonts/warsh.10.woff2', '/assets/adhkar.js?v=20261225j'];
const SENSITIVE = new Set(['/account.html', '/delete-account.html', '/export-data.html', '/reset-password.html', '/verify-email.html']);
// تفعيل فوري: انتظار تخزين كل CORE على اتصال بطيء كان يبقي النسخة القديمة
// على الهاتف. التثبيت يخزن الأساسي فقط، وبقية الهيكل في الخلفية بعد التفعيل.
const ESSENTIAL = ['/', '/sections.html', '/adhkar.html', '/mushaf.html',
  '/assets/site.css?v=20261225j', '/assets/common.js?v=20261225j', '/manifest.webmanifest?v=20261225j'];
const precache = (urls) => caches.open(CACHE)
  .then((c) => Promise.allSettled(urls.map((u) => c.add(new Request(u, { cache: 'reload' })))));
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(precache(ESSENTIAL)); });
// حذف الكاش القديم والمطالبة بالصفحات فوراً؛ common.js يعيد التحميل مرة عند تبديل المتحكم.
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== PAGES_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => precache(CORE)));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) return;
  const isMushafPage = (url.origin === self.location.origin && url.pathname.startsWith('/mushaf-pages/'))
    || (['cdn.jsdelivr.net','fastly.jsdelivr.net','gcore.jsdelivr.net','raw.githubusercontent.com','raw.githack.com'].includes(url.hostname)
    && url.pathname.includes('mushaf-madani-cdn'));
  if (isMushafPage) {
    const pageKey = url.origin + url.pathname; // إعادة المحاولة بـ?retry لا تمنع استعمال النسخة المخزنة
    e.respondWith(caches.open(PAGES_CACHE).then((c) => c.match(pageKey).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) c.put(pageKey, res.clone()).then(() => c.keys()).then((keys) => {
          // حد لعدد الصفحات المخزنة حتى لا تمتلئ مساحة الجهاز؛ الأقدم يخرج أولاً
          return Promise.all(keys.slice(0, Math.max(0, keys.length - 120)).map((k) => c.delete(k)));
        }).catch(() => {});
      return res;
    }))));
    return;
  }
  if (url.origin !== self.location.origin) return;
  const sensitive = SENSITIVE.has(url.pathname);
  const versioned = url.searchParams.has('v') && /\.(?:js|css)$/.test(url.pathname);
  const put = (res) => { if (res.ok && !sensitive) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy).then(() => c.keys()).then((keys) => {
      // حد تخزين هيكل الموقع حتى لا يتضخم بلا مراقبة؛ الأقدم غير الأساسي يخرج أولاً
      const extra = keys.filter((k) => !CORE.some((u) => new URL(u, self.location.origin).href === k.url));
      return Promise.all(extra.slice(0, Math.max(0, keys.length - 300)).map((k) => c.delete(k)));
    })).catch(() => {}); } return res; };
  if (versioned) { // أصل مُصدَّر ثابت: الكاش أولاً، والشبكة عند الغياب فقط
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(put)));
    return;
  }
  if (e.request.mode === 'navigate') { // شبكة أولاً بمهلة طويلة؛ الكاش عند الفشل أو البطء الشديد فقط
    let servedStale = false;
    const notifyFresh = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((cs) => cs.forEach((c) => {
        try { if (new URL(c.url).pathname === url.pathname) c.postMessage({ type: 'rm-fresh-page', path: url.pathname }); } catch (err) {}
      })).catch(() => {});
    const net = fetch(new Request(e.request, { cache: 'reload' })).then((res) => {
      if (res.status >= 500) throw new Error('server');
      const fresh = put(res);
      if (servedStale) notifyFresh();
      return fresh;
    });
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 12000));
    e.respondWith(Promise.race([net, timeout]).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then((hit) => hit || caches.match('/', { ignoreSearch: true }))
      .then((hit) => {
        if (!hit) return net;
        servedStale = true;
        e.waitUntil(net.catch(() => {})); // أكمل جلب الجديد وحدّث الصفحة مرة عند وصوله
        return hit;
      })));
    return;
  }
  // الباقي: كاش فوري مع تحديث خلفي
  e.respondWith(caches.match(e.request, { ignoreSearch: false }).then((hit) => {
    const net = fetch(e.request).then(put).catch(() => hit);
    return hit || net;
  }));
});
