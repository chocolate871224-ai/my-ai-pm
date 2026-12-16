/* ---------- 12/6 「製作中、已抵達的訂單，我寫了金額就要呈現出來」 ----------
   The order cards never showed money: 單價 (item.price, per piece) and 運費 (order.fee) were saved but only printed on the receipt.
   Folded card: the total sits at the end of the bottom row. Open card: each item row ends with its amount (單價 × 數量),
   then one line 小計 ＋ 運費 ＝ 共. Nothing filled → nothing shown. A shop order linked to its mail and no item prices uses the mail's 總額.
   The amount counts the items on this card (what she sees when it opens) plus 運費 once (a merged card already parks the joined fee). */
function oaSum(o, list) {
  var sub = 0, miss = 0, any = 0;
  list.forEach(function (it) { var p = +it.price || 0; if (p) { sub += p * (+it.qty || 0); any++ } else miss++ });
  var fee = +o.fee || 0;
  if (!any && +o.total) return {sub: 0, fee: 0, tot: +o.total, miss: 0, mail: true};
  if (!any && !fee) return null;
  return {sub: Math.round(sub), fee: fee, tot: Math.round(sub) + fee, miss: any ? miss : 0, mail: false};
}
function oaMoney(n) { return '$' + Math.round(n).toLocaleString() }
var _oaCard = ocardHTML; ocardHTML = function (o, list, st) {
  var h = _oaCard(o, list, st); if (!o || o.id === 'none' || oedit === o.id) return h;
  var s = oaSum(o, list); if (!s) return h;
  /* 12/16: the same amount only once on a card - when the open card already shows it as 到店要付／總額 in the 貨態 block, skip the bottom-row total and the 共 line */
  if (oexp[o.id] && (h.indexOf('<dd>$' + s.tot + '</dd>') >= 0 || h.indexOf('<dd>' + oaMoney(s.tot) + '</dd>') >= 0)) return h;
  // folded and open: the total at the end of the bottom row
  h = h.replace(/(<div class="oc-bot">[\s\S]*?)(<\/div>)/, function (m, a, b) { return a + '<span class="oa-tot" aria-label="金額 ' + s.tot + ' 元">' + oaMoney(s.tot) + '</span>' + b });
  if (!oexp[o.id]) return h;
  // open: each priced row ends with its amount
  list.forEach(function (it) { var p = +it.price || 0; if (!p) return;
    var k = 'data-oit="' + it.id + '"', i = h.indexOf(k); if (i < 0) return; var j = h.indexOf('</button>', i); if (j < 0) return;
    h = h.slice(0, j) + '<span class="oa-p">' + oaMoney(p * (+it.qty || 0)) + '</span>' + h.slice(j) });
  var line = '<div class="oa-sum">' + (s.mail ? '<span>信上的總額</span>' : (s.fee ? '<span>小計 ' + oaMoney(s.sub) + ' ＋ 運費 ' + oaMoney(s.fee) + '</span>' : '<span>小計</span>')) +
    (s.miss ? '<small>' + s.miss + ' 項沒填單價</small>' : '') + '<b>共 ' + oaMoney(s.tot) + '</b></div>';
  var a = h.lastIndexOf('<div class="oc-acts">');
  if (a < 0) { var it2 = h.lastIndexOf('<div class="oc-items">'); a = it2 < 0 ? -1 : h.indexOf('</div>', it2) + 6 }
  return a < 0 ? h : h.slice(0, a) + line + h.slice(a);
};

/* ---------- 12/6 「建立訂單時會跑出收據，但我沒存到的話，可以再設一個按鈕依照更新內容再印一次嗎」 ----------
   An open card gets 🧾 發票列印 next to 🔗 併單 (her name for it, 12/6). It prints the same receipt as when the order was made, from what the card holds now:
   its items with their current 數量／單價, this order's 運費, its stage. Merged cards print every item on the card. */
var _oaCard2 = ocardHTML; ocardHTML = function (o, list, st) {
  var h = _oaCard2(o, list, st); if (!o || o.id === 'none' || oedit === o.id || !oexp[o.id] || !list.length) return h;
  var a = '<span class="e" aria-hidden="true">🔗</span> 併單</button>', i = h.indexOf(a);
  var b = '<button type="button" class="mini mg-btn oa-rc" data-oarc="' + o.id + '|' + st.id + '"><span class="e" aria-hidden="true">🧾</span> Print</button>';
  return i < 0 ? h : h.slice(0, i + a.length) + b + h.slice(i + a.length);
};
addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-oarc]'); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  var p = t.dataset.oarc.split('|'), o = ORDERS[p[0]]; if (!o) return;
  var list = items.filter(function (x) { return x.order && mgRoot(x.order) === o.id && x.status === p[1] });
  printReceipt(list.map(function (x) { return {brand: x.brand || '', name: x.name, qty: x.qty, price: +x.price || 0} }), o, p[1], {msg: '🧾 發票印好了'});
  // a reprint files nothing new: the bottom button just puts the receipt away
  var f = typeof fx !== 'undefined' && fx && fx.querySelector('[data-fx="filed"]'); if (f) f.textContent = '收好了';
}, true);
