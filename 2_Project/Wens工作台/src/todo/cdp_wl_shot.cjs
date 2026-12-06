// screenshots of the 工作日誌 page with her real desk data: node 99_TEMP/todo/cdp_wl_shot.cjs <outdir>
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
const out = process.argv[2];
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light']) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#worklog'}); await sleep(1500);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(1500);
    const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'wl-now-' + w + '.png'), Buffer.from(r.data, 'base64'));
    if (w === 390) { const r2 = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: 0, width: 390, height: Math.min(2400, await ev('document.documentElement.scrollHeight')), scale: 1}}); fs.writeFileSync(path.join(out, 'wl-now-390-long.png'), Buffer.from(r2.data, 'base64')); }
  }
  console.log('ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
