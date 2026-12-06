/* ---------- 12/7 白天／夜晚 switch: not instant. The new colours grow out from the middle of the screen as a circle
   (about 0.5 s, gentle in/out) while the old page stays underneath. Uses the browser's View Transitions; where that is missing,
   or she asked her phone for less motion, it switches at once as before. ---------- */
(function () {
  if (typeof themeSet !== 'function') return;
  var _thSet = themeSet;
  var less = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches };
  themeSet = function (t) {
    var now = typeof themeNow === 'function' ? themeNow() : document.documentElement.getAttribute('data-theme');
    if (t === now || !document.startViewTransition || less()) return _thSet(t);
    var tr = document.startViewTransition(function () { _thSet(t) });
    tr.ready.then(function () {
      var x = innerWidth / 2, y = innerHeight / 2, r = Math.hypot(x, y) + 20;
      document.documentElement.animate(
        {clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'], opacity: [.55, 1]},
        {duration: 520, easing: 'cubic-bezier(.45,0,.25,1)', pseudoElement: '::view-transition-new(root)'});
    }).catch(function () {});
  };
  try { window.themeSet = themeSet } catch (_) {}
})();
