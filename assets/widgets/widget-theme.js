// Gives a widget the site's theme: whichever of light or dark was last picked on the site (the
// choice is saved in the browser), dark by default. Widgets read data-theme or data-mode, so both
// are set. Load it in the widget's <head>, before the page draws.
(function () {
  var root = document.documentElement;
  function apply(theme) {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-mode', theme);
  }
  var theme = 'dark';
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) {}
  apply(theme);

  // Follow a theme change made on the site in another tab; widgets that redraw on resize pick up
  // the new colours at once, the rest on their next redraw
  window.addEventListener('storage', function (e) {
    if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
      apply(e.newValue);
      window.dispatchEvent(new Event('resize'));
    }
  });
})();
