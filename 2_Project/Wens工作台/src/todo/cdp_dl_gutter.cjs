// 12/7 laptop: opening / closing a Daily log day must not shift the page sideways (the scrollbar appearing used to push it).
// Tries several window heights so that at least one sits right where the closed page fits and the open one does not.
// node 99_TEMP/todo/cdp_dl_gutter.cjs
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 200000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  let crossed = 0;
  for (const th of ['light', 'dark']) for (const hgt of [700, 800, 900, 1000, 1100, 1200, 1300]) {
    const tag = '1440x' + hgt + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: 1440, height: hgt, deviceScaleFactor: 1, mobile: false});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#worklog'}); await sleep(1400);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(500);
    const r = await ev(`(async()=>{const b=document.querySelector('[data-dlday]');if(!b)return null;
      const st=()=>({h:document.documentElement.scrollHeight,bar:innerWidth-document.documentElement.clientWidth,x:Math.round(document.querySelector('.dl-day').getBoundingClientRect().left),hx:Math.round(document.querySelector('header,.top').getBoundingClientRect().right)});
      if(b.getAttribute('aria-expanded')==='true'){b.click();await new Promise(r=>setTimeout(r,500))}
      const a=st();document.querySelector('[data-dlday]').click();await new Promise(r=>setTimeout(r,600));const o=st();document.querySelector('[data-dlday]').click();await new Promise(r=>setTimeout(r,600));const c=st();
      return {closed:a,open:o,again:c,vh:innerHeight}})()`);
    if (!r) { ok(false, tag + ' no day listed'); continue; }
    const cross = (r.closed.h <= r.vh) !== (r.open.h <= r.vh); if (cross) crossed++;
    ok(r.closed.x === r.open.x && r.open.x === r.again.x && r.closed.hx === r.open.hx && r.closed.bar === r.open.bar, tag + (cross ? ' (page grows past the window)' : '') + ' nothing moves sideways ' + JSON.stringify(r));
    await ev(`(()=>{document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
  }
  console.log('window heights where opening made the page taller than the window: ' + crossed + ' (the page keeps a full window of height, so usually 0)');
  ok(/stable/.test(await ev(`getComputedStyle(document.documentElement).scrollbarGutter`)), 'scrollbar room is reserved (scrollbar-gutter: stable)');
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
