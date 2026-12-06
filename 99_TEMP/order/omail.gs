
/* =====================================================================
 * 訂單信（2026-11-27）
 * Bread orders mail (7-11 賣貨便, shop sites) goes to the chocolate871224 inbox, so this part runs as
 * whoever installs it: open the editor as chocolate871224 and run setupOrderMail once. A trigger then
 * reads only order mail every 30 minutes and writes it to the 訂單信 tab; the page shows new orders
 * as suggestions and links them to bagel orders. Nothing here marks mail read, labels or replies.
 * ===================================================================== */
SHEETS.omails = '訂單信';
COLS.omails = [['id','id'],['kind','類型'],['d','日期'],['shop','賣場'],['ono','訂單編號'],['items','品項'],['fee','運費'],['total','總額'],
  ['store','取貨門市'],['pay','付款'],['track','交貨便單號'],['sent','寄出日'],['link','原信'],['url','訂單連結'],['st','狀態'],
  ['arr','到店日'],['due','取件期限'],['code','取貨代碼']];
NUM.total = 1;

var OM_KEEP = 80;

function omNum_(s) { return +(String(s || '').replace(/[^\d.]/g, '')) || 0; }
function omIso_(s) { var m = /(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/.exec(s || ''); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }

/* one 7-11 賣貨便 mail -> a row, or null when it is not an order mail */
function omParseMyship_(subj, text, html) {
  var kind = /訂單成立/.test(subj) ? 'order' : /寄貨|出貨/.test(subj) ? 'ship' : /取消/.test(subj) ? 'cancel' : /送達|到店|取貨/.test(subj) ? 'arrive' : '';
  if (!kind) return null;
  var g = function (re) { var m = re.exec(text); return m ? m[1].trim() : ''; };
  var r = {kind: kind, shop: g(/《([^》]+)》/) || g(/在\s*(.+?)\s*購物/) || g(/賣場名稱[:：]\s*(.+)/) || g(/[:：]\s*(\S+)\s*取消訂單詳情/),
    ono: g(/訂單編號[:：]\s*([A-Z]{2}\d{6,})/) || ((/([A-Z]{2}\d{10,})/.exec(subj + ' ' + text) || [])[1] || ''), d: omIso_(g(/訂單日期[:：]\s*(\S+)/)), items: '', fee: 0, total: 0, store: '', pay: '', track: '', sent: '', url: '', arr: '', due: '', code: ''};
  if (kind === 'order') {
    /* the item table may come as one row per line or one cell per line: flatten it, then read name $price qty $subtotal */
    var list = [], a = text.indexOf('商品名稱'), b = text.indexOf('商品總額'), m, re = /\s*(.+?)\s+\$\s*([\d,]+)\s+(\d+)\s+\$\s*([\d,]+)/g;
    var region = a >= 0 && b > a ? text.slice(a + 4, b).replace(/^\s*單價\s*數量\s*小計/, '').replace(/\s+/g, ' ') : '';
    while ((m = re.exec(region))) list.push({n: m[1].trim(), p: omNum_(m[2]), q: +m[3]});
    r.items = JSON.stringify(list);
    r.fee = omNum_(g(/運費[:：]\s*NT\$\s*([\d,]+)/));
    r.total = omNum_(g(/訂單總額[:：]\s*NT\$\s*([\d,]+)/));
    r.store = g(/(\S+門市)/);
    r.pay = g(/付款方式[:：]\s*(\S+)/);
  }
  if (kind === 'ship') { r.track = g(/交貨便單號[:：]\s*([A-Z0-9]+)/); r.sent = omIso_(g(/已於\s*(\d{4}\/\d{1,2}\/\d{1,2})\s*安排出貨/)); }
  /* 已送達: 11/30 mail says 已在2026-11-30 送達。(取貨代碼：J02651589942) … 請您於2026-12-02 前至7-ELEVEN 保健完成取件 */
  if (kind === 'arrive') {
    r.arr = omIso_(g(/已在\s*(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})\s*送達/)) || omIso_(g(/(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})\s*(?:送達|到店)/));
    r.due = omIso_(g(/於\s*(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})\s*前/));
    r.code = g(/取貨代碼[:：]\s*([A-Z0-9]+)/);
    r.store = g(/7-ELEVEN\s*(\S+?)\s*完成取件/) || g(/(\S+門市)/);
  }
  if (kind === 'cancel') r.ono = r.ono || g(/取消單號[:：]\s*([A-Z]{2}\d+)/);
  var u = /href="(https?:\/\/[^"]*myship[^"]*)"/i.exec(html || '');
  if (u) r.url = u[1].replace(/&amp;/g, '&');
  return r;
}

/* known bread brands: names in the 品牌 tab and on items */
function omBrands_() {
  var b = {};
  readTable_('brands').forEach(function (x) { if (x.name) b[x.name] = 1; });
  readTable_('items').forEach(function (x) { if (x.brand && x.brand !== '未填') b[x.brand] = 1; });
  return Object.keys(b).filter(function (n) { return n.length >= 2; });
}

var OM_SHOP_Q = 'newer_than:45d -from:sp88.com -from:me subject:(訂單 OR 訂購 OR order OR 出貨 OR 寄出 OR 發貨 OR 配送 OR 到店 OR 送達 OR 取貨 OR 抵達 OR 配達 OR 取件 OR shipped OR delivered)';

/* a shop-site mail -> row (or null): brand from sender / subject / top of the body, kind from subject + top of body */
function omShopMail_(from, subj, body, brands) {
  /* 12/4: a shop's 訂單查詢驗證碼 mail (one-time code to look an order up) is not an order */
  if (/驗證碼|驗證信|verification|verify|OTP|一次性密碼/i.test(String(subj || ''))) return null;
  var top = String(body || '').slice(0, 600), who = String(from || '') + ' ' + String(subj || ''), b = '';
  brands.forEach(function (n) { if (!b && who.indexOf(n) >= 0) b = n; });
  brands.forEach(function (n) { if (!b && top.indexOf(n) >= 0) b = n; });
  if (!b) return null;
  var t = String(subj || '') + ' ' + top,
      kind = /取消|退款/.test(subj) ? 'cancel'
        : /到店|送達|取貨|取件|抵達|配達|待領|delivered/i.test(t) ? 'arrive'
        : /出貨|寄出|發貨|配送中|已寄|shipped/i.test(t) ? 'ship'
        : /訂單|訂購|order/i.test(subj) ? 'order' : '';
  if (!kind) return null;
  var m = /訂單(?:編號|號碼|號)?\s*[:：#]?\s*#?([A-Za-z0-9][A-Za-z0-9-]{4,})/.exec(String(subj || '') + ' ' + String(body || '').slice(0, 2000));
  var due = omIso_((/(?:取貨|取件|領取)(?:期限|截止)[^0-9]{0,8}(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})/.exec(top) || [])[1]);
  return {kind: kind, shop: b, ono: m ? m[1] : '', items: '', fee: 0, total: 0, store: '', pay: '', track: '', sent: '', url: '', arr: '', due: due, code: ''};
}

function scanOrders() {
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    ensureSheets_();
    var old = readTable_('omails'), byId = {}, out = [];
    old.forEach(function (m) { byId[m.id] = m; out.push(m); });
    function add(msg, th, r) {
      if (!r || byId[msg.getId()]) return;
      r.id = msg.getId(); r.d = r.d || Utilities.formatDate(msg.getDate(), TZ, 'yyyy-MM-dd');
      r.link = th.getPermalink(); r.st = r.kind === 'order' || r.kind === 'cancel' ? 'new' : 'auto';
      byId[r.id] = r; out.push(r);
    }
    GmailApp.search('from:sp88.com newer_than:45d', 0, 40).forEach(function (th) {
      th.getMessages().forEach(function (msg) { add(msg, th, omParseMyship_(msg.getSubject(), msg.getPlainBody(), msg.getBody())); });
    });
    /* shop sites (their own web shops): any mail that names a known brand in sender, subject or the top of the body,
       sorted into order / ship / arrive / cancel (omShopMail_); the page links it to that seller's open order */
    var brands = omBrands_();
    if (brands.length) GmailApp.search(OM_SHOP_Q, 0, 40).forEach(function (th) {
      th.getMessages().forEach(function (msg) {
        if (byId[msg.getId()]) return;
        add(msg, th, omShopMail_(msg.getFrom(), msg.getSubject(), msg.getPlainBody(), brands));
      });
    });
    out.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    writeTable_('omails', out.slice(0, OM_KEEP));
    PropertiesService.getDocumentProperties().setProperty('omScan', Utilities.formatDate(new Date(), TZ, 'M/d HH:mm'));
    return {ok: true, n: out.length};
  } finally { lock.releaseLock(); }
}

/* page: 接到這筆 / 另建新訂單 -> 'linked', 不是貝果 -> 'skip' */
function setOrderMail(id, st) {
  if (st === undefined && String(id).indexOf('|') > 0) { var q = String(id).split('|'); id = q[0]; st = q[1]; }
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var list = readTable_('omails');
    list.forEach(function (m) { if (m.id === id) m.st = st; });
    writeTable_('omails', list);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

/* run once from the editor while signed in as chocolate871224 (the inbox the orders go to) */
function setupOrderMail() {
  ensureSheets_(true);
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'scanOrders') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('scanOrders').timeBased().everyMinutes(30).create();
  var r = scanOrders();
  Logger.log('好了：' + Session.getEffectiveUser().getEmail() + ' 的訂單信每 30 分鐘看一次，現在有 ' + r.n + ' 封');
}
