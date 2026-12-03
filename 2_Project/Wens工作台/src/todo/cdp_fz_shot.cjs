// screenshots of the 庫存 board (freezer) with her real data, for the 「加進冷凍庫」 mockup
const fs = require('fs'), path = require('path'); const OUT = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'img');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result ? r.result.value : r; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: 'light'}]});
  for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(400);
    const info = await ev(`(()=>{const out=[];document.querySelectorAll('h2,h3,.col-h,.lane-h,[class*="stage"] h2').forEach(x=>{if(x.offsetHeight&&/冷凍/.test(x.textContent))out.push([x.tagName,x.className,x.textContent.trim().slice(0,40),Math.round(x.getBoundingClientRect().top+scrollY)])});
      const bar=[...document.querySelectorAll('button')].filter(b=>b.offsetHeight&&b.getBoundingClientRect().top<400).map(b=>b.textContent.trim().slice(0,14)).slice(0,20);return {heads:out,bar:bar}})()`);
    console.log(w, JSON.stringify(info));
    const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(OUT, 'fz-now-' + w + '.png'), Buffer.from(r.data, 'base64'));
  }
  process.exit(0);
})();
