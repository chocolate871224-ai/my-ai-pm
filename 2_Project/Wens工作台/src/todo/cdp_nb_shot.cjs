// 12/4 what she sees today when she taps a filled-in note (phone 390): list row + the review sheet that opens.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n, clip) { const r = await send('Page.captureScreenshot', Object.assign({format: 'png'}, clip ? {clip} : {})); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  // a long note with a photo, so the sheet shows what happens to a full review (text is a sample)
  const ph = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#d9b98a"/><circle cx="200" cy="150" r="90" fill="#b8874f"/><circle cx="200" cy="150" r="30" fill="#d9b98a"/></svg>');
  await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());const e=s.eaten.find(x=>x.n==='濃鐵觀音空貝');
    e.note='茶味很濃，一咬下去就是鐵觀音的焙火香，回甘很明顯。外皮烤過之後很脆，裡面還是有嚼勁，不會乾。單吃就很好吃，抹奶油乳酪會更順。下次想試試看抹花生醬，應該也很搭。';e.photo=${JSON.stringify(ph)};e.r=4.5;e.rebuy='會想補貨';
    window.__imp(s);return 1})()`); await sleep(300);
  await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(400);
  await ev(`(()=>{const r=[...document.querySelectorAll('.nl-e')].find(x=>/濃鐵觀音/.test(x.textContent));r.scrollIntoView({block:'center'});return 1})()`); await sleep(200);
  await shot('nb-now-list');
  await ev(`(()=>{const r=[...document.querySelectorAll('.nl-e')].find(x=>/濃鐵觀音/.test(x.textContent));r.click();return 1})()`); await sleep(500);
  await shot('nb-now-sheet');
  const info = await ev(`(()=>{const ta=[...document.querySelectorAll('textarea')].find(x=>x.offsetHeight);return ta?{h:ta.offsetHeight,sh:ta.scrollHeight}:null})()`);
  console.log(JSON.stringify(info)); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
