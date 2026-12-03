// screenshots of the current 心得 read view with her real data (for the ‹ › / swipe mockup)
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result ? r.result.value : r; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(300);
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(400);
    const info = await ev(`(()=>{const rows=[...document.querySelectorAll('.nl-e[data-review]')].filter(r=>r.offsetHeight);const i=rows.findIndex(r=>/包種茶/.test(r.textContent));const r=rows[i];r.scrollIntoView({block:'center'});r.querySelector('.nl-t').click();return {i:i,n:rows.length,prev:rows[i-1]&&rows[i-1].querySelector('.nl-t').textContent,next:rows[i+1]&&rows[i+1].querySelector('.nl-t').textContent}})()`); await sleep(600);
    console.log(w, JSON.stringify(info));
    const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', 'nrnav-now-' + w + '.png'), Buffer.from(r.data, 'base64'));
    console.log(w, await ev(`JSON.stringify((()=>{const s=document.querySelector('.rv.nr');const q=s.getBoundingClientRect();return [q.left,q.top,q.width,q.height]})())`));
  }
  process.exit(0);
})();
