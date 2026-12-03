// 12/3 併單: real bagel data + one TEST second 派不賴 order. Pick → one card; 復原; 拆回; 到店了 moves the whole card; survives save/reload.
// Phone 390 + desktop 1440, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)return 0;b.scrollIntoView({block:'center'});b.click();return 1})()`);
const S = `(()=>{const x=window.__exp(),O=x.orders,cards=[...document.querySelectorAll('.ocard')].filter(c=>c.offsetHeight&&/派不賴/.test(c.innerText));
  return {cards:cards.map(c=>c.dataset.oc),tag:(document.querySelector('.ocard[data-oc="o6"] .mg-tag')||{}).textContent||'',
    o99:O.o99?{p:O.o99.platform,fee:O.o99.fee,arr:!!O.o99.arrived}:null,o6:{p:O.o6.platform||'',fee:O.o6.fee},
    st:x.items.filter(i=>i.order==='o6'||i.order==='o99').map(i=>i.status).join(),rows:document.querySelectorAll('.ocard[data-oc="o6"] .oc-it').length}})()`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());s.orders.o99={id:'o99',source:'shop',seller:'派不賴',date:'2026-12-01',pickup:'超商',plan:'台北',arrived:false,fee:60,total:180,ono:'CM-TEST-2'};
      s.items.push({id:'iT99',name:'伯爵奶茶貝果（測試）',brand:'派不賴',qty:2,cat:'plain',status:'making',order:'o99',home:'台北'});window.__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(400);
    await ev(`(()=>{const t=document.querySelector('[data-mtab="making"]');if(t&&t.offsetHeight)t.click();return 1})()`); await sleep(300);
    let s = await ev(S);
    ok(s.cards.includes('o6') && s.cards.includes('o99'), T + ' before: two 派不賴 cards ' + JSON.stringify(s.cards));
    await click('.ocard[data-oc="o6"]'); await sleep(300);
    ok(await click('[data-mgopen^="o6|"]'), T + ' expanded card has 🔗 併單'); await sleep(300);
    const sh = await ev(`(()=>{const p=[...document.querySelectorAll('[data-mgpick]')];const r=document.querySelector('.mg-sh').getBoundingClientRect();return {first:p[0]&&p[0].dataset.mgpick,same:!!(p[0]&&p[0].querySelector('.mg-same')),n:p.length,dis:document.querySelector('[data-mggo]').disabled,inside:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,l:Math.round(r.left),b:Math.round(innerHeight-r.bottom)}})()`);
    ok(sh.first === 'o99' && sh.same && sh.dis && sh.inside, T + ' picker: same shop first with 同一家, button off until picked, fits screen ' + JSON.stringify(sh));
    await shot('mg-' + T + '-pick');
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(150);
    ok(await ev(`!document.querySelector('.mg-wrap')`), T + ' Esc closes the picker');
    await click('[data-mgopen^="o6|"]'); await sleep(200); await click('[data-mgpick="o99"]'); await sleep(100); await click('[data-mggo]'); await sleep(400);
    s = await ev(S);
    ok(s.cards.join() === 'o6' && /併 2 筆/.test(s.tag) && s.o99.p.indexOf('併:o6|60|') === 0 && s.o99.fee === 0 && s.rows === 3, T + ' merged: one card 併 2 筆, 3 items, 運費 counted once ' + JSON.stringify(s));
    ok(await ev(`!!document.querySelector('[data-undo]')`), T + ' toast offers 復原');
    await shot('mg-' + T + '-merged');
    await click('[data-undo]'); await sleep(400); s = await ev(S);
    ok(s.cards.includes('o99') && !s.o99.p && s.o99.fee === 60, T + ' 復原 → two cards again, 運費 back ' + JSON.stringify(s));
    // merge, then 拆回
    await click('.ocard[data-oc="o6"]:not(.open)'); await sleep(200); await click('[data-mgopen^="o6|"]'); await sleep(200); await click('[data-mgpick="o99"]'); await click('[data-mggo]'); await sleep(300);
    await click('[data-mgsplit="o6"]'); await sleep(300); s = await ev(S);
    ok(s.cards.includes('o99') && s.o99.p === '' && s.o99.fee === 60, T + ' 拆回兩筆 → separate again ' + JSON.stringify(s));
    // merge, save/reload, then 到店了 moves everything
    await click('.ocard[data-oc="o6"]:not(.open)'); await sleep(200); await click('[data-mgopen^="o6|"]'); await sleep(200); await click('[data-mgpick="o99"]'); await click('[data-mggo]'); await sleep(300);
    await ev(`(()=>{window.__imp(JSON.parse(JSON.stringify(window.__exp())));return 1})()`); await sleep(300);
    await ev(`(()=>{const t=document.querySelector('[data-mtab="making"]');if(t&&t.offsetHeight)t.click();return 1})()`); await sleep(200);
    s = await ev(S); ok(s.cards.join() === 'o6' && /併 2 筆/.test(s.tag), T + ' after save + reload still one card ' + JSON.stringify(s));
    if (mob) {
      await click('.ocard[data-oc="o6"]:not(.open)'); await sleep(200); await click('[data-omv="o6|making|shipping"]'); await sleep(600);
      s = await ev(S); ok(s.st === 'shipping,shipping,shipping' && s.o99.arr, T + ' 到店了 moves all 3 items, both orders arrived ' + JSON.stringify(s));
      await ev(`(()=>{const t=document.querySelector('[data-mtab="shipping"]');if(t)t.click();return 1})()`); await sleep(300);
      s = await ev(S); ok(s.cards.join() === 'o6', T + ' 待取貨 shows one card ' + JSON.stringify(s.cards));
    }
    ok(await ev(`document.documentElement.scrollWidth<=innerWidth`), T + ' no sideways scroll');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
