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
