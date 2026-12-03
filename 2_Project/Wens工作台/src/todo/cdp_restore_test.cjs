// 12/3 the deleted 三創 to-do comes back once: full 20-item list, only 回覆 ticked; no duplicate on reload; nothing added if it exists
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const STUB = `if(!window.google){const mk=()=>{let ok=()=>{};const o=new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?(f=>{ok=f;return o}):k==='withFailureHandler'?(()=>o):(()=>setTimeout(()=>ok({}),50))});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk()[k]})}}}`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  const load = async (keepSyn, clear) => {
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1400);
    await ev(`(async()=>{${clear ? "localStorage.removeItem('wd_restore_syn2');" : ''}${STUB}await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;let td=JSON.parse(JSON.stringify(d.todos));${keepSyn ? '' : "td=td.filter(t=>!/三創/.test(t.t));"}window.__got({todos:td,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta});return 1})()`);
    await sleep(500);
    return ev(`(()=>{const t=window.__st().TD.filter(x=>/三創/.test(x.t));if(!t.length)return {n:0};const o=JSON.parse(t[0].sub);const items=o.secs.flatMap(s=>s.items);return {n:t.length,title:t[0].t,due:t[0].due,items:items.length,ticked:items.filter(i=>i.done).map(i=>i.t),v:o.v,row:!!document.querySelector('[data-topen="tx3c"]')}})()`);
  };
  let r = await load(false, true);
  ok(r.n === 1 && r.title === '三創數位報到準備' && r.due === '2026-12-07' && r.items === 20 && r.ticked.join() === '回覆報到意願' && r.row, 'deleted 三創 comes back with 20 items, only 回覆 ticked, shown in 待辦 ' + JSON.stringify(r));
  await shot('restore-390-list');
  r = await load(false, false);
  ok(r.n === 0, 'same device, deleted again later: stays deleted ' + JSON.stringify(r));
  r = await load(true, true);
  ok(r.n === 1, 'already there: no duplicate ' + JSON.stringify(r).slice(0, 80));
  await ev(`localStorage.removeItem('wd_restore_syn2')`);
  ok(!errs.length, 'no page errors ' + errs.join('|'));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
