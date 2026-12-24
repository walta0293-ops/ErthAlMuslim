(function () {
  'use strict';
  var v = new URLSearchParams(location.search).get('version');
  var dl = document.getElementById('dl'), c = document.getElementById('count');
  function unavailable(msg) { c.textContent = msg; dl.classList.add('hidden'); }
  if (!v || !/^\d+$/.test(v)) { unavailable('رابط تنزيل غير صحيح.'); return; }
  // لا نبدأ العدّاد ولا نفعّل الزر قبل التأكد أن الإصدار منشور فعلاً، حتى لا نعرض تنزيلاً غير موجود
  RM.api('GET', '/app/updates').then(function (r) {
    if (!r.ok || !Array.isArray(r.data)) { unavailable('تعذّر التحقق من الإصدار الآن، حاول لاحقاً.'); return; }
    var found = r.data.some(function (x) { return String(x.version_code) === v; });
    if (!found) { unavailable('هذا الإصدار غير متاح للتنزيل.'); return; }
    var n = 5;
    c.textContent = 'يجهز رابط التنزيل خلال 5 ثوانٍ…';
    var t = setInterval(function () {
      n--;
      if (n > 0) { c.textContent = 'يجهز رابط التنزيل خلال ' + n + ' ثوانٍ…'; }
      else {
        clearInterval(t); c.textContent = 'رابط التنزيل جاهز.';
        dl.href = '/api/v1/app/download/' + encodeURIComponent(v);
        dl.style.pointerEvents = ''; dl.style.opacity = ''; dl.removeAttribute('aria-disabled');
      }
    }, 1000);
  });
})();
