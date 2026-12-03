// 本週節目: same day shows its date + countdown once (her 12/2 screenshot: 4 週五 ×2, 5 週六 ×3), phone + desktop, light + dark
const fs = require('fs'), path = require('path');
const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {};
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  const audit = fs.readFileSync(path.join(MOCK, '_phone_audit.js'), 'utf8');
  for (const [w, mob] of [[390, true], [1280, false]]) for (const th of ['light', 'dark']) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: 820, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#calendar'}); await sleep(1500);
    await ev(`(()=>{window.__calSet(function(r){const t=(n,x,tm)=>({t:x,s:'2026-12-0'+n+'T'+tm,e:'2026-12-0'+n+'T'+tm,all:false,k:'x4',url:'https://example.com/'+n});
      r.events=r.events.filter(e=>e.k!=='x4').concat([t(2,'JEONGHAN X JOSHUA JOURNEY INTO…','12:00'),t(4,'Hoshimachi Suisei 星街彗星 Official Event','12:00'),t(4,'GLAY Taipei LIVE 2027 “EXOFIRE”','14:00'),t(5,'AKMU ASIA TOUR 2027 IN TAIPEI','11:00'),t(5,'2027 謝和弦《夠愛》20週年巡迴演唱會','12:00'),t(5,'張震嶽「跟著感覺走」2027 台北演唱會','13:00')]);return r});
      document.documentElement.setAttribute('data-theme','${th}');window.__imp(window.__exp());return 1})()`);
    await sleep(500);
    const r = await ev(`(()=>{const rows=[...document.querySelectorAll('.grow2')];return {n:rows.length,dates:rows.map(x=>x.querySelector('.gdt b')?x.querySelector('.gdt b').textContent:'-').join(','),chips:rows.map(x=>x.querySelector('.gcd')?x.querySelector('.gcd').textContent:'-').join(',')}})()`);
    ok(r.dates === '2,4,-,5,-,-', `${w} ${th}: dates once per day ${r.dates}`);
    ok(/^今天開賣,2 天後開賣,-,3 天後開賣,-,-$/.test(r.chips), `${w} ${th}: countdown once per day ${r.chips}`);
    await ev(`(()=>{const g=document.querySelector('.grow2');g&&g.scrollIntoView({block:'start'});return 1})()`); await sleep(200);
    await shot(`gigdup-${w}-${th}`);
    if (mob) { const a = JSON.parse(await ev(audit)); ok(!a.issues.length, `${th}: phone audit ${JSON.stringify(a.issues)}`); }
  }
  console.log(fail.length ? 'FAILED' : 'all ok'); ws.close(); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
