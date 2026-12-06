// 12/7 行程日曆「新增行程」 card: every box inside the card, 取消｜加入 on one row. node 99_TEMP/basket/cdp_cf_test.cjs <outdir>
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = process.argv[2] || '99_TEMP/cf_shots'; fs.mkdirSync(out, {recursive: true});
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 150000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#calendar'}); await sleep(1500);
    await ev(`(()=>{document.documentElement.setAttribute('data-theme','${th}');document.querySelector('[data-caladd]').click();return 1})()`); await sleep(500);
    await ev(`(()=>{const t=document.querySelector('[data-cf="title"]');t.value='FKJ @zepp';t.dispatchEvent(new Event('input',{bubbles:true}));const m=document.querySelector('[data-cf="time"]');m.value='20:00';m.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`); await sleep(300);
    const r = await ev(`(()=>{const f=document.querySelector('.calform');const fb=f.getBoundingClientRect();const kids=[...f.children].map(k=>{const b=k.getBoundingClientRect();return {k:(k.dataset.cf||k.textContent.trim()),l:Math.round(b.left-fb.left),r:Math.round(fb.right-b.right),t:Math.round(b.top-fb.top)}});
      const save=f.querySelector('[data-calsave]').getBoundingClientRect(),cancel=f.querySelector('.btn[data-caladd]').getBoundingClientRect();
      return {kids, sameRow:Math.abs(save.top-cancel.top)<2, cancelLeft:cancel.left<save.left}})()`);
    console.log(tag, JSON.stringify(r));
    ok(r.kids.every(k => k.l >= 0 && k.r >= 0), tag + ' every box stays inside the card');
    ok(r.sameRow && r.cancelLeft, tag + ' 取消 and 加入 on one row, 加入 on the right');
    const c = await ev(`(()=>{const f=document.querySelector('.calform');f.scrollIntoView({block:'center'});const b=f.getBoundingClientRect();return [b.left,b.top+scrollY,b.width,b.height]})()`); await sleep(200);
    const p = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: Math.max(0, c[0] - 12), y: c[1] - 12, width: Math.min(w, c[2] + 24), height: c[3] + 60, scale: 1}});
    fs.writeFileSync(path.join(out, 'cf-' + tag + '.png'), Buffer.from(p.data, 'base64'));
    // 取消 still closes the card
    await ev(`(()=>{document.querySelector('.calform .btn[data-caladd]').click();return 1})()`); await sleep(400);
    ok(await ev(`!document.querySelector('.calform')`), tag + ' 取消 closes the card');
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
