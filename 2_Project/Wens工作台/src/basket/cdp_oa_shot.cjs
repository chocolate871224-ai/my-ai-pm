// order amounts mockup shots + checks: node 99_TEMP/basket/cdp_oa_shot.cjs <outdir>
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = process.argv[2] || '99_TEMP/oa_shots'; fs.mkdirSync(out, {recursive: true});
const IN = c => ev('window.__in(' + JSON.stringify(c) + ')');
// sample amounts on her real orders: 派不賴 (o6) 單價 + 運費, 來口 (o7) 單價 only with one missing, 轉賣 o5 at 已抵達 單價 + 運費, others untouched
const SEED = `(function(){var P={'蘭姆無花果可可酸種':340,'薰衣草桑椹魔杖':115,'薄荷可可黑巧優酪':85,'茶花烏龍空貝':70,'伯爵藍莓乳酪':120,'抹茶乳酪':120,'可可藍莓乳酪優格丁':130};
  items.forEach(function(x){if(P[x.name]&&(x.status==='making'||x.status==='shipping'))x.price=P[x.name]});
  ORDERS.o6.fee=129;ORDERS.o5.fee=60;oexp={};render();return 1})()`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(500);
    await IN(SEED); await sleep(300);
    const tot = await ev(`[...document.querySelectorAll('.ocard')].map(c=>{const t=c.querySelector('.oa-tot');return c.dataset.oc+':'+(t?t.textContent:'-')}).join(' ')`);
    console.log(tag, tot);
    ok(/o6:\$584/.test(tot), tag + ' 派不賴 folded shows $584 (340+115+129)');
    ok(/o7:\$225/.test(tot), tag + ' 來口 folded shows $225 (85+140, one item unpriced)');
    ok(/o5:\$245/.test(tot), tag + ' arrived o5 shows $245 (half bagels 60+60+65 + fee 60)');
    ok(/o2:-/.test(tot) && /o3:-/.test(tot), tag + ' orders with nothing written show no amount');
    const over = await ev(`[...document.querySelectorAll('.ocard .oc-bot')].filter(b=>b.offsetParent&&b.scrollWidth>b.clientWidth+1).length`);
    ok(over === 0, tag + ' bottom row not cut off');
    await shot(out, 'oa-' + tag + '-folded.png', w, h);
    await IN(`oexp={o6:1,o7:1,o5:1};render();1`); await sleep(400);
    const sums = await ev(`[...document.querySelectorAll('.ocard.open')].map(c=>c.dataset.oc+':'+(c.querySelector('.oa-sum')||{textContent:'-'}).textContent).join(' | ')`);
    console.log(tag, sums);
    ok(/o6:小計 \$455 ＋ 運費 \$129共 \$584/.test(sums), tag + ' 派不賴 open: 小計 + 運費 = 共');
    ok(/o7:小計1 項沒填單價共 \$225/.test(sums), tag + ' 來口 open notes the unpriced item');
    ok(await ev(`(document.querySelector('.ocard[data-oc="o6"] .oa-p')||{}).textContent==='$340'`), tag + ' item row shows its amount');
    const cut = await ev(`[...document.querySelectorAll('.ocard.open .oc-it')].filter(b=>b.offsetParent&&(b.getBoundingClientRect().right>b.closest('.ocard').getBoundingClientRect().right+1)).length`);
    ok(cut === 0, tag + ' item rows stay inside the card');
    for (const st of ['making', 'shipping']) {
      if (w < 721) { await ev(`(()=>{const b=document.querySelector('[data-mtab="${st}"]');b&&b.click();return 1})()`); await sleep(500); }
      const r = await ev(`(()=>{const c=[...document.querySelectorAll('.col.st-${st}')].find(x=>x.offsetParent);if(!c)return null;c.scrollIntoView({block:'start'});const b=c.getBoundingClientRect();return [b.left,b.top+scrollY,b.width,Math.min(b.height,1400)]})()`);
      await sleep(300);
      if (r) { const p = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: r[0], y: r[1], width: r[2], height: r[3], scale: 1}}); fs.writeFileSync(path.join(out, 'col-' + tag + '-' + st + '.png'), Buffer.from(p.data, 'base64')); }
    }
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
async function shot(dir, name, w, h, full) {
  const H = full ? Math.min(3200, await ev('document.documentElement.scrollHeight')) : h;
  const r = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: !!full, clip: {x: 0, y: 0, width: w, height: H, scale: 1}});
  fs.writeFileSync(path.join(dir, name), Buffer.from(r.data, 'base64'));
}
