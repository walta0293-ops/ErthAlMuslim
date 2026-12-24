// صفحات 1.1.0: بيانات موجزة موثقة + تفاعلات على الجهاز.
(function () {
  'use strict';
  var h = window.RM.h;
  function $(id) { return document.getElementById(id); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function shareRow(text, src, title) {
    var full = text + (src ? '\n— ' + src : '') + '\nمن موقع إرث المسلم';
    return h('p', { class: 'share-row' },
      h('button', { class: 'btn sm ghost', type: 'button', text: 'نسخ', onclick: function () { window.RM.copy(full); } }),
      h('button', { class: 'btn sm ghost', type: 'button', text: 'مشاركة', onclick: function () { window.RM.share(title || 'إرث المسلم', full); } }),
      h('button', { class: 'btn sm ghost', type: 'button', text: 'بطاقة صورة', onclick: function () {
        try { localStorage.setItem('rm_card', JSON.stringify({ title: title || 'إرث المسلم', text: text, src: src || 'موقع إرث المسلم' })); } catch (e) {}
        location.href = '/share-card.html';
      } }));
  }
  var DATA = {"quran-sciences": [["ترجمة معاني القرآن بالإحالة", "ترجمات المعاني عند موسوعة القرآن الكريم ومجمع الملك فهد بلغات كثيرة، بالإحالة لا النسخ.", "https://quranenc.com/"], ["الناسخ والمنسوخ بحذر", "علم دقيق اختلف في عدد آياته، ولا يُدعى النسخ إلا بدليل وتاريخ، وكثير مما قيل منسوخ هو تخصيص أو بيان.", "الإتقان للسيوطي"], ["المحكم والمتشابه", "المحكم أصل يُرد إليه المتشابه، والراسخون يؤمنون بالكل من عند ربهم.", "سورة آل عمران 7"], ["أقسام القرآن", "أقسم الله بالشمس والليل والعصر وغيرها تنبيهاً لعظمة المقسم عليه.", "التبيان في أقسام القرآن لابن القيم"], ["الأعداد بلا ادعاء", "لا ننشر إعجازاً عددياً غير منضبط؛ العدد في القرآن يُدرس بسياقه لا بتكلف.", "قاعدة الموقع"]], "quran-themes": [["أولو العزم", "نوح وإبراهيم وموسى وعيسى ومحمد عليهم الصلاة والسلام، عند جمهور المفسرين.", "سورة الأحقاف 35"], ["أنبياء ذكروا في القرآن", "خمسة وعشرون نبياً ذكروا بأسمائهم، وغيرهم لم يقصص الله علينا.", "سورة النساء 164"], ["حيوانات القرآن", "النمل والنحل والعنكبوت والهدهد والحوت والفيل، قصص وعبر.", "سور بأسمائها وآياتها"], ["نباتات وأطعمة", "الزيتون والتين والرمان والعنب والتمر، نعم وآيات.", "سورة الأنعام 99"], ["أماكن وألوان", "مكة والمدينة ومصر وبابل، وألوان كالأخضر والأبيض والأسود بسياقاتها.", "آياتها في المصحف"]], "prophets-duas": [["دعاء آدم", "﴿رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ﴾ — الأعراف 23", "سورة الأعراف"], ["دعاء يونس", "﴿لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ﴾ — الأنبياء 87", "سورة الأنبياء"], ["دعاء زكريا", "﴿رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً﴾ — آل عمران 38", "سورة آل عمران"], ["مناجاة موثقة", "«اللهم إني عبدك وابن عبدك وابن أمتك، ناصيتي بيدك…» دعاء الهم والحزن.", "رواه أحمد وصححه ابن حبان"]], "adhkar-occasions": [["دخول السوق", "«لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، يحيي ويميت وهو حي لا يموت، بيده الخير وهو على كل شيء قدير».", "رواه الترمذي"], ["دخول المنزل والخروج", "«بسم الله ولجنا، وبسم الله خرجنا، وعلى ربنا توكلنا».", "رواه أبو داود"], ["دعاء الرزق والدين", "«اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك».", "رواه الترمذي وقال: حسن"], ["دعاء الشفاء والفرج", "«اللهم رب الناس، أذهب الباس، اشف أنت الشافي، لا شفاء إلا شفاؤك».", "متفق عليه"], ["أذكار أطفال مصورة", "اصنع لطفلك بطاقة ذكر مصورة من بطاقات التهنئة واستوديو البطاقات، بتصميم أصلي.", "أدوات الموقع"]], "history-expanded": [["الفتوحات", "الشام ومصر وفارس في عهد الراشدين، والأندلس والسند في عهد الأمويين.", "تاريخ الطبري"], ["دول تاريخية", "الأموية والعباسية والأندلسية والأيوبية والمملوكية والعثمانية، لكل دولة عصرها.", "الكامل لابن الأثير"], ["الأندلس", "ثمانية قرون من العلم والعمارة في قرطبة وغرناطة وإشبيلية.", "نفح الطيب للمقري"], ["مكتبات وأوقاف تاريخية", "بيت الحكمة ببغداد ومكتبة قرطبة، وأوقاف المساجد والمدارس والمستشفيات.", "تاريخ الحضارة الإسلامية"], ["مساجد ومدن تاريخية", "الأموي بدمشق وقرطبة والأزهر والقيروان، ومدن كبغداد والقاهرة وفاس.", "كتب العمارة والبلدان"]], "yemen-islamic": [["علماء اليمن", "الشوكاني صاحب نيل الأوطار وفتح القدير، والصنعاني صاحب سبل السلام، وابن الوزير.", "البدر الطالع للشوكاني"], ["تاريخ اليمن الإسلامي موجزاً", "دخل الإسلام اليمن في عهد النبي ﷺ ببعث معاذ وأبي موسى، وقامت فيه دول كالرسولية بتعز.", "تاريخ اليمن للواسعي"], ["معالم اليمن الإسلامية", "الجامع الكبير بصنعاء، وجامع الجند، ومساجد زبيد وتعز التاريخية.", "ملخص بصياغة الموقع، يُراجع في كتب معالم اليمن المعتمدة قبل الاعتماد"], ["رمضان اليمن تعريفياً", "مجالس ذكر ومساجد عامرة وموائد إفطار جماعية وعادات اجتماعية تختلف بالمناطق.", "وصف تعريفي بصياغة الموقع، لا نص منقول"]], "fiqh-modern": [["صلاة الطائرة", "تصلي على حالك إن تعذر القيام والقبلة، وتتحرى الوقت والاتجاه بقدر الاستطاعة.", "سورة التغابن 16"], ["صيام سفر طويل", "رخصة الفطر والقضاء باقية، ومن صام بلا مشقة فلا حرج.", "سورة البقرة 184"], ["تصوير ورسم تنبيهاً", "مسألة خلافية معاصرة بين أهل العلم، خاصة ذوات الأرواح والتصوير الفوتوغرافي؛ اسأل من تثق بعلمه.", "عرض أقوال بلا ترجيح ملزم"], ["موسيقى عرض أقوال", "اختلف أهل العلم قديماً وحديثاً في المعازف، والجمهور على التحريم مع استثناء الدف في العرس؛ نعرض ولا نلزم.", "عرض أقوال موثق"], ["ألعاب إلكترونية وإنترنت", "ما لم يشتمل على محرم ولم يصد عن صلاة ووقت، فالأصل الإباحة، مع حفظ الخصوصية وترك الشائعات.", "قواعد عامة"]], "heart-diseases": [["الغيبة والنميمة", "الغيبة ذكرك أخاك بما يكره، والنميمة نقل الكلام للإفساد، وكلاهما من الكبائر.", "صحيح مسلم، وسورة الحجرات 12"], ["الحسد والعين", "الحسد تمني زوال النعمة، وعلاجه الدعاء والرضا والرقية المشروعة.", "سورة الفلق 5"], ["السحر والكهانة تحذيراً", "السحر كفر وشرك، وإتيان الكهان والعرافين محرم، وتصديقهم أشد.", "صحيح مسلم"], ["التوبة والاستغفار", "باب التوبة مفتوح، وشروطها الندم والإقلاع والعزم ورد الحقوق.", "سورة التحريم 8"]], "heart-works": [["الصبر والشكر", "الصبر نصف الإيمان والشكر نصفه عند أهل العلم.", "مدارج السالكين"], ["التوكل", "أخذ بالأسباب مع اعتماد القلب على الله.", "سورة الطلاق 3"], ["الإخلاص والرياء", "الإخلاص شرط قبول العمل، والرياء شرك أصغر يحبطه.", "سورة الكهف 110"], ["الخوف والرجاء والزهد", "جناحا المؤمن، والزهد ترك ما لا ينفع في الآخرة لا ترك الحلال.", "مدارج السالكين"], ["حب الله ورسوله", "محبتهما فوق كل محبة، وعلامتها اتباع السنة.", "سورة آل عمران 31"]], "hijri-months": [["معاني الشهور", "المحرم لحرمة القتال فيه، ورمضان من الرمض وهو الحر، وشوال لتشول الإبل، وذو الحجة لموسم الحج.", "لسان العرب لابن منظور"], ["أيام الأسبوع وفضل الجمعة", "الجمعة سيد الأيام، والسبت والأحد والاثنين والخميس لها فضائل في الصيام والعمل.", "صحيح مسلم"], ["التقويم الشمسي اليمني تعريفياً", "تقويم زراعي شمسي قديم في اليمن يعرف بمعالم الزراعة والمواسم، تعريفياً لا عبادة.", "وصف تعريفي بصياغة الموقع للتقويم الزراعي اليمني، لا نص منقول"]], "print-adhkar": [["مصحف جيب طباعة", "لا نطبع مصحفاً دون نص مرخص كامل؛ إن رُفع نص مشروع التنزيل المرخص أمكنت طباعة سور مختارة بخط كبير من المصحف. هذا حد صريح.", "رخصة مشروع التنزيل"], ["خلفيات ساعة", "خلفية هاتف تصلح شاشة قفل وساعة، من صفحة خلفيات الهاتف.", "أدوات الموقع"]], "referrals": [["أذان وفيديو وبودكاست بالإحالة", "قنوات وإذاعات رسمية عند أصحابها، كإذاعة القرآن السعودية والمصرية.", "https://www.sba.sa/"], ["قنوات وتطبيقات موثوقة", "تطبيق مصحف المدينة من مجمع الملك فهد، وقنوات العلماء الرسمية.", "https://qurancomplex.gov.sa/"], ["فتاوى ودورات وحلقات بالإحالة", "مواقع العلماء الرسمية ودورات مجانية وحلقات قرآن عند جهاتها الموثقة، تحقق بنفسك قبل الالتحاق.", "إحالة فقط"], ["مكتبات رقمية", "المكتبة الشاملة ومكتبة نور عند أصحابها بحقوقهم.", "https://shamela.ws/"]], "access-learn": [["الصم ولغة الإشارة تعريفياً", "لغة الإشارة لغة كاملة للصم، وتختلف باختلاف البلدان، وتعلم أساسياتها من جمعيات الصم الرسمية.", "وصف تعريفي بصياغة الموقع، لا نص منقول"], ["غير الناطقين بالعربية", "ابدأ بصفحة التعريف الإنجليزية وترجمات معاني القرآن عند موسوعة القرآن الكريم.", "https://quranenc.com/"], ["تعليم العربية", "الحروف ثم الكلمات ثم الجمل، مع قراءة يومية قصيرة وسماع.", "مسار مقترح بصياغة الموقع، لا نص منقول"], ["قصص قبل النوم", "قصة قرآنية قصيرة من صفحة قصص الأطفال، بصوت الأهل أو جهازك.", "قصص بصياغة الموقع من صفحات قصص الأطفال بالموقع"]], "visitor-space": [["قاعدة المساحة", "كل مشاركة تصل وليد وحده وتنتظر موافقته؛ لا نشر تلقائي، ولا رفع ملفات هنا، ورسم الأطفال بوصف أو رابط وبإذن ولي الأمر.", "قرار صاحب المشروع"], ["التصويت", "اقترح قسماً قادماً في نموذج المشاركة، والقرار والتنفيذ لوليد وحده.", "قرار صاحب المشروع"]], "site-tools": [["اختصارات لوحة المفاتيح", "Alt+0 الرئيسية، Alt+1 الأقسام، Alt+2 المواقيت، Alt+3 الأذكار.", "أدوات الموقع"], ["إحصاء بلا تتبع", "إحصاؤنا عدّ مجمع لزيارات الصفحات باليوم فقط، بلا أسماء ولا عناوين ولا تتبع أشخاص.", "سياسة الخصوصية"], ["حالة الموقع والخدمات", "الصفحات والأدوات تعمل في متصفحك، والخدمات الخادمية كالبلاغات والخواطر تعمل بعد النشر وقاعدة البيانات.", "حالة صريحة"]]};
  var page = document.body.getAttribute('data-page');
  var list = $('page-list');
  if (list && DATA[page]) {
    DATA[page].forEach(function (it) {
      var card = h('article', { class: 'card' }, h('h2', { text: it[0] }), h('p', { text: it[1] }),
        h('p', { class: 'small muted', text: 'المصدر: ' + it[2] }));
      if (/^https?:/.test(it[2])) card.appendChild(h('p', null, h('a', { class: 'btn gold', href: it[2], target: '_blank', rel: 'noopener', text: 'افتح المصدر الرسمي' })));
      else card.appendChild(shareRow(it[0] + '\n' + it[1], it[2], document.title));
      list.appendChild(card);
    });
  }

  // عدة إرشادية
  if ($('id-start')) {
    function idd() {
      var d = new Date($('id-start').value + 'T00:00:00');
      if (isNaN(d)) { $('id-result').textContent = 'اختر تاريخ بدء العدة.'; return; }
      var kind = $('id-kind').value;
      if (kind === 'pregnant') { $('id-result').textContent = 'عدة الحامل بوضع الحمل، طالت أو قصرت (سورة الطلاق 4).'; return; }
      var days = kind === 'death' ? 130 : 90;
      var end = new Date(d.getTime() + days * 86400000);
      $('id-result').textContent = (kind === 'death'
        ? 'عدة المتوفى عنها زوجها أربعة أشهر وعشراً، تنتهي تقريباً في '
        : 'عدة المطلقة ثلاثة قروء، وهي نحو ثلاثة أشهر تقريباً وتنتهي حول ') +
        end.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
        '. هذا إرشاد تقريبي، والحساب الشرعي والقانوني عند المحكمة وأهل العلم.';
    }
    ['id-kind', 'id-start'].forEach(function (id) { $(id).addEventListener('change', idd); }); idd();
  }
  // شروق وغروب وقبلة خريطة ومسافات
  if ($('sm-lat')) {
    function sm() {
      var lat = Number($('sm-lat').value), lng = Number($('sm-lng').value);
      var q = window.RMTools && window.RMTools.qiblaBearing ? window.RMTools.qiblaBearing(lat, lng) : null;
      function dist(la, lo) {
        var R = 6371, dLa = (la - lat) * Math.PI / 180, dLo = (lo - lng) * Math.PI / 180;
        var a = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(lat * Math.PI / 180) * Math.cos(la * Math.PI / 180) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
        return Math.round(2 * R * Math.asin(Math.sqrt(a)));
      }
      $('sm-result').textContent = 'زاوية القبلة من موقعك نحو ' + (q === null ? '—' : Math.round(q) + '°') +
        ' من الشمال، والمسافة المستقيمة إلى مكة نحو ' + dist(21.4225, 39.8262) + ' كم، وإلى المدينة نحو ' + dist(24.4672, 39.6111) +
        ' كم. الشروق والغروب الدقيقان لمدينتك في صفحة مواقيت الصلاة.';
      $('sm-map').href = 'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lng + '#map=6/' + lat + '/' + lng;
    }
    ['sm-lat', 'sm-lng'].forEach(function (id) { $(id).addEventListener('input', sm); }); sm();
  }
  // ساعة مواقيت ومنبه سحور وإفطار
  if ($('ck-now')) {
    var fired = {};
    setInterval(function () {
      var now = new Date();
      $('ck-now').textContent = now.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
      var hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      [['ck-suhoor', 'وقت السحور'], ['ck-iftar', 'وقت الإفطار، تقبل الله صيامك']].forEach(function (pair) {
        if ($(pair[0]).value === hhmm && !fired[pair[0] + hhmm]) { fired[pair[0] + hhmm] = 1; window.RM.toast(pair[1]); }
      });
    }, 1000);
    $('ck-set').addEventListener('click', function () { $('ck-status').textContent = 'المنبهان يعملان ما دام الموقع مفتوحاً في متصفحك.'; });
  }
  // مهام رمضان وحج وحقيبة مسافر
  if ($('tk-list')) {
    var TASKS = ['رمضان: صيام وقيام وورد قرآن وصدقة وإفطار صائم',
      'حج: إحرام وطواف وسعي وعرفة ومزدلفة ومنى ورمي وذبح وحلق وطواف إفاضة',
      'حقيبة مسافر: مصحف صغير وسجادة وبوصلة قبلة وأدوية وشاحن ونسخ وثائق',
      'بطاقة مسلم مسافر: أنا مسلم، أصلي خمس مرات، لا آكل لحم الخنزير ولا أشرب الخمر، شكراً لتفهمكم'];
    var saved = store('rm_tasks') || {};
    TASKS.forEach(function (t, i) {
      $('tk-list').appendChild(h('label', null,
        h('input', { type: 'checkbox', checked: !!saved[i], onchange: function (e) { saved[i] = e.target.checked; store('rm_tasks', saved); } }),
        ' ' + t));
    });
    $('tk-print').addEventListener('click', function () { window.print(); });
  }
  // لوحة وملصق أصلي وطباعة أذكار
  if ($('p2-canvas')) {
    var c = $('p2-canvas'), x = c.getContext('2d'), W = c.width, H = c.height;
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1F3A'); g.addColorStop(1, '#12305E');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#C9A24B'; x.lineWidth = 6; x.strokeRect(36, 36, W - 72, H - 72);
    x.textAlign = 'center'; x.direction = 'rtl';
    x.fillStyle = '#FFFDF7'; x.font = 'bold 72px serif';
    x.fillText('ألا بذكر الله', W / 2, 470); x.fillText('تطمئن القلوب', W / 2, 580);
    x.fillStyle = '#E7CE8C'; x.font = '40px serif'; x.fillText('سورة الرعد 28', W / 2, 700);
    x.fillStyle = '#B9C7DC'; x.font = '34px serif'; x.fillText('إرث المسلم', W / 2, H - 80);
    $('p2-download').href = c.toDataURL('image/png');
    $('p2-print').addEventListener('click', function () { window.print(); });
  }
  // حروف وأرقام أطفال
  if ($('lt-grid')) {
    'ابتثجحخدذرزسشصضطظعغفقكلمنهوي٠١٢٣٤٥٦٧٨٩'.split('').forEach(function (ch) {
      $('lt-grid').appendChild(h('button', { class: 'btn ghost', type: 'button', text: ch, onclick: function () {
        if (!('speechSynthesis' in window)) { $('lt-status').textContent = 'متصفحك لا يدعم الصوت.'; return; }
        var u = new SpeechSynthesisUtterance(ch); u.lang = 'ar-SA'; u.rate = 0.7;
        var v = speechSynthesis.getVoices().filter(function (x) { return x.lang && x.lang.indexOf('ar') === 0; })[0];
        if (v) u.voice = v;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } }));
    });
  }
  // مساحة الزوار
  if ($('vs-form')) {
    $('vs-form').addEventListener('submit', function (e) {
      e.preventDefault();
      fetch('/api/v1/visitor-submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: $('vs-kind').value, text: $('vs-text').value, contact: $('vs-contact').value, website: $('vs-website').value }) })
        .then(function (r) { if (!r.ok) throw 0; $('vs-status').textContent = 'وصلت مشاركتك لوليد وحده وتنتظر موافقته، ولن تُنشر تلقائياً.'; $('vs-form').reset(); })
        .catch(function () { $('vs-status').textContent = 'تعذر الإرسال الآن؛ يعمل بعد نشر الموقع وقاعدة البيانات.'; });
    });
  }
  // أدوات الموقع
  if ($('st-voice')) {
    $('st-voice').addEventListener('click', function () {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { $('st-status').textContent = 'متصفحك لا يدعم البحث الصوتي.'; return; }
      var rec = new SR(); rec.lang = 'ar-SA';
      rec.onresult = function (e) {
        var q = e.results[0][0].transcript;
        $('st-status').textContent = 'سمعتك تقول: ' + q;
        var input = document.querySelector('.site-search input, input[type="search"]');
        if (input) { input.value = q; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); }
      };
      rec.onerror = function () { $('st-status').textContent = 'تعذر سماعك؛ امنح إذن الميكروفون وحاول مجدداً.'; };
      rec.start();
    });
    $('st-contrast').addEventListener('click', function () {
      var on = document.documentElement.classList.toggle('big-access');
      try { localStorage.setItem('rm_big', on ? '1' : '0'); } catch (e) {}
    });
    $('st-motion').addEventListener('click', function () {
      var on = document.documentElement.classList.toggle('calm');
      try { localStorage.setItem('rm_motion', on ? '1' : '0'); localStorage.setItem('rm_calm', on ? '1' : '0'); } catch (e) {}
      $('st-status').textContent = on ? 'قُللت الحركة في الموقع.' : 'عادت الحركة.';
    });
    var KEYS = ['rm_theme', 'rm_font', 'rm_calm', 'rm_lite', 'rm_big', 'rm_motion', 'rm_city', 'rm_hijri_offset'];
    $('st-export').addEventListener('click', function () {
      var out = {};
      KEYS.forEach(function (k) { try { out[k] = localStorage.getItem(k); } catch (e) {} });
      $('st-settings').value = JSON.stringify(out);
      window.RM.copy(JSON.stringify(out));
      $('st-status').textContent = 'نُسخت إعداداتك؛ احفظها عندك.';
    });
    $('st-import').addEventListener('click', function () {
      try {
        var inp = JSON.parse($('st-settings').value);
        KEYS.forEach(function (k) { if (inp[k] != null) localStorage.setItem(k, inp[k]); });
        $('st-status').textContent = 'استُوردت إعداداتك؛ حدّث الصفحة لتظهر.';
      } catch (e) { $('st-status').textContent = 'نص الإعدادات غير صالح.'; }
    });
    var SECTIONS = ['القرآن وعلومه', 'السنة والسيرة', 'العبادة والفقه', 'الأدوات والحاسبات', 'الأسرة والحياة', 'المعرفة والمكتبة', 'عن المشروع'];
    $('st-map').appendChild(h('h2', { text: 'خريطة الأقسام السبعة' }));
    SECTIONS.forEach(function (s) {
      $('st-map').appendChild(h('p', null, h('a', { class: 'btn ghost', href: '/tools.html', text: s })));
    });
  }

})();
