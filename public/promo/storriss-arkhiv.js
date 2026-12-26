/* storriss.com: історії з архіву на головній, кожні 20 хвилин інші.
   Міняються і великі верхні картки, і стрічка під ними. */
(function () {
  var BASE = location.pathname;
  var HOME = BASE === '/';
  if (!(HOME || /^\/categories\/(istoriyi|zhittyevi-istoriyi-gazeta-zhittya|gazeta-zhittya-istoriyi|gazeta-zhittyevi-istoriyi|gazeta-najkrashi-zhinochi-istoriyi)\/?$/.test(BASE))) return;
  if (/[?&]page=/.test(location.search) || window.__stArkhiv) return;
  window.__stArkhiv = 1;

  var KEEP = 0;
  var hour = Math.floor(Date.now() / 1200000); // відрізок 20 хвилин
  var KEY = 'stx-mix5:' + BASE;

  function load(page) {
    return fetch(BASE + '?page=' + page, { credentials: 'omit' })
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
    if (last < 3) return;

    // Змішування: кожні 20 хвилин беруться кілька сторінок з різних років архіву.
    // Крок P взаємно простий з кількістю сторінок, тому всі вони проходяться по черзі без повторів.
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    var total = last - 1; // сторінки 2..last
    var need = tops.length + slots.length;
    var per = items.length || 6;
    var count = Math.min(total, Math.max(3, Math.ceil(need / Math.min(per, 6)) + 1));
    var P = 37;
    while (gcd(P, total) !== 1) P += 2;
    var pages = [];
    for (var j = 0; j < count; j++) pages.push(2 + ((hour * count + j) % total) * P % total);

    // поки йде заміна, не показуємо стару стрічку (не довше 4 секунд)
    var hidden = [list].concat(tops);
    function reveal() { hidden.forEach(function (e) { e.style.opacity = ''; }); }
    hidden.forEach(function (e) { e.style.opacity = '0'; });
    setTimeout(reveal, 4000);

    Promise.all(pages.map(load)).then(function (docs) {
      var groups = docs.map(function (d) { return [].slice.call(d.querySelectorAll('.post_lis .post_2')); });
      var chosen = [], seen = {};
      for (var i = 0; i < 40 && chosen.length < need; i++) {
        groups.forEach(function (g) {
          var it = g[i];
          if (!it || chosen.length >= need) return;
          var t = it.querySelector('.post_2__title'), img = it.querySelector('img');
          if (!t || !img || /icon-view|\.svg/.test(img.getAttribute('src') || '')) return;
          var name = t.textContent.trim().toUpperCase();
          if (seen[name] || /^РЕЦЕПТ/.test(name)) return;
          seen[name] = 1;
          chosen.push(it.outerHTML);
        });
      }
      if (chosen.length) {
        try { localStorage.setItem(KEY, JSON.stringify({ hour: hour, html: chosen })); } catch (e) {}
        show(chosen);
      }
      reveal();
    }).catch(reveal);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
