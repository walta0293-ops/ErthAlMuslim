// أدوات مشتركة لصفحات الموقع ولوحة الإدارة. لا يُستخدم أي إدراج HTML: كل النصوص تدخل عبر textContent فلا يوجد XSS.
(function () {
  'use strict';
  var root = document.documentElement;
  try { root.dataset.theme = localStorage.getItem('rm_theme') || 'dark'; } catch (e) { root.dataset.theme = 'dark'; } // الكحلي هو الافتراضي
  try { var fs0 = parseFloat(localStorage.getItem('rm_font')); if (fs0 >= 1 && fs0 <= 1.4) root.style.setProperty('--fs', fs0); } catch (e) {}
  try { if (localStorage.getItem('rm_calm') === '1') root.classList.add('calm'); } catch (e) {}


  // تصحيح 1.3.1: تفضيلات قراءة وتذكيرات على الجهاز فقط (تعمل أثناء فتح الموقع)
  function applyPrefs131() {
    try {
      var p = JSON.parse(localStorage.getItem('rm_prefs131') || '{}');
      root.classList.toggle('rm-data-saver', !!p.dataSaver);
      root.classList.toggle('rm-no-images', !!p.noImages);
      root.classList.toggle('rm-xl-font', !!p.xlFont);
      root.classList.toggle('rm-eye', !!p.eye);
      root.classList.toggle('rm-no-motion', !!p.noMotion);
      root.classList.toggle('rm-reduce-fx', !!p.reduceFx);
    } catch (e) {}
  }
  applyPrefs131();
  // تطبيق الويب: ربط المانيفست وتسجيل عامل الخدمة (لا يخزن API ولا بيانات حساب)
  try { if (!document.querySelector('link[rel="manifest"]')) { var mf = document.createElement('link'); mf.rel = 'manifest'; mf.href = '/manifest.webmanifest?v=20261225j'; document.head.appendChild(mf); } } catch (e) {}
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) return;
      try { if (sessionStorage.getItem('rm_sw_reloaded') === '20261225j') return; sessionStorage.setItem('rm_sw_reloaded', '20261225j'); sessionStorage.setItem('rm_updated_notice', '1'); } catch (e) {}
      location.reload();
    });
    navigator.serviceWorker.addEventListener('message', function (e) {
      // عامل الخدمة أرسل نسخة أحدث بعد عرض مخزنة لبطء الشبكة: حدّث مرة واحدة
      // حتى لا تبقى النسخة القديمة على الهاتف، دون مقاطعة كتابة في حقل.
      if (!e.data || e.data.type !== 'rm-fresh-page' || e.data.path !== location.pathname) return;
      var ae = document.activeElement;
      if (ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable)) return;
      try {
        var k = 'rm_fresh_reloaded:20261225j:' + location.pathname;
        if (sessionStorage.getItem(k)) return;
        sessionStorage.setItem(k, '1');
      } catch (err) {}
      location.reload();
    });
    navigator.serviceWorker.register('/sw.js?v=20261225j', { updateViaCache: 'none' }).then(function (r) {
      var checkUpdate = function () { if (r.update) r.update().catch(function () {}); };
      checkUpdate();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) checkUpdate(); });
      window.addEventListener('online', checkUpdate);
      window.addEventListener('pageshow', checkUpdate);
      setInterval(checkUpdate, 60000);
    }).catch(function () {});
  } } catch (e) {}
  // الأذكار تنتقل مباشرة دائماً: معالج التقاط مبكر يتجاوز أي اعتراض أو نسخة قديمة مخزنة
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('a[href="/adhkar.html"],a[href="/adhkar"],[data-popup="popup-adhkar"],.svc,.div-card') : null;
    if (!t) return;
    var href = t.getAttribute && t.getAttribute('href');
    var isAdhkar = href === '/adhkar.html' || href === '/adhkar' || t.getAttribute('data-popup') === 'popup-adhkar' ||
      ((t.classList.contains('svc') || t.classList.contains('div-card')) && (t.textContent || '').indexOf('الأذكار') !== -1);
    if (!isAdhkar || location.pathname === '/adhkar.html') return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    location.assign('/adhkar.html');
  }, true);
  var REM131 = { 379: ['ورد اليوم', 'daily', '/weekly-wird.html'], 380: ['أذكار الصباح', 'daily', '/adhkar.html'],
    381: ['أذكار المساء', 'daily', '/adhkar.html'], 382: ['صلاة الضحى', 'daily', '/vows-prayers.html'],
    383: ['صلاة الوتر', 'daily', '/vows-prayers.html'], 384: ['سورة الكهف', 'friday', '/mushaf.html'],
    385: ['صيام الاثنين والخميس', 'sunwed', '/fasting-rulings.html'] };
  function checkReminders131() {
    try {
      var all = JSON.parse(localStorage.getItem('rm_reminders131') || '{}');
      var fired = JSON.parse(localStorage.getItem('rm_reminders_fired') || '{}');
      var now = new Date(), hhmm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
      var today = now.toISOString().slice(0, 10), dow = now.getDay();
      Object.keys(all).forEach(function (n) {
        var r = all[n], cfg = REM131[n];
        if (!r || !r.on || !cfg || r.time !== hhmm || fired[n] === today) return;
        if (cfg[1] === 'friday' && dow !== 5) return;
        if (cfg[1] === 'sunwed' && dow !== 0 && dow !== 3) return;
        fired[n] = today; localStorage.setItem('rm_reminders_fired', JSON.stringify(fired));
        toast('تذكير: ' + cfg[0]);
        if ('Notification' in window && Notification.permission === 'granted')
          new Notification('إرث المسلم — تذكير', { body: cfg[0] });
      });
    } catch (e) {}
  }
  setInterval(checkReminders131, 30000);

  function h(tag, attrs) {
    var el = document.createElement(tag); attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k]; if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else if (k === 'value') el.value = v; else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { add(el, x); }); else el.appendChild(c.nodeType ? c : document.createTextNode(String(c))); }
  function cookie(n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }

  // يعيد دائماً {ok,status,data}؛ لا يرمي استثناءً
  async function api(method, path, body, raw) {
    var headers = {}; var opts = { method: method, headers: headers, credentials: 'same-origin' };
    if (method !== 'GET') { var c = cookie('rm_csrf'); if (c) headers['X-CSRF-Token'] = c; }
    if (raw) { headers['Content-Type'] = raw.type || 'application/octet-stream'; opts.body = raw; } else if (body !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    var timer = null;
    if (method === 'GET' && typeof AbortController !== 'undefined') { var ctl = new AbortController(); opts.signal = ctl.signal; timer = setTimeout(function () { ctl.abort(); }, 8000); }
    try {
      var r = await fetch('/api/v1' + path, opts); if (timer) clearTimeout(timer); var data = null; var t = await r.text();
      try { data = t ? JSON.parse(t) : null; } catch (e) { data = null; }
      return { ok: r.ok, status: r.status, data: data, headers: r.headers };
    } catch (e) { if (timer) clearTimeout(timer); return { ok: false, status: 0, data: { error: e && e.name === 'AbortError' ? 'timeout' : 'network' } }; }
  }
  var ERR = { invalid_credentials: 'البريد أو كلمة المرور غير صحيحة', too_many_attempts: 'محاولات كثيرة، حاول لاحقاً', rate_limited: 'طلبات كثيرة، حاول بعد قليل', email_in_use: 'هذا البريد مسجّل مسبقاً', weak_password: 'كلمة المرور ضعيفة (10 أحرف على الأقل)',
    account_suspended: 'الحساب موقوف', invalid_input: 'بيانات غير صالحة', forbidden: 'لا تملك الصلاحية', unauthorized: 'يلزم تسجيل الدخول', network: 'تعذّر الاتصال بالخادم', csrf_failed: 'انتهت صلاحية الجلسة، أعد تحميل الصفحة',
    invalid_or_expired_token: 'الرابط غير صالح أو منتهي', slug_in_use: 'المعرّف (slug) مستخدم', version_code_in_use: 'رقم الإصدار مستخدم', signing_cert_mismatch: 'شهادة التوقيع تختلف عن شهادة الإصدارات السابقة',
    digest_mismatch_file_modified: 'الملف معدّل بعد التوقيع', v2_or_v3_signature_required: 'يلزم توقيع ملف التطبيق بالمخطط الحديث', bad_signature: 'توقيع ملف التطبيق غير صالح', too_large: 'الملف أكبر من الحد المسموح', unsupported_image_type: 'صيغة الصورة غير مدعومة؛ استعمل صورة عادية من جهازك',
    version_code_not_newer: 'يجب أن يكون رقم الإصدار أكبر من آخر إصدار منشور', apk_not_uploaded: 'ارفع ملف التطبيق أولاً', not_found: 'غير موجود', internal_error: 'حدث خطأ في الخادم، حاول مجدداً بعد قليل', timeout: 'انتهت مهلة الاتصال، تحقق من الإنترنت وحاول مجدداً', invalid_code: 'الرمز غير صحيح أو مستعمل', mfa_already_enabled: 'التحقق بخطوتين مفعّل مسبقاً', mfa_required_for_role: 'التحقق بخطوتين إلزامي لدورك الإداري', mfa_setup_required: 'ابدأ بخطوة الإعداد أولاً', mfa_step_up_required: 'هذه العملية تتطلب تأكيداً بالتحقق الثنائي', backup_encryption_required: 'فعّل تشفير النسخ الاحتياطية (BACKUP_ENCRYPTION_KEY) أولاً', cert_pin_confirmation_required: 'يلزم تأكيد بصمة شهادة التوقيع' };
  var FIELD_AR = { display_name: 'الاسم المعروض (حرفان إلى 50 حرفاً)', email: 'البريد الإلكتروني بصيغة صحيحة', password: 'كلمة المرور', new_password: 'كلمة المرور الجديدة', current_password: 'كلمة المرور الحالية', code: 'رمز التحقق', token: 'رابط التأكيد أو الاستعادة' };
  var WEAK_AR = { min_length_10: '10 أحرف على الأقل', max_length_128: '128 حرفاً كحد أقصى', repeated_chars: 'لا تكرر الحرف نفسه', too_common: 'ليست كلمة شائعة سهلة التخمين', contains_email: 'لا تحتوي بريدك الإلكتروني' };
  function errText(r) { var d = r && r.data, e = d && d.error;
    if (e === 'weak_password' && d.details && d.details.length) return 'كلمة المرور مرفوضة: يلزم ' + d.details.map(function (x) { return WEAK_AR[x] || x; }).join('، ') + '.';
    if (e === 'invalid_input' && d.fields && d.fields.length) return 'تحقق من: ' + d.fields.map(function (x) { return FIELD_AR[x] || x; }).join('، ') + '.';
    if (e === 'email_in_use') return 'هذا البريد مسجّل مسبقاً، سجّل الدخول به أو استعد كلمة المرور.';
    return ERR[e] || (e ? 'تعذّر تنفيذ الطلب، حاول مجدداً' : 'تعذّر تنفيذ الطلب، حاول مجدداً'); }
  var toastEl;
  function toast(msg, bad) { if (toastEl) toastEl.remove(); toastEl = h('div', { class: 'toast' + (bad ? ' err' : ''), role: 'status', text: msg }); document.body.appendChild(toastEl); setTimeout(function () { if (toastEl) toastEl.remove(); }, 4200); }
  function fmtDate(d) { if (!d) return '—'; try { return new Date(d).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return String(d); } }
  function fmtSize(n) { n = Number(n) || 0; return n > 1048576 ? (n / 1048576).toFixed(1) + ' م.ب' : Math.max(1, Math.round(n / 1024)) + ' ك.ب'; }
  function safeImg(u) { return typeof u === 'string' && (/^https:\/\/[^\s<>"']+$/.test(u) || /^\/media\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(u)) ? u : null; }
  function safeLink(u) { return typeof u === 'string' && /^https:\/\/[^\s<>"']+$/.test(u) ? u : null; }
  function paragraphs(text) { return String(text || '').split(/\n{2,}/).map(function (p) { return h('p', { text: p.trim() }); }); }
  function copy(text) { if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('تم النسخ'); }, function () { toast('تعذّر النسخ', true); }); }
  function toggleTheme() { var t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; try { localStorage.setItem('rm_theme', t); } catch (e) {} }
  function cycleFont() { var cur = parseFloat(getComputedStyle(root).getPropertyValue('--fs')) || 1;
    var next = cur < 1.1 ? 1.15 : cur < 1.22 ? 1.3 : 1; root.style.setProperty('--fs', next);
    try { localStorage.setItem('rm_font', next); } catch (e) {} toast(next === 1 ? 'حجم الخط: عادي' : 'حجم الخط: أكبر'); }
  // مشاركة نص: مشاركة الجهاز إن وُجدت، وإلا واتساب، وإلا نسخ
  function share(title, text) {
    if (navigator.share) { navigator.share({ title: title, text: text }).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
  // 4: بحث داخل الموقع في الأدوات والصفحات والمقالات (فهرس ثابت محلي)
  var SEARCH = [
    ['أقسام الموقع: 7 بوابات و14 قسماً رئيسياً — عن المشروع', '/tools.html', 'أقسام بوابات خدمات فهرس كل الأقسام'],
    ['شبكة الأقسام — عن المشروع', '/sections.html', 'أقسام شبكة بطاقات قرآن أذكار فقه سبحة'],
    ['أبواب الفقه مرتبة مع بحث — العبادة والفقه', '/fiqh.html', 'فقه أبواب طهارة صلاة زكاة صيام حج زواج بيع فرائض'],
    ['موضوعات دينية إضافية: معاملات وأسرة وعلوم قرآن ومصطلح حديث ومقاصد — العبادة والفقه', '/topics-more.html', 'معاملات مالية بيع ربا غرر دين قرض ضمان شراكة بطاقات أسرة بر والدين صلة رحم زوجين تربية جوار مجالس أصول تفسير أسباب نزول مكي مدني غريب مصطلح حديث صحيح حسن ضعيف موضوع سنن يومية نوم طعام مسجد عطاس عيادة مريض نذر أيمان كفارات مقاصد شريعة ضرورات خمس'],
    ['موضوعات دينية: سفر ومواريث وجنائز وسيرة وأسماء الله وقواعد فقهية — العبادة والفقه', '/topics-first.html', 'سفر قصر جمع صلاة مسافر مريض تيمم ضرورة طارئة مواريث فرائض تركة وصية ثلث وارث جنائز غسل كفن صلاة جنازة دفن عزاء زيارة قبور سيرة نبوية شمائل هجرة غزوات أسماء الله الحسنى رحمن رزاق غفور قواعد فقهية نية يقين شك مشقة تيسير ضرر عادة'],
    ['المصحف الكريم التفاعلي — القرآن وعلومه', '/mushaf.html', 'مصحف قرآن قراءة تحديد كلمة آية صفحة سورة معاني تجويد إعراب تفسير سبب نزول القرآن وعلومه'],
    ['البحث في القرآن وعدّ الكلمة بمستوياته — القرآن وعلومه', '/quran-search.html', 'بحث قرآن عد كلمة جذر مستويات القرآن وعلومه'],
    ['أسرار القرآن — خلاصة تُمرَّر موضوعاً موضوعاً — القرآن وعلومه', '/secrets.html', 'أسرار خلاصة موضوعات تدبر أمثال القرآن وعلومه'],
    ['التفسير الميسر — القرآن وعلومه', '/tafsir.html', 'تفسير القرآن وعلومه'],
    ['التلاوات الصوتية — القرآن وعلومه', '/recitations.html', 'تلاوات صوت قارئ القرآن وعلومه'],
    ['حفظ القرآن — القرآن وعلومه', '/memorization.html', 'حفظ قرآن مراجعة القرآن وعلومه'],
    ['خطة ختمة القرآن — القرآن وعلومه', '/khatmah.html', 'ختمة ورد القرآن وعلومه'],
    ['تجويد مبسط — القرآن وعلومه', '/tajweed.html', 'تجويد أحكام القرآن وعلومه'],
    ['أسباب النزول — القرآن وعلومه', '/asbab.html', 'أسباب نزول القرآن وعلومه'],
    ['غريب القرآن — القرآن وعلومه', '/gharib.html', 'غريب معاني كلمات القرآن وعلومه'],
    ['الإعجاز القرآني بحذر — القرآن وعلومه', '/iijaz.html', 'إعجاز قرآن القرآن وعلومه'],
    ['الأربعون النووية — السنة والسيرة', '/nawawi.html', 'أربعون نووية السنة والسيرة'],
    ['سنة اليوم — السنة والسيرة', '/sunnah-daily.html', 'سنة يومية السنة والسيرة'],
    ['السيرة المختصرة — السنة والسيرة', '/seerah.html', 'سيرة نبوية السنة والسيرة'],
    ['قصص الأنبياء — السنة والسيرة', '/prophets.html', 'قصص أنبياء السنة والسيرة'],
    ['الصحابة والصحابيات — السنة والسيرة', '/companions.html', 'صحابة صحابيات السنة والسيرة'],
    ['الأعلام والعلماء — السنة والسيرة', '/scholars.html', 'علماء أعلام السنة والسيرة'],
    ['التاريخ الإسلامي — السنة والسيرة', '/history.html', 'تاريخ إسلامي هجري السنة والسيرة'],
    ['مواقيت الصلاة — العبادة والفقه', '/prayer-times.html', 'مواقيت صلاة أذان العبادة والفقه'],
    ['اتجاه القبلة — العبادة والفقه', '/qibla.html', 'قبلة بوصلة العبادة والفقه'],
    ['أذكار الصباح والمساء — العبادة والفقه', '/adhkar.html', 'أذكار صباح مساء العبادة والفقه'],
    ['آية الكرسي (البقرة 255) — الأذكار', '/adhkar.html', 'آية الكرسي الكرسي كرسيه البقرة 255 أذكار صباح مساء نوم'],
    ['أذكار بعد الصلاة والنوم — العبادة والفقه', '/adhkar-more.html', 'أذكار نوم استيقاظ بعد الصلاة العبادة والفقه'],
    ['المسبحة الإلكترونية — العبادة والفقه', '/tasbih.html', 'مسبحة تسبيح العبادة والفقه'],
    ['الأدعية — العبادة والفقه', '/duas.html', 'أدعية دعاء العبادة والفقه'],
    ['الرقية الشرعية — العبادة والفقه', '/ruqyah.html', 'رقية شرعية العبادة والفقه'],
    ['تعليم الوضوء والصلاة — العبادة والفقه', '/learn.html', 'تعليم وضوء صلاة العبادة والفقه'],
    ['متتبع الصلوات والصيام — العبادة والفقه', '/tracker.html', 'متتبع صلوات صيام العبادة والفقه'],
    ['قضاء الصيام والصلاة — العبادة والفقه', '/qada.html', 'قضاء صيام صلاة العبادة والفقه'],
    ['الحج والعمرة — العبادة والفقه', '/hajj.html', 'حج عمرة مناسك العبادة والفقه'],
    ['الجنائز والوصية — العبادة والفقه', '/janazah.html', 'جنائز وصية العبادة والفقه'],
    ['الأسئلة الموثقة — العبادة والفقه', '/faq.html', 'أسئلة موثقة فتوى العبادة والفقه'],
    ['جديد المسلم — العبادة والفقه', '/new-muslim.html', 'مسلم جديد العبادة والفقه'],
    ['حاسبة زكاة المال — الأدوات والحاسبات', '/zakat.html', 'زكاة مال نصاب الأدوات والحاسبات'],
    ['زكاة الفطر وعروض التجارة والأسهم — الأدوات والحاسبات', '/zakat-fitr.html', 'زكاة فطر أسهم تجارة الأدوات والحاسبات'],
    ['زكاة الأنعام والزروع — الأدوات والحاسبات', '/livestock.html', 'زكاة أنعام زروع الأدوات والحاسبات'],
    ['حاسبة المواريث المبسطة — الأدوات والحاسبات', '/inheritance.html', 'مواريث ميراث الأدوات والحاسبات'],
    ['تحويل التاريخ الهجري — الأدوات والحاسبات', '/date-converter.html', 'تحويل تاريخ هجري الأدوات والحاسبات'],
    ['التقويم الهجري الشهري — الأدوات والحاسبات', '/calendar.html', 'تقويم هجري شهر الأدوات والحاسبات'],
    ['حاسبة العمر بالهجري — الأدوات والحاسبات', '/hijri-age.html', 'عمر هجري الأدوات والحاسبات'],
    ['مواقيت رمضان — الأدوات والحاسبات', '/ramadan.html', 'رمضان إمساكية الأدوات والحاسبات'],
    ['تحويل العملات والذهب — الأدوات والحاسبات', '/currency.html', 'عملات ذهب صرف الأدوات والحاسبات'],
    ['أسماء المواليد الإسلامية — الأدوات والحاسبات', '/baby-names.html', 'أسماء مواليد الأدوات والحاسبات'],
    ['أسماء الله الحسنى — الأدوات والحاسبات', '/names.html', 'أسماء الله الحسنى الأدوات والحاسبات'],
    ['رفيق لحظات الحياة — الأسرة والحياة', '/life.html', 'سفر مرض امتحان ضيق الأسرة والحياة'],
    ['المرأة المسلمة — الأسرة والحياة', '/women.html', 'مرأة مسلمة حقوق الأسرة والحياة'],
    ['الأسرة والتربية بالعمر — الأسرة والحياة', '/family.html', 'أسرة تربية أطفال الأسرة والحياة'],
    ['المال الحلال — الأسرة والحياة', '/halal-money.html', 'مال حلال ربا قروض الأسرة والحياة'],
    ['الطب النبوي بحذر — الأسرة والحياة', '/prophetic-medicine.html', 'طب نبوي عسل حجامة الأسرة والحياة'],
    ['ركن الأطفال — الأسرة والحياة', '/kids.html', 'أطفال قصص الأسرة والحياة'],
    ['أدعية الميت والتعزية — الأسرة والحياة', '/condolence.html', 'تعزية ميت دعاء الأسرة والحياة'],
    ['بطاقات التهنئة — الأسرة والحياة', '/greeting-cards.html', 'بطاقات تهنئة عيد رمضان مولود الأسرة والحياة'],
    ['بطاقة المشاركة المصممة — الأسرة والحياة', '/share-card.html', 'بطاقة مشاركة صورة الأسرة والحياة'],
    ['المقالات الموثقة — المعرفة والمكتبة', '/articles.html', 'مقالات موثقة المعرفة والمكتبة'],
    ['بنك المحتوى الموثق: سور وموضوعات وفقه ومقالات وأحداث — المعرفة والمكتبة', '/content-blueprint.html', 'بنك محتوى سور محور فضائل آيات موضوعية صبر رزق دعاء فقه مقالات أحداث هجرية مواسم يمن سهيل مربعانية المعرفة والمكتبة'],
    ['الخواطر والحكم — المعرفة والمكتبة', '/khawatir.html', 'خواطر حكم المعرفة والمكتبة'],
    ['المسابقة اليومية — المعرفة والمكتبة', '/quiz.html', 'مسابقة سؤال المعرفة والمكتبة'],
    ['مكتبة الروابط الموثوقة — المعرفة والمكتبة', '/library.html', 'مكتبة روابط شاملة المعرفة والمكتبة'],
    ['الخطوط العربية — المعرفة والمكتبة', '/fonts.html', 'خطوط عربية المعرفة والمكتبة'],
    ['وضع القراءة الهادئة — المعرفة والمكتبة', '/calm.html', 'قراءة هادئة المعرفة والمكتبة'],
    ['هدف المشروع — عن المشروع', '/goal.html', 'هدف مشروع عن المشروع'],
    ['قصتنا — عن المشروع', '/story.html', 'قصتنا فكرتي قصة بيت من نور مساعدة الناس عن المشروع'],
    ['سجل التحديثات — عن المشروع', '/updates.html', 'سجل التحديثات تحديثات الموقع إصدار جديد ما الجديد عن المشروع'],
    ['المصادر والحقوق — عن المشروع', '/legal.html', 'مصادر حقوق تراخيص عن المشروع'],
    ['سياسة الخصوصية — عن المشروع', '/privacy.html', 'خصوصية بيانات عن المشروع'],
    ['أبلغ عن خطأ — عن المشروع', '/report-error.html', 'إبلاغ خطأ عن المشروع'],
    ['الدعم والتواصل — عن المشروع', '/support.html', 'دعم تواصل عن المشروع'],
    ['تدبر آية اليوم — القرآن وعلومه', '/tadabbur.html', 'تدبر آية اليوم القرآن وعلومه'],
    ['أمثال القرآن — القرآن وعلومه', '/amthal.html', 'أمثال القرآن القرآن وعلومه'],
    ['قصص قرآنية للأطفال — القرآن وعلومه', '/kids-quran-stories.html', 'قصص قرآنية للأطفال القرآن وعلومه'],
    ['أخلاق المسلم — السنة والسيرة', '/akhlaq.html', 'أخلاق المسلم السنة والسيرة'],
    ['تزكية النفس — السنة والسيرة', '/tazkiyah.html', 'تزكية النفس السنة والسيرة'],
    ['أحكام الصيام — العبادة والفقه', '/fasting-rulings.html', 'أحكام الصيام العبادة والفقه'],
    ['الزواج والطلاق — العبادة والفقه', '/marriage.html', 'الزواج والطلاق العبادة والفقه'],
    ['المسلم في الغربة — الأسرة والحياة', '/diaspora.html', 'المسلم في الغربة الأسرة والحياة'],
    ['الشباب والتحديات — الأسرة والحياة', '/youth.html', 'الشباب والتحديات الأسرة والحياة'],
    ['حاسبة الديون والأقساط بلا فوائد — الأدوات والحاسبات', '/debt-calc.html', 'حاسبة الديون والأقساط بلا فوائد الأدوات والحاسبات'],
    ['منظم الصدقات الشخصي — الأدوات والحاسبات', '/sadaqah-organizer.html', 'منظم الصدقات الشخصي الأدوات والحاسبات'],
    ['خلفيات هاتف إسلامية — الأسرة والحياة', '/wallpapers.html', 'خلفيات هاتف إسلامية الأسرة والحياة'],
    ['ملصقات أذكار وتهنئة — الأسرة والحياة', '/stickers.html', 'ملصقات أذكار وتهنئة الأسرة والحياة'],
    ['About Erth AlMuslim — عن المشروع', '/english.html', 'About Erth AlMuslim عن المشروع'],
    ['وضع ضعف الإنترنت — المعرفة والمكتبة', '/lite-mode.html', 'وضع ضعف الإنترنت المعرفة والمكتبة'],
    ['العقيدة المبسطة — السنة والسيرة', '/aqeedah.html', 'العقيدة المبسطة السنة والسيرة'],
    ['الرد على الشبهات بهدوء — السنة والسيرة', '/shubuhat.html', 'الرد على الشبهات بهدوء السنة والسيرة'],
    ['بدع ومحدثات — السنة والسيرة', '/bidah.html', 'بدع ومحدثات السنة والسيرة'],
    ['أحكام الطهارة — العبادة والفقه', '/taharah.html', 'أحكام الطهارة العبادة والفقه'],
    ['صلاة المريض والمسافر — العبادة والفقه', '/sick-travel-prayer.html', 'صلاة المريض والمسافر العبادة والفقه'],
    ['الجمعة والعيدان — العبادة والفقه', '/jumuah-eid.html', 'الجمعة والعيدان العبادة والفقه'],
    ['عشر ذي الحجة وعاشوراء — العبادة والفقه', '/dhul-hijjah-ashura.html', 'عشر ذي الحجة وعاشوراء العبادة والفقه'],
    ['الصدقة الجارية والوقف — الأسرة والحياة', '/sadaqah-jariyah.html', 'الصدقة الجارية والوقف الأسرة والحياة'],
    ['حاسبة كفارة اليمين — الأدوات والحاسبات', '/kaffarah.html', 'حاسبة كفارة اليمين الأدوات والحاسبات'],
    ['الدية والأرش — العبادة والفقه', '/diyah.html', 'الدية والأرش العبادة والفقه'],
    ['معجم المصطلحات الشرعية — المعرفة والمكتبة', '/glossary.html', 'معجم المصطلحات الشرعية المعرفة والمكتبة'],
    ['أقوال مأثورة منسوبة — المعرفة والمكتبة', '/aqwal.html', 'أقوال مأثورة منسوبة المعرفة والمكتبة'],
    ['شعر وحكمة عربية قديمة — المعرفة والمكتبة', '/poetry.html', 'شعر وحكمة عربية قديمة المعرفة والمكتبة'],
    ['دروس صوتية بالإحالة — المعرفة والمكتبة', '/audio-lessons.html', 'دروس صوتية بالإحالة المعرفة والمكتبة'],
    ['المساجد القريبة — العبادة والفقه', '/mosques.html', 'المساجد القريبة العبادة والفقه'],
    ['أسماء السور ومعانيها — القرآن وعلومه', '/surah-names.html', 'أسماء السور ومعانيها القرآن وعلومه'],
    ['المتشابهات القرآنية للحفاظ — القرآن وعلومه', '/mutashabihat.html', 'المتشابهات القرآنية للحفاظ القرآن وعلومه'],
    ['إعراب آيات قصيرة مختارة — القرآن وعلومه', '/irab.html', 'إعراب آيات قصيرة مختارة القرآن وعلومه'],
    ['بلاغة القرآن — القرآن وعلومه', '/balaghah.html', 'بلاغة القرآن القرآن وعلومه'],
    ['رياض الصالحين — السنة والسيرة', '/riyad.html', 'رياض الصالحين السنة والسيرة'],
    ['حصن اليوم — العبادة والفقه', '/hisn-day.html', 'حصن اليوم العبادة والفقه'],
    ['دعاء ختم القرآن — القرآن وعلومه', '/khatm-dua.html', 'دعاء ختم القرآن القرآن وعلومه'],
    ['أحكام الأذان والإقامة — العبادة والفقه', '/adhan.html', 'أحكام الأذان والإقامة العبادة والفقه'],
    ['الاستخارة والاستسقاء والكسوف — العبادة والفقه', '/istikhara.html', 'الاستخارة والاستسقاء والكسوف العبادة والفقه'],
    ['الاعتكاف وليلة القدر — العبادة والفقه', '/itikaf.html', 'الاعتكاف وليلة القدر العبادة والفقه'],
    ['الأضحية والعقيقة — العبادة والفقه', '/udhiyah.html', 'الأضحية والعقيقة العبادة والفقه'],
    ['حاسبة النصاب بسعر الذهب — الأدوات والحاسبات', '/nisab-daily.html', 'حاسبة النصاب بسعر الذهب الأدوات والحاسبات'],
    ['مخطط الورد الأسبوعي — العبادة والفقه', '/weekly-wird.html', 'مخطط الورد الأسبوعي العبادة والفقه'],
    ['تحدي الثلاثين يوماً — الأسرة والحياة', '/challenge30.html', 'تحدي الثلاثين يوماً الأسرة والحياة'],
    ['مهام ومستويات وألقاب تحفيزية — الأسرة والحياة', '/missions.html', 'مهام مستويات ألقاب نقاط تحفيز الأسرة والحياة'],
    ['تفسير الأحلام بحذر شديد — المعرفة والمكتبة', '/dreams.html', 'أحلام رؤيا تفسير ظن المعرفة والمكتبة'],
    ['صفحة المكفوفين وضعاف البصر — المعرفة والمكتبة', '/accessibility.html', 'صفحة المكفوفين وضعاف البصر المعرفة والمكتبة'],
    ['فهرس الأجزاء والأحزاب والسور — القرآن وعلومه', '/quran-index.html', 'فهرس الأجزاء والأحزاب والسور القرآن وعلومه'],
    ['آيات حسب الموضوع والشعور — القرآن وعلومه', '/verses-topic.html', 'آيات حسب الموضوع والشعور القرآن وعلومه'],
    ['سور قصيرة للحفظ وورد التلاوة — القرآن وعلومه', '/short-surahs.html', 'سور قصيرة للحفظ وورد التلاوة القرآن وعلومه'],
    ['علامات الوقف والقراءات وعد الآيات — القرآن وعلومه', '/waqf-signs.html', 'علامات الوقف والقراءات وعد الآيات القرآن وعلومه'],
    ['أحاديث حسب الباب وكتب الحديث — السنة والسيرة', '/hadith-topics.html', 'أحاديث حسب الباب وكتب الحديث السنة والسيرة'],
    ['الشمائل ودلائل النبوة والغزوات — السنة والسيرة', '/shamail.html', 'الشمائل ودلائل النبوة والغزوات السنة والسيرة'],
    ['الخلفاء والتابعون والأئمة — السنة والسيرة', '/caliphs.html', 'الخلفاء والتابعون والأئمة السنة والسيرة'],
    ['سنن مهجورة وأدعية نبوية — السنة والسيرة', '/sunnah-revive.html', 'سنن مهجورة وأدعية نبوية السنة والسيرة'],
    ['فقه الحياة اليومية — العبادة والفقه', '/fiqh-life.html', 'فقه الحياة اليومية العبادة والفقه'],
    ['الديون والتأمين تنبيهاً — العبادة والفقه', '/debts-insurance.html', 'الديون والتأمين تنبيهاً العبادة والفقه'],
    ['آداب المسجد والطريق والمجلس والجار — العبادة والفقه', '/manners.html', 'آداب المسجد والطريق والمجلس والجار العبادة والفقه'],
    ['النذر واليمين ونوافل الصلاة والصيام — العبادة والفقه', '/vows-prayers.html', 'النذر واليمين ونوافل الصلاة والصيام العبادة والفقه'],
    ['فدية الصيام وكفارة الظهار — الأدوات والحاسبات', '/fidyah.html', 'فدية الصيام وكفارة الظهار الأدوات والحاسبات'],
    ['الأوزان والمسافات الشرعية — الأدوات والحاسبات', '/measures.html', 'الأوزان والمسافات الشرعية الأدوات والحاسبات'],
    ['حول الزكاة الهجري — الأدوات والحاسبات', '/zakat-year.html', 'حول الزكاة الهجري الأدوات والحاسبات'],
    ['منبه الورد وعداد الاستغفار — العبادة والفقه', '/wird-alarm.html', 'منبه الورد وعداد الاستغفار العبادة والفقه'],
    ['استوديو البطاقات والملصقات — الأسرة والحياة', '/cards-studio.html', 'استوديو البطاقات والملصقات الأسرة والحياة'],
    ['مطبوعات: جدول حفظ وشهادة ختمة وأنشطة أطفال — المعرفة والمكتبة', '/printables.html', 'مطبوعات: جدول حفظ وشهادة ختمة وأنشطة أطفال المعرفة والمكتبة'],
    ['عمر الطفل بالهجري وعد المناسبات — الأدوات والحاسبات', '/child-events.html', 'عمر الطفل بالهجري وعد المناسبات الأدوات والحاسبات'],
    ['حقوق الزوجين والمراهقون وكبار السن — الأسرة والحياة', '/family-rights.html', 'حقوق الزوجين والمراهقون وكبار السن الأسرة والحياة'],
    ['الطمأنينة وإدارة الوقت والتطوع — الأسرة والحياة', '/wellbeing.html', 'الطمأنينة وإدارة الوقت والتطوع الأسرة والحياة'],
    ['أسماء موسعة وتهاني المناسبات — الأسرة والحياة', '/names-expanded.html', 'أسماء موسعة وتهاني المناسبات الأسرة والحياة'],
    ['قصص أطفال بصوت الجهاز ومسابقة عائلية — الأسرة والحياة', '/kids-family.html', 'قصص أطفال بصوت الجهاز ومسابقة عائلية الأسرة والحياة'],
    ['الخط العربي والزخرفة والعمارة والمخطوطات — المعرفة والمكتبة', '/islamic-arts.html', 'الخط العربي والزخرفة والعمارة والمخطوطات المعرفة والمكتبة'],
    ['علماء واختراعات وجغرافيا العالم الإسلامي — المعرفة والمكتبة', '/civilization.html', 'علماء واختراعات وجغرافيا العالم الإسلامي المعرفة والمكتبة'],
    ['أدب وحكم وأمثال وكتب مقترحة — المعرفة والمكتبة', '/literature.html', 'أدب وحكم وأمثال وكتب مقترحة المعرفة والمكتبة'],
    ['مسارات التعلم واختبار المعلومات — المعرفة والمكتبة', '/learning-paths.html', 'مسارات التعلم واختبار المعلومات المعرفة والمكتبة'],
    ['اسأل صاحب المشروع — عن المشروع', '/ask-owner.html', 'اسأل صاحب المشروع عن المشروع'],
    ['النشرة البريدية بإذنك — عن المشروع', '/newsletter.html', 'النشرة البريدية بإذنك عن المشروع'],
    ['أرشيف التحديثات والمقالات — المعرفة والمكتبة', '/archive.html', 'أرشيف التحديثات والمقالات المعرفة والمكتبة'],
    ['ثبّت الموقع تطبيقاً على شاشتك — عن المشروع', '/install-app.html', 'ثبّت الموقع تطبيقاً على شاشتك عن المشروع'],
    ['علوم القرآن: ترجمة وناسخ ومحكم وأقسام — القرآن وعلومه', '/quran-sciences.html', 'علوم القرآن: ترجمة وناسخ ومحكم وأقسام القرآن وعلومه'],
    ['القرآن موضوعياً: أنبياء وحيوان ونبات وأماكن وألوان — القرآن وعلومه', '/quran-themes.html', 'القرآن موضوعياً: أنبياء وحيوان ونبات وأماكن وألوان القرآن وعلومه'],
    ['أدعية الأنبياء والمناجاة — القرآن وعلومه', '/prophets-duas.html', 'أدعية الأنبياء والمناجاة القرآن وعلومه'],
    ['أذكار السوق والطريق والمنزل والرزق والشفاء — العبادة والفقه', '/adhkar-occasions.html', 'أذكار السوق والطريق والمنزل والرزق والشفاء العبادة والفقه'],
    ['فتوحات ودول وأندلس ومكتبات ومساجد تاريخية — السنة والسيرة', '/history-expanded.html', 'فتوحات ودول وأندلس ومكتبات ومساجد تاريخية السنة والسيرة'],
    ['اليمن الإسلامي: علماء وتاريخ ومعالم ورمضان — السنة والسيرة', '/yemen-islamic.html', 'اليمن الإسلامي: علماء وتاريخ ومعالم ورمضان السنة والسيرة'],
    ['فقه معاصر: طائرة وسفر وتصوير وموسيقى وألعاب وإنترنت — العبادة والفقه', '/fiqh-modern.html', 'فقه معاصر: طائرة وسفر وتصوير وموسيقى وألعاب وإنترنت العبادة والفقه'],
    ['أمراض القلوب وعلاجها — السنة والسيرة', '/heart-diseases.html', 'أمراض القلوب وعلاجها السنة والسيرة'],
    ['أعمال القلوب — السنة والسيرة', '/heart-works.html', 'أعمال القلوب السنة والسيرة'],
    ['عدة الطلاق والوفاة إرشادياً — العبادة والفقه', '/iddah.html', 'عدة الطلاق والوفاة إرشادياً العبادة والفقه'],
    ['الشروق والغروب والقبلة على الخريطة ومسافة مكة والمدينة — الأدوات والحاسبات', '/sun-qibla-map.html', 'الشروق والغروب والقبلة على الخريطة ومسافة مكة والمدينة الأدوات والحاسبات'],
    ['الشهور الهجرية ومعانيها والتقويم الشمسي اليمني — الأدوات والحاسبات', '/hijri-months.html', 'الشهور الهجرية ومعانيها والتقويم الشمسي اليمني الأدوات والحاسبات'],
    ['ساعة المواقيت ومنبه السحور والإفطار وإمساكية مدينتك — العبادة والفقه', '/prayer-clock.html', 'ساعة المواقيت ومنبه السحور والإفطار وإمساكية مدينتك العبادة والفقه'],
    ['مهام رمضان والحج وحقيبة المسافر — العبادة والفقه', '/ramadan-hajj-tasks.html', 'مهام رمضان والحج وحقيبة المسافر العبادة والفقه'],
    ['أذكار وأدعية للطباعة بخط كبير وملصقات مسجد ولوحات — المعرفة والمكتبة', '/print-adhkar.html', 'أذكار وأدعية للطباعة بخط كبير وملصقات مسجد ولوحات المعرفة والمكتبة'],
    ['إحالات موثوقة: أذان وفيديو وبودكاست وقنوات وتطبيقات وفتاوى ودورات وحلقات — المعرفة والمكتبة', '/referrals.html', 'إحالات موثوقة: أذان وفيديو وبودكاست وقنوات وتطبيقات وفتاوى ودورات وحلقات المعرفة والمكتبة'],
    ['الصم وغير الناطقين وتعليم العربية وحروف وأرقام الأطفال — المعرفة والمكتبة', '/access-learn.html', 'الصم وغير الناطقين وتعليم العربية وحروف وأرقام الأطفال المعرفة والمكتبة'],
    ['مساحة الزوار — عن المشروع', '/visitor-space.html', 'مساحة الزوار اقتراحات مشاركة عن المشروع'],
    ['أدوات الموقع: خريطة أقسام وبحث صوتي واختصارات وإعدادات وحالة — عن المشروع', '/site-tools.html', 'أدوات الموقع: خريطة أقسام وبحث صوتي واختصارات وإعدادات وحالة عن المشروع'],
    ['مكتبتي: مفضلة وملاحظات وإكمال قراءة وإعدادات — عن المشروع', '/my-library.html', 'مكتبتي مفضلة ملاحظات آخر قراءة تصدير استيراد عن المشروع'],
    ['دليل الموقع: فهرس أبجدي وبحث متقدم وأسئلة — عن المشروع', '/site-guide.html', 'دليل الموقع فهرس أبجدي بحث متقدم اقتراح قسم عن المشروع'],
    ['مقال: زكاة المال — المعرفة والمكتبة', '/article-zakat.html', 'مقال زكاة'],
    ['مقال: اختلاف مواقيت الصلاة — المعرفة والمكتبة', '/article-prayer-times.html', 'مقال مواقيت'],
    ['مقال: فضل الأذكار — المعرفة والمكتبة', '/article-adhkar.html', 'مقال أذكار'],
    ['الصفحة الرئيسية — عن المشروع', '/', 'رئيسية حديث اليوم تطبيقاتنا الأخرى آية اليوم'],
    ['مزايا إضافية: بحث صوتي ومفضلة ومزامنة ومسابقة أسبوعية — عن المشروع', '/idea-complete.html', 'بحث صوتي مفضلة علامات مزامنة حساب تنبيه يومي مسابقة أسبوعية QR ترجمة معاني قصص أطفال مصورة'],
    ['أحكام الفقه بشرح مفصل — العبادة والفقه', '/fiqh-detailed.html', 'فقه أحكام شرح مفصل طهارة صلاة زكاة صيام حج زواج معاملات أيمان جنائز ميراث'],
    ['حسابي — عن المشروع', '/account.html', 'حساب تسجيل دخول'],
    ['شروط الاستخدام — عن المشروع', '/terms.html', 'شروط استخدام'],
    ['أخبار المشروع — عن المشروع', '/news.html', 'أخبار جديد إصدار']
  ];
  function searchBox() {
    var input = h('input', { class: 'search-input', type: 'search', placeholder: 'ابحث في الموقع…', 'aria-label': 'بحث داخل الموقع' });
    var results = h('div', { class: 'search-results', role: 'listbox', hidden: true });
    input.addEventListener('input', function () {
      var q = input.value.trim(); results.textContent = '';
      if (q.length < 2) { results.hidden = true; return; }
      var norm = function (t) { return String(t).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/(^|\s)ال(?=[\u0621-\u064A])/g, '$1'); };
      var nq = norm(q);
      var hits = SEARCH.filter(function (x) { return norm(x[0] + ' ' + x[2]).indexOf(nq) !== -1; }).slice(0, 10);
      if (!hits.length) results.appendChild(h('p', { class: 'small muted', text: 'لا نتائج عن «' + q + '»' }));
      hits.forEach(function (x) { results.appendChild(h('a', { href: x[1], role: 'option', text: x[0], onclick: function () { try { var hl = (JSON.parse(localStorage.getItem('rm_search_history') || '[]')).filter(function (y) { return y !== q; }); hl.unshift(q); localStorage.setItem('rm_search_history', JSON.stringify(hl.slice(0, 20))); } catch (e) {} } })); });
      results.hidden = false;
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var first = results.querySelector('a[href]');
      if (first) { e.preventDefault(); first.click(); }
    });
    input.addEventListener('blur', function () { setTimeout(function () { results.hidden = true; }, 200); });
    return h('div', { class: 'search-box' }, input, results);
  }
  // 11: إحصائيات تجميعية فقط — عدّاد زيارات صفحات بلا IP ولا معرّفات ولا تتبع أشخاص
  function stats() {
    if (!document.getElementById('site-footer')) return;
    var path = location.pathname.replace(/\/index\.html$/, '/');
    try {
      var key = 'rm_counted_' + path;
      if (!localStorage.getItem(key)) { localStorage.setItem(key, '1');
        fetch('/api/v1/stats/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: path }), keepalive: true }).catch(function () {}); }
    } catch (e) {}
    // لا عدّاد عام: إحصاء الزيارات للمالك وحده في لوحة الإدارة
  }

  function layout() {
    var main0 = document.querySelector('main');
    if (main0 && !document.querySelector('.skip-link')) {
      if (!main0.id) main0.id = 'main-content';
      document.body.insertBefore(h('a', { class: 'skip-link', href: '#' + main0.id, text: 'تخطَّ إلى المحتوى' }), document.body.firstChild);
    }
    var hd = document.getElementById('site-header'); var ft = document.getElementById('site-footer');
    var here0 = location.pathname.replace(/\/index\.html$/, '/');
    if (hd && here0 !== '/' && !hd.querySelector('.mini-header-wrap')) { var here = here0;
      var reading = here === '/mushaf.html' || here === '/mushaf';
      if (reading) document.body.classList.add('mushaf-page');
      hd.className = 'site-header mini-header' + (reading ? ' reading-header' : '');
      // بطلب وليد: أُزيل جزء الترويسة المحدد كله، وبقي زر بحث دائري صغير يميناً وزر أقسام دائري صغير يساراً.
      // الأول في RTL يظهر يميناً (البحث، يفتح البحث الشامل في browsing.js)، والثاني يساراً (الأقسام).
      hd.appendChild(h('div', { class: 'wrap mini-header-wrap' },
        h('button', { class: 'icon-btn mini-circle-btn rm-search-open', type: 'button', 'aria-label': 'فتح البحث الشامل', title: 'بحث', text: '⌕' }),
        h('a', { class: 'icon-btn mini-circle-btn mini-sections-btn', href: '/sections.html', 'aria-label': 'كل الأقسام', title: 'الأقسام', text: '☰' }))); }
    // روابط التذييل وحسابات التواصل ثابتة في قسم الدعم والتواصل فقط، ولا تلاحق المستخدم في بقية الصفحات ولا المصحف.
    // يبقى عنصر #site-footer نفسه علامة لصفحات الموقع (سديم والإحصاء)، لكنه فارغ ومخفي خارج الدعم.
    var onSupport = here0 === '/support.html' || here0 === '/support';
    if (ft && !onSupport) { ft.className = ''; ft.hidden = true; ft.textContent = ''; }
    if (ft && onSupport) { ft.hidden = false; ft.className = 'footer'; ft.appendChild(h('div', { class: 'wrap' }, h('p', { text: 'إرث المسلم — رفيقك في رحلتك الإيمانية.' }),
      h('p', {}, [['/sitemap.html', 'خريطة الموقع'], ['/site-guide.html', 'دليل الموقع'], ['/tools.html', 'الأقسام'], ['/adhkar.html', 'الأذكار'], ['/articles.html', 'المقالات'], ['/goal.html', 'هدف المشروع'], ['/about.html', 'عن الموقع'], ['/story.html', 'قصتنا'], ['/privacy.html', 'سياسة الخصوصية'], ['/terms.html', 'شروط الاستخدام'], ['/legal.html', 'الإفصاح القانوني وحقوق النشر'], ['/delete-account.html', 'حذف الحساب والبيانات'], ['/export-data.html', 'تصدير بياناتي'], ['/support.html', 'الدعم والتواصل'], ['/report-error.html', 'أبلغ عن خطأ'], ['/khawatir.html', 'الخواطر والحكم'], ['/updates.html', 'تحديثات الموقع']].map(function (l) { return h('a', { href: l[0], text: l[1] }); })),
      h('p', {}, [['https://www.instagram.com/erth.almuslim', 'إنستجرام ⁦@erth.almuslim⁩'], ['https://www.facebook.com/61598115830044', 'فيسبوك «إرث المسلم»'], ['https://whatsapp.com/channel/0029Vb9MSze9xVJmjYZTKH1r', 'قناة واتساب «إرث المسلم»'], ['https://t.me/ERTH_ALMUSLIM', 'تيليجرام ⁦@ERTH_ALMUSLIM⁩'], ['mailto:walidalaataa@gmail.com', 'البريد الإلكتروني ⁦walidalaataa@gmail.com⁩']].map(function (l) { return h('a', l[0].indexOf('mailto:') === 0 ? { href: l[0], text: l[1] } : { href: l[0], rel: 'noopener noreferrer', target: '_blank', text: l[1] }); })))); }
  }
  // بطلب وليد 1.5.62: أُزيل شريط التنقل السفلي؛ الوصول من الخدمات وزر الأقسام والبحث.
  // تأثيرات الفيديو: ظهور متدرج عند التمرير وعدّ أرقام تصاعدي، تُطفأ مع تقليل الحركة
  function effects() {
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    root.classList.add('js-fx');
    var els = Array.prototype.filter.call(document.querySelectorAll('main .card, main .svc, main .stat'), function (el) { return el.id !== 'mu-card' && !el.closest('[data-auth]') && !el.closest('.verse-card'); });
    els.forEach(function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', ((i % 6) * 0.07) + 's'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count')); if (!isFinite(target)) return;
      var t0 = null;
      function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 1100);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('ar');
        if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  }
  // مساعد «سديم» الآمن 1.5.8: يُحمَّل في الصفحات العامة فقط، يعمل في المتصفح دون مفتاح أو تتبع
  function loadAssistant() {
    if (!document.getElementById('site-footer')) return;
    // سديم ثقيل نسبياً: يُحمَّل عند خمول المتصفح حتى لا ينافس محتوى الصفحة
    var loadSadeem = function () { var sc = document.createElement('script'); sc.src = '/assets/assistant158.js?v=20261225j'; sc.defer = true; document.body.appendChild(sc); };
    loadSadeem(); // يظهر سديم فوراً في كل الصفحات العامة، ومنها الأقسام والأخبار
    var dv2 = document.createElement('script'); dv2.src = '/assets/diversity.js?v=20261225j'; dv2.defer = true; document.body.appendChild(dv2);
    var br = document.createElement('script'); br.src = '/assets/browsing.js?v=20261225j'; br.defer = true; document.body.appendChild(br);
    // القوائم المنبثقة (القرآن/الأذكار) في كل الصفحات، لا الرئيسية فقط
    if (!document.querySelector('script[src*="division.js"]')) {
      var dv = document.createElement('script'); dv.src = '/assets/division.js?v=20261225j'; dv.defer = true;
      document.body.appendChild(dv);
    }
  }
  // روابط البوابات (#gate-N): افتح details المطوية عند الوصول للمرساة أو تغيّرها
  function openHashDetails() {
    var id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { id = location.hash.slice(1); }
    if (!id) return;
    var el = document.getElementById(id); if (!el) return;
    var node = el;
    while (node) { if (node.tagName === 'DETAILS') node.open = true; node = node.parentElement; }
    el.querySelectorAll && el.querySelectorAll(':scope > details').forEach(function (d) { d.open = true; });
    if (el.scrollIntoView) el.scrollIntoView();
  }

  // تسهيل التصفح: بحث ظاهر وروابط سريعة وعودة وخريطة موقع، دون حذف وظيفة
  var QUICK = [['/mushaf.html', 'القرآن'], ['/prayer-times.html', 'مواقيت الصلاة'], ['/adhkar.html', 'الأذكار'],
    ['/tools.html', 'كل الأقسام'], ['/library.html', 'المكتبة'], ['/sitemap.html', 'خريطة الموقع']];
  function quickLinks(cls) {
    return h('nav', { class: cls, 'aria-label': 'روابط سريعة' },
      QUICK.map(function (n) { return h('a', { href: n[0], text: n[1] }); }));
  }
  function easyNav() {
    if (!document.getElementById('site-footer') || document.getElementById('easy-nav')) return;
    var here = location.pathname.replace(/\/index\.html$/, '/');
    var main = document.querySelector('main');
    if (here === '/' || here === '/index.html') {
      // الرئيسية: بعد بطاقة آية اليوم حتى لا يتغير تصميم الواجهة المطابق للصورة
      var verse = document.querySelector('.verse-card');
      var sec = h('section', { class: 'section easy-nav home-easy-nav', id: 'easy-nav' },
        h('h2', { text: 'ابحث في الموقع' }),
        searchBox(),
        h('nav', { class: 'browse-actions', 'aria-label': 'تصفح الموقع' },
          h('a', { class: 'browse-card', href: '/sections.html' }, h('b', { text: 'كل الأقسام' }), h('span', { text: 'بطاقات كبيرة واضحة' })),
          h('a', { class: 'browse-card', href: '/sitemap.html' }, h('b', { text: 'خريطة الموقع' }), h('span', { text: 'كل الصفحات مرتبة' }))));
      if (verse && verse.parentNode) verse.parentNode.insertBefore(sec, verse.nextSibling);
      else if (main) main.appendChild(sec);
      return;
    }
    // الصفحات الداخلية: عودة ومسار فقط، دون روابط مكررة تزحم المحتوى.
    // المصحف بلا شريط إضافي حتى تبقى صفحة القراءة ثابتة.
    if (!main || here === '/mushaf.html' || here === '/mushaf') return;
    var title = (document.title || '').split('—')[0].trim();
    var bar = h('div', { class: 'easy-nav', id: 'easy-nav' },
      h('div', { class: 'crumbs' },
        h('button', { class: 'btn ghost back-btn', type: 'button', 'aria-label': 'رجوع إلى الصفحة السابقة', text: '→ رجوع',
          onclick: function () { if (history.length > 1) history.back(); else location.href = '/'; } }),
        h('a', { href: '/', text: 'الرئيسية' }), h('span', { 'aria-hidden': 'true', text: '‹' }),
        h('a', { href: '/sections.html', text: 'الأقسام' }), h('span', { 'aria-hidden': 'true', text: '‹' }),
        h('span', { 'aria-current': 'page', text: 'أنت هنا: ' + title })),
      h('a', { class: 'all-sections-btn', href: '/sections.html', text: 'كل الأقسام' }));
    main.insertBefore(bar, main.firstChild);
    // صفحة الأقسام: أزرار قفز كبيرة إلى البوابات السبع
    var gates = document.querySelectorAll('details.gate[id]');
    if (gates.length > 1 && !document.getElementById('gate-jump')) {
      var jump = h('nav', { class: 'quick-links gate-jump', id: 'gate-jump', 'aria-label': 'بوابات الموقع' },
        Array.prototype.map.call(gates, function (g) {
          var name = g.querySelector('.gate-name');
          return h('a', { href: '#' + g.id, text: name ? name.textContent : g.id });
        }));
      bar.appendChild(jump);
    }
  }
  // 1.5.73: اتجاه/أرقام، وسائط كسولة، تسميات وصول، حفظ آخر أداة/تبويب، وشريط قراءة خفيف.
  // لا شريط تنقل سفلي هنا؛ وليد أمر بإزالته سابقاً، والرجوع الواضح في easyNav.
  function ux1573() {
    var lang = (root.getAttribute('lang') || '').toLowerCase();
    if (!lang) { root.setAttribute('lang', 'ar'); root.setAttribute('dir', 'rtl'); }
    else if (lang.indexOf('ar') === 0) root.setAttribute('dir', 'rtl');
    document.querySelectorAll('img').forEach(function (img) {
      if (!img.hasAttribute('alt')) img.setAttribute('alt', '');
      if (!img.closest('.hero') && img.id !== 'mu-print-img') { if (!img.hasAttribute('loading')) img.loading = 'lazy'; img.decoding = 'async'; }
    });
    document.querySelectorAll('audio,video').forEach(function (m) {
      if (!m.hasAttribute('data-eager')) m.preload = 'none';
      if (m.tagName === 'VIDEO') m.setAttribute('playsinline', '');
    });
    document.querySelectorAll('a[download][data-size-bytes]').forEach(function (a) {
      if (a.dataset.sizeShown) return; a.dataset.sizeShown = '1';
      var n = Number(a.getAttribute('data-size-bytes'));
      if (n > 0) a.appendChild(h('span', { class: 'stale-badge', text: 'الحجم التقريبي: ' + fmtSize(n) }));
    });
    var rec = document.getElementById('rec-download');
    if (rec && !document.getElementById('rec-size-note')) {
      rec.insertAdjacentElement('afterend', h('p', { class: 'small muted', id: 'rec-size-note',
        text: 'الصوت لا يُحمَّل إلا عند اختيارك، وحجم الملف يظهر في المصدر الرسمي قبل التنزيل؛ نصوص الموقع تعمل دون انتظار الصوت.' }));
    }
    document.querySelectorAll('button,a').forEach(function (el) {
      var label = (el.getAttribute('aria-label') || '').trim();
      var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!label && el.title) el.setAttribute('aria-label', el.title);
      else if (!label && text.length > 0 && text.length <= 2) el.setAttribute('aria-label', text);
    });
    document.querySelectorAll('input,select,textarea').forEach(function (el) {
      if (!el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && el.placeholder) el.setAttribute('aria-label', el.placeholder);
    });
    var here = location.pathname.replace(/\/index\.html$/, '/');
    var core = ['/mushaf.html', '/adhkar.html', '/prayer-times.html', '/tasbih.html', '/zakat.html', '/library.html'];
    if (core.indexOf(here) >= 0) {
      try { localStorage.setItem('rm_last_tool', JSON.stringify({ path: here, title: (document.title || '').split('—')[0].trim(), at: Date.now() })); } catch (e) {}
    }
    document.addEventListener('click', function (e) {
      var tab = e.target && e.target.closest && e.target.closest('[role="tab"]');
      if (!tab || here === '/mushaf.html') return;
      try { localStorage.setItem('rm_last_tab:' + here, tab.id || (tab.textContent || '').trim()); } catch (err) {}
    }, true);
    if (here !== '/mushaf.html' && !location.hash) {
      try {
        var savedTab = localStorage.getItem('rm_last_tab:' + here);
        if (savedTab) setTimeout(function () {
          var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
          var hit = tabs.filter(function (t) { return t.id === savedTab || (t.textContent || '').trim() === savedTab; })[0];
          if (hit && hit.getAttribute('aria-selected') !== 'true') hit.click();
        }, 350);
      } catch (e) {}
    }
    var main = document.querySelector('main');
    var longRead = main && (main.querySelector('.prose') || here === '/adhkar.html' || here === '/tasbih.html');
    if (main && longRead && here !== '/' && here !== '/mushaf.html' && !document.getElementById('reading-tools')) {
      var setFont = function (delta) {
        var cur = parseFloat(getComputedStyle(root).getPropertyValue('--fs')) || 1;
        var next = Math.min(1.4, Math.max(0.9, Math.round((cur + delta) * 100) / 100));
        root.style.setProperty('--fs', next);
        try { localStorage.setItem('rm_font', next); } catch (e) {}
        toast('حجم الخط: ' + Math.round(next * 100) + '٪');
      };
      var auxBtn = h('button', { class: 'btn sm ghost', type: 'button', 'aria-pressed': 'false', text: 'إخفاء الشرح والمصدر مؤقتاً',
        onclick: function () {
          var on = document.body.classList.toggle('hide-aux');
          auxBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
          auxBtn.textContent = on ? 'إظهار الشرح والمصدر' : 'إخفاء الشرح والمصدر مؤقتاً';
        } });
      var bar = h('div', { class: 'reading-tools', id: 'reading-tools', role: 'group', 'aria-label': 'أدوات القراءة' },
        h('span', { class: 'reading-tools-label', text: 'القراءة' }),
        h('button', { class: 'btn sm ghost', type: 'button', 'aria-label': 'تصغير الخط', text: 'أ−', onclick: function () { setFont(-0.1); } }),
        h('button', { class: 'btn sm ghost', type: 'button', 'aria-label': 'تكبير الخط', text: 'أ+', onclick: function () { setFont(0.1); } }),
        auxBtn);
      var easy = document.getElementById('easy-nav');
      if (easy && easy.parentNode === main) main.insertBefore(bar, easy.nextSibling);
      else main.insertBefore(bar, main.firstChild);
    }
  }
  window.addEventListener('hashchange', openHashDetails);
  document.addEventListener('DOMContentLoaded', function () { layout(); easyNav(); ux1573(); effects(); loadAssistant(); stats(); openHashDetails(); });
  function toggleCalm() { var on = root.classList.toggle('calm'); try { localStorage.setItem('rm_calm', on ? '1' : '0'); } catch (e) {} toast(on ? 'وضع القراءة الهادئة: مفعّل' : 'وضع القراءة الهادئة: مطفأ'); return on; }
  window.RM = { h: h, toggleCalm: toggleCalm, api: api, toast: toast, errText: errText, fmtDate: fmtDate, fmtSize: fmtSize, safeImg: safeImg, safeLink: safeLink, paragraphs: paragraphs, copy: copy, cookie: cookie, toggleTheme: toggleTheme, share: share, SEARCH: SEARCH };
})();
