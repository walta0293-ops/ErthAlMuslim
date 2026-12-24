(function () {
  'use strict'; var h = RM.h, $ = function (s) { return document.querySelector(s); };
  $('#support-form').addEventListener('submit', async function (e) {
    e.preventDefault(); var f = e.target, box = $('#s-msgbox'); box.textContent = '';
    var r = await RM.api('POST', '/support', { name: $('#s-name').value.trim(), email: $('#s-email').value.trim(), message: (($('#support-type') ? '[نوع الرسالة: ' + $('#support-type').value + ']\n' : '') + $('#s-msg').value.trim()) });
    if (r.ok) { box.textContent = 'تم استلام رسالتك، سنرد عليك على بريدك.'; f.reset(); } else box.textContent = r.status === 422 ? 'تحقق من الحقول (الرسالة 5 أحرف على الأقل والبريد صحيح).' : RM.errText(r);
  });
  RM.api('GET', '/app/config').then(function (r) {
    var l = r.ok && r.data.settings && r.data.settings.contact_links; if (!Array.isArray(l)) return; var box = $('#contact-links'), any = true; // روابط التواصل الثابتة تبقى، وتُضاف روابط الإعدادات بعدها
    l.forEach(function (x) { if (x && typeof x.title === 'string' && RM.safeLink(x.url)) { any = true; box.appendChild(h('p', {}, h('a', { href: x.url, rel: 'noopener noreferrer', text: x.title }))); } });
  });
})();
