(function () {
  'use strict'; var h = RM.h, $ = function (s) { return document.querySelector(s); }, all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var me = null, seq = 0; // seq: يُهمل أي رد قديم يصل بعد طلب أحدث أو بعد تسجيل الخروج
  function show(loggedIn) { var loading = $('#auth-loading'); if (loading) loading.classList.add('hidden'); all('[data-auth=in]').forEach(function (e) { e.classList.toggle('hidden', !loggedIn); }); all('[data-auth=out]').forEach(function (e) { e.classList.toggle('hidden', loggedIn); }); }
  function msg(sel, t) { var e = $(sel); if (e) e.textContent = t; }
  async function refresh() {
    var my = ++seq; var r = await RM.api('GET', '/user/profile'); if (my !== seq) return; me = r.ok ? r.data : null; show(!!me); if (!me) return;
    if ($('#p-name')) { $('#p-name').textContent = me.display_name; $('#p-email').textContent = me.email; $('#p-created').textContent = RM.fmtDate(me.created_at); $('#p-newname').value = me.display_name;
      var v = $('#p-verified'); v.textContent = me.email_verified ? 'البريد مؤكَّد' : 'البريد غير مؤكَّد'; v.className = 'badge ' + (me.email_verified ? 'ok' : 'warn'); $('#resend').classList.toggle('hidden', me.email_verified);
      var al = $('#admin-link'); if (al) al.classList.toggle('hidden', !me.is_staff); var ns = me.notification_settings || {}; $('#n-news').checked = ns.news !== false; $('#n-updates').checked = ns.app_updates !== false; $('#n-marketing').checked = ns.marketing === true; sessions(); renderMfa(); }
  }
  // وصف الجهاز بالعربية من سلسلته التقنية، دون عرض السلسلة الخام للزائر
  function deviceLabel(ua) {
    var s = String(ua || '');
    if (!s) return 'جهاز غير معروف';
    var browser = /Edg\//.test(s) ? 'متصفح إيدج' : /OPR\/|Opera/.test(s) ? 'متصفح أوبرا'
      : /SamsungBrowser/.test(s) ? 'متصفح سامسونج' : /Firefox\//.test(s) ? 'متصفح فايرفوكس'
      : /CriOS|Chrome\//.test(s) ? 'متصفح كروم' : /Safari\//.test(s) ? 'متصفح سفاري' : 'متصفح';
    var os = /أندرويد/.test(s) ? 'على أندرويد' : /iPhone|iPad|iPod/.test(s) ? 'على آيفون أو آيباد'
      : /Windows/.test(s) ? 'على ويندوز' : /Macintosh|Mac OS/.test(s) ? 'على ماك'
      : /Linux/.test(s) ? 'على لينكس' : '';
    return browser + (os ? ' ' + os : '');
  }
  async function sessions() {
    var r = await RM.api('GET', '/user/sessions'), box = $('#sessions'); if (!box || !r.ok) return; box.textContent = '';
    r.data.forEach(function (s) { box.appendChild(h('div', { class: 'row' }, h('span', { class: 'grow small', text: deviceLabel(s.user_agent) + ' — ' + RM.fmtDate(s.last_seen_at) }), s.current ? h('span', { class: 'badge ok', text: 'هذا الجهاز' }) :
      h('button', { class: 'btn sm ghost', type: 'button', text: 'إنهاء', onclick: async function () { var x = await RM.api('DELETE', '/user/sessions/' + s.id); x.ok ? (RM.toast('تم'), sessions()) : RM.toast(RM.errText(x), true); } }))); });
  }
  function bind(sel, ev, fn) { var e = $(sel); if (e) e.addEventListener(ev, fn); }
  function mfaLoginForm(token) { // يُبنى ديناميكياً بعد صفحة تسجيل الدخول في أي صفحة تستخدم هذا السكربت
    var old = $('#mfa-login'); if (old) old.remove(); var lf = $('#login-form'), code = h('input', { id: 'mfa-code', autocomplete: 'one-time-code', inputmode: 'numeric', maxlength: 20 });
    var f = h('form', { id: 'mfa-login', novalidate: true, onsubmit: async function (e) { e.preventDefault(); msg('#login-msg', '');
      var r = await RM.api('POST', '/auth/mfa/login', { mfa_token: token, code: code.value.trim(), web: true });
      if (!r.ok) { msg('#login-msg', r.data && r.data.error === 'invalid_code' ? 'الرمز غير صحيح' : RM.errText(r)); if (r.data && r.data.error !== 'invalid_code') { f.remove(); lf.classList.remove('hidden'); } return; }
      f.remove(); lf.classList.remove('hidden'); if (r.data.deletion_cancelled) RM.toast('أُلغي طلب حذف الحساب لأنك سجّلت الدخول'); refresh(); } },
      h('label', { for: 'mfa-code', text: 'رمز التحقق بخطوتين (6 أرقام) أو رمز استرداد' }), code, h('p', {}, h('button', { class: 'btn', type: 'submit', text: 'تأكيد' })));
    lf.classList.add('hidden'); lf.parentNode.insertBefore(f, lf.nextSibling); code.focus();
  }
  bind('#login-form', 'submit', async function (e) {
    e.preventDefault(); msg('#login-msg', '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#l-email').value.trim())) return msg('#login-msg', 'أدخل بريداً إلكترونياً بصيغة صحيحة.');
    if (!$('#l-pw').value) return msg('#login-msg', 'أدخل كلمة المرور.');
    var r = await RM.api('POST', '/auth/web-login', { email: $('#l-email').value.trim(), password: $('#l-pw').value });
    if (!r.ok) return msg('#login-msg', RM.errText(r)); $('#l-pw').value = '';
    if (r.data.mfa_required) return mfaLoginForm(r.data.mfa_token);
    if (r.data.deletion_cancelled) RM.toast('أُلغي طلب حذف الحساب لأنك سجّلت الدخول'); refresh();
  });
  function renderMfa() {
    var box = $('#mfa-card'); if (!box || !me) return; box.textContent = ''; box.appendChild(h('h2', { text: 'التحقق بخطوتين' })); var m = h('p', { role: 'status' });
    var pw = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': 'كلمة المرور الحالية', placeholder: 'كلمة المرور الحالية' }), code = h('input', { inputmode: 'numeric', maxlength: 20, autocomplete: 'one-time-code', 'aria-label': 'الرمز', placeholder: 'الرمز (6 أرقام)' });
    if (!me.mfa_enabled) {
      box.appendChild(h('p', { class: 'small muted', text: 'أضف طبقة حماية: رمز من تطبيق مصادقة عند كل تسجيل دخول.' })); box.appendChild(pw);
      box.appendChild(h('p', {}, h('button', { class: 'btn sm', type: 'button', text: 'بدء التفعيل', onclick: async function () {
        var r = await RM.api('POST', '/auth/mfa/setup', { password: pw.value }); if (!r.ok) return (m.textContent = RM.errText(r)); box.textContent = ''; box.appendChild(h('h2', { text: 'التحقق بخطوتين' }));
        box.appendChild(h('p', { text: 'امسح الرمز بتطبيق المصادقة أو أدخل المفتاح يدوياً:' })); box.appendChild(h('img', { class: 'qr', src: r.data.qr, alt: 'رمز الاستجابة السريعة لتطبيق المصادقة' })); box.appendChild(h('p', { class: 'mono', text: r.data.secret })); box.appendChild(code); box.appendChild(m);
        box.appendChild(h('p', {}, h('button', { class: 'btn sm', type: 'button', text: 'تأكيد وتفعيل', onclick: async function () { var v = await RM.api('POST', '/auth/mfa/enable', { code: code.value.trim() }); if (!v.ok) return (m.textContent = RM.errText(v));
          box.textContent = ''; box.appendChild(h('h2', { text: 'تم التفعيل' })); box.appendChild(h('p', { text: 'احفظ رموز الاسترداد (تُعرض مرة واحدة، وكل رمز يُستعمل مرة):' })); box.appendChild(h('pre', { class: 'codes', text: v.data.recovery_codes.join('\n') }));
          box.appendChild(h('button', { class: 'btn sm', type: 'button', text: 'متابعة', onclick: refresh })); } }))); } }))); box.appendChild(m);
    } else {
      box.appendChild(h('p', {}, h('span', { class: 'badge ok', text: 'مفعّل' }))); box.appendChild(h('p', { class: 'small muted', text: 'لتعطيله أو لتجديد رموز الاسترداد أدخل كلمة المرور ورمزاً صالحاً:' })); box.appendChild(pw); box.appendChild(code);
      box.appendChild(h('p', { class: 'row' }, h('button', { class: 'btn sm danger', type: 'button', text: 'تعطيل', onclick: async function () { var r = await RM.api('POST', '/auth/mfa/disable', { password: pw.value, code: code.value.trim() }); r.ok ? (RM.toast('عُطّل التحقق بخطوتين'), refresh()) : (m.textContent = RM.errText(r)); } }),
        h('button', { class: 'btn sm ghost', type: 'button', text: 'رموز استرداد جديدة', onclick: async function () { var r = await RM.api('POST', '/auth/mfa/recovery-codes', { password: pw.value, code: code.value.trim() }); if (!r.ok) return (m.textContent = RM.errText(r)); box.appendChild(h('pre', { class: 'codes', text: r.data.recovery_codes.join('\n') })); } }))); box.appendChild(m);
    }
  }
  function openTab(name) { all('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', String(x.getAttribute('data-tab') === name)); }); all('[data-panel]').forEach(function (p) { p.classList.toggle('hidden', p.getAttribute('data-panel') !== name); }); }
  all('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { openTab(b.getAttribute('data-tab')); }); });
  function tabFromHash() { var t = location.hash.slice(1); if (['login', 'register', 'forgot'].indexOf(t) !== -1) openTab(t); }
  window.addEventListener('hashchange', tabFromHash); tabFromHash();
  bind('#register-form', 'submit', async function (e) {
    e.preventDefault(); msg('#login-msg', '');
    var name = $('#r-name').value.trim(), email = $('#r-email').value.trim(), pw = $('#r-pw').value;
    if (name.length < 2 || name.length > 50) return msg('#login-msg', 'الاسم المعروض يلزم أن يكون حرفين إلى 50 حرفاً.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return msg('#login-msg', 'أدخل بريداً إلكترونياً بصيغة صحيحة.');
    if (pw.length < 10) return msg('#login-msg', 'كلمة المرور مرفوضة: يلزم 10 أحرف على الأقل.');
    if (pw.length > 128) return msg('#login-msg', 'كلمة المرور مرفوضة: 128 حرفاً كحد أقصى.');
    if (/^(.)\1+$/.test(pw)) return msg('#login-msg', 'كلمة المرور مرفوضة: لا تكرر الحرف نفسه.');
    var local = email.split('@')[0].toLowerCase(); if (local.length >= 4 && pw.toLowerCase().indexOf(local) !== -1) return msg('#login-msg', 'كلمة المرور مرفوضة: لا تحتوي بريدك الإلكتروني.');
    var btn = e.target.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
    var r = await RM.api('POST', '/auth/register', { display_name: name, email: email, password: pw });
    if (btn) btn.disabled = false;
    if (!r.ok) return msg('#login-msg', RM.errText(r));
    var l = await RM.api('POST', '/auth/web-login', { email: $('#r-email').value.trim(), password: $('#r-pw').value }); $('#r-pw').value = ''; if (l.ok) { refresh(); RM.toast('تم إنشاء الحساب، أرسلنا رسالة لتأكيد بريدك'); } else msg('#login-msg', 'تم إنشاء الحساب، لكن تعذّر الدخول تلقائياً: ' + RM.errText(l));
  });
  bind('#forgot-form', 'submit', async function (e) { e.preventDefault(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#f-email').value.trim())) return msg('#login-msg', 'أدخل بريداً إلكترونياً بصيغة صحيحة.'); var r = await RM.api('POST', '/auth/forgot-password', { email: $('#f-email').value.trim() }); msg('#login-msg', r.ok ? 'إن كان البريد مسجلاً فقد أرسلنا رابط الاستعادة.' : RM.errText(r)); });
  bind('#profile-form', 'submit', async function (e) { e.preventDefault(); var r = await RM.api('PATCH', '/user/profile', { display_name: $('#p-newname').value.trim() }); r.ok ? (RM.toast('تم الحفظ'), refresh()) : RM.toast(RM.errText(r), true); });
  bind('#resend', 'click', async function () { var r = await RM.api('POST', '/auth/resend-verification'); RM.toast(r.ok ? 'أُرسلت الرسالة' : RM.errText(r), !r.ok); });
  function notif() { return { news: $('#n-news').checked, app_updates: $('#n-updates').checked }; }
  ['#n-news', '#n-updates'].forEach(function (s) { bind(s, 'change', async function () { var r = await RM.api('PATCH', '/user/profile', { notification_settings: notif() }); RM.toast(r.ok ? 'تم الحفظ' : RM.errText(r), !r.ok); }); });
  bind('#n-marketing', 'change', async function () { var r = await RM.api('POST', '/user/consent', { purpose: 'marketing_notifications', granted: $('#n-marketing').checked, policy_version: '2026-12' }); RM.toast(r.ok ? 'سُجّلت موافقتك' : RM.errText(r), !r.ok); });
  bind('#revoke-others', 'click', async function () { var r = await RM.api('DELETE', '/user/sessions'); r.ok ? (RM.toast('تم'), sessions()) : RM.toast(RM.errText(r), true); });
  bind('#pw-form', 'submit', async function (e) { e.preventDefault(); var r = await RM.api('POST', '/auth/change-password', { current_password: $('#pw-cur').value, new_password: $('#pw-new').value }); if (r.ok) { RM.toast('تم تغيير كلمة المرور'); $('#pw-cur').value = $('#pw-new').value = ''; } else RM.toast(RM.errText(r), true); });
  bind('#export-btn', 'click', async function () {
    var r = await RM.api('GET', '/user/export'); if (!r.ok) return RM.toast(RM.errText(r), true);
    var url = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' })); var a = h('a', { href: url, download: 'erth-almuslim-my-data.json' }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });
  bind('#delete-form', 'submit', async function (e) {
    e.preventDefault(); if (!window.confirm('سيُنهى تسجيل دخولك وتبدأ مهلة الحذف (14 يوماً). هل أنت متأكد؟')) return;
    var r = await RM.api('DELETE', '/user/account', { password: $('#d-pw').value }); msg('#delete-msg', r.ok ? 'تم تسجيل طلب الحذف. أُنهيت جلساتك، وتُمسح بياناتك بعد 14 يوماً ما لم تسجّل دخولك قبل ذلك.' : RM.errText(r)); if (r.ok) { $('#d-pw').value = ''; show(false); }
  });
  bind('#logout', 'click', async function () { seq++; await RM.api('POST', '/auth/logout'); seq++; me = null; show(false); });
  refresh();
})();
