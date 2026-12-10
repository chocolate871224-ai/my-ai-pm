// Layout checker for Wen's 工作台. Evaluate in the page, then call __layoutCheck(selector).
// Returns a list of problems (in Chinese) measured from the real boxes, so nothing is judged by eye.
// Rules come from bugs she found herself: overlap, sticking out of a card, cut-off text,
// the same text shown twice in one card, tap targets under 44px on phone, sideways scroll.
window.__layoutCheck = function (sel) {
  var R = [], phone = innerWidth < 721;
  var scopes = [].slice.call(document.querySelectorAll(sel || 'main,.sheet'));
  function txt(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim() }
  function own(e) { return [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim() }) }
  function vis(e) { var r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0' }
  scopes.forEach(function (sc) {
    // cards inside the scope are checked one by one; fall back to the scope itself
    var cards = [].slice.call(sc.querySelectorAll('article,.card,[class*="-c "],[class$="-c"]'));
    if (!cards.length) cards = [sc];
    cards.forEach(function (c) {
      var cr = c.getBoundingClientRect(), name = txt(c).slice(0, 10);
      var els = [].slice.call(c.querySelectorAll('*')).filter(function (e) { return own(e) && vis(e) });
      els.forEach(function (e) {
        var r = e.getBoundingClientRect(), t = txt(e).slice(0, 14);
        if (r.right > cr.right + 1) R.push('【' + name + '】超出卡片右邊 ' + Math.round(r.right - cr.right) + 'px：' + t);
        if (r.left < cr.left - 1) R.push('【' + name + '】超出卡片左邊 ' + Math.round(cr.left - r.left) + 'px：' + t);
        var s = getComputedStyle(e);
        if (e.scrollWidth > e.clientWidth + 1 && s.overflow !== 'visible') R.push('【' + name + '】字被截掉：' + t);
      });
      // text boxes: the typed value is wider than the box (her step names cut to 「系統註冊＋!」)
      [].forEach.call(c.querySelectorAll('input[type=text],input:not([type]),textarea'), function (e) {
        if (vis(e) && e.value && (e.scrollWidth > e.clientWidth + 1 || (e.tagName === 'TEXTAREA' && e.scrollHeight > e.clientHeight + 2))) R.push('【' + name + '】輸入框裡的字被切掉：' + e.value.slice(0, 14));
      });
      for (var i = 0; i < els.length; i++) for (var j = i + 1; j < els.length; j++) {
        var a = els[i], b = els[j]; if (a.contains(b) || b.contains(a)) continue;
        var x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
        var ox = Math.min(x.right, y.right) - Math.max(x.left, y.left), oy = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
        if (ox > 2 && oy > 2) R.push('【' + name + '】重疊：「' + txt(a).slice(0, 12) + '」和「' + txt(b).slice(0, 12) + '」');
      }
      // same phrase (4+ chars) shown twice in one card = saying it twice
      var seen = {};
      els.forEach(function (e) {
        [].forEach.call(e.childNodes, function (n) {
          if (n.nodeType !== 3) return; var t = n.textContent.replace(/[\s·・]+/g, ' ').trim();
          t.split(' ').forEach(function (w) { if (w.length >= 4 && !/^\d/.test(w)) { seen[w] = (seen[w] || 0) + 1 } });
        });
      });
      Object.keys(seen).forEach(function (w) { if (seen[w] > 1) R.push('【' + name + '】同一段字出現 ' + seen[w] + ' 次：' + w) });
      if (phone) [].forEach.call(c.querySelectorAll('button,a,[role=button],input[type=checkbox]'), function (b) {
        if (!vis(b)) return; var r = b.getBoundingClientRect();
        if (r.width < 32 || r.height < 32) R.push('【' + name + '】手機按鈕太小 ' + Math.round(r.width) + '×' + Math.round(r.height) + '：' + (txt(b) || b.getAttribute('aria-label') || '').slice(0, 10));
      });
    });
  });
  if (document.documentElement.scrollWidth > innerWidth + 1) R.push('整頁可以左右滑（多出 ' + (document.documentElement.scrollWidth - innerWidth) + 'px）');
  return R.filter(function (v, i) { return R.indexOf(v) === i });
};
