// 訂單信 page helpers: name cleanup, non-bread lines, ship date, brand match
const fs = require('fs');
const page = fs.readFileSync('/Users/c.syuanyu/Downloads/ai-pm-starter-main/2_Project/Wens工作台/mockups/interaction-demo.html', 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const grab = n => page.match(new RegExp('function ' + n + '\\([^)]*\\)\\{.*?\\}(?=\\n)'))[0];
const TODAY = new Date(2026, 10, 27), pad = n => ('0' + n).slice(-2);
let items = [{ brand: '派不賴', order: 'o3', status: 'making' }, { brand: '詹胖', order: 'o4', status: 'making' }];
let ORDERS = { o3: { id: 'o3' }, o4: { id: 'o4' } };
eval(['omItems', 'omKnownBrands', 'omBrand', 'orderBrand', 'omMatches', 'omShipDate', 'omCleanName', 'omIsBread'].map(grab).join('\n'));
ok(omCleanName('11/27出貨口味 4_蘭姆無花果可可＊切片') === '蘭姆無花果可可（切片）', 'name: ' + omCleanName('11/27出貨口味 4_蘭姆無花果可可＊切片'));
ok(omCleanName('11/27出貨口味 7_薰衣草桑椹魔杖') === '薰衣草桑椹魔杖', 'plain name cleaned');
ok(!omIsBread('紙箱 小紙箱1~2顆') && omIsBread('薰衣草桑椹魔杖'), 'box line skipped');
const m = { shop: 'PIPELINE派不賴野生酵母酸種麵包', items: '[{"n":"紙箱","p":16,"q":1},{"n":"11/27出貨口味 7_魔杖","p":115,"q":1}]' };
ok(omShipDate(m) === '2026-11-27', 'ship date from item name');
ok(omBrand(m) === '派不賴', 'long shop name matched to the known brand');
ok(omMatches(m).map(o => o.id).join() === 'o3', 'matching order found');
ORDERS.o3.ono = 'CM1'; ok(omMatches(m).length === 0, 'order already linked is not offered again');
// shop-site arrival with no order number: linked to that seller's open order, never to an old one or another seller
const bsrc = fs.readFileSync('/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/basket/basket_module.js', 'utf8');
eval(bsrc.match(/function omShopOrder\(m\)\{[\s\S]*?\n  function omDays[^\n]*\n[^\n]*\}/)[0]);
ORDERS = { o2: { id: 'o2', seller: '三明治自己來', date: '2026-12-02' }, o9: { id: 'o9', seller: '派不賴', date: '2026-12-01' }, o7: { id: 'o7', seller: '三明治自己來', date: '2026-11-10', arrived: true } };
ok(omShopOrder({ kind: 'arrive', shop: '三明治自己來', d: '2026-12-02' }) === 'o2', 'arrival linked to the open 三明治自己來 order');
ok(omShopOrder({ kind: 'arrive', shop: '三明治自己來', d: '2026-11-12' }) === '', 'old arrival mail does not mark the new order');
ok(omShopOrder({ kind: 'arrive', shop: '瓜瓜', d: '2026-12-02' }) === '', 'unknown seller not linked');
process.exit(fail ? 1 : 0);
