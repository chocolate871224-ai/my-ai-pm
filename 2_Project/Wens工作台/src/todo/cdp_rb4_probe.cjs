// measure the 回購 buttons in the open review sheet
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result.value; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } }; await new Promise(r => ws.onopen = r);
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true}); await sleep(300);
  console.log(await ev(`JSON.stringify([...document.querySelectorAll('[data-rvrb]')].map(x=>{const r=x.getBoundingClientRect();const s=getComputedStyle(x);return [x.textContent,Math.round(r.left),Math.round(r.right),Math.round(r.height),x.scrollWidth,x.clientWidth,s.padding,s.fontSize]}))+' parent '+getComputedStyle(document.querySelector('.rv-rb4')).cssText.length+' '+getComputedStyle(document.querySelector('.rv-rb4')).display`));
  process.exit(0);
})();
