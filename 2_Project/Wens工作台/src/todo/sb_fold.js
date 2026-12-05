/* ---------- 12/5 Collapsible Sidebar (her spec), desktop only ----------
   A fold button at the top of the side panel. Folding: the panel narrows to just the icons (~0.45s, cubic-bezier(.6,0,.2,1)),
   every label fades out to the left, the page beside it widens at the same time. Again → it opens and the labels fade back.
   Folded or not is this device's preference (localStorage). The current page keeps its highlighted pill. */
(function () {
  var app = document.getElementById('app'), side = app && app.querySelector('.side'); if (!side) return;
  var b = document.createElement('button'); b.type = 'button'; b.className = 'sf-btn';
  b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3.5" width="14" height="13" rx="3"/><path d="M8 3.5v13"/><path class="sf-ar" d="m13.2 8-2 2 2 2"/></svg>';
  side.insertBefore(b, side.firstChild);
  function set(mini, quiet) {
    app.classList.toggle('sf-mini', mini);
    b.setAttribute('aria-label', mini ? '展開側欄' : '收合側欄'); b.title = mini ? '展開側欄' : '收合側欄'; b.setAttribute('aria-expanded', String(!mini));
    side.querySelectorAll('.nav-item').forEach(function (a) { var t = a.querySelector('.nav-t'); if (mini && t) a.title = t.textContent; else a.removeAttribute('title') });
    if (!quiet) try { localStorage.setItem('wd_side_mini', mini ? '1' : '') } catch (_) {}
  }
  var m = false; try { m = localStorage.getItem('wd_side_mini') === '1' } catch (_) {}
  app.classList.add('sf-still'); set(m, true); requestAnimationFrame(function () { requestAnimationFrame(function () { app.classList.remove('sf-still') }) });
  b.addEventListener('click', function () { set(!app.classList.contains('sf-mini')) });
  // folded: the search icon opens the panel and puts the cursor in the box
  side.querySelector('.search').addEventListener('mousedown', function (e) { if (!app.classList.contains('sf-mini')) return; e.preventDefault(); set(false); setTimeout(function () { var q = document.getElementById('q'); if (q) q.focus() }, 300) });
  var _r = render; render = function () { var r = _r.apply(this, arguments); if (app.classList.contains('sf-mini')) set(true, true); return r };
})();
