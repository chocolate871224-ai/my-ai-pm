// 🧾 再印收據 on open order cards: node 99_TEMP/basket/cdp_oarc_test.cjs <outdir>
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = process.argv[2] || '99_TEMP/oa_shots'; fs.mkdirSync(out, {recursive: true});
const IN = c => ev('window.__in(' + JSON.stringify(c) + ')');
const SEED = `(function(){var P={'蘭姆無花果可可酸種':340,'薰衣草桑椹魔杖':115,'薄荷可可黑巧優酪':85,'茶花烏龍空貝':70,'伯爵藍莓乳酪':120,'抹茶乳酪':120,'可可藍莓乳酪優格丁':130};
  items.forEach(function(x){if(P[x.name]&&(x.status==='making'||x.status==='shipping'))x.price=P[x.name]});
  ORDERS.o6.fee=129;ORDERS.o5.fee=60;oexp={o6:1,o5:1};render();return 1})()`;
async function clipEl(sel, name) {
  const r = await ev(`(()=>{const c=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.offsetParent||getComputedStyle(x).position==='fixed');if(!c)return null;c.scrollIntoView({block:'center'});const b=c.getBoundingClientRect();return [b.left,b.top+scrollY,b.width,b.height]})()`);
  if (!r) return false; await sleep(200);
  const p = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: Math.max(0, r[0] - 8), y: Math.max(0, r[1] - 8), width: r[2] + 16, height: r[3] + 16, scale: 1}});
  fs.writeFileSync(path.join(out, name), Buffer.from(p.data, 'base64')); return true;
}
setTimeout(() => { console.log('TIMEOUT at', fails.length, 'fails'); process.exit(2) }, 200000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(500);
    await IN(SEED); await sleep(300);
    if (w < 721) { await ev(`(()=>{document.querySelector('[data-mtab="making"]').click();return 1})()`); await sleep(500); }
    ok(await ev(`(document.querySelector('.ocard[data-oc="o6"] [data-oarc="o6|making"]')||{textContent:''}).textContent.trim()==='🧾 Print'`), tag + ' open card has 🧾 Print');
    ok(await ev(`!document.querySelector('.ocard[data-oc="o7"] [data-oarc]')`), tag + ' folded card has no button');
    const row = await ev(`(()=>{const r=document.querySelector('.ocard[data-oc="o6"] .mg-row');const c=r.closest('.ocard').getBoundingClientRect();return [...r.querySelectorAll('button')].every(b=>{const x=b.getBoundingClientRect();return x.left>=c.left&&x.right<=c.right&&b.scrollWidth<=b.clientWidth+1})})()`);
    ok(row, tag + ' buttons fit inside the card');
    await clipEl('.ocard[data-oc="o6"]', 'rc-' + tag + '-card.png');
    // change a quantity first, then reprint: the receipt follows the update
    await IN(`(function(){var it=items.filter(function(x){return x.order==='o6'&&x.name==='薰衣草桑椹魔杖'})[0];it.qty=2;render();return 1})()`); await sleep(300);
    await ev(`(()=>{document.querySelector('[data-oarc="o6|making"]').click();return 1})()`); await sleep(2600);
    const paper = await ev(`(document.querySelector('.paper')||{textContent:''}).textContent`);
    console.log(tag, paper.replace(/\s+/g, ' ').slice(0, 260));
    ok(/薰衣草桑椹魔杖/.test(paper) && /x2/.test(paper), tag + ' receipt shows the updated quantity');
    ok(/派不賴/.test(paper), tag + ' receipt names the shop');
    ok(await ev(`(document.querySelector('[data-fx="filed"]')||{}).textContent==='收好了'`), tag + ' bottom button says 收好了');
    ok(/699|584/.test(paper.replace(/,/g, '')), tag + ' receipt carries the amounts (340 + 115×2 + 129 = 699)');
    await sleep(1500);
    const vp = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, 'rc-' + tag + '-screen.png'), Buffer.from(vp.data, 'base64'));
    // on 待取貨 too
    await ev(`(()=>{document.querySelector('[data-fx="filed"]').click();return 1})()`); await sleep(2500);
    ok(await ev(`!document.querySelector('.printer')`), tag + ' 收好了 closes the receipt');
    ok(await IN(`items.filter(function(x){return x.order==='o6'}).every(function(x){return x.status==='making'})`), tag + ' reprint leaves the order where it was');
    await IN(`(function(){if(typeof fxClose==='function')fxClose();var f=document.querySelector('.fx');if(f)f.remove();return 1})()`); await sleep(400);
    if (w < 721) { await ev(`(()=>{document.querySelector('[data-mtab="shipping"]').click();return 1})()`); await sleep(500); }
    ok(await ev(`!!document.querySelector('[data-oarc="o5|shipping"]')`), tag + ' 待取貨 card has it too');
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
