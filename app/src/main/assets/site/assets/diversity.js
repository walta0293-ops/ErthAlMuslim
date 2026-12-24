// تنوع المعلومات بتدرج: إضافات اختيارية لا تزحم القراءة، وكل نص منقول يبقى بمصدره في صفحته.
(function () {
  'use strict';
  var path = location.pathname.replace(/\/index\.html$/, '/');
  function h(tag, attrs) {
    var el = document.createElement(tag); attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k]; if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    function add(c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) { c.forEach(add); return; }
      el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
    }
    for (var i = 2; i < arguments.length; i++) add(arguments[i]);
    return el;
  }
  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null');
      localStorage.setItem(k, JSON.stringify(v)); return v;
    } catch (e) { return null; }
  }
  function links(items) {
    return h('p', { class: 'row diversity-links' }, items.map(function (x) {
      return h('a', { class: 'btn sm ghost', href: x[0], text: x[1] });
    }));
  }
  function card(title, body, items) {
    var c = h('section', { class: 'card diversity-card' }, h('h2', { text: title }));
    if (body) c.appendChild(h('p', { class: 'small muted', text: body }));
    if (items) c.appendChild(links(items));
    return c;
  }

  // SEO والمشاركة: canonical وOpen Graph وبيانات منظمة دون ادعاء محتوى غير موجود.
  function seo() {
    var base = 'https://erth-almuslim-production.up.railway.app';
    var url = base + (path === '/' ? '/' : path);
    function meta(sel, attrs) {
      if (document.querySelector(sel)) return;
      var m = document.createElement('meta');
      Object.keys(attrs).forEach(function (k) { m.setAttribute(k, attrs[k]); });
      document.head.appendChild(m);
    }
    if (!document.querySelector('link[rel="canonical"]')) {
      var c = document.createElement('link'); c.rel = 'canonical'; c.href = url; document.head.appendChild(c);
    }
    meta('meta[property="og:url"]', { property: 'og:url', content: url });
    meta('meta[property="og:image"]', { property: 'og:image', content: base + '/assets/icon-512.png' });
    meta('meta[name="twitter:image"]', { name: 'twitter:image', content: base + '/assets/icon-512.png' });
    if (!document.querySelector('script[type="application/ld+json"]')) {
      var type = path === '/faq.html' ? 'FAQPage' : (/article|library|articles/.test(path) ? 'Article' : 'WebPage');
      var data = { '@context': 'https://schema.org', '@type': type, name: document.title, url: url,
        inLanguage: 'ar', isPartOf: { '@type': 'WebSite', name: 'إرث المسلم', url: base + '/' } };
      var s = document.createElement('script'); s.type = 'application/ld+json';
      s.textContent = JSON.stringify(data); document.head.appendChild(s);
    }
  }

  // توفير البيانات: صور وحركة أقل عند الطلب، ويحفظ على الجهاز فقط.
  function lite() {
    var on = store('rm_lite_diversity') === true;
    document.documentElement.classList.toggle('rm-lite', on);
    document.querySelectorAll('img:not([loading])').forEach(function (img) { img.loading = 'lazy'; img.decoding = 'async'; });
    var host = document.getElementById('easy-nav');
    if (!host || document.getElementById('lite-toggle')) return;
    host.appendChild(h('button', { id: 'lite-toggle', class: 'btn sm ghost', type: 'button',
      'aria-pressed': on ? 'true' : 'false', text: on ? 'وضع توفير البيانات: يعمل' : 'وضع توفير البيانات',
      onclick: function () {
        on = !on; store('rm_lite_diversity', on);
        document.documentElement.classList.toggle('rm-lite', on);
        this.setAttribute('aria-pressed', on ? 'true' : 'false');
        this.textContent = on ? 'وضع توفير البيانات: يعمل' : 'وضع توفير البيانات';
      } }));
  }

  // روابط الزائر بأسماء عربية وصفية، لا عناوين خام مقصوصة.
  function cleanRawLinks() {
    if (!/^\/(library|prayer-times|privacy)\.html$/.test(path)) return;
    var names = {
      'موقع مشروع التنزيل الرسمي': 'مشروع التنزيل', 'quran.com': 'موقع القرآن الكريم', 'quranenc.com': 'موسوعة القرآن الكريم',
      'qurancomplex.gov.sa': 'مجمع الملك فهد', 'sunnah.com': 'موقع السنة النبوية', 'dorar.net': 'الدرر السنية',
      'shamela.ws': 'المكتبة الشاملة', 'waqfeya.net': 'المكتبة الوقفية',
      'dar-alifta.org': 'دار الإفتاء المصرية', 'islamweb.net': 'إسلام ويب', 'islamqa.info': 'الإسلام سؤال وجواب'
    };
    function label(url) {
      try {
        var host = new URL(url, location.href).hostname.replace(/^www\./, '');
        return names[host] || 'افتح المصدر الخارجي';
      } catch (e) { return 'افتح المصدر الخارجي'; }
    }
    document.querySelectorAll('main a[href]').forEach(function (a) {
      var t = (a.textContent || '').trim();
      if (/^https?:\/\//i.test(t) || t === a.getAttribute('href')) a.textContent = label(a.href);
    });
    var main = document.querySelector('main'); if (!main) return;
    var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (/https?:\/\/[^\s<>"']+/i.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('a,script,style,textarea,input'))) nodes.push(n);
    }
    nodes.forEach(function (n) {
      var frag = document.createDocumentFragment(), rest = n.nodeValue, m;
      while ((m = rest.match(/https?:\/\/[^\s<>"']+/i))) {
        frag.appendChild(document.createTextNode(rest.slice(0, m.index)));
        var url = m[0].replace(/[).،؛]+$/, '');
        frag.appendChild(h('a', { href: url, rel: 'noopener noreferrer', target: '_blank', text: label(url) }));
        rest = rest.slice(m.index + url.length);
      }
      frag.appendChild(document.createTextNode(rest));
      n.parentNode.replaceChild(frag, n);
    });
  }

  function reportLink() {
    var main = document.querySelector('main');
    if (!main || path === '/report-error.html' || document.getElementById('diversity-report')) return;
    main.appendChild(h('p', { class: 'small muted diversity-report', id: 'diversity-report' },
      'لاحظت خطأً مطبعياً أو في التشكيل؟ ',
      h('a', { href: '/report-error.html?page=' + encodeURIComponent(path), text: 'أبلغ عن خطأ في هذه الصفحة' })));
  }

  // رحلة يومية على الرئيسية بعد حديث اليوم، حتى لا تتغير واجهة الصورة المرجعية.
  function dailyJourney() {
    if (path !== '/') return;
    var hadith = document.querySelector('.hadith-card'); if (!hadith || document.getElementById('daily-journey')) return;
    var today = new Date().toISOString().slice(0, 10);
    var state = store('rm_daily_journey') || {};
    if (state.day !== today) state = { day: today, done: {} };
    var hr = new Date().getHours();
    var items = [
      ['prayers', 'صلوات اليوم', '/tracker.html'],
      ['wird', 'ورد القرآن', '/mushaf.html'],
      ['adhkar', hr >= 15 ? 'أذكار المساء' : 'أذكار الصباح', '/adhkar.html'],
      ['tasbih', 'تسبيح اليوم', '/tasbih.html'],
      ['verse', 'آية وحديث اليوم', '/tadabbur.html']
    ];
    var bar = h('progress', { class: 'diversity-progress', max: items.length, value: 0, 'aria-label': 'تقدم رحلتي اليومية' });
    var sec = h('section', { class: 'section diversity-journey', id: 'daily-journey' },
      h('div', { class: 'svc-head' }, h('h2', { text: 'رحلتي اليومية' }), h('a', { href: '/tracker.html', text: 'متتبع العبادات ‹' })),
      h('p', { class: 'small muted', text: 'قائمة خفيفة على جهازك فقط، تربط الصلاة والورد والأذكار والتسبيح.' }), bar);
    function paint() {
      bar.value = items.filter(function (x) { return state.done[x[0]]; }).length;
    }
    items.forEach(function (x) {
      var cb = h('input', { type: 'checkbox' }); cb.checked = !!state.done[x[0]];
      cb.addEventListener('change', function () { state.done[x[0]] = cb.checked; store('rm_daily_journey', state); paint(); });
      sec.appendChild(h('label', { class: 'diversity-task' }, cb, h('span', { text: x[1] }),
        h('a', { href: x[2], text: 'افتح ‹' })));
    });
    paint();
    hadith.parentNode.insertBefore(sec, hadith.nextSibling);
    // آية/حديث اليوم: قراءة كاملة وبطاقة مصورة
    document.querySelectorAll('.verse-card .share-row').forEach(function (row) {
      if (row.querySelector('.diversity-read')) return;
      row.appendChild(h('a', { class: 'btn sm ghost diversity-read', href: '/mushaf.html', text: 'اقرأ في المصحف' }));
      row.appendChild(h('a', { class: 'btn sm ghost', href: '/share-card.html', text: 'بطاقة مصورة' }));
    });
  }

  // الأذكار: شريط تقدم، اهتزاز، ضغط البطاقة، واستماع بنطق الجهاز (لا تسجيل صوتي مدعى).
  function adhkar() {
    if (path !== '/adhkar.html') return;
    var box = document.getElementById('adhkar-list'); if (!box) return;
    function enhance() {
      var cards = box.querySelectorAll('.dhikr');
      var status = box.querySelector('[role="status"]');
      if (status && !box.querySelector('.diversity-progress')) {
        var bar = h('progress', { class: 'diversity-progress', max: cards.length || 1, value: 0, 'aria-label': 'تقدم الأذكار' });
        status.parentNode.insertBefore(bar, status.nextSibling);
        new MutationObserver(function () {
          bar.value = box.querySelectorAll('.dhikr-done').length;
        }).observe(box, { attributes: true, subtree: true, attributeFilter: ['class'] });
      }
      cards.forEach(function (cardEl) {
        if (cardEl.dataset.diversity) return; cardEl.dataset.diversity = '1';
        var btn = cardEl.querySelector('.dhikr-count');
        var text = (cardEl.querySelector('.dhikr-text') || {}).textContent || '';
        var row = cardEl.querySelector('.row') || cardEl;
        row.appendChild(h('button', { class: 'btn ghost sm', type: 'button', text: 'استمع',
          onclick: function (e) {
            e.stopPropagation();
            if (!('speechSynthesis' in window)) return;
            speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(text); u.lang = 'ar-SA'; u.rate = 0.82;
            speechSynthesis.speak(u);
          } }));
        row.appendChild(h('a', { class: 'btn ghost sm', href: '/glossary.html', text: 'شرح المفردات' }));
        cardEl.addEventListener('click', function (e) {
          if (e.target.closest('button,a')) return;
          if (btn && !btn.disabled) btn.click();
        });
        if (btn) btn.addEventListener('click', function () {
          try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
        });
      });
    }
    new MutationObserver(enhance).observe(box, { childList: true });
    enhance();
  }

  // المصحف: بطاقة سورة وروابط موضوعية بلمسة، دون إزاحة نص القراءة.
  function mushaf() {
    if (path !== '/mushaf.html') return;
    var sel = document.getElementById('mu-surah'); if (!sel || document.getElementById('surah-card-btn')) return;
    var host = sel.closest('p') || sel.parentNode;
    var panel = h('section', { class: 'card diversity-card hidden', id: 'surah-card', 'aria-live': 'polite' });
    var btn = h('button', { id: 'surah-card-btn', class: 'btn ghost', type: 'button', text: 'ⓘ عن السورة',
      'aria-expanded': 'false', onclick: function () {
        var open = panel.classList.toggle('hidden') === false;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (!open) return;
        var opt = sel.options[sel.selectedIndex];
        var strip = ['mu-info-surah', 'mu-info-juz', 'mu-info-hizb', 'mu-info-wird', 'mu-info-page']
          .map(function (id) { var e = document.getElementById(id); return e ? e.textContent : ''; })
          .filter(Boolean).join(' · ');
        panel.textContent = '';
        panel.appendChild(h('h2', { text: 'بطاقة تعريف السورة' }));
        panel.appendChild(h('p', { text: opt ? opt.textContent : '' }));
        if (strip) panel.appendChild(h('p', { class: 'small muted', text: strip }));
        panel.appendChild(h('p', { class: 'small muted',
          text: 'النص المعروض برواية حفص من مشروع التنزيل. مقصد السورة وسبب تسميتها وفضلها في صفحة أسماء السور بمصادرها؛ لا نعرض معلومة غير موثقة هنا.' }));
        panel.appendChild(links([
          ['/surah-names.html', 'مقصد السورة وفضلها'], ['/tafsir.html', 'التفسير'],
          ['/gharib.html', 'معاني المفردات'], ['/asbab.html', 'أسباب النزول'],
          ['/tajweed.html', 'أحكام التجويد'], ['/quran-themes.html', 'مواضيع مرتبطة'],
          ['/recitations.html', 'التلاوات والروايات']
        ]));
      } });
    host.appendChild(btn);
    host.parentNode.insertBefore(panel, host.nextSibling);
  }

  function sectionExtras() {
    var main = document.querySelector('main'); if (!main || document.getElementById('diversity-extra')) return;
    var extra = null;
    if (path === '/fiqh.html') extra = card('مستويات المعلومة الفقهية',
      'خلاصة الحكم أولاً، ثم الدليل، ثم أقوال المذاهب عند الخلاف المعتبر، ثم التطبيق والأخطاء الشائعة؛ وكل مسألة بمصدرها، وحالتك الخاصة لأهل العلم.',
      [['/faq.html', 'أسئلة موثقة'], ['/zakat.html', 'حاسبة الزكاة'], ['/taharah.html', 'الطهارة'], ['/sick-travel-prayer.html', 'المريض والمسافر']]);
    else if (path === '/prayer-times.html') extra = card('أوقات وروابط يومية',
      'الضحى والوتر وثلث الليل من صفحاتها الموثقة، والقبلة بزاويتها وبوصلتها.',
      [['/qibla.html', 'اتجاه القبلة'], ['/vows-prayers.html', 'الضحى والوتر'], ['/adhan.html', 'الأذان والإقامة']]);
    else if (path === '/qibla.html') extra = card('قبلة ومسافة',
      'الزاوية محسوبة نحو الكعبة؛ فعّل بوصلة الجهاز إن دعمتها، وتحقق محلياً عند الشك.',
      [['/prayer-times.html', 'مواقيت الصلاة'], ['/mosques.html', 'المساجد القريبة']]);
    else if (path === '/calendar.html' || path === '/date-converter.html') {
      var hijri = '';
      try { hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) {}
      extra = card('أيام فاضلة ومناسبات',
        (hijri ? 'اليوم هجرياً: ' + hijri + '. ' : '') + 'الأيام البيض 13 و14 و15، والاثنين والخميس، وعاشوراء وعرفة والأشهر الحرم في صفحاتها بمصادرها.',
        [['/dhul-hijjah-ashura.html', 'عشر ذي الحجة وعاشوراء'], ['/ramadan.html', 'رمضان'], ['/history.html', 'في مثل هذا اليوم']]);
    }
    else if (path === '/recitations.html') extra = card('قوائم استماع',
      'تلاوات ورقية وسكينة وسور الجمعة من أقسام الموقع؛ الصوت الخارجي يحتاج إنترنت ولا يُدعى تحميله دون اتصال.',
      [['/ruqyah.html', 'الرقية الشرعية'], ['/mushaf.html', 'المصحف'], ['/audio-lessons.html', 'دروس صوتية']]);
    else if (path === '/tasbih.html') extra = card('هدف وإحصاء على جهازك',
      'اختر هدفك وعدّ بهدوء؛ إحصاؤك الشخصي يبقى في متصفحك.',
      [['/adhkar.html', 'الأذكار'], ['/tracker.html', 'متتبع العبادات']]);
    else if (path === '/library.html') {
      var words = (main.textContent || '').trim().split(/\s+/).length;
      extra = card('قراءة ومشاركة',
        'وقت قراءة هذه الصفحة تقريباً ' + Math.max(1, Math.round(words / 180)) + ' دقيقة. الكتب والمقالات بمؤلفيها ومصادرها في مواضعها.',
        [['/articles.html', 'المقالات'], ['/share-card.html', 'بطاقة اقتباس'], ['/my-library.html', 'مكتبتي']]);
    }
    else if (path === '/quiz.html') extra = card('مسابقة وتعلّم',
      'بعد الإجابة تظهر المعلومة الصحيحة؛ نقاطك وسلسلتك محفوظة على جهازك.',
      [['/knowledge.html', 'معلومات إسلامية'], ['/seerah.html', 'السيرة'], ['/fiqh.html', 'الفقه']]);
    else if (path === '/account.html') extra = null; // لا روابط تصدير/حذف تحت نموذج الزائر؛ تظهر داخل الحساب بعد الدخول فقط
    else if (path === '/privacy.html' || path === '/terms.html') {
      extra = card('ملخص بلغة بسيطة',
        'لا نبيع بياناتك، وحسابات المواقيت والأدوات تتم محلياً في جهازك قدر الإمكان، ويمكنك تصدير بيانات حسابك أو حذفها. النص الكامل أسفل هذا الملخص هو المعتمد.',
        [['/export-data.html', 'تصدير بياناتي'], ['/delete-account.html', 'حذف الحساب'], ['/support.html', 'الدعم']]);
      var h1 = main.querySelector('h1');
      extra.id = 'diversity-extra';
      if (h1 && h1.nextSibling) main.insertBefore(extra, h1.nextSibling); else main.appendChild(extra);
      return;
    }
    else if (path === '/goal.html' || path === '/about.html') extra = card('منهجية ومساهمة',
      'المصادر موثقة وبدون تحريف الكلمات، وما لم يكتمل لا يُعرض كمنجز. ساهم بنشر الرابط أو الإبلاغ عن خطأ أو اقتراح محتوى.',
      [['/updates.html', 'سجل التحديثات'], ['/report-error.html', 'أبلغ عن خطأ'], ['/support.html', 'اقترح ميزة']]);
    if (extra) { extra.id = 'diversity-extra'; main.appendChild(extra); }

    if (path === '/zakat.html') {
      var form = main.querySelector('form') || main;
      var cur = h('select', { id: 'z-currency-diversity', 'aria-label': 'عملة الحساب' },
        [['YER', 'الريال اليمني'], ['SAR', 'الريال السعودي'], ['USD', 'الدولار']].map(function (x) {
          return h('option', { value: x[0], text: x[1] });
        }));
      cur.value = store('rm_zakat_currency') || 'YER'; cur.selectedIndex = Math.max(0, Array.prototype.findIndex.call(cur.options, function (o) { return o.value === cur.value; }));
      cur.addEventListener('change', function () { store('rm_zakat_currency', cur.value); var out = document.getElementById('z-result'); var btn = document.getElementById('z-calc'); if (btn && out && out.textContent.trim()) btn.click(); });
      form.insertBefore(h('p', {}, h('label', { for: 'z-currency-diversity', text: 'عملة الحساب (أدخل سعر غرام الذهب بها يدوياً)' }), cur), form.firstChild);
    }
    if (path === '/support.html') {
      var sf = document.getElementById('support-form');
      if (sf && !document.getElementById('support-type')) {
        var sel = h('select', { id: 'support-type', name: 'type', 'aria-label': 'نوع الرسالة' },
          ['خطأ إملائي أو شرعي', 'اقتراح ميزة جديدة', 'مشكلة تقنية', 'استفسار عام'].map(function (x) {
            return h('option', { value: x, text: x });
          }));
        sel.selectedIndex = 0; sf.insertBefore(h('p', {}, h('label', { for: 'support-type', text: 'نوع الرسالة' }), sel), sf.firstChild);
      }
    }
  }

  function init() { seo(); lite(); dailyJourney(); adhkar(); mushaf(); sectionExtras(); reportLink(); cleanRawLinks(); setTimeout(cleanRawLinks, 700); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
