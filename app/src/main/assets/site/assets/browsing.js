// تصفح سلس: بحث شامل فوري، حفظ موضع التمرير، فهرس صفحات طويلة، وعودة للأعلى.
// لا يغيّر التنقل السفلي الحالي ولا تصميم الواجهة، ولا يزاحم صفحة المصحف.
(function () {
  'use strict';
  if (!document.getElementById('site-footer') || window.__rmBrowsing) return;
  window.__rmBrowsing = true;
  var RM = window.RM || {};
  var h = RM.h;
  if (!h) return;
  var here = location.pathname.replace(/\/index\.html$/, '/');
  var isMushaf = here === '/mushaf.html' || here === '/mushaf';
  var reduceMotion = false;
  try { reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  if (!document.querySelector('link[href*="browsing.css"]')) {
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/assets/browsing.css?v=20261225j'; document.head.appendChild(css);
  }

  function norm(t) {
    return String(t || '').toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
  }
  function category(title) {
    var p = String(title).split('—');
    return p.length > 1 ? p[p.length - 1].trim() : 'إرث المسلم';
  }
  function cleanTitle(title) {
    var p = String(title).split('—');
    return p.length > 1 ? p.slice(0, -1).join('—').trim() : String(title);
  }
  function searchHits(q) {
    var terms = norm(q).split(' ').filter(Boolean);
    if (!terms.length) return [];
    return (RM.SEARCH || []).map(function (x) {
      var title = norm(x[0]), keys = norm(x[2] || ''), score = 0;
      for (var i = 0; i < terms.length; i++) {
        var term = terms[i], bare = term.indexOf('ال') === 0 && term.length > 4 ? term.slice(2) : term;
        if (title.indexOf(term) !== -1 || title.indexOf(bare) !== -1) score += title.indexOf(term) === 0 || title.indexOf(bare) === 0 ? 8 : 5;
        else if (keys.indexOf(term) !== -1 || keys.indexOf(bare) !== -1) score += 2;
        else return null;
      }
      return { item: x, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 12).map(function (x) { return x.item; });
  }
  function remember(q) {
    try {
      var hl = (JSON.parse(localStorage.getItem('rm_search_history') || '[]')).filter(function (y) { return y !== q; });
      hl.unshift(q); localStorage.setItem('rm_search_history', JSON.stringify(hl.slice(0, 20)));
    } catch (e) {}
  }

  var overlay, input, results, activeIndex = -1, lastFocus = null;
  function resultLinks() { return Array.prototype.slice.call(results.querySelectorAll('.rm-search-result')); }
  function setActive(i) {
    var links = resultLinks(); if (!links.length) { activeIndex = -1; return; }
    activeIndex = (i + links.length) % links.length;
    links.forEach(function (a, j) { a.setAttribute('aria-selected', j === activeIndex ? 'true' : 'false'); });
    if (links[activeIndex].scrollIntoView) links[activeIndex].scrollIntoView({ block: 'nearest' });
  }
  function renderResults() {
    var q = input.value.trim(); results.textContent = ''; activeIndex = -1;
    if (q.length < 2) {
      var recent = [];
      try { recent = JSON.parse(localStorage.getItem('rm_search_history') || '[]').slice(0, 5); } catch (e) {}
      var quick = [['القرآن الكريم', '/mushaf.html'], ['أذكار الصباح والمساء', '/adhkar.html'],
        ['مواقيت الصلاة', '/prayer-times.html'], ['حاسبة زكاة المال', '/zakat.html'],
        ['أبواب الفقه', '/fiqh.html'], ['السبحة الإلكترونية', '/tasbih.html'],
        ['المكتبة', '/library.html'], ['كل الأقسام', '/sections.html']];
      results.appendChild(h('p', { class: 'rm-search-empty', text: recent.length ? 'بحثك الأخير: ' + recent.join('، ') : 'اكتب كلمة للبحث في كل أقسام الموقع' }));
      var recentPages = [];
      try { recentPages = JSON.parse(localStorage.getItem('rm_recent_pages') || '[]').filter(function (x) { return x && x[1] !== here; }).slice(0, 3); } catch (e) {}
      recentPages.forEach(function (x) {
        results.appendChild(h('a', { class: 'rm-search-result', href: x[1], role: 'option', 'aria-selected': 'false' },
          h('b', { text: x[0] }), h('span', { text: 'آخر ما فتحته' })));
      });
      quick.forEach(function (x) {
        results.appendChild(h('a', { class: 'rm-search-result', href: x[1], role: 'option', 'aria-selected': 'false' },
          h('b', { text: x[0] }), h('span', { text: 'وصول سريع' })));
      });
      return;
    }
    var hits = searchHits(q);
    if (!hits.length) {
      results.appendChild(h('p', { class: 'rm-search-empty', text: 'لا نتائج عن «' + q + '» — جرّب كلمة أخرى' }));
      return;
    }
    hits.forEach(function (x) {
      results.appendChild(h('a', { class: 'rm-search-result', href: x[1], role: 'option', 'aria-selected': 'false',
        onclick: function () { remember(q); } },
        h('b', { text: cleanTitle(x[0]) }), h('span', { text: category(x[0]) })));
    });
  }
  var searchPushed = false;
  function closeSearch(fromPop) {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true; document.body.classList.remove('rm-search-lock');
    if (searchPushed && !fromPop) { searchPushed = false; try { history.back(); } catch (e) {} }
    searchPushed = false;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.addEventListener('popstate', function () { if (overlay && !overlay.hidden) closeSearch(true); });
  function openSearch() {
    if (!overlay) buildSearch();
    lastFocus = document.activeElement;
    overlay.hidden = false; document.body.classList.add('rm-search-lock');
    try { history.pushState({ rmSearch: true }, '', location.href); searchPushed = true; } catch (e) {}
    renderResults();
    setTimeout(function () { input.focus(); input.select(); }, 0);
  }
  function buildSearch() {
    input = h('input', { type: 'search', placeholder: 'ابحث عن الزكاة، الأذكار، الفقه…', 'aria-label': 'بحث شامل في الموقع', autocomplete: 'off' });
    results = h('div', { class: 'rm-search-results', role: 'listbox', 'aria-label': 'نتائج البحث الشامل' });
    var close = h('button', { class: 'rm-search-close', type: 'button', 'aria-label': 'إغلاق البحث', text: '×', onclick: function () { closeSearch(); } });
    overlay = h('div', { class: 'rm-search-overlay', id: 'global-search', hidden: true },
      h('div', { class: 'rm-search-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'البحث الشامل في الموقع' },
        h('div', { class: 'rm-search-head' }, input, close), results,
        h('div', { class: 'rm-search-hint', text: 'الأسهم للتنقل، وزر الإدخال للفتح، وزر الهروب للإغلاق' })));
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
    input.addEventListener('input', renderResults);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex - 1); }
      else if (e.key === 'Enter') {
        var links = resultLinks();
        if (links.length) { e.preventDefault(); remember(input.value.trim()); links[Math.max(0, activeIndex)].click(); }
      }
    });
    document.body.appendChild(overlay);
  }
  function addSearchButton() {
    var existing = document.querySelector('.rm-search-open');
    if (existing) { existing.addEventListener('click', openSearch); return; }
    var btn = h('button', { class: 'icon-btn rm-search-open', type: 'button', 'aria-label': 'فتح البحث الشامل', title: 'بحث شامل', text: '⌕', onclick: openSearch });
    var actions = document.querySelector('.header-actions');
    if (actions) { actions.insertBefore(btn, actions.firstChild); return; }
    var homeNav = document.querySelector('#easy-nav.home-easy-nav');
    if (homeNav) homeNav.appendChild(btn);
  }
  document.addEventListener('keydown', function (e) {
    var tag = document.activeElement && document.activeElement.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape') closeSearch();
  });

  // حفظ موضع التمرير: يعود الزائر لنقطته عند الرجوع، ولا يقفز عند فتح جديد أو مرساة.
  var scrollKey = 'rm_scroll:' + here + location.search;
  var saveTimer = null;
  function saveScroll() {
    if (isMushaf) return;
    try { var y0 = Math.round(window.scrollY || document.documentElement.scrollTop || 0); sessionStorage.setItem(scrollKey, String(y0)); localStorage.setItem(scrollKey, JSON.stringify({ y: y0, at: Date.now() })); } catch (e) {}
  }
  function restoreScroll() {
    if (isMushaf || location.hash) return;
    var type = '';
    try {
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      type = nav ? nav.type : (performance.navigation && performance.navigation.type === 2 ? 'back_forward' : '');
    } catch (e) {}
    if (type !== 'back_forward') return;
    var y = 0;
    try { y = parseInt(sessionStorage.getItem(scrollKey) || '0', 10) || 0; } catch (e) {}
    if (y <= 0) return;
    var apply = function () { window.scrollTo(0, y); };
    requestAnimationFrame(apply); setTimeout(apply, 250);
  }
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  window.addEventListener('scroll', function () {
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; saveScroll(); }, 150);
  }, { passive: true });
  window.addEventListener('pagehide', saveScroll);
  window.addEventListener('beforeunload', saveScroll);
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('a[href]')) saveScroll();
  }, true);
  window.addEventListener('pageshow', restoreScroll);

  function buildToc() {
    if (isMushaf || here === '/' || document.querySelector('.page-toc')) return;
    var main = document.querySelector('main'); if (!main) return;
    var heads = Array.prototype.slice.call(main.querySelectorAll('h2, h3')).filter(function (x) {
      return (x.textContent || '').trim() && !x.closest('#easy-nav') && !x.closest('.page-toc');
    });
    var longEnough = document.documentElement.scrollHeight > Math.max(1600, window.innerHeight * 2.2);
    if (heads.length < 4 || (!longEnough && heads.length < 6)) return;
    heads.forEach(function (head, i) { if (!head.id) head.id = 'section-' + (i + 1); });
    var toc = h('details', { class: 'page-toc', id: 'page-toc' },
      h('summary', { text: 'فهرس الصفحة' }),
      h('nav', { 'aria-label': 'فهرس الصفحة' }, heads.map(function (head) {
        return h('a', { href: '#' + head.id, class: head.tagName === 'H3' ? 'toc-sub' : '',
          text: head.textContent.trim(),
          onclick: function (e) {
            e.preventDefault(); toc.open = false;
            if (head.scrollIntoView) head.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            try { history.replaceState(null, '', '#' + head.id); } catch (err) {}
          } });
      })));
    var easy = document.getElementById('easy-nav');
    if (easy && easy.parentNode === main) main.insertBefore(toc, easy.nextSibling);
    else main.insertBefore(toc, main.firstChild);
  }

  function buildBackTop() {
    if (isMushaf || document.querySelector('.back-to-top')) return;
    var btn = h('button', { class: 'back-to-top', type: 'button', 'aria-label': 'العودة إلى أعلى الصفحة', title: 'العودة للأعلى', text: '↑',
      onclick: function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); } });
    document.body.appendChild(btn);
    var ticking = false;
    function update() { btn.classList.toggle('show', (window.scrollY || 0) > 700); ticking = false; }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  function recordRecent() {
    if (isMushaf || here === '/') return;
    try {
      var title = cleanTitle(document.title || '');
      if (!title) return;
      var list = JSON.parse(localStorage.getItem('rm_recent_pages') || '[]').filter(function (x) { return x && x[1] !== here; });
      list.unshift([title, here]);
      localStorage.setItem('rm_recent_pages', JSON.stringify(list.slice(0, 8)));
    } catch (e) {}
  }
  function buildProgress() {
    if (isMushaf || here === '/' || document.querySelector('.rm-read-progress')) return;
    var bar = h('div', { class: 'rm-read-progress', 'aria-hidden': 'true' }, h('i', {}));
    document.body.appendChild(bar);
    var fill = bar.firstChild, ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 400 ? Math.min(100, Math.max(0, Math.round((window.scrollY || 0) / max * 100))) : 0;
      fill.style.width = pct + '%';
      bar.classList.toggle('show', max > 400);
      bar.setAttribute('title', 'تقدم القراءة ' + pct + '٪');
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // 1.5.74 منظور المستخدم بيد واحدة: أكمل من حيث توقفت، رجوع متدرج،
  // استجابة فورية، تنبيه اتصال/شبكة ضعيفة، وإشعار تحديث لا يصفّر الاختيارات.
  function thinBanner(id, text, actionText, actionHref, onAction) {
    if (isMushaf || document.getElementById(id)) return null;
    var bar = h('div', { class: 'rm-thin-banner', id: id, role: 'status' },
      h('span', { text: text }));
    if (actionText && actionHref) bar.appendChild(h('a', { href: actionHref, text: actionText }));
    else if (actionText && onAction) bar.appendChild(h('button', { type: 'button', text: actionText, onclick: onAction }));
    bar.appendChild(h('button', { type: 'button', class: 'rm-banner-close', 'aria-label': 'إغلاق التنبيه', text: '×',
      onclick: function () { bar.remove(); } }));
    var hd = document.getElementById('site-header');
    if (hd && hd.parentNode) hd.parentNode.insertBefore(bar, hd.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
    return bar;
  }
  function resumeChip() {
    if (isMushaf || here === '/' || location.hash) return;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(scrollKey) || 'null'); } catch (e) {}
    if (!saved || !(saved.y > 700) || Date.now() - (saved.at || 0) > 7 * 864e5) return;
    var type = '';
    try { var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; type = nav ? nav.type : ''; } catch (e) {}
    if (type === 'back_forward') return; // الرجوع يستعيد موضعه وحده
    var chip = h('div', { class: 'rm-resume-chip', role: 'status' },
      h('button', { type: 'button', class: 'rm-resume-go', text: 'أكمل من حيث توقفت ↓',
        onclick: function () { window.scrollTo({ top: saved.y, behavior: reduceMotion ? 'auto' : 'smooth' }); chip.remove(); } }),
      h('button', { type: 'button', class: 'rm-banner-close', 'aria-label': 'إخفاء أكمل من حيث توقفت', text: '×',
        onclick: function () { chip.remove(); } }));
    document.body.appendChild(chip);
    setTimeout(function () { if (chip.parentNode) chip.remove(); }, 14000);
  }
  function lastToolCard() {
    if (here !== '/' && here !== '/index.html') return;
    var last = null;
    try { last = JSON.parse(localStorage.getItem('rm_last_tool') || 'null'); } catch (e) {}
    if (!last || !last.path || Date.now() - (last.at || 0) > 7 * 864e5) return;
    var easy = document.getElementById('easy-nav');
    if (!easy || document.getElementById('rm-last-tool')) return;
    easy.insertBefore(h('p', { class: 'rm-last-tool', id: 'rm-last-tool' },
      h('a', { href: last.path, text: 'أكمل آخر أداة فتحتها: ' + (last.title || 'أداتك اليومية') + ' ←' })),
      easy.firstChild ? easy.firstChild.nextSibling : null);
  }
  function connectionNotes() {
    if (isMushaf) return;
    function offline() {
      thinBanner('rm-offline', 'أنت دون اتصال الآن — ما فتحته سابقاً يعمل من جهازك، والنصوص المحفوظة متاحة.', 'إعادة المحاولة', null,
        function () { location.reload(); });
    }
    if (navigator.onLine === false) offline();
    window.addEventListener('offline', offline);
    window.addEventListener('online', function () {
      var b = document.getElementById('rm-offline'); if (b) b.remove();
      var ok = thinBanner('rm-online', 'عاد الاتصال ✓', null, null, null);
      if (ok) setTimeout(function () { if (ok.parentNode) ok.remove(); }, 4000);
    });
    try {
      var c = navigator.connection;
      if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) {
        document.body.classList.add('rm-weak-net');
        thinBanner('rm-weak', 'شبكة ضعيفة: النصوص تظهر أولاً، والصوت والصور الثقيلة لا تُحمَّل إلا باختيارك.', null, null, null);
      }
    } catch (e) {}
  }
  function updateNotice() {
    var fresh = false;
    try { fresh = sessionStorage.getItem('rm_updated_notice') === '1'; if (fresh) sessionStorage.removeItem('rm_updated_notice'); } catch (e) {}
    if (!fresh) return;
    var bar = thinBanner('rm-updated', 'حُدّث الموقع — اختياراتك ومكانك محفوظة كما هي.', 'ما الجديد؟', '/updates.html', null);
    if (bar) setTimeout(function () { if (bar.parentNode) bar.remove(); }, 12000);
  }
  function instantFeedback() {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/.test(href)) return;
      a.classList.add('rm-nav-pending'); a.setAttribute('aria-busy', 'true');
      document.body.classList.add('rm-navigating');
      setTimeout(function () { // إن مُنع التنقل لسبب ما لا يبقى الزر معلّقاً
        a.classList.remove('rm-nav-pending'); a.removeAttribute('aria-busy');
        document.body.classList.remove('rm-navigating');
      }, 2500);
    }, false);
  }
  // رجوع متدرج: نافذة/قائمة مفتوحة ← قسم ← رئيسية، بدل الخروج من الموقع.
  var layerStack = [], suppressPop = false, closingFromPop = null;
  function isLayer(el) {
    return el && ((el.tagName === 'DETAILS' && (el.classList.contains('page-toc') || el.classList.contains('gate'))) ||
      el.id === 'dabdoub-panel' || el.tagName === 'DIALOG');
  }
  function layerOpen(el) { return el.tagName === 'DETAILS' || el.tagName === 'DIALOG' ? !!el.open : !el.hidden; }
  function closeLayer(el) {
    if (el.tagName === 'DETAILS' || el.tagName === 'DIALOG') { if (el.close && el.tagName === 'DIALOG') el.close(); else el.open = false; }
    else el.hidden = true;
  }
  function watchLayers() {
    if (isMushaf || typeof MutationObserver === 'undefined') return;
    var obs = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        var el = m.target;
        if (!isLayer(el)) return;
        if (layerOpen(el)) {
          if (layerStack.indexOf(el) === -1) {
            layerStack.push(el);
            try { history.pushState({ rmLayer: true }, '', location.href); } catch (e) {}
          }
        } else {
          var i = layerStack.indexOf(el);
          if (i === -1) return;
          layerStack.splice(i, 1);
          if (closingFromPop === el) { closingFromPop = null; return; }
          suppressPop = true;
          try { history.back(); } catch (e) { suppressPop = false; }
        }
      });
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['open', 'hidden'], subtree: true });
    window.addEventListener('popstate', function () {
      if (suppressPop) { suppressPop = false; return; }
      if (overlay && !overlay.hidden) return; // البحث يغلقه معالجه الخاص
      var el = layerStack[layerStack.length - 1];
      if (!el) return;
      closingFromPop = el;
      closeLayer(el);
    });
  }
  function init() { addSearchButton(); buildToc(); buildBackTop(); buildProgress(); recordRecent(); restoreScroll(); resumeChip(); lastToolCard(); connectionNotes(); updateNotice(); instantFeedback(); watchLayers(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.RM.openSearch = openSearch;
  window.RM.closeSearch = closeSearch;
})();
