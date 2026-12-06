// 12/7 Daily log lists only days with a written 復盤; writing today makes today appear; opening a day does not move the page.
// node 99_TEMP/todo/cdp_dl_rvonly.cjs
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
const out = '99_TEMP/oa_shots'; fs.mkdirSync(out, {recursive: true});
const IN = c => ev('window.__in(' + JSON.stringify(c) + ')');
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 200000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#worklog'}); await sleep(1500);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(300);
    await ev(`(()=>{document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(1000);
    await ev(`(()=>{document.querySelectorAll('.wkf:not(.open) [data-wkt]').forEach(b=>b.click());return 1})()`); await sleep(900);
    const want = JSON.parse(await IN(`JSON.stringify(WL.filter(function(w){return w.d<=isoD(TODAY)&&w.items.some(function(i){return i.s==='復盤'&&!i.hide})}).map(function(w){return w.d}).sort().reverse())`));
    const shown = await ev(`JSON.stringify([...document.querySelectorAll('[data-dlday]')].map(b=>b.dataset.dlday))`);
    console.log(tag, 'with 復盤', JSON.stringify(want), 'listed', shown);
    ok(JSON.stringify(want) === shown, tag + ' only the days with a 復盤 are listed');
    const p0 = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'rvonly-' + tag + '.png'), Buffer.from(p0.data, 'base64'));
    // every listed day, opened, shows its 復盤; the date row stays put
    const r = await ev(`(async()=>{const res=[];for(const b of [...document.querySelectorAll('[data-dlday]')]){const iso=b.dataset.dlday;b.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,200));const t0=b.getBoundingClientRect().top;b.click();await new Promise(r=>setTimeout(r,400));const nb=document.querySelector('[data-dlday="'+iso+'"]');res.push({iso,moved:Math.round(nb.getBoundingClientRect().top-t0),rv:/🌙 復盤/.test(nb.closest('.dl-day').textContent)});nb.click();await new Promise(r=>setTimeout(r,300))}return res})()`);
    ok(r.length > 0 && r.every(x => x.rv && Math.abs(x.moved) < 2), tag + ' each day opens in place with its 復盤 ' + JSON.stringify(r));
    // write today (if not written yet): today appears
    const tk = await IN(`isoD(hmRvDay())`);
    if (!want.includes(tk)) {
      await ev(`(()=>{document.querySelector('.dl-ph [data-dlw]').click();return 1})()`); await sleep(500);
      await ev(`(()=>{const f=document.querySelector('[data-dlfeel]');f.click();const n=document.getElementById('dlNote');n.value='測試的復盤';n.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-dlwok]').click();return 1})()`); await sleep(800);
      ok(await ev(`!!document.querySelector('[data-dlday="${tk}"]')`), tag + ' after writing today, today is listed');
    }
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
