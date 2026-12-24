// صفحات 0.7.0: مصحف مشروع التنزيل وبحثه، تفسير بالإحالة، الأربعون، أذكار إضافية، رقية،
// سنة يومية، قضاء، حج وعمرة، جنائز ووصية، أنعام وزروع، عملات وذهب، جديد المسلم،
// مكتبة روابط، وضع هادئ. لا نص قرآني من الذاكرة: النص من ملف نص القرآن المرخص فقط.
(function () {
  'use strict';
  var T = window.RMTools, h = window.RM.h;
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 2 }); }
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null'); localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    return null;
  }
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
  var SURAHS = [["الفاتحة", 7], ["البقرة", 286], ["آل عمران", 200], ["النساء", 176], ["المائدة", 120], ["الأنعام", 165], ["الأعراف", 206], ["الأنفال", 75], ["التوبة", 129], ["يونس", 109], ["هود", 123], ["يوسف", 111], ["الرعد", 43], ["إبراهيم", 52], ["الحجر", 99], ["النحل", 128], ["الإسراء", 111], ["الكهف", 110], ["مريم", 98], ["طه", 135], ["الأنبياء", 112], ["الحج", 78], ["المؤمنون", 118], ["النور", 64], ["الفرقان", 77], ["الشعراء", 227], ["النمل", 93], ["القصص", 88], ["العنكبوت", 69], ["الروم", 60], ["لقمان", 34], ["السجدة", 30], ["الأحزاب", 73], ["سبأ", 54], ["فاطر", 45], ["يس", 83], ["الصافات", 182], ["ص", 88], ["الزمر", 75], ["غافر", 85], ["فصلت", 54], ["الشورى", 53], ["الزخرف", 89], ["الدخان", 59], ["الجاثية", 37], ["الأحقاف", 35], ["محمد", 38], ["الفتح", 29], ["الحجرات", 18], ["ق", 45], ["الذاريات", 60], ["الطور", 49], ["النجم", 62], ["القمر", 55], ["الرحمن", 78], ["الواقعة", 96], ["الحديد", 29], ["المجادلة", 22], ["الحشر", 24], ["الممتحنة", 13], ["الصف", 14], ["الجمعة", 11], ["المنافقون", 11], ["التغابن", 18], ["الطلاق", 12], ["التحريم", 12], ["الملك", 30], ["القلم", 52], ["الحاقة", 52], ["المعارج", 44], ["نوح", 28], ["الجن", 28], ["المزمل", 20], ["المدثر", 56], ["القيامة", 40], ["الإنسان", 31], ["المرسلات", 50], ["النبأ", 40], ["النازعات", 46], ["عبس", 42], ["التكوير", 29], ["الانفطار", 19], ["المطففين", 36], ["الانشقاق", 25], ["البروج", 22], ["الطارق", 17], ["الأعلى", 19], ["الغاشية", 26], ["الفجر", 30], ["البلد", 20], ["الشمس", 15], ["الليل", 21], ["الضحى", 11], ["الشرح", 8], ["التين", 8], ["العلق", 19], ["القدر", 5], ["البينة", 8], ["الزلزلة", 8], ["العاديات", 11], ["القارعة", 11], ["التكاثر", 8], ["العصر", 3], ["الهمزة", 9], ["الفيل", 5], ["قريش", 4], ["الماعون", 7], ["الكوثر", 3], ["الكافرون", 6], ["النصر", 3], ["المسد", 5], ["الإخلاص", 4], ["الفلق", 5], ["الناس", 6]];
  // تحميل نص مشروع التنزيل المرخص إن رُفع إلى الموقع (سورة|آية|نص)، مع إبقاء كتلة الحقوق في الملف
  var quranCache = null;
  function loadQuran() {
    if (quranCache) return quranCache;
    quranCache = fetch('/assets/quran-tanzil.txt').then(function (r) {
      if (!r.ok) throw new Error('missing');
      return r.text();
    }).then(function (txt) {
      var bySurah = {};
      txt.split('\n').forEach(function (line) {
        var m = line.match(/^(\d+)\|(\d+)\|(.+)$/);
        if (!m) return;
        var s = Number(m[1]);
        bySurah[s] = bySurah[s] || [];
        bySurah[s][Number(m[2]) - 1] = m[3].trim();
      });
      var total = Object.keys(bySurah).reduce(function (a, k) { return a + bySurah[k].filter(Boolean).length; }, 0);
      if (total < 6000) throw new Error('incomplete');
      return bySurah;
    });
    return quranCache;
  }
  function missingNote(el) {
    el.textContent = '';
    el.appendChild(h('div', { class: 'alert warning' },
      h('p', { text: 'نص المصحف المرخص لم يُرفع بعد إلى هذا الموقع، ولذلك لا نعرض نصاً قرآنياً من الذاكرة.' }),
      h('p', { class: 'small', text: 'لصاحب الموقع: ضع ملف نص القرآن المرخص في مكانه المخصص في الموقع، وسيعمل المصحف والبحث فوراً دون تغيير في الكود.' }),
      h('p', {}, h('a', { href: 'https://tanzil.net/download', rel: 'noopener noreferrer', target: '_blank', text: 'صفحة تنزيل مشروع التنزيل الرسمية' }))));
  }

  // ---------- 1: المصحف ----------
  if ($('mu-surah')) {
    var sel = $('mu-surah');
    SURAHS.forEach(function (s, i) {
      sel.appendChild(h('option', { value: i + 1, text: (i + 1) + '. سورة ' + s[0] + ' (' + s[1] + ' آية)' }));
    });
    var mark = store('rm_mushaf_mark') || { surah: 1, ayah: 1 };
    var fontScale = store('rm_mushaf_font') || 1;
    function applyFont() { $('mu-text').style.fontSize = (1.9 * fontScale) + 'rem'; store('rm_mushaf_font', fontScale); }
    function renderSurah(num, scrollAyah) {
      sel.value = String(num);
      loadQuran().then(function (bySurah) {
        $('mu-status').textContent = '';
        var box = $('mu-text'); box.textContent = '';
        box.appendChild(h('p', { class: 'verse-src', text: 'سورة ' + SURAHS[num - 1][0] + ' — نص مشروع التنزيل برخصته' }));
        (bySurah[num] || []).forEach(function (ayah, i) {
          if (!ayah) return;
          var span = h('span', { class: 'ayah', id: 'ayah-' + num + '-' + (i + 1), title: 'اضغط لحفظ علامة آخر موضع' },
            ayah + ' ', h('span', { class: 'ayah-num', text: '﴿' + (i + 1) + '﴾ ' }));
          span.addEventListener('click', function () {
            mark = { surah: num, ayah: i + 1 }; store('rm_mushaf_mark', mark);
            window.RM.toast('حُفظت علامة آخر موضع: سورة ' + SURAHS[num - 1][0] + ' آية ' + (i + 1));
          });
          box.appendChild(span);
        });
        applyFont();
        if (scrollAyah) {
          var el = $('ayah-' + num + '-' + scrollAyah);
          if (el) { if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); el.style.background = 'rgba(201,162,75,.25)'; }
        }
      }).catch(function () { missingNote($('mu-status')); });
    }
    sel.addEventListener('change', function () { renderSurah(Number(sel.value)); });
    $('mu-prev').addEventListener('click', function () { renderSurah(Math.max(1, Number(sel.value) - 1)); });
    $('mu-next').addEventListener('click', function () { renderSurah(Math.min(114, Number(sel.value) + 1)); });
    $('mu-bookmark').addEventListener('click', function () { renderSurah(mark.surah, mark.ayah); });
    $('mu-font-up').addEventListener('click', function () { fontScale = Math.min(1.8, fontScale + 0.15); applyFont(); });
    $('mu-font-down').addEventListener('click', function () { fontScale = Math.max(0.7, fontScale - 0.15); applyFont(); });
    renderSurah(mark.surah || 1, mark.ayah > 1 ? mark.ayah : null);
  }

  // ---------- 2: بحث في القرآن ----------
  if ($('qs-go')) {
    function normalize(s) {
      return String(s).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
        .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim();
    }
    function doSearch() {
      var q = normalize($('qs-q').value);
      var box = $('qs-results'); box.textContent = '';
      if (q.length < 2) { $('qs-status').textContent = 'اكتب كلمة من حرفين على الأقل.'; return; }
      $('qs-status').textContent = 'جارٍ البحث…';
      loadQuran().then(function (bySurah) {
        var hits = [];
        Object.keys(bySurah).forEach(function (s) {
          bySurah[s].forEach(function (ayah, i) {
            if (ayah && normalize(ayah).indexOf(q) !== -1) hits.push([Number(s), i + 1, ayah]);
          });
        });
        $('qs-status').textContent = hits.length ? 'وجدنا ' + hits.length + ' آية' + (hits.length > 50 ? '، نعرض أول 50' : '') + '.' : 'لا نتائج عن هذه الكلمة.';
        hits.slice(0, 50).forEach(function (hit) {
          var src = 'سورة ' + SURAHS[hit[0] - 1][0] + ' — الآية ' + hit[1];
          box.appendChild(h('article', { class: 'card dhikr' },
            h('p', { class: 'dhikr-text', text: '﴿' + hit[2] + '﴾' }),
            h('p', { class: 'small muted', text: src + ' · نص مشروع التنزيل' }),
            shareRow('﴿' + hit[2] + '﴾', src, 'آية من القرآن الكريم')));
        });
      }).catch(function () { missingNote($('qs-status')); });
    }
    $('qs-go').addEventListener('click', doSearch);
    $('qs-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });
  }

  // ---------- 3: التفسير بالإحالة ----------
  if ($('tafsir-list')) {
    var TAFSIR = [
      ['التفسير الميسر — مجمع الملك فهد', 'تفسير مختصر واضح بإشراف مجمع الملك فهد لطباعة المصحف الشريف، مناسب للبداية.',
       'https://qurancomplex.gov.sa/'],
      ['موسوعة القرآن الكريم', 'ترجمات معاني وتفسير ميسر بلغات كثيرة بإشراف علمي.',
       'https://quranenc.com/ar'],
      ['موقع القرآن الكريم — قراءة وتفسير', 'مصحف وتفاسير متعددة منها ابن كثير والسعدي بالعربية.',
       'https://quran.com/ar'],
      ['المكتبة الشاملة — كتب التفسير', 'ابن كثير والسعدي والبغوي وغيرها بنصوصها الكاملة عند أصحابها.',
       'https://shamela.ws/'],
      ['مشروع التنزيل', 'نص القرآن وترجماته برخصة واضحة، مصدر نص مصحفنا.',
       'https://tanzil.net/'],
      ['الدرر السنية — التفسير', 'موسوعة التفسير عند مؤسسة الدرر السنية بالإحالة إلى مصادرها.',
       'https://dorar.net/tafseer']
    ];
    var tl = $('tafsir-list');
    TAFSIR.forEach(function (t) {
      tl.appendChild(h('article', { class: 'card' }, h('h2', { text: t[0] }), h('p', { text: t[1] }),
        h('p', {}, h('a', { class: 'btn sm gold', href: t[2], rel: 'noopener noreferrer', target: '_blank', text: 'افتح المصدر' }))));
    });
  }

  // ---------- 4: الأربعون النووية ----------
  if ($('nawawi-list')) {
    var NAWAWI = [
      ['إنما الأعمال بالنيات', 'صلاح العمل بصلاح النية، فاجعل نيتك لله في كل عمل.', 'متفق عليه'],
      ['حديث جبريل: الإسلام والإيمان والإحسان', 'مراتب الدين ثلاث، وأعلاها الإحسان: أن تعبد الله كأنك تراه.', 'رواه مسلم'],
      ['بني الإسلام على خمس', 'أركان الإسلام الخمسة أساس الدين.', 'متفق عليه'],
      ['إن أحدكم يجمع خلقه في بطن أمه', 'مراحل الخلق وكتابة الرزق والأجل والعمل، والخواتيم بالعمل الصالح.', 'متفق عليه'],
      ['من أحدث في أمرنا هذا ما ليس منه فهو رد', 'كل بدعة في الدين مردودة.', 'متفق عليه'],
      ['الحلال بين والحرام بين', 'اتقِ الشبهات، فمن وقع فيها وقع في الحرام، وصلاح القلب صلاح الجسد.', 'متفق عليه'],
      ['الدين النصيحة', 'النصيحة لله ولكتابه ولرسوله ولأئمة المسلمين وعامتهم.', 'رواه مسلم'],
      ['أمرت أن أقاتل الناس حتى يشهدوا', 'عصمة دم المسلم وماله بالشهادتين وإقام الصلاة وإيتاء الزكاة.', 'متفق عليه'],
      ['ما نهيتكم عنه فاجتنبوه', 'النهي يُجتنب كله، والأمر يؤتى منه ما استطعت.', 'متفق عليه'],
      ['إن الله طيب لا يقبل إلا طيباً', 'طيب المطعم والمشرب شرط قبول الدعاء.', 'رواه مسلم'],
      ['دع ما يريبك إلى ما لا يريبك', 'اترك المشكوك إلى المتيقن.', 'رواه الترمذي والنسائي'],
      ['من حسن إسلام المرء تركه ما لا يعنيه', 'ترك الفضول من كمال الإسلام.', 'رواه الترمذي'],
      ['لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه', 'كمال الإيمان بمحبة الخير للمسلمين.', 'متفق عليه'],
      ['لا يحل دم امرئ مسلم إلا بإحدى ثلاث', 'حرمة الدماء إلا بحقها الشرعي.', 'متفق عليه'],
      ['من كان يؤمن بالله واليوم الآخر فليقل خيراً أو ليصمت', 'حفظ اللسان وإكرام الجار والضيف.', 'متفق عليه'],
      ['لا تغضب', 'وصية النبي ﷺ الجامعة: لا تغضب، وكررها.', 'رواه البخاري'],
      ['إن الله كتب الإحسان على كل شيء', 'الإحسان في كل عمل حتى في الذبح.', 'رواه مسلم'],
      ['اتق الله حيثما كنت', 'تقوى الله في السر والعلن، وإتباع السيئة الحسنة تمحها، والخلق الحسن.', 'رواه الترمذي'],
      ['احفظ الله يحفظك', 'وصية ابن عباس: احفظ الله تجده تجاهك، واعلم أن الأمة لو اجتمعت لن ينفعوك إلا بشيء كتبه الله.', 'رواه الترمذي'],
      ['إذا لم تستحِ فاصنع ما شئت', 'الحياء من الإيمان وضابط الأعمال.', 'رواه البخاري'],
      ['قل آمنت بالله ثم استقم', 'الإيمان والاستقامة عليه جامع الدين.', 'رواه مسلم'],
      ['أرأيت إذا صليت المكتوبات وصمت رمضان', 'أداء الفرائض واجتناب الحرام طريق الجنة.', 'رواه مسلم'],
      ['الطهور شطر الإيمان', 'الطهارة والذكر والصلاة والصبر والصدقة أبواب عظيمة.', 'رواه مسلم'],
      ['يا عبادي إني حرمت الظلم على نفسي', 'حديث قدسي: تحريم الظلم، وافتقار الخلق إلى الله.', 'رواه مسلم'],
      ['ذهب أهل الدثور بالأجور', 'الذكر بعد الصلاة صدقة، وبكل تسبيحة وتحميدة صدقة.', 'رواه مسلم'],
      ['كل سلامى من الناس عليه صدقة', 'الإصلاح بين الناس والكلمة الطيبة والمشي إلى الصلاة صدقات.', 'متفق عليه'],
      ['البر حسن الخلق', 'الإثم ما حاك في صدرك وكرهت أن يطلع عليه الناس.', 'رواه مسلم'],
      ['أوصيكم بتقوى الله والسمع والطاعة', 'الوصية بالسنة عند الاختلاف، وكل بدعة ضلالة.', 'رواه أبو داود والترمذي'],
      ['قد سألت عن عظيم', 'أبواب الخير: الصوم والصدقة وصلاة الليل، وملاك الأمر كله كف اللسان.', 'رواه الترمذي'],
      ['إن الله فرض فرائض فلا تضيعوها', 'حدود الله لا تُتعدى، والسكوت عن أشياء رحمة.', 'رواه الدارقطني'],
      ['ازهد في الدنيا يحبك الله', 'الزهد في الدنيا وما عند الناس.', 'رواه ابن ماجه'],
      ['لا ضرر ولا ضرار', 'قاعدة عظيمة: لا إضرار بالنفس ولا بالغير.', 'رواه ابن ماجه والدارقطني'],
      ['البينة على المدعي واليمين على من أنكر', 'قاعدة القضاء في الدعاوى.', 'رواه البيهقي'],
      ['من رأى منكم منكراً فليغيره بيده', 'مراتب إنكار المنكر: باليد ثم اللسان ثم القلب.', 'رواه مسلم'],
      ['لا تحاسدوا ولا تناجشوا ولا تباغضوا', 'المسلم أخو المسلم، والتقوى ها هنا، وحرمة المسلم على المسلم.', 'رواه مسلم'],
      ['من نفّس عن مؤمن كربة', 'جزاء تفريج الكرب والستر وطلب العلم.', 'رواه مسلم'],
      ['إن الله كتب الحسنات والسيئات', 'فضل النية في الحسنة والسيئة ومضاعفة الحسنات.', 'متفق عليه'],
      ['من عادى لي ولياً فقد آذنته بالحرب', 'حديث قدسي في محبة الله لأوليائه والتقرب بالنوافل.', 'رواه البخاري'],
      ['إن الله تجاوز لي عن أمتي الخطأ والنسيان', 'رفع الإثم عن الخطأ والنسيان والإكراه.', 'رواه ابن ماجه'],
      ['كن في الدنيا كأنك غريب أو عابر سبيل', 'قصر الأمل والاستعداد للآخرة.', 'رواه البخاري'],
      ['لا يؤمن أحدكم حتى يكون هواه تبعاً لما جئت به', 'كمال الإيمان باتباع السنة.', 'رواه في شرح السنة'],
      ['يا ابن آدم إنك ما دعوتني ورجوتني غفرت لك', 'حديث قدسي في سعة مغفرة الله للتائب المستغفر.', 'رواه الترمذي']
    ];
    var nl = $('nawawi-list');
    NAWAWI.forEach(function (n, i) {
      nl.appendChild(h('article', { class: 'card dhikr' },
        h('p', { class: 'small muted', text: 'الحديث ' + (i + 1) + ' من الأربعين' }),
        h('h2', { text: '«' + n[0] + '»' }),
        h('p', { text: n[1] }),
        h('p', { class: 'small muted', text: 'المصدر: ' + n[2] + ' · من الأربعين النووية' }),
        shareRow('«' + n[0] + '»\n' + n[1], n[2] + ' · الأربعون النووية', 'الأربعون النووية')));
    });
    window.RMNawawi = NAWAWI;
  }

  // ---------- 5: أذكار بعد الصلاة والنوم والاستيقاظ ----------
  if ($('am-list')) {
    var AM = {
      'بعد الصلاة': [
        ['أستغفر الله (ثلاثاً)، اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام', 'رواه مسلم', 3],
        ['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، اللهم لا مانع لما أعطيت، ولا معطي لما منعت، ولا ينفع ذا الجد منك الجد', 'متفق عليه', 1],
        ['سبحان الله', 'قال ﷺ: «من سبح الله في دبر كل صلاة ثلاثاً وثلاثين… غُفرت خطاياه» رواه مسلم', 33],
        ['الحمد لله', 'رواه مسلم — ثلاثاً وثلاثين بعد كل صلاة', 33],
        ['الله أكبر', 'رواه مسلم — ثلاثاً وثلاثين، ويختم بلا إله إلا الله وحده لا شريك له', 33],
        ['آية الكرسي: اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ… (البقرة 255)', 'قال ﷺ: «من قالها دبر كل صلاة لم يمنعه من دخول الجنة إلا أن يموت» رواه النسائي', 1],
        ['قل هو الله أحد، وقل أعوذ برب الفلق، وقل أعوذ برب الناس', 'رواه أبو داود والترمذي — دبر كل صلاة', 1]
      ],
      'عند النوم': [
        ['باسمك اللهم أموت وأحيا', 'رواه البخاري', 1],
        ['آية الكرسي (البقرة 255)', 'من قالها حين يأوي إلى فراشه لم يزل عليه من الله حافظ — رواه البخاري', 1],
        ['خواتيم سورة البقرة: آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ… (285-286)', '«من قرأهما في ليلة كفتاه» متفق عليه', 1],
        ['المعوذات: الإخلاص والفلق والناس، ينفث في كفيه ويمسح جسده', 'رواه البخاري', 3],
        ['اللهم أسلمت نفسي إليك، وفوضت أمري إليك، وألجأت ظهري إليك، رغبة ورهبة إليك، لا ملجأ ولا منجا منك إلا إليك', 'متفق عليه', 1]
      ],
      'عند الاستيقاظ': [
        ['الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور', 'رواه البخاري', 1],
        ['الحمد لله الذي عافاني في جسدي، ورد عليّ روحي، وأذن لي بذكره', 'رواه الترمذي', 1],
        ['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، سبحان الله والحمد لله ولا إله إلا الله والله أكبر، ولا حول ولا قوة إلا بالله', 'رواه البخاري — من تعارّ من الليل فقالها ودعا استجيب له', 1]
      ]
    };
    var amTabs = $('am-tabs'), amList = $('am-list');
    function renderAM(cat) {
      amList.textContent = '';
      AM[cat].forEach(function (d) {
        var count = 0, target = d[2];
        var btn = h('button', { class: 'btn gold dhikr-count', type: 'button', text: '0 / ' + target });
        btn.addEventListener('click', function () {
          if (count >= target) return;
          count++; btn.textContent = count >= target ? 'تم ✓' : count + ' / ' + target;
          if (navigator.vibrate) navigator.vibrate(15);
        });
        amList.appendChild(h('article', { class: 'card dhikr' },
          h('p', { class: 'dhikr-text', text: d[0] }),
          h('p', { class: 'small muted', text: d[1] }),
          h('p', { class: 'row' }, btn)));
      });
      Array.prototype.forEach.call(amTabs.children, function (b) {
        var on = b.getAttribute('data-cat') === cat;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.className = 'btn ' + (on ? 'gold' : 'ghost');
      });
    }
    Object.keys(AM).forEach(function (cat) {
      amTabs.appendChild(h('button', { class: 'btn ghost', type: 'button', 'data-cat': cat, text: cat,
        onclick: function () { renderAM(cat); } }));
    });
    renderAM('بعد الصلاة');
  }

  // ---------- 6: الرقية الشرعية ----------
  if ($('ruqyah-list')) {
    var RUQYAH = [
      ['سورة الفاتحة', 'رقية ثابتة؛ رقى بها الصحابي اللديغ فبرأ — متفق عليه. اقرأها من المصحف أو صفحة المصحف هنا.', 'متفق عليه'],
      ['آية الكرسي (البقرة 255)', 'حفظ من الشيطان بإذن الله كما في حديث أبي هريرة.', 'رواه البخاري'],
      ['خواتيم سورة البقرة (285-286)', '«من قرأهما في ليلة كفتاه».', 'متفق عليه'],
      ['الإخلاص والفلق والناس', 'ينفث في الكفين ويمسح الجسد ثلاثاً عند النوم والمرض.', 'رواه البخاري'],
      ['بسم الله أرقيك، من كل شيء يؤذيك، من شر كل نفس أو عين حاسد، الله يشفيك، بسم الله أرقيك', 'رقية جبريل للنبي ﷺ.', 'رواه مسلم'],
      ['اللهم رب الناس، أذهب الباس، اشفِ أنت الشافي، لا شفاء إلا شفاؤك، شفاءً لا يغادر سقماً', 'كان ﷺ يعوّذ به أهله ويمسح بيده.', 'متفق عليه'],
      ['أعوذ بكلمات الله التامات من شر ما خلق', 'من قالها لم تضره شيء في ليلته.', 'رواه مسلم'],
      ['بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', 'ثلاثاً صباحاً ومساءً.', 'رواه أبو داود والترمذي']
    ];
    var rl = $('ruqyah-list');
    RUQYAH.forEach(function (r) {
      rl.appendChild(h('article', { class: 'card dhikr' },
        h('p', { class: 'dhikr-text', text: r[0] }),
        h('p', { text: r[1] }),
        h('p', { class: 'small muted', text: 'المصدر: ' + r[2] }),
        shareRow(r[0], r[2] + ' · الرقية الشرعية', 'الرقية الشرعية')));
    });
  }

  // ---------- 7: سنة اليوم ----------
  if ($('sunnah-text')) {
    var SUNNAH = [
      ['السواك عند كل صلاة', 'قال ﷺ: «لولا أن أشق على أمتي لأمرتهم بالسواك عند كل صلاة» متفق عليه'],
      ['صلاة الضحى ركعتان', 'قال ﷺ: «يصبح على كل سلامى من أحدكم صدقة… ويجزئ من ذلك ركعتان يركعهما من الضحى» رواه مسلم'],
      ['الأذكار بعد الصلاة', 'التسبيح والتحميد والتكبير ثلاثاً وثلاثين دبر كل صلاة — رواه مسلم'],
      ['صيام الاثنين والخميس', 'قال ﷺ: «تُعرض الأعمال يوم الاثنين والخميس فأحب أن يُعرض عملي وأنا صائم» رواه الترمذي'],
      ['إفشاء السلام', 'قال ﷺ: «أفشوا السلام بينكم» رواه مسلم'],
      ['التيامن في الأمور', 'كان ﷺ يعجبه التيمن في تنعله وترجله وطهوره وفي شأنه كله — متفق عليه'],
      ['قراءة سورة الملك قبل النوم', 'قال ﷺ: «سورة من القرآن ثلاثون آية شفعت لرجل حتى غُفر له وهي تبارك الذي بيده الملك» رواه أبو داود والترمذي'],
      ['الدعاء بظهر الغيب لأخيك', 'قال ﷺ: «دعوة المرء المسلم لأخيه بظهر الغيب مستجابة» رواه مسلم'],
      ['تبسمك في وجه أخيك صدقة', 'رواه الترمذي وقال: حسن'],
      ['الوضوء قبل النوم', 'قال ﷺ: «إذا أتيت مضجعك فتوضأ وضوءك للصلاة» متفق عليه'],
      ['صلاة ركعتين عند دخول المسجد', 'قال ﷺ: «إذا دخل أحدكم المسجد فلا يجلس حتى يصلي ركعتين» متفق عليه'],
      ['الذكر عند دخول المنزل والخروج منه', '«بسم الله ولجنا وبسم الله خرجنا وعلى ربنا توكلنا» رواه أبو داود'],
      ['إماطة الأذى عن الطريق', 'قال ﷺ: «وتميط الأذى عن الطريق صدقة» متفق عليه'],
      ['الكلمة الطيبة صدقة', 'متفق عليه']
    ];
    var sNow = new Date();
    var sIdx = Math.floor(Date.UTC(sNow.getFullYear(), sNow.getMonth(), sNow.getDate()) / 864e5) % SUNNAH.length;
    var today = SUNNAH[((sIdx % SUNNAH.length) + SUNNAH.length) % SUNNAH.length];
    $('sunnah-text').textContent = today[0];
    $('sunnah-src').textContent = today[1];
    var sFull = 'سنة اليوم: ' + today[0] + '\n' + today[1] + '\nمن موقع إرث المسلم';
    $('sunnah-copy').addEventListener('click', function () { window.RM.copy(sFull); });
    $('sunnah-share').addEventListener('click', function () { window.RM.share('سنة اليوم', sFull); });
    $('sunnah-card').addEventListener('click', function () {
      try { localStorage.setItem('rm_card', JSON.stringify({ title: 'سنة اليوم', text: today[0], src: today[1] })); } catch (e) {}
      location.href = '/share-card.html';
    });
    var sList = $('sunnah-list');
    SUNNAH.forEach(function (s) {
      sList.appendChild(h('article', { class: 'card' }, h('h3', { text: s[0] }),
        h('p', { class: 'small muted', text: s[1] })));
    });
  }

  // ---------- 8: قضاء الصيام والصلاة ----------
  if ($('qd-fast-owed')) {
    var qd = store('rm_qada') || { fastOwed: 0, fastPer: 2, prayOwed: 0, prayPer: 5 };
    $('qd-fast-owed').value = qd.fastOwed; $('qd-fast-per').value = qd.fastPer;
    $('qd-pray-owed').value = qd.prayOwed; $('qd-pray-per').value = qd.prayPer;
    function qdRender() {
      qd = { fastOwed: Math.max(0, Number($('qd-fast-owed').value) || 0), fastPer: Math.max(1, Number($('qd-fast-per').value) || 1),
        prayOwed: Math.max(0, Number($('qd-pray-owed').value) || 0), prayPer: Math.max(1, Number($('qd-pray-per').value) || 1) };
      store('rm_qada', qd);
      var f = T.qadaPlan(qd.fastOwed, qd.fastPer);
      var weeks = f.owed === 0 ? 0 : Math.ceil(f.owed / qd.fastPer);
      $('qd-fast-result').textContent = '';
      $('qd-fast-result').appendChild(h('div', { class: 'alert info' }, h('p', { text:
        f.owed === 0 ? 'لا قضاء صيام عليك في هذا العدّاد، تقبل الله منك.' :
        'عليك ' + f.owed + ' يوماً، وبصيام ' + qd.fastPer + ' أيام في الأسبوع تنتهي بعد نحو ' + weeks + ' أسبوعاً.' })));
      var p = T.qadaPlan(qd.prayOwed, qd.prayPer);
      $('qd-pray-result').textContent = '';
      $('qd-pray-result').appendChild(h('div', { class: 'alert info' }, h('p', { text:
        p.owed === 0 ? 'لا قضاء صلوات عليك في هذا العدّاد.' :
        'عليك نحو ' + p.owed + ' صلاة، وبقضاء ' + qd.prayPer + ' في اليوم تنتهي بعد نحو ' + p.daysNeeded + ' يوماً.' })));
    }
    ['qd-fast-owed', 'qd-fast-per', 'qd-pray-owed', 'qd-pray-per'].forEach(function (id) {
      $(id).addEventListener('input', qdRender);
    });
    $('qd-fast-done').addEventListener('click', function () {
      $('qd-fast-owed').value = Math.max(0, (Number($('qd-fast-owed').value) || 0) - 1); qdRender();
      window.RM.toast('تقبل الله صيامك');
    });
    $('qd-pray-done').addEventListener('click', function () {
      $('qd-pray-owed').value = Math.max(0, (Number($('qd-pray-owed').value) || 0) - (Number($('qd-pray-per').value) || 5)); qdRender();
    });
    qdRender();
  }

  // ---------- 9: الحج والعمرة ----------
  if ($('hajj-list')) {
    var HAJJ = {
      umrah: [
        ['الإحرام من الميقات', 'الاغتسال والتطيب قبل الإحرام، ولبس إزار ورداء للرجل، والنية والتلبية: لبيك اللهم عمرة.', 'متفق عليه في مواقيت الإحرام'],
        ['الطواف بالكعبة سبعة أشواط', 'يبدأ من الحجر الأسود، ويصلي ركعتين خلف مقام إبراهيم إن تيسر.', 'سورة البقرة 125، ومسلم في صفة حجه ﷺ'],
        ['السعي بين الصفا والمروة سبعة أشواط', 'يبدأ بالصفا ويختم بالمروة، ويدعو بما شاء.', 'سورة البقرة 158'],
        ['الحلق أو التقصير', 'وبه تتحلل من العمرة تحللاً كاملاً.', 'رواه مسلم']
      ],
      hajj: [
        ['الإحرام يوم التروية (8 ذي الحجة)', 'يحرم بالحج من مكة ويبيت بمنى ويصلي فيها الظهر والعصر والمغرب والعشاء والفجر قصراً بلا جمع.', 'رواه مسلم في صفة حجه ﷺ'],
        ['الوقوف بعرفة (9 ذي الحجة)', 'ركن الحج الأعظم: «الحج عرفة»، يكثر من الدعاء والذكر حتى غروب الشمس.', 'رواه أبو داود والترمذي'],
        ['المبيت بمزدلفة', 'يصلي المغرب والعشاء جمعاً وقصراً، ويبيت ويلتقط حصى الجمار.', 'رواه مسلم'],
        ['يوم النحر (10 ذي الحجة)', 'رمي جمرة العقبة بسبع حصيات، ثم النحر، ثم الحلق أو التقصير، ثم طواف الإفاضة والسعي.', 'رواه مسلم'],
        ['أيام التشريق (11-13 ذي الحجة)', 'المبيت بمنى ورمي الجمرات الثلاث بعد الزوال كل يوم.', 'سورة البقرة 203'],
        ['طواف الوداع', 'آخر العهد بالبيت قبل السفر، ويُخفف عن الحائض.', 'متفق عليه']
      ]
    };
    function renderHajj(key) {
      var box = $('hajj-list'); box.textContent = '';
      HAJJ[key].forEach(function (s, i) {
        box.appendChild(h('article', { class: 'card timeline-item' },
          h('h2', { text: (i + 1) + '. ' + s[0] }), h('p', { text: s[1] }),
          h('p', { class: 'small muted', text: 'المصدر: ' + s[2] })));
      });
    }
    document.querySelectorAll('[data-hajj-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-hajj-tab]').forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          x.className = 'btn ' + (x === b ? 'gold' : 'ghost');
        });
        renderHajj(b.getAttribute('data-hajj-tab'));
      });
    });
    renderHajj('umrah');
  }

  // ---------- 10: الجنائز والوصية ----------
  if ($('janazah-list')) {
    var JANAZAH = [
      ['حقوق الميت على الأحياء', 'الغسل والتكفين والصلاة عليه والدفن، وهي فرض كفاية، والإسراع بتجهيزه.', 'متفق عليه: «أسرعوا بالجنازة»'],
      ['صلاة الجنازة', 'أربع تكبيرات: الفاتحة بعد الأولى، والصلاة الإبراهيمية بعد الثانية، والدعاء للميت بعد الثالثة، ثم التسليم.', 'رواه البخاري ومسلم في صفتها'],
      ['الدعاء للميت', '«اللهم اغفر لحينا وميتنا وشاهدنا وغائبنا وصغيرنا وكبيرنا وذكرنا وأنثانا»', 'رواه أبو داود والترمذي'],
      ['اتباع الجنازة والعزاء', 'اتباع الجنازة حتى الدفن من حقوق المسلم، ويُعزى أهل الميت بما يسلّيهم دون نياحة.', 'متفق عليه في حقوق المسلم'],
      ['الوصية', 'تُكتب الوصية في الحقوق والديون وما يوصي به من الثلث فأقل لغير وارث، قال ﷺ: «ما حق امرئ مسلم له شيء يوصي فيه يبيت ليلتين إلا ووصيته مكتوبة عنده»', 'متفق عليه'],
      ['الديون قبل الميراث', 'تُقضى ديون الميت وتنفذ وصيته الشرعية قبل قسمة التركة على الورثة.', 'سورة النساء 11-12'],
      ['ما يبقى للميت', '«إذا مات الإنسان انقطع عمله إلا من ثلاث: صدقة جارية، أو علم ينتفع به، أو ولد صالح يدعو له»', 'رواه مسلم']
    ];
    var jl = $('janazah-list');
    JANAZAH.forEach(function (j) {
      jl.appendChild(h('article', { class: 'card' }, h('h2', { text: j[0] }),
        h('p', { text: j[1] }), h('p', { class: 'small muted', text: 'المصدر: ' + j[2] })));
    });
  }

  // ---------- 11: الأنعام والزروع ----------
  if ($('lv-calc')) {
    $('lv-calc').addEventListener('click', function () {
      var out = $('lv-result'); out.textContent = '';
      try {
        var r = T.livestockZakat($('lv-kind').value, $('lv-count').value);
        var kindName = { sheep: 'الغنم', cows: 'البقر', camels: 'الإبل' }[$('lv-kind').value];
        var lines = ['زكاة ' + $('lv-count').value + ' من ' + kindName + ': ' + r.due + '.',
          'بشرط السوم وبلوغ النصاب وحولان الحول؛ راجع أهل العلم في الحالات الخاصة.'];
        var txt = 'زكاة الأنعام\n' + lines.join('\n') + '\n— من موقع إرث المسلم';
        out.appendChild(h('div', { class: 'alert info' }, lines.map(function (l) { return h('p', { text: l }); }),
          h('p', { class: 'share-row' }, h('button', { class: 'btn sm ghost', type: 'button', text: 'نسخ النتيجة',
            onclick: function () { window.RM.copy(txt); } }))));
      } catch (e) { out.appendChild(h('div', { class: 'alert warning' }, h('p', { text: 'تحقق من العدد المدخل.' }))); }
    });
    $('crop-calc').addEventListener('click', function () {
      var out = $('crop-result'); out.textContent = '';
      var kg = Number($('crop-kg').value) || 0, rate = Number($('crop-irrigation').value);
      var nisabKg = 653;
      var lines = kg < nisabKg ?
        ['محصولك ' + fmt(kg) + ' كجم دون النصاب التقريبي (نحو 653 كجم = خمسة أوسق)، فلا زكاة بهذا الحساب.'] :
        ['زكاة محصولك: ' + fmt(kg * rate / 100) + ' كجم (' + rate + '% من ' + fmt(kg) + ' كجم).',
         'النصاب خمسة أوسق، والمقدار بالسقي كما في حديث البخاري؛ راجع أهل العلم في نوع المحصول وبلدك.'];
      out.appendChild(h('div', { class: 'alert info' }, lines.map(function (l) { return h('p', { text: l }); })));
    });
  }

  // ---------- 12: العملات والذهب ----------
  if ($('cu-calc')) {
    function moneyBox(el, lines, title) {
      el.textContent = '';
      var txt = title + '\n' + lines.join('\n') + '\n— من موقع إرث المسلم';
      el.appendChild(h('div', { class: 'alert info' }, lines.map(function (l) { return h('p', { text: l }); }),
        h('p', { class: 'share-row' },
          h('button', { class: 'btn sm ghost', type: 'button', text: 'نسخ النتيجة', onclick: function () { window.RM.copy(txt); } }),
          h('a', { class: 'btn sm ghost', href: 'https://wa.me/?text=' + encodeURIComponent(txt), target: '_blank', rel: 'noopener noreferrer', text: 'مشاركة واتساب' }))));
    }
    $('cu-calc').addEventListener('click', function () {
      try {
        var r = T.convertMoney($('cu-amount').value, $('cu-rate').value);
        moneyBox($('cu-result'), [
          fmt(r.amount) + ' × ' + fmt(r.rate) + ' = ' + fmt(r.result) + ' بالعملة الثانية.',
          'وبالعكس: ' + fmt(r.amount) + ' بالثانية تساوي نحو ' + fmt(r.inverse) + ' بالأولى.',
          'بسعرك المدخل أنت، لا بسعر حي من عندنا.'
        ], 'تحويل عملة — إرث المسلم');
      } catch (e) {
        $('cu-result').textContent = '';
        $('cu-result').appendChild(h('div', { class: 'alert warning' }, h('p', { text: 'أدخل المبلغ وسعر صرف اليوم من سوقك أولاً.' })));
      }
    });
    $('gd-calc').addEventListener('click', function () {
      var grams = Number($('gd-grams').value) || 0, karat = Number($('gd-karat').value),
        price24 = Number($('gd-price').value) || 0;
      if (!(grams > 0) || !(price24 > 0)) {
        $('gd-result').textContent = '';
        $('gd-result').appendChild(h('div', { class: 'alert warning' }, h('p', { text: 'أدخل الوزن وسعر غرام عيار 24 اليوم من سوقك.' })));
        return;
      }
      var pure = grams * karat / 24, value = pure * price24;
      moneyBox($('gd-result'), [
        'ذهبك ' + fmt(grams) + ' غراماً عيار ' + karat + ' يساوي نحو ' + fmt(pure) + ' غراماً خالصاً.',
        'قيمته بسعرك المدخل: نحو ' + fmt(value) + ' بعملتك (قيمة معدن تقريبية بلا مصنعية).',
        'لزكاة الذهب استخدم حاسبة زكاة المال.'
      ], 'قيمة الذهب — إرث المسلم');
    });
  }

  // ---------- 13: جديد المسلم ----------
  if ($('newmuslim-list')) {
    var NM = [
      ['الشهادتان', 'أشهد أن لا إله إلا الله، وأشهد أن محمداً رسول الله. بها يدخل الإنسان الإسلام، ومعناها: لا معبود بحق إلا الله، ومحمد ﷺ رسوله يطاع فيما أمر.', 'سورة محمد 19، وحديث جبريل عند مسلم'],
      ['الصلاة', 'خمس صلوات في اليوم والليلة: الفجر والظهر والعصر والمغرب والعشاء، تتعلم وضوءها وخطواتها من صفحة التعليم، وابدأ بما تستطيع واصبر على التعلم.', 'حديث المعراج — متفق عليه'],
      ['القرآن', 'اقرأ ترجمة معانيه بلغتك من مصدر موثوق، وتعلّم الفاتحة وقصار السور للصلاة، واستمع للتلاوة.', 'موسوعة القرآن الكريم للترجمات الموثوقة'],
      ['الصيام والزكاة والحج', 'صيام رمضان، وزكاة المال إن بلغ النصاب، والحج لمن استطاع مرة في العمر.', 'حديث بني الإسلام على خمس — متفق عليه'],
      ['الأخلاق والصحبة', 'الصدق والأمانة وحسن الخلق، وابحث عن مسجد وصحبة صالحة تعينك، ولا تستعجل الكمال؛ الدين يسر وخطوات ثابتة خير من حماس ينقطع.', 'قال ﷺ: «إن الدين يسر» رواه البخاري']
    ];
    var nml = $('newmuslim-list');
    NM.forEach(function (s, i) {
      nml.appendChild(h('article', { class: 'card timeline-item' },
        h('h2', { text: (i + 1) + '. ' + s[0] }), h('p', { text: s[1] }),
        h('p', { class: 'small muted', text: 'المصدر: ' + s[2] })));
    });
  }

  // ---------- 14: مكتبة روابط موثوقة ----------
  if ($('library-list')) {
    var LIB = [
      ['القرآن وتفسيره', [
        ['مشروع تنزيل لنص القرآن', 'نص القرآن وترجماته برخصة واضحة', 'https://tanzil.net/'],
        ['موقع القرآن العالمي', 'مصحف وتفاسير وتلاوات', 'https://quran.com/ar'],
        ['موسوعة ترجمات معاني القرآن', 'ترجمات معاني القرآن الموثوقة', 'https://quranenc.com/ar'],
        ['مجمع الملك فهد', 'مصحف المدينة والتفسير الميسر', 'https://qurancomplex.gov.sa/']
      ]],
      ['الحديث والسنة', [
        ['موسوعة السنة النبوية', 'كتب الحديث بترجماتها وتخريجها', 'https://sunnah.com/'],
        ['الدرر السنية', 'موسوعات الحديث والتفسير والفقه', 'https://dorar.net/']
      ]],
      ['الكتب والمكتبات', [
        ['المكتبة الشاملة', 'آلاف الكتب الشرعية بنصوصها', 'https://shamela.ws/'],
        ['المكتبة الوقفية', 'كتب مصورة للقراءة والتنزيل', 'https://waqfeya.net/']
      ]],
      ['الفتوى والسؤال', [
        ['دار الإفتاء المصرية', 'فتاوى رسمية موثقة', 'https://www.dar-alifta.org/ar'],
        ['إسلام ويب', 'فتاوى ومقالات ومكتبة صوتية', 'https://www.islamweb.net/ar/'],
        ['الإسلام سؤال وجواب', 'أسئلة وأجوبة موثقة بمصادرها', 'https://islamqa.info/ar']
      ]]
    ];
    var lib = $('library-list');
    LIB.forEach(function (cat) {
      var card = h('article', { class: 'card' }, h('h2', { text: cat[0] }));
      cat[1].forEach(function (l) {
        card.appendChild(h('p', {}, h('a', { href: l[2], rel: 'noopener noreferrer', target: '_blank', text: l[0] }),
          h('span', { class: 'small muted', text: ' — ' + l[1] })));
      });
      lib.appendChild(card);
    });
  }

  // ---------- 15: وضع القراءة الهادئة ----------
  if ($('calm-toggle')) {
    function calmPaint() {
      var on = document.documentElement.classList.contains('calm');
      $('calm-toggle').textContent = on ? 'أطفئ وضع القراءة الهادئة' : 'فعّل وضع القراءة الهادئة';
      $('calm-status').textContent = on ? 'الوضع الهادئ مفعّل في الموقع كله ومحفوظ في متصفحك.' : 'الوضع الهادئ مطفأ.';
    }
    $('calm-toggle').addEventListener('click', function () { window.RM.toggleCalm(); calmPaint(); });
    calmPaint();
  }
})();
