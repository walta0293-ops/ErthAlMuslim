(function () {
  'use strict'; var h = RM.h, $ = function (s) { return document.querySelector(s); };
  // أوصاف بطاقات الخدمات كما في الصورة المرجعية
  var SUB = { '/mushaf.html': 'تلاوة وتفسير', '/adhkar.html': 'حصن المسلم' };
  document.querySelectorAll('.svc-grid .svc').forEach(function (a) {
    var sub = SUB[a.getAttribute('href')]; if (!sub) return;
    var el = a.querySelector('.small'); if (el) el.textContent = sub;
  });
  function newsCard(n) { var img = RM.safeImg(n.image_url);
    return h('article', { class: 'card' }, img ? h('img', { class: 'news-img', src: img, alt: '', loading: 'lazy' }) : null, h('h3', {}, h('a', { href: '/news.html#' + encodeURIComponent(n.id), text: n.title })),
      h('p', { class: 'small muted', text: RM.fmtDate(n.published_at) }), h('p', { text: String(n.body || '').slice(0, 140) + (String(n.body || '').length > 140 ? '…' : '') })); }
  function apiT(path) { return Promise.race([RM.api('GET', path),
    new Promise(function (res) { setTimeout(function () { res({ ok: false, status: 0, data: { error: 'timeout' } }); }, 5000); })]); }

  function cacheSet(k,v){try{localStorage.setItem(k,JSON.stringify({at:Date.now(),v:v}));}catch(e){}}
  function cacheGet(k){try{var x=JSON.parse(localStorage.getItem(k)||'null');return x&&x.v?x:null;}catch(e){return null;}}
  function ago(at){var m=Math.max(0,Math.round((Date.now()-at)/60000));
    if(m<1)return 'محدّث الآن'; if(m<60)return 'محدّث منذ '+m+' دقيقة';
    var hr=Math.round(m/60); if(hr<24)return 'محدّث منذ '+hr+' ساعة';
    return 'محدّث منذ '+Math.round(hr/24)+' يوم';}
  function cacheNote(at){return h('p',{},h('span',{class:'cache-note',text:'آخر بيانات محفوظة على جهازك · '+ago(at)}));}
  function retryBtn(){return h('p',{},h('button',{class:'btn sm gold',type:'button',onclick:function(){load(true);},text:'إعادة المحاولة'}));}
  function renderVersion(l,note){
    var box=$('#version-box'); box.textContent='';
    document.getElementById('download').classList.remove('hidden');
    document.getElementById('hero-download').classList.remove('hidden');
    if(note)box.appendChild(note);
    box.appendChild(h('p',{},h('b',{text:'الإصدار '+l.version_name}),' ',h('span',{class:'badge gold',text:RM.fmtSize(l.size)}),l.mandatory?h('span',{class:'badge warn',text:' تحديث إلزامي'}):null));
    box.appendChild(h('p',{class:'small muted',text:'نُشر: '+RM.fmtDate(l.published_at)}));
    (l.features||[]).length&&box.appendChild(h('ul',{},l.features.map(function(f){return h('li',{text:f});})));
    if(l.notes)box.appendChild(h('p',{text:l.notes}));
    box.appendChild(h('p',{},h('a',{class:'btn',href:'/download.html?version='+encodeURIComponent(l.version_code),text:'تنزيل ملف التطبيق'})));
    box.appendChild(h('details',{},h('summary',{text:'التحقق من الملف'}),h('p',{class:'small',text:'بصمة التحقق من الملف:'}),h('p',{class:'mono',text:l.sha256}),h('p',{class:'small',text:'بصمة شهادة التوقيع:'}),h('p',{class:'mono',text:l.signing_cert_sha256}),
      h('p',{class:'small muted',text:'قارن هذه البصمة ببصمة الملف بعد تنزيله قبل التثبيت.'}),h('button',{class:'btn sm ghost',type:'button',onclick:function(){RM.copy(l.sha256);},text:'نسخ البصمة'})));
  }
  function renderNews(items,note){
    var nb=$('#news'); nb.textContent='';
    if(note)nb.appendChild(note);
    items.forEach(function(x){nb.appendChild(newsCard(x));});
  }
  async function load(retry) {
    if(retry){$('#announcements').textContent='';$('#news').textContent='';$('#version-box').textContent='';}
    // الطلبات الأربعة مستقلة: تُطلق معاً بدل تسلسل قد يعلّق الأخبار 20 ثانية عند بطء الخادم
    var pCfg = apiT('/app/config'), pAnn = apiT('/announcements'), pVer = apiT('/app/version'), pNews = apiT('/news?limit=3');
    var cfg = await pCfg;
    if (cfg.ok) { var s = cfg.data.settings || {};
      if (typeof s.welcome_message === 'string') $('#intro').textContent = s.welcome_message; if (typeof s.about_text === 'string') $('#about').textContent = s.about_text;
      if (cfg.data.maintenance && cfg.data.maintenance.enabled) $('#announcements').appendChild(h('div', { class: 'alert warning', role: 'alert', text: cfg.data.maintenance.message || 'المنصة في وضع الصيانة حالياً.' })); }
    var a = await pAnn;
    if (a.ok && Array.isArray(a.data)) a.data.forEach(function (x) { $('#announcements').appendChild(h('div', { class: 'alert ' + x.level, role: 'note' }, h('b', { text: x.title + ' ' }), x.body, RM.safeLink(x.link) ? h('a', { href: x.link, rel: 'noopener noreferrer', text: ' المزيد' }) : null)); });
    var v = await pVer, box = $('#version-box');
    if (v.ok && v.data.latest) { cacheSet('rm_home_version',v.data.latest); renderVersion(v.data.latest,null); }
    else if (!v.ok) { /* فشل أو مهلة: آخر محفوظة إن وجدت، وإلا حالة صريحة وإعادة محاولة */
      var cv = cacheGet('rm_home_version');
      if (cv) { renderVersion(cv.v, cacheNote(cv.at)); box.appendChild(retryBtn()); }
      else {
        document.getElementById('download').classList.remove('hidden'); box.textContent='';
        box.appendChild(h('p', { class: 'muted', text: 'تعذّر جلب آخر إصدار الآن (بطء أو انقطاع).' }));
        box.appendChild(retryBtn());
        box.appendChild(h('p', {}, h('a', { href: '/install-app.html', text: 'ثبّت الموقع كتطبيق من المتصفح' })));
      }
    } else { box.textContent=''; document.getElementById('download').classList.add('hidden'); }
    /* لا إصدار منشور: يبقى قسم التحميل وزرّه مخفيين حتى لا نعرض ميزة غير جاهزة */
    var n = await pNews, nb = $('#news');
    if (n.ok && n.data && Array.isArray(n.data.items) && n.data.items.length) {
      cacheSet('rm_home_news', n.data.items); renderNews(n.data.items, null);
    } else {
      var cn = (!n.ok) ? cacheGet('rm_home_news') : null;
      if (cn && Array.isArray(cn.v) && cn.v.length) renderNews(cn.v, cacheNote(cn.at));
      else { nb.textContent=''; nb.appendChild(h('article', { class: 'card' }, h('h3', { text: 'أهلاً بك في إرث المسلم' }),
        h('p', { class: 'small muted', text: n.ok ? 'لا توجد أخبار جديدة حالياً، تصفح الأرشيف والمقالات الموثقة.' : 'تعذّر جلب الأخبار الآن (بطء أو انقطاع)، وتصفح الأرشيف والمقالات الموثقة.' }),
        h('p', {}, h('a', { href: '/articles.html', text: 'المقالات ‹' }), ' ', h('a', { href: '/news.html', text: 'أرشيف الأخبار ‹' })),
        n.ok ? null : retryBtn())); }
    }
  }
  load();
  var deferredInstall = null, installBtn = document.getElementById('pwa-install-home');
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; if (installBtn) installBtn.classList.remove('hidden'); });
  if (installBtn) installBtn.addEventListener('click', function () { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; installBtn.classList.add('hidden'); } });
})();

/* بطاقة الصلاة القادمة وشريط المواقيت كما في الصورة التخيلية، بحساب محلي حقيقي */
(function () {
  'use strict';
  var card = document.getElementById('prayer-card'); if (!card) return;
  function prayerError() { var n = document.getElementById('pc-name'); if (n) n.textContent = 'تعذّر حساب المواقيت';
    var t = document.getElementById('pc-time'); if (t) t.textContent = 'حساب محلي تقريبي — افتح صفحة المواقيت';
    var c = document.getElementById('pc-count-note'); if (c) c.textContent = 'تعذّر تحميل حاسبة المواقيت الآن؛ أعد تحميل الصفحة أو افتح صفحة المواقيت.'; }
  if (!window.RMTools) { var tries = 0, iv = setInterval(function () { if (window.RMTools || ++tries > 20) { clearInterval(iv); if (window.RMTools) initPrayer(); else prayerError(); } }, 250); return; }
  initPrayer();
  function initPrayer() {
  var T = window.RMTools, h = window.RM.h;
  var NAMES = [['الفجر', 'fajr', '☾'], ['الشروق', 'sunrise', '☀'], ['الظهر', 'dhuhr', '☀'], ['العصر', 'asr', '⛅'], ['المغرب', 'maghrib', '☾'], ['العشاء', 'isha', '☾']];
  var cfg = { lat: 15.3694, lng: 44.1910, tz: 3, method: 'yemen', asr: 1, city: 'صنعاء، اليمن' };
  try { var saved = JSON.parse(localStorage.getItem('rm_prayer') || 'null');
    if (saved && isFinite(saved.lat) && isFinite(saved.lng)) { cfg = { lat: +saved.lat, lng: +saved.lng, tz: +saved.tz, method: saved.method || 'yemen', asr: +saved.asr || 1, city: saved.city && saved.city !== 'إحداثيات يدوية' ? saved.city : 'حسب إعداداتك في صفحة المواقيت' }; } } catch (e) {}
  document.getElementById('pc-city').textContent = '📍 ' + cfg.city;
  var pm = document.getElementById('pc-method'); var mm = T.METHODS && T.METHODS[cfg.method]; if (pm) pm.textContent = 'طريقة الحساب: ' + ((mm && mm.name) || cfg.method) + ' · حساب في جهازك، وقد يختلف دقائق عن تقويم بلدك';
  function hijri(d) { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ''; } }
  function timesFor(date) { return T.prayerTimes({ lat: cfg.lat, lng: cfg.lng, tzOffset: cfg.tz, method: cfg.method, asrFactor: cfg.asr, date: date }); }
  function tick() {
    var now = new Date();
    // كل الحساب بتوقيت المدينة المختارة لا ساعة الجهاز، حتى لا تتعارض الصلاة القادمة مع وقتها وعدّها عند اختلاف المنطقة.
    var cityNow = new Date(now.getTime() + (cfg.tz * 60 + now.getTimezoneOffset()) * 60000);
    document.getElementById('pc-hijri').textContent = hijri(cityNow) + ' — ' + new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(cityNow);
    var r; try { r = timesFor(cityNow); } catch (e) { prayerError(); return; }
    var nowH = cityNow.getHours() + cityNow.getMinutes() / 60 + cityNow.getSeconds() / 3600;
    var next = null;
    NAMES.forEach(function (n) { if (n[1] !== 'sunrise' && r[n[1]] != null && r[n[1]] > nowH && !next) next = { name: n[0], at: r[n[1]], key: n[1] }; }); // الشروق وقت لا صلاة قادمة
    var tomorrow = false;
    if (!next) { var t = new Date(cityNow.getTime() + 864e5); var rt = timesFor(t); next = { name: 'الفجر', at: rt.fajr, key: 'fajr' }; tomorrow = true; }
    document.getElementById('pc-name').textContent = next.name;
    document.getElementById('pc-art-label').textContent = 'موعد صلاة ' + next.name;
    card.dataset.next = next.key; // تدرّج الصورة يتبع الصلاة القادمة نفسها
    document.getElementById('pc-time').textContent = T.formatTime(next.at);
    var diff = Math.max(0, Math.round(((tomorrow ? next.at + 24 : next.at) - nowH) * 3600));
    var pad = function (x) { return (x < 10 ? '0' : '') + x; };
    document.getElementById('pc-h').textContent = pad(Math.floor(diff / 3600));
    document.getElementById('pc-m').textContent = pad(Math.floor(diff % 3600 / 60));
    document.getElementById('pc-s').textContent = pad(diff % 60);
    var strip = document.getElementById('prayer-strip'); strip.textContent = '';
    NAMES.forEach(function (n) {
      strip.appendChild(h('div', { class: 'ps-cell' + (n[1] === next.key && !tomorrow ? ' next' : '') },
        h('span', { class: 'ps-ic', 'aria-hidden': 'true', text: n[2] }), h('b', { text: n[0] }), h('span', { text: T.formatTime(r[n[1]]) })));
    });
  }
  tick(); setInterval(tick, 1000);
  window.addEventListener('storage', function (e) { if (e.key === 'rm_prayer') location.reload(); }); // تغيير المدينة/الطريقة في تبويب آخر يحدّث البطاقة فوراً
  }
})();
