// تقسيم الأقسام: قائمة منبثقة للقرآن، وانتقال مباشر للأذكار، بحث أبواب الفقه، ومصحف مطبوع/آلي.
(function () {
  'use strict';
  var MENUS = {
    'popup-quran': ['القرآن الكريم', [
      ['القرآن مطبوع', '/mushaf.html?mode=print'],
      ['القرآن آلي', '/mushaf.html?mode=auto'],
      ['التفسير', '/mushaf.html?mode=auto&tab=tafsir'],
      ['الإعراب', '/mushaf.html?mode=auto&tab=irab'],
      ['معاني الكلمات', '/mushaf.html?mode=auto&tab=meanings']
    ]]
  };

  var lastFocus = null;
  function closeMenu() {
    var old = document.querySelector('.div-overlay');
    if (old) old.remove();
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) { if (e.key === 'Escape') closeMenu(); }

  function openMenu(key, opener) {
    var menu = MENUS[key];
    if (!menu) return;
    lastFocus = opener || document.activeElement;
    closeMenu();
    var overlay = document.createElement('div');
    overlay.className = 'div-overlay';
    var box = document.createElement('div');
    box.className = 'div-menu';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', menu[0]);
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'div-close';
    close.setAttribute('aria-label', 'إغلاق');
    close.textContent = '×';
    close.addEventListener('click', closeMenu);
    box.appendChild(close);
    var title = document.createElement('h2'); title.className = 'div-menu-title'; title.textContent = menu[0]; box.appendChild(title);
    menu[1].forEach(function (item) {
      var a = document.createElement('a');
      a.className = 'div-menu-item';
      a.href = item[1];
      a.textContent = item[0];
      box.appendChild(a);
    });
    overlay.appendChild(box);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeMenu(); });
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey);
    var first = box.querySelector('.div-menu-item');
    if (first) first.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-popup]') : null;
    if (!t) return;
    // الأذكار تنتقل مباشرة إلى صفحتها دائماً، بلا قائمة تعترض النقر
    // (يشمل أي بطاقة قديمة مخزنة تحمل popup-adhkar).
    if (t.getAttribute('data-popup') === 'popup-adhkar') {
      if (!t.getAttribute('href')) { e.preventDefault(); location.href = '/adhkar.html'; }
      return; // رابط مباشر: اترك المتصفح ينتقل
    }
    e.preventDefault();
    openMenu(t.getAttribute('data-popup'), t);
  });

  // بحث أبواب الفقه
  var search = document.getElementById('fiqh-search');
  if (search) {
    var norm = function (s) {
      return (s || '').replace(/[ً-ٰٟ]/g, '').replace(/[إأآا]/g, 'ا')
        .replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
    };
    search.addEventListener('input', function () {
      var q = norm(search.value);
      var shown = 0;
      document.querySelectorAll('.fiqh-row').forEach(function (row) {
        var hit = !q || norm(row.getAttribute('data-fiqh')).indexOf(q) !== -1;
        row.hidden = !hit;
        if (hit) shown++;
      });
      var empty = document.getElementById('fiqh-empty');
      if (empty) empty.hidden = shown !== 0;
    });
  }

  // المصحف: مطبوع (صور صفحات مصحف المدينة 604) / آلي (تفاعلي)، وفتح تبويب من الرابط
  var muText = document.getElementById('mu-text');
  if (muText) {
    var params = new URLSearchParams(location.search);
    var setMode = function (mode) {
      var print = mode === 'print';
      document.body.classList.toggle('mushaf-print', print);
      document.querySelectorAll('[data-mu-mode]').forEach(function (b) {
        var on = b.getAttribute('data-mu-mode') === (print ? 'print' : 'auto');
        b.className = 'btn ' + (on ? 'gold' : 'ghost');
        b.setAttribute('aria-pressed', String(on));
      });
      try { localStorage.setItem('mu-mode', print ? 'print' : 'auto'); } catch (e) {}
      // عارض الصفحات 604 في mushaf140.js: يعرض الصورة أو يعود للنص التفاعلي
      if (window.RMMushaf140 && window.RMMushaf140.setMode) window.RMMushaf140.setMode(print ? 'print' : 'auto');
    };
    var saved = null;
    try { saved = localStorage.getItem('mu-mode'); } catch (e) {}
    setMode(params.get('mode') || saved || 'auto');
    document.querySelectorAll('[data-mu-mode]').forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-mu-mode')); });
    });
    var tab = params.get('tab');
    if (tab) {
      var tries = 0;
      var timer = setInterval(function () {
        var btn = document.querySelector('#mu-tabs [data-tab="' + tab + '"]');
        if (btn) {
          btn.click(); // فتح التبويب دون تمرير: صفحة القرآن ثابتة وقت القراءة
          clearInterval(timer);
        } else if (++tries > 40) clearInterval(timer);
      }, 250);
    }
  }

  // الأذكار: فتح الصباح/المساء/حصن المسلم من الرابط
  if (document.getElementById('adhkar-list')) {
    // التمييز البصري يتبع التبويب الفعلي: كان aria-pressed يتغير ويبقى الذهبي على الصباح
    var syncAdhkarTabs = function () {
      document.querySelectorAll('[id^="tab-"]').forEach(function (b) {
        var on = b.getAttribute('aria-pressed') === 'true';
        b.classList.toggle('gold', on); b.classList.toggle('ghost', !on);
      });
    };
    document.querySelectorAll('[id^="tab-"]').forEach(function (b) {
      b.addEventListener('click', function () { setTimeout(syncAdhkarTabs, 0); });
    });
    setTimeout(syncAdhkarTabs, 0);
    var hash = location.hash.replace('#', '');
    var target = { morning: 'tab-morning', evening: 'tab-evening' }[hash];
    if (target) {
      var btn2 = document.getElementById(target);
      if (btn2) btn2.click();
    } // حصن المسلم في الصفحة نفسها، دون قفز تلقائي يربك التصفح
  }
})();
