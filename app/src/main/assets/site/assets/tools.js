// واجهة صفحات الأدوات: كل الحساب محلي عبر RMTools، ولا يُرسل شيء إلى الخادم.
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

  // ---------- حاسبة الزكاة ----------
  if ($('z-calc')) {
    $('z-calc').addEventListener('click', function () {
      var out = $('z-result');
      try {
        var r = T.zakat({
          cash: $('z-cash').value || 0, goldGrams: $('z-gold-grams').value || 0,
          goldPrice: $('z-gold-price').value || 0, nisabKarat: Number($('z-nisab-karat').value),
          ownedKarat: Number($('z-owned-karat').value),
          silverGrams: $('z-silver-grams').value || 0, silverPrice: $('z-silver-price').value || 0,
          trade: $('z-trade').value || 0,
          receivables: $('z-receivables').value || 0, debts: $('z-debts').value || 0
        });
        var hawl = $('z-hawl').checked;
        var curEl = $('z-currency-diversity');
        var currency = ({ YER: 'ريال يمني', SAR: 'ريال سعودي', USD: 'دولار' })[curEl ? curEl.value : (localStorage.getItem('rm_zakat_currency') || 'YER')] || 'عملتك';
        var lines = [
          'صافي مالك الزكوي: ' + fmt(r.net) + ' ' + currency,
          'النصاب (85 غرام ذهب عيار ' + r.nisabKarat + '): ' + fmt(r.nisab) + ' ' + currency
        ];
        if (!r.reachedNisab) lines.push('صافي مالك دون النصاب، فلا زكاة مستحقة بهذا الحساب.');
        else if (!hawl) lines.push('بلغ مالك النصاب، لكن الزكاة تجب بمرور حول هجري كامل عليه وهو فوق النصاب؛ فإذا تمّ الحول فزكاتك: ' + fmt(r.zakatDue) + ' ' + currency + ' (2.5%).');
        else lines.push('زكاتك المستحقة: ' + fmt(r.zakatDue) + ' ' + currency + ' (2.5% من الصافي).');
        if (r.silverNisab != null) lines.push('نصاب الفضة للمقارنة (595 غراماً): ' + fmt(r.silverNisab) + ' ' + currency + '؛ والحكم هنا على نصاب الذهب المختار.');
        lines.push('حساب تقريبي مساعد؛ راجع أهل العلم في الحالات الخاصة.');
        resultBox(out, lines, false, 'نتيجة حاسبة زكاة المال');
      } catch (e) {
        resultBox(out, [e.message === 'gold_price_required' ? 'أدخل سعر غرام الذهب اليوم أولاً.' : 'تحقق من الأرقام المدخلة: لا تقبل الحاسبة قيماً سالبة.'], true);
      }
    });
  }

  // ---------- محول التاريخ ----------
  if ($('d-greg')) {
    var today = new Date();
    var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    $('d-greg').value = iso(today);
    try {
      var th = T.gregorianToHijri(today.getFullYear(), today.getMonth() + 1, today.getDate());
      $('d-today').textContent = th.day + ' ' + th.monthName + ' ' + th.year + ' هـ — ' +
        today.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      $('d-hday').value = th.day; $('d-hyear').value = th.year;
    } catch (e) { $('d-today').textContent = '—'; }
    var sel = $('d-hmonth');
    T.HIJRI_MONTHS.forEach(function (name, i) { sel.appendChild(h('option', { value: i + 1, text: name })); });
    try { sel.value = String(th.month); } catch (e) {}
    $('d-to-hijri').addEventListener('click', function () {
      var out = $('d-hijri-result'), v = $('d-greg').value;
      if (!v) return resultBox(out, ['اختر تاريخاً ميلادياً أولاً.'], true);
      var p = v.split('-').map(Number);
      try {
        var r = T.gregorianToHijri(p[0], p[1], p[2]);
        resultBox(out, ['يوافق: ' + r.day + ' ' + r.monthName + ' ' + r.year + ' هـ (تقويم أم القرى).',
          'تنبيه: بدايات رمضان والعيدين برؤية الهلال وقد تختلف يوماً.'], false, 'تحويل التاريخ — إرث المسلم');
      } catch (e) { resultBox(out, ['تاريخ غير صالح.'], true); }
    });
    $('d-to-greg').addEventListener('click', function () {
      var out = $('d-greg-result');
      try {
        var r = T.hijriToGregorian($('d-hyear').value, $('d-hmonth').value, $('d-hday').value);
        var d = new Date(r.year, r.month - 1, r.day);
        resultBox(out, ['يوافق: ' + d.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' م.',
          'تنبيه: بدايات رمضان والعيدين برؤية الهلال وقد تختلف يوماً.'], false, 'تحويل التاريخ — إرث المسلم');
      } catch (e) { resultBox(out, ['تاريخ هجري غير موجود في تقويم أم القرى (قد يكون الشهر 29 يوماً).'], true); }
    });
  }

  // ---------- مواقيت الصلاة ----------
  if ($('p-city')) {
    var CITIES = [
      ['صنعاء، اليمن', 15.3694, 44.1910, 3], ['عدن، اليمن', 12.7855, 45.0187, 3],
      ['تعز، اليمن', 13.5789, 44.0219, 3], ['الحديدة، اليمن', 14.7979, 42.9545, 3],
      ['إب، اليمن', 13.9667, 44.1833, 3], ['ذمار، اليمن', 14.5425, 44.4050, 3],
      ['المكلا، اليمن', 14.5425, 49.1243, 3], ['سيئون، اليمن', 15.9437, 48.7881, 3],
      ['مأرب، اليمن', 15.4553, 45.3239, 3], ['صعدة، اليمن', 16.9402, 43.7638, 3],
      ['حجة، اليمن', 15.6944, 43.6031, 3], ['عمران، اليمن', 15.6594, 43.9449, 3],
      ['المحويت، اليمن', 15.4758, 43.5458, 3], ['ريمة (الجبين)، اليمن', 14.6333, 43.7167, 3],
      ['البيضاء، اليمن', 13.9783, 45.5736, 3], ['الضالع، اليمن', 13.6959, 44.7308, 3],
      ['الحوطة (لحج)، اليمن', 13.0594, 44.8822, 3], ['زنجبار (أبين)، اليمن', 13.1286, 45.3803, 3],
      ['عتق (شبوة)، اليمن', 14.5333, 46.8333, 3], ['الغيظة (المهرة)، اليمن', 16.2167, 52.1833, 3],
      ['حديبو (سقطرى)، اليمن', 12.6500, 54.0167, 3],
      ['مكة المكرمة', 21.4266, 39.8256, 3], ['المدينة المنورة', 24.4672, 39.6111, 3],
      ['الرياض', 24.7136, 46.6753, 3], ['جدة', 21.4858, 39.1925, 3],
      ['القاهرة', 30.0444, 31.2357, 2], ['الإسكندرية', 31.2001, 29.9187, 2],
      ['عمّان', 31.9454, 35.9284, 3], ['القدس', 31.7683, 35.2137, 2],
      ['غزة', 31.5017, 34.4668, 2], ['رام الله', 31.9038, 35.2034, 2],
      ['بغداد', 33.3152, 44.3661, 3], ['البصرة', 30.5085, 47.7835, 3],
      ['الموصل', 36.3350, 43.1189, 3], ['دمشق', 33.5138, 36.2765, 3],
      ['حلب', 36.2021, 37.1343, 3], ['بيروت', 33.8938, 35.5018, 2],
      ['الدوحة', 25.2854, 51.5310, 3], ['دبي', 25.2048, 55.2708, 4],
      ['أبوظبي', 24.4539, 54.3773, 4], ['الشارقة', 25.3463, 55.4209, 4],
      ['الكويت', 29.3759, 47.9774, 3], ['مسقط', 23.5880, 58.3829, 4],
      ['المنامة', 26.2285, 50.5860, 3], ['الخرطوم', 15.5007, 32.5599, 2],
      ['الجزائر', 36.7538, 3.0588, 1], ['وهران', 35.6969, -0.6331, 1],
      ['الرباط', 34.0209, -6.8416, 1], ['الدار البيضاء', 33.5731, -7.5898, 1],
      ['تونس', 36.8065, 10.1815, 1], ['طرابلس', 32.8966, 13.1938, 2],
      ['بنغازي', 32.1167, 20.0667, 2], ['نواكشوط', 18.0858, -15.9785, 0],
      ['مقديشو', 2.0469, 45.3182, 3], ['جيبوتي', 11.5721, 43.1456, 3],
      ['إسطنبول', 41.0082, 28.9784, 3], ['كوالالمبور', 3.1390, 101.6869, 8],
      ['جاكرتا', -6.2088, 106.8456, 7], ['لندن', 51.5074, -0.1278, 0],
      ['نيويورك', 40.7128, -74.0060, -5], ['إحداثيات يدوية', null, null, null]
    ];
    var citySel = $('p-city');
    CITIES.forEach(function (c, i) { citySel.appendChild(h('option', { value: i, text: c[0] })); });
    var methodSel = $('p-method');
    Object.keys(T.METHODS).forEach(function (k) { var m = T.METHODS[k];
      var isha = m.ishaMinutes ? ('العشاء بعد المغرب بـ' + m.ishaMinutes + ' دقيقة') : ('العشاء ' + m.ishaAngle + ' درجة');
      methodSel.appendChild(h('option', { value: k, text: m.name })); });
    var now = new Date();
    $('p-date').value = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    function applyCity() {
      var c = CITIES[Number(citySel.value)];
      if (c[1] != null) { $('p-lat').value = c[1]; $('p-lng').value = c[2]; $('p-tz').value = c[3]; }
      if (/اليمن/.test(c[0])) methodSel.value = 'yemen'; // الافتراضي للمدن اليمنية، ويبقى تغييره بيد المستخدم
    }
    citySel.addEventListener('change', function () { applyCity(); calc(); }); applyCity();
    try {
      var saved = JSON.parse(localStorage.getItem('rm_prayer') || 'null');
      if (saved) { $('p-lat').value = saved.lat; $('p-lng').value = saved.lng; $('p-tz').value = saved.tz; methodSel.value = saved.method; $('p-asr').value = saved.asr;
        var idx = CITIES.findIndex(function (c) { return c[0] === saved.city; });
        citySel.value = String(idx >= 0 ? idx : CITIES.length - 1); }
    } catch (e) {}
    function calc() {
      var out = $('p-result');
      var p = ($('p-date').value || '').split('-').map(Number);
      if (p.length !== 3 || !p[0]) return resultBox(out, ['اختر تاريخاً صحيحاً.'], true);
      try {
        var r = T.prayerTimes({
          lat: $('p-lat').value, lng: $('p-lng').value, tzOffset: $('p-tz').value,
          method: methodSel.value, asrFactor: Number($('p-asr').value),
          date: new Date(p[0], p[1] - 1, p[2])
        });
        try { localStorage.setItem('rm_prayer', JSON.stringify({ lat: $('p-lat').value, lng: $('p-lng').value, tz: $('p-tz').value, method: methodSel.value, asr: $('p-asr').value, city: CITIES[Number(citySel.value)][0] })); } catch (e) {}
        var names = [['الفجر', r.fajr], ['الشروق', r.sunrise], ['الظهر', r.dhuhr], ['العصر', r.asr], ['المغرب', r.maghrib], ['العشاء', r.isha]];
        out.textContent = '';
        var table = h('table', { class: 'prayer-table' });
        names.forEach(function (n) {
          table.appendChild(h('tr', {}, h('th', { text: n[0] }), h('td', { text: T.formatTime(n[1]) })));
        });
        out.appendChild(h('div', { class: 'table-wrap' }, table));
        var mm = T.METHODS[methodSel.value];
        if ($('p-method-detail') && mm) $('p-method-detail').textContent = 'اختر الطريقة المعتمدة في بلدك، وستُحسب المواقيت بها. (لمن يريد التفصيل: زاوية الفجر ' + mm.fajrAngle + ' درجة، ' + (mm.ishaMinutes ? ('والعشاء بعد المغرب بـ' + mm.ishaMinutes + ' دقيقة') : ('وزاوية العشاء ' + mm.ishaAngle + ' درجة')) + '.)';
        var cityName = CITIES[Number(citySel.value)][0];
        var dateAr = new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        if ($('p-date-label')) $('p-date-label').textContent = dateAr;
        $('p-title').textContent = 'مواقيت ' + dateAr +
          (cityName !== 'إحداثيات يدوية' ? ' — ' + cityName : '') + ' (' + r.methodName + ')';
        var notes = ['تقريبي بحدود دقيقة أو دقيقتين؛ تحقق من مسجد حيّك.'];
        if (r.highLatitudeAdjusted) notes.push('تنبيه: في خط العرض هذا لا تبلغ الشمس زاوية الفجر أو العشاء، فقُدّرا بنسبة الزاوية من طول الليل.');
        $('p-next').textContent = notes.join(' ');
        scheduleNotify(r);
      } catch (e) {
        resultBox(out, ['تحقق من الإحداثيات وفرق التوقيت.'], true);
      }
    }
    var notifyTimers = [];
    function scheduleNotify(r) {
      notifyTimers.forEach(clearTimeout); notifyTimers = [];
      var on = $('p-notify') && $('p-notify').checked;
      var minsBefore = $('p-notify-mins') ? Number($('p-notify-mins').value) : 10;
      try { localStorage.setItem('rm_notify', JSON.stringify({ on: !!on, mins: minsBefore })); } catch (e) {}
      if (!on || !('Notification' in window) || Notification.permission !== 'granted') return;
      var nowD = new Date(), nowH = nowD.getHours() + nowD.getMinutes() / 60 + nowD.getSeconds() / 3600;
      [['الفجر', r.fajr], ['الظهر', r.dhuhr], ['العصر', r.asr], ['المغرب', r.maghrib], ['العشاء', r.isha]].forEach(function (n) {
        var delayMs = (n[1] - minsBefore / 60 - nowH) * 3600 * 1000;
        if (delayMs > 0 && delayMs < 864e5) notifyTimers.push(setTimeout(function () {
          try { new Notification('إرث المسلم — اقتربت صلاة ' + n[0], { body: 'تبقّى نحو ' + minsBefore + ' دقائق على أذان ' + n[0] + ' (' + T.formatTime(n[1]) + '). تحقق من مسجد حيّك.' }); } catch (e) {}
        }, delayMs));
      });
    }
    if ($('p-notify')) {
      try { var sn = JSON.parse(localStorage.getItem('rm_notify') || 'null');
        if (sn) { $('p-notify').checked = !!sn.on; if ($('p-notify-mins')) $('p-notify-mins').value = String(sn.mins || 10); } } catch (e) {}
      $('p-notify').addEventListener('change', function () {
        if ($('p-notify').checked && 'Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().then(function (perm) {
            if (perm !== 'granted') { $('p-notify').checked = false; window.RM.toast('لم يُسمح بالإشعارات في متصفحك', true); }
            calc();
          });
        } else calc();
      });
      if ($('p-notify-mins')) $('p-notify-mins').addEventListener('change', calc);
    }
    $('p-calc').addEventListener('click', calc);
    // إعادة حساب فورية عند تغيير أي مدخل، لا انتظار زر الحساب
    [methodSel, $('p-asr'), $('p-date')].forEach(function (el) { if (el) el.addEventListener('change', calc); });
    var recalcTimer = null;
    ['p-lat', 'p-lng', 'p-tz'].forEach(function (id) { var el = $(id); if (el) el.addEventListener('input', function () { citySel.value = String(CITIES.length - 1); clearTimeout(recalcTimer); recalcTimer = setTimeout(calc, 350); }); });
    $('p-geo').addEventListener('click', function () {
      if (!navigator.geolocation) return window.RM.toast('متصفحك لا يدعم تحديد الموقع', true);
      navigator.geolocation.getCurrentPosition(function (pos) {
        $('p-lat').value = pos.coords.latitude.toFixed(4);
        $('p-lng').value = pos.coords.longitude.toFixed(4);
        $('p-tz').value = -new Date().getTimezoneOffset() / 60;
        citySel.value = String(CITIES.length - 1);
        if (pos.coords.latitude >= 12 && pos.coords.latitude <= 19 && pos.coords.longitude >= 42 && pos.coords.longitude <= 55) methodSel.value = 'yemen';
        calc();
      }, function () { window.RM.toast('تعذّر الحصول على الموقع؛ أدخل مدينتك يدوياً', true); }, { timeout: 10000 });
    });
    calc();
  }
})();
