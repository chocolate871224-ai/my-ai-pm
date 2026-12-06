/* ---------- 12/6 data-loss fix: 「🔄 用這份清單更新全部狀態」 ----------
   She pasted one new order (藍莓乳酪貝果 85 / 焙茶牛奶 85) and tapped 更新全部狀態. Its note says only freezer items missing from the
   list are marked eaten, but the code kept nothing but eaten items: 34 bagels in 冷凍庫／待取貨／製作中 vanished (the freezer ones
   were also logged as eaten), and the undo lives only in that open page.
   Now: 1) 更新全部狀態 only touches the freezer, as its note says; 待取貨 and 製作中 stay.
        2) It asks first: the first tap turns the button into 「確定？N 顆會記成吃掉」, the second tap does it.
        3) 「品名<Tab>85」 / 「品名 85」 (copied from a sheet or a chat) reads 85 as the price, not part of the name or a brand. */
/* 12/6 later: she called the replace-all button useless after it wiped her data. The button and its handler are gone from
   base.html, so applyParsed(true) can no longer be reached. Only the price reading below stays. */
var _pqParse = parseList;
parseList = function (txt) {
  var fixed = String(txt || '').split(/\r?\n/).map(function (l) {
    // a bare number at the end after a tab or space: 10 or more is the price, a small one after a tab is how many
    return l.replace(/[\t ]+(\d{2,5})\s*$/, function (m, d) { return +d >= 10 ? ' $' + d : m })
            .replace(/\t+(\d(?:\.\d)?)\s*$/, ' ×$1')
            .replace(/\t+/g, ' ');
  }).join('\n');
  return _pqParse(fixed);
};
