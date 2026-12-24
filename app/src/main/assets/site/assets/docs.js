(function () {
  'use strict'; var h = RM.h;
  fetch('/api/v1/openapi.json').then(function (r) { return r.json(); }).then(function (spec) {
    document.getElementById('base').textContent = location.origin + '/api/v1'; var groups = {};
    Object.keys(spec.paths).forEach(function (p) { Object.keys(spec.paths[p]).forEach(function (m) { var o = spec.paths[p][m], t = o.tags[0]; (groups[t] = groups[t] || []).push({ m: m, p: p, o: o }); }); });
    var root = document.getElementById('ops');
    Object.keys(groups).forEach(function (t) { root.appendChild(h('h2', { text: t }));
      groups[t].forEach(function (x) { var perm = x.o['x-required-permission'], open = !x.o.security || !x.o.security.length;
        var props = x.o.requestBody ? x.o.requestBody.content['application/json'].schema : null;
        root.appendChild(h('div', { class: 'card' }, h('p', {}, h('span', { class: 'badge gold', text: x.m.toUpperCase() }), ' ', h('span', { class: 'mono', text: x.p })), h('p', { text: x.o.summary }),
          h('p', { class: 'small muted', text: open ? 'عام' : 'يتطلب تسجيل الدخول' + (perm ? ' + صلاحية ' + perm : '') }),
          props ? h('p', { class: 'small mono', text: Object.keys(props.properties).map(function (k) { return k + ': ' + props.properties[k].type + (props.required.indexOf(k) >= 0 ? ' *' : ''); }).join('   ') }) : null)); }); });
  }).catch(function () { var b = document.getElementById('base'); if (b) b.textContent = 'تعذر جلب وصف الواجهة الآن'; });
})();
