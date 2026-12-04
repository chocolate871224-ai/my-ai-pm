// live-state copy (12/4; mail link to the 驗證碼 mail removed): o2 was already in 待取貨 (arrived); o6 keeps its own 7-11 number
// 12/3 三明治自己來 全家 物流編號 16356186259: real data → order gets track + 全家, card shows 貨態 block, 取貨 全家, link to FamiPort; saves; 7-11 orders unchanged.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('live-state.json').then(r=>r.json());window.__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(400);
    const o = await ev(`(()=>{const x=window.__exp();const k=Object.keys(x.orders).find(k=>/三明治自己來/.test(x.orders[k].seller||''));return {k,o:x.orders[k],o6:x.orders.o6&&x.orders.o6.track||''}})()`);
    ok(o.o && o.o.track === '16356186259' && !o.o.mail && o.o.arrivedOn === '2026-12-04' && /^全家/.test(o.o.store) && o.o6 === 'J0265158', T + ' 三明治自己來 order has the 全家 number; others untouched ' + JSON.stringify(o));
    await ev(`(()=>{const t=document.querySelector('[data-mtab="making"]');if(t&&t.offsetHeight)t.click();return 1})()`); await sleep(250);
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="${o.k}"]');c.scrollIntoView({block:'center'});c.click();return 1})()`); await sleep(350);
    const d = await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="${o.k}"]');const a=c.querySelector('[data-cp]');return {steps:c.querySelectorAll('.om-tr>div').length,num:/16356186259/.test(c.textContent),store:/取貨全家/.test(c.querySelector('.om-kv').textContent.replace(/\\s/g,'')),href:a&&a.getAttribute('href'),cp:a&&a.dataset.cp,label:a&&a.textContent}})()`);
    ok(d.steps === 4 && d.num && d.store && /famiport/.test(d.href) && d.cp === '16356186259' && /全家/.test(d.label), T + ' card: 貨態, number, 取貨 全家, FamiPort link ' + JSON.stringify(d));
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="${o.k}"]');c.scrollIntoView({block:'start'});window.scrollBy(0,-80);return 1})()`); await sleep(200);
    await shot('fami-' + T);
    ok(await ev(`document.documentElement.scrollWidth<=innerWidth`), T + ' no sideways scroll');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
