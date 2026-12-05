// 12/5 freezer 清單 screenshots (her live data) for the drag-to-reorder change
const fs = require('fs'), path = require('path'); const OUT = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'shots');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result ? r.result.value : r; }
const tag = process.argv[2] || 'now';
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h, mob] of [[390, 844, true], [1440, 900, false]]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(400);
    const info = await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetHeight&&b.dataset.fv==='list');if(b)b.click();return new Promise(r=>setTimeout(()=>{const g=document.querySelector('.col.st-fridge .grp');if(g)g.scrollIntoView({block:'start'});scrollBy(0,-90);
      const cs=[...document.querySelectorAll('.col.st-fridge .bcard')].filter(c=>c.offsetHeight);r({clicked:!!b,n:cs.length,h:cs.slice(0,4).map(c=>Math.round(c.getBoundingClientRect().height)),gap:cs.length>1?Math.round(cs[1].getBoundingClientRect().top-cs[0].getBoundingClientRect().bottom):0})},400))})()`);
    console.log(w, JSON.stringify(info));
    await sleep(300);
    const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(OUT, 'dr-' + tag + '-' + w + '.png'), Buffer.from(r.data, 'base64'));
  }
  process.exit(0);
})();
