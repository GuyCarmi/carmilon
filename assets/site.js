// Injects the shared header and footer into every page.
// Site root is derived from this script's own URL, so it works at any folder depth.
(function () {
  var root = new URL('..', document.currentScript.src).href;
  var year = new Date().getFullYear();

  document.body.insertAdjacentHTML('afterbegin',
    '<header class="site-header"><div class="inner">' +
    '<a href="' + root + '"><span class="mark" aria-hidden="true">★</span>כרמילון הקבע</a>' +
    '</div></header>');

  document.body.insertAdjacentHTML('beforeend',
    '<footer class="site-footer">' +
    '<p class="copy">© ' + year + ' כרמילון הקבע. כל הזכויות שמורות. נכתב ע"י כרמי.</p>' +
    '<p>המידע באתר נאסף ונכתב בתום לב, וייתכנו בו טעויות ואי-דיוקים. לפני קבלת החלטה, יש לבדוק מול הגורם המוסמך.</p>' +
    '</footer>');

  // External links always open in a new tab.
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (!a.href.startsWith(root)) { a.target = '_blank'; a.rel = 'noopener'; }
  });
})();
