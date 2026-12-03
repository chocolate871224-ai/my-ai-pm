// screenshot a mockup page at phone width, after web fonts load; also report any digit drawn wider than a normal digit
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
(async () => {
  const [page, out, scrollTo] = process.argv.slice(2);
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'http://localhost:8765/' + page + '?' + Date.now()}); await sleep(2500);
  await ev('document.fonts.ready.then(()=>1)');
  // width of each digit run vs the same digits in plain Arial: a wide (emoji-font) digit shows up as > 1.4x
  const wide = await ev(`(()=>{const bad=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const c=document.createElement('canvas').getContext('2d');
    while(n=w.nextNode()){const m=n.nodeValue.match(/\\d+/g);if(!m||!n.parentElement||!n.parentElement.offsetHeight)continue;const cs=getComputedStyle(n.parentElement);
      for(const d of m){const r=document.createRange();const i=n.nodeValue.indexOf(d);r.setStart(n,i);r.setEnd(n,i+d.length);const W=r.getBoundingClientRect().width;c.font=cs.fontSize+' Arial';const A=c.measureText(d).width;if(W>A*1.4)bad.push(d+' '+Math.round(W)+'/'+Math.round(A))}}
    return bad})()`);
  console.log('wide digits:', wide.length ? wide.join(', ') : 'none');
  if (scrollTo) await ev(`(()=>{const e=[...document.querySelectorAll('h2')].find(h=>h.textContent.includes(${JSON.stringify(scrollTo)}));if(e)e.scrollIntoView({block:'start'});return 1})()`);
  await sleep(300);
  const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', out + '.png'), Buffer.from(r.data, 'base64'));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
