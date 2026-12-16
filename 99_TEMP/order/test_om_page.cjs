// 訂單信 page helpers: name cleanup, non-bread lines, ship date, brand match
const fs = require('fs');
const bsrc = fs.readFileSync('99_TEMP/basket/basket_module.js', 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
// a function runs from its own line to the next top-level line (function / comment / var)
const grab = n => { const i = bsrc.indexOf('\nfunction ' + n + '('); if (i < 0) throw new Error('function not found: ' + n); const r = /\n(?=function |\/\*|var )/g; r.lastIndex = i + 2; const e = r.exec(bsrc); return bsrc.slice(i + 1, e ? e.index : undefined); };
const TODAY = new Date(2026, 10, 27), pad = n => ('0' + n).slice(-2);
let OM = [];
let items = [{ brand: '派不賴', order: 'o3', status: 'making' }, { brand: '詹胖', order: 'o4', status: 'making' }];
let ORDERS = { o3: { id: 'o3' }, o4: { id: 'o4' } };
eval(['omItems', 'omKnownBrands', 'omNorm', 'omBrand', 'orderBrand', 'omMatches', 'omShipDate', 'omCleanName', 'omIsBread', 'omShopOrder'].map(grab).join('\n'));
ok(omCleanName('11/27出貨口味 4_蘭姆無花果可可＊切片') === '蘭姆無花果可可（切片）', 'name: ' + omCleanName('11/27出貨口味 4_蘭姆無花果可可＊切片'));
ok(omCleanName('11/27出貨口味 7_薰衣草桑椹魔杖') === '薰衣草桑椹魔杖', 'plain name cleaned');
ok(!omIsBread('紙箱 小紙箱1~2顆') && omIsBread('薰衣草桑椹魔杖'), 'box line skipped');
const m = { shop: 'PIPELINE派不賴野生酵母酸種麵包', items: '[{"n":"紙箱","p":16,"q":1},{"n":"11/27出貨口味 7_魔杖","p":115,"q":1}]' };
ok(omShipDate(m) === '2026-11-27', 'ship date from item name');
ok(omBrand(m) === '派不賴', 'long shop name matched to the known brand');
ok(omMatches(m).map(o => o.id).join() === 'o3', 'matching order found');
ORDERS.o3.ono = 'CM1'; ok(omMatches(m).length === 0, 'order already linked is not offered again');
// shop-site arrival with no order number: linked to that seller's open order, never to an old one or another seller
ORDERS = { o2: { id: 'o2', seller: '三明治自己來', date: '2026-12-02' }, o9: { id: 'o9', seller: '派不賴', date: '2026-12-01' }, o7: { id: 'o7', seller: '三明治自己來', date: '2026-11-10', arrived: true } };
ok(omShopOrder({ kind: 'arrive', shop: '三明治自己來', d: '2026-12-02' }).join() === 'o2', 'arrival linked to the open 三明治自己來 order');
ok(omShopOrder({ kind: 'arrive', shop: '三明治自己來', d: '2026-11-12' }).join() === '', 'old arrival mail does not mark the new order');
ok(omShopOrder({ kind: 'arrive', shop: '瓜瓜', d: '2026-12-02' }).join() === '', 'unknown seller not linked');
// 12/15: a ship mail with only the group buyer's name finds cards through the order mail's items; 菓 = 果
items = [{ brand: '手夫', order: 'h1' }, { brand: 'Yolan', order: 'y1' }, { brand: 'Yolan', order: 'y2' }, { brand: '開花結果', order: 'k1' }];
ORDERS = { h1: { id: 'h1', seller: '手夫', date: '2026-12-13' }, y1: { id: 'y1', seller: '', date: '2026-12-12' }, y2: { id: 'y2', seller: 'Yolan', date: '2026-12-01', ono: 'CM9' }, k1: { id: 'k1', seller: '開花結果', date: '2026-12-12' } };
OM = [{ kind: 'order', shop: '🥯貝果 <myship GM2611079260720>', ono: 'CM2612137746651', items: '[{"n":"手夫+yolan","p":21,"q":1}]' }];
const sh = { kind: 'ship', shop: '🥯貝果', ono: 'CM2612137746651', d: '2026-12-14' }; OM.push(sh);
ok(omShopOrder(sh).sort().join() === 'h1', 'group buyer mail 「手夫+yolan」: the order mail brand 手夫 matches exactly, so only the 手夫 card (no guessing onto Yolan cards): ' + omShopOrder(sh).join());
ok(omShopOrder({ kind: 'ship', shop: '開花結菓 烘焙製作室', d: '2026-12-14' }).join() === 'k1', '開花結菓 mail matches the 開花結果 card');
ok(omShopOrder({ kind: 'ship', shop: '🥯貝果', ono: 'CM000', d: '2026-12-14' }).join() === '', 'ship mail with no order mail and no brand stays unlinked');
process.exit(fail ? 1 : 0);
