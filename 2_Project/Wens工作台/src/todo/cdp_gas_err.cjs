// load the exact uploaded page (gas/Index.html, copied to mockups/_gas_tmp.html) and report page errors + whether anything rendered
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [], logs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true}); return r.result.value; }
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 60000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errs.push((d.exception && d.exception.description || d.text) + ' @' + d.lineNumber + ':' + d.columnNumber); } if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push(m.params.args.map(a => a.value || a.description).join(' ')); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, mob] of [[390, true], [1440, false]]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: 900, deviceScaleFactor: 1, mobile: mob});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_gas_tmp.html?' + Date.now()}); await sleep(3000);
    console.log(w, 'nav items', await ev(`document.querySelectorAll('.nav-item').length`), 'text', await ev(`document.body.innerText.length`));
  }
  console.log('errors', JSON.stringify(errs, null, 1)); console.log('console errors', JSON.stringify(logs.slice(0, 5)));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
