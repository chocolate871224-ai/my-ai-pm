// peek at the bread page state in the test browser: node 99_TEMP/basket/_ea_peek.cjs "<expr>" [width]
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: 'window.__in(' + JSON.stringify(expr) + ')', awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const w = +(process.argv[3] || 390);
  await send('Emulation.setDeviceMetricsOverride', {width: w, height: 844, deviceScaleFactor: 1, mobile: w < 721});
  await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);return 1})()`); await sleep(500);
  console.log(JSON.stringify(await ev(process.argv[2]), null, 1)); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
