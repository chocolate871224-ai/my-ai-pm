// debug: nav order on the phone
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.exceptionDetails ? 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 400) : r.result.value; }
setTimeout(() => process.exit(2), 60000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(600);
  console.log(await ev(`JSON.stringify([...document.querySelectorAll('.nl-e[data-review]')].map(r=>r.dataset.review+':'+r.querySelector('.nl-t b').textContent+':'+r.offsetHeight))`));
  console.log(await ev(`JSON.stringify(window.__nvT&&__nvT())`));
  console.log('timer', await Promise.race([ev(`new Promise(r=>setTimeout(()=>r('fired'),100))`), sleep(3000).then(()=>'stuck')]));
  console.log('open'); console.log(await ev(`(()=>{const r=document.querySelector('.nl-e[data-review]');try{r.querySelector('.nl-t').click()}catch(e){return 'E '+e.stack}return 'clicked'})()`)); await sleep(500);
  console.log(await ev(`(async()=>{return JSON.stringify({h:document.querySelector('.rv.nr h2').textContent,btn:[...document.querySelectorAll('.nv-btn')].map(b=>b.dataset.nv+' '+b.getAttribute('aria-label'))})})()`));
  console.log(await ev(`(()=>{window.__E=[];addEventListener('error',e=>__E.push(e.message+' '+(e.error&&e.error.stack)));try{document.querySelector('.nv-btn[data-nv="1"]').click()}catch(e){return 'E '+e.stack}return 'ok'})()`)); await sleep(900); console.log(await ev(`(()=>{return JSON.stringify({E:window.__E,tr:document.querySelector('.rv.nr').style.transform,b1:document.querySelector('.nv-b1')&&document.querySelector('.nv-b1').className,b1t:document.querySelector('.nv-b1')&&document.querySelector('.nv-b1').style.transform,phone:matchMedia('(max-width:720px)').matches,h:[...document.querySelectorAll('.rv.nr h2')].map(x=>x.textContent),n:document.querySelectorAll('.rv.nr').length})})()`));
  process.exit(0);
})();
