'use strict';
(function () {
  var i = document.getElementById('knowledge-search'), c = document.getElementById('knowledge-count');
  var cards = [].slice.call(document.querySelectorAll('.knowledge-card'));
  function norm(t) {
    return String(t || '').replace(/[ً-ٰٟٱـ]/g, '').replace(/[إأآا]/g, 'ا')
      .replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase();
  }
  cards.forEach(function (x) { x.dataset.norm = norm(x.getAttribute('data-search') || x.textContent); });
  function f() {
    var q = norm(i.value.trim()), n = 0;
    cards.forEach(function (x) {
      var ok = !q || x.dataset.norm.indexOf(q) > -1;
      x.style.display = ok ? '' : 'none'; if (ok) n++;
    });
    if (c) c.textContent = 'المعروض: ' + n + ' من ' + cards.length;
  }
  if (i) { i.addEventListener('input', f); f(); }
})();
