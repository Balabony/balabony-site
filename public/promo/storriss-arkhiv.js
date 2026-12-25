/* storriss.com: історії з архіву на головній, кожні 20 хвилин інші.
   Міняються і великі верхні картки, і стрічка під ними. */
(function () {
  if (location.pathname !== '/' || /[?&]page=/.test(location.search)) return;

  var KEEP = 0;
  var hour = Math.floor(Date.now() / 1200000); // відрізок 20 хвилин
  var KEY = 'stx-arkhiv4';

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

    // Кожна історія архіву має номер: 0 — найстаріша. Кожні 20 хвилин береться
    // наступний відрізок номерів, тож повторів немає, доки не пройдено весь архів.
    var PER = 6;
    load(last).then(function (tail) {
      var total = (last - 2) * PER + tail.querySelectorAll('.post_lis .post_2').length;
      var need = tops.length + slots.length;
      var step = need + 4; // запас на рецепти, які пропускаємо
      if (total < step) return;
      var want = [], pages = [];
      for (var j = 0; j < step; j++) {
        var num = (hour * step + j) % total;
        var pos = total - 1 - num;
        var pg = 2 + Math.floor(pos / PER);
        want.push({ p: pg, i: pos % PER });
        if (pages.indexOf(pg) < 0) pages.push(pg);
      }
      return Promise.all(pages.map(load)).then(function (docs) {
        var chosen = [];
        want.forEach(function (w) {
          if (chosen.length >= need) return;
          var it = docs[pages.indexOf(w.p)].querySelectorAll('.post_lis .post_2')[w.i];
          var t = it && it.querySelector('.post_2__title');
          if (!t || !it.querySelector('img') || /^\s*рецепт/i.test(t.textContent)) return;
          chosen.push(it.outerHTML);
        });
        if (!chosen.length) return;
        try { localStorage.setItem(KEY, JSON.stringify({ hour: hour, html: chosen })); } catch (e) {}
        show(chosen);
      });
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
