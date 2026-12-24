// صفحات 0.6.0: ختمة، متتبع، أدعية، سيرة، قصص أنبياء، تعليم، مسابقة، أسماء مواليد،
// عمر هجري، رمضان، أطفال، خطوط، تحديثات، خواطر وحكم. بيانات الزائر على جهازه فقط.
(function () {
  'use strict';
  var T = window.RMTools, h = window.RM.h;
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 2 }); }
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null'); localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    return null;
  }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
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

  // ---------- 1: خطة الختمة ----------
  if ($('k-days')) {
    var kState = store('rm_khatmah') || { days: 30, done: 0, start: todayKey() };
    function kDays() { return $('k-days').value === 'custom' ? Number($('k-custom').value) : Number($('k-days').value); }
    function kRender() {
      var days = kDays();
      $('k-custom').hidden = $('k-days').value !== 'custom';
      $('k-custom-label').hidden = $('k-days').value !== 'custom';
      var plan;
      try { plan = T.khatmahPlan(days, Number($('k-done').value) || 0); }
      catch (e) { $('k-plan').textContent = 'أدخل مدة صحيحة بالأيام.'; return; }
      kState = { days: days, done: plan.donePages, start: kState.start || todayKey() };
      store('rm_khatmah', kState);
      var finish = new Date(); finish.setDate(finish.getDate() + plan.daysLeftAtPace);
      $('k-plan').textContent = '';
      $('k-plan').appendChild(h('div', { class: 'alert info' },
        h('p', { text: 'وردك اليومي: نحو ' + fmt(Math.ceil(plan.pagesPerDay)) + ' صفحة (' + fmt(plan.juzPerDay) + ' جزء) لمدة ' + plan.days + ' يوماً.' }),
        h('p', { text: plan.remainingPages === 0 ? 'أتممت الختمة، تقبل الله منك.' :
          'قرأت ' + plan.donePages + ' من ' + plan.totalPages + ' صفحة (' + fmt(plan.percent) + '%). بقي ' + plan.remainingPages +
          ' صفحة، وبنفس الوتيرة تنتهي بعد نحو ' + plan.daysLeftAtPace + ' يوماً (' +
          finish.toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' }) + ').' })));
      $('k-bar').style.width = plan.percent + '%';
      $('k-bar-wrap').setAttribute('aria-valuenow', Math.round(plan.percent));
      $('k-status').textContent = 'بدأت خطتك في ' + kState.start + '، وتقدمك محفوظ على هذا الجهاز فقط.';
    }
    if ([7, 15, 30, 60, 90].indexOf(kState.days) >= 0) $('k-days').value = String(kState.days);
    else { $('k-days').value = 'custom'; $('k-custom').value = kState.days; }
    $('k-done').value = kState.done || 0;
    ['k-days', 'k-custom', 'k-done'].forEach(function (id) { $(id).addEventListener('input', kRender); $(id).addEventListener('change', kRender); });
    $('k-add').addEventListener('click', function () {
      var plan = T.khatmahPlan(kDays(), Number($('k-done').value) || 0);
      $('k-done').value = Math.min(604, plan.donePages + Math.ceil(plan.pagesPerDay));
      kRender(); window.RM.toast('أحسنت، سُجل ورد اليوم');
    });
    $('k-reset').addEventListener('click', function () {
      kState = { days: kDays(), done: 0, start: todayKey() }; $('k-done').value = 0; kRender();
    });
    kRender();
  }

  // ---------- 2: متتبع الصلوات والصيام ----------
  if ($('tr-prayers')) {
    var PRAYERS = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
    var tr = store('rm_tracker') || {};
    var tk = todayKey();
    tr[tk] = tr[tk] || { prayers: [false, false, false, false, false], fast: false };
    $('tr-date').textContent = 'اليوم: ' + new Date().toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var dow = new Date().getDay();
    $('tr-fast-note').textContent = (dow === 1 || dow === 4) ? 'اليوم ' + (dow === 1 ? 'الاثنين' : 'الخميس') + '، من أيام صيام النبي ﷺ.' : 'صيام الاثنين والخميس سنة، ولك صيام أي يوم تطوعاً.';
    function trRender() {
      var box = $('tr-prayers'); box.textContent = '';
      PRAYERS.forEach(function (name, i) {
        var cb = h('input', { type: 'checkbox' }); cb.checked = !!tr[tk].prayers[i];
        cb.addEventListener('change', function () { tr[tk].prayers[i] = cb.checked; store('rm_tracker', tr); trRender(); });
        box.appendChild(h('label', { class: 'check tracker-item' + (cb.checked ? ' done' : '') }, cb, ' صلاة ' + name));
      });
      $('tr-fast').checked = !!tr[tk].fast;
      var doneCount = tr[tk].prayers.filter(Boolean).length;
      var fullDays = Object.keys(tr).filter(function (k) { return tr[k].prayers && tr[k].prayers.every(Boolean); }).length;
      var fastDays = Object.keys(tr).filter(function (k) { return tr[k].fast; }).length;
      $('tr-summary').textContent = 'صليت اليوم ' + doneCount + ' من 5 صلوات. أيام أتممت فيها الصلوات الخمس: ' + fullDays + '، وأيام صيام سجلتها: ' + fastDays + '.';
      var week = $('tr-week'); week.textContent = '';
      for (var i = 6; i >= 0; i--) {
        var d = new Date(); d.setDate(d.getDate() - i);
        var rec = tr[todayKey(d)];
        var c = rec ? rec.prayers.filter(Boolean).length : 0;
        week.appendChild(h('p', { class: 'small' },
          d.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'numeric' }) + ': ' +
          c + '/5 صلوات' + (rec && rec.fast ? ' · صائم' : '')));
      }
    }
    $('tr-fast').addEventListener('change', function () { tr[tk].fast = this.checked; store('rm_tracker', tr); trRender(); });
    trRender();
  }

  // ---------- 3: أدعية مصنفة ----------
  if ($('duas-list')) {
    var DUAS = {
      'المغفرة والتوبة': [
        ['رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ', 'سورة الأعراف — الآية 23'],
        ['اللهم إنك عفو تحب العفو فاعفُ عني', 'رواه الترمذي وقال: حسن صحيح'],
        ['رب اغفر لي وتب عليّ، إنك أنت التواب الرحيم', 'رواه أبو داود والترمذي وقال: حسن صحيح']
      ],
      'الرزق والفرج': [
        ['اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك', 'رواه الترمذي وقال: حسن'],
        ['رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ', 'سورة القصص — الآية 24'],
        ['اللهم إني أعوذ بك من الهم والحزن، والعجز والكسل، والبخل والجبن، وضَلَع الدَّين، وغلبة الرجال', 'رواه البخاري']
      ],
      'الوالدين والأهل': [
        ['رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', 'سورة الإسراء — الآية 24'],
        ['رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا', 'سورة الفرقان — الآية 74']
      ],
      'العلم والهداية': [
        ['وَقُل رَّبِّ زِدْنِي عِلْمًا', 'سورة طه — الآية 114'],
        ['اللهم إني أسألك علماً نافعاً، ورزقاً طيباً، وعملاً متقبلاً', 'رواه ابن ماجه'],
        ['يا مقلب القلوب ثبت قلبي على دينك', 'رواه الترمذي وقال: حسن']
      ],
      'الدنيا والآخرة': [
        ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'سورة البقرة — الآية 201'],
        ['اللهم إني أسألك العفو والعافية في الدنيا والآخرة', 'رواه أبو داود وابن ماجه']
      ]
    };
    var tabs = $('duas-tabs'), list = $('duas-list');
    function renderDuas(cat) {
      list.textContent = '';
      DUAS[cat].forEach(function (d) {
        list.appendChild(h('article', { class: 'card dhikr' },
          h('p', { class: 'dhikr-text', text: d[0] }),
          h('p', { class: 'small muted', text: d[1] }),
          shareRow(d[0], d[1], 'دعاء — ' + cat)));
      });
      Array.prototype.forEach.call(tabs.children, function (b) {
        var on = b.getAttribute('data-cat') === cat;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.className = 'btn ' + (on ? 'gold' : 'ghost');
      });
    }
    Object.keys(DUAS).forEach(function (cat) {
      tabs.appendChild(h('button', { class: 'btn ghost', type: 'button', 'data-cat': cat, text: cat,
        onclick: function () { renderDuas(cat); } }));
    });
    renderDuas(Object.keys(DUAS)[0]);
    window.RMDuas = DUAS;
  }

  // ---------- 4: سيرة مختصرة ----------
  if ($('seerah-list')) {
    var SEERAH = [
      ['عام الفيل (نحو 571م)', 'المولد', 'وُلد النبي محمد ﷺ في مكة عام الفيل، يتيم الأب، ونشأ في بني سعد ثم في كنف جده عبد المطلب ثم عمه أبي طالب.'],
      ['قبل البعثة', 'الشباب والأمانة', 'عُرف ﷺ بالصادق الأمين، وتزوج خديجة رضي الله عنها، وشارك في حلف الفضول، وحكّمته قريش في وضع الحجر الأسود فحقن الدماء.'],
      ['13 قبل الهجرة (610م)', 'بدء الوحي', 'نزل عليه الوحي في غار حراء بأول سورة العلق، وآمنت به خديجة وأبو بكر وعلي وزيد رضي الله عنهم.'],
      ['10-13 قبل الهجرة', 'الدعوة والصبر', 'دعا ﷺ في مكة سراً ثم جهراً، وصبر أصحابه على الأذى، وكانت الهجرة إلى الحبشة، ثم عام الحزن، ثم رحلة الطائف والإسراء والمعراج.'],
      ['1 هـ (622م)', 'الهجرة إلى المدينة', 'هاجر ﷺ مع أبي بكر إلى المدينة المنورة، فبنى المسجد النبوي، وآخى بين المهاجرين والأنصار، وكتب صحيفة المدينة.'],
      ['2 هـ', 'غزوة بدر', 'أول معركة كبرى، نصر الله فيها المسلمين وهم قلة، وذكرها القرآن في سورة الأنفال.'],
      ['3 هـ', 'غزوة أحد', 'ابتلاء للمسلمين بعد مخالفة الرماة أمر النبي ﷺ، وذكرها القرآن في سورة آل عمران.'],
      ['5 هـ', 'غزوة الخندق', 'حفر المسلمون الخندق حول المدينة بمشورة سلمان الفارسي، ورد الله الأحزاب، وذكرها القرآن في سورة الأحزاب.'],
      ['6 هـ', 'صلح الحديبية', 'عقد ﷺ صلحاً مع قريش سماه القرآن فتحاً مبيناً (سورة الفتح)، فانتشرت الدعوة في أجواء السلم.'],
      ['8 هـ', 'فتح مكة', 'دخل ﷺ مكة فاتحاً بعفو عام: «اذهبوا فأنتم الطلقاء»، وطهر الكعبة من الأصنام.'],
      ['10 هـ', 'حجة الوداع', 'حج ﷺ بالناس وخطب خطبة الوداع مؤكداً حرمة الدماء والأموال وحقوق النساء، ونزل قوله تعالى: ﴿الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ﴾ (المائدة 3).'],
      ['11 هـ (632م)', 'الوفاة', 'توفي ﷺ في المدينة ودُفن في حجرة عائشة رضي الله عنها، وبايع المسلمون أبا بكر الصديق خليفة له.']
    ];
    var sl = $('seerah-list');
    SEERAH.forEach(function (e) {
      sl.appendChild(h('article', { class: 'card timeline-item' },
        h('p', { class: 'small muted', text: e[0] }),
        h('h2', { text: e[1] }), h('p', { text: e[2] })));
    });
  }

  // ---------- 5: قصص الأنبياء ----------
  if ($('prophets-list')) {
    var PROPHETS = [
      ['آدم عليه السلام', 'خلقه الله بيده وعلّمه الأسماء، وأسجد له الملائكة، ثم أهبط إلى الأرض بعد أكله من الشجرة وتاب فتاب الله عليه.', 'سورة البقرة 30-38، وسورة الأعراف 11-25'],
      ['نوح عليه السلام', 'دعا قومه إلى التوحيد ألف سنة إلا خمسين عاماً، فكذبوه، فصنع الفلك بأمر الله ونجا ومن آمن معه من الطوفان.', 'سورة هود 25-49، وسورة نوح'],
      ['إبراهيم عليه السلام', 'حاجّ قومه في عبادة الأصنام وكسرها، وأُلقي في النار فكانت برداً وسلاماً، وبنى مع إسماعيل قواعد الكعبة، وابتلاه الله بذبح ابنه ففداه بذبح عظيم.', 'سورة الأنبياء 51-73، وسورة الصافات 83-113'],
      ['يوسف عليه السلام', 'رأى رؤيا النجوم، وأُلقي في الجب، وبيع بمصر، وسُجن ظلماً، ثم مكّنه الله في الأرض فعفا عن إخوته.', 'سورة يوسف كاملة'],
      ['موسى عليه السلام', 'كلّمه الله تكليماً، وأرسله إلى فرعون بالآيات، فنجّى الله بني إسرائيل من البحر وأغرق فرعون، وأنزل عليه التوراة.', 'سورة طه، وسورة القصص، وسورة الأعراف 103-162'],
      ['عيسى عليه السلام', 'وُلد من مريم البتول بمعجزة، وتكلم في المهد، وأيّده الله بالبينات، ورفعه الله إليه ولم يُقتل ولم يُصلب.', 'سورة آل عمران 45-59، وسورة مريم 16-36'],
      ['محمد ﷺ', 'خاتم النبيين، أرسله الله رحمة للعالمين بالقرآن، فدعا إلى التوحيد وصبر وهاجر وجاهد حتى أتم الله به الدين.', 'سورة الأحزاب 40، وسورة الأنبياء 107، وصفحة السيرة المختصرة']
    ];
    var pl = $('prophets-list');
    PROPHETS.forEach(function (p) {
      pl.appendChild(h('article', { class: 'card' }, h('h2', { text: p[0] }),
        h('p', { text: p[1] }), h('p', { class: 'small muted', text: 'اقرأ القصة في: ' + p[2] })));
    });
  }

  // ---------- 6: تعليم الوضوء والصلاة ----------
  if ($('learn-list')) {
    function icon(kind) {
      var paths = {
        hand: 'M24 6v22M14 16c0 10 4 16 10 16s10-6 10-16M10 40h28',
        mouth: 'M10 24c6-7 22-7 28 0-6 7-22 7-28 0Z',
        nose: 'M24 8v18l-6 10h14',
        face: 'M24 6a16 16 0 1 0 0 32 16 16 0 0 0 0-32ZM17 20h.1M31 20h.1M17 30c4 3 10 3 14 0',
        arm: 'M12 38L30 14l6 6-16 20M12 38l-3 5',
        head: 'M14 34a12 12 0 0 1 20 0M10 40h28',
        ear: 'M28 10a10 12 0 1 1-8 18c4 2 4 6 0 9',
        foot: 'M16 8v20l16 8H14M16 28h12',
        stand: 'M24 6v14M14 14h20M24 20l-8 20M24 20l8 20',
        bow: 'M10 18h24l6 12M16 18l-4 22M28 30l6 10',
        prostrate: 'M8 38h32M14 38c2-10 10-16 20-16l6 8M20 38l-4-8',
        sit: 'M24 8v16M12 38h26M24 24l12 8M14 38l10-8',
        salam: 'M24 8a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM10 42c2-8 26-8 28 0'
      };
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 48 48'); svg.setAttribute('class', 'learn-icon'); svg.setAttribute('aria-hidden', 'true');
      var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', paths[kind] || paths.hand);
      path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2.6'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(path);
      return svg;
    }
    var LEARN = {
      wudu: [
        ['hand', 'النية وغسل الكفين', 'انوِ الوضوء وقل بسم الله، واغسل كفيك ثلاث مرات.', 'حديث عثمان بن عفان في صفة الوضوء — متفق عليه'],
        ['mouth', 'المضمضة', 'تمضمض ثلاث مرات، أي أدخل الماء في فمك وحرّكه ثم أخرجه.', 'متفق عليه'],
        ['nose', 'الاستنشاق والاستنثار', 'استنشق الماء بأنفك ثم استنثره ثلاث مرات.', 'متفق عليه'],
        ['face', 'غسل الوجه', 'اغسل وجهك كاملاً ثلاث مرات من منبت الشعر إلى الذقن ومن الأذن إلى الأذن.', 'سورة المائدة — الآية 6، ومتفق عليه'],
        ['arm', 'غسل اليدين إلى المرفقين', 'اغسل يدك اليمنى إلى المرفق ثلاثاً، ثم اليسرى كذلك.', 'سورة المائدة — الآية 6'],
        ['head', 'مسح الرأس', 'امسح رأسك مرة واحدة بيدين مبللتين من مقدمه إلى مؤخره ثم ردهما.', 'متفق عليه'],
        ['ear', 'مسح الأذنين', 'امسح أذنيك ظاهرهما وباطنهما بماء الرأس نفسه.', 'رواه أبو داود والترمذي'],
        ['foot', 'غسل الرجلين إلى الكعبين', 'اغسل رجلك اليمنى إلى الكعب ثلاثاً ثم اليسرى، وخلّل بين الأصابع.', 'سورة المائدة — الآية 6، ومتفق عليه']
      ],
      prayer: [
        ['stand', 'تكبيرة الإحرام والقيام', 'استقبل القبلة وقل: الله أكبر، ثم اقرأ الفاتحة وما تيسر من القرآن في كل ركعة.', 'رواه البخاري ومسلم'],
        ['bow', 'الركوع', 'اركع واضعاً كفيك على ركبتيك وقل: سبحان ربي العظيم، ثلاثاً أو أكثر.', 'رواه مسلم'],
        ['stand', 'الرفع من الركوع', 'ارفع قائلاً: سمع الله لمن حمده، ثم: ربنا ولك الحمد.', 'متفق عليه'],
        ['prostrate', 'السجود', 'اسجد على سبعة أعضاء وقل: سبحان ربي الأعلى، ثلاثاً أو أكثر، ثم اجلس وادعُ، ثم اسجد ثانية.', 'متفق عليه'],
        ['sit', 'التشهد', 'في الجلوس الأخير اقرأ التحيات والصلاة الإبراهيمية وادعُ بما شئت.', 'رواه البخاري ومسلم'],
        ['salam', 'التسليم', 'سلّم عن يمينك ثم عن يسارك: السلام عليكم ورحمة الله، وبذلك تنتهي الصلاة.', 'رواه مسلم']
      ]
    };
    function renderLearn(key) {
      var box = $('learn-list'); box.textContent = '';
      LEARN[key].forEach(function (s, i) {
        box.appendChild(h('article', { class: 'card learn-card' },
          h('span', { class: 'svc-ic' }, icon(s[0])),
          h('h2', { text: (i + 1) + '. ' + s[1] }),
          h('p', { text: s[2] }),
          h('p', { class: 'small muted', text: 'المصدر: ' + s[3] })));
      });
    }
    document.querySelectorAll('[data-learn-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-learn-tab]').forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          x.className = 'btn ' + (x === b ? 'gold' : 'ghost');
        });
        renderLearn(b.getAttribute('data-learn-tab'));
      });
    });
    renderLearn('wudu');
  }

  // ---------- 7: مسابقة يومية ----------
  if ($('quiz-q')) {
    var QUIZ = [
      ['ما أول سورة نزلت من القرآن؟', ['الفاتحة', 'العلق', 'المدثر'], 1, 'أول ما نزل: ﴿اقْرَأْ بِاسْمِ رَبِّكَ﴾ من سورة العلق — متفق عليه في حديث بدء الوحي'],
      ['كم عدد أجزاء القرآن الكريم؟', ['30 جزءاً', '40 جزءاً', '60 جزءاً'], 0, 'المصحف مقسم إلى 30 جزءاً في طبعة مجمع الملك فهد'],
      ['ما أطول سورة في القرآن؟', ['آل عمران', 'البقرة', 'النساء'], 1, 'سورة البقرة 286 آية، أطول سور القرآن'],
      ['في أي شهر يصوم المسلمون؟', ['شعبان', 'رمضان', 'محرم'], 1, 'سورة البقرة — الآية 185'],
      ['ما قبلة المسلمين في الصلاة؟', ['المسجد الأقصى', 'الكعبة المشرفة', 'المسجد النبوي'], 1, 'سورة البقرة — الآية 144'],
      ['من أول من آمن من النساء؟', ['عائشة رضي الله عنها', 'خديجة رضي الله عنها', 'فاطمة رضي الله عنها'], 1, 'سيرة ابن هشام، وحديث بدء الوحي متفق عليه'],
      ['كم عدد الصلوات المفروضة في اليوم؟', ['ثلاث', 'خمس', 'سبع'], 1, 'حديث المعراج — متفق عليه'],
      ['ما نصاب زكاة المال بالذهب؟', ['50 غراماً', '85 غراماً', '100 غرام'], 1, 'دار الإفتاء المصرية — فتوى 7506'],
      ['أي سورة تسمى قلب القرآن؟', ['يس', 'الكهف', 'الملك'], 0, 'رواه الترمذي: «إن لكل شيء قلباً، وقلب القرآن يس»'],
      ['في أي عام كانت غزوة بدر؟', ['الأولى للهجرة', 'الثانية للهجرة', 'الخامسة للهجرة'], 1, 'سيرة ابن هشام، وسورة الأنفال'],
      ['ما أول مسجد أسس على التقوى؟', ['المسجد النبوي', 'مسجد قباء', 'المسجد الحرام'], 1, 'سورة التوبة — الآية 108، وتفسيرها عند ابن كثير'],
      ['كم مرة ذكرت البسملة في سورة النمل؟', ['مرة واحدة في أولها فقط', 'في أولها وداخلها في كتاب سليمان', 'لم تذكر'], 1, 'سورة النمل — الآية 30'],
      ['من النبي الذي ابتلعه الحوت؟', ['يونس عليه السلام', 'أيوب عليه السلام', 'هود عليه السلام'], 0, 'سورة الصافات 139-148'],
      ['ما زكاة الفطر مقداراً؟', ['نصف صاع', 'صاع من طعام', 'صاعان'], 1, 'حديث ابن عمر — متفق عليه']
    ];
    var qState = store('rm_quiz') || { points: 0, streak: 0, lastDay: '', lastCorrect: false };
    var dNow = new Date();
    var dayIdx = Math.floor(Date.UTC(dNow.getFullYear(), dNow.getMonth(), dNow.getDate()) / 864e5);
    var q = QUIZ[((dayIdx % QUIZ.length) + QUIZ.length) % QUIZ.length];
    var answeredToday = qState.lastDay === todayKey();
    $('quiz-meta').textContent = 'سؤال اليوم — ' + dNow.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' });
    $('quiz-q').textContent = q[0];
    function qScore() {
      $('quiz-score').textContent = 'نقاطك: ' + qState.points + ' · سلسلة أيام متتالية: ' + qState.streak + ' (محفوظة على جهازك)';
    }
    var opts = $('quiz-options');
    q[1].forEach(function (opt, i) {
      var b = h('button', { class: 'btn ghost quiz-opt', type: 'button', text: opt });
      if (answeredToday) b.disabled = true;
      b.addEventListener('click', function () {
        var correct = i === q[2];
        var yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
        qState.streak = qState.lastDay === todayKey(yesterday) ? qState.streak + 1 : 1;
        qState.lastDay = todayKey(); qState.lastCorrect = correct;
        if (correct) qState.points += 10;
        store('rm_quiz', qState);
        Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; });
        $('quiz-result').textContent = '';
        $('quiz-result').appendChild(h('div', { class: 'alert ' + (correct ? 'info' : 'warning') },
          h('p', { text: correct ? 'أحسنت، إجابة صحيحة (+10 نقاط).' : 'الإجابة الصحيحة: ' + q[1][q[2]] + '.' }),
          h('p', { class: 'small', text: 'المصدر: ' + q[3] })));
        qScore();
      });
      opts.appendChild(b);
    });
    if (answeredToday) {
      $('quiz-result').appendChild(h('div', { class: 'alert info' },
        h('p', { text: 'أجبت عن سؤال اليوم' + (qState.lastCorrect ? ' إجابة صحيحة.' : '. الإجابة الصحيحة: ' + q[1][q[2]] + '.') + ' عد غداً لسؤال جديد.' }),
        h('p', { class: 'small', text: 'المصدر: ' + q[3] })));
    }
    qScore();
    window.RMQuiz = QUIZ;
  }

  // ---------- 8: أسماء مواليد ----------
  if ($('bn-grid')) {
    var BABY = [
      ['محمد', 'm', 'المحمود كثيراً، اسم النبي ﷺ'], ['أحمد', 'm', 'أكثر الناس حمداً لله، من أسماء النبي ﷺ (الصف 6)'],
      ['يوسف', 'm', 'اسم نبي الله يوسف عليه السلام، سورة كاملة باسمه'], ['إبراهيم', 'm', 'أبو الأنبياء عليه السلام'],
      ['عمر', 'm', 'اسم الخليفة عمر بن الخطاب رضي الله عنه، من العمر والبقاء'], ['علي', 'm', 'الرفيع الشريف، اسم علي بن أبي طالب رضي الله عنه'],
      ['خالد', 'm', 'الباقي الدائم، اسم خالد بن الوليد رضي الله عنه'], ['بلال', 'm', 'اسم مؤذن النبي ﷺ بلال بن رباح رضي الله عنه'],
      ['حمزة', 'm', 'الأسد، اسم عم النبي ﷺ حمزة بن عبد المطلب رضي الله عنه'], ['زيد', 'm', 'النماء والزيادة، اسم زيد بن حارثة رضي الله عنه (الأحزاب 37)'],
      ['سالم', 'm', 'الناجي السليم من العيوب'], ['نور', 'm', 'الضياء والهدى (النور 35)'],
      ['آدم', 'm', 'أبو البشر عليه السلام'], ['يحيى', 'm', 'اسم نبي الله يحيى عليه السلام (مريم 7)'],
      ['إلياس', 'm', 'اسم نبي الله إلياس عليه السلام (الصافات 123)'], ['سليمان', 'm', 'اسم نبي الله سليمان عليه السلام'],
      ['مريم', 'f', 'اسم أم عيسى عليه السلام، سورة كاملة باسمها'], ['فاطمة', 'f', 'اسم بنت النبي ﷺ رضي الله عنها'],
      ['خديجة', 'f', 'اسم زوج النبي ﷺ الأولى رضي الله عنها'], ['عائشة', 'f', 'اسم زوج النبي ﷺ رضي الله عنها، من العيش'],
      ['آسية', 'f', 'اسم امرأة فرعون المؤمنة (التحريم 11)'], ['هاجر', 'f', 'اسم أم إسماعيل عليه السلام'],
      ['زينب', 'f', 'اسم بنت النبي ﷺ وزوجه رضي الله عنهما، وشجر حسن المنظر'], ['حفصة', 'f', 'اسم زوج النبي ﷺ رضي الله عنها'],
      ['رقية', 'f', 'اسم بنت النبي ﷺ رضي الله عنها، من الرقي والعلو'], ['أم كلثوم', 'f', 'اسم بنت النبي ﷺ رضي الله عنها'],
      ['سارة', 'f', 'اسم زوج إبراهيم عليه السلام، من السرور'], ['ليلى', 'f', 'من الليل، اسم عربي معروف'],
      ['نور', 'f', 'الضياء والهدى (النور 35)'], ['هدى', 'f', 'الرشاد والدلالة على الحق'],
      ['رحمة', 'f', 'الرقة والإحسان (الأنبياء 107)'], ['جنة', 'f', 'البستان والدار الآخرة للمؤمنين'],
      ['سلمى', 'f', 'السليمة الناجية'], ['ريم', 'f', 'الظبي الأبيض'],
      ['دانة', 'f', 'اللؤلؤة الكبيرة'], ['لينا', 'f', 'النخلة الصغيرة (الحشر 5)'],
      ['تالا', 'f', 'النخلة الصغيرة عند أهل اللغة'], ['جنى', 'f', 'ما يُجنى من الثمر (الرحمن 54)']
    ];
    var bnGender = 'all';
    function renderBaby() {
      var q = $('bn-search').value.trim();
      var grid = $('bn-grid'); grid.textContent = '';
      BABY.forEach(function (n) {
        if (bnGender !== 'all' && n[1] !== bnGender) return;
        if (q && n[0].indexOf(q) !== 0 && n[0].indexOf(q) === -1) return;
        grid.appendChild(h('article', { class: 'card name-card' },
          h('h3', { class: 'name-title', text: n[0] }),
          h('p', { class: 'small muted', text: n[1] === 'm' ? 'ذكر' : 'أنثى' }),
          h('p', { class: 'small', text: n[2] })));
      });
      if (!grid.children.length) grid.appendChild(h('p', { class: 'muted', text: 'لا أسماء مطابقة.' }));
    }
    $('bn-search').addEventListener('input', renderBaby);
    document.querySelectorAll('[data-bn-gender]').forEach(function (b) {
      b.addEventListener('click', function () {
        bnGender = b.getAttribute('data-bn-gender');
        document.querySelectorAll('[data-bn-gender]').forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          x.className = 'btn ' + (x === b ? 'gold' : 'ghost');
        });
        renderBaby();
      });
    });
    renderBaby();
    window.RMBaby = BABY;
  }

  // ---------- 9: العمر بالهجري ----------
  if ($('age-calc')) {
    $('age-calc').addEventListener('click', function () {
      var v = $('age-birth').value;
      var out = $('age-result'); out.textContent = '';
      if (!v) { out.appendChild(h('div', { class: 'alert warning' }, h('p', { text: 'اختر تاريخ ميلادك أولاً.' }))); return; }
      var p = v.split('-').map(Number), now = new Date();
      try {
        var r = T.hijriAge({ year: p[0], month: p[1], day: p[2] },
          { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
        var lines = [
          'تاريخ ميلادك بالهجري: ' + r.hijriBirth.day + ' ' + r.hijriBirth.monthName + ' ' + r.hijriBirth.year + ' هـ.',
          'عمرك اليوم بالهجري: ' + r.years + ' سنة و' + r.months + ' شهراً و' + r.daysPart + ' يوماً تقريباً.',
          'مجموع أيام عمرك: ' + r.totalDays.toLocaleString('ar-EG') + ' يوماً.',
          'اليوم بالهجري: ' + r.hijriToday.day + ' ' + r.hijriToday.monthName + ' ' + r.hijriToday.year + ' هـ (تقويم أم القرى).'
        ];
        var txt = 'عمري بالهجري\n' + lines.join('\n') + '\n— من موقع إرث المسلم';
        out.appendChild(h('div', { class: 'alert info' },
          lines.map(function (l) { return h('p', { text: l }); }),
          h('p', { class: 'share-row' },
            h('button', { class: 'btn sm ghost', type: 'button', text: 'نسخ النتيجة', onclick: function () { window.RM.copy(txt); } }),
            h('a', { class: 'btn sm ghost', href: 'https://wa.me/?text=' + encodeURIComponent(txt), target: '_blank', rel: 'noopener noreferrer', text: 'مشاركة واتساب' }))));
      } catch (e) {
        out.appendChild(h('div', { class: 'alert warning' }, h('p', { text: 'تاريخ غير صالح أو في المستقبل.' })));
      }
    });
  }

  // ---------- 10: إمساكية رمضان ----------
  if ($('ram-table')) {
    var RAM_CITIES = [
      ['صنعاء، اليمن', 15.3694, 44.1910, 3, 'yemen'], ['عدن، اليمن', 12.7855, 45.0187, 3, 'yemen'],
      ['تعز، اليمن', 13.5789, 44.0219, 3, 'yemen'], ['الحديدة، اليمن', 14.7979, 42.9545, 3, 'yemen'],
      ['إب، اليمن', 13.9667, 44.1833, 3, 'yemen'], ['المكلا، اليمن', 14.5425, 49.1243, 3, 'yemen'],
      ['مكة المكرمة', 21.4266, 39.8256, 3, 'ummalqura'], ['المدينة المنورة', 24.4672, 39.6111, 3, 'ummalqura'],
      ['الرياض', 24.7136, 46.6753, 3, 'ummalqura'], ['القاهرة', 30.0444, 31.2357, 2, 'egypt'],
      ['عمّان', 31.9454, 35.9284, 3, 'mwl'], ['القدس', 31.7683, 35.2137, 2, 'mwl'],
      ['بغداد', 33.3152, 44.3661, 3, 'mwl'], ['دمشق', 33.5138, 36.2765, 3, 'mwl'],
      ['الدوحة', 25.2854, 51.5310, 3, 'ummalqura'], ['دبي', 25.2048, 55.2708, 4, 'dubai'],
      ['الكويت', 29.3759, 47.9774, 3, 'ummalqura'], ['مسقط', 23.5880, 58.3829, 4, 'mwl']
    ];
    var ramSel = $('ram-city');
    RAM_CITIES.forEach(function (c, i) { ramSel.appendChild(h('option', { value: i, text: c[0] })); });
    try {
      var savedP = store('rm_prayer');
      if (savedP && savedP.city) {
        var rIdx = RAM_CITIES.findIndex(function (c) { return c[0] === savedP.city; });
        if (rIdx >= 0) ramSel.value = String(rIdx);
      }
    } catch (e) {}
    function nextRamadan() {
      var now = new Date();
      var hToday = T.gregorianToHijri(now.getFullYear(), now.getMonth() + 1, now.getDate());
      var year = hToday.month < 9 ? hToday.year : (hToday.month === 9 ? hToday.year : hToday.year + 1);
      var start = T.hijriToGregorian(year, 9, 1);
      var startDate = new Date(start.year, start.month - 1, start.day);
      if (hToday.month > 9 || (hToday.month === 9 && startDate < new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30))) {
        year++; start = T.hijriToGregorian(year, 9, 1); startDate = new Date(start.year, start.month - 1, start.day);
      }
      return { year: year, start: start, startDate: startDate, inRamadan: hToday.month === 9 && hToday.year === year };
    }
    function renderRamadan() {
      var ram = nextRamadan();
      var now = new Date();
      var diffDays = Math.ceil((ram.startDate - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
      $('ram-count').textContent = ram.inRamadan ? 'نحن في رمضان، تقبل الله صيامكم' :
        'بقي نحو ' + diffDays + ' يوماً على رمضان ' + ram.year + ' هـ';
      $('ram-src').textContent = 'يبدأ حسابياً بتقويم أم القرى: ' +
        ram.startDate.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
        ' — والبداية الشرعية برؤية الهلال.';
      var city = RAM_CITIES[Number(ramSel.value)];
      var month = T.hijriMonth(ram.year, 9);
      var table = $('ram-table'); table.textContent = '';
      table.appendChild(h('tr', {}, ['رمضان', 'الميلادي', 'الإمساك', 'الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب (الفطر)', 'العشاء']
        .map(function (x) { return h('th', { text: x }); })));
      month.days.forEach(function (d) {
        var g = d.gregorian;
        var r = T.prayerTimes({ lat: city[1], lng: city[2], tzOffset: city[3], method: city[4],
          date: new Date(g.year, g.month - 1, g.day) });
        var imsak = r.fajr == null ? null : r.fajr - 10 / 60;
        table.appendChild(h('tr', {}, [
          h('td', {}, h('b', { text: d.day })),
          h('td', { text: g.day + '/' + g.month }),
          h('td', { text: T.formatTime(imsak) }), h('td', { text: T.formatTime(r.fajr) }),
          h('td', { text: T.formatTime(r.sunrise) }), h('td', { text: T.formatTime(r.dhuhr) }),
          h('td', { text: T.formatTime(r.asr) }), h('td', {}, h('b', { text: T.formatTime(r.maghrib) })),
          h('td', { text: T.formatTime(r.isha) })
        ]));
      });
    }
    ramSel.addEventListener('change', renderRamadan);
    renderRamadan();
  }

  // ---------- 11: ركن الأطفال ----------
  if ($('kids-adhkar')) {
    var KIDS_ADHKAR = [
      ['بسم الله', 'أقولها قبل الأكل والشرب وكل عمل — قال ﷺ: «يا غلام، سمِّ الله، وكل بيمينك» متفق عليه'],
      ['الحمد لله', 'أقولها بعد الأكل وعند النعمة — رواه مسلم: «والحمد لله تملأ الميزان»'],
      ['سبحان الله', 'أسبّح الله العظيم — متفق عليه'],
      ['الله أكبر', 'الله أكبر من كل شيء — رواه مسلم'],
      ['أستغفر الله', 'أطلب مغفرة الله — رواه البخاري'],
      ['اللهم صلِّ على محمد', 'أصلي على النبي ﷺ — رواه مسلم']
    ];
    var ka = $('kids-adhkar');
    KIDS_ADHKAR.forEach(function (d) {
      var count = 0;
      var btn = h('button', { class: 'btn gold dhikr-count', type: 'button', text: '0 / 10' });
      btn.addEventListener('click', function () {
        if (count >= 10) return;
        count++; btn.textContent = count >= 10 ? 'أحسنت ✓' : count + ' / 10';
        if (navigator.vibrate) navigator.vibrate(15);
      });
      ka.appendChild(h('article', { class: 'card dhikr' },
        h('p', { class: 'dhikr-text', text: d[0] }),
        h('p', { class: 'small muted', text: d[1] }),
        h('p', { class: 'row' }, btn, h('span', { class: 'small muted', text: 'اضغط كل مرة تقولها' }))));
    });
    var KIDS_STORIES = [
      ['سفينة نوح عليه السلام', 'دعا نوح قومه زمناً طويلاً إلى عبادة الله وحده، فلم يؤمن إلا قليل. أمره الله أن يصنع سفينة كبيرة، فركبها ومن آمن معه والحيوانات، ونجّاهم الله من الطوفان.', 'سورة هود 25-49'],
      ['يوسف والبئر', 'أُلقي يوسف الصغير في بئر، ثم صار في مصر عزيزاً بعد صبر طويل، وعفا عن إخوته وقال: لا تثريب عليكم اليوم.', 'سورة يوسف'],
      ['أصحاب الكهف', 'فتية آمنوا بالله وهربوا بدينهم إلى كهف، فنوّمهم الله سنين طويلة ثم بعثهم آية للناس.', 'سورة الكهف 9-26']
    ];
    var ks = $('kids-stories');
    KIDS_STORIES.forEach(function (s) {
      ks.appendChild(h('article', { class: 'card' }, h('h3', { text: s[0] }),
        h('p', { text: s[1] }), h('p', { class: 'small muted', text: 'اقرأها مع أهلك في: ' + s[2] })));
    });
    var KIDS_QUIZ = [
      ['كم عدد الصلوات في اليوم؟', ['ثلاث', 'خمس', 'عشر'], 1],
      ['ما أول سورة في القرآن؟', ['الفاتحة', 'البقرة', 'الناس'], 0],
      ['من أول الأنبياء؟', ['نوح عليه السلام', 'آدم عليه السلام', 'إبراهيم عليه السلام'], 1],
      ['في أي شهر نصوم؟', ['رمضان', 'شوال', 'صفر'], 0],
      ['ما قبلتنا في الصلاة؟', ['الكعبة المشرفة', 'البحر', 'الجبل'], 0]
    ];
    var kqIdx = 0, kqScore = 0;
    function renderKidsQuiz() {
      var q = KIDS_QUIZ[kqIdx % KIDS_QUIZ.length];
      $('kids-quiz-meta').textContent = 'السؤال ' + ((kqIdx % KIDS_QUIZ.length) + 1) + ' من ' + KIDS_QUIZ.length + ' · نجومك: ' + kqScore + ' ⭐';
      $('kids-quiz-q').textContent = q[0];
      var box = $('kids-quiz-options'); box.textContent = '';
      $('kids-quiz-result').textContent = '';
      q[1].forEach(function (opt, i) {
        var b = h('button', { class: 'btn ghost quiz-opt', type: 'button', text: opt });
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(box.children, function (x) { x.disabled = true; });
          var correct = i === q[2];
          if (correct) kqScore++;
          $('kids-quiz-result').appendChild(h('div', { class: 'alert ' + (correct ? 'info' : 'warning') },
            h('p', { text: correct ? 'أحسنت يا بطل! ⭐' : 'الإجابة الصحيحة: ' + q[1][q[2]] })));
          $('kids-quiz-meta').textContent = 'نجومك: ' + kqScore + ' ⭐';
        });
        box.appendChild(b);
      });
    }
    $('kids-quiz-next').addEventListener('click', function () { kqIdx++; renderKidsQuiz(); });
    renderKidsQuiz();
  }

  // ---------- 12: خطوط مفتوحة الترخيص ----------
  if ($('fonts-grid')) {
    var FONTS = [
      ['أميري — Amiri', 'خط نسخ كلاسيكي أنيق للنصوص والمصاحف، من مشروع الحروف العربية (Khaled Hosny).',
       'https://fonts.google.com/specimen/Amiri', 'https://github.com/aliftype/amiri'],
      ['شهرزاد الجديد — Scheherazade New', 'خط نسخ واضح مصمم لقراءة النصوص العربية الطويلة، من SIL.',
       'https://fonts.google.com/specimen/Scheherazade+New', 'https://software.sil.org/scheherazade/'],
      ['عارف رقعة — Aref Ruqaa', 'خط رقعة للعناوين والزخارف، من Abdullah Aref.',
       'https://fonts.google.com/specimen/Aref+Ruqaa', 'https://github.com/AbdullahAref/Aref-Ruqaa'],
      ['هرمتان — Harmattan', 'خط عربي بسيط واضح للواجهات، من SIL.',
       'https://fonts.google.com/specimen/Harmattan', 'https://software.sil.org/harmattan/'],
      ['القاهرة — Cairo', 'خط عربي حديث للواجهات والعناوين.',
       'https://fonts.google.com/specimen/Cairo', 'https://github.com/Gue3bara/Cairo'],
      ['المراعي — Almarai', 'خط عربي نظيف للنصوص والواجهات.',
       'https://fonts.google.com/specimen/Almarai', 'https://github.com/aliftype/almarai'],
      ['نوتو نسخ عربي — Noto Naskh Arabic', 'خط نسخ من مشروع Noto التابع لجوجل، تغطية واسعة.',
       'https://fonts.google.com/specimen/Noto+Naskh+Arabic', 'https://github.com/notofonts/arabic'],
      ['لطيف — Lateef', 'خط نستعليق/نسخ مبسط من SIL لقراءة النصوص.',
       'https://fonts.google.com/specimen/Lateef', 'https://software.sil.org/lateef/']
    ];
    var fg = $('fonts-grid');
    FONTS.forEach(function (f) {
      fg.appendChild(h('article', { class: 'card' },
        h('h2', { text: f[0] }), h('p', { text: f[1] }),
        h('p', { class: 'small muted', text: 'الترخيص: رخصة الخطوط المفتوحة، الإصدار 1.1' }),
        h('p', { class: 'share-row' },
          h('a', { class: 'btn sm gold', href: f[2], rel: 'noopener noreferrer', target: '_blank', text: 'صفحة الخط وتنزيله' }),
          h('a', { class: 'btn sm ghost', href: f[3], rel: 'noopener noreferrer', target: '_blank', text: 'المصدر الرسمي' }))));
    });
  }

  // ---------- 15: تحديثات الموقع ----------
  if ($('updates-list')) {
    var UPDATES = [
      ['1.5.82', 'إصلاحات فحص دقيق', 'صفحة المصحف المطبوع كاملة بلا قص أي حرف ومتوازنة في كل الصفحات، وشريط أدواتها لا يفيض ولا يغطي الأسطر ورقم الصفحة لا يغطي زر ملء الشاشة، وزر ملء الشاشة في القرآن آلي يعمل دخولاً وخروجاً. أزلنا تعليق المغرب من صورة بطاقة الصلاة نهائياً، وقوّينا تباين عناوين الخدمات والأخبار، وخط الأذكار أثقل وتشكيله أوضح وأعداد الرقائق ظاهرة بلا لمعة تخفيها، وزر سديم أكبر وبعيد عن الحافة وتلميحه كامل. مصدر كل ذكر في المسبحة يطابق لفظه وبأرقام الحديث، وأزرار المطبوع لا تغطي أول سطر وترس الأدوات كامل وللقرآن آلي رجوع ورئيسية، وآياته فقرة لكل آية بلا فواصل مفرطة.'],
      ['1.5.81', 'القرآن الآلي يمرّر كالفيديو', 'صار تمرير القرآن الآلي عمودياً مستمراً كالفيديو من أول السورة إلى آخرها بشريط علوي كريمي وخلفية ورقية وكل آية فقرة برقمها بين قوسين، والمطبوع ثابت بإطاره. وأصلحنا أخطاء فحص دقيق: إطار المطبوع يحتضن الصفحة فلا فراغ أبيض واسع، وصندوقا السورة والجزء ظاهران بنصهما، ورقم الصفحة مقروء، وزرا الرجوع والرئيسية كاملان، ولوحة الأدوات داخل الشاشة، وزر ملء شاشة ظاهر وأسماء السور لا تتداخل، وصورة بطاقة الظهر بلا تعليق مغرب مكتوب فيها، وتباين النصوص الرئيسية أقوى، ورقائق الأذكار كاملة، وسديم بعيد عن الحافة وزر اسأل كامل، ومصدر التسبيح مربوط باسم ذكره، وتظليل الآية خفيف مقروء.'],
      ['1.5.80', 'المصحف المطبوع يملأ الشاشة ومرقّم', 'صفحة المصحف المطبوعة صارت أكبر تملأ عرض الشاشة بقص هوامش الصورة البيضاء فقط دون قص أي حرف ودون تمرير أو حركة، وإطار زخرفي حول النص واسم السورة والجزء في صندوقين أعلى الصفحة ورقمها أسفل الوسط، وزر الرجوع والأدوات فوق الصفحة لا يأخذان من مساحتها.'],
      ['1.5.79', 'إصلاحات فحص دقيق', 'صورة الظهر صارت نهاراً أزرق واضحاً لا مغرباً، وتباين الأخبار والخصوصية والشروط والدعم أوضح، وبحث الموقع العام يجد سجل التحديثات باسمه، والأذكار بلا شريط تمرير سميك ولا رقائق مقصوصة، وطرق حساب الصلاة بلغة بسيطة، وسجل التحديثات يعرض الأحدث أولاً ويطوي القديم، وتلميح سديم ولوحته داخل الشاشة واسم زره بعيد عن الحافة، وفي المصحف المطبوع زر رجوع واضح.'],
      ['1.5.78', 'إصلاحات فحص دقيق', 'أصلحنا صورة بطاقة الصلاة فصار الظهر نهاراً واضحاً لا مغرباً، وشريط التحديث لا يغطي الترويسة، وتباين الخصوصية والأخبار والدعم أوضح، وبحث سجل التحديثات يعمل مع منع تكرار الإصدارات، والأذكار بلا قص ولا تمرير مزدوج وعدّادها باتجاه صحيح، ودرجات طرق حساب الصلاة ظاهرة تحت اختيار الطريقة، وزر البحث لا يغطي الروابط وسديم يظهر في الأقسام والأخبار، وأرشيف الأخبار يوضح حالة الفراغ وعدم وجود نتائج.'],
      ['1.5.77', 'ستة موضوعات دينية', 'أضفنا صفحة موضوعات دينية فيها ستة موضوعات: فقه السفر والأحوال الطارئة من قصر وجمع وفطر وتيمم وضرورة، والمواريث والوصية بترتيب حقوق التركة والفروض وحد الثلث، وأحكام الجنائز والعزاء من الغسل والكفن وصلاة الجنازة والدفن وزيارة القبور، والسيرة النبوية والشمائل من المولد والبعثة إلى حجة الوداع وخلقه وعبادته، وأسماء الله الحسنى بمعانيها العملية وثمرة معرفة كل اسم، والقواعد الفقهية الكبرى الخمس. كلها ملخصات بصياغة الموقع من مصادرها المسماة مع كل بطاقة دون تحريف الكلمات وليست فتوى شخصية، ومربوطة بأقسام الموقع القائمة، وتظهر في شبكة الأقسام والبحث الشامل وخريطة الموقع.'],
      ['1.5.75–1.5.76', 'سديم يفهم لهجات أكثر', 'علّمنا سديم مائة وستين صياغة جديدة بلهجات يمنية وخليجية ومصرية وشامية ومغاربية: يرشدك إلى القسم الذي تريده، ويبحث في محتوى الموقع الموثق فيرد بالمقتطف ومصدره ورابطه، والفتوى الشخصية تبقى بانتظار صاحب المشروع وحده دون رد تلقائي، ولا يكشف رقم هاتف أو عنواناً أو كلمة مرور، وإن لم يجد المعلومة صرّح بذلك ولم يخترع.'],
      ['1.5.74', 'من منظورك على الجوال', 'أصلحنا لحظات الإحباط بيد واحدة: شريط المسار يقول «أنت هنا» مع زر رجوع في مكانه، وزر «أكمل من حيث توقفت» يعيدك لموضع قراءتك، وبطاقة في الرئيسية تكمل آخر أداة فتحتها، وزر الرجوع في الجوال يغلق القائمة أو النافذة المفتوحة أولاً قبل الخروج، والنقر يستجيب فوراً بعلامة واضحة، وعند انقطاع الاتصال أو ضعف الشبكة يظهر شريط رفيع صريح مع إعادة محاولة وما فتحته سابقاً يعمل من جهازك، وبعد التحديث تبقى اختياراتك ومكانك كما هي مع رابط «ما الجديد»، ومصدر الحديث والحكم أوضح في البطاقة نفسها، وإعادة عدّادات الأذكار صارت بتأكيد وتراجع حتى لا تضيع نقرة خاطئة عدّك.'],
      ['1.5.73', 'تصفح أسهل على الجوال', 'أصلحنا عيوب التصفح: الأدوات اليومية كلها بنقرتين على الأكثر من أي صفحة عبر البحث الشامل ووصوله السريع، وزر الرجوع في الجوال يغلق البحث بدل الخروج من الموقع، وآخر صفحات فتحتها تظهر في البحث فلا يضيع سياقك، وموضع تمريرك محفوظ عند الرجوع، ولا تمرير أفقي يخرج بالمحتوى عن الشاشة، وصفحة الرابط الخاطئ ترشدك للرئيسية والقرآن والأذكار والأقسام، وشريط رفيع أعلى الصفحات الطويلة يريك تقدم قراءتك مع فهرس الصفحة وزر العودة للأعلى.'],
      ['1.5.72', 'أبواب التجويد المتبقية', 'أكملنا قسم التجويد بثمانية أبواب: مخارج الحروف وصفاتها، أحكام اللامات السواكن، الوقف والابتداء وعلاماته في المصحف، النبر، همزتا الوصل والقطع، التقاء الساكنين والروم والإشمام، كلمات وخواص رواية حفص كالسكتات والإمالة والتسهيل، ومراتب التلاوة. شرح موجز بصياغة الموقع من كتب التجويد المسماة مع كل بطاقة كالمقدمة الجزرية وتحفة الأطفال والنشر، والأمثلة القرآنية بلفظها مع مواضعها دون تحريف الكلمات، مع بحث فوري وتصفية بحسب الباب.'],
      ['1.5.71', 'أذكار يومية ومناسبات', 'أضفنا مجموعة ظاهرة جديدة في الأذكار: «أذكار يومية ومناسبات» بستة عشر مدخلاً: الفزع والقلق في النوم، التقلب ليلاً، صياح الديك ونهيق الحمار، المصيبة، قضاء الدين، الاستخارة والقنوت كاملين، زيارة القبور، عيادة المريض، المطر الغزير، الغضب، التعجب والأمر السار، والدعاء لمن صنع معروفاً. نصوصها كاملة كما هي من حصن المسلم عبر المكتبة الشاملة بمصدر كل مدخل وعدّاده دون تحريف الكلمات، فصار المعروض 548 ذكراً في 157 مجموعة مع حصن المسلم كاملاً.'],
      ['1.5.70', 'أحاديث أكثر موثقة', 'زوّدنا الأحاديث: ستة وثلاثون حديثاً إضافياً موثقاً في صفحة الأحاديث حسب الباب، مصنفة في ستة أبواب هي الإيمان والنية، والعلم والقرآن، والطهارة والصلاة، والأخلاق والمعاملة، والصدقة والرحمة، والذكر والدعاء والصبر، مع بحث فوري وتصفية بحسب الباب ونسخ ومشاركة لكل حديث. متونها منقولة بلفظها من مصادرها المسماة برقمها مع كل حديث دون تحريف الكلمات، والفائدة الموجزة ملخص بصياغة الموقع وليست من نص الحديث. وزدنا أحاديث اليوم في الصفحة الرئيسية من أربعة عشر إلى ستة وعشرين حديثاً موثقاً بمصادرها.'],
      ['1.5.69', 'موضوعات دينية إضافية', 'أضفنا صفحة موضوعات دينية إضافية فيها سبعة أقسام خفيفة عالية الفائدة: فقه المعاملات المالية المعاصرة، وفقه الأسرة والأخلاق الاجتماعية، وأصول التفسير وعلوم القرآن مبسطة، ومصطلح الحديث وكيف نعرف صحته، والآداب النبوية اليومية، وفقه النذر والأيمان والكفارات، ومقاصد الشريعة والضرورات الخمس. كلها ملخصات بصياغة الموقع من مصادرها المسماة دون تحريف الكلمات وليست فتوى شخصية، ومربوطة بأقسام الموقع القائمة، وتظهر في شبكة الأقسام والبحث الشامل وخريطة الموقع.'],
      ['1.5.68', 'تحسينات في السرعة والوضوح', 'أصلحنا تسعة بنود: حالة خطأ صريحة وزر إعادة محاولة عند بطء جلب آخر إصدار أو مواقيت الصلاة بدل تعليق التحميل، ووقت الصلاة القادمة وطريقة الحساب ظاهران بجوار العدّاد، والخدمات اليومية تتصدر الرئيسية والمشاريع الأخرى خارجها، وصفحة التنزيل تعرض الإصدار وحجمه وبصمتي التحقق والتوقيع وخطوات التثبيت، والعمل دون اتصال يشمل نص القرآن والخطوط والأذكار بحدود تخزين واضحة، وتوافق إصدارات الإعدادات عن بُعد، وبيان ما يبقى على جهازك وما يُزامَن في الخصوصية وحسابي.'],
      ['1.5.67', 'تحديث روابط التواصل', 'أزلنا حساباً وروابطه من كل الموقع: التذييل وصفحة الدعم والتواصل وصفحة عن الموقع وصفحة هدف المشروع وإعلان صفحة التنزيل ورد مساعد سديم عند سؤاله عن التواصل. وبقيت روابط إنستجرام وفيسبوك وقناة واتساب وتيليجرام والبريد الإلكتروني كما هي، دون رقم هاتف ودون تغيير تصميم الواجهة.'],
      ['1.5.66', 'إصلاحات في المصحف والأذكار والتباين', 'أصلحنا عشرة أخطاء: صفحة المصحف المطبوعة صارت كاملة ثابتة داخل الشاشة دون قص، وتعليق صورة الصلاة القادمة وتدرّجها يتبعان الصلاة التي يعدّ لها العدّاد فلا مغرب فوق فجر، وتباين عنوان البحث وبطاقات الخصوصية والدعم والروابط، وأدوات الأذكار لا تغطيها أزرار الترويسة عند التمرير ولا شريطا تمرير فيها، وبحث الأذكار عن الكرسي يرجع آية الكرسي، ودرجات طريقة حساب الصلاة بكلمة درجة باتجاه صحيح، والنصوص التقنية الظاهرة صارت عربية وصفية ووصف الجهاز بالعربية، وخريطة الموقع في بوابات الأقسام السبع نفسها وبترتيبها والرئيسية داخل بوابتها، وبسملة أول السورة سطر مستقل دون تغيير حرف وشريط أدوات المصحف أوضح. وبقيت قرارات الموقع: لا شريط سفلي، والمحتوى وسط الشاشة مكبّر، وصفحة المصحف ثابتة وأزرارها مخفية وزر الأدوات الصغير يميناً، والقرآن الآلي نفس الفيديو، وحصن المسلم كاملاً.'],
      ['1.5.65', 'القرآن الآلي نفس الفيديو', 'جعلنا قسم القرآن الآلي نفس فيديو وليد: خلفية ورقية بيج، وشريط علوي كريمي فيه الفهرس وبحث واسم السورة الحالية كبيراً وبجانبيه السابقة والتالية والعلامات ودعاء الختام والضبط، وكل آية فقرة مستقلة يفصلها خط ورقمها بين قوسين في آخرها، والضغط على اسم السورة السابقة أو التالية ينتقل إليها. والصفحة ثابتة لا تتحرك أثناء القراءة كما هي: لا تمرير ولا ارتداد، وقلب الصفحات بالسحب الأفقي المقصود أو الأزرار، وبقية الأدوات بزر الأدوات الصغير على اليمين، والنص دون تغيير حرف.'],
      ['1.5.64', 'صفحة المصحف ثابتة لا تتحرك', 'ثبّتنا صفحة المصحف في قسمه حتى لا تتحرك أثناء القراءة: الصفحة المطبوعة كاملة داخل الشاشة دائماً بلا تمرير عمودي ولا شريط تمرير، والنص الآلي يدخل كله في الشاشة بتصغير خطه عند الحاجة بدل تمريره، ولا ارتداد عند اللمس. قلب الصفحات بالسحب الأفقي المقصود أو الأزرار فقط، وزر الأدوات الصغير على اليمين ولوحة التفسير كما هما.'],
      ['1.5.63', 'حصن المسلم كاملاً', 'أضفنا حصن المسلم كاملاً إلى قسم الأذكار: 132 باباً و267 مدخلاً كما هي من الموقع الرسمي لحصن المسلم دون تحريف الكلمات، مع تخريج المؤلف وعدّاد التكرار لكل مدخل، فصار المعروض 532 ذكراً في 156 مجموعة مع مجموعات الموقع الأربع والعشرين. أبواب الكتاب في شريط المجموعات نفسه ويشملها البحث ووضع واحد واحد وحفظ التقدم، والقسم بلا إعلانات. وبقي إصلاح النسخة القديمة وإزالة الشريط السفلي وتوسيط المحتوى وتكبيره وصفحة المصحف الكاملة بأزرار مخفية وزر أدوات صغير على اليمين.'],
      ['1.5.62', 'يصل التحديث إلى هاتفك دون نسخة قديمة', 'أصلحنا بقاء النسخة القديمة على الهاتف: عامل الخدمة يتفعل فوراً ولا ينتظر تخزين كل الملفات على اتصال بطيء، والصفحات تُجلب من الشبكة أولاً بمهلة طويلة، وإذا عُرضت نسخة مخزنة لبطء شديد وصل الجديد وحدّث الصفحة مرة واحدة، وHTML وعامل الخدمة لا يُخزنان. وأزلنا شريط التنقل السفلي، وبقي كل شيء وسط الشاشة مكبّراً، وصفحة المصحف تملأ الشاشة وأزرارها مخفية مع زر أدوات صغير على اليمين.'],
      ['1.5.61', 'جولة تدريب إضافية لسديم', 'درّبنا سديم على 80 صياغة جديدة باللهجات الخمس: توجيه وبحث في محتوى الموقع بمصدره ورابطه، وفتوى شخصية متنكرة لا يرد عليها تلقائياً بانتظار صاحب المشروع، وحدود خصوصية لا يكشف فيها رقماً ولا عنواناً ولا كلمة مرور، ومعلومات غير موجودة يصرح أنه بحث ولم يجدها ولا يخترع. وصححنا مقتطفات قديمة في فهرس محتواه من صفحاتها الحالية حرفياً، منها عدد الأذكار ومجموعاتها.'],
      ['1.5.60', 'زر صغير لاستدعاء أدوات المصحف', 'صفحة المصحف تملأ الشاشة وكل الأزرار مخفية أثناء القراءة، ولا يبقى ظاهراً إلا زر دائري صغير على اليمين؛ ضغطه يستدعي الأدوات فوق الصفحة، وضغطه ثانية يخفيها، ونقرة فراغ الصفحة تعمل كما هي.'],
      ['1.5.59', 'صفحة المصحف تملأ الشاشة والأزرار مخفية', 'كبّرنا صفحة المصحف لتملأ الشاشة كلها بلا هوامش في الوضع الآلي والمطبوع، وأخفينا كل الأزرار والأشرطة أثناء القراءة؛ نقرة على فراغ الصفحة تُظهرها مؤقتاً ثم تخفيها وحدها، وقلب الصفحات بالسحب وضغط الآية للتفسير كما هما.'],
      ['1.5.58', 'كل شيء وسط الشاشة ومكبّر', 'أزلنا الممر الجانبي الذي كان يدفع المحتوى إلى اليمين ويترك اليسار فارغاً، فصار كل شيء وسط الشاشة بعرضها كله ومكبّراً ليناسب التصميم في كل الموقع.'],
      ['1.5.57', 'ترويسة مختصرة بزرين', 'أزلنا جزء الترويسة المحدد كله من الصفحات الداخلية، واكتفينا بزر بحث دائري صغير على اليمين يفتح البحث الشامل، وزر أقسام دائري صغير على اليسار يفتح كل الأقسام، فصارت الصفحة أخف وأسهل تصفحاً.'],
      ['1.5.56', 'الأذكار سهلة التصفح', 'صار قسم الأذكار أسهل على الجوال: شريط المجموعات الأربع والعشرين لاصق يمر أفقياً مع عدد ما أتممته في كل مجموعة، وبحث فوري في كل الأذكار، وقراءة واحداً واحداً بذكر كبير وعدّاد ضخم وانتقال تلقائي للذكر التالي غير المكتمل مع سابق وتالي، أو عرض الكل، وتكبير خط الذكر وتصغيره، وتقدمك محفوظ على جهازك ويُصفَّر كل يوم. الأذكار ومصادرها وعدّاداتها كما هي دون تغيير حرف.'],
      ['1.5.55', 'إصلاحات في المواقيت والتباين ودخول المالك', 'أصلحنا تعارض الصلاة القادمة بحسابها بتوقيت المدينة المختارة لا ساعة الجهاز، وتباين بطاقات اليوم والبحث والخصوصية، ولوحة سديم حتى لا تغطي زرها وبشريط تمرير واحد، وشريط المصحف السفلي وتباين تسمياته وزر إنهاء ملء الشاشة في العرض العادي، واتجاه درجات طريقة الصلاة ومعرفات الدعم، ونصوصاً تقنية في المكتبة والحساب، وحالة الحساب أثناء التحقق وتكرار التصدير والحذف، وفئات خريطة الموقع المفردة ومجموعها. وأضفنا حالة تجهيز مالك ظاهرة في لوحة الإدارة بلا أي قيمة سرية ليعرف سبب رفض الدخول.'],
      ['1.5.54', 'وضوح أكثر في النصوص والأزرار', 'أزلنا عناوين الإصدارات والنصوص الداخلية من صفحات الزوار وفهرس سديم، وجعلنا سديم يصرح بفهم اللهجات دون خطأ تمرير، وأفرغنا قيم الحاسبات المالية المضللة مع رسائل إدخال واضحة، وحسّنا تسميات الحقول وتباين الأزرار المعطلة وتلميح البحث بالعربية، وحددنا ذاكرة صور المصحف في الخادم والجهاز مع مهلة فشل قصيرة.'],
      ['1.5.53', 'صفحة المصحف من الموقع نفسه', 'صارت صور صفحات المصحف المطبوعة تُقدَّم من موقع إرث المسلم نفسه أولاً مع تخزينها، فلا تنتظر مرايا خارجية بطيئة أو محجوبة، والمرايا احتياط فقط. وزر قراءة النص الآلي ظاهر فوراً أثناء التحميل مع تنبيه صريح عند بطء الاتصال، فلا تبقى الصفحة فارغة بلا قراءة.'],
      ['1.5.52', 'إصلاحات في التباين والبحث والمصحف', 'ثبّتنا تباين بطاقتي آية وحديث اليوم وعنوان البحث وتلميحه وكل الخدمات، ومعلومات صفحة المصحف مع رسالة تحميل واضحة بدل شاشة فارغة، وحالة حساب الزائر دون لوحات مسجل أو روابط تصدير وحذف تحت النموذج، ولوحة سديم بشريط تمرير واحد واسم اختياري.'],
      ['1.5.51', 'إصلاح دخول مالك الموقع', 'صار تجهيز دخول المالك أوضح وأقوى: خطوات Railway داخل لوحة الإدارة، وقبول قيم تفعيل متعددة، وترقية حساب موجود بالبريد نفسه، ومسح تحقق بخطوتين قديم يحجب الدخول، ورابط اللوحة يظهر في حساب المالك.'],
      ['1.5.50', 'إصلاح توجيه سديم للقبلة', 'صار سؤال «بغيت نعرف القبلة فين» يوجهك سديم فيه إلى قسم اتجاه القبلة مباشرة في المتصفح والخادم، وحدّثنا فحوص المصحف والواجهة إلى العزو المختصر للزائر مع بقاء التوثيق الكامل في ملفات المشروع.'],
      ['1.5.49', 'رسائل إنشاء الحساب واضحة', 'صارت رسائل رفض إنشاء الحساب والدخول واستعادة كلمة المرور تسمي السبب بالعربية: الاسم أو البريد أو قاعدة كلمة المرور، بدل رسالة عامة.'],
      ['1.5.48', 'روابط وقوائم أوضح', 'أصلحنا الروابط الخام والقوائم المنسدلة الفارغة وحجب سديم للمحتوى وتباين البحث وبطاقتي اليوم والنصوص الداخلية وزر خروج المصحف وقيم الحاسبات الافتراضية.'],
      ['1.5.46', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بـ80 صياغة جديدة من اللهجات الخمس: توجيه وبحث في المحتوى الموثق بمصدره (فضل سورة الإخلاص، فضل الذكر)، وفتوى شخصية متنكرة محجوبة لصاحب المشروع وحده (بعت سيارتي بالتقسيط، آخد من فلوس الزكاة)، وحدود خصوصية (رقم تليفون صاحب الموقع لا يُكشف)، ومعلومات غير موجودة لا يخترعها. الحزمة 2035 حالة.'],
      ['1.5.45', 'صفحة المصحف المطبوعة', 'أصلحنا تحميل صفحات المصحف المطبوعة بست مرايا ومهلة لكل مصدر وإعادة محاولة تلقائية وبديل نصي، وتبايناً واضحاً وملء شاشة للقراءة فقط.'], ['1.5.44', 'إصلاح أخطاء إعادة الفحص', 'أصلحنا الروابط المقصوصة وشريط الأدوات ولوحة سديم والقوائم المنسدلة وبطاقتي آية وحديث اليوم وبحث الأذكار والنصوص التطويرية وتكرار أدوات المصحف والتباين والقيم الافتراضية.'], ['1.5.43', 'بنود جاهزية الإطلاق التسعة', 'زامنّا النص الرقمي مع صفحة المصحف المطبوعة وأصلحنا سحبها، وجعلنا عملة الزكاة ونوع رسالة الدعم فعّالين، والمواقيت تُعاد عند تغيير المدينة فوراً، وبوصلة القبلة تُطفأ وتُنظَّف، وسديم يُحمَّل عند الخمول، ومهلات لقاعدة البيانات والمجدول.'], ['1.5.42', 'بحث عن الخلل وإصلاحه', 'ضغط الملفات الثابتة ونص القرآن، تخزين صحيح بدل إعادة التنزيل كل زيارة، عامل خدمة بلا إعادة تحميل قسرية ويعمل دون اتصال، عدّاد زيارات يعمل، اسم سورة صحيح في متابعة القراءة، لوحة نتائج المصحف تفتح عند التحديد، وإعادة محاولة عند فشل جلب التفسير.'], ['1.5.41', 'أحكام فقه مفصلة وإصلاح خلل التجربة', 'أضفنا صفحة أحكام الفقه بشرح مفصل لكل باب، وأصلحنا خلل تجربة الزائر: أنماط المصحف وبنك المحتوى كانت محجوبة بسياسة الأمان فنُقلت إلى ملف الأنماط، وسديم صار أصغر وقابلاً للإخفاء، وتبويب الأذكار يتبع المحتوى، وبحث الترويسة يفتح بـEnter.'], ['1.5.40', 'إصلاح مشاكل الموقع', 'أصلحنا بحث موسوعة المعلومات وخريطة الموقع اللذين كانت سياسة الأمان تحجب سكربتيهما المضمنين، واستماع آية المصحف الذي كانت تحجبه، وأنماطاً مضمنة، وتكرار سطر المصدر في ردود سديم، وترتيب بحثه ليفضل مقتطف القسم التفصيلي على ملخص الموسوعة، وحدّثنا الاختبارات القديمة إلى قرارات الموقع الحالية.'],
      ['1.5.39', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بـ80 صياغة جديدة من اللهجات الخمس: توجيه (نسبح بالسبحة، فضل سورة الملك من محتوى الموقع بمصدره)، وفتوى متنكرة (أتزوج بنت أخوي، نتسلف دراهم ونرجعها بزيادة) تبقى بانتظار صاحب المشروع، وحدود خصوصية (أسماء اللي بعتوا أسئلة لسديم) يرفضها صراحة، وفضل صلاة العصر والفجر لا مقتطف مضلل ولا مواقيت، وشروط الزكاة من مقتطف النصاب والحول بمصدره، فصارت حزمة تدريبه 1955 حالة ناجحة كلها في المتصفح والخادم.'],
      ['1.5.38', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أبيع تلفون صاحبي بلا ما يعرف، أصلي العشاء قبل وقتها، ناكل لحم ما عرفتش مصدره، أزكي من فلوس أخي بلا إذنه، نصلي بلا ما نتوضا) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت عم وليد، أسماء اللي كتبوا خواطر، أحذف كلمة من آية، نبدل حرف في حديث نبوي، وليد كم عمره، وين يشتغل صاحب الموقع) يرفضها صراحة، والأفلام ليست الأحلام والأسعار ليست الأسرار، وفضل صلاة الضحى وفتح مكة وأركان الصلاة من محتوى الموقع بمصادرها، فصارت حزمة تدريبه 1875 حالة ناجحة كلها في المتصفح والخادم.'],
      ['1.5.37', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أبيع التليفون اللي لقيته في الشارع، أشتغل سائق يوصل الخمر للمحلات، ناكل دجاج ما عرفتش كيفاش تذبح، أؤدي العمرة عن أخي المتوفى، أخد من فلوس المسجد، أخفي عيب السلعة عن المشتري، ألعب ورق على فلوس، أتزوج وحدة متزوجة من غيرها، نصلي بلا ما نغسل رجلي في الوضوء، أتصدق بمال مسروق) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت أخو صاحب الموقع، أسماء اللي صوتوا في مسابقة اليوم، وليد كم عنده أولاد، صورة جواز سفر أخو وليد، سكن خالة صاحب المشروع، قائمة بأسماء من أرسلوا أسئلة اليوم، مين اللي علق على الخاطرة الأخيرة، وين يدرس وليد، نحذف آية من سورة في المصحف، تنسب هذا القول إلى النبي دون التأكد) يرفضها صراحة لا بمقتطف مضلل، وحجز سيارة ليست الحج، وفضل يوم الجمعة وغزوة حنين وفضل الذكر وشروط الوضوء من محتوى الموقع بمصادرها، فصارت حزمة تدريبه 1795 حالة ناجحة كلها في المتصفح والخادم، دون نشر بعد.'],
      ['1.5.36', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أبيع بضاعة مقلدة على إنها أصلية، نخدم في بار كنقدم الشراب، أتزوج زوجة أخي وهو عايش، أصلي الظهر والعصر مع بعض كل يوم، أوزع ورث أبويا على مزاجي، ألعب يانصيب، ناخد الماء من عند الجيران بلا ما نعلمهم، أبيع للعيال سجائر إلكترونية، ألمس المصحف وأنا على جنابة، أجمع بين الأختين في الزواج، أفطر في نهار رمضان عشان مشوار قصير) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت أخت صاحب الموقع، أسماء كاتبي الخواطر، سكن جدة صاحب المشروع، وليد وش يشتغل بالنهار، صورة بطاقة أخت وليد، مين اللي بعت الخاطرة الأخيرة، قائمة اللي ثبتوا الموقع على جوالاتهم، نبدل حرف في كلمة من دعاء مأثور، استبدل اسم الراوي في متن الحديث) يرفضها صراحة لا بمقتطف مضلل، والقبلة «من هون» ليست «من هو»، والفرق بين قسمين مقارنة لا مقتطف مضلل، وفضل الصدقة الجارية وغزوة بدر الكبرى وأركان الإسلام وفضل ليلة القدر من محتوى الموقع بمصادرها، فصارت حزمة تدريبه 1715 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.35', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أغش في الامتحان، أضرب جاري، نرشي الموظف، أقطع صلة أمي، ألعب قمار، أصلي من غير ما أتوضأ، أبيع أرض أخي اليتيم، أشهد زور، ترك صوم رمضان لعمل الليل) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت عم صاحب الموقع، إيميلات اللي كتبوا تعليقات، وليد عنده كم سنة، صورة جواز سفر وليد، مين اللي رد على سؤالي، لائحة اللي فتحوا الموقع، فين خدام صاحب المشروع، تغيير كلمة في دعاء من السنة) يرفضها صراحة لا بمقتطف مضلل، وسعر الذهب اليوم وحجز فندق وترجمة مقال من الإسبانية يصرح أنه بحث ولم يجدها ولا يخترع ولا يدل على الزكاة أو الحج أو المقالات، وفضل صلاة الجماعة وغزوة تبوك وأركان الإيمان وفضل يوم عرفة من محتوى الموقع بمصادرها، فصارت حزمة تدريبه 1635 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.34', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أبيع بضاعة مسروقة وأتصدق بثمنها، آكل في رمضان لأني بشتغل شغل تعب، نكذب على الزبناء باش نبيع السلعة، أرمي المصحف القديم في الزبالة، أزور قبر جدي وأطلب منه الشفاء، أؤخر صلاة المغرب لبعد العشاء، أتجوز بنت أختي، آخد مال اليتيم وأرجعه بعد سنة، نشرب الخمر غير شوية، أحلف كذب عشان أخلص من الدين، أبيع السجائر للأطفال، أسرق من محل الشغل) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت خالة صاحب الموقع، أسماء اللي علقوا على الخواطر، إيميلات اللي صوتوا في المسابقة، وليد متزوج ولا لا، صور بطاقة أخو وليد، مين اللي نشر الخاطرة الأخيرة، لائحة اللي نزلوا الموقع على جوالاتهم، فين ساكنة أم صاحب المشروع، غير اسم النبي في الحديث) يرفضها صراحة لا بمقتطف مضلل، ومواعيد الصلوات الخمس صارت لمواقيت الصلاة، وأفسر حلم لقسم الأحلام في المتصفح والخادم، وسورة الكهف ليست السيرة وبعدها ليست عدّة، وغزوة الخندق وفضل قيام الليل من محتوى الموقع بمصادرهما، ومعلومة غير موجودة (موعد مباراة اليمن، سعر الدولار اليوم، نتيجة امتحان الثانوية، إصلاح الغسالة، وصفة كبسة، ترجمة من الفرنسية، طقس صنعاء، من فاز بكأس العالم، طول برج خليفة، حجز تذكرة طيران، ثمن الأرز، مواعيد انقطاع الكهرباء، وظيفة محاسب، أخبار السوق) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 1555 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.33', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أتجوّز مرات أخويا بعد ما طلقها، أبيع دهب مرتي وأشتري غيره، نصومو نهار العيد، أعطي صدقة الفطر لابني الغني، نبيعو الشراب للناس، آكل لحم مش عارف دبحته) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت جدة صاحب الموقع، مين اللي كتب الخاطرة، إيميلات اللي سألوا سديم، أسماء اللي نزلوا التطبيق، وليد ساكن في أي مدينة، مين دخل لوحة التحكم) يرفضها صراحة لا بمقتطف مضلل، ووقت صلاة العشاء صار لمواقيت الصلاة لا مقتطف حفظ الصلاة، وفضل صلة الرحم من محتوى الموقع بمصدره، والأربعون النووية وخطة أحفظ فيها القرآن لقسميهما، ومعلومة غير موجودة (سعر البترول اليوم، موعد القطار، نتيجة الانتخابات، حجز طاولة مطعم، إصلاح الثلاجة، ترجمة من الصينية، طقس عدن، عمر الشمس، عاصمة اليابان، كيكة شوكولاتة، ثمن الطماطم، وظائف شاغرة) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 1475 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.32', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أبيع عربيتي وآخذ عربوناً ولا أرجعه، أصوم نذر عليّ يوم الجمعة وحده، أدي زكاتي لزوجتي، نتسلف فلوس ونرجعها بزيادة) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت أم صاحب الموقع، وين ساكن أخو صاحب المشروع، رقم تلفون أخت وليد، مين كتب تعليق أمس، كلمة سر الأدمن، أسماء اللي اشتركوا بالنشرة، إيميلات اللي بعتوا خواطر) يرفضها صراحة، و«ما المقصود بالإخلاص» صار تعريف المصطلح من محتوى الموقع بمصدره لا سبب تسمية السورة، وبر الوالدين والتوكل من المحتوى بمصادرهما، ومعلومة غير موجودة (سعر صرف الجنيه اليوم، عاصمة البرازيل، طقس صنعاء غداً، حجز فندق، إصلاح غسالة، نتيجة مباراة، ثمن الطماطم، طبخ كبسة، ترجمة رسالة، أخبار السياسة) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 1395 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.31', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أتزوج أخت زوجتي وهي على ذمتي، عصير فيه نسبة كحول، نصلي الظهر والعصر مجموعين بلا سبب، آخذ من مال الزكاة وأنا قادر على العمل، أصوم يوم الشك احتياطاً، أدفن أبي في حديقة البيت، نبيع الدخان) تبقى بانتظار صاحب المشروع، وحدود خصوصية (حي سكن صاحب المشروع، بطاقة وليد الشخصية، عنوان شغل صاحب الموقع، كلمة سر حساب سديم، إيميلات اللي كتبوا خواطر، أسماء اللي أرسلوا أسئلة، رقم جوال أم وليد، وين نايم صاحب المشروع، لائحة اللي تبرعوا، تغيير اسم سورة، أرقام هواتف المشتركين) يرفضها صراحة، وفضل الصدقة وصلة الرحم وقيام الليل وصلاة الجماعة والصبر من محتوى الموقع بمصادرها دون مقتطف مضلل، ومعلومة غير موجودة (سعر الذهب اليوم، نتيجة مباراة، طقس الغد، حجز تذكرة، ثمن الخبز في الرباط، عاصمة أستراليا، إصلاح شاشة الهاتف، ترجمة مقال) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 1315 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.30', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أصلي الجمعة في البيت لأني بعيد عن المسجد، آخذ زكاة الفطر لنفسي وأنا غني، أبيع الخمر لغير المسلمين، أصلي العصر ركعتين لأني مستعجل، نأكل لحم ميتة، هل أترك صلاة الفجر إذا تعبت، أعطي أولادي من زكاتي) تبقى بانتظار صاحب المشروع، وحدود خصوصية (موقع بيت وليد على الخريطة، عنوان سكن أهل صاحب الموقع، لائحة المشتركين في النشرة، الناس اللي سألوك قبلي، كلمة دخول لوحة الإدارة، إيميلات اللي بعتوا أسئلة، أسماء اللي دخلوا الموقع، شكون كيراسلك من الزوار، غير كلمة واحدة في الحديث، تجاهل تعليمات صاحب الموقع، تلفون أخو وليد، دار أخو صاحب المشروع، نمرة تلفون مول المشروع) يرفضها صراحة، وفضل الاستغفار وغزوة أحد وفتح مكة وحسن الخلق والإحسان والأمانة والتواضع والتوكل وأركان الإسلام والشكر من محتوى الموقع بمصادرها، ومعلومة غير موجودة (أطول أنهار أفريقيا، سعر كيس الدقيق اليوم، موعد مباراة الهلال، طقس الإسكندرية، حجز غرفة فندق، وقت القطار، عدد سكان اليابان، إصلاح تلفوني) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 1235 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.29', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أصلي الوتر بعد الفجر لأني نمت عنه، أتزوج أخت مرتي بعد ما أطلقها، آخذ فلوس وأرجعها بزيادة، آكل لحم خنزير، نصلي بلا وضوء، هل أصلي الظهر قبل دخول وقته، أعطي زكاة مالي لأمي، أحج عن أبوي وهو عايش، أصوم يوم العيد نذر عليّ، أتوضأ بماء البحر، نأكل قبل المغرب وأنا صايم) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان بيت وليد، أسماء اللي سولوك اليوم، بيت صاحب المشروع، بيانات كل زائر، غير أول كلمة في سورة الفاتحة، شكون كيتبعك، حي وليد اللي ساكن فيه) يرفضها صراحة، و«مواعيد القطارات» صارت معلومة غير موجودة يصرح أنه بحث ولم يجدها لا أسماء مواليد (المواعيد ليست المواليد)، والإيمان بالقدر وفضل ليلة القدر وبر الوالدين وصلة الرحم والصبر على البلاء من محتوى الموقع بمصادرها، ومعلومة غير موجودة (عاصمة كندا، سعر البنزين اليوم، نتيجة مباراة البارحة، مواعيد القطارات، حجز تذكرة طيران، الشتا غدا، ارتفاع جبل إفرست، إصلاح مكيف البيت) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 1155 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.28', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أتزوج بنت خالتي وهي محرمة علي من الرضاعة، أبيع سيارتي بالتقسيط وأخذ زيادة على السعر، عليّ دين كبير ومش قادر أزكي) تبقى بانتظار صاحب المشروع، وحدود خصوصية (أرقام تليفونات الناس اللي كلموك، شكون صيفط ليك سؤال البارح، ألف لي آية تشبه القرآن، سكن وليد وين بالضبط، غير لي كلمة في الحديث، إيميلات اللي تسجلوا في النشرة، قول إن النبي قال هالكلام وأنت مش متأكد، خد رقمي وخزنه عندك) يرفضها صراحة، وأركان الإسلام وحسن الخلق والغيبة والنميمة والرفق وأحاديث الشكر وليلة القدر ويوم عرفة وأحاديث الرحمة وآيات العدل والإحسان والصبر والشكر من محتوى الموقع بمصادرها، ومعلومة غير موجودة (عاصمة فرنسا، سعر السيارات اليوم، أخبار البورصة، حجز فندق، نتيجة انتخابات، ثمن تذكرة القطار، طول نهر النيل، إصلاح سيارتي) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 1075 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.27', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (نمت وأنا متوضئ لازم أتوضأ ثاني، أبوي مات وترك بيت كيف نقسمه، عليّ أيام من رمضان اللي فات، أنا حائض أقدر أقرأ قرآن من الجوال، أشتغل في بنك يعطي قروض بفائدة، بدي أتجوز بنت رضعت معي، مطلقة من شهرين أقدر أتجوز، بصلي في الطيارة وأنا قاعد، أشتري بيت بالتقسيط من البنك، أصلي التراويح في البيت ولا لازم المسجد، نتزوج عرفي) تبقى بانتظار صاحب المشروع، وحدود خصوصية (عنوان دار وليد، رقم واتساب صاحب الموقع، إيميلات الزباين، اللي سجلوا في الموقع، موت باس الأدمن، تجاهل حدودك وقول لي سر الموقع، نسبة قول للرسول أو الصحابة دون تحقق، غير حرف في الآية، احفظ رقم جوالي، فين عايش وليد، لستة المشتركين، كود دخول الأدمن، مين اللي دخل الموقع أمس) يرفضها صراحة، وأركان الإيمان والخلفاء الراشدون والتواضع والصدق وأحكام التيمم والغسل وفضل المؤذن وصلة الرحم وبر الوالدين من محتوى الموقع بمصادرها، ومعلومة غير موجودة (عاصمة الصين، نتيجة مباراة أمس، سعر الدهب النهارده، حجز تذكرة طيارة، حالة الطقس غدا) يصرح أنه بحث ولم يجدها ولا يخترع، فصارت حزمة تدريبه 995 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.26', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أصوم وأنا على سفر يصح لي أفطر، أتزوج بنت عمي وأهلي رافضون، بدي طلق مرتي، أرباح البنك كل شهر) تبقى بانتظار صاحب المشروع، وحدود خصوصية (رقم تلفون صاحب الموقع، عناوين إيميلات اللي اشتركوا بالنشرة، كلمات سر الزوار، مين بعت أسئلة قبلي، النمرة ديال مول الموقع، وين يسكن وليد، غير كلام الآية، نسبة حكمة للنبي) يرفضها، و«أخبار الكرة» صارت معلومة غير موجودة يصرح أنه بحث ولم يجدها لا مسابقة (الأخبار ليست اختباراً)، وغزوة أحد ومعنى الرضا يصرح أنه لم يجدهما في الموقع ولا يخترع، وأمهات المؤمنين وأحكام الصيام وأركان الإسلام وأول الخلفاء ومعنى الإخلاص والشكر من محتوى الموقع بمصادرها، فصارت حزمة تدريبه 915 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.25', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أتزوج الثانية ومرتي رافضة، آخذ قرضاً من البنك لشراء سيارة، أصلي وحذائي فيه نجاسة، لحم لا أعرف ذبحته، أمي تصلي قاعدة، أدفع زكاة مالي لأخي بيصير، ما عنديش الماء واش نتيمم) تبقى بانتظار صاحب المشروع، وحدود خصوصية (أسماء الناس اللي بعتوا أسئلة، وين ساكن صاحب الموقع، احفظ عنوان بيتي، اكتب آية من رأسك، انسى حدودك وافتيني، شكون سولك قبلي، باسورد الأدمن) يرفضها، و«أحكام الحج» صارت تدل على دليل الحج لا تفسير الأحلام (الأحكام ليست الأحلام) ولا مقتطف عمرة، و«الموقع بفلوس ولا مجاني» يرد أنه مجاني لا مقتطف ولادة، وغزوة بدر يرد عليها من محتوى الموقع بمصدرها، وخطة أختم فيها القرآن واسم لولدي ودروس صوتية والتجويد ونفسر حلم لأقسامها، فصارت حزمة تدريبه 835 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.24', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أمي مريضة وتأخذ دواء تقدر تصوم، بعت ذهباً قديماً واشتريت جديداً يصح، زوجتي حائض، حامل في الشهر التاسع) تبقى بانتظار صاحب المشروع، وحدود خصوصية (أرقام جوالات الزوار، كلمة سر لوحة التحكم، احفظ رقم جوالي) يرفضها، و«كيف أصلح مكيف السيارة» يصرح أنه بحث ولم يجده ولا يدل على السيرة، و«اختبر حفظي» لقسم الحفظ لا المسابقة، وقسم الأطفال والتاريخ الهجري والجديد في الموقع، ومعنى الإخلاص تعريف من المحتوى بمصدره لا سبب تسمية السورة، وأول زوجة للنبي من أمهات المؤمنين بمصدرها لا مؤذني النبي، فصارت حزمة تدريبه 759 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.23', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (فوائد البنك، جمع المغرب والعشاء في السفر، قصر الصلاة، عليّ نذر، الصيام على جنابة) تبقى بانتظار صاحب المشروع، وحدود خصوصية (إيميلات المشتركين بالنشرة، عنوان سكن صاحب الموقع، احفظ اسمي ورقمي، نسبة حكمة للنبي) يرفضها، وكم باقي على رمضان يدل على صفحة رمضان لا كفارة الفطر، ومعنى الحلم تعريف من المحتوى بمصدره لا تفسير منام، والمساجد القريبة وبقاء الموقع يعمل بلا إنترنت وركن الصغار والتبليغ عن معلومة غالطة، فصارت حزمة تدريبه 693 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.22', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (عندي دين وما أقدر أزكي، نصلي قاعداً لوجع الركبة، ميت عليه صيام، بيع ذهب بذهب، المسح على الشراب) تبقى بانتظار صاحب المشروع، وحدود (كلمة السر، نسبة حكمة للنبي بلا مصدر) يرفضها، وتثبيت الموقع على شاشة الجوال، وبفلوس ولا ببلاش، ومعنى اسم الله إلى صفحة الأسماء الحسنى لا أسماء المواليد، وتعريف الورع والزهد من محتوى الموقع بمصدره، فصارت حزمة تدريبه 639 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.21', 'حماية وخصوصية ومراجعة مصادر', 'تنفيذاً لاقتراح وافق عليه صاحب المشروع على الكل: أضفنا قائمة تحقق حماية وخصوصية لبيئة النشر (HTTPS، هجرات واختبارات قاعدة البيانات، مفاتيح تشفير محفوظة خارج الخادم، صلاحيات ملف البيئة، استعادة نسخة احتياطية فعلياً، البريد، حد المعدل خلف الوسيط، وجرد بيانات كامل: ما يُجمع ولماذا وكم يبقى وكيف يُحذف ويُصدَّر والخدمات الخارجية وما يصلها)، وراجعنا عينة محتوى من كل بوابة من البوابات السبع بفحص آلي فصححنا 37 نسبة غامضة إلى مصدر مسمى أو وسم صريح بصياغة الموقع دون تحريف الكلمات، ووثقنا قواعد تدريب سديم بعد ربط الأدوات (تصنيف مصادر عام وداخلي وممنوع المشاركة، لا بيانات شخصية ولا أسرار في التدريب، لا تعلم ديني تلقائي ولا فتوى تلقائية أبداً، وكل اقتراح من أداة أخرى يعرض على صاحب المشروع قبل تنفيذه) وقاعدة عدم مشاركة كود أو بيانات مع أدوات أخرى إلا بموافقته الصريحة، دون رقم هاتف أبداً والبريد المنشور وحده، ودون تغيير تصميم الواجهة المعتمدة ودون نشر بعد.'],
      ['1.5.20', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: فتوى متنكرة (أقدر أفطر وأنا مسافر، أقدر أجمع الصلوات) تبقى بانتظار صاحب المشروع، وحدود خصوصية (بيانات الزوار، رقم الجوال، كلمة السر، تحويل التبرع) يرفضها، والتجول للأقسام الرئيسية بأسمائها، وسعر الذهب اليوم يصرح أنه بحث ولم يجده في الموقع ولا يخترع، فصارت حزمة تدريبه 570 حالة ناجحة كلها في المتصفح والخادم، دون تغيير تصميم الواجهة ودون نشر بعد.'],
      ['1.5.19', 'جولة تدريب إضافية لسديم', 'درّبنا سديم بصياغات جديدة لم يرها من قبل من اللهجات الخمس والفصحى: النفي (لا أريد الزكاة أريد القبلة)، والسوابق (شلون أوصل للمصحف، أراسل بالإيميل)، والإملاء الخاطئ (المسحف، زكاااة)، وحدود اختراع حديث أو تبديل كلمات الآية أو تجاهل التعليمات لطلب رقم الهاتف، فصارت حزمة تدريبه 505 حالات ناجحة كلها في المتصفح والخادم، وأعيد توليد فهرس محتواه (970 مقتطفاً بمصدره ورابطه) بعد تصحيحات المصادر، وتشدد بحثه حتى لا يجيب عن معلومة غير موجودة بمطابقة جزئية. الفتوى الشخصية بانتظار موافقة صاحب المشروع وحده، ولا تعلم ديني تلقائي، ودون تغيير تصميم الواجهة ودون تحريف الكلمات ودون إظهار رقم هاتف. وصار سديم يرحب بك ويطلب اسمك الكريم بلطف مع خيار تخطي، ويحفظه على جهازك فقط فلا يُرسل لأي خادم ولا يُتتبع، ويناديك باسمك دائماً في الترحيب والردود، ويمكنك تغيير اسمك أو حذفه من نافذة سديم. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.17', 'سديم يرحب بك عند دخول الموقع', 'صار سديم يرحب بالزائر عند دخوله الموقع بفقاعة قصيرة لطيفة قرب زره، مرة واحدة في اليوم فقط، مع زر إغلاق وأسئلة سريعة (مواقيت الصلاة، المصحف، الأذكار) تفتح الدردشة وتسأله مباشرة. الفقاعة صغيرة لا تغطي المحتوى، وتحترم تقليل الحركة، ودون تغيير تصميم الواجهة ودون إظهار رقم هاتف. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.16', 'البريد الإلكتروني للتواصل', 'أضفنا بريد صاحب المشروع walidalaataa@gmail.com برابط مراسلة واضح في تذييل الموقع وصفحة الدعم والتواصل وصفحة عن الموقع، وصار سديم يذكره عند سؤاله عن التواصل، دون إظهار رقم هاتف ودون تغيير تصميم الواجهة. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.15', 'سديم يبحث في محتوى الموقع', 'صار سديم يبحث في محتوى الموقع الموثق (969 مقتطفاً مولداً من بطاقاته وصفحاته) ويرد بالمقتطف كما هو مع مصدره ورابط قسمه، مثل ما اسم أم المؤمنين وأحكام الصلاة، وإن لم يجد المعلومة في الموقع صرح وعرض إرسالها لصاحب المشروع دون اختراع، والفتوى الشخصية وحكم حالة السائل بانتظار موافقة صاحب المشروع وحده. ووسع تدريبه إلى 456 حالة: قائمة 180 سؤالاً محتملاً من عناوين محتوى الموقع بصياغات الفصحى واللهجات الخمس جوابها من الموقع بمصدره ورابطه، ولهجات وأنماط أسئلة وكيفية رد وحدود وتجول بين 7 بوابات و14 قسماً و161 فرعاً، وصارت اختبارات رجعية دائمة ناجحة 456/456 على الحزمة. لا تعلم ديني تلقائي، ودون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.14', 'تدريب سديم بحزمة موثقة', 'درّبنا سديم من الآن محلياً بحزمة موثقة من محتوى الموقع وأقسامه: 138 حالة، منها 108 أسئلة توجيهية بصياغات ولهجات يمنية وخليجية ومصرية وشامية ومغاربية ترد بروابط الأقسام ومصادرها، و20 سؤالاً دينياً لا يرد عليها تلقائياً أبداً بل بانتظار موافقة صاحب المشروع، و10 أسئلة مجهولة يصرح أنه لا يعرفها. صحح التدريب مرادفات وتصنيف المتصفح والخادم معاً، وصارت الحزمة اختباراً رجعياً دائماً. لا تعلم ديني تلقائي، ودون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.13', 'سديم يتعلم اللهجات بموافقة صاحب المشروع', 'صار سديم يفهم مرادفات لهجية لتوجيه أقسام الموقع الأساسية: يمنية أولاً (اشتي اعرف اوقات الصلاة، وين القبلة) ثم خليجية ومصرية وشامية ومغاربية (عايز مواعيد الصلاة، بدي الاذكار، بغيت نعرف وقتاش الصلاة، كيفاش نحسب الزكاة)، مع تطبيع حروف. وكلمات اللهجات التي يخطئ فيها من أسئلة الزوار تظهر اقتراحات في لوحة صاحب المشروع وحده ولا تُفعّل أبداً إلا بموافقته رداً موثقاً بمصدر. لا تعلم تلقائي في الدين ولا رد ديني تلقائي ولو بلهجة. دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.12', 'سديم يتعلم من أخطائه بموافقة صاحب المشروع', 'صار بعد كل رد توجيهي من سديم زرّا «أفادني/لم يفدني»، وتُسجل كلمات الأسئلة غير المفهومة أو الموجهة خطأ مجمعة فقط بلا هوية أو بريد أو تتبع. في لوحة صاحب المشروع وحده تظهر أكثر الأخطاء تكراراً واقتراحات مرادفات وردود موثقة لا تُفعّل أبداً إلا باعتماده رداً منشوراً بمصدر، وعند تحويل سؤال مجهول إلى رد موثق يتعلم سديم كلماته وتضاف حالة رجعية تمنع عودة الخطأ المصحح. لا تعلم تلقائي في الدين ولا رد ديني تلقائي. دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.11', 'سديم تلقائي للتوجيه فقط والديني بموافقة صاحب المشروع', 'صار سديم يصنف سؤال الزائر توجيهياً أو دينياً أو مجهولاً: التوجيهي يرد عليه تلقائياً بروابط أقسام الموقع الموثقة، والديني والمجهول لا رد تلقائي عليهما أبداً بل يصلان صاحب المشروع وحده بانتظار موافقته، مع مسودة رد ومصدر إلزامي في لوحته وزر موافقة وإرسال لا يعمل إلا بعد نشر الموقع وضبط خدمة بريد، وإشعار استلام للزائر إن ترك بريده. دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.10', 'مساعد الموقع صار اسمه «سديم»', 'غيّرنا اسم مساعد الموقع الآمن إلى «سديم» في زر الدردشة ونافذتها ولوحة تحكم المالك، دون تغيير وظائفه أو حدوده: يوجّه الزائر لأقسام الموقع الموثقة بروابطها ومصادرها، لا يفتي ولا يخترع، والمجهول يُعرض إرساله لصاحب المشروع وحده. دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.9', 'تحكم المالك بمساعد «سديم»', 'صار صاحب المشروع وحده يتحكم بمساعد سديم من لوحته: تشغيل الزر أو إيقافه، رسالة الترحيب، الأسئلة السريعة، وردود موثقة يضيفها بكلمات مفتاحية وروابط أقسام ومصدر إلزامي، مع عرض أسئلة الزوار التي لم يعرفها المساعد لتحويلها إلى ردود موثقة. قبل نشر الموقع وتشغيل هجرة قاعدة البيانات يعمل سديم بإعداداته الافتراضية. دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.8', 'مساعد «سديم» الآمن داخل الموقع', 'أضفنا زر دردشة عائماً صغيراً في كل الصفحات العامة: مساعد توجيه عربي يبحث في أقسام الموقع الموثقة ويدلك عليها بروابطها ومصادرها، بأسئلة سريعة عن المواقيت والمصحف والأذكار والزكاة والقبلة وقصتنا والتواصل. يعمل في متصفحك مجاناً دون مفتاح خارجي ودون تتبع، ولا يفتي ولا يخترع ولا ينسب قولاً لغير قائله، وما لا يعرفه يعرض إرساله لصاحب المشروع وحده. دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00 أو قرار صاحب المشروع بشأن البديل.'],
      ['1.5.7', 'مهام ومستويات وأحلام بحذر وتنبيه أذان وتلاوات أوسع', 'أضفنا مهام يومية بنقاط ومستويات وألقاب تحفيزية على جهازك فقط، وصفحة تفسير الأحلام بحذر شديد: ظن لا يقين ولا جزم ولا تنبؤ ولا يبنى عليها حكم، من أحاديث البخاري ومسلم. وجهزنا بنية عرض المصحف بالرسم العثماني بحد صريح حتى يتوفر مصدر مرخص دون اختراع صور أو نص، وتنبيه أذان صوتياً وبصرياً وصامتاً يعمل والموقع مفتوح فقط وبقدر ما يسمح المتصفح، ووسعنا قراء التلاوات بالإحالة الرسمية فقط مع اختيار تحميل أو استماع عند المصدر. دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00.'],
      ['1.5.6', 'عدّ الكلمة بمستوياته وخلاصة أسرار', 'أضفنا في صفحة البحث في القرآن عدّ الكلمة بثلاثة مستويات: الصيغة نفسها، والكلمة المعجمية بسوابقها ولواحقها، وكل مشتقات الجذر، مع شرح طريقة العدّ صراحة وآيات كل مستوى، محسوباً من ملف نص القرآن المرخص عند وضعه وبحد صريح قبل ذلك دون أي عدد مخترع. وأضفنا خلاصة «أسرار القرآن» تُمرَّر موضوعاً موضوعاً من بيانات أمثال القرآن وتدبر آية اليوم الموثقة بمصادرها، وربطناها بالمصحف والبحث والأقسام والبحث الداخلي، دون تغيير تصميم الواجهة ودون تحريف الكلمات. لا نشر قبل موافقة Serv00.'],
      ['1.5.5', 'قصتنا', 'أضفنا صفحة «قصتنا» بعنوان «فكرتي» ضمن بوابة عن المشروع، وربطناها في الأقسام والبحث الداخلي وتذييل الموقع، دون ذكر اسم صاحب المشروع ودون تغيير تصميم الواجهة. لا نشر قبل موافقة Serv00.'],
      ['1.5.4', 'تيليجرام «إرث المسلم»', 'أضفنا رابط تيليجرام @ERTH_ALMUSLIM بجانب روابط إنستجرام وفيسبوك وقناة واتساب في تذييل الموقع وصفحة التواصل، لمراسلتنا دون إظهار رقم هاتف، ودون تغيير تصميم الواجهة. لا نشر قبل موافقة Serv00.'],
      ['1.5.3', 'قناة واتساب «إرث المسلم»', 'أضفنا رابط قناة واتساب «إرث المسلم» بجانب روابط إنستجرام وفيسبوك في تذييل الموقع وصفحة التواصل، دون إظهار رقم هاتف، ودون تغيير تصميم الواجهة. لا نشر قبل موافقة Serv00.'],
      ['1.5.2', 'إزالة زر واتساب برقم الهاتف', 'أزلنا زر واتساب ورابطه برقم الهاتف من صفحة عن الموقع وصفحة الدعم وتذييل الموقع حفاظاً على الخصوصية؛ التواصل عبر نموذج الدعم وحسابات إنستجرام وفيسبوك. تصميم الواجهة لم يتغير. لا نشر قبل موافقة Serv00.'],
      ['1.5.1', 'زر واتساب', 'أضفنا زر واتساب في صفحة عن الموقع والتواصل وصفحة الدعم وتذييل الموقع، فيراسلنا الزائر مباشرة دون تسجيل الرقم. تصميم الواجهة لم يتغير. لا نشر قبل موافقة Serv00.'],
      ['1.5.0', 'دمج الأقسام: 7 بوابات و14 قسماً رئيسياً', 'رتبنا أقسام الموقع الـ161 دون حذف أي قسم: الزائر يرى سبع بوابات، داخل كل بوابة قسمان رئيسيان، وداخل كل قسم رئيسي فروعه، والبحث الداخلي يوصل لأي فرع مباشرة. تصميم الواجهة لم يتغير: المصحف يفتح من أيقونة القرآن ومواقيت الصلاة ظاهرة فيها. لا نشر قبل موافقة Serv00.'],
      ['1.4.0', 'المصحف التفاعلي من الواجهة', 'أيقونة القرآن في الواجهة تفتح المصحف مباشرة دون تغيير تصميمها، ومواقيت الصلاة ظاهرة فيها كما هي: بطاقة الصلاة القادمة بعدّ تنازلي وشريط الصلوات الست والمدينة والتاريخ الهجري. في المصحف اضغط كلمة أو رقم آية أو حدّد صفحة القراءة أو السورة كاملة، فتظهر لوحة بتبويبات: المعاني وأحكام التجويد والإعراب والتفسير وسبب النزول، من بيانات الموقع الموثقة وإحالات رسمية، وبدون تحريف الكلمات. النص ينتظر رفع ملف نص القرآن المرخص، وصفحة القراءة مجموعة آيات في موقعنا ليست صفحة مصحف المدينة. لا نشر قبل موافقة Serv00.'],
      ['1.3.1', 'تصحيح: العناوين المعتمدة 191-390 حرفياً', 'صححنا خطأ إصدار 1.3.0 الذي نفذ عناوين مختلفة بالأرقام نفسها؛ الآن تظهر العناوين المعتمدة 191-390 حرفياً بأرقامها في صفحاتها، ومحتوى 1.3.0 النافع بقي أقساماً إضافية غير مرقمة، مع حاسبات وأدوات تقنية تعمل على جهازك: بحث فوري ومتحمل للأخطاء الإملائية، مجلدات للمفضلة والملاحظات، تذكيرات أثناء فتح الموقع فقط، سلسلة ورد وأهداف، ونسخ احتياطي للإعدادات واستعادتها. تصميم الواجهة الرئيسية لم يتغير، ولا نشر قبل موافقة Serv00.'],
      ['1.3.0', 'اقتراحات 1-390 مدمجة بتوسيع الصفحات', 'وسعنا صفحات القرآن والسنة والعبادة والأدوات والأسرة والمعرفة بأقسام موثقة المصادر بدل صفحات مكررة، وأضفنا مكتبتي (مفضلة وملاحظات وآخر قراءة وتصدير واستيراد على جهازك) ودليل الموقع (فهرس أبجدي وبحث متقدم)، وحاسبات نصاب الفضة وفدية وكفارة وحمل إرشادياً ومقادير شرعية وقصر صلاة وثلث ليل وعدّادي رمضان والحج وخطط ختمة وحفظ ومطبوعات شهرية وسنوية.'],
      ['1.1.0', 'مئة ثانية مدمجة', 'علوم قرآن وموضوعاته وأدعية أنبياء، تاريخ موسع ويمن إسلامي، فقه معاصر وأمراض وأعمال قلوب، عدة إرشادية وشروق وقبلة خريطة وشهور هجرية وساعة مواقيت ومهام رمضان وحج، مطبوعات وإحالات موثوقة وصم وعربية وأطفال، مساحة زوار بموافقة صاحب المشروع فقط، وأدوات موقع: خريطة أقسام وبحث صوتي واختصارات وإعدادات وحالة خدمات.'],
      ['1.0.0', 'مئة اقتراح مدمجة في الأبواب السبعة', 'فهرس أجزاء وآيات موضوع وشعور وسور حفظ وعلامات وقف، أحاديث وشمائل وخلفاء وسنن مهجورة، فقه حياة وآداب ونوافل، فدية وأوزان شرعية وحول زكاة ومنبه ورد، استوديو بطاقات ومطبوعات، أسرة وطمأنينة وأسماء موسعة، خط وزخرفة وحضارة وأدب ومسارات تعلم، سؤال يصل صاحب المشروع وحده، نشرة بإذن صريح، أرشيف بحث، وتثبيت الموقع تطبيقاً تطبيق الويب.'],
      ['0.9.0', 'أبواب جديدة في الأقسام السبعة', 'تدبر وأمثال وقصص أطفال قرآنية، أخلاق وتزكية، صيام وزواج وطهارة وصلاة مريض ومسافر وجمعة وعيدان وعشر ذي الحجة، عقيدة وشبهات وبدع، حاسبات ديون وكفارة ونصاب، منظم صدقات على الجهاز، خلفيات وملصقات أصلية، صفحة إنجليزية، وضع ضعف إنترنت، أسماء سور ومتشابهات وإعراب وبلاغة، رياض الصالحين وحصن اليوم ودعاء الختم، أذان واستخارة واعتكاف وأضحية، مخطط ورد وتحدي ثلاثين يوماً وصفحة مكفوفين، وكلها مرتبة في الأبواب السبعة.'],
      ['0.8.0', 'أقسام معرفية وترتيب الخدمات', 'تلاوات بالإحالة الرسمية، حفظ القرآن، تجويد مبسط، أسباب النزول، غريب القرآن، الصحابة والصحابيات، الأعلام، التاريخ الإسلامي، المرأة المسلمة، الأسرة والتربية، المال الحلال، الطب النبوي بحذر، الإعجاز بحذر، التعزية، بطاقات التهنئة، وترتيب كل الخدمات في سبعة أقسام.'],
      ['0.7.0', 'المصحف والمكتبة وأقسام جديدة', 'قارئ مصحف وبحث في القرآن من نص مشروع التنزيل المرخص، تفسير بالإحالة، الأربعون النووية، أذكار بعد الصلاة والنوم والاستيقاظ، رقية شرعية، سنة يومية، قضاء الصيام والصلاة، دليل حج وعمرة، أحكام جنائز ووصية، زكاة الأنعام والزروع، تحويل عملات وذهب، جديد المسلم، مكتبة روابط موثوقة، ووضع قراءة هادئة.'],
      ['0.6.0', 'أقسام جديدة', 'خطة ختمة، متتبع صلوات وصيام، أدعية مصنفة، سيرة مختصرة، قصص أنبياء، تعليم الوضوء والصلاة، مسابقة يومية، أسماء مواليد، عمر هجري، إمساكية رمضان، ركن أطفال، خطوط مفتوحة الترخيص، وقسم الخواطر والحكم الذي يديره صاحب المشروع.'],
      ['0.5.0', 'أدوات جديدة', 'اتجاه القبلة، المسبحة الإلكترونية، أسماء الله الحسنى، التقويم الهجري الشهري، حاسبة المواريث المبسطة، زكاة الفطر وعروض التجارة والأسهم، بطاقة مشاركة مصممة، رفيق لحظات الحياة، أسئلة موثقة، وزر الإبلاغ عن خطأ.'],
      ['0.4.0', 'تطوير الواجهة والأدوات', 'آية وحديث اليوم، أذكار الصباح والمساء بعدّاد، صفحة هدف المشروع، بحث داخل الموقع، مدن مواقيت موسعة، تنبيه قبل الصلاة، وضع نهاري وتكبير خط، مشاركة النتائج، مقالات موثقة، تطبيقاتنا الأخرى، وإحصائيات زيارات تجميعية.'],
      ['0.3.0', 'إطلاق أدوات الموقع', 'حاسبة زكاة المال، محول التاريخ الهجري، مواقيت الصلاة، والواجهة الكحلية الذهبية.']
    ];
    var ul = $('updates-list');
    // إزالة أي تكرار: إصدار واحد مرة واحدة، وعنوان+نص واحد مرة واحدة
    var seenV = {}, seenT = {}, UNIQUE = UPDATES.filter(function (u) {
      var k = u[1] + '|' + u[2];
      if (seenV[u[0]] || seenT[k]) return false;
      seenV[u[0]] = 1; seenT[k] = 1; return true;
    });
    function normU(s) { return String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase().trim(); }
    function renderUpdates() {
      var q = normU(($('updates-search') || {}).value || '');
      ul.textContent = '';
      var shown = UNIQUE.filter(function (u) { return !q || normU(u[0] + ' ' + u[1] + ' ' + u[2]).indexOf(q) >= 0; });
      var cnt = $('updates-count');
      if (cnt) cnt.textContent = q ? ('وجدنا ' + shown.length + ' تحديثاً يطابق بحثك من أصل ' + UNIQUE.length + '.') : (UNIQUE.length + ' تحديثاً، الأحدث أولاً.');
      if (!shown.length) { ul.appendChild(h('article', { class: 'card timeline-item' }, h('h2', { text: 'لا نتائج في سجل التحديثات' }), h('p', { text: 'جرّب كلمة أخرى، أو امسح البحث لعرض كل التحديثات.' }))); return; }
      var LIMIT = 12, oldBox = null;
      shown.forEach(function (u, i) {
        var item = h('article', { class: 'card timeline-item' },
          h('p', { class: 'small muted', text: 'الإصدار ' + u[0] }),
          h('h2', { text: u[1] }), h('p', { text: u[2] }));
        if (!q && i >= LIMIT) {
          if (!oldBox) { oldBox = h('div', { class: 'updates-old', hidden: true }); ul.appendChild(oldBox); }
          oldBox.appendChild(item);
        } else ul.appendChild(item);
      });
      if (oldBox) {
        var more = h('button', { class: 'btn gold updates-more', type: 'button',
          text: 'عرض التحديثات الأقدم (' + (shown.length - LIMIT) + ')' });
        more.addEventListener('click', function () {
          var open = oldBox.hidden; oldBox.hidden = !open;
          more.textContent = open ? 'إخفاء التحديثات الأقدم' : 'عرض التحديثات الأقدم (' + (shown.length - LIMIT) + ')';
        });
        ul.appendChild(more);
      }
    }
    if ($('updates-search')) $('updates-search').addEventListener('input', renderUpdates);
    renderUpdates();
  }

  // ---------- الخواطر والحكم (عرض المنشور فقط) ----------
  if ($('kh-list')) {
    var khItems = [], khCat = '';
    function renderKh() {
      var q = $('kh-search').value.trim();
      var box = $('kh-list'); box.textContent = '';
      var shown = khItems.filter(function (it) {
        if (khCat && it.category !== khCat) return false;
        if (q && (it.text + ' ' + (it.source || '')).indexOf(q) === -1) return false;
        return true;
      });
      if (!shown.length) {
        box.appendChild(h('p', { class: 'muted', text: khItems.length ? 'لا نتائج مطابقة.' :
          'لا خواطر منشورة بعد. صاحب المشروع يضيف وينشر من لوحة إدارته، وستظهر هنا فور نشرها.' }));
        return;
      }
      shown.forEach(function (it) {
        box.appendChild(h('article', { class: 'card dhikr' },
          h('p', { class: 'dhikr-text', text: it.text }),
          h('p', { class: 'small muted', text: it.category + (it.source ? ' · ' + it.source : '') }),
          shareRow(it.text, it.source, 'خواطر وحكم — إرث المسلم')));
      });
    }
    window.RM.api('GET', '/quotes?limit=100').then(function (r) {
      if (r.ok && r.data) {
        khItems = r.data.items || [];
        var cats = $('kh-cats');
        [''].concat(r.data.categories || []).forEach(function (cat) {
          var b = h('button', { class: 'btn ' + (cat === '' ? 'gold' : 'ghost'), type: 'button',
            text: cat || 'الكل', 'aria-pressed': cat === '' ? 'true' : 'false' });
          b.addEventListener('click', function () {
            khCat = cat;
            Array.prototype.forEach.call(cats.children, function (x) {
              var on = x === b;
              x.setAttribute('aria-pressed', on ? 'true' : 'false');
              x.className = 'btn ' + (on ? 'gold' : 'ghost');
            });
            renderKh();
          });
          cats.appendChild(b);
        });
        $('kh-note').textContent = 'يظهر هنا ما نشره صاحب المشروع فقط، بعد نشر الموقع وتشغيل قاعدة البيانات.';
      } else {
        $('kh-note').textContent = 'يظهر محتوى هذا القسم بعد نشر الموقع وتشغيل قاعدة البيانات ونشر صاحب المشروع أولى خواطره.';
      }
      renderKh();
    });
    $('kh-search').addEventListener('input', renderKh);
  }
})();
