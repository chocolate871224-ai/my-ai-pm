// clean 390 screenshot of the real to-do page (for the 12/3 category/date mockup)
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result && r.result.value; }
const STUB = `if(!window.google){const mk=()=>{let ok=()=>{};const o=new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?(f=>{ok=f;return o}):k==='withFailureHandler'?(()=>o):(()=>setTimeout(()=>ok({}),50))});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk()[k]})}}}`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } }; await new Promise(r => ws.onopen = r); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1400);
  await ev(`(async()=>{localStorage.setItem('wd_restore_syn','1');localStorage.setItem('wd_restore_syn2','1');${STUB}await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;window.__got(JSON.parse(JSON.stringify({todos:d.todos,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta})));document.documentElement.setAttribute('data-theme','light');return 1})()`);
  await sleep(700);
  const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', 'todo-cat-before.png'), Buffer.from(r.data, 'base64'));
  console.log(await ev(`JSON.stringify({add:document.querySelector('.tadd').getBoundingClientRect(),chips:document.querySelector('.tchips').getBoundingClientRect(),grp:[...document.querySelectorAll('.tgrp')].map(g=>[g.querySelector('h3').textContent,Math.round(g.getBoundingClientRect().top),Math.round(g.getBoundingClientRect().bottom)])})`));
  process.exit(0);
})();
