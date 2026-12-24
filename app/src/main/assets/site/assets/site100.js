// صفحات 1.0.0: بيانات موجزة موثقة + تفاعلات على الجهاز.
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
  var DATA = {"quran-index": [["الأجزاء والأحزاب والأرباع", "المصحف 30 جزءاً، وكل جزء حزبان، وكل حزب أربعة أرباع، بمجموع 60 حزباً و240 ربعاً، وُضعت لتيسير الختمة والمراجعة.", "اصطلاح أهل المصاحف، الإتقان للسيوطي"], ["المكي والمدني", "المكي ما نزل قبل الهجرة ولو بغير مكة، والمدني ما نزل بعدها، عند جمهور أهل العلم.", "الإتقان للسيوطي"], ["آيات السجدة", "مواضع سجود التلاوة أربعة عشر عند جمهور أهل العلم، في الأعراف والرعد والنحل والإسراء ومريم والحج والفرقان والنمل والسجدة وص وفصلت والنجم والانشقاق والعلق.", "المغني لابن قدامة"], ["فضائل سور موثقة", "الفاتحة أعظم سورة، وآية الكرسي أعظم آية، والإخلاص تعدل ثلث القرآن، والكهف نور يوم الجمعة.", "صحيح البخاري ومسلم"]], "verses-topic": [["الصبر", "﴿إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ﴾ — الزمر 10", "سورة الزمر"], ["الرزق", "﴿وَمَا مِن دَابَّةٍ فِي الْأَرْضِ إِلَّا عَلَى اللَّهِ رِزْقُهَا﴾ — هود 6", "سورة هود"], ["عند الحزن", "﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾ — التوبة 40", "سورة التوبة"], ["عند الخوف", "﴿حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ﴾ — آل عمران 173", "سورة آل عمران"], ["عند الفرح بالنعمة", "﴿وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ﴾ — الضحى 11", "سورة الضحى"], ["عند الذنب", "﴿قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ﴾ — الزمر 53", "سورة الزمر"]], "short-surahs": [["سور قصيرة للحفظ", "الإخلاص والفلق والناس والكوثر والعصر والنصر، ابدأ بها وسمّعها على شيخ أو صاحب.", "ملخص بصياغة الموقع عن قصار المفصل، والنص من المصحف المرخص عند وضعه"], ["ورد تلاوة يومي", "صفحة بعد كل صلاة تتم جزءاً في نحو شهر، أو جزء يومياً تختم في شهر. خطتك في صفحة خطة الختمة.", "إرشاد بصياغة الموقع، لا نص منقول"], ["خط كبير", "كبّر خط المصحف من صفحة المصحف، أو فعّل وضع القراءة الهادئة والخط الضخم من صفحة المكفوفين.", "أدوات الموقع"], ["نسخ آية بتنسيقات", "من المصحف والبحث انسخ الآية بمرجعها، أو اصنع لها بطاقة صورة من بطاقة المشاركة.", "أدوات الموقع"]], "waqf-signs": [["علامات الوقف", "م: وقف لازم، لا: لا تقف، ج: يجوز الوقف والوصل، صلى: الوصل أولى، قلى: الوقف أولى، ∴ ∴: تعانق الوقف تقف على أحدهما.", "علامات مصحف المدينة، مجمع الملك فهد"], ["القراءات تعريفياً", "القراءات العشر المتواترة نقل صحيح عن النبي ﷺ، أشهرها حفص عن عاصم وورش عن نافع، وتُتلقى مشافهة عن الشيوخ.", "النشر في القراءات العشر لابن الجزري"], ["أول آية وآخر آية", "أول ما نزل عند جمهور أهل العلم: ﴿اقْرَأْ بِاسْمِ رَبِّكَ﴾، وآخر آية: ﴿وَاتَّقُوا يَوْمًا تُرْجَعُونَ فِيهِ إِلَى اللَّهِ﴾ على قول مشهور.", "صحيح البخاري في بدء الوحي، وتفسير ابن كثير"], ["تظليل آية أثناء التلاوة", "لا نملك صوتاً مرخصاً متزامناً هنا؛ استمع من المصدر الرسمي في صفحة التلاوات وتابع بعينك في المصحف. هذا حد صريح لا ادعاء.", "قاعدة الحقوق في الموقع"]], "hadith-topics": [["باب النية", "«إنما الأعمال بالنيات» متفق عليه.", "صحيح البخاري ومسلم"], ["باب الطهارة", "«الطهور شطر الإيمان» رواه مسلم.", "صحيح مسلم"], ["كتب الحديث تعريفياً", "الصحيحان للبخاري ومسلم، والسنن الأربع، ومسند أحمد، وموطأ مالك، لكل كتاب شرطه ومنهجه.", "مقدمة ابن الصلاح"], ["مصطلح الحديث", "السند سلسلة الرواة، والمتن نص الحديث، والصحيح والحسن والضعيف بحسب الضبط والاتصال والعلل.", "نزهة النظر لابن حجر"], ["ضعيف مشهور تنبيهاً", "«اطلبوا العلم ولو في الصين» لا يصح مرفوعاً عند أهل الحديث، وفضل طلب العلم ثابت بغيره.", "المقاصد الحسنة للسخاوي"]], "shamail": [["شمائله ﷺ", "كان أحسن الناس خلقاً، ما عاب طعاماً قط، ويخدم أهله، ويجلس حيث ينتهي به المجلس.", "الشمائل المحمدية للترمذي"], ["دلائل النبوة", "انشقاق القمر، ونبع الماء من بين أصابعه، وإخباره بالمغيبات، وأعظمها القرآن.", "دلائل النبوة للبيهقي"], ["الغزوات زمنياً", "بدر 2هـ، أحد 3هـ، الخندق 5هـ، الحديبية 6هـ، خيبر 7هـ، فتح مكة وحنين 8هـ، تبوك 9هـ.", "سيرة ابن هشام"], ["أزواجه وأبناؤه ﷺ", "أزواجه أمهات المؤمنين، وأبناؤه القاسم وعبد الله وإبراهيم وفاطمة وزينب ورقية وأم كلثوم.", "الطبقات لابن سعد"], ["معالم مكة والمدينة", "الكعبة والحجر الأسود ومقام إبراهيم والصفا والمروة، والمسجد النبوي وقباء والبقيع وأحد.", "أخبار مكة للأزرقي، ووفاء الوفا للسمهودي"]], "caliphs": [["أبو بكر وعمر وعثمان وعلي", "الخلفاء الراشدون الأربعة، جمع القرآن وتوسعت الدولة ودوّنت الدواوين في عهودهم.", "تاريخ الطبري"], ["كبار التابعين", "سعيد بن المسيب والحسن البصري ومحمد بن سيرين وعمر بن عبد العزيز، أئمة علم وزهد.", "سير أعلام النبلاء"], ["الأئمة الأربعة", "أبو حنيفة ومالك والشافعي وأحمد، مذاهبهم مدارس فقه معتبرة.", "سير أعلام النبلاء"]], "sunnah-revive": [["سنن مهجورة", "السواك، وصلاة الضحى، والوتر، وإفشاء السلام، وعيادة المريض، وتشميت العاطس.", "رياض الصالحين"], ["أدعية نبوية", "«اللهم إني أسألك علماً نافعاً، ورزقاً طيباً، وعملاً متقبلاً» رواه ابن ماجه.", "سنن ابن ماجه"], ["أذكار مناسبات", "دعاء دخول السوق والمنزل والركوب ولبس الجديد، بألفاظها في صفحة الأدعية.", "الأذكار للنووي"], ["قصص تائبين بلا أسماء", "رجل قتل مائة نفس ثم تاب فغفر الله له؛ باب التوبة مفتوح ما لم تطلع الشمس من مغربها. لا ننشر قصصاً بأسماء دون إذن أصحابها.", "متفق عليه"]], "fiqh-life": [["لباس وزينة", "ستر العورة وترك الإسبال خيلاء للرجال وحجاب المرأة، بلا إسراف ولا تشبه محرم.", "سورة الأعراف 31، وصحيح البخاري"], ["طعام وذبائح", "حلال الطيبات وحرمة الميتة والدم ولحم الخنزير وما أهل لغير الله به.", "سورة المائدة 3"], ["سفر ومريض وكبير وذو إعاقة", "رخص القصر والجمع والفطر والتيمم والصلاة على الحال، بقدر العجز.", "سورة البقرة 286"], ["عمل وتجارة إلكترونية", "الصدق والبيان وترك الغش والربا والغرر الفاحش، وكتابة العقود.", "متفق عليه في البيوع"], ["كوارث وضرورة", "الضرورات تبيح المحظورات بقدرها، وحفظ النفس مقدم، واتباع تعليمات السلامة.", "قواعد فقهية معتبرة"], ["حيوان وبيئة", "الرحمة بالحيوان وترك الإفساد في الأرض وغرس الشجر صدقة.", "صحيح مسلم في الغرس"]], "debts-insurance": [["الديون", "كتابة الدين والإشهاد وإنظار المعسر، وتحريم المماطلة من الغني.", "سورة البقرة 280 و282، ومتفق عليه"], ["التأمين تنبيهاً", "التأمين التجاري محل خلاف معاصر مشهور، والتأمين التعاوني أجازه كثير من المجامع؛ اسأل أهل العلم في بلدك.", "قرارات مجمع الفقه الإسلامي"]], "manners": [["آداب المسجد", "تحية المسجد ركعتان، وترك رفع الصوت والبيع والنشد فيه.", "متفق عليه"], ["آداب الطريق والمجلس", "غض البصر وكف الأذى ورد السلام، ولا يقام أحد من مجلسه.", "متفق عليه"], ["بر الوالدين وصلة الرحم", "برهما أحياء وأمواتاً، وصلة الرحم تزيد الرزق والعمر.", "سورة الإسراء 23، ومتفق عليه"], ["الجار والضيف", "«ما زال جبريل يوصيني بالجار حتى ظننت أنه سيورثه»، وإكرام الضيف من الإيمان.", "متفق عليه"]], "vows-prayers": [["النذر واليمين", "نذر الطاعة يجب الوفاء به، وكفارة اليمين في صفحة حاسبة الكفارة.", "سورة الإنسان 7، وسورة المائدة 89"], ["الضحى والوتر والتهجد", "الضحى ركعتان فأكثر، والوتر خاتمة صلاة الليل، والتهجد بعد نوم.", "صحيح مسلم"], ["صيام النوافل", "الاثنين والخميس والبيض وعرفة وعاشوراء وست من شوال.", "صحيح مسلم"], ["عمرة خطوة خطوة", "إحرام من الميقات، طواف سبعاً، سعي سبعاً، ثم حلق أو تقصير. التفصيل في دليل الحج والعمرة.", "صحيح مسلم في حجة النبي ﷺ"]], "measures": [["الصاع والمد", "الصاع أربعة أمداد، ويقدر بنحو 2.5 إلى 3 كجم من غالب القوت بحسب نوعه.", "المغني لابن قدامة"], ["الوسق والنصاب", "خمسة أوسق نصاب الزروع، نحو 653 كجم.", "صحيح البخاري"], ["مسافة القصر", "اختلف أهل العلم: نحو 80 كم عند كثير من المعاصرين، وبعضهم ربطها بالعرف؛ اسأل أهل العلم.", "المغني لابن قدامة"], ["المثقال والدينار", "الدينار 4.25 غرام ذهباً تقريباً، ونصاب الذهب 85 غراماً.", "كتب الزكاة المعتمدة"]], "family-rights": [["حقوق الزوجين", "معاشرة بالمعروف وحقوق متبادلة، لا ضرر ولا ضرار.", "سورة النساء 19"], ["المراهقون", "حوار واحترام وحدود واضحة وصحبة صالحة ورياضة ومهارة.", "إرشاد تربوي بمصادر الأسرة في الموقع"], ["ذوو الاحتياجات الخاصة", "تكليف بقدر الاستطاعة ورفع حرج، وحقهم في التعليم والعمل والكرامة.", "سورة الفتح 17"], ["كبار السن واليتيم", "توقير الكبير وكفالة اليتيم وإصلاح ماله، معلوماتياً دون جمع مال هنا.", "سورة النساء 6، وصحيح البخاري في كافل اليتيم"]], "wellbeing": [["طمأنينة القلب", "ذكر الله وقراءة القرآن وصحبة صالحة ونوم وحركة، وطلب مختص نفسي عند الحاجة فليس عيباً.", "سورة الرعد 28"], ["إدارة الوقت", "أولويات اليوم الخمس وصلاة على وقتها وترك التسويف.", "حديث اغتنم خمساً، رواه الحاكم"], ["تطوع وجيران", "خدمة الحي والمسجد والجار صدقة جارية بجهدك.", "صحيح مسلم في فضل قضاء حوائج الناس"]], "names-expanded": [["أسماء موسعة", "أسماء إضافية بمعانيها في صفحة أسماء المواليد، وأحب الأسماء عبد الله وعبد الرحمن.", "صحيح مسلم"], ["تهاني مولود وزواج ونجاح", "بارك الله لك في الموهوب، وبارك الله لكما وجمع بينكما في خير، وبطاقاتها في بطاقات التهنئة.", "سنن أبي داود والترمذي"]], "kids-family": [["دليل أسرة رمضان", "ورد عائلي قصير وإفطار جماعي وصدقة أطفال بأيديهم ومسابقة يومية.", "إرشاد أسري بصياغة الموقع، لا نص منقول"], ["مسابقة عائلية", "سؤال اليوم من المسابقة اليومية يجيب عنه أفراد الأسرة ويتنافسون بالنقاط على الجهاز.", "مسابقة بصياغة الموقع، لا نص منقول"]], "islamic-arts": [["الخط العربي", "الثلث والنسخ والديواني والكوفي، خطوط مفتوحة الترخيص في صفحة الخطوط العربية.", "تاريخ الخط العربي"], ["عمارة المساجد", "المئذنة والقبة والمحراب والمنبر عناصر تطورت عبر العصور لخدمة الصلاة والأذان.", "تاريخ العمارة الإسلامية"], ["مخطوطات بالإحالة", "مخطوطات القرآن والكتب عند مكتباتها الرسمية كالمكتبة البريطانية ودار الكتب، بالإحالة لا النسخ.", "إحالة لمصادرها"]], "civilization": [["علماء واختراعات", "الخوارزمي في الجبر، وابن الهيثم في البصريات، والزهراوي في الجراحة، وابن خلدون في الاجتماع.", "تاريخ العلوم عند العرب"], ["جغرافيا العالم الإسلامي", "من إندونيسيا شرقاً إلى المغرب غرباً، أغلب المسلمين اليوم في آسيا.", "إحصاءات مراكز بحثية معلنة"], ["لغات المسلمين", "العربية لغة القرآن، ويتحدث المسلمون مئات اللغات كالأردية والملايوية والتركية والفارسية.", "معلومة عامة موثقة"]], "literature": [["حكم منسوبة", "في صفحة أقوال مأثورة منسوبة بمصدرها فقط.", "مصادرها معها"], ["أمثال ومعانيها", "«العلم في الصغر كالنقش على الحجر» مثل مشهور في مجمع الأمثال للميداني.", "مجمع الأمثال"], ["مديح قديم عام", "بردة البوصيري من أشهر قصائد المديح، تُقرأ بلا غلو مخالف للتوحيد.", "ديوان البوصيري"], ["كتب مقترحة بالإحالة", "رياض الصالحين، والأربعون النووية، وتفسير السعدي، وفقه السنة، عند ناشريها والمكتبة الشاملة.", "إحالة لأصحابها"]], "learning-paths": [["مسار مبتدئ", "الفاتحة وقصار السور، الوضوء والصلاة، أذكار الصباح والمساء، الأربعون النووية.", "مسار مقترح بصياغة الموقع، لا نص منقول"], ["مسار طالب علم", "حفظ القرآن، متن في الفقه والحديث والنحو، شرح مع شيخ، ومراجعة دائمة.", "مسار مقترح بصياغة الموقع، لا نص منقول"], ["تحديات حفظ", "تحدي سورة الملك في أسبوع، وجزء عم في شهر، بمتابعة صفحة الحفظ.", "أدوات الموقع"]]};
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

  // عد كلمات سورة من نص مشروع التنزيل
  if ($('ct-surah')) {
    for (var i = 1; i <= 114; i++) $('ct-surah').appendChild(h('option', { value: i, text: 'سورة رقم ' + i }));
    $('ct-run').addEventListener('click', function () {
      var n = Number($('ct-surah').value);
      fetch('/assets/quran-tanzil.txt').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (txt) {
        var verses = txt.split('\n').filter(function (l) { return l.indexOf(n + '|') === 0; });
        if (!verses.length) throw 0;
        var words = verses.join(' ').replace(/^\d+\|\d+\|/gm, '').split(/\s+/).filter(Boolean).length;
        $('ct-result').textContent = 'سورة رقم ' + n + ': ' + verses.length + ' آية، ونحو ' + words + ' كلمة بحسب عدّ النص المرخص وطريقة الفصل بالمسافات، والعدّ يختلف باختلاف طريقة أهل العلم.';
      }).catch(function () { $('ct-result').textContent = 'ملف نص مشروع التنزيل المرخص غير مرفوع بعد، فلا عدّ من عندنا بلا نص موثق.'; });
    });
  }
  // فدية الصيام
  if ($('fd-days')) {
    function fd() {
      var d = Math.max(1, Number($('fd-days').value) || 1), p = Math.max(0, Number($('fd-price').value) || 0);
      if (!(p > 0)) { $('fd-result').textContent = 'أدخل كلفة إطعام مسكين عندك لتقدير فدية ' + d + ' يوماً.'; return; }
      $('fd-result').textContent = 'فدية ' + d + ' يوماً بإطعام مسكين عن كل يوم تكلف نحو ' + Math.round(d * p).toLocaleString('ar-EG') + ' ' + ($('fd-cur').value || 'ريال') + '. مقدار الإطعام محل خلاف معتبر، وكفارة الظهار: تحرير رقبة فصيام شهرين متتابعين فإطعام ستين مسكيناً (المجادلة 3-4)، وحالتك لأهل العلم.';
    }
    ['fd-days', 'fd-price', 'fd-cur'].forEach(function (id) { $(id).addEventListener('input', fd); }); fd();
  }
  // حول الزكاة
  if ($('hw-start')) {
    $('hw-start').addEventListener('change', function () {
      var d = new Date($('hw-start').value + 'T00:00:00');
      if (isNaN(d)) return;
      var end = new Date(d.getTime() + 354 * 86400000);
      $('hw-result').textContent = 'حولك الهجري ينتهي تقريباً في ' + end.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' (354 يوماً تقريباً، والتحقق بالتقويم الهجري في الموقع). عندها زكّ مالك إن بقي بالغاً النصاب.';
    });
  }
  // منبه ورد وعداد استغفار
  if ($('al-set')) {
    var timer = null;
    $('al-set').addEventListener('click', function () {
      clearInterval(timer);
      $('al-status').textContent = 'المنبه مضبوط على ' + $('al-time').value + ' ما دام الموقع مفتوحاً.';
      timer = setInterval(function () {
        var now = new Date();
        var hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
        if (hhmm === $('al-time').value) { window.RM.toast($('al-text').value); clearInterval(timer); }
      }, 20000);
    });
    var ist = store('rm_istighfar') || 0;
    function istPaint() { $('ist-count').textContent = ist; }
    $('ist-add').addEventListener('click', function () {
      ist++; store('rm_istighfar', ist); istPaint();
      if (ist >= (Number($('ist-goal').value) || 100)) window.RM.toast('بلغت هدف الاستغفار، تقبل الله');
      if (navigator.vibrate) navigator.vibrate(10);
    });
    $('ist-reset').addEventListener('click', function () { ist = 0; store('rm_istighfar', 0); istPaint(); });
    istPaint();
  }
  // استوديو البطاقات
  if ($('cs-canvas')) {
    function csDraw() {
      var c = $('cs-canvas'), x = c.getContext('2d'), W = c.width, H = c.height;
      var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1F3A'); g.addColorStop(1, '#12305E');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = '#C9A24B'; x.lineWidth = 6; x.strokeRect(36, 36, W - 72, H - 72);
      x.textAlign = 'center'; x.direction = 'rtl';
      var kind = $('cs-kind').value, text = $('cs-text').value.trim() ||
        (kind === 'verse' ? 'إِنَّ مَعَ الْعُسْرِ يُسْرًا — الشرح 6' : kind === 'sticker' ? 'سبحان الله وبحمده' : 'اللهم احفظ أحبابنا وبارك لهم');
      if (kind === 'qibla') {
        var ang = (Number($('cs-angle').value) || 0) * Math.PI / 180;
        x.strokeStyle = '#E7CE8C'; x.lineWidth = 8;
        x.beginPath(); x.arc(W / 2, H / 2 - 60, 300, 0, Math.PI * 2); x.stroke();
        x.fillStyle = '#FFFDF7'; x.font = 'bold 54px serif'; x.fillText('شمال', W / 2, H / 2 - 400);
        x.strokeStyle = '#C9A24B'; x.lineWidth = 16; x.beginPath();
        x.moveTo(W / 2, H / 2 - 60);
        x.lineTo(W / 2 + Math.sin(ang) * 270, H / 2 - 60 - Math.cos(ang) * 270); x.stroke();
        x.fillStyle = '#E7CE8C'; x.font = 'bold 64px serif';
        x.fillText('القبلة ' + Math.round(Number($('cs-angle').value) || 0) + '°', W / 2, H - 190);
      } else {
        x.fillStyle = '#E7CE8C'; x.beginPath(); x.arc(W / 2, 240, 66, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#0E2749'; x.beginPath(); x.arc(W / 2 + 36, 222, 57, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#FFFDF7'; x.font = 'bold 62px serif';
        var words = text.split(/\s+/), lines = [], line = '';
        words.forEach(function (w) { if ((line + ' ' + w).length > 22) { lines.push(line); line = w; } else line = line ? line + ' ' + w : w; });
        if (line) lines.push(line);
        lines.slice(0, 5).forEach(function (l, i) { x.fillText(l, W / 2, 470 + i * 100); });
      }
      x.fillStyle = '#B9C7DC'; x.font = '34px serif';
      x.fillText('إرث المسلم — نورٌ يهدي، وإرثٌ يبقى.', W / 2, H - 80);
      $('cs-download').href = c.toDataURL('image/png');
    }
    ['cs-kind', 'cs-text', 'cs-angle'].forEach(function (id) { $(id).addEventListener('input', csDraw); $(id).addEventListener('change', csDraw); });
    csDraw();
  }
  // مطبوعات
  if ($('pr-name')) {
    function pr() {
      var name = $('pr-name').value.trim() || '…………';
      $('pr-cert').textContent = 'شهادة ختمة: نشهد أن ' + name + ' أتم ختمة القرآن الكريم، تقبل الله منه وجعله نوراً له. — إرث المسلم';
      var t = h('table', { class: 'cal' }, h('tr', null, h('th', { text: 'الجزء' }), h('th', { text: 'التاريخ' }), h('th', { text: 'تم ✓' })));
      for (var i = 1; i <= 30; i++) t.appendChild(h('tr', null, h('td', { text: 'الجزء ' + i }), h('td', { text: '' }), h('td', { text: '☐' })));
      $('pr-table').textContent = ''; $('pr-table').appendChild(h('h2', { text: 'جدول حفظ/ختمة للطباعة وأنشطة أطفال: لوّن جزءاً كلما أتممته' })); $('pr-table').appendChild(t);
    }
    $('pr-name').addEventListener('input', pr); pr();
    $('pr-print').addEventListener('click', function () { window.print(); });
  }
  // عمر طفل ومناسبات
  if ($('ce-birth')) {
    $('ce-birth').addEventListener('change', function () {
      var b = new Date($('ce-birth').value + 'T00:00:00');
      if (isNaN(b)) return;
      var days = Math.floor((Date.now() - b.getTime()) / 86400000);
      var hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(b);
      $('ce-result').textContent = 'عمر طفلك ' + days + ' يوماً، نحو ' + Math.floor(days / 354) + ' سنة هجرية و' + Math.floor((days % 354) / 29.5) + ' شهراً، وُلد هجرياً في ' + hijri + ' تقريباً بحسب تقويم الجهاز.';
    });
    var ev = [['رمضان', 9, 1], ['عيد الفطر', 10, 1], ['يوم عرفة', 12, 9], ['عيد الأضحى', 12, 10], ['عاشوراء', 1, 10]];
    $('ce-events').appendChild(h('p', { class: 'small muted', text: 'العد التنازلي الدقيق للمناسبات في صفحتي رمضان والتقويم الهجري، والمناسبات الكبرى: ' + ev.map(function (e) { return e[0]; }).join('، ') + '.' }));
  }
  // قصص أطفال بصوت الجهاز
  if ($('ka-speak')) {
    $('ka-speak').addEventListener('click', function () {
      if (!('speechSynthesis' in window)) { $('ka-status').textContent = 'متصفحك لا يدعم القراءة الصوتية.'; return; }
      var u = new SpeechSynthesisUtterance('كان سيدنا يوسف صغيرا، ألقاه إخوته في البئر، فحفظه الله، ثم صار عزيز مصر، وعفا عن إخوته. العبرة: الصبر والعفو وحسن العاقبة.');
      u.lang = 'ar-SA'; u.rate = 0.85;
      var v = speechSynthesis.getVoices().filter(function (x) { return x.lang && x.lang.indexOf('ar') === 0; })[0];
      if (v) u.voice = v; else $('ka-status').textContent = 'لا صوت عربي على جهازك؛ قد لا تُقرأ القصة بالعربية.';
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    });
    $('ka-stop').addEventListener('click', function () { if ('speechSynthesis' in window) speechSynthesis.cancel(); });
  }
  // زخرفة أصلية
  if ($('or-canvas')) {
    var c = $('or-canvas'), x = c.getContext('2d'), W = c.width, H = c.height;
    x.fillStyle = '#0B1F3A'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#C9A24B';
    for (var r = 0; r < 6; r++) for (var col = 0; col < 6; col++) {
      x.save(); x.translate(90 + col * 180, 90 + r * 180); x.rotate(Math.PI / 4);
      x.lineWidth = 5; x.strokeRect(-62, -62, 124, 124);
      x.beginPath(); x.arc(0, 0, 34, 0, Math.PI * 2); x.stroke(); x.restore();
    }
    x.fillStyle = '#E7CE8C'; x.font = 'bold 58px serif'; x.textAlign = 'center';
    x.fillText('إرث المسلم', W / 2, H - 60);
    $('or-download').href = c.toDataURL('image/png');
  }
  // اختبار معلومات
  if ($('pq-box')) {
    var Q = [['أول سورة نزلت؟', ['الفاتحة', 'العلق', 'المدثر'], 1], ['أعظم آية في القرآن؟', ['آية الكرسي', 'خواتيم البقرة', 'أول الكهف'], 0], ['عدد أجزاء القرآن؟', ['20', '30', '40'], 1]];
    var idx = 0, score = 0;
    function pq() {
      var box = $('pq-box'); box.textContent = '';
      if (idx >= Q.length) { box.appendChild(h('p', { class: 'alert info', text: 'نتيجتك ' + score + ' من ' + Q.length + '. بارك الله فيك.' })); return; }
      box.appendChild(h('h2', { text: Q[idx][0] }));
      Q[idx][1].forEach(function (opt, i) {
        box.appendChild(h('p', null, h('button', { class: 'btn ghost', type: 'button', text: opt, onclick: function () {
          if (i === Q[idx][2]) score++; idx++; pq();
        } })));
      });
    }
    pq();
  }
  // أسئلة الزوار والنشرة
  function wireForm(formId, url, build, statusId) {
    var f = $(formId); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      fetch('/api/v1' + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(build()) })
        .then(function (r) { if (!r.ok) throw 0; $(statusId).textContent = 'وصل بنجاح، جزاك الله خيراً.'; f.reset(); })
        .catch(function () { $(statusId).textContent = 'تعذر الإرسال الآن؛ يعمل بعد نشر الموقع وقاعدة البيانات.'; });
    });
  }
  if ($('ask-text')) $('ask-text').addEventListener('input', function () { $('ask-count').textContent = $('ask-text').value.length + ' / 1500'; });
  wireForm('ask-form', '/ask-owner', function () { return { question: $('ask-text').value, contact: $('ask-contact').value, website: $('ask-website').value }; }, 'ask-status');
  wireForm('news-form', '/newsletter', function () { return { email: $('news-email').value, consent: $('news-consent').checked, website: $('news-website').value }; }, 'news-status');
  // أرشيف
  if ($('ar-search')) {
    var ARCH = [['تحديثات الموقع', '/updates.html'], ['المقالات الموثقة', '/articles.html'], ['أخبار المشروع', '/news.html'], ['هدف المشروع', '/goal.html']];
    function ar() {
      var q = $('ar-search').value.trim(), box = $('ar-list'); box.textContent = '';
      var normA = function (s) { return String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim(); };
      var nq = normA(q), found = 0;
      ARCH.forEach(function (a) {
        if (nq && normA(a[0]).indexOf(nq) === -1) return;
        found++;
        box.appendChild(h('article', { class: 'card' }, h('h2', { text: a[0] }),
          h('p', null, h('a', { class: 'btn gold', href: a[1], text: 'افتح' }))));
      });
      if (!found) box.appendChild(h('article', { class: 'card archive-empty' }, h('h2', { text: 'لا نتائج في الأرشيف' }), h('p', { text: 'لا شيء يطابق «' + q + '». جرّب كلمة أخرى أو امسح البحث لعرض كل الأرشيف.' }), h('p', null, h('button', { class: 'btn gold', type: 'button', text: 'عرض كل الأرشيف', onclick: function () { $('ar-search').value = ''; ar(); } }))));
    }
    $('ar-search').addEventListener('input', ar); ar();
  }
  // تثبيت تطبيق الويب
  if ($('pwa-install')) {
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e; $('pwa-install').hidden = false;
      $('pwa-status').textContent = 'متصفحك جاهز لتثبيت إرث المسلم تطبيقاً على شاشتك.';
    });
    $('pwa-install').addEventListener('click', function () { if (deferred) deferred.prompt(); });
  }

})();
