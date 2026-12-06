// 12/7 行程日曆: no tick boxes for 演出／售票; 本週 columns no longer list them (the right column does); 本月 keeps 🎤🎫 icons.
// node 99_TEMP/cal/cdp_nolive_test.cjs
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = '99_TEMP/cal_shots'; fs.mkdirSync(out, {recursive: true});
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 150000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#calendar'}); await sleep(1500);
    // an old saved state with 演出／售票 switched off must not hide them any more
    await ev(`(()=>{document.documentElement.setAttribute('data-theme','${th}');const b=document.querySelector('[data-calview="week"]');b&&b.click();return 1})()`); await sleep(500);
    const wk = await ev(`(()=>({legend:document.querySelector('.calck-row').textContent,grp:!!document.querySelector('[data-calgrp]'),lvInWeek:document.querySelectorAll('.wk .wev.lv').length,gigRows:document.querySelectorAll('.gigs .grow2').length,gempty:(document.querySelector('.gigs .gempty')||{}).textContent,dayCols:document.querySelectorAll('.wk .wkd').length}))()`);
    console.log(tag, 'week', JSON.stringify(wk));
    ok(!/演出|售票/.test(wk.legend) && !wk.grp, tag + ' no 演出／售票 tick boxes');
    ok(wk.lvInWeek === 0 && wk.dayCols === 7, tag + ' 本週 columns list no 演出／售票');
    // sample data has no 演出 left this week, so the panel shows its empty line; it must not say they are switched off
    ok((wk.gigRows > 0 || /這週/.test(wk.gempty || '')) && !/關著/.test(wk.gempty || ''), tag + ' right column still shows this week\'s 節目');
    const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'wk-' + tag + '.png'), Buffer.from(p.data, 'base64'));
    await ev(`(()=>{document.querySelector('[data-calview="month"]').click();return 1})()`); await sleep(500);
    const mo = await ev(`(()=>({icons:document.querySelectorAll('.cal .live').length,txt:[...document.querySelectorAll('.cal .live')].slice(0,3).map(b=>b.textContent)}))()`);
    console.log(tag, 'month', JSON.stringify(mo));
    ok(mo.icons > 0, tag + ' 本月 keeps the 🎤🎫 icons');
    // tapping an icon still filters the right column to that day
    const pick = await ev(`(async()=>{const b=document.querySelector('.cal .live');b.click();await new Promise(r=>setTimeout(r,300));return document.querySelectorAll('.gigs .grow2').length})()`);
    ok(pick > 0, tag + ' tapping a 🎤🎫 icon shows that day in the right column');
    const p2 = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'mo-' + tag + '.png'), Buffer.from(p2.data, 'base64'));
    await ev(`(()=>{document.querySelector('[data-calview="week"]').click();return 1})()`); await sleep(300);
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
