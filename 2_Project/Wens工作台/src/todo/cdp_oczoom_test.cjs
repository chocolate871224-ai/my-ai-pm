// 12/4 zoomed-in page (narrow columns): every order card keeps its ✎ inside the card and tappable, and the name stays readable.
// Uses a merged 團購 card with 已連信 + 併 2 筆 + 團購 · IG, like her screenshot. Widths = 1440 at 100–150% zoom, tablet, phone.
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
  for (const [w, mob] of [[1440, false], [1200, false], [1100, false], [960, false], [820, false], [390, true]]) for (const th of ['light', 'dark']) {
    const T0 = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: 900, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());
      s.orders.o8.ono='TEST123';s.orders.o3.platform='併:o8|0|Threads';s.orders.o3.fee=0;
      window.__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(400);
    for (const tab of ['making', 'shipping']) {
    await ev(`(()=>{const b=[...document.querySelectorAll('[data-mtab="${tab}"]')].find(x=>x.offsetHeight);if(b)b.click();return 1})()`); await sleep(300);
    const r = await ev(`(()=>{return [...document.querySelectorAll('.ocard')].filter(c=>c.offsetHeight).map(c=>{c.scrollIntoView({block:'center'});
      const cr=c.getBoundingClientRect(),e=c.querySelector('.oc-edit'),n=c.querySelector('.oc-name');if(!e)return {id:c.dataset.oc,noEdit:1};
      const er=e.getBoundingClientRect(),hit=document.elementFromPoint(er.left+er.width/2,er.top+er.height/2);
      return {id:c.dataset.oc,inside:er.left>=cr.left-1&&er.right<=cr.right+1&&er.top>=cr.top-1,hit:!!hit&&(hit===e||e.contains(hit)),nameW:Math.round(n.getBoundingClientRect().width),name:n.textContent}})})()`);
    const bad = r.filter(x => x.noEdit || !x.inside || !x.hit);
    const T = T0 + '-' + tab; ok(r.length && !bad.length, T + ' every card ✎ inside the card and tappable (' + r.length + ' cards) ' + JSON.stringify(bad));
    const thin = r.filter(x => x.nameW < 48);
    ok(!thin.length, T + ' names keep room ' + JSON.stringify(thin));
    const mg = r.find(x => x.id === 'o8');
    if (tab === 'making') ok(!!mg, T + ' merged 團購 card shown ' + JSON.stringify(mg));
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o8"]');if(c)c.scrollIntoView({block:'center'});return 1})()`); await sleep(150);
    if (th === 'light') await shot('oczoom-' + w + '-' + tab);
  }}
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
