// إصدار 1.5.7: مهام ومستويات وألقاب على الجهاز + تنبيه أذان صوتي/بصري/صامت
// بقدر ما يسمح المتصفح والموقع مفتوح فقط.
(function () {
  'use strict';
  var LEVELS = [
    [0, 'بداية الطريق'], [50, 'محب الذكر'], [150, 'رفيق المصحف'],
    [300, 'حارس الصلاة'], [500, 'نور الورد'], [800, 'إرث يبقى']
  ];
  function levelFor(points) {
    var cur = LEVELS[0], next = null;
    LEVELS.forEach(function (l, i) { if (points >= l[0]) { cur = l; next = LEVELS[i + 1] || null; } });
    return { title: cur[1], floor: cur[0], nextAt: next ? next[0] : null, nextTitle: next ? next[1] : null };
  }
  var api = { LEVELS: LEVELS, levelFor: levelFor };
  if (typeof window !== 'undefined') window.RMMissions = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  var h = window.RM && window.RM.h;
  function $(id) { return document.getElementById(id); }
  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    return null;
  }

  // ---------- مهام ومستويات وألقاب تحفيزية على الجهاز ----------
  if ($('missions-list') && h) {
    var TASKS = [
      ['fajr', 'صلاة الفجر في وقتها', 20], ['adhkar-am', 'أذكار الصباح', 10],
      ['quran-page', 'صفحة من المصحف', 15], ['adhkar-pm', 'أذكار المساء', 10],
      ['tasbih', 'مئة تسبيحة', 10], ['sunnah', 'سنة اليوم من موقعنا', 10],
      ['sadaqah', 'صدقة أو كلمة طيبة', 15], ['witr', 'صلاة الوتر', 10]
    ];
    var today = new Date().toISOString().slice(0, 10);
    var state = store('rm_missions') || { points: 0, days: {} };
    state.days[today] = state.days[today] || {};
    function paint() {
      var lv = levelFor(state.points);
      $('missions-points').textContent = state.points + ' نقطة';
      $('missions-level').textContent = 'لقبك: ' + lv.title +
        (lv.nextAt ? ' — التالي «' + lv.nextTitle + '» عند ' + lv.nextAt + ' نقطة' : ' — أعلى لقب عندنا، بارك الله لك');
      var bar = $('missions-bar');
      if (bar) bar.style.width = (lv.nextAt ? Math.min(100, Math.round(100 * (state.points - lv.floor) / (lv.nextAt - lv.floor))) : 100) + '%';
      var box = $('missions-list'); box.textContent = '';
      TASKS.forEach(function (t) {
        var done = !!state.days[today][t[0]];
        var btn = h('button', { class: 'btn ' + (done ? 'ghost' : 'gold'), type: 'button',
          text: done ? 'تم ✓' : 'أنجزتها +' + t[2] });
        btn.disabled = done;
        btn.addEventListener('click', function () {
          if (state.days[today][t[0]]) return;
          state.days[today][t[0]] = true; state.points += t[2];
          store('rm_missions', state); paint();
          if (window.RM.toast) window.RM.toast('تقبل الله، +' + t[2] + ' نقطة');
        });
        box.appendChild(h('article', { class: 'card' },
          h('h3', { text: t[1] }),
          h('p', { class: 'small muted', text: t[2] + ' نقطة — على جهازك فقط، لا حساب ولا تتبع' }),
          h('p', {}, btn)));
      });
    }
    if ($('missions-reset')) $('missions-reset').addEventListener('click', function () {
      state = { points: 0, days: {} }; state.days[today] = {};
      store('rm_missions', state); paint();
    });
    paint();
  }

  // ---------- تنبيه أذان: صوتي / بصري / صامت، والموقع مفتوح فقط ----------
  if ($('adhan-alert-mode') && h) {
    var modeSel = $('adhan-alert-mode');
    modeSel.value = store('rm_adhan_mode') || 'visual';
    function banner(msg) {
      var b = $('adhan-alert-banner');
      b.textContent = '';
      b.appendChild(h('div', { class: 'alert info', role: 'alert' }, h('p', { text: msg })));
    }
    function tone() {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return false;
        var ctx = new Ctx(), o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 660; g.gain.value = 0.08;
        o.connect(g); g.connect(ctx.destination); o.start();
        setTimeout(function () { o.stop(); ctx.close(); }, 1200);
        return true;
      } catch (e) { return false; }
    }
    function fire(prayerName) {
      var mode = modeSel.value;
      var msg = 'حان وقت ' + prayerName + ' — حي على الصلاة';
      if (mode === 'audio') { banner(msg + (tone() ? '' : ' (تعذر الصوت في متصفحك فظهر التنبيه بصرياً)')); }
      else if (mode === 'silent') { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); banner(msg + ' (تنبيه صامت باهتزاز إن دعمه جهازك)'); }
      else banner(msg);
      if (window.Notification && Notification.permission === 'granted') {
        try { new Notification('إرث المسلم — مواقيت الصلاة', { body: msg }); } catch (e) {}
      }
    }
    modeSel.addEventListener('change', function () { store('rm_adhan_mode', modeSel.value); });
    if ($('adhan-alert-test')) $('adhan-alert-test').addEventListener('click', function () { fire('الصلاة (تجربة)'); });
    if ($('adhan-alert-permit')) $('adhan-alert-permit').addEventListener('click', function () {
      if (!window.Notification) { banner('متصفحك لا يدعم إشعارات المتصفح؛ التنبيه البصري داخل الصفحة يعمل والموقع مفتوح.'); return; }
      Notification.requestPermission().then(function (p) {
        banner(p === 'granted' ? 'أذنت بالإشعارات، وستصلك والموقع مفتوح في متصفحك.' : 'لم تأذن بالإشعارات؛ التنبيه داخل الصفحة يعمل والموقع مفتوح.');
      });
    });
    // جدولة من آخر حساب مواقيت محفوظ على الجهاز، بفحص دوري والموقع مفتوح
    var fired = {};
    setInterval(function () {
      try {
        var saved = store('rm_prayer');
        if (!saved || !window.RMTools || !window.RMTools.prayerTimes) return;
        var now = new Date();
        var r = window.RMTools.prayerTimes({
          lat: Number(saved.lat), lng: Number(saved.lng), tzOffset: Number(saved.tz),
          date: now, method: saved.method, asrFactor: Number(saved.asr || 1)
        });
        var names = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
        Object.keys(names).forEach(function (k) {
          var t = r && r[k];
          if (!t) return;
          var mins = typeof t === 'number' ? t * 60 : (t.getHours ? t.getHours() * 60 + t.getMinutes() : null); // prayerTimes يعيد ساعات عشرية
          if (mins === null) return;
          var key = now.toDateString() + k;
          if (now.getHours() * 60 + now.getMinutes() === Math.round(mins) && !fired[key]) {
            fired[key] = true; fire(names[k]);
          }
        });
      } catch (e) {}
    }, 20000);
  }
})();
