(function () {
  'use strict'; var $ = function (s) { return document.querySelector(s); };
  var token = (location.hash.match(/token=([\w-]+)/) || [])[1];
  if (token) history.replaceState(null, '', location.pathname); // لا نُبقي الرمز في شريط العنوان
  var vm = $('#verify-msg');
  if (vm) { if (!token) vm.textContent = 'الرابط غير صالح.'; else RM.api('POST', '/auth/verify-email', { token: token }).then(function (r) { vm.textContent = r.ok ? 'تم تأكيد بريدك الإلكتروني. شكراً لك.' : RM.errText(r); }); }
  var rf = $('#reset-form');
  if (rf) rf.addEventListener('submit', async function (e) {
    e.preventDefault(); var m = $('#reset-msg'); if (!token) { m.textContent = 'الرابط غير صالح أو منتهي.'; return; }
    var r = await RM.api('POST', '/auth/reset-password', { token: token, new_password: $('#np').value });
    m.textContent = r.ok ? 'تم تغيير كلمة المرور. يمكنك الآن تسجيل الدخول.' : (r.status === 422 ? 'كلمة المرور ضعيفة (10 أحرف على الأقل).' : RM.errText(r)); if (r.ok) $('#np').value = '';
  });
})();
