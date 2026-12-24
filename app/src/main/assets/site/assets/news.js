(function () {
  'use strict'; var h = RM.h, $ = function (s) { return document.querySelector(s); }, before = null;
  function card(n) { var img = RM.safeImg(n.image_url);
    return h('article', { class: 'card' }, img ? h('img', { class: 'news-img', src: img, alt: '', loading: 'lazy' }) : null, h('h2', {}, h('a', { href: '#' + encodeURIComponent(n.id), text: n.title })), h('p', { class: 'small muted', text: RM.fmtDate(n.published_at) }), h('p', { text: String(n.body || '').slice(0, 160) + (String(n.body || '').length > 160 ? '…' : '') })); }
  async function list() {
    var r = await RM.api('GET', '/news?limit=10' + (before ? '&before=' + encodeURIComponent(before) : ''));
    if (!r.ok) { if (!before) { $('#list').textContent = ''; $('#list').appendChild(h('article', { class: 'card news-empty' }, h('h2', { text: 'تعذّر جلب الأخبار الآن' }), h('p', { text: 'قد يكون الاتصال بطيئاً أو منقطعاً. أعد المحاولة، أو تصفح المقالات الموثقة وسجل التحديثات.' }), h('p', {}, h('button', { class: 'btn gold', type: 'button', text: 'إعادة المحاولة', onclick: list }), ' ', h('a', { class: 'btn ghost', href: '/articles.html', text: 'المقالات' }), ' ', h('a', { class: 'btn ghost', href: '/updates.html', text: 'التحديثات' })))); } RM.toast(RM.errText(r), true); return; }
    if (!before) $('#list').textContent = '';
    r.data.items.forEach(function (n) { $('#list').appendChild(card(n)); });
    if (!r.data.items.length && !before) $('#list').appendChild(h('article', { class: 'card news-empty' }, h('h2', { text: 'لا توجد أخبار منشورة بعد' }), h('p', { text: 'حين ينشر صاحب المشروع خبراً سيظهر هنا. في هذه الأثناء تصفح المقالات الموثقة وسجل تحديثات الموقع.' }), h('p', {}, h('a', { class: 'btn gold', href: '/articles.html', text: 'المقالات الموثقة' }), ' ', h('a', { class: 'btn ghost', href: '/updates.html', text: 'سجل التحديثات' }))));
    before = r.data.next_before; $('#more').classList.toggle('hidden', !before);
  }
  async function detail() {
    var id = decodeURIComponent(location.hash.slice(1)), box = $('#detail');
    if (!id) { box.classList.add('hidden'); $('#list').classList.remove('hidden'); return; }
    var r = await RM.api('GET', '/news/' + encodeURIComponent(id)); box.textContent = '';
    if (!r.ok) { box.appendChild(h('p', { text: 'الخبر غير موجود.' })); }
    else { var n = r.data, img = RM.safeImg(n.image_url);
      box.appendChild(h('p', {}, h('a', { href: '#', text: '← كل الأخبار' }))); box.appendChild(h('h2', { text: n.title })); box.appendChild(h('p', { class: 'small muted', text: RM.fmtDate(n.published_at) }));
      if (img) box.appendChild(h('img', { class: 'news-img', src: img, alt: '' })); box.appendChild(h('div', { class: 'prose' }, RM.paragraphs(n.body)));
      (n.links || []).forEach(function (l) { if (RM.safeLink(l.url)) box.appendChild(h('p', {}, h('a', { href: l.url, rel: 'noopener noreferrer', text: l.title }))); }); }
    box.classList.remove('hidden'); $('#list').classList.add('hidden'); $('#more').classList.add('hidden');
  }
  $('#more').addEventListener('click', list); window.addEventListener('hashchange', function () { detail().then(function () { if (!location.hash.slice(1)) $('#more').classList.toggle('hidden', !before); }); });
  list(); if (location.hash.slice(1)) detail();
})();
