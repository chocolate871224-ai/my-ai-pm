// 390 screenshot of the bagel page order cards with real data (for the 併單 mockup)
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result && r.result.value; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } }; await new Promise(r => ws.onopen = r); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  await ev(`(async()=>{window.__imp(await fetch('real-state.json').then(r=>r.json()));document.documentElement.setAttribute('data-theme','light');return 1})()`); await sleep(500);
  console.log(await ev(`JSON.stringify({orders:Object.values(window.__exp().orders||{}).map(o=>[o.id,o.src,o.seller,o.ship,o.home,o.arrived,o.fee,o.total,o.track,o.ono].join('|')),cards:[...document.querySelectorAll('[class*="oc-"],[data-oid],.ocard,.order')].slice(0,8).map(e=>e.className+' '+Math.round(e.getBoundingClientRect().top)),keys:Object.keys(Object.values(window.__exp().orders||{})[0]||{})})`));
  await ev(`(()=>{const t=document.querySelector('[data-mtab="making"]');if(t)t.click();return 1})()`); await sleep(400);
  console.log(await ev(`JSON.stringify([...document.querySelectorAll('.ocard')].map(c=>c.innerText.replace(/\\s+/g,' ').slice(0,120)))`));
  const y = await ev(`(()=>{const e=document.querySelector('.oc,.ocard,[data-oid]');if(!e)return 0;e.scrollIntoView({block:'start'});return Math.round(scrollY)})()`); await sleep(300);
  await ev(`(()=>{const c=[...document.querySelectorAll('.ocard')].filter(x=>x.offsetHeight)[0];c.click();return 1})()`); await sleep(400);
  await ev(`[...document.querySelectorAll('body *')].forEach(e=>{if(getComputedStyle(e).position==='fixed')e.style.visibility='hidden'})`);
  const box = await ev(`(()=>{const c=[...document.querySelectorAll('.ocard')].filter(x=>x.offsetHeight);const a=c[0].getBoundingClientRect(),b=c[Math.min(2,c.length-1)].getBoundingClientRect();return {y:a.top+scrollY-8,h:b.bottom-a.top+16,info:c.slice(0,5).map(x=>{const r=x.getBoundingClientRect();return [x.innerText.slice(0,12),Math.round(r.top-a.top),Math.round(r.height)]})}})()`);
  console.log(JSON.stringify(box));
  const r = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: box.y, width: 390, height: box.h, scale: 2}}); fs.writeFileSync(path.join(MOCK, 'shots', 'order-before.png'), Buffer.from(r.data, 'base64'));
  console.log('scrolled', y); process.exit(0);
})();
