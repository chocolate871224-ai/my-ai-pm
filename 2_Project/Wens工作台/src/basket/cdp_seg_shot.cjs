// 12/7 bagel page controls: screenshot the top controls (庫存/心得, stage tabs, 台北/高雄, 貝果/清單) at 390, light + dark, and dump their boxes.
// node 99_TEMP/basket/cdp_seg_shot.cjs <outdir> [file]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
const out = process.argv[2] || '99_TEMP/seg_shots'; fs.mkdirSync(out, {recursive: true});
const file = process.argv[3] || '_preview_tmp.html';
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 150000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/' + file + '?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(1500);
    const info = await ev(`JSON.stringify([...document.querySelectorAll('.homeseg,.mtabs,[role=tablist]')].filter(x=>x.offsetParent).map(x=>{const b=x.getBoundingClientRect();const bt=[...x.querySelectorAll('button')].map(y=>{const r=y.getBoundingClientRect();const cs=getComputedStyle(y);return y.textContent.trim().slice(0,8)+'|'+Math.round(r.height)+'|'+cs.backgroundColor+'|'+(y.scrollWidth>y.clientWidth+1?'CUT':'')});return x.className+' @'+Math.round(b.top)+' h'+Math.round(b.height)+' bg '+getComputedStyle(x).backgroundColor+' :: '+bt.join(' ; ')}))`);
    console.log(tag, JSON.parse(info).join('\n  '));
    const top = await ev(`Math.max(0,(document.querySelector('[data-nbv]')||document.body).getBoundingClientRect().top+scrollY-20)`);
    const p = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: top, width: w, height: w < 721 ? 760 : 700, scale: w < 721 ? 1 : .6}});
    fs.writeFileSync(path.join(out, 'seg-' + tag + '.png'), Buffer.from(p.data, 'base64'));
  }
  console.log('errors', JSON.stringify(errs)); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
