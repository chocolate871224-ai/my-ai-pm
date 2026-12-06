// 12/6 data-loss fix test, her real data: node 99_TEMP/basket/cdp_pq_test.cjs <outdir>
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = process.argv[2] || '99_TEMP/oa_shots'; fs.mkdirSync(out, {recursive: true});
const IN = c => ev('window.__in(' + JSON.stringify(c) + ')');
const COUNT = `JSON.stringify(['fridge','making','shipping','done'].map(function(s){return items.filter(function(x){return x.status===s}).length}))`;
const OPEN = t => IN(`(function(){showPaste=true;pasteText=${JSON.stringify(t)};parsed=parseList(pasteText);render();return 1})()`);
const shot = async name => { const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, name), Buffer.from(p.data, 'base64')); };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 280000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of (process.argv[3] === 'desk' ? [[1440, 900]] : process.argv[3] === 'phone' ? [[390, 844]] : [[390, 844], [1440, 900]])) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(500);
    const before = JSON.parse(await IN(COUNT));
    // A) exactly what she pasted at 18:44
    await OPEN('藍莓乳酪貝果\t85\n焙茶牛奶\t85'); await sleep(300);
    const rows = await IN(`JSON.stringify(parsed.map(function(s){return s.rows.map(function(r){return r.brand+'|'+r.name+'|'+r.qty+'|'+r.price})}))`);
    console.log(tag, 'parsed', rows);
    ok(/"未填\|藍莓乳酪貝果\|1\|85"/.test(rows) && /\|焙茶牛奶\|1\|85"/.test(rows), tag + ' her paste: two items, 85 read as the price');
    ok(await ev(`!document.querySelector('[data-act="paste-replace"]')&&!!document.querySelector('[data-act="paste-add"]')`), tag + ' a new order only offers 新增');
    await shot('pq-' + tag + '-neworder.png');
    await ev(`(()=>{document.querySelector('[data-act="paste-add"]').click();return 1})()`); await sleep(2500);
    const afterA = JSON.parse(await IN(COUNT));
    ok(afterA[0] === before[0] && afterA[2] === before[2] && afterA[1] === before[1] + 2, tag + ' 新增 adds 2 to 製作中 and keeps everything else ' + JSON.stringify([before, afterA]));
    await IN(`(function(){if(typeof fxClose==='function')fxClose();var f=document.querySelector('.fx');if(f)f.remove();return 1})()`); await sleep(300);
    // B) the replace-all button is gone for every kind of list, freezer list included
    const fr = await IN(`items.filter(function(x){return x.status==='fridge'})[0].name`);
    await OPEN('冷凍庫\n' + fr + ' ×1'); await sleep(300);
    ok(await ev(`!document.querySelector('[data-act="paste-replace"]')&&!/更新全部狀態/.test(document.body.innerText)&&!!document.querySelector('[data-act="paste-add"]')`), tag + ' freezer list: only 新增, no 更新全部狀態');
    await shot('pq-' + tag + '-freezerlist.png');
    const afterB = JSON.parse(await IN(COUNT));
    ok(JSON.stringify(afterB) === JSON.stringify(afterA), tag + ' opening a list changes nothing');
    await IN(`(function(){showPaste=false;parsed=null;render();return 1})()`); await sleep(200);
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
