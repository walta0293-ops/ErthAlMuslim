// إصدار 1.5.6: عدّ الكلمة في القرآن بمستوياته + خلاصة «أسرار» تُمرَّر موضوعاً موضوعاً.
// لا نص قرآني من الذاكرة: العدّ يحسب من ملف نص القرآن المرخص فقط عند وضعه،
// وقبل ذلك يظهر حد صريح ولا تُعرض أي أعداد.
(function () {
  'use strict';

  function normalize(s) {
    return String(s || '')
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064A\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function tokens(text) {
    var n = normalize(text);
    return n ? n.split(' ').filter(Boolean) : [];
  }
  // جذع تقريبي للكلمة المعجمية: نزع السوابق واللواحق الشائعة فقط،
  // وهو اجتهاد حسابي موسوم في الصفحة لا قاعدة صرفية معصومة.
  function stem(w) {
    var s = normalize(w);
    for (var i = 0; i < 3; i++) {
      var before = s;
      s = s.replace(/^(وال|فال|بال|كال|لال|ال)/, '');
      if (s.length > 3) s = s.replace(/^[وفبلكس]/, '');
      if (s === before) break;
    }
    s = s.replace(/(هما|هم|هن|كما|كم|كن|نا|ني|ها|ه|ك|ي)$/, '');
    s = s.replace(/(ون|ين|ات|ان|وا)$/, '');
    return s;
  }
  function rootGuess(w) {
    return stem(w).replace(/[اوي]/g, '');
  }
  function containsRoot(token, root) {
    var i = 0;
    for (var j = 0; j < token.length && i < root.length; j++) {
      if (token[j] === root[i]) i++;
    }
    return i === root.length;
  }
  // verses: [{surah, ayah, text}] — يعيد الأعداد والآيات لكل مستوى.
  function countWord(verses, word, root) {
    var q = normalize(word);
    var qStem = stem(q);
    var r = normalize(root || '');
    var out = {
      word: q, stem: qStem, root: r,
      exact: 0, lexical: 0, rootCount: 0,
      exactVerses: [], lexicalVerses: [], rootVerses: []
    };
    if (!q) return out;
    verses.forEach(function (v) {
      var seen = { exact: false, lexical: false, root: false };
      tokens(v.text).forEach(function (t) {
        if (t === q) { out.exact++; seen.exact = true; }
        if (stem(t) === qStem && qStem) { out.lexical++; seen.lexical = true; }
        if (r.length >= 2 && containsRoot(t, r)) { out.rootCount++; seen.root = true; }
      });
      if (seen.exact) out.exactVerses.push(v);
      if (seen.lexical) out.lexicalVerses.push(v);
      if (seen.root) out.rootVerses.push(v);
    });
    return out;
  }

  var api = { normalize: normalize, tokens: tokens, stem: stem, rootGuess: rootGuess, countWord: countWord };
  if (typeof window !== 'undefined') window.RMWordCount = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var h = window.RM && window.RM.h;
  function $(id) { return document.getElementById(id); }
  var SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

  function missingNote(el) {
    el.textContent = '';
    el.appendChild(h('div', { class: 'alert warning' },
      h('p', { text: 'عدّ الكلمة لا يعمل بعد: ملف نص مشروع التنزيل المرخص لم يُرفع إلى الموقع، ولذلك لا نعرض أي عدد لم يُحسب من الملف نفسه، ولا نكتب نصاً قرآنياً من الذاكرة.' }),
      h('p', { class: 'small', text: 'لصاحب الموقع: ضع ملف نص القرآن المرخص في مكانه المخصص في الموقع، وسيعمل المصحف والبحث فوراً دون تغيير في الكود.' })));
  }

  if ($('wc-go') && h) {
    var cache = null;
    function loadVerses() {
      if (cache) return cache;
      cache = fetch('/assets/quran-tanzil.txt').then(function (r) {
        if (!r.ok) throw new Error('missing');
        return r.text();
      }).then(function (txt) {
        var verses = [];
        txt.split('\n').forEach(function (line) {
          var m = line.match(/^(\d+)\|(\d+)\|(.+)$/);
          if (m) verses.push({ surah: Number(m[1]), ayah: Number(m[2]), text: m[3].trim() });
        });
        if (verses.length < 6000) throw new Error('incomplete');
        return verses;
      });
      return cache;
    }
    function verseCards(box, verses) {
      verses.slice(0, 30).forEach(function (v) {
        box.appendChild(h('article', { class: 'card dhikr' },
          h('p', { class: 'dhikr-text', text: '﴿' + v.text + '﴾' }),
          h('p', { class: 'small muted', text: 'سورة ' + SURAHS[v.surah - 1] + ' — الآية ' + v.ayah + ' · نص مشروع التنزيل' })));
      });
      if (verses.length > 30) box.appendChild(h('p', { class: 'small muted', text: 'نعرض أول 30 آية من ' + verses.length + ' آية.' }));
    }
    function doCount() {
      var word = $('wc-word').value;
      var root = $('wc-root').value.trim() || rootGuess(word);
      $('wc-root').value = root;
      var box = $('wc-results'); box.textContent = '';
      if (normalize(word).length < 2) { $('wc-status').textContent = 'اكتب كلمة من حرفين على الأقل.'; return; }
      $('wc-status').textContent = 'جارٍ العدّ من ملف مشروع التنزيل…';
      loadVerses().then(function (verses) {
        var r = countWord(verses, word, root);
        $('wc-status').textContent = 'حُسب من ملف نص القرآن المرخص (' + verses.length + ' آية في الملف) بطريقة العدّ المشروحة أعلاه.';
        var levels = [
          ['المستوى الأول: الصيغة نفسها', r.exact, r.exactVerses, 'كل ظهور للكلمة بصورتها نفسها بعد تجاهل التشكيل وتوحيد الهمزات والألفات.'],
          ['المستوى الثاني: الكلمة المعجمية', r.lexical, r.lexicalVerses, 'الكلمة بسوابقها ولواحقها الشائعة (أل التعريف وحروف الجر والعطف والضمائر وعلامات الجمع)، بجذع تقريبي «' + r.stem + '».'],
          ['المستوى الثالث: كل مشتقات الجذر', r.rootCount, r.rootVerses, 'كل كلمة تحمل حروف الجذر «' + r.root + '» بترتيبها، وهو عدّ بالحروف لا بقاعدة صرفية كاملة، فراجع الجذر وعدّله إن لزم.']
        ];
        levels.forEach(function (lv) {
          var card = h('article', { class: 'card gold-top' },
            h('h3', { text: lv[0] }),
            h('p', {}, h('strong', { text: String(lv[1]) }), document.createTextNode(' مرة في ' + lv[2].length + ' آية')),
            h('p', { class: 'small muted', text: lv[3] }));
          var list = h('div', { class: 'grid' });
          verseCards(list, lv[2]);
          card.appendChild(list);
          box.appendChild(card);
        });
      }).catch(function () { $('wc-status').textContent = ''; missingNote($('wc-status')); });
    }
    $('wc-go').addEventListener('click', doCount);
    $('wc-word').addEventListener('keydown', function (e) { if (e.key === 'Enter') doCount(); });
    $('wc-word').addEventListener('input', function () {
      if (!$('wc-root').dataset.touched) $('wc-root').value = rootGuess($('wc-word').value);
    });
    $('wc-root').addEventListener('input', function () { $('wc-root').dataset.touched = '1'; });
  }

  // خلاصة «أسرار»: موضوع واحد في كل بطاقة تُمرَّر، من بيانات الموقع الموثقة
  // (أمثال القرآن وتدبر آية اليوم) حرفياً بمصادرها، دون تحريف الكلمات.
  if ($('secrets-feed') && h) {
    var SECRETS = [
      ['الكلمة الطيبة', '﴿كَلِمَةً طَيِّبَةً كَشَجَرَةٍ طَيِّبَةٍ أَصْلُهَا ثَابِتٌ وَفَرْعُهَا فِي السَّمَاءِ﴾ — إبراهيم 24. الإيمان ثابت الأصل ممتد النفع.', 'تفسير السعدي'],
      ['طمأنينة القلوب', '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾ — الرعد 28. طمأنينة القلب الحقيقية لا تُشترى، بل تُولد من ذكر الله ومعرفته ومحبته.', 'تفسير السعدي'],
      ['مع العسر يسرا', '﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾ — الشرح 6. لم يقل بعد العسر بل معه؛ ففي قلب الشدة بذرة الفرج.', 'تفسير ابن كثير'],
      ['مثل المنافقين', '﴿مَثَلُهُمْ كَمَثَلِ الَّذِي اسْتَوْقَدَ نَارًا فَلَمَّا أَضَاءَتْ مَا حَوْلَهُ ذَهَبَ اللَّهُ بِنُورِهِمْ﴾ — البقرة 17. نور الهدى أُطفئ بالكفر فبقيت الظلمة والحيرة.', 'تفسير ابن كثير'],
      ['المخرج بالتقوى', '﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾ — الطلاق 2. التقوى مفتاح المخارج حين تنغلق الأبواب الظاهرة.', 'تفسير ابن كثير'],
      ['مثل الدنيا', '﴿كَمَثَلِ غَيْثٍ أَعْجَبَ الْكُفَّارَ نَبَاتُهُ ثُمَّ يَهِيجُ فَتَرَاهُ مُصْفَرًّا﴾ — الحديد 20. زهرة سريعة الذبول، فلا تغتر بها.', 'تفسير السعدي'],
      ['معية الصابرين', '﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾ — البقرة 153. معية خاصة بالنصر والتأييد لمن صبر على الطاعة والبلاء.', 'تفسير السعدي'],
      ['مثل أعمال الكافرين', '﴿كَسَرَابٍ بِقِيعَةٍ يَحْسَبُهُ الظَّمْآنُ مَاءً﴾ — النور 39. عمل بلا إيمان سراب يخيب صاحبه عند الحاجة.', 'تفسير ابن كثير'],
      ['طلب الزيادة من العلم', '﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾ — طه 114. العلم الوحيد الذي أُمر النبي ﷺ بطلب الزيادة منه.', 'تفسير السعدي'],
      ['الذكر والشكر', '﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾ — البقرة 152. ذكر وشكر: جناحا العبودية، بهما تدوم النعم وتزيد.', 'تفسير ابن كثير']
    ];
    var feed = $('secrets-feed');
    SECRETS.forEach(function (s, i) {
      feed.appendChild(h('article', { class: 'card gold-top secret-card' },
        h('p', { class: 'small muted', text: 'سرّ ' + (i + 1) + ' من ' + SECRETS.length }),
        h('h2', { text: s[0] }),
        h('p', { class: 'dhikr-text', text: s[1] }),
        h('p', { class: 'small muted', text: 'المصدر: ' + s[2] + ' · من بيانات موقع إرث المسلم الموثقة' }),
        h('p', { class: 'share-row' },
          h('button', { class: 'btn sm ghost', type: 'button', text: 'نسخ', onclick: function () { window.RM.copy(s[0] + '\n' + s[1] + '\n— ' + s[2] + '\nمن موقع إرث المسلم'); } }),
          h('button', { class: 'btn sm ghost', type: 'button', text: 'مشاركة', onclick: function () { window.RM.share(s[0], s[0] + '\n' + s[1] + '\n— ' + s[2]); } }))));
    });
    if ($('secrets-count')) $('secrets-count').textContent = SECRETS.length + ' موضوعاً، مرّر لأسفل موضوعاً موضوعاً.';
  }
})();
