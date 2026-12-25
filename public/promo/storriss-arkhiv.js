/* storriss.com: історії з архіву на головній, щогодини інші.
   Перші три найсвіжіші у списку лишаються, решта замінюються на архівні. */
(function () {
  if (location.pathname !== '/' || /[?&]page=/.test(location.search)) return;

  var KEEP = 3;
  var hour = Math.floor(Date.now() / 3600000);
  var KEY = 'stx-arkhiv';

  // Однаковий набір для всіх відвідувачів протягом години
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function load(page) {
    return fetch('/?page=' + page, { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (h) { return new DOMParser().parseFromString(h, 'text/html'); });
  }

  function run() {
    var list = document.querySelector('.post_lis');
    if (!list) return;
    var items = [].slice.call(list.querySelectorAll('.post_2'));
    if (items.length <= KEEP) return;
    var slots = items.slice(KEEP);

    function show(html) {
      var box = document.createElement('div');
      for (var i = 0; i < slots.length && i < html.length; i++) {
        box.innerHTML = html[i];
        if (box.firstElementChild) slots[i].replaceWith(box.firstElementChild);
      }
    }

    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.hour === hour && saved.html.length) return show(saved.html);
    } catch (e) {}

    var last = 1;
    [].forEach.call(document.querySelectorAll('.pagination a'), function (a) {
      var n = parseInt(a.textContent, 10);
      if (n > last) last = n;
    });
    if (last < 6) return;

    var rnd = rng(hour);
    var pages = [];
    while (pages.length < 3) {
      var p = 3 + Math.floor(rnd() * (last - 2));
      if (pages.indexOf(p) < 0) pages.push(p);
    }

    Promise.all(pages.map(load)).then(function (docs) {
      var shown = {};
      [].forEach.call(document.querySelectorAll('.post_main a[href*="/posts/"]'), function (a) {
        shown[a.getAttribute('href')] = 1;
      });
      items.slice(0, KEEP).forEach(function (it) {
        var a = it.querySelector('a[href*="/posts/"]');
        if (a) shown[a.getAttribute('href')] = 1;
      });
      var pool = [];
      docs.forEach(function (d) {
        [].forEach.call(d.querySelectorAll('.post_lis .post_2'), function (it) {
          var a = it.querySelector('a[href*="/posts/"]');
          var t = it.querySelector('.post_2__title');
          if (!a || !t || shown[a.getAttribute('href')]) return;
          if (/^\s*рецепт/i.test(t.textContent)) return;
          shown[a.getAttribute('href')] = 1;
          pool.push(it.outerHTML);
        });
      });
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var x = pool[i]; pool[i] = pool[j]; pool[j] = x;
      }
      var chosen = pool.slice(0, slots.length);
      if (!chosen.length) return;
      try { localStorage.setItem(KEY, JSON.stringify({ hour: hour, html: chosen })); } catch (e) {}
      show(chosen);
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
