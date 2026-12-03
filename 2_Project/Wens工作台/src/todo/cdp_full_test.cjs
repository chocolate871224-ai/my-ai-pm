// 三創 to-do gets the 報到當天填寫 section from deskGot (real load path), once, keeping ticks; touch-tap it on a phone.
const fs = require('fs'), path = require('path');
const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {};
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function touch(sel) { const b = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+Math.min(r.width/2,40),r.y+r.height/2]})()`);
  if (!b) throw new Error('no element ' + sel);
  await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: b[0], y: b[1]}]}); await sleep(60);
  await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(250); }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const th of ['light', 'dark']) {
    await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 760, deviceScaleFactor: 2, mobile: true});
    await send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1500);
    await ev(`new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)})`);
    // her real todo as it is in the sheet now: ticks on 回覆意願 + an edited item, no 填寫 section
    await ev(`(()=>{const d=JSON.parse(JSON.stringify(window.__dxData));const t=d.todos.find(t=>t.id==='tx');const o=JSON.parse(t.sub);o.secs[1].items[0].t='半身照（白底）';o.secs[1].items[0].done=1;o.secs=o.secs.filter(s=>!/填寫/.test(s.h));t.sub=JSON.stringify(o);
      window.__got({todos:d.todos,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta});document.documentElement.setAttribute('data-theme','${th}');location.hash='#todo';return 1})()`);
    await sleep(500);
    const o = await ev(`JSON.parse(window.__st().TD.find(t=>t.id==='tx').sub)`);
    const all = o.secs.flatMap(s => s.items.map(i => i.t)).join('|');
    ok(o.v === 'syn-full-1' && /生活照電子檔與自我介紹/.test(all) && /勞工體檢/.test(all) && /台新銀行臺幣活儲帳戶影本/.test(all) && /離職證明/.test(all), th + ': full list in place');
    ok(o.info.some(x => /員工出入口/.test(x)) && o.info.some(x => /兩週內/.test(x)), th + ': entrance + deadline info');
    ok(o.secs.find(s => /Email/.test(s.h)).items[0].done === 1 && o.secs[0].items[0].done === 1, th + ': her ticks kept (半身照, 回覆)');
    await ev(`(()=>{const x=window.__st();window.__got({todos:x.TD,mails:x.MAILS,worklog:[],reads:x.RD,meta:x.meta});return 1})()`);
    ok((await ev(`JSON.parse(window.__st().TD.find(t=>t.id==='tx').sub).secs.length`)) === o.secs.length, th + ': not replaced twice');
    const cnt = await ev(`document.querySelector('[data-tid="tx"]').innerText`);
    ok(/準備 \d+\/20/.test(cnt), th + ': list count now /20 ' + cnt.replace(/\s+/g, ' ').slice(0, 80));
    await touch('[data-topen="tx"] .tt-t');
    await ev(`(document.querySelector('.dx-sh .dx-body, .dx-sh').scrollTop=99999,[...document.querySelectorAll('.dx-sh *')].forEach(e=>{if(e.scrollHeight>e.clientHeight+4)e.scrollTop=99999}),1)`); await sleep(200);
    await shot('full-' + th);
    const code = fs.readFileSync(path.join(MOCK, '_phone_audit.js'), 'utf8');
    const r = JSON.parse(await ev(code)); ok(!r.issues.length, th + ': phone audit ' + JSON.stringify(r.issues));
  }
  console.log(fail.length ? 'FAILED' : 'all ok'); ws.close(); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
