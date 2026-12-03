// look at the current intake forms (paste = 簡易版, form = 專業版) with real data at 390
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result ? r.result.value : r; }
async function shot(n, full) { const r = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: !!full}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  await ev(`(async()=>{window.__imp(await fetch('real-state.json').then(r=>r.json()));return 1})()`); await sleep(300);
  for (const act of ['paste', 'form']) {
    const r = await ev(`(()=>{const b=document.querySelector('[data-act="${act}"]');if(!b)return 'no button';b.click();return 1})()`); await sleep(400);
    const t = await ev(`(()=>{const d=document.querySelector('aside.drawer, #inForm');if(!d)return 'none';return d.innerText.replace(/\\n+/g,' | ').slice(0,1500)})()`);
    console.log('== ' + act, r, '\n' + t);
    await shot('in-now-' + act);
    await ev(`(()=>{const x=document.querySelector('.drawer-scrim');if(x)x.click();return 1})()`); await sleep(300);
  }
  const btns = await ev(`[...document.querySelectorAll('[data-act]')].map(b=>b.dataset.act+':'+b.textContent.trim().slice(0,14)).filter((v,i,a)=>a.indexOf(v)===i).join(' / ')`);
  console.log(btns); process.exit(0);
})();
