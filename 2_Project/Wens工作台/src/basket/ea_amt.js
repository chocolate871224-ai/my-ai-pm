/* ---------- 12/5 吃了幾顆 (her ask: 「庫存清單我想要可以寫我吃了幾顆，像是一顆只吃 0.5 顆，就可以記錄心得，庫存也說還有半顆」) ----------
   In the freezer list, 吃掉 on a bagel / other item no longer takes a fixed amount: it opens the same 「吃了多少」 sheet the
   sourdough slices already use (.ep classes, unchanged look). Pick 半顆 / 1 顆 / 1 顆半 / 2 顆 / 全部; the sheet shows what is
   left. 記下來 → stock goes down by that much, the entry keeps the real amount, and the review sheet opens (or, if it was the
   last of it, the usual finish moment + rating). Stock reads 「半顆」「1 顆半」 instead of 0.5 / 1.5.
   12/6: basket mode too (she tapped a bagel → 吃掉 and it went straight to the review): it asks the same way, with the piece
   she picked (whole or ½) preselected. */
function eaAmt(n, u) {
  n = Math.round(n * 10) / 10; var w = Math.floor(n + 1e-9), r = Math.round((n - w) * 10) / 10;
  if (r === .5) return w ? w + ' ' + u + '半' : '半' + u;
  return fmt(n) + ' ' + u;
}
qtyTxt = function (it) { return eaAmt(+it.qty || 0, iu(it)) };
function eaPanel(it, pre) {
  var old = document.querySelector('.ep-wrap'); if (old) old.remove();
  var u = iu(it), q0 = Math.round((+it.qty || 0) * 10) / 10, c = cat(it.cat);
  var opts = [.5, 1, 1.5, 2].filter(function (a) { return a <= q0 + 1e-9 });
  if (q0 > 0 && opts.indexOf(q0) < 0) opts.push(q0);
  var amt = Math.min(pre > 0 ? pre : (c.per || 1), q0); if (opts.indexOf(amt) < 0) amt = opts[0] || q0;
  var el = document.createElement('div'); el.className = 'ep-wrap';
  function lab(a) { return a === q0 && a > 2 ? '全部 ' + eaAmt(a, u) : eaAmt(a, u) }
  function draw() {
    var left = Math.max(0, Math.round((q0 - amt) * 10) / 10);
    el.innerHTML = '<div class="ep-scrim" data-ea="x"></div><div class="ep" role="dialog" aria-label="吃了多少"><h3>😋 ' + esc(it.name) + '<small>' + esc(it.brand) + ' · 冰箱有 ' + eaAmt(q0, u) + '</small></h3>' +
      '<div class="ep-l">這次吃了</div><div class="ep-r">' + opts.map(function (a) { return '<button type="button" class="ep-c" data-eaa="' + a + '" aria-pressed="' + (a === amt) + '">' + lab(a) + '</button>' }).join('') + '</div>' +
      '<div class="ep-h ea-left">' + (left > 0 ? '吃完還剩 <b>' + eaAmt(left, u) + '</b>' : '吃完就沒有了') + '</div>' +
      '<div class="ep-b"><button type="button" class="btn" data-ea="x">取消</button><button type="button" class="btn primary" data-ea="ok">記下來，寫心得</button></div></div>';
  }
  draw(); document.body.appendChild(el);
  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ea],[data-eaa]'); if (!t) return;
    if (t.dataset.eaa) { amt = +t.dataset.eaa; draw(); return }
    if (t.dataset.ea === 'x') { el.remove(); return }
    if (t.dataset.ea === 'ok') {
      snap('吃掉 ' + it.name);
      it.qty = Math.max(0, Math.round((q0 - amt) * 10) / 10);
      eaten.unshift({d: md(TODAY), n: it.name, b: it.brand, per: amt, id: it.id});
      if (it.qty <= 0) it.status = 'done';
      el.remove(); render();
      if (it.status === 'done') { afterEat(it); return }
      toast('😋 吃了 ' + it.name + ' ' + eaAmt(amt, u) + '，還剩 ' + eaAmt(it.qty, u), true);
      setTimeout(function () { reviewSheet(0) }, 500);
    }
  });
}
// the list's 吃掉 button: slices keep their own sheet, everything else gets this one (capture, so the old one-tap eat never runs)
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-eat]'); if (!b) return;
  var it = byId(b.dataset.eat); if (!it || it.cat === 'slice' || it.status !== 'fridge') return;
  e.preventDefault(); e.stopImmediatePropagation(); eaPanel(it);
}, true);
