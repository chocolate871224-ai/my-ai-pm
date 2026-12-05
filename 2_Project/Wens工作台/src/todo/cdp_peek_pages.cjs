// 12/5 screenshots of any pages with her real desk data: node cdp_peek_pages.cjs <tag> today,worklog [390|1440|both] [scrollY]
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
const [tag = 'peek', pages = 'today', which = 'both', sy = '0', theme = 'light', pre = ''] = process.argv.slice(2);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const sizes = [[390, 844, true], [1440, 900, false]].filter(s => which === 'both' || String(s[0]) === which);
  for (const [w, h, mob] of sizes) for (const p of pages.split(',')) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#' + p}); await sleep(1400);
    const th = theme; await eval('(async()=>{' + LOAD + '})()'); await sleep(500);
    await ev(`document.documentElement.setAttribute('data-theme','${theme}')`);
    if (pre) { await ev(pre); await sleep(700); }
    await ev(`scrollTo(0,${+sy})`); await sleep(300);
    const r = await send('Page.captureScreenshot', {format: 'png'}); const f = path.join(MOCK, 'shots', tag + '-' + p + '-' + w + '.png'); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); console.log(f);
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
