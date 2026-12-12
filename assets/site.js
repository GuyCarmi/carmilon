// Injects the shared header and footer into every page.
// Site root is derived from this script's own URL, so it works at any folder depth.
(function () {
  var root = new URL('..', document.currentScript.src).href;
  var year = new Date().getFullYear();

  if (!document.querySelector('link[rel="icon"]'))
    document.head.insertAdjacentHTML('beforeend', '<link rel="icon" href="' + root + 'assets/icons/favicon.svg">');

  document.body.insertAdjacentHTML('afterbegin',
    '<header class="site-header"><div class="inner">' +
    '<a class="brand" href="' + root + '"><img class="logo" src="' + root + 'assets/logo.svg" alt="כרמילון הקבע"></a>' +
    '<div class="tools">' +
    '<span class="pct" aria-hidden="true" hidden>0%</span>' +
    (location.pathname.endsWith('/search.html') ? '' :
      '<a class="search-btn" href="' + root + 'search.html" aria-label="חיפוש באתר" title="חיפוש באתר">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></a>') +
    (location.href === root || location.href === root + 'index.html' ? '' :
      '<button type="button" class="back" aria-label="חזרה"><span class="back-txt">חזרה </span>←</button>') +
    '</div></div><div class="progress" aria-hidden="true"><span></span></div></header>');

  // Reading progress: a bar along the bottom of the sticky header, and the percent next to the buttons.
  // Lives inside the header, so it never covers page text. Only on reading pages (not on card hubs), and only if the page scrolls.
  var reading = !!document.querySelector('article.content');
  var pct = document.querySelector('.site-header .pct'), bar = document.querySelector('.site-header .progress span'), ticking = false;
  var progress = function () {
    ticking = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    pct.hidden = bar.parentNode.hidden = !reading || max < 200;
    var v = max > 0 ? Math.min(100, Math.max(0, Math.round(scrollY / max * 100))) : 0;
    pct.textContent = v + '%';
    bar.style.width = v + '%';
  };
  var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(progress); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('load', onScroll);
  progress();

  // Back: previous page if it was on this site, otherwise the home page.
  var back = document.querySelector('.site-header .back');
  if (back) back.onclick = function () {
    if (document.referrer.startsWith(root) && history.length > 1) history.back();
    else location.href = root;
  };

  // "In this page" list on long pages (5+ sections), like the one written by hand on the vacation page.
  // A heading's data-toc gives a short name for the list.
  var art = document.querySelector('article.content');
  var hs = art ? art.querySelectorAll('h2') : [];
  if (hs.length >= 5 && !art.querySelector('nav[aria-label="בעמוד הזה"]')) {
    var items = [];
    hs.forEach(function (h, i) {
      if (!h.id) h.id = 's' + (i + 1);
      items.push('<a href="#' + h.id + '">' + (h.dataset.toc || h.textContent) + '</a>');
    });
    hs[0].insertAdjacentHTML('beforebegin',
      '<nav aria-label="בעמוד הזה"><strong>בעמוד הזה:</strong> ' + items.join(' · ') + '</nav>');
  }

  // WhatsApp share at the bottom of every page (not on search).
  // On the home page it goes in the top section, under the search box.
  if (!location.pathname.endsWith('/search.html'))
    (document.querySelector('.hero') || document.querySelector('main')).insertAdjacentHTML('beforeend',
      '<p class="share"><a class="btn form" href="https://wa.me/?text=' +
      encodeURIComponent(document.title + '\n' + location.origin + location.pathname) + '">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3.5 20.5 5 16.3A8.5 8.5 0 1 1 8 19z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1.2-.5-2.3-1.6-2.8-2.8l.9-1-1-2z"/></svg>' +
      ' שיתוף בוואטסאפ</a></p>');

  document.body.insertAdjacentHTML('beforeend',
    '<footer class="site-footer">' +
    '<p class="copy">© ' + year + ' כרמילון הקבע. כל הזכויות שמורות. נכתב ע"י גיא כרמי.</p>' +
    '<p>המידע באתר נאסף ונכתב בתום לב, וייתכנו בו טעויות ואי-דיוקים. לפני קבלת החלטה, יש לבדוק מול הגורם המוסמך.</p>' +
    '</footer>');

  // External links always open in a new tab.
  // Last update = time of the file's last commit on GitHub. Cached per tab for 10 minutes to stay under the API limit (60/hour).
  // (An open tab used to keep its first answer forever, so a long-open home page showed an old time.)
  var file = decodeURIComponent(location.pathname.slice(new URL(root).pathname.length));
  if (file === '' || file.endsWith('/')) file += 'index.html';
  var key = 'updated:' + file, cached = null;
  try { cached = JSON.parse(sessionStorage.getItem(key)); } catch (e) {} // old entries were plain strings
  if (!cached || !cached.t || Date.now() - cached.t > 600000) cached = null;
  var show = function (iso) {
    var d = new Date(iso);
    var txt = d.toLocaleDateString('he-IL', { timeZone: 'Asia/Jerusalem' });
    var at = document.querySelector('.asof') || document.querySelector('.page-head') || document.querySelector('.hero');
    var html = '<p class="updated">עודכן לאחרונה: ' + txt + '</p>';
    if (at) at.insertAdjacentHTML('afterend', html);
    else document.querySelector('main').insertAdjacentHTML('afterbegin', html);
  };
  if (file === 'search.html') {}
  else if (cached) show(cached.iso);
  else fetch('https://api.github.com/repos/GuyCarmi/carmilon/commits?per_page=1&path=' + encodeURIComponent(file))
    .then(function (r) { return r.json(); })
    .then(function (c) { var iso = c[0].commit.committer.date; sessionStorage.setItem(key, JSON.stringify({ iso: iso, t: Date.now() })); show(iso); })
    .catch(function () {});

  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (!a.href.startsWith(root)) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  // GitHub Pages lets browsers cache pages for 10 minutes, and phones restore open tabs without reloading.
  // On load and on return to the tab: compare the shown page with the server's copy, and reload if it changed.
  var page = location.href.split('#')[0];
  var checking = false;
  var checkFresh = function () {
    if (checking || location.protocol === 'file:') return;
    checking = true;
    fetch(page, { cache: 'force-cache' }).then(function (r) { return r.text(); }).then(function (old) {
      return fetch(page, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : old; }).then(function (fresh) {
        if (fresh === old) return;
        // refresh the shared files too, so the reload gets the new versions
        return Promise.all([root + 'assets/site.js', root + 'assets/style.css', root + 'assets/search.json']
          .map(function (u) { return fetch(u, { cache: 'reload' }).catch(function () {}); }))
          .then(function () { sessionStorage.removeItem(key); location.reload(); });
      });
    }).catch(function () {}).then(function () { checking = false; });
  };
  checkFresh();
  addEventListener('pageshow', function (e) { if (e.persisted) checkFresh(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkFresh(); });
})();
