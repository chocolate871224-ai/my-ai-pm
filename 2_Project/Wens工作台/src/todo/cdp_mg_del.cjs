// 12/3 "併單後的品項沒有辦法刪掉": merged card — (a) tap an item → 刪除這項 twice → gone; (b) ✎ edit form → 🗑 then 刪？ → gone, 復原 brings it back.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
async function tap(sel, mob) { const r = await ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.offsetHeight);if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`); if (!r) return 0;
  if (mob) { await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: r[0], y: r[1]}]}); await sleep(60); await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); }
  else for (const t of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type: t, x: r[0], y: r[1], button: 'left', clickCount: 1});
  await sleep(300); return 1; }
const has = id => ev(`window.__exp().items.some(i=>i.id==='${id}')`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Emulation.setTouchEmulationEnabled', {enabled: mob, maxTouchPoints: mob ? 5 : 1});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());s.orders.o99={id:'o99',source:'shop',seller:'派不賴',date:'2026-12-01',pickup:'超商',plan:'台北',arrived:false,fee:0,total:180,ono:'CM-TEST-2',platform:'併:o6|60|'};
      s.items.push({id:'iT99',name:'伯爵奶茶貝果（測試）',brand:'派不賴',qty:2,cat:'plain',status:'making',order:'o99',home:'台北'},{id:'iT98',name:'抹茶貝果（測試）',brand:'派不賴',qty:1,cat:'plain',status:'making',order:'o99',home:'台北'});
      window.__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(400);
    await ev(`(()=>{const t=document.querySelector('[data-mtab="making"]');if(t&&t.offsetHeight)t.click();return 1})()`); await sleep(300);
    // (a) item editor
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o6"]:not(.open)');if(c)c.click();return 1})()`); await sleep(300);
    await tap('.ocard[data-oc="o6"] [data-oit="iT98"]', mob);
    await tap('[data-act="del"]', mob); await tap('[data-act="del"]', mob);
    ok(!(await has('iT98')), T + ' item editor: 刪除這項 removes a joined item');
    await ev(`(()=>{const t=document.querySelector('.toast');if(t)t.hidden=true;return 1})()`);
    // (b) ✎ edit form
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o6"]:not(.open)');if(c)c.click();return 1})()`); await sleep(300);
    await tap('.ocard[data-oc="o6"] [data-oedit]', mob);
    const n = await ev(`document.querySelectorAll('.oce [data-oidel]').length`);
    ok(n === 3, T + ' ✎ form: every item has 🗑 ' + n);
    await tap('.oce [data-oidel="iT99"]', mob);
    const armed = await ev(`(()=>{const b=document.querySelector('.oce [data-oidel="iT99"]');return b&&b.classList.contains('on')&&b.textContent})()`);
    ok(armed === '刪？' && await has('iT99'), T + ' first tap arms (刪？), nothing deleted yet ' + armed);
    await shot('mgd-' + T + '-armed');
    await tap('.oce [data-oidel="iT99"]', mob);
    ok(!(await has('iT99')) && await ev(`!!document.querySelector('.oce[data-oce="o6"]')`), T + ' second tap deletes it, form stays open');
    ok(await ev(`!!document.querySelector('[data-undo]')`), T + ' toast offers 復原');
    await tap('[data-undo]', mob);
    ok(await has('iT99'), T + ' 復原 brings it back');
    const fit = await ev(`(()=>{const r=[...document.querySelectorAll('.oce-it')].map(x=>x.getBoundingClientRect());const f=document.querySelector('.oce');const fr=f?f.getBoundingClientRect():null;return fr?r.every(q=>q.right<=fr.right+1):true})()`);
    ok(fit && await ev(`document.documentElement.scrollWidth<=innerWidth`), T + ' rows fit, no sideways scroll');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
