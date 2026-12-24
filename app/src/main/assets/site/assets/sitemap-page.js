'use strict';
// خريطة الموقع في بوابات الأقسام السبع نفسها وبترتيبها في صفحة الأقسام
// (tools.html)، فلا فئة زائدة للرئيسية ولا أرقام أبواب متعارضة.
document.addEventListener('DOMContentLoaded', function () {
  var root = document.getElementById('sitemap-root');
  var GATES = ['القرآن وعلومه', 'السنة والسيرة', 'العبادة والفقه', 'الأدوات والحاسبات',
    'الأسرة والحياة', 'المعرفة والمكتبة', 'عن المشروع'];
  var groups = {};
  GATES.forEach(function (g) { groups[g] = []; });
  (window.RM && RM.SEARCH || []).forEach(function (x) {
    var parts = x[0].split(' — '), gate = parts[parts.length - 1];
    if (!groups[gate]) gate = 'عن المشروع'; // الرئيسية والصفحات العامة داخل بوابتها
    groups[gate].push([parts.slice(0, parts.length > 1 ? -1 : undefined).join(' — ') || x[0], x[1]]);
  });
  function render(q) {
    root.textContent = '';
    var norm = function (t) { return String(t).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); };
    var nq = norm(q || '');
    var shown = 0;
    GATES.forEach(function (gate, gi) {
      var items = groups[gate].filter(function (i) { return !nq || norm(i[0] + ' ' + gate).indexOf(nq) !== -1; });
      if (!items.length) return;
      shown += items.length;
      var sec = RM.h('section', { class: 'sitemap-group' },
        RM.h('h2', { text: 'البوابة ' + (gi + 1) + ': ' + gate + ' (' + items.length + ')' }));
      var ul = RM.h('ul', { class: 'sitemap-list' });
      items.forEach(function (i) { ul.appendChild(RM.h('li', {}, RM.h('a', { href: i[1], text: i[0] }))); });
      sec.appendChild(ul); root.appendChild(sec);
    });
    if (!shown) root.appendChild(RM.h('p', { class: 'muted', text: 'لا نتائج عن «' + q + '»' }));
  }
  var totalEl = document.getElementById('sitemap-total');
  if (totalEl) totalEl.textContent = 'في الخريطة ' + (window.RM && RM.SEARCH ? RM.SEARCH.length : 0) +
    ' صفحة مرتبة في بوابات الأقسام السبع نفسها وبترتيبها في صفحة الأقسام؛ وهي صفحات الموقع كلها، أما فروع الأقسام الـ161 فهي داخل تلك البوابات.';
  render('');
  document.getElementById('sitemap-q').addEventListener('input', function (e) { render(e.target.value.trim()); });
});
