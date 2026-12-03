// 12/4 with her real sheet (mockups/live-state.json): merged card shows the 賣貨便 parcel's tracking (o12 has no items of its own),
// 團購 cards show the shop (letter avatar when no logo), no made-up netizens, 「網友合購」 is not a seller, 加熱方式 can be typed.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { e = '(()=>{const {form,ORDERS,items,BRANDS,inIsNet,showForm}=window.__inT?__inT():{};return (' + e + ')})()'; const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, mob] of [[1440, false], [390, true]]) for (const th of ['light', 'dark']) {
    const T = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: 900, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(400);
    await ev(`(()=>{const b=[...document.querySelectorAll('[data-mtab="making"]')].find(x=>x.offsetHeight);if(b)b.click();return 1})()`); await sleep(300);
    ok(await ev(`ORDERS.o8.seller===''`), T + ' 「網友合購」 is not kept as a seller');
    // merged card: folded meta says it was sent, open shows J2409478
    const mf = await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o8"]');return c?(c.querySelector('.oc-meta')||{}).textContent:null})()`);
    ok(/已寄出/.test(mf || ''), T + ' merged card says 已寄出 ' + mf);
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o8"]');c.scrollIntoView({block:'center'});c.click();return 1})()`); await sleep(300);
    const mo = await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o8"]');return c?{track:/J2409478/.test(c.textContent),steps:c.querySelectorAll('.om-tr').length,ono:/CM2612026033932/.test(c.textContent)}:null})()`);
    ok(mo && mo.track && mo.ono && mo.steps >= 1, T + ' opened merged card shows the 賣貨便 parcel tracking ' + JSON.stringify(mo));
    await shot('live-' + T + '-merged');
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o8"]');if(c)c.click();return 1})()`); await sleep(200);
    // 團購 手夫: shop name + letter avatar, tag 團購 · Threads
    const g = await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o14"]');if(!c)return null;const l=c.querySelector('.oc-logo');return {name:c.querySelector('.oc-name').textContent,logo:l.textContent,av:l.classList.contains('in-av'),tag:c.querySelector('.oc-tag .l').textContent}})()`);
    ok(g && g.name === '手夫' && g.av && g.logo === '手' && g.tag === '團購 · Threads', T + ' 團購 card shows the shop ' + JSON.stringify(g));
    // no made-up netizens anywhere
    await ev(`(()=>{document.querySelectorAll('.toast').forEach(t=>t.style.display='none');document.querySelector('.btn[data-act="brands"]').click();return 1})()`); await sleep(300);
    const p = await ev(`(()=>{const a=document.querySelector('aside[aria-label="店家"]');return a?{tabs:!!a.querySelector('[data-inbt]'),names:[...a.querySelectorAll('.in-nm b')].map(b=>b.textContent),h:a.querySelector('h2').textContent.trim(),btn:document.querySelector('.btn[data-act="brands"]').textContent.trim()}:null})()`);
    ok(p && !p.tabs && !p.names.includes('Lexi') && /店家$/.test(p.h) && /店家$/.test(p.btn), T + ' panel is 店家 only, no Lexi ' + JSON.stringify(p && [p.h, p.btn, p.names.length]));
    await shot('live-' + T + '-panel');
    await ev(`(()=>{const x=document.querySelector('.icon-x[data-act="brands"]');if(x)x.click();return 1})()`); await sleep(200);
    // 合購 form: plain name box, no list
    await ev(`(()=>{document.querySelector('[data-act="form"]').click();return 1})()`); await sleep(300);
    await ev(`(()=>{document.querySelector('[data-srcf="coop"]').click();return 1})()`); await sleep(300);
    const nb = await ev(`(()=>{const i=document.querySelector('#inForm [data-f2="seller"]');i.focus();i.dispatchEvent(new FocusEvent('focusin',{bubbles:true}));return {kind:i.getAttribute('data-inkind'),list:!!document.querySelector('.bp')}})()`);
    ok(nb && !nb.kind && !nb.list, T + ' 跟誰合購 is a plain box ' + JSON.stringify(nb));
    await ev(`(()=>{const x=document.querySelector('[data-act="form"].icon-x')||document.querySelector('.drawer-scrim');if(x)x.click();return 1})()`); await sleep(200);
    // 加熱方式 typeable on her 包種茶 note
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(300);
    const idx = await ev(`window.__exp().eaten.findIndex(x=>x.n==='包種茶')`);
    await ev(`(()=>{const r=document.querySelector('.nl-e[data-review="${idx}"] .nl-t');r.scrollIntoView({block:'center'});r.click();return 1})()`); await sleep(300);
    await ev(`(()=>{const b=document.querySelector('[data-nr="edit"]');if(b)b.click();return 1})()`); await sleep(300);
    const hb = await ev(`(()=>{const i=document.querySelector('#rvHeat');return i?!i.disabled:null})()`);
    ok(hb === true, T + ' 包種茶: 加熱方式 can be typed');
    await ev(`(()=>{const b=document.querySelector('[data-fx="close"]');if(b)b.click();return 1})()`); await sleep(200);
    ok(await ev(`document.documentElement.scrollWidth<=innerWidth`), T + ' no sideways scroll');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
