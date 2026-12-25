/* storriss.com: історії з архіву на головній, кожні 20 хвилин інші.
   Міняються і великі верхні картки, і стрічка під ними. */
(function () {
  if (location.pathname !== '/' || /[?&]page=/.test(location.search)) return;

  var KEEP = 0;
  var hour = Math.floor(Date.now() / 1200000); // відрізок 20 хвилин
  var KEY = 'stx-arkhiv3';

  // Однаковий набір для всіх відвідувачів протягом 20 хвилин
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
    if (!items.length) return;
    var slots = items.slice(KEEP);

    var tops = [].slice.call(document.querySelectorAll('.post_main__post'));

    // Верхня картка має свою розмітку, тому міняємо лише її вміст
    function fill(card, src) {
      var link = src.querySelector('a.post_2__title'), img = src.querySelector('img');
      if (!link || !img) return;
      var to = card.querySelector('img');
      if (to) {
        to.removeAttribute('srcset');
        to.src = img.getAttribute('src');
        to.alt = to.title = link.textContent.trim();
      }
      [].forEach.call(card.querySelectorAll('a[href*="/posts/"]'), function (a) {
        a.href = link.getAttribute('href');
        if (!a.querySelector('img')) a.textContent = link.textContent.trim();
      });
      var pre = card.querySelector('.post_1__preview'), from = src.querySelector('.post_2__preview');
      if (pre) pre.textContent = from ? from.textContent.trim() : '';
      var lab = card.querySelector('.post_1__label'), l2 = src.querySelector('.post_2__label');
      if (lab) lab.innerHTML = l2 ? l2.innerHTML : '';
      var news = card.querySelector('.last-news');
      if (news) news.remove();
    }

    function show(html) {
      var box = document.createElement('div');
      for (var i = 0; i < tops.length && i < html.length; i++) {
        box.innerHTML = html[i];
        if (box.firstElementChild) fill(tops[i], box.firstElementChild);
      }
      for (var k = 0; k < slots.length && tops.length + k < html.length; k++) {
        box.innerHTML = html[tops.length + k];
        if (box.firstElementChild) slots[k].replaceWith(box.firstElementChild);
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
    while (pages.length < Math.min(6, last - 2)) {
      var p = 3 + Math.floor(rnd() * (last - 2));
      if (pages.indexOf(p) < 0) pages.push(p);
    }

    Promise.all(pages.map(load)).then(function (docs) {
      var shown = {};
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
      var chosen = pool.slice(0, tops.length + slots.length);
      if (!chosen.length) return;
      try { localStorage.setItem(KEY, JSON.stringify({ hour: hour, html: chosen })); } catch (e) {}
      show(chosen);
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
