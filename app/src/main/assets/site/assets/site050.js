// صفحات 0.5.0: القبلة، المسبحة، الأسماء الحسنى، التقويم، المواريث، الفطر والأسهم،
// بطاقة المشاركة، رفيق لحظات الحياة، الأسئلة الموثقة، الإبلاغ عن خطأ.
// كل معلومة دينية بمصدر مسمى، والحساب محلي في متصفح الزائر.
(function () {
  'use strict';
  var T = window.RMTools, h = window.RM.h;
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 2 }); }
  function resultBox(el, lines, warn, shareTitle) {
    el.textContent = '';
    var box = h('div', { class: 'alert' + (warn ? ' warning' : ' info') });
    lines.forEach(function (l) { box.appendChild(h('p', { text: l })); });
    if (!warn && shareTitle) {
      var txt = shareTitle + '\n' + lines.join('\n') + '\n— من موقع إرث المسلم';
      box.appendChild(h('p', { class: 'share-row' },
        h('button', { class: 'btn sm ghost', type: 'button', text: 'نسخ النتيجة', onclick: function () { window.RM.copy(txt); } }),
        h('a', { class: 'btn sm ghost', href: 'https://wa.me/?text=' + encodeURIComponent(txt), target: '_blank', rel: 'noopener noreferrer', text: 'مشاركة واتساب' }),
        h('button', { class: 'btn sm ghost', type: 'button', text: 'بطاقة صورة', onclick: function () {
          try { localStorage.setItem('rm_card', JSON.stringify({ title: shareTitle, text: lines.join('\n'), src: 'موقع إرث المسلم' })); } catch (e) {}
          location.href = '/share-card.html';
        } })));
    }
    el.appendChild(box);
  }

  // ---------- 1: اتجاه القبلة ----------
  if ($('q-city')) {
    var CITIES = [["صنعاء، اليمن", 15.3694, 44.191], ["عدن، اليمن", 12.7855, 45.0187], ["تعز، اليمن", 13.5789, 44.0219], ["الحديدة، اليمن", 14.7979, 42.9545], ["إب، اليمن", 13.9667, 44.1833], ["ذمار، اليمن", 14.5425, 44.405], ["المكلا، اليمن", 14.5425, 49.1243], ["سيئون، اليمن", 15.9437, 48.7881], ["مأرب، اليمن", 15.4553, 45.3239], ["صعدة، اليمن", 16.9402, 43.7638], ["حجة، اليمن", 15.6944, 43.6031], ["عمران، اليمن", 15.6594, 43.9449], ["المحويت، اليمن", 15.4758, 43.5458], ["ريمة (الجبين)، اليمن", 14.6333, 43.7167], ["البيضاء، اليمن", 13.9783, 45.5736], ["الضالع، اليمن", 13.6959, 44.7308], ["الحوطة (لحج)، اليمن", 13.0594, 44.8822], ["زنجبار (أبين)، اليمن", 13.1286, 45.3803], ["عتق (شبوة)، اليمن", 14.5333, 46.8333], ["الغيظة (المهرة)، اليمن", 16.2167, 52.1833], ["حديبو (سقطرى)، اليمن", 12.65, 54.0167], ["مكة المكرمة", 21.4266, 39.8256], ["المدينة المنورة", 24.4672, 39.6111], ["الرياض", 24.7136, 46.6753], ["جدة", 21.4858, 39.1925], ["القاهرة", 30.0444, 31.2357], ["الإسكندرية", 31.2001, 29.9187], ["عمّان", 31.9454, 35.9284], ["القدس", 31.7683, 35.2137], ["غزة", 31.5017, 34.4668], ["رام الله", 31.9038, 35.2034], ["بغداد", 33.3152, 44.3661], ["البصرة", 30.5085, 47.7835], ["الموصل", 36.335, 43.1189], ["دمشق", 33.5138, 36.2765], ["حلب", 36.2021, 37.1343], ["بيروت", 33.8938, 35.5018], ["الدوحة", 25.2854, 51.531], ["دبي", 25.2048, 55.2708], ["أبوظبي", 24.4539, 54.3773], ["الشارقة", 25.3463, 55.4209], ["الكويت", 29.3759, 47.9774], ["مسقط", 23.588, 58.3829], ["المنامة", 26.2285, 50.586], ["الخرطوم", 15.5007, 32.5599], ["الجزائر", 36.7538, 3.0588], ["وهران", 35.6969, -0.6331], ["الرباط", 34.0209, -6.8416], ["الدار البيضاء", 33.5731, -7.5898], ["تونس", 36.8065, 10.1815], ["طرابلس", 32.8966, 13.1938], ["بنغازي", 32.1167, 20.0667], ["نواكشوط", 18.0858, -15.9785], ["مقديشو", 2.0469, 45.3182], ["جيبوتي", 11.5721, 43.1456], ["إسطنبول", 41.0082, 28.9784], ["كوالالمبور", 3.139, 101.6869], ["جاكرتا", -6.2088, 106.8456], ["لندن", 51.5074, -0.1278], ["نيويورك", 40.7128, -74.006]];
    var citySel = $('q-city');
    CITIES.forEach(function (c, i) { citySel.appendChild(h('option', { value: i, text: c[0] })); });
    var bearing = null;
    function applyCity() { var c = CITIES[Number(citySel.value)]; $('q-lat').value = c[1]; $('q-lng').value = c[2]; calc(); }
    function calc() {
      try {
        bearing = T.qiblaBearing($('q-lat').value, $('q-lng').value);
        var needle = $('q-needle');
        if (needle) needle.setAttribute('transform', 'rotate(' + bearing.toFixed(1) + ' 100 100)');
        resultBox($('q-result'), [
          'اتجاه القبلة من موقعك: ' + bearing.toFixed(1) + '° من الشمال باتجاه عقارب الساعة، أي نحو ' + T.bearingName(bearing) + '.',
          'وجّه أعلى هاتفك نحو الشمال ثم انحرف بمقدار الزاوية، أو فعّل بوصلة الجهاز الحية. قارن بمسجد حيّك عند الشك.'
        ], false, 'اتجاه القبلة — إرث المسلم');
      } catch (e) { resultBox($('q-result'), ['تحقق من خطي العرض والطول.'], true); }
    }
    citySel.addEventListener('change', applyCity);
    $('q-calc').addEventListener('click', calc);
    try { // مدينة الزائر المحفوظة من صفحة المواقيت إن وُجدت
      var saved = JSON.parse(localStorage.getItem('rm_prayer') || 'null');
      if (saved && saved.city) { var idx = CITIES.findIndex(function (c) { return c[0] === saved.city; }); if (idx >= 0) citySel.value = String(idx); }
    } catch (e) {}
    applyCity();
    $('q-geo').addEventListener('click', function () {
      if (!navigator.geolocation) return window.RM.toast('متصفحك لا يدعم تحديد الموقع', true);
      navigator.geolocation.getCurrentPosition(function (pos) {
        $('q-lat').value = pos.coords.latitude.toFixed(4);
        $('q-lng').value = pos.coords.longitude.toFixed(4);
        calc(); window.RM.toast('حُسبت القبلة من موقعك الحالي');
      }, function () { window.RM.toast('تعذّر الحصول على الموقع؛ اختر مدينتك يدوياً', true); }, { timeout: 10000 });
    });
    var compassOn = false;
    function onOrient(ev) {
      var heading = null;
      if (typeof ev.webkitCompassHeading === 'number') heading = ev.webkitCompassHeading;
      else if (ev.alpha != null) heading = 360 - ev.alpha;
      if (heading == null || bearing == null) return;
      var needle = $('q-needle');
      if (needle) needle.setAttribute('transform', 'rotate(' + ((bearing - heading + 360) % 360).toFixed(1) + ' 100 100)');
    }
    function stopCompass() {
      compassOn = false;
      window.removeEventListener('deviceorientationabsolute', onOrient, true);
      window.removeEventListener('deviceorientation', onOrient, true);
      $('q-compass').textContent = 'فعّل بوصلة الجهاز الحية';
      $('q-compass').setAttribute('aria-pressed', 'false');
    }
    window.addEventListener('pagehide', stopCompass, { once: true });
    $('q-compass').addEventListener('click', function () {
      if (compassOn) { stopCompass(); $('q-note').textContent = 'أُوقفت البوصلة الحية؛ الزاوية المحسوبة باقية أعلاه.'; calc(); return; }
      function listen() {
        if (compassOn) return; compassOn = true;
        window.addEventListener('deviceorientationabsolute', onOrient, true);
        window.addEventListener('deviceorientation', onOrient, true);
        $('q-compass').textContent = 'أوقف بوصلة الجهاز الحية';
        $('q-compass').setAttribute('aria-pressed', 'true');
        $('q-note').textContent = 'البوصلة الحية مفعلة: أدر هاتفك حتى يستقر السهم الذهبي مشيراً للأمام، فذلك اتجاه القبلة. عايِر البوصلة بحركة ثمانية إن اضطربت.';
      }
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (p) {
          if (p === 'granted') listen(); else window.RM.toast('لم يُسمح ببوصلة الجهاز', true);
        }).catch(function () { window.RM.toast('تعذّر تفعيل البوصلة', true); });
      } else if (window.DeviceOrientationEvent) listen();
      else window.RM.toast('جهازك لا يدعم البوصلة الحية؛ استخدم الزاوية', true);
    });
  }

  // ---------- 2: المسبحة الإلكترونية ----------
  if ($('t-dhikr')) {
    // كل ذكر بمصدر يطابق لفظه نفسه وبأرقام الحديث من مصدره الموثق 1.5.82
    var ADHKAR = [
      ['سبحان الله', 'قال ﷺ: «أحب الكلام إلى الله أربع: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر» رواه مسلم، حديث رقم 2137'],
      ['الحمد لله', 'قال ﷺ: «الطهور شطر الإيمان، والحمد لله تملأ الميزان» رواه مسلم، حديث رقم 223'],
      ['الله أكبر', 'قال ﷺ: «أحب الكلام إلى الله أربع: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر» رواه مسلم، حديث رقم 2137'],
      ['لا إله إلا الله', 'قال ﷺ: «أفضل الذكر لا إله إلا الله، وأفضل الدعاء الحمد لله» رواه الترمذي، حديث رقم 3383، وقال: حسن غريب'],
      ['سبحان الله وبحمده', 'قال ﷺ: «من قال سبحان الله وبحمده في يوم مائة مرة حطت خطاياه وإن كانت مثل زبد البحر» متفق عليه: البخاري حديث رقم 6405، ومسلم حديث رقم 2691'],
      ['سبحان الله العظيم', 'قال ﷺ: «كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله وبحمده، سبحان الله العظيم» متفق عليه: البخاري حديث رقم 6406، ومسلم حديث رقم 2694'],
      ['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 'قال ﷺ: «من قال لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، في يوم مائة مرة، كانت له عدل عشر رقاب، وكتبت له مائة حسنة، ومحيت عنه مائة سيئة، وكانت له حرزاً من الشيطان يومه ذلك حتى يمسي» متفق عليه: البخاري حديث رقم 6403، ومسلم حديث رقم 2691'],
      ['أستغفر الله', 'قال ﷺ: «والله إني لأستغفر الله وأتوب إليه في اليوم أكثر من سبعين مرة» رواه البخاري، حديث رقم 6307'],
      ['اللهم صلِّ على محمد وعلى آل محمد', 'قال ﷺ: «من صلى عليّ واحدة صلى الله عليه عشراً» رواه مسلم، حديث رقم 408'],
      ['لا حول ولا قوة إلا بالله', 'قال ﷺ: «ألا أدلك على كلمة من كنز من كنوز الجنة؟ قل: لا حول ولا قوة إلا بالله» متفق عليه: البخاري حديث رقم 4205، ومسلم حديث رقم 2704']
    ];
    var sel = $('t-dhikr'), count = 0, history = [], resetArmed = false, resetTimer = null;
    ADHKAR.forEach(function (d, i) { sel.appendChild(h('option', { value: i, text: d[0] })); });
    function saveTasbih() {
      try { localStorage.setItem('rm_tasbih', JSON.stringify({ dhikr: Number(sel.value), target: $('t-target').value, count: count })); } catch (e) {}
    }
    function paint() {
      $('t-count').textContent = String(count); // أرقام واضحة في كل خط؛ الصفر العربي قد يظهر مربعاً في خطوط بعض الأجهزة
      $('t-count').setAttribute('aria-label', 'اضغط عند كل تسبيحة، العدد الحالي ' + count);
      $('t-src').textContent = 'ذكر «' + ADHKAR[Number(sel.value)][0] + '» — مصدره: ' + ADHKAR[Number(sel.value)][1];
      var target = Number($('t-target').value);
      $('t-status').textContent = target ? ('أنجزت ' + count + ' من ' + target) : ('المجموع: ' + count);
      if ($('t-undo')) $('t-undo').disabled = !history.length && count === 0;
      saveTasbih();
    }
    try {
      var savedT = JSON.parse(localStorage.getItem('rm_tasbih') || 'null');
      if (savedT && ADHKAR[savedT.dhikr]) { sel.value = String(savedT.dhikr); $('t-target').value = String(savedT.target || '33'); count = Math.max(0, Number(savedT.count) || 0); }
    } catch (e) {}
    var audioCtx = null;
    function beepTasbih(done) {
      if (!$('t-sound') || !$('t-sound').checked) return;
      try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = done ? 880 : 660; g.gain.value = 0.025;
        o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + (done ? 0.16 : 0.06));
      } catch (e) {}
    }
    sel.addEventListener('change', function () { history.push(count); count = 0; paint(); });
    $('t-target').addEventListener('change', paint);
    $('t-count').addEventListener('click', function () {
      history.push(count); if (history.length > 200) history.shift();
      count++; paint();
      var target = Number($('t-target').value);
      var done = target && count >= target;
      if ($('t-vibrate').checked && navigator.vibrate) navigator.vibrate(done ? [80, 60, 80] : 15);
      beepTasbih(done);
      if (done) { window.RM.toast('بلغت الهدف، تقبل الله ذكرك'); $('t-status').textContent = 'تم الهدف ✓ — يمكنك المتابعة أو الإعادة'; }
    });
    if ($('t-undo')) $('t-undo').addEventListener('click', function () {
      count = history.length ? history.pop() : Math.max(0, count - 1); paint();
      $('t-status').textContent = 'تراجعت عن آخر نقرة — العدد الآن ' + count;
    });
    $('t-reset').addEventListener('click', function () {
      if (!resetArmed && count > 0) {
        resetArmed = true; this.textContent = 'اضغط ثانية لتأكيد التصفير';
        $('t-status').textContent = 'تنبيه: سيُصفَّر العدّاد (' + count + ') عند الضغط ثانية';
        clearTimeout(resetTimer); var btn = this;
        resetTimer = setTimeout(function () { resetArmed = false; btn.textContent = 'إعادة العدّاد'; paint(); }, 4000);
        return;
      }
      clearTimeout(resetTimer); resetArmed = false; this.textContent = 'إعادة العدّاد';
      history.push(count); count = 0; paint();
    });
    paint();
  }

  // ---------- 3: أسماء الله الحسنى ----------
  if ($('names-grid')) {
    var NAMES = [["الرحمن", "واسع الرحمة بكل خلقه"], ["الرحيم", "المنعم على عباده المؤمنين برحمته"], ["الملك", "المتصرف في ملكه كيف يشاء"], ["القدوس", "المنزه عن كل نقص وعيب"], ["السلام", "السالم من كل عيب، ومسلّم عباده"], ["المؤمن", "المصدّق وعده، ومؤمّن عباده من الظلم"], ["المهيمن", "الرقيب الحافظ على كل شيء"], ["العزيز", "الغالب الذي لا يُقهر"], ["الجبار", "العالي القاهر الذي يجبر الكسير"], ["المتكبر", "المتعالي عن صفات الخلق"], ["الخالق", "المبدع لكل شيء من العدم"], ["البارئ", "المنشئ للخلق بلا مثال سابق"], ["المصور", "المصوّر خلقه كيف يشاء"], ["الغفار", "كثير المغفرة لعباده"], ["القهار", "الغالب لكل شيء"], ["الوهاب", "كثير العطاء بلا عوض"], ["الرزاق", "المتكفل بأرزاق العباد"], ["الفتاح", "الحاكم بين عباده، وفاتح أبواب الرحمة"], ["العليم", "المحيط علمه بكل شيء"], ["القابض", "يقبض الرزق والأرواح بحكمته"], ["الباسط", "يبسط الرزق لمن يشاء"], ["الخافض", "يخفض من يشاء بعدله"], ["الرافع", "يرفع من يشاء بفضله"], ["المعز", "يعز من يشاء بطاعته"], ["المذل", "يذل من يشاء بعدله"], ["السميع", "يسمع كل شيء لا يخفى عليه صوت"], ["البصير", "يرى كل شيء لا يخفى عليه شيء"], ["الحكم", "العدل في قضائه بين عباده"], ["العدل", "المنزه عن الظلم في أحكامه"], ["اللطيف", "البر بعباده، العالم بدقائق الأمور"], ["الخبير", "العالم ببواطن الأمور وخفاياها"], ["الحليم", "لا يعاجل العصاة بالعقوبة"], ["العظيم", "ذو العظمة والجلال"], ["الغفور", "يستر الذنوب ويتجاوز عنها"], ["الشكور", "يجازي على العمل القليل بالثواب الكثير"], ["العلي", "المتعالي فوق خلقه"], ["الكبير", "الأكبر من كل شيء"], ["الحفيظ", "الحافظ لكل شيء من الزوال"], ["المقيت", "الموصل الأقوات إلى خلقه"], ["الحسيب", "الكافي عباده، والمحاسب لهم"], ["الجليل", "ذو الجلال والعظمة"], ["الكريم", "كثير الخير والعطاء"], ["الرقيب", "المطلع على كل شيء لا يغيب عنه شيء"], ["المجيب", "يجيب دعاء من دعاه"], ["الواسع", "واسع العلم والرحمة والرزق"], ["الحكيم", "المحكم لخلقه وأمره"], ["الودود", "المحب لعباده الصالحين والمحبوب لهم"], ["المجيد", "واسع الشرف والكرم"], ["الباعث", "يبعت الخلق يوم القيامة"], ["الشهيد", "الحاضر الذي لا يغيب عنه شيء"], ["الحق", "الثابت الذي لا يزول"], ["الوكيل", "الكفيل بأمور عباده"], ["القوي", "كامل القدرة لا يعجزه شيء"], ["المتين", "شديد القوة لا يلحقه تعب"], ["الولي", "الناصر المتولي أمور عباده"], ["الحميد", "المستحق للحمد في كل حال"], ["المحصي", "أحصى كل شيء عدداً"], ["المبدئ", "بدأ الخلق من العدم"], ["المعيد", "يعيد الخلق بعد الموت"], ["المحيي", "يهب الحياة لمن يشاء"], ["المميت", "يقدّر الموت على خلقه"], ["الحي", "كامل الحياة لا يموت"], ["القيوم", "القائم بنفسه المقيم لغيره"], ["الواجد", "الغني الذي لا يفتقر"], ["الماجد", "واسع الكرم والشرف"], ["الواحد", "المتفرد بالألوهية والربوبية"], ["الأحد", "المتفرد بالكمال لا شريك له"], ["الصمد", "السيد الذي يُقصد في الحوائج"], ["القادر", "كامل القدرة على كل شيء"], ["المقتدر", "تام القدرة لا يمتنع عليه شيء"], ["المقدم", "يقدم من يشاء بفضله"], ["المؤخر", "يؤخر من يشاء بعدله"], ["الأول", "الذي ليس قبله شيء"], ["الآخر", "الذي ليس بعده شيء"], ["الظاهر", "الذي ليس فوقه شيء"], ["الباطن", "الذي ليس دونه شيء"], ["الوالي", "المالك المتصرف في الأمور"], ["المتعالي", "المنزه المتعالي عن صفات الخلق"], ["البر", "واسع الإحسان بعباده"], ["التواب", "يقبل توبة عباده مرة بعد مرة"], ["المنتقم", "ينتقم ممن عصاه بعدله"], ["العفو", "يمحو الذنوب ويتجاوز عنها"], ["الرؤوف", "شديد الرحمة بعباده"], ["مالك الملك", "يؤتي الملك من يشاء وينزعه ممن يشاء"], ["ذو الجلال والإكرام", "صاحب العظمة والكرم"], ["المقسط", "العدل في حكمه"], ["الجامع", "يجمع الخلق ليوم لا ريب فيه"], ["الغني", "المستغني عن كل ما سواه"], ["المغني", "يغني من يشاء من عباده"], ["المانع", "يمنع العطاء عمن يشاء بحكمته"], ["الضار", "يقدّر الضر على من يشاء بعدله"], ["النافع", "يقدّر النفع لمن يشاء بفضله"], ["النور", "نور السماوات والأرض وهادي أهلها"], ["الهادي", "يهدي من يشاء إلى الحق"], ["البديع", "المبدع بلا مثال سابق"], ["الباقي", "الدائم الذي لا يفنى"], ["الوارث", "الباقي بعد فناء خلقه"], ["الرشيد", "المرشد خلقه إلى مصالحهم"], ["الصبور", "لا يعاجل العصاة بالعقوبة"]];
    var grid = $('names-grid');
    function renderNames(q) {
      grid.textContent = '';
      NAMES.forEach(function (n, i) {
        if (q && n[0].indexOf(q) === -1 && n[1].indexOf(q) === -1) return;
        grid.appendChild(h('article', { class: 'card name-card' },
          h('p', { class: 'small muted', text: (i + 1) + ' / 99' }),
          h('h3', { class: 'name-title', text: n[0] }),
          h('p', { class: 'small', text: n[1] })));
      });
      if (!grid.children.length) grid.appendChild(h('p', { class: 'muted', text: 'لا نتائج عن هذا البحث.' }));
    }
    renderNames('');
    $('names-search').addEventListener('input', function () { renderNames(this.value.trim()); });
    var d = new Date();
    var idx = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % NAMES.length;
    $('name-today').textContent = NAMES[idx][0];
    $('name-today-meaning').textContent = NAMES[idx][1];
    window.RMNames = NAMES;
  }

  // ---------- 4: التقويم الهجري الشهري ----------
  if ($('cal-table')) {
    var WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var todayH = T.gregorianToHijri(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
    var cur = { year: todayH.year, month: todayH.month };
    var offset = 0;
    try { offset = Number(localStorage.getItem('rm_hijri_offset') || 0) || 0; } catch (e) {}
    $('cal-offset').value = String(offset);
    function renderCal() {
      var m = T.hijriMonth(cur.year, cur.month);
      $('cal-title').textContent = m.monthName + ' ' + m.year + ' هـ';
      var table = $('cal-table'); table.textContent = '';
      var head = h('tr', {}); WEEK.forEach(function (w) { head.appendChild(h('th', { text: w })); });
      table.appendChild(head);
      var firstWd = (m.days[0].weekday - offset + 7) % 7; // التصحيح يزيح بداية الشهر يوماً
      var cells = [];
      for (var i = 0; i < firstWd; i++) cells.push(null);
      m.days.forEach(function (d) { cells.push(d); });
      while (cells.length % 7) cells.push(null);
      for (var r = 0; r < cells.length; r += 7) {
        var tr = h('tr', {});
        cells.slice(r, r + 7).forEach(function (d) {
          if (!d) { tr.appendChild(h('td', { class: 'cal-empty' })); return; }
          var isToday = cur.year === todayH.year && cur.month === todayH.month && d.day === todayH.day + offset;
          var g = new Date(Date.UTC(d.gregorian.year, d.gregorian.month - 1, d.gregorian.day - offset, 12));
          tr.appendChild(h('td', { class: 'cal-day' + (isToday ? ' cal-today' : '') + (d.event ? ' cal-event' : '') },
            h('b', { text: d.day }),
            h('span', { class: 'small muted', text: g.getUTCDate() + '/' + (g.getUTCMonth() + 1) }),
            d.event ? h('span', { class: 'cal-ev small', text: d.event }) : null));
        });
        table.appendChild(tr);
      }
      $('cal-note').textContent = 'تقويم أم القرى' + (offset ? ' مع تصحيح ' + (offset > 0 ? '+' : '') + offset + ' يوم لرؤية الهلال في بلدك (محفوظ في متصفحك)' : '') +
        '. الأرقام الصغيرة هي اليوم/الشهر الميلادي الموافق. بدايات رمضان والعيدين برؤية الهلال.';
    }
    $('cal-prev').addEventListener('click', function () { cur.month--; if (cur.month < 1) { cur.month = 12; cur.year--; } renderCal(); });
    $('cal-next').addEventListener('click', function () { cur.month++; if (cur.month > 12) { cur.month = 1; cur.year++; } renderCal(); });
    $('cal-today').addEventListener('click', function () { cur = { year: todayH.year, month: todayH.month }; renderCal(); });
    $('cal-offset').addEventListener('change', function () {
      offset = Number(this.value) || 0;
      try { localStorage.setItem('rm_hijri_offset', String(offset)); } catch (e) {}
      renderCal();
    });
    renderCal();
  }

  // ---------- 5: حاسبة المواريث المبسطة ----------
  if ($('i-calc')) {
    $('i-calc').addEventListener('click', function () {
      try {
        var r = T.inheritance({ estate: $('i-estate').value, spouse: $('i-spouse').value,
          sons: $('i-sons').value, daughters: $('i-daughters').value,
          father: $('i-father').checked, mother: $('i-mother').checked });
        var lines = ['صافي التركة: ' + fmt(r.estate)];
        r.shares.forEach(function (s) {
          lines.push(s.label + ': ' + fmt(s.amount) + ' (' + (s.frac * 100).toFixed(2) + '% — ' + s.basis + ')');
        });
        if (r.perSon != null) lines.push('نصيب الابن الواحد: ' + fmt(r.perSon));
        if (r.perDaughter != null) lines.push('نصيب البنت الواحدة: ' + fmt(r.perDaughter));
        if (r.awl) lines.push('طُبق العول: زادت الفروض على التركة فنقصت الأنصبة بنسبة واحدة.');
        if (r.radd) lines.push('طُبق الرد: بقي فائض بلا عاصب فردّ على أصحاب الفروض عدا الزوجين.');
        lines.push('حساب إرشادي مبسط للحالات الأساسية فقط، لا يغني عن مختص أو محكمة.');
        resultBox($('i-result'), lines, false, 'نتيجة حاسبة المواريث المبسطة');
      } catch (e) {
        resultBox($('i-result'), [e.message === 'estate_required' ? 'أدخل صافي التركة أولاً.' :
          e.message === 'no_heirs' ? 'اختر وريثاً واحداً على الأقل من الحالات المدعومة.' : 'تحقق من الأرقام المدخلة.'], true);
      }
    });
  }

  // ---------- 6: زكاة الفطر وعروض التجارة والأسهم ----------
  if ($('f-calc')) {
    $('f-calc').addEventListener('click', function () {
      try {
        var r = T.fitr({ persons: $('f-persons').value, kgPerPerson: $('f-kg').value, pricePerKg: $('f-price').value || 0 });
        var food = $('f-food').value.trim();
        var lines = ['عدد الأشخاص: ' + r.persons,
          'المقدار: ' + fmt(r.kgPerPerson) + ' كجم عن كل شخص، والمجموع ' + fmt(r.totalKg) + ' كجم' + (food ? ' من ' + food : ' من طعام بلدك') + '.'];
        if (r.totalValue != null) lines.push('قيمتها بسعرك المدخل: ' + fmt(r.totalValue) + ' (إن أخرجتها قيمة عند من يجيز).');
        lines.push('صاع عن كل شخص (متفق عليه)؛ تقديره بالوزن يختلف بالطعام والبلد، فاعتمد ما يعتمده أهل بلدك.');
        resultBox($('f-result'), lines, false, 'زكاة الفطر — إرث المسلم');
      } catch (e) { resultBox($('f-result'), ['تحقق من عدد الأشخاص والأرقام المدخلة.'], true); }
    });
    $('s-calc').addEventListener('click', function () {
      try {
        var r = T.tradeShares({ trade: $('s-trade').value || 0, sharesValue: $('s-shares').value || 0,
          dividends: $('s-dividends').value || 0, sharesMode: $('s-mode').value });
        resultBox($('s-result'), [
          'المبلغ الخاضع هنا: ' + fmt(r.base) + ' (عروض تجارة ' + fmt(r.trade) + ' + أسهم ' + fmt(r.sharesBase) + ').',
          'زكاته 2.5%: ' + fmt(r.zakatDue) + '.',
          'اجمع هذا المبلغ مع بقية مالك الزكوي للتحقق من النصاب والحول في حاسبة زكاة المال، فهذه الصفحة وحدها لا تتحقق منهما.'
        ], false, 'زكاة عروض التجارة والأسهم — إرث المسلم');
      } catch (e) { resultBox($('s-result'), ['تحقق من الأرقام المدخلة.'], true); }
    });
  }

  // ---------- 7: بطاقة مشاركة مصممة ----------
  if ($('c-canvas')) {
    var canvas = $('c-canvas'), ctx = canvas.getContext('2d');
    function wrapText(text, maxWidth, font) {
      ctx.font = font;
      var words = String(text).split(/\s+/), lines = [], line = '';
      words.forEach(function (w) {
        var test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
      });
      if (line) lines.push(line);
      return lines;
    }
    function draw() {
      var W = canvas.width, H = canvas.height;
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0B1F3A'); grad.addColorStop(1, '#12305E');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 6; ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.strokeStyle = 'rgba(201,162,75,.45)'; ctx.lineWidth = 2; ctx.strokeRect(56, 56, W - 112, H - 112);
      ctx.textAlign = 'center'; ctx.direction = 'rtl';
      ctx.fillStyle = '#E7CE8C'; ctx.font = 'bold 54px serif';
      ctx.fillText('إرث المسلم', W / 2, 150);
      ctx.font = '34px serif'; ctx.fillStyle = '#B9C7DC';
      ctx.fillText('نورٌ يهدي، وإرثٌ يبقى.', W / 2, 205);
      ctx.strokeStyle = '#C9A24B'; ctx.beginPath(); ctx.moveTo(W / 2 - 160, 240); ctx.lineTo(W / 2 + 160, 240); ctx.stroke();
      var title = $('c-title').value.trim() || 'بطاقة';
      ctx.fillStyle = '#E7CE8C'; ctx.font = 'bold 44px serif';
      ctx.fillText(title, W / 2, 325);
      var text = $('c-text').value.trim();
      var size = text.length > 220 ? 40 : text.length > 120 ? 48 : 58;
      var lines = [];
      text.split('\n').forEach(function (para) { lines = lines.concat(wrapText(para, W - 220, 'bold ' + size + 'px serif')); });
      ctx.fillStyle = '#FFFDF7'; ctx.font = 'bold ' + size + 'px serif';
      var y = 470 - (lines.length - 1) * (size * 0.85);
      lines.slice(0, 10).forEach(function (l) { ctx.fillText(l, W / 2, y); y += size * 1.7; });
      var src = $('c-src').value.trim();
      if (src) { ctx.fillStyle = '#E7CE8C'; ctx.font = '36px serif'; ctx.fillText(src, W / 2, H - 170); }
      ctx.fillStyle = '#B9C7DC'; ctx.font = '30px serif';
      ctx.fillText('من موقع إرث المسلم', W / 2, H - 105);
      $('c-download').href = canvas.toDataURL('image/png');
    }
    function useVerse() {
      if (window.RMDaily) {
        var v = window.RMDaily.VERSES[window.RMDaily.dayIndex(window.RMDaily.VERSES.length)];
        $('c-title').value = 'آية اليوم';
        $('c-text').value = '﴿' + v[0] + '﴾';
        $('c-src').value = v[1];
      }
      draw();
    }
    $('c-verse').addEventListener('click', useVerse);
    $('c-draw').addEventListener('click', draw);
    ['c-title', 'c-text', 'c-src'].forEach(function (id) { $(id).addEventListener('input', draw); });
    $('c-share').addEventListener('click', function () {
      canvas.toBlob(function (blob) {
        if (!blob) return window.RM.toast('تعذّر إنشاء الصورة', true);
        var file = new File([blob], 'erth-almuslim-card.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'بطاقة إرث المسلم' }).catch(function () {});
        } else window.RM.toast('متصفحك لا يدعم مشاركة الصور؛ نزّلها ثم شاركها', true);
      }, 'image/png');
    });
    var pre = null;
    try { pre = JSON.parse(localStorage.getItem('rm_card') || 'null'); localStorage.removeItem('rm_card'); } catch (e) {}
    if (pre) { $('c-title').value = pre.title || 'نتيجة'; $('c-text').value = pre.text || ''; $('c-src').value = pre.src || ''; draw(); }
    else useVerse();
  }

  // ---------- 8: رفيق لحظات الحياة ----------
  if ($('life-list')) {
    var LIFE = {
      travel: ['السفر', [
        ['سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ ﴿13﴾ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ', 'سورة الزخرف — الآيتان 13 و14؛ ودعاء السفر به عند مسلم'],
        ['اللهم إنا نسألك في سفرنا هذا البر والتقوى، ومن العمل ما ترضى. اللهم هوّن علينا سفرنا هذا واطوِ عنا بعده. اللهم أنت الصاحب في السفر والخليفة في الأهل', 'دعاء السفر — رواه مسلم'],
        ['أستودع الله دينك وأمانتك وخواتيم عملك', 'دعاء توديع المسافر — رواه أبو داود والترمذي وقال: حسن صحيح'],
        ['وَقُل رَّبِّ أَنزِلْنِي مُنزَلًا مُّبَارَكًا وَأَنتَ خَيْرُ الْمُنزِلِينَ', 'سورة المؤمنون — الآية 29']
      ]],
      illness: ['المرض', [
        ['وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ', 'سورة الشعراء — الآية 80'],
        ['اللهم رب الناس، أذهب الباس، اشفِ أنت الشافي، لا شفاء إلا شفاؤك، شفاءً لا يغادر سقماً', 'متفق عليه (البخاري ومسلم)'],
        ['أسأل الله العظيم رب العرش العظيم أن يشفيك', 'رواه أبو داود والترمذي وقال: حسن — تُقال سبع مرات عند عيادة المريض'],
        ['بسم الله أرقيك، من كل شيء يؤذيك، من شر كل نفس أو عين حاسد، الله يشفيك، بسم الله أرقيك', 'رواه مسلم']
      ]],
      exam: ['الامتحان', [
        ['رَّبِّ اشْرَحْ لِي صَدْرِي ﴿25﴾ وَيَسِّرْ لِي أَمْرِي ﴿26﴾ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ﴿27﴾ يَفْقَهُوا قَوْلِي', 'سورة طه — الآيات 25 إلى 28'],
        ['وَقُل رَّبِّ زِدْنِي عِلْمًا', 'سورة طه — الآية 114'],
        ['اللهم لا سهل إلا ما جعلته سهلاً، وأنت تجعل الحزن إذا شئت سهلاً', 'رواه ابن حبان في صحيحه'],
        ['حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', 'سورة آل عمران — الآية 173']
      ]],
      distress: ['الضيق', [
        ['فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ﴿5﴾ إِنَّ مَعَ الْعُسْرِ يُسْرًا', 'سورة الشرح — الآيتان 5 و6'],
        ['لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ', 'سورة الأنبياء — الآية 87؛ قال ﷺ: لم يدعُ بها مسلم في شيء قط إلا استجاب الله له (الترمذي)'],
        ['اللهم إني أعوذ بك من الهم والحزن، والعجز والكسل، والبخل والجبن، وضَلَع الدَّين، وغلبة الرجال', 'رواه البخاري'],
        ['يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ', 'رواه الحاكم وصححه، ووافقه الذهبي'],
        ['وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ﴿2﴾ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ', 'سورة الطلاق — الآيتان 2 و3']
      ]]
    };
    var box = $('life-list');
    function renderLife(key) {
      box.textContent = '';
      LIFE[key][1].forEach(function (d) {
        box.appendChild(h('article', { class: 'card dhikr' },
          h('p', { class: 'dhikr-text', text: d[0] }),
          h('p', { class: 'small muted dhikr-src', text: d[1] }),
          h('p', { class: 'share-row' },
            h('button', { class: 'btn sm ghost', type: 'button', text: 'نسخ', onclick: function () { window.RM.copy(d[0] + '\n— ' + d[1] + '\nمن موقع إرث المسلم'); } }),
            h('button', { class: 'btn sm ghost', type: 'button', text: 'مشاركة', onclick: function () { window.RM.share('رفيق لحظات الحياة — ' + LIFE[key][0], d[0] + '\n— ' + d[1] + '\nمن موقع إرث المسلم'); } }))));
      });
    }
    document.querySelectorAll('[data-life-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-life-tab]').forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
          x.className = 'btn ' + (x === b ? 'gold' : 'ghost');
        });
        renderLife(b.getAttribute('data-life-tab'));
      });
    });
    renderLife('travel');
    window.RMLife = LIFE;
  }

  // ---------- 9: أسئلة موثقة ----------
  if ($('faq-list')) {
    var FAQ = [
      ['ما نصاب زكاة المال ومقدارها؟',
       'النصاب ما بلغت قيمته 85 غراماً من الذهب، فإذا بلغ صافي المال النصاب ومرّ عليه حول هجري كامل فالزكاة ربع العشر (2.5%).',
       'دار الإفتاء المصرية — فتوى 7506', 'https://www.dar-alifta.org/ar/fatwa/details/7506'],
      ['هل تجب الزكاة في حليّ الذهب المعدّ للزينة؟',
       'مسألة خلافية بين أهل العلم: جمهورهم على عدم وجوبها في الحلي المعدّ للاستعمال المباح، وآخرون يوجبونها. اعتمد ما تفتي به جهة الإفتاء في بلدك.',
       'دار الإفتاء المصرية — ابحث في موقعها عن «زكاة الحلي»', 'https://www.dar-alifta.org/ar'],
      ['ما مقدار زكاة الفطر؟',
       'صاع من طعام عن كل شخص، لحديث ابن عمر المتفق عليه. تقدير الصاع بالوزن يختلف بالطعام والبلد، والمشهور تقريباً 2.5 إلى 3 كجم.',
       'حديث ابن عمر — متفق عليه (البخاري ومسلم)', 'https://sunnah.com/bukhari:1503'],
      ['لماذا تختلف مواقيت الصلاة بين موقع وآخر؟',
       'لاختلاف طرق الحساب المعتمدة في زاويتي الفجر والعشاء ومذهب العصر، واختلاف الإحداثيات. اختر طريقة بلدك وقارن بمسجد حيّك.',
       'مقالنا الموثق: لماذا تختلف مواقيت الصلاة؟', '/article-prayer-times.html'],
      ['ما فضل أذكار الصباح والمساء؟',
       'ذكر الله بالغدو والآصال أمر قرآني (الأعراف 205، الأحزاب 41-42)، ولكل ذكر فضله الثابت في مصدره المذكور عند كل ذكر في صفحة الأذكار.',
       'صفحة أذكار الصباح والمساء بمصادرها', '/adhkar.html'],
      ['هل يجوز إخراج زكاة الفطر نقداً؟',
       'خلاف معروف: جمهور أهل العلم على إخراجها طعاماً كما ورد، وأجاز آخرون القيمة لمصلحة الفقير. اعتمد فتوى أهل بلدك.',
       'دار الإفتاء المصرية — ابحث في موقعها عن «زكاة الفطر نقداً»', 'https://www.dar-alifta.org/ar']
    ];
    var list = $('faq-list');
    FAQ.forEach(function (q) {
      list.appendChild(h('article', { class: 'card' },
        h('h2', { text: q[0] }),
        h('p', { text: q[1] }),
        h('p', { class: 'small muted' }, 'المصدر: ',
          h('a', { href: q[3], rel: 'noopener noreferrer', target: q[3].charAt(0) === '/' ? null : '_blank', text: q[2] }))));
    });
    window.RMFaq = FAQ;
  }

  // ---------- 10: الإبلاغ عن خطأ ----------
  if ($('r-send')) {
    var PAGES = [['/', 'الصفحة الرئيسية'], ['/qibla.html', 'اتجاه القبلة'], ['/tasbih.html', 'المسبحة الإلكترونية'],
      ['/names.html', 'أسماء الله الحسنى'], ['/calendar.html', 'التقويم الهجري'], ['/inheritance.html', 'حاسبة المواريث'],
      ['/zakat.html', 'حاسبة زكاة المال'], ['/zakat-fitr.html', 'زكاة الفطر والأسهم'], ['/prayer-times.html', 'مواقيت الصلاة'],
      ['/adhkar.html', 'الأذكار'], ['/date-converter.html', 'محول التاريخ'], ['/articles.html', 'المقالات'],
      ['/life.html', 'رفيق لحظات الحياة'], ['/faq.html', 'أسئلة موثقة'], ['/goal.html', 'هدف المشروع'], ['/other', 'صفحة أخرى']];
    var pageSel = $('r-page');
    PAGES.forEach(function (p) { pageSel.appendChild(h('option', { value: p[0], text: p[1] })); });
    $('r-message').addEventListener('input', function () { $('r-count').textContent = this.value.length; });
    $('r-send').addEventListener('click', async function () {
      var msg = $('r-message').value.trim();
      if (msg.length < 5) return resultBox($('r-result'), ['اكتب وصف الخطأ أولاً (5 أحرف على الأقل).'], true);
      $('r-send').disabled = true;
      var r = await window.RM.api('POST', '/report-error', {
        page: pageSel.value, message: msg,
        contact: $('r-contact').value.trim() || undefined,
        website: $('r-website').value || ''
      });
      $('r-send').disabled = false;
      if (r.ok) {
        $('r-message').value = ''; $('r-contact').value = ''; $('r-count').textContent = '0';
        resultBox($('r-result'), ['وصل بلاغك إلى صاحب المشروع، جزاك الله خيراً. سيراجعه بنفسه ويصحح إن ثبت الخطأ.'], false);
      } else if (r.status === 429) {
        resultBox($('r-result'), ['أرسلت بلاغات كثيرة في وقت قصير، حاول بعد قليل.'], true);
      } else {
        resultBox($('r-result'), ['تعذّر إرسال البلاغ الآن. يعمل الإرسال بعد نشر الموقع وتشغيل قاعدة البيانات؛ جرّب لاحقاً أو راسلنا من صفحة الدعم.'], true);
      }
    });
  }
})();
