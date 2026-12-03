// look at the 今日復盤 card at 01:30 (desktop dark, phone light) with her real work log rows
const fs = require('fs'), path = require('path'); const OUT = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'img');
const src = fs.readFileSync(path.join(__dirname, 'cdp_rv_test.cjs'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result ? r.result.value : r; }
const STUB = eval(src.match(/const STUB = (`[\s\S]*?`);/)[1]); const WLROWS = eval(src.match(/const WLROWS = (\[[\s\S]*?\]);/)[1]);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setTimezoneOverride', {timezoneId: 'Asia/Taipei'});
  await send('Page.addScriptToEvaluateOnNewDocument', {source: `(()=>{const R=Date,off=new R('2026-12-05T01:30:00+08:00').getTime()-R.now();class D extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}};window.Date=D})()`});
  for (const [w, h, mob, dark, name] of [[1440, 900, false, true, 'rv-1440-dark'], [390, 844, true, false, 'rv-390-light']]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: mob});
    await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: dark ? 'dark' : 'light'}]});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#today'}); await sleep(1400);
    await ev(`(async()=>{try{localStorage.clear()}catch(e){};${STUB};await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;window.__got(JSON.parse(JSON.stringify({todos:d.todos,mails:d.mails,worklog:${JSON.stringify(WLROWS)},reads:d.reads,meta:d.meta})));return 1})()`);
    await sleep(800); await ev(`(()=>{const b=document.querySelector('[data-hmrv]');if(b)b.click();const s=document.querySelector('#hmRv');if(s)s.scrollIntoView({block:'center'});return 1})()`); await sleep(400);
    const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
  }
  process.exit(0);
})();
