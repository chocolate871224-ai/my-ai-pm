/* ---------- 12/7 回購的品項，點開看得到每一次 (her ask: 「我點開只能看到最新的心得，看不到舊的，你應該要讓我點開這個品項，
   可以看第一次和第二次啊，而且第一次吃你也要出現回購心得」) ----------
   Something eaten more than once (same name + same shop, the same key the merged list row uses) opens as ONE card:
     shop · 吃了 N 次 + ✕ → name → one block per time, first time on top:
     「第 1 次 · 11/30 · 吃了 1 顆 ✎」 → stars + that time's 回購 tag → photos → 加熱方式 → 心得
   Every time shows its own 回購 tag and note, the first time included. ✎ on a block edits that time only.
   Tapping the row or any of its dated lines opens this card from the first time. Things eaten once open exactly as before. */
function nhGroup(i) {
  var e = eaten[i]; if (!e || e.gift) return null;
  var k = nmKey(e), g = [];
  eaten.forEach(function (x, j) { if (x && !x.gift && nmKey(x) === k) g.push(j) });
  if (g.length < 2) return null;
  return g.sort(function (a, b) { return eKey(eaten[a]) - eKey(eaten[b]) || a - b });
}
function nhTime(j, n) {
  var e = eaten[j], d = nrDate(e), ph = nrPhotos(e), r = +e.r || 0;
  var strip = ph.length ? '<div class="nr-sw"><div class="nr-strip' + (ph.length === 1 ? ' one' : '') + '" aria-label="' + ph.length + ' 張照片">' +
    ph.map(function (u, k) { return '<button type="button" class="nr-pi" data-nhph="' + j + '|' + k + '" aria-label="看第 ' + (n + 1) + ' 次的第 ' + (k + 1) + ' 張照片"><img src="' + u + '" alt=""></button>' }).join('') +
    '</div>' + (ph.length > 1 ? '<span class="nr-cnt" aria-hidden="true">' + ph.length + ' 張</span>' : '') + '</div>' : '';
  return '<section class="nh-t" data-nht="' + j + '" aria-label="第 ' + (n + 1) + ' 次">' +
    '<div class="nh-h"><b>第 ' + (n + 1) + ' 次</b><span class="nh-m">' + esc([d || '沒寫日期', '吃了 ' + nbAmt(e)].join(' · ')) + '</span>' +
    '<button type="button" class="nr-ic" data-nhed="' + j + '" aria-label="修改第 ' + (n + 1) + ' 次的心得" title="修改">✎</button></div>' +
    '<div class="nr-rate nh-rate">' + (r ? nbStars(r) + '<span class="nr-num">' + fmt(r) + '</span>' : '<span class="nb-unr">還沒評分</span>') + nlRb(e.rebuy) + '</div>' +
    strip +
    (e.heat ? '<div class="nh-b"><h3>加熱方式</h3><p>' + esc(e.heat) + '</p></div>' : '') +
    (e.note ? '<div class="nh-b"><h3>心得</h3><p>' + esc(e.note) + '</p></div>' : '<button type="button" class="nh-empty" data-nhed="' + j + '">✎ 寫幾句心得</button>') +
    '</section>';
}
var _nhRead = nrRead;
nrRead = function (i) {
  var g = nhGroup(i); if (!g) return _nhRead.apply(this, arguments);
  var top = eaten[g[g.length - 1]]; nlRvI = i;
  var meta = [nlShop(top.b), '吃了 ' + g.length + ' 次'].filter(String).join(' · ');
  var h = '<div class="fx-scrim" data-fx="close"></div><div class="rv nr nh" role="dialog" aria-label="' + esc(nbName(top.n)) + ' 的心得，吃了 ' + g.length + ' 次">' +
    '<div class="nr-top"><span class="nr-meta">' + esc(meta) + '</span>' +
    '<button type="button" class="nr-ic" data-fx="close" aria-label="關閉" title="關閉">✕</button></div>' +
    '<div class="nr-ttl"><h2>' + esc(nbName(top.n)) + '</h2></div>' +
    g.map(nhTime).join('') + '</div>';
  fxOpen(h);
  fx.addEventListener('click', function (ev) {
    var p = ev.target.closest('[data-nhph]');
    if (p) { var a = p.dataset.nhph.split('|'), en = eaten[+a[0]]; nrView(nrPhotos(en), +a[1], nbName(en.n)); return }
    var ed = ev.target.closest('[data-nhed]'); if (ed) { reviewSheet(+ed.dataset.nhed, true); return }
    var c = ev.target.closest('[data-fx]'); if (c && c.dataset.fx === 'close') fxClose();
  });
  var x = fx.querySelector('[data-fx="close"].nr-ic'); if (x) x.focus({preventScroll: true});
};
// a time with nothing written yet still opens the whole product (not the empty editor) when it is part of a group
var _nhRs = reviewSheet;
reviewSheet = function (i, edit) {
  if (!edit && nhGroup(i)) { nrRead(i); return }
  return _nhRs.apply(this, arguments);
};
