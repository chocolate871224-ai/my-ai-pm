// screenshots of the 心得筆記本 with her real data: phone 390 (top + scrolled) and desktop 1440, light
const fs = require('fs'), path = require('path');
const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {};
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h, mob] of [[390, 844, true], [1440, 900, false]]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('real-state.json').then(r=>r.json()));document.documentElement.setAttribute('data-theme','light');return 1})()`);
    await sleep(300);
    const tabs = await ev(`[...document.querySelectorAll('button,a')].filter(b=>/心得筆記本/.test(b.textContent)).length`);
    await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(b=>/心得筆記本/.test(b.textContent));b&&b.click();return 1})()`); await sleep(600);
    await shot(`nb-${w}-a`);
    await ev(`(()=>{window.scrollBy(0,${mob ? 700 : 600});document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+50&&getComputedStyle(e).overflowY!=='visible')e.scrollTop+=${mob ? 700 : 600}});return 1})()`); await sleep(300);
    await shot(`nb-${w}-b`);
    console.log(w, 'tabs', tabs);
  }
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
