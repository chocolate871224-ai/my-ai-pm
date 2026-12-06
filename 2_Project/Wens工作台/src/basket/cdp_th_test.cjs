// 12/7 theme switch reveal + 「＋訂單」 gone from 製作中／待取貨. node 99_TEMP/basket/cdp_th_test.cjs <outdir>
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = process.argv[2] || '99_TEMP/th_shots'; fs.mkdirSync(out, {recursive: true});
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 200000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const tag = String(w);
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','light');try{localStorage.setItem('wd_theme','light')}catch(_){};return 1})()`); await sleep(800);
    // 「＋訂單」 is gone; the stage headers still show their count on the computer
    ok(await ev(`!document.querySelector('[data-neword]')&&![...document.querySelectorAll('button')].some(b=>/＋訂單/.test(b.textContent))`), tag + ' no 「＋訂單」 anywhere');
    if (w > 720) ok(await ev(`[...document.querySelectorAll('.col.st-shipping .col-h .cnt,.col.st-making .col-h .cnt')].every(c=>c.offsetParent&&c.getBoundingClientRect().right<=c.closest('.col-h').getBoundingClientRect().right+1)`), tag + ' 製作中／待取貨 headers keep their count, inside the header');
    if (w > 720) { const r = await ev(`(()=>{const c=document.querySelector('.col.st-shipping .col-h');c.scrollIntoView({block:'center'});const b=c.getBoundingClientRect();return [b.left,b.top+scrollY,b.width,b.height]})()`); await sleep(200);
      const p = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: r[0] - 10, y: r[1] - 10, width: r[2] + 20, height: r[3] + 60, scale: 1}}); fs.writeFileSync(path.join(out, 'colh-' + tag + '.png'), Buffer.from(p.data, 'base64')); }
    for (const to of ['dark', 'light']) {
      await ev(`(()=>{document.getElementById('meBtn').click();return 1})()`); await sleep(400);
      const r = await ev(`(async()=>{const b=document.querySelector('[data-themeset="${to}"]');if(!b)return {err:'no menu button'};
        let vt=false;const _s=document.startViewTransition&&document.startViewTransition.bind(document);if(_s)document.startViewTransition=function(f){vt=true;return _s(f)};
        const t0=performance.now();b.click();await new Promise(r=>setTimeout(r,120));
        const mid=document.getAnimations().filter(a=>a.effect&&a.effect.pseudoElement==='::view-transition-new(root)').map(a=>Math.round(a.effect.getTiming().duration));
        await new Promise(r=>setTimeout(r,700));
        return {vt, mid, theme:document.documentElement.getAttribute('data-theme'), bg:getComputedStyle(document.body).backgroundColor}})()`);
      console.log(tag, to, JSON.stringify(r));
      ok(r.theme === to, tag + ' switched to ' + to);
      ok(r.vt && r.mid.length === 1 && r.mid[0] >= 400 && r.mid[0] <= 600, tag + ' ' + to + ' grows in from the middle over ~0.5 s ' + JSON.stringify(r.mid));
      await IN_close();
    }
    // v2: a laptop / phone set to 「減少動態效果」 still gets the reveal (she asked for it)
    await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
    await ev(`(()=>{document.getElementById('meBtn').click();return 1})()`); await sleep(400);
    const rm = await ev(`(async()=>{document.querySelector('[data-themeset="dark"]').click();await new Promise(r=>setTimeout(r,120));const m=document.getAnimations().filter(a=>a.effect&&a.effect.pseudoElement==='::view-transition-new(root)').length;await new Promise(r=>setTimeout(r,700));return {m,theme:document.documentElement.getAttribute('data-theme')}})()`);
    ok(rm.m === 1 && rm.theme === 'dark', tag + ' with 減少動態效果 on, it still grows in from the middle ' + JSON.stringify(rm));
    await send('Emulation.setEmulatedMedia', {features: []}); await IN_close();
    // v2: a browser without View Transitions draws the same circle with an overlay
    const ov = await ev(`(async()=>{window.__thOverlay('light');await new Promise(r=>setTimeout(r,200));const o=document.querySelector('.th-ov');const mid=o?{clip:o.style.clipPath||getComputedStyle(o).clipPath,bg:o.style.background}:null;await new Promise(r=>setTimeout(r,800));return {mid,gone:!document.querySelector('.th-ov'),theme:document.documentElement.getAttribute('data-theme')}})()`);
    ok(ov.mid && !/rgba\(0, 0, 0, 0\)/.test(ov.mid.bg) && ov.gone && ov.theme === 'light', tag + ' no-View-Transitions fallback: a circle in the new colour, then gone ' + JSON.stringify(ov));
    // a frame in the middle of the reveal, for her to see
    await ev(`(()=>{document.getElementById('meBtn').click();return 1})()`); await sleep(400);
    await ev(`(()=>{document.querySelector('[data-themeset="dark"]').click();return 1})()`); await sleep(260);
    const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'mid-' + tag + '.png'), Buffer.from(p.data, 'base64'));
    await sleep(600);
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
  async function IN_close() { await ev(`(()=>{if(typeof mePopClose==='function')mePopClose();else document.body.click();return 1})()`); await sleep(200); }
})().catch(e => { console.error(e); process.exit(1); });
