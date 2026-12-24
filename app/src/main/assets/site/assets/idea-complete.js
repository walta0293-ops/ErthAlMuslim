'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var status = function (t) { $('idea-status').textContent = t; };
  var store = function (k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var PAGES = [['القرآن الكريم','/mushaf.html'],['الأذكار','/adhkar.html'],['مواقيت الصلاة','/prayer-times.html'],['المكتبة','/library.html'],['موسوعة المعلومات','/knowledge.html'],['أبواب الفقه','/fiqh.html'],['شبكة الأقسام','/sections.html'],['مكتبتي','/my-library.html']];
  var sel = $('fav-page');
  PAGES.forEach(function (p) { var o = document.createElement('option'); o.value = p[1]; o.textContent = p[0]; sel.appendChild(o); });
  function favs() { return store('rm_favorites') || []; }
  function renderFavs() {
    var box = $('fav-list'); box.textContent = '';
    var list = favs();
    if (!list.length) { box.textContent = 'لا مفضلة بعد.'; return; }
    list.forEach(function (f) {
      var url = typeof f === 'string' ? f : f.url, title = typeof f === 'string' ? f : (f.title || f.url);
      var card = document.createElement('div'); card.className = 'card';
      var a = document.createElement('a'); a.href = url; a.textContent = title; card.appendChild(a);
      var del = document.createElement('button'); del.className = 'btn'; del.type = 'button'; del.textContent = 'احذف';
      del.addEventListener('click', function () { store('rm_favorites', favs().filter(function (x) { return (typeof x === 'string' ? x : x.url) !== url; })); renderFavs(); });
      card.appendChild(document.createTextNode(' ')); card.appendChild(del); box.appendChild(card);
    });
  }
  $('fav-add').addEventListener('click', function () {
    var list = favs(), url = sel.value, title = sel.options[sel.selectedIndex].textContent;
    if (!list.some(function (x) { return (typeof x === 'string' ? x : x.url) === url; })) list.push({ title: title, url: url });
    store('rm_favorites', list); renderFavs(); status('أُضيفت «' + title + '» إلى مفضلتك على هذا الجهاز.');
  });
  renderFavs();

  $('lite-on').addEventListener('click', function () {
    var p = store('rm_prefs131') || {}; p.dataSaver = true; p.noImages = true; p.noMotion = true; store('rm_prefs131', p);
    document.documentElement.classList.add('rm-data-saver', 'rm-no-images', 'rm-no-motion');
    status('فُعّل الوضع الخفيف: بلا صور زخرفية ولا حركة.');
  });

  $('voice-search').addEventListener('click', function () {
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) { status('متصفحك لا يدعم البحث الصوتي؛ استخدم البحث المكتوب في الأعلى.'); return; }
    var rec = new Rec(); rec.lang = 'ar-SA'; rec.interimResults = false;
    status('استمع إليك… قل كلمة أو موضوعاً.');
    rec.onresult = function (ev) {
      var q = ev.results[0][0].transcript.trim(); status('سمعتك تقول: ' + q);
      var box = $('voice-results'); box.textContent = '';
      var hits = (window.RM && RM.SEARCH || []).filter(function (x) { return (x[0] + ' ' + x[2]).indexOf(q) !== -1; }).slice(0, 10);
      if (!hits.length) box.textContent = 'لا نتيجة مطابقة؛ جرّب كلمة أخرى أو البحث المكتوب.';
      hits.forEach(function (x) { var a = document.createElement('a'); a.className = 'card'; a.href = x[1]; a.textContent = x[0]; box.appendChild(a); });
    };
    rec.onerror = function () { status('تعذر سماع الصوت؛ تحقق من إذن الميكروفون أو ابحث كتابة.'); };
    rec.start();
  });

  var DAILY = [
    ['آية اليوم', '﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾ — الشرح 6', 'نص القرآن الكريم من مشروع التنزيل المرخص، كما هو دون تغيير.'],
    ['ذكر اليوم', 'سبحان الله وبحمده', 'متفق عليه؛ من أذكار حصن المسلم بمصدرها في صفحة الأذكار.'],
    ['آية اليوم', '﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾ — البقرة 152', 'نص القرآن الكريم من مشروع التنزيل المرخص، كما هو دون تغيير.'],
    ['ذكر اليوم', 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 'متفق عليه؛ من أذكار حصن المسلم بمصدرها في صفحة الأذكار.']
  ];
  function dailyItem() { var d = new Date(); return DAILY[(d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()) % DAILY.length]; }
  function showDaily(notify) {
    var it = dailyItem(), box = $('daily-card'); box.textContent = '';
    var h = document.createElement('h3'); h.textContent = it[0]; box.appendChild(h);
    var p = document.createElement('p'); p.textContent = it[1]; box.appendChild(p);
    var s = document.createElement('p'); s.className = 'small muted'; s.textContent = 'المصدر: ' + it[2]; box.appendChild(s);
    if (notify && 'Notification' in window && Notification.permission === 'granted') new Notification('إرث المسلم — ' + it[0], { body: it[1] });
  }
  showDaily(false);
  var savedDaily = store('rm_daily_time'); if (savedDaily) $('daily-time').value = savedDaily;
  $('daily-save').addEventListener('click', function () {
    store('rm_daily_time', $('daily-time').value);
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    status('حُفظ تنبيهك اليومي في ' + $('daily-time').value + ' أثناء فتح الموقع.');
  });
  $('daily-test').addEventListener('click', function () { showDaily(true); status('هذا تنبيه اليوم التجريبي.'); });
  setInterval(function () {
    var t = store('rm_daily_time'); if (!t) return;
    var now = new Date(), hhmm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    var today = now.toISOString().slice(0, 10);
    if (hhmm === t && store('rm_daily_fired') !== today) { store('rm_daily_fired', today); showDaily(true); status('تنبيهك اليومي وصل.'); }
  }, 30000);

  $('mushaf-night').addEventListener('click', function () {
    try { localStorage.setItem('rm_theme', 'dark'); localStorage.setItem('rm_font', '1.4'); } catch (e) {}
    document.documentElement.dataset.theme = 'dark'; document.documentElement.style.setProperty('--fs', 1.4);
    status('فُعّل الوضع الليلي والخط الأكبر؛ افتح المصحف الآن.');
  });

  var KIDS = [
    ['سفينة نوح عليه السلام', 'ملخص بصياغة الموقع: دعا نوح قومه إلى عبادة الله وحده زمناً طويلاً، فأمره الله بصنع السفينة، ونجا المؤمنون برحمة الله. القصة في سورة هود.', '#2E7FA8'],
    ['أصحاب الكهف', 'ملخص بصياغة الموقع: فتية آمنوا بربهم واعتزلوا قومهم إلى الكهف، فحفظهم الله سنين طويلة ثم بعثهم آية للناس. القصة في سورة الكهف.', '#3B1454'],
    ['هدهد سليمان عليه السلام', 'ملخص بصياغة الموقع: جاء الهدهد سليمان بنبأ ملكة سبأ، فكان سبباً في دعوتها وقومها إلى عبادة الله. القصة في سورة النمل.', '#8A6414'],
    ['يونس عليه السلام والحوت', 'ملخص بصياغة الموقع: دعا يونس ربه في الظلمات فنجاه الله، وعاد إلى قومه فآمنوا. القصة في سورة الصافات ويونس.', '#0B5C46']
  ];
  var kbox = $('kids-stories');
  KIDS.forEach(function (k) {
    var card = document.createElement('div'); card.className = 'card';
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 200 110'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'رسم أصلي: ' + k[0]);
    svg.innerHTML = '<rect width="200" height="110" rx="16" fill="#0B1F3A"/><circle cx="160" cy="28" r="14" fill="#E7CE8C"/><path d="M20 88 Q60 40 100 78 T180 70 V110 H20 Z" fill="' + k[2] + '"/><path d="M100 22 l7 16 17 2 -12 12 3 17 -15 -8 -15 8 3 -17 -12 -12 17 -2 Z" fill="#E7CE8C"/>';
    card.appendChild(svg);
    var h = document.createElement('h3'); h.textContent = k[0]; card.appendChild(h);
    var p = document.createElement('p'); p.textContent = k[1]; card.appendChild(p);
    var s = document.createElement('p'); s.className = 'small muted'; s.textContent = 'المصدر: القرآن الكريم، نصه في المصحف من مشروع التنزيل المرخص.'; card.appendChild(s);
    kbox.appendChild(card);
  });

  var QUIZ = [
    ['كم عدد سور القرآن الكريم؟', ['110', '114', '120'], 1, 'فهرس المصحف من مشروع التنزيل.'],
    ['ما أول سورة في المصحف؟', ['البقرة', 'الفاتحة', 'يس'], 1, 'نص القرآن الكريم من مشروع التنزيل.'],
    ['في أي شهر يصوم المسلمون؟', ['شعبان', 'رمضان', 'محرم'], 1, 'سورة البقرة 185، نصها في المصحف.'],
    ['ما قبلة المسلمين؟', ['المسجد الأقصى', 'الكعبة في مكة', 'المسجد النبوي'], 1, 'سورة البقرة 144، نصها في المصحف.']
  ];
  var qbox = $('weekly-quiz');
  QUIZ.forEach(function (q, i) {
    var card = document.createElement('div'); card.className = 'card';
    var h = document.createElement('h3'); h.textContent = (i + 1) + '. ' + q[0]; card.appendChild(h);
    q[1].forEach(function (opt, j) {
      var label = document.createElement('label'); label.className = 'quiz-opt';
      var input = document.createElement('input'); input.type = 'radio'; input.name = 'wq' + i; input.value = j;
      label.appendChild(input); label.appendChild(document.createTextNode(' ' + opt)); card.appendChild(label);
    });
    var s = document.createElement('p'); s.className = 'small muted'; s.textContent = 'المصدر: ' + q[3]; card.appendChild(s);
    qbox.appendChild(card);
  });
  function renderBoard() {
    var board = store('rm_weekly_board') || [], box = $('quiz-board');
    box.textContent = board.length ? 'لوحة نتائجك: ' + board.map(function (x) { return x.week + ': ' + x.score + '/' + QUIZ.length; }).join(' • ') : 'لا نتيجة بعد هذا الأسبوع.';
  }
  renderBoard();
  $('quiz-check').addEventListener('click', function () {
    var score = 0;
    QUIZ.forEach(function (q, i) { var sel = document.querySelector('input[name="wq' + i + '"]:checked'); if (sel && Number(sel.value) === q[2]) score++; });
    var now = new Date(), week = now.getFullYear() + '-أسبوع' + Math.ceil(((now - new Date(now.getFullYear(), 0, 1)) / 86400000 + 1) / 7);
    var board = (store('rm_weekly_board') || []).filter(function (x) { return x.week !== week; });
    board.unshift({ week: week, score: score }); store('rm_weekly_board', board.slice(0, 12)); renderBoard();
    status('نتيجتك هذا الأسبوع: ' + score + ' من ' + QUIZ.length + '.');
  });

  $('feedback-send').addEventListener('click', async function () {
    var text = $('feedback-text').value.trim();
    if (text.length < 3) { status('اكتب ملاحظة أوضح أولاً.'); return; }
    var r = await RM.api('POST', '/visitor-submissions', { kind: 'suggestion', text: text, contact: '', website: '' });
    status(r.ok ? 'وصلت ملاحظتك إلى وليد للمراجعة، ولن تُنشر تلقائياً. جزاك الله خيراً.' : 'تعذر الإرسال الآن؛ جرّب صفحة الدعم.');
    if (r.ok) $('feedback-text').value = '';
  });

  function syncData() { return { favorites: favs().slice(0, 40), dailyTime: store('rm_daily_time') || '', board: (store('rm_weekly_board') || []).slice(0, 12) }; }
  $('sync-save').addEventListener('click', async function () {
    var r = await RM.api('PATCH', '/user/profile', { preferences: { ideaComplete: syncData() } });
    status(r.ok ? 'حُفظت مفضلتك وتنبيهك ونتيجتك في حسابك للمزامنة بين أجهزتك.' : 'سجّل دخولك أولاً من صفحة حسابي، أو صدّر بياناتك من مكتبتي.');
  });
  $('sync-load').addEventListener('click', async function () {
    var r = await RM.api('GET', '/user/profile');
    var d = r.ok && r.data.preferences && r.data.preferences.ideaComplete;
    if (!d) { status('لا بيانات مزامنة في حسابك بعد، أو لم تسجل دخولك.'); return; }
    if (Array.isArray(d.favorites)) { store('rm_favorites', d.favorites); renderFavs(); }
    if (d.dailyTime) { store('rm_daily_time', d.dailyTime); $('daily-time').value = d.dailyTime; }
    if (Array.isArray(d.board)) { store('rm_weekly_board', d.board); renderBoard(); }
    status('استرجعت بياناتك من حسابك إلى هذا الجهاز.');
  });

  $('site-qr').src = '/api/v1/qr/site.svg';
  $('share-site').addEventListener('click', function () {
    if (navigator.share) navigator.share({ title: 'إرث المسلم', text: 'إرث المسلم — رفيقك في رحلتك الإيمانية', url: location.origin + '/' }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(location.origin + '/').then(function () { status('نُسخ رابط الموقع لمشاركته.'); });
  });
})();
