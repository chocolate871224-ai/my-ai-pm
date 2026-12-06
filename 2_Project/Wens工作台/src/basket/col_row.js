/* ---------- 12/7 冷凍庫：兩層合成一排 (her: 「這樣分兩層呈現的意義是什麼？」→「先以庫存和清單優先 再分地點」) ----------
   The 🥯 貝果／📋 清單 switch used to sit on its own row inside the freezer, under 台北／高雄 + ＋加入.
   Now one row, phone and laptop alike: 🥯｜📋 first, then 台北｜高雄, then ＋加入 on the right.
   The switch is moved into the column header after every render (its buttons keep their own data-fv handlers),
   shown as icons with the words kept for screen readers and as a tooltip. */
function crMove() {
  [].forEach.call(document.querySelectorAll('.board .col.st-fridge'), function (col) {
    var h = col.querySelector(':scope>.col-h'), sw = col.querySelector(':scope>.col-body>.fv-seg');
    if (!h || !sw) return;
    sw.classList.add('cr-fv');
    [].forEach.call(sw.querySelectorAll('button[data-fv]'), function (b) {
      if (b.dataset.crw) return;
      var t = b.textContent.trim(), m = /^(\S+)\s+(.+)$/.exec(t);
      if (!m) return;
      b.dataset.crw = m[2]; b.setAttribute('aria-label', m[2]); b.title = m[2];
      b.innerHTML = '<span class="e" aria-hidden="true">' + m[1] + '</span>';
    });
    var home = h.querySelector('.col-home');
    h.insertBefore(sw, home || h.querySelector('.fz-add') || null);
    // laptop: the column is narrow, so the three controls get their own line under 「🧊 冷凍庫 25」 (a zero-height break; hidden on the phone)
    if (!h.querySelector(':scope>.cr-br')) { var br = document.createElement('span'); br.className = 'cr-br'; br.setAttribute('aria-hidden', 'true'); h.insertBefore(br, sw) }
  });
}
var _crRender = render;
render = function () {
  _crRender.apply(this, arguments);
  if (current() === 'bread') { crMove(); if (typeof segGlass === 'function') segGlass() }
};
