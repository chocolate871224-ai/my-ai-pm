/* ---------- 12/7 白天／夜晚 switch: not instant. The new colours grow out from the middle of the screen as a circle
   (about 0.5 s, gentle in/out) while the old page stays underneath.
   v2 (12/7 her: 「筆電上的黑白瀏覽模式，你也沒有從中間開始換」): the same on phone AND laptop, whatever the device says:
   - she asked for this motion herself, so the system's 「減少動態效果」 no longer turns it off;
   - a browser without View Transitions gets the same circle drawn by a plain overlay in the new page colour. ---------- */
(function () {
  if (typeof themeSet !== 'function') return;
  var _thSet = themeSet, DUR = 520, EASE = 'cubic-bezier(.45,0,.25,1)';
  function geom() { var x = innerWidth / 2, y = innerHeight / 2; return {x: x, y: y, r: Math.hypot(x, y) + 20} }
  function circ(g, r) { return 'circle(' + r + 'px at ' + g.x + 'px ' + g.y + 'px)' }
  /* no View Transitions: a full-screen layer in the new background colour grows from the middle, then the page switches under it and the layer fades */
  function overlay(t) {
    var g = geom();
    var cur = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', t);
    var bg = getComputedStyle(document.body).backgroundColor;
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
    if (cur) document.documentElement.setAttribute('data-theme', cur); else document.documentElement.removeAttribute('data-theme');
    var o = document.createElement('div');
    o.className = 'th-ov'; o.style.background = bg; o.style.clipPath = circ(g, 0);
    document.body.appendChild(o);
    var a = o.animate ? o.animate({clipPath: [circ(g, 0), circ(g, g.r)]}, {duration: DUR, easing: EASE, fill: 'forwards'}) : null;
    function done() {
      _thSet(t);
      var f = o.animate ? o.animate({opacity: [1, 0]}, {duration: 160, fill: 'forwards'}) : null;
      if (f) f.onfinish = function () { o.remove() }; else o.remove();
    }
    if (a) a.onfinish = done; else done();
  }
  themeSet = function (t) {
    var now = typeof themeNow === 'function' ? themeNow() : document.documentElement.getAttribute('data-theme');
    if (t === now) return _thSet(t);
    if (!document.startViewTransition) return overlay(t);
    var tr = document.startViewTransition(function () { _thSet(t) });
    tr.ready.then(function () {
      var g = geom();
      document.documentElement.animate({clipPath: [circ(g, 0), circ(g, g.r)], opacity: [.55, 1]}, {duration: DUR, easing: EASE, pseudoElement: '::view-transition-new(root)'});
    }).catch(function () {});
  };
  themeSet.now = _thSet;   /* no animation: used when the other device's choice comes in */
  try { window.themeSet = themeSet } catch (_) {}
  if (!(window.google && google.script)) window.__thOverlay = overlay;
})();
