// 訂單信 parser: the real 11/26 派不賴 賣貨便 mails (text copied from the inbox, personal details left out)
const fs = require('fs'), vm = require('vm');
const code = fs.readFileSync('/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/order/omail.gs', 'utf8');
const ctx = { SHEETS: {}, COLS: {}, NUM: {}, JSON, Object, String, Number, Date, console };
vm.createContext(ctx); vm.runInContext(code, ctx);
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const orderRows = `親愛的會員，您好：
我們已經收到您在《PIPELINE派不賴野生酵母酸種麵包》的訂單，系統已自動通知賣家準備出貨，敬請期待！
訂單編號： CM2611264919527
訂單日期： 2026-11-26
賣場名稱： PIPELINE派不賴野生酵母酸種麵包
收件者資訊： 陳*瑜
保健門市 (新北市中和區保健路2巷1號1樓) 0983***628
付款方式： 取貨付款
配送方式： 店取：7-ELEVEN-冷凍
商品名稱 單價 數量 小計
紙箱 小紙箱1~2顆 $16 1 $16
11/27出貨口味 4_蘭姆無花果可可＊切片 $340 1 $340
11/27出貨口味 7_薰衣草桑椹魔杖 $115 1 $115
商品總額： NT$471
運費： NT$129
訂單總額： NT$600`;
const html = '<a href="https://myship.7-11.com.tw/Order/Detail?no=CM2611264919527&amp;x=1">CM2611264919527</a>';
let r = ctx.omParseMyship_('賣貨便：訂單成立通知', orderRows, html);
ok(r.kind === 'order' && r.shop === 'PIPELINE派不賴野生酵母酸種麵包', 'order mail, shop name');
ok(r.ono === 'CM2611264919527' && r.d === '2026-11-26', 'order number and date');
const it = JSON.parse(r.items);
ok(it.length === 3 && it[1].n === '11/27出貨口味 4_蘭姆無花果可可＊切片' && it[1].p === 340 && it[1].q === 1, 'three item rows read: ' + JSON.stringify(it.map(x => x.n)));
ok(r.fee === 129 && r.total === 600 && r.store === '保健門市' && r.pay === '取貨付款', 'fee, total, store, payment');
ok(r.url === 'https://myship.7-11.com.tw/Order/Detail?no=CM2611264919527&x=1', 'order page link from the html');
// same table, one cell per line
r = ctx.omParseMyship_('賣貨便：訂單成立通知', orderRows.replace(/ \$/g, '\n$').replace(/(\$\d+) (\d+) /g, '$1\n$2\n'), '');
ok(JSON.parse(r.items).length === 3, 'one-cell-per-line table also read');
const ship = `您好：
感謝您在PIPELINE派不賴野生酵母酸種麵包購物。您的冷凍訂單編號：CM2611264919527
賣家已於 2026/11/26 安排出貨，交貨便單號：J0265158`;
r = ctx.omParseMyship_('賣貨便：賣家完成寄貨訂單通知', ship, '');
ok(r.kind === 'ship' && r.ono === 'CM2611264919527' && r.track === 'J0265158' && r.sent === '2026-11-26', 'shipping mail: number, tracking, sent date');
ok(r.shop === 'PIPELINE派不賴野生酵母酸種麵包', 'shipping mail shop name');
r = ctx.omParseMyship_('賣貨便：買家訂單取消通知', '：PIPELINE派不賴野生酵母酸種麵包 取消訂單詳情取消單號：CN2611265740537 取消日期：2026-11-26', '');
ok(r.kind === 'cancel' && r.ono === 'CN2611265740537', 'cancel mail');
ok(ctx.omParseMyship_('賣貨便：會員資料更新', 'x', '') === null, 'other 賣貨便 mail ignored');
const arrive = `您好：您在PIPELINE派不賴野生酵母酸種麵包購買的冷凍訂單 CM2611264919527 已在2026-11-30 送達。(取貨代碼：J02651589942) 於收到冷凍包裹到店簡訊後，請您於2026-12-02 前至7-ELEVEN 保健完成取件，如您有多次未取紀錄`;
r = ctx.omParseMyship_('賣貨便：您的訂單(CM2611264919527)已送達', arrive, '');
ok(r && r.kind === 'arrive' && r.ono === 'CM2611264919527', 'arrived mail recognised, order number from the subject');
ok(r.arr === '2026-11-30' && r.due === '2026-12-02' && r.code === 'J02651589942' && r.store === '保健', 'arrival date, pick-up deadline, code, store: ' + JSON.stringify([r.arr, r.due, r.code, r.store]));
// shop web sites (made-up wording, no real 三明治自己來 mail seen yet): brand + kind, and things that must NOT match
const B = ['三明治自己來', '派不賴', 'Yolan'];
r = ctx.omShopMail_('三明治自己來 <service@shop.example>', '您的訂單已到店，請盡快取貨', '訂單編號：SD20261128001 已送達 7-ELEVEN 保健門市，取貨期限 2026/12/05', B);
ok(r && r.kind === 'arrive' && r.shop === '三明治自己來' && r.ono === 'SD20261128001' && r.due === '2026-12-05', 'shop arrive mail: ' + JSON.stringify(r));
r = ctx.omShopMail_('SHOPLINE <noreply@shoplineapp.com>', '訂單 #10023 已出貨', '感謝您在 三明治自己來 購物，您的商品已出貨', B);
ok(r && r.kind === 'ship' && r.shop === '三明治自己來' && r.ono === '10023', 'platform sender, brand in body, ship: ' + JSON.stringify(r));
r = ctx.omShopMail_('三明治自己來', '訂單成立通知', '感謝訂購', B);
ok(r && r.kind === 'order', 'shop order mail');
ok(ctx.omShopMail_('momo <x@momo.com>', '您的訂單已到店', '衛生紙', B) === null, 'other shops ignored');
ok(ctx.omShopMail_('三明治自己來', '12月新品上市', '好吃', B) === null, 'newsletter from the brand ignored');
ok(ctx.omShopMail_('三明治自己來', '訂單取消通知', '已取消', B).kind === 'cancel', 'cancel');
ok(ctx.omShopMail_('三明治自己來 <no-reply@bvshop.tw>', '三明治自己來 訂單查詢驗證碼', '您好！您正在 三明治自己來 查詢訂單，請在查詢頁輸入下方驗證碼：866558', B) === null, '12/4 order-lookup code mail is not an order (her real mail)');
process.exit(fail ? 1 : 0);
