// Injects the shared header and footer into every page.
// Site root is derived from this script's own URL, so it works at any folder depth.
(function () {
  var root = new URL('..', document.currentScript.src).href;
  var year = new Date().getFullYear();

  if (!document.querySelector('link[rel="icon"]'))
    document.head.insertAdjacentHTML('beforeend', '<link rel="icon" href="' + root + 'assets/icons/favicon.svg">');

  document.body.insertAdjacentHTML('afterbegin',
    '<header class="site-header"><div class="inner">' +
    '<a href="' + root + '"><span class="mark" aria-hidden="true">★</span>כרמילון הקבע</a>' +
    (location.href === root || location.href === root + 'index.html' ? '' :
      '<button type="button" class="back">→ חזרה</button>') +
    '</div></header>');

  // Back: previous page if it was on this site, otherwise the home page.
  var back = document.querySelector('.site-header .back');
  if (back) back.onclick = function () {
    if (document.referrer.startsWith(root) && history.length > 1) history.back();
    else location.href = root;
  };

  document.body.insertAdjacentHTML('beforeend',
    '<footer class="site-footer">' +
    '<p class="copy">© ' + year + ' כרמילון הקבע. כל הזכויות שמורות. נכתב ע"י גיא כרמי.</p>' +
    '<p>המידע באתר נאסף ונכתב בתום לב, וייתכנו בו טעויות ואי-דיוקים. לפני קבלת החלטה, יש לבדוק מול הגורם המוסמך.</p>' +
    '</footer>');

  // External links always open in a new tab.
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (!a.href.startsWith(root)) { a.target = '_blank'; a.rel = 'noopener'; }
  });
})();
