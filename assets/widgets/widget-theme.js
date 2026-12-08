// Gives a widget the site's theme: whichever of light or dark was last picked on the site (the
// choice is saved in the browser), dark by default. Widgets read data-theme or data-mode, so both
// are set. Load it in the widget's <head>, before the page draws.
// It also puts the site's light/dark button in the widget's top-right corner. A change made there
// is saved too, so the site and any other open widgets follow it.
(function () {
  var root = document.documentElement;
  var button;
  function sync() {
    if (!button) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    button.setAttribute('aria-pressed', dark);
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  // Widgets that draw on a canvas redraw on resize, which picks up the new colours
  function apply(theme) {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-mode', theme);
    sync();
    window.dispatchEvent(new Event('resize'));
  }
  var theme = 'dark';
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) {}
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-mode', theme);

  // Follow a theme change made on the site, or in another widget, in another tab
  window.addEventListener('storage', function (e) {
    if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
      current = e.newValue;
      apply(e.newValue);
    }
  });

  // The button, as in the site's header (_includes/header.html), with the same circle reveal as
  // the site (_layouts/default.html): the new theme grows out of the button where the browser
  // supports view transitions; otherwise, or with reduced motion, it switches at once.
  var current = theme;
  function addButton() {
    button = document.createElement('button');
    button.id = 'widget-theme-toggle';
    button.type = 'button';
    button.title = 'Toggle light/dark mode';
    button.innerHTML =
      '<svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>' +
      '<svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
        '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
      '</svg>';
    button.addEventListener('click', function () {
      var next = current = current === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch (e) {}
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || reduce) { apply(next); return; }

      // Circle centre and final radius as percentages of the window (a circle's radius % is of
      // the diagonal / √2), so they hold however the browser scales the page snapshot.
      var w = innerWidth, h = innerHeight, box = button.getBoundingClientRect();
      var x = box.left + box.width / 2, y = box.top + box.height / 2;
      var at = ' at ' + (100 * x / w) + '% ' + (100 * y / h) + '%)';
      // Radius that reaches the farthest corner of the window
      var r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / (Math.hypot(w, h) / Math.SQRT2);
      var transition = document.startViewTransition(function () { apply(next); });
      transition.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0%' + at, 'circle(' + (100 * r) + '%' + at] },
          { duration: 800, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    });
    document.body.insertBefore(button, document.body.firstChild);
    sync();
  }
  if (document.body) addButton();
  else document.addEventListener('DOMContentLoaded', addButton);
})();
