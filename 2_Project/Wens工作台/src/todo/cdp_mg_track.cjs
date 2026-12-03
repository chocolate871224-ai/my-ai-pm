// 12/3 merged order keeps each parcel's tracking: one block per parcel (貨態 steps, 單號, 查貨態), folded card shows the urgent parcel;
// when one parcel arrives (mail), 待取貨 shows 取件期限 and 製作中 keeps the other parcel. Phone 390 + desktop 1440, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)return 0;b.scrollIntoView({block:'center'});b.click();return 1})()`);
const tab = t => ev(`(()=>{const b=document.querySelector('[data-mtab="${t}"]');if(b&&b.offsetHeight)b.click();return 1})()`);
const card = `(()=>{const c=[...document.querySelectorAll('.ocard[data-oc="o6"]')].filter(x=>x.offsetHeight);return c.map(x=>({stage:x.dataset.ost,meta:(x.querySelector('.oc-meta')||{}).textContent||'',chip:!!x.querySelector('.om-chip'),
  lists:x.querySelectorAll('.oc-items').length,all:[...x.querySelectorAll('.oc-it .nm')].map(n=>n.textContent).join('、'),pars:[...x.querySelectorAll('.mg-par')].map(p=>({h:'',steps:p.querySelectorAll('.om-tr>div').length,track:/J-TEST-99/.test(p.textContent),look:!!p.querySelector('[data-cp]'),items:[...p.querySelectorAll('.oc-it .nm')].map(n=>n.textContent).join('、')}))}))})()`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    // TEST order o99 (派不賴, sent 12/2, has 單號) joined into the real o6
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());s.orders.o99={id:'o99',source:'shop',seller:'派不賴',date:'2026-12-01',pickup:'超商',plan:'台北',arrived:false,fee:60,total:180,ono:'CM-TEST-2',track:'J-TEST-99',sentOn:'2026-12-02',store:'保健',platform:'併:o6|60|'};
      s.orders.o99.fee=0;s.items.push({id:'iT99',name:'伯爵奶茶貝果（測試）',brand:'派不賴',qty:2,cat:'plain',status:'making',order:'o99',home:'台北'});window.__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(400);
    await tab('making'); await sleep(200);
    let c = await ev(card);
    ok(c.length === 1 && /12\/2 已寄出/.test(c[0].meta) && c[0].chip, T + ' folded card: shows the sent parcel ' + JSON.stringify(c.map(x => x.meta)));
    await click('.ocard[data-oc="o6"]'); await sleep(300); c = await ev(card);
    const p = c[0].pars;
    ok(p.length === 1 && p[0].steps === 4 && p[0].track && p[0].look, T + ' open: the sent parcel shows its 貨態 steps, 單號 and 查貨態 ' + JSON.stringify(p));
    ok(c[0].lists === 1 && /薰衣草/.test(c[0].all) && /伯爵/.test(c[0].all), T + ' all items in one list ' + JSON.stringify(c[0].all));
    await shot('mgt-' + T + '-open');
    // parcel 2 arrives (as the mail check would do)
    await ev(`(()=>{const x=window.__exp();x.orders.o99.arrived=true;x.orders.o99.arrivedOn='2026-12-03';x.orders.o99.due='2026-12-09';x.orders.o99.code='TEST123';x.items.forEach(i=>{if(i.order==='o99')i.status='shipping'});window.__imp(x);return 1})()`); await sleep(300);
    await tab('shipping'); await sleep(250); c = await ev(card);
    const sh = c.find(x => x.stage === 'shipping');
    ok(sh && /12\/9 前取件/.test(sh.meta), T + ' 待取貨: merged card says 12/9 前取件 ' + JSON.stringify(c.map(x => [x.stage, x.meta])));
    if (mob) { await tab('making'); await sleep(250); c = await ev(card); const mk = c.find(x => x.stage === 'making'); ok(mk && !/前取件/.test(mk.meta), T + ' 製作中: the other parcel still there, no pickup date ' + JSON.stringify(c.map(x => [x.stage, x.meta]))); }
    ok(await ev(`document.documentElement.scrollWidth<=innerWidth`), T + ' no sideways scroll');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
