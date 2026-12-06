// 12/7 Daily log: opening/closing a day must not make the page jump, and days without 復盤 show no 復盤 block.
// node 99_TEMP/todo/cdp_dl_jump.cjs [phone|desk]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
const out = '99_TEMP/oa_shots'; fs.mkdirSync(out, {recursive: true});
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 240000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, h] of (process.argv[2] === 'desk' ? [[1440, 900]] : process.argv[2] === 'phone' ? [[390, 844]] : [[390, 844], [1440, 900]])) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#worklog'}); await sleep(1500);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(300);
    await ev(`(()=>{document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(1200);
    await ev(`(()=>{document.querySelectorAll('.wkf:not(.open) [data-wkt]').forEach(b=>b.click());return 1})()`); await sleep(1200);
    const n = await ev(`document.querySelectorAll('[data-dlday]').length`);
    ok(n > 2, tag + ' days listed: ' + n);
    // scroll the 3rd day to the middle, then open it and close it, watching what moves
    for (const idx of [2, 0]) {
      for (const step of ['open', 'close']) {
        const r = await ev(`(async()=>{
          const b=[...document.querySelectorAll('[data-dlday]')].filter(x=>x.offsetParent)[${idx}]; const iso=b.dataset.dlday;
          b.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,250));
          const y0=scrollY, t0=b.getBoundingClientRect().top;
          const head=document.querySelector('.dl-ph'); const h0=head?head.getBoundingClientRect().top:0;
          b.click();
          const anims=[]; await new Promise(r=>requestAnimationFrame(()=>r()));
          document.getAnimations().forEach(a=>{const el=a.effect&&a.effect.target; if(!el)return; if(/tabbar/.test(el.className))return; const day=el.closest&&el.closest('.dl-day'); if(day&&day.querySelector('[data-dlday="'+iso+'"]'))return; anims.push((el.className||el.tagName)+'')});
          await new Promise(r=>setTimeout(r,450));
          const nb=document.querySelector('[data-dlday="'+iso+'"]');
          return {y0, y1:scrollY, t0, t1:nb.getBoundingClientRect().top, same:nb===b, open:nb.getAttribute('aria-expanded'), anims:anims.slice(0,6)}
        })()`);
        console.log(tag, idx, step, JSON.stringify(r));
        ok(Math.abs(r.t1 - r.t0) < 2 && Math.abs(r.y1 - r.y0) < 2, tag + ' day ' + idx + ' ' + step + ': the date row stays put');
        ok(r.anims.length === 0, tag + ' day ' + idx + ' ' + step + ': nothing else on the page animates');
        ok(r.open === (step === 'open' ? 'true' : 'false'), tag + ' day ' + idx + ' ' + step + ' works');
        if (step === 'open') {
          const iso = await ev(`[...document.querySelectorAll('[data-dlday]')].filter(x=>x.offsetParent)[${idx}].dataset.dlday`);
          const code = "(function(){var w=WL.filter(function(y){return y.d==='" + iso + "'})[0];return !!(w&&w.items.some(function(i){return i.s==='復盤'&&!i.hide}))})()";
          const has = await ev('window.__in(' + JSON.stringify(code) + ')');
          const shown = await ev(`/🌙 復盤/.test(document.querySelector('[data-dlday="${iso}"]').closest('.dl-day').textContent)`);
          const rv = {iso, has, shown};
          console.log(tag, idx, 'review', JSON.stringify(rv));
          ok(rv.has === rv.shown, tag + ' day ' + idx + ': 復盤 shown only when written ' + JSON.stringify(rv));
          const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'dl-' + tag + '-' + idx + '.png'), Buffer.from(p.data, 'base64'));
        }
      }
    }
    // a day she did write: its 復盤 still shows
    const withRv = await ev('window.__in(' + JSON.stringify("JSON.stringify(WL.filter(function(w){return w.items.some(function(i){return i.s==='復盤'&&!i.hide})}).map(function(w){return w.d}))") + ')');
    const dRv = JSON.parse(withRv).find(d => true);
    if (dRv) {
      const r = await ev(`(async()=>{const b=document.querySelector('[data-dlday="${dRv}"]');if(!b)return 'no button';const w=b.closest('.wkf');if(w&&!w.classList.contains('open')){w.querySelector('[data-wkt]').click();await new Promise(r=>setTimeout(r,700))}
        b.scrollIntoView({block:'start'});const nb0=document.querySelector('[data-dlday="${dRv}"]');if(nb0.getAttribute('aria-expanded')!=='true')nb0.click();await new Promise(r=>setTimeout(r,500));
        return /🌙 復盤/.test(document.querySelector('[data-dlday="${dRv}"]').closest('.dl-day').textContent)})()`);
      ok(r === true, tag + ' ' + dRv + ' (written) still shows 復盤: ' + r);
      const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'dl-' + tag + '-rv.png'), Buffer.from(p.data, 'base64'));
    } else console.log(tag, 'no day with 復盤 in this data');
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
