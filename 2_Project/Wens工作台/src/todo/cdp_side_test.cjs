// sidebar without the search box: desktop 1440 + phone 390, light/dark, fold/unfold, no errors, nav works
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h] of [[1440, 900], [390, 844]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#today'}); await sleep(1500);
    await ev(`(()=>{document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    ok(await ev(`!document.querySelector('.side .search')&&!document.getElementById('q')`), tag + ' no search box in the sidebar');
    ok(await ev(`document.querySelectorAll('.side .nav-item').length`) >= 6, tag + ' sidebar items still there');
    if (w > 721) {
      const top = await ev(`(()=>{const b=document.querySelector('.sf-btn').getBoundingClientRect(),n=document.querySelector('.side .nav-item').getBoundingClientRect();return [b.bottom,n.top]})()`);
      ok(top[1] >= top[0] - 1 && top[1] - top[0] < 40, tag + ' first item sits right under the fold button ' + JSON.stringify(top));
      await ev(`(()=>{document.querySelector('.sf-btn').click();return 1})()`); await sleep(700);
      ok(await ev(`document.getElementById('app').classList.contains('sf-mini')`), tag + ' fold works');
      await ev(`(()=>{document.querySelector('.sf-btn').click();return 1})()`); await sleep(700);
      ok(await ev(`!document.getElementById('app').classList.contains('sf-mini')`), tag + ' unfold works');
      await ev(`(()=>{document.querySelector('.side .nav-item[data-p="worklog"]').click();return 1})()`); await sleep(500);
      ok(await ev(`!!document.querySelector('.dl-tt')`), tag + ' sidebar link opens Daily log');
      const p = await send('Page.captureScreenshot', {format: 'png'}); require('fs').writeFileSync('99_TEMP/dl_shots/side-' + tag + '.png', Buffer.from(p.data, 'base64'));
    }
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
