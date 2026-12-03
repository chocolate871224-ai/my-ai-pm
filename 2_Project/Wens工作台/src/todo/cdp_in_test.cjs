// 12/4 進貨流程: four scenarios, shop / netizen lists, + 新增店家, shipping per scenario (官網 → 全家), 合購 fee split,
// 團購 card shows the shop + 「團購 · IG」, 合購 card colour, 店家與網友 panel (tabs, rename everywhere, move). 390 + 1440, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { e = '(()=>{const {form,ORDERS,items,BRANDS,inIsNet,showForm}=window.__inT?__inT():{};return (' + e + ')})()'; const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
async function tap(sel, mob) { const r = await ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.offsetHeight);if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`); if (!r) return 0;
  if (mob) { await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: r[0], y: r[1]}]}); await sleep(50); await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); }
  else for (const t of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type: t, x: r[0], y: r[1], button: 'left', clickCount: 1});
  await sleep(450); return 1; }
const click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)return 0;b.click();return 1})()`);
// type into a picker box and read the dropdown
async function typeIn(sel, v) { return ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return null;i.focus();i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));const l=document.querySelector('.bp');return l?[...l.querySelectorAll('[data-bp]')].map(b=>b.textContent.trim()):[]})()`); }
async function setVal(sel, v) { return ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return 0;i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  const d = new Date(), today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Emulation.setTouchEmulationEnabled', {enabled: mob, maxTouchPoints: mob ? 5 : 1});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('real-state.json').then(r=>r.json()));document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(300);
    // --- 團購 card: shop logo/name + 「團購 · IG」 (o8: riaat on IG, items from 一碗)
    const g = await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o8"]');if(!c)return null;return {name:c.querySelector('.oc-name').textContent,tag:c.querySelector('.oc-tag .l').textContent}})()`);
    ok(g && g.name === '一碗' && g.tag === '團購 · IG', T + ' 團購 card shows the shop + 團購 · IG ' + JSON.stringify(g));
    const btn = await ev(`(document.querySelector('.btn[data-act="brands"]')||{}).textContent||''`);
    ok(/店家與網友/.test(btn), T + ' toolbar button says 店家與網友');
    // --- 1. shop: new shop on 官網 → 全家
    await tap('[data-act="form"]', mob); await sleep(200);
    const sc = await ev(`[...document.querySelectorAll('.in-sc [data-srcf]')].map(b=>b.querySelector('b').textContent).join()`);
    ok(sc === '自己跟店家買,網友團主開團,跟網友合購,跟網友收購', T + ' four scenarios ' + sc);
    let dd = await typeIn('#inForm [data-f2="seller"]', '');
    ok(dd && dd.length && !dd.some(x => /Yolan|riaat|Lexi/.test(x)), T + ' 店家 list has no netizens ' + JSON.stringify(dd && dd.slice(0, 6)));
    dd = await typeIn('#inForm [data-f2="seller"]', '寶寶貝果');
    ok(dd && dd.some(x => x === '＋ 新增店家「寶寶貝果」'), T + ' typing a new name offers ＋ 新增店家 ' + JSON.stringify(dd));
    await ev(`(()=>{const b=document.querySelector('.bp .bp-new');b.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));b.click();return 1})()`); await sleep(200);
    ok(await ev(`form.seller==='寶寶貝果'`), T + ' picked the new shop');
    await setVal('#inForm [data-rk="name"]', '測試鹽可頌貝果'); await setVal('#inForm [data-rk="price"]', '75');
    await tap('[data-inship="web"]', mob);
    const via = await ev(`[...document.querySelectorAll('[data-invia]')].map(b=>b.textContent.trim()).join()`);
    ok(/7-11/.test(via) && /全家/.test(via) && /宅配/.test(via), T + ' 官網出貨 → 7-11 / 全家 / 宅配 ' + via);
    await tap('[data-invia="全家"]', mob);
    await ev(`(()=>{const i=document.querySelector('#inForm [data-f2="date"]');i.value='${today}';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
    ok(await ev(`document.documentElement.scrollWidth<=innerWidth&&(()=>{const f=document.getElementById('inForm');return f.scrollWidth<=f.clientWidth+1})()`), T + ' form has no sideways scroll');
    await shot('in-' + T + '-shop');
    await ev(`(()=>{document.querySelector('#inForm [type=submit]').click();return 1})()`); await sleep(900);
    await ev(`(()=>{const r=document.querySelector('[data-fx="filed"]');if(r)r.click();return 1})()`); await sleep(2200);
    const o1 = await ev(`(()=>{const k=Object.keys(ORDERS).filter(k=>ORDERS[k].seller==='寶寶貝果');if(!k.length)return null;const o=ORDERS[k[0]];const it=items.filter(i=>i.order===o.id);return {src:o.source,pk:o.pickup,store:o.store,n:it.length,b:it[0]&&it[0].brand,kind:(BRANDS['寶寶貝果']||{}).kind}})()`);
    ok(o1 && o1.src === 'shop' && o1.pk === '超商' && o1.store === '全家' && o1.n === 1 && o1.b === '寶寶貝果' && o1.kind === '店家', T + ' saved: shop, 全家, item takes the shop ' + JSON.stringify(o1));
    // --- 2. 合購 with Lexi on LINE, item from 派不賴, 面交, 120 ÷ 3
    if (!await ev(`showForm`)) await tap('[data-act="form"]', mob);
    await tap('[data-srcf="coop"]', mob);
    ok(await ev(`form.seller===''&&!!document.querySelector('#inForm [data-inkind="net"][data-f2="seller"]')`), T + ' 合購 asks 跟誰合購 (seller cleared)');
    dd = await typeIn('#inForm [data-f2="seller"]', '');
    ok(dd && dd.some(x => /Lexi/.test(x)) && !dd.some(x => /派不賴|一碗/.test(x)), T + ' 網友 list has netizens only ' + JSON.stringify(dd));
    await ev(`(()=>{const b=[...document.querySelectorAll('.bp [data-bp]')].find(x=>x.dataset.bp==='Lexi');b.click();return 1})()`); await sleep(150);
    await tap('[data-inplat="LINE"]', mob);
    dd = await typeIn('#inForm [data-rk="brand"]', '');
    ok(dd && dd.some(x => /派不賴/.test(x)) && !dd.some(x => /Yolan|Lexi|riaat/.test(x)), T + ' item 店家 list has shops only');
    await ev(`(()=>{const b=[...document.querySelectorAll('.bp [data-bp]')].find(x=>x.dataset.bp==='派不賴');b.click();return 1})()`); await sleep(150);
    await setVal('#inForm [data-rk="name"]', '測試合購貝果'); await setVal('#inForm [data-rk="price"]', '80');
    const so = await ev(`[...document.querySelectorAll('[data-inship]')].map(b=>b.dataset.inship).join()`);
    ok(so === 'meet,myship', T + ' 合購 ships 面交 / 賣貨便 ' + so);
    await tap('[data-inship="meet"]', mob);
    ok(await ev(`form.status==='shipping'&&form.pickup==='面交'`), T + ' 面交 goes straight to 待取貨');
    await setVal('#inForm [data-f2="feeTotal"]', '120'); await setVal('#inForm [data-f2="feeN"]', '3');
    const my = await ev(`document.getElementById('inMy').textContent`);
    ok(/40/.test(my), T + ' fee split shows my share ' + my);
    await shot('in-' + T + '-coop');
    await ev(`(()=>{document.querySelector('#inForm [type=submit]').click();return 1})()`); await sleep(900);
    await ev(`(()=>{const r=document.querySelector('[data-fx="filed"]');if(r)r.click();return 1})()`); await sleep(2200);
    const o2 = await ev(`(()=>{const k=Object.keys(ORDERS).filter(k=>ORDERS[k].source==='coop');if(!k.length)return null;const o=ORDERS[k[0]];const it=items.filter(i=>i.order===o.id);return {id:o.id,seller:o.seller,pl:o.platform,pk:o.pickup,fee:o.fee,b:it[0]&&it[0].brand,st:it[0]&&it[0].status}})()`);
    ok(o2 && o2.seller === 'Lexi' && o2.pl === 'LINE' && o2.pk === '面交' && o2.fee === 40 && o2.b === '派不賴' && o2.st === 'shipping', T + ' saved 合購 ' + JSON.stringify(o2));
    if (await ev(`showForm`)) await click('[data-act="form"]');
    await sleep(200);
    const cc = await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="${o2 && o2.id}"]');return c?{sc:c.style.getPropertyValue('--sc'),tag:c.querySelector('.oc-tag').textContent}:null})()`);
    ok(cc && cc.sc === '#c0567a' && /合購/.test(cc.tag), T + ' 合購 card is berry pink ' + JSON.stringify(cc));
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="${o2 && o2.id}"]');if(c)c.scrollIntoView({block:'center'});return 1})()`); await sleep(200);
    await shot('in-' + T + '-cards');
    // --- 3. 店家與網友 panel
    await ev(`(()=>{document.querySelectorAll('.toast').forEach(t=>t.style.display='none');return 1})()`);
    await tap('[data-act="brands"]', mob);
    const tb = await ev(`[...document.querySelectorAll('[data-inbt]')].map(b=>b.textContent.trim()).join('|')`);
    ok(/店家/.test(tb) && /網友/.test(tb), T + ' panel tabs ' + tb);
    await shot('in-' + T + '-panel');
    await tap('[data-inbt="net"]', mob);
    const nets = await ev(`[...document.querySelectorAll('.brr .in-nm b')].map(b=>b.textContent)`);
    ok(['Yolan', 'riaat', 'Lexi'].every(n => nets.includes(n)) && !nets.includes('派不賴'), T + ' 網友 tab ' + JSON.stringify(nets));
    ok(await ev(`(BRANDS.Lexi||{}).plat==='LINE'&&!!document.querySelector('[data-innp="Lexi|LINE"][aria-pressed="true"]')`), T + ' Lexi remembers LINE from the 合購 form');
    await tap('[data-innp="riaat|IG"]', mob);
    ok(await ev(`(BRANDS.riaat||{}).plat==='IG'`), T + ' netizen platform saved');
    await shot('in-' + T + '-nets');
    await tap('[data-inbt="shop"]', mob);
    await ev(`(()=>{document.querySelectorAll('.toast').forEach(t=>t.style.display='none');return 1})()`);
    await tap('[data-inren="寶寶貝果"]', mob);
    await ev(`(()=>{const i=document.querySelector('[data-inrenv]');i.value='寶寶 Bagel';return 1})()`);
    await tap('[data-inrenok="寶寶貝果"]', mob);
    const rn = await ev(`({o:Object.keys(ORDERS).some(k=>ORDERS[k].seller==='寶寶 Bagel'),i:items.some(i=>i.brand==='寶寶 Bagel'),old:items.some(i=>i.brand==='寶寶貝果')||!!BRANDS['寶寶貝果'],b:!!BRANDS['寶寶 Bagel']})`);
    ok(rn.o && rn.i && !rn.old && rn.b, T + ' rename changes orders + items + list ' + JSON.stringify(rn));
    await tap('[data-inmv="寶寶 Bagel"]', mob); await tap('[data-inmv="寶寶 Bagel"]', mob);
    ok(await ev(`inIsNet('寶寶 Bagel')`), T + ' 移到網友 (tap twice)');
    await tap('[data-inbt="net"]', mob); await tap('[data-inmv="寶寶 Bagel"]', mob); await tap('[data-inmv="寶寶 Bagel"]', mob);
    ok(await ev(`!inIsNet('寶寶 Bagel')`), T + ' and back to 店家');
    ok(await ev(`document.documentElement.scrollWidth<=innerWidth`), T + ' panel has no sideways scroll');
    await click('.icon-x[data-act="brands"]'); await sleep(200);
    // --- 4. 簡易版 uses the same four words, no 新增來源
    await tap('[data-act="paste"]', mob);
    const ps = await ev(`[...document.querySelectorAll('[data-psrc]')].map(b=>b.textContent.trim()).join('|')+'#'+!!document.querySelector('[data-newsrc]')`);
    ok(ps === '🏬 自己跟店家|📣 團主開團|🧺 合購|👥 收購#false', T + ' 簡易版 scenarios ' + ps);
    await click('.drawer-scrim');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
