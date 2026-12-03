import shutil
shutil.copyfile('99_TEMP/order/omail.gs', '99_TEMP/order/omail.pre_shop.gs')
shutil.copyfile('99_TEMP/basket/basket_module.js', '99_TEMP/basket/basket_module.pre_shoplink.js')
p = '99_TEMP/order/omail.gs'; s = open(p, encoding='utf-8').read()
old = s[s.index("    /* shop sites: an order mail"):s.index("    out.sort(")]
new = """    /* shop sites (their own web shops): any mail that names a known brand in sender, subject or the top of the body,
       sorted into order / ship / arrive / cancel (omShopMail_); the page links it to that seller's open order */
    var brands = omBrands_();
    if (brands.length) GmailApp.search(OM_SHOP_Q, 0, 40).forEach(function (th) {
      th.getMessages().forEach(function (msg) {
        if (byId[msg.getId()]) return;
        add(msg, th, omShopMail_(msg.getFrom(), msg.getSubject(), msg.getPlainBody(), brands));
      });
    });
"""
s = s.replace(old, new)
s = s.replace("function scanOrders() {", r"""var OM_SHOP_Q = 'newer_than:45d -from:sp88.com -from:me subject:(訂單 OR 訂購 OR order OR 出貨 OR 寄出 OR 發貨 OR 配送 OR 到店 OR 送達 OR 取貨 OR 抵達 OR 配達 OR 取件 OR shipped OR delivered)';

/* a shop-site mail -> row (or null): brand from sender / subject / top of the body, kind from subject + top of body */
function omShopMail_(from, subj, body, brands) {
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

function scanOrders() {""", 1)
open(p, 'w', encoding='utf-8').write(s)

q = '99_TEMP/basket/basket_module.js'; u = open(q, encoding='utf-8').read()
a = "function omApply(){if(omDone===OM)return;omDone=OM;OM.forEach(function(m){if(!m.ono||(m.kind!=='ship'&&m.kind!=='arrive'))return;Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(o.ono!==m.ono)return;"
assert u.count(a) == 1
u = u.replace(a, """function omShopOrder(m){var s=(m.shop||'').trim();if(!s)return '';
  var c=Object.keys(ORDERS).filter(function(k){var o=ORDERS[k];return (o.seller||'').trim()===s&&!o.arrived&&!(o.ono&&m.ono&&o.ono!==m.ono)});
  c.sort(function(a,b){return (ORDERS[a].date||'')<(ORDERS[b].date||'')?-1:1});return c[0]||''}
function omApply(){if(omDone===OM)return;omDone=OM;OM.forEach(function(m){if(m.kind!=='ship'&&m.kind!=='arrive')return;
  var hit=m.ono?Object.keys(ORDERS).filter(function(k){return ORDERS[k].ono===m.ono}):[];if(!hit.length){var so=omShopOrder(m);if(so)hit=[so]}
  hit.forEach(function(k){var o=ORDERS[k];""")
open(q, 'w', encoding='utf-8').write(u); print('ok')
