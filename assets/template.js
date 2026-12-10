/* netcn 素材库 · 页面交互：搜索 + 语言 URL 切换 */
(function () {
  'use strict';

  document.addEventListener('ncn:lang', function (event) {
    var en = event && event.detail && event.detail.lang === 'en';
    var p = location.pathname || '/';
    if (en && p.indexOf('/en/') !== 0) {
      location.href = '/en' + (p === '/' ? '/' : p);
    } else if (!en && p.indexOf('/en/') === 0) {
      var next = p.slice(3) || '/';
      location.href = next;
    }
  });

  var input = document.querySelector('[data-tpl-search]');
  if (!input) return;
  var list = document.getElementById('tplResults');
  var empty = document.getElementById('tplEmpty');
  var data = null;
  var loaded = false;

  function lang() {
    return document.documentElement.getAttribute('data-nc-lang') === 'en' || (document.documentElement.lang || '').indexOf('en') === 0 ? 'en' : 'zh';
  }
  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function score(item, q) {
    var l = lang();
    var hay = [item.zh, item.en].concat(item.aliases || []).join(' ').toLowerCase();
    var needle = q.toLowerCase();
    if (!needle) return 1;
    if (hay.indexOf(needle) === 0) return 4;
    if (hay.indexOf(needle) > -1) return 3;
    var parts = needle.split(/\s+/).filter(Boolean);
    if (parts.every(function (p) { return hay.indexOf(p) > -1; })) return 2;
    return 0;
  }
  function render() {
    if (!data) return;
    var q = (input.value || '').trim();
    var l = lang();
    var rows = data.map(function (item) { return { item: item, s: score(item, q) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || (a.item.rank || 99) - (b.item.rank || 99); })
      .slice(0, 30);
    if (!rows.length) {
      list.innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    list.innerHTML = rows.map(function (x) {
      var it = x.item;
      return '<a class="tpl-list-row" href="' + it.url[l] + '">' +
        '<img class="tpl-list-shot" src="/assets/previews/' + it.slug + '-' + l + '.png" alt="" width="52" height="74" loading="lazy" decoding="async" onerror="this.remove()">' +
        '<span><b>' + esc(l === 'en' ? it.en : it.zh) + '</b><br><small>' + esc(l === 'en' ? it.desc.en : it.desc.zh) + '</small></span>' +
        '<small>' + (it.formats || []).join(' / ').toUpperCase() + '</small></a>';
    }).join('');
  }
  function load() {
    if (loaded) return;
    loaded = true;
    fetch('/search-index.json').then(function (r) { return r.json(); }).then(function (json) {
      data = json.items || [];
      render();
    }).catch(function () {
      if (empty) { empty.hidden = false; empty.textContent = lang() === 'en' ? 'Search is unavailable right now.' : '搜索暂时不可用。'; }
    });
  }
  input.addEventListener('input', function () { load(); render(); });
  input.addEventListener('focus', load);
  var q = (location.search.match(/[?&]q=([^&]*)/) || [])[1];
  if (q) { input.value = decodeURIComponent(q.replace(/\+/g, ' ')); load(); render(); }
  load();
})();
