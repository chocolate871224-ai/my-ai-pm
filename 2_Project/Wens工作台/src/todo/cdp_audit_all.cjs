// phone_audit.js on every phone page at 390px with her real data (bagels + to-dos), light and dark → 99_TEMP/phone-audit.json
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), MOCK = path.join(ROOT, '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {};
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const code = fs.readFileSync(path.join(MOCK, '_phone_audit.js'), 'utf8'), out = [];
  for (const th of ['light', 'dark']) {
    await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true}); // a background tab stalls the page-switch animation
    await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 760, deviceScaleFactor: 2, mobile: true});
    await send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#today'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('real-state.json').then(r=>r.json()));return 1})()`);
    await ev(`new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)})`);
    await ev(`(()=>{const d=window.__dxData;if(!window.google){const mk=()=>{let ok=()=>{};const o=new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?(f=>{ok=f;return o}):k==='withFailureHandler'?(()=>o):(()=>setTimeout(()=>ok(k==='peekLink'?{t:'',desc:''}:k==='getDesk'?JSON.parse(JSON.stringify(window.__dxData)):{}),50))});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk()[k]})}}}window.__got({todos:d.todos,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta});document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    for (const pg of ['#today', '#todo', '#calendar', '#worklog', '#bread', '#spending', '#reading', '#todo+panel', '#bread+nb', '#reading+panel', '#projects', '#projects+folder', '#projects+flow']) {
      await ev(`(()=>{location.hash='${pg.replace(/\+\w+$/, '')}';return 1})()`); await sleep(700);
      if (pg === '#todo+panel') { await ev(`(()=>{document.querySelector('[data-topen="tx"]').click();return 1})()`); await sleep(500); }
      if (pg === '#bread+nb') { await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(500); }
      if (pg === '#projects+folder') { await ev(`(()=>{document.querySelector('[data-pjnew]').click();return 1})()`); await sleep(500); }
      if (pg === '#projects+flow') { await ev(`(()=>{const b=document.querySelector('[data-pjclose]');if(b)b.click();document.querySelector('[data-pjflow]').click();return 1})()`); await sleep(500); }
      if (pg === '#reading+panel') { await ev(`(()=>{document.querySelector('[data-rtopen]').click();return 1})()`); await sleep(500); }
      /* toasts are transient notices (e.g. an order mail just linked itself), not layout: hide them before measuring */
      await ev("document.querySelectorAll('.toast,#toast').forEach(function(t){t.hidden=true});1");
      const r = JSON.parse(await ev(code));
      out.push({page: pg, theme: th, width: r.width || 390, issues: r.issues});
      console.log(th, pg, r.issues.length ? JSON.stringify(r.issues).slice(0, 300) : 'ok');
      if (pg === '#todo+panel') await ev(`(()=>{const x=document.querySelector('.dx-x');if(x)x.click();return 1})()`);
      if (pg === '#reading+panel') await ev(`(()=>{const x=document.querySelector('.rt-wrap .dx-x');if(x)x.click();return 1})()`);
      if (pg === '#bread+nb') await ev(`(()=>{const x=document.querySelector('[data-btab="board"]');if(x)x.click();return 1})()`);
    }
  }
  fs.writeFileSync(path.join(ROOT, '99_TEMP', 'phone-audit.json'), JSON.stringify(out));
  const bad = out.filter(r => r.issues.length).length; console.log(bad ? 'FAILED ' + bad : 'all ok'); ws.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
