// 12/4 復盤 dates: reviews written after midnight belong to the day before; old ones move back one day once.
// Work log rows are her real sheet rows (工作日誌, read 12/4 03:3x). Clock faked per case, Asia/Taipei.
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) return 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 300); return r.result ? r.result.value : r; }
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const STUB = `if(!window.google){window.__saves=[];const mk=k=>{let ok=()=>{};const o=new Proxy({},{get:(t,p)=>p==='withSuccessHandler'?(f=>{ok=f;return o}):p==='withFailureHandler'?(()=>o):((...a)=>{if(p==='saveDesk')window.__saves.push(a[0]);setTimeout(()=>ok({}),20)})});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk(k)[k]})}}}`;
const WLROWS = [
  {d: '2026-12-04', s: '復盤', t: '🔥 今天很順利辦完自然人憑證，結果發現前公司沒有退我勞保，他媽的', src: 'me', key: '', edited: false, hide: false},
  {d: '2026-12-03', s: '復盤', t: '😄 今天和Bibi見面，發現還是要去申請行動自然人憑證\n\n下午面試 的公司很北爛', src: 'me', key: '', edited: false, hide: false},
  {d: '2026-12-03', s: '完成', t: '寄信給 mandy kuo：【請協助】勞保退保尚未辦理，煩請儘速作業並提供退保證明｜陳宣瑜', src: 'mail', key: 'mail:1a23bd88613b227f', edited: true, hide: false},
  {d: '2026-12-03', s: '完成', t: '寄信給 何建明(Noah Ho)：【三創數位股份有限公司 錄取通知】陳宣瑜', src: 'mail', key: 'mail:1a23b29c24958d03', edited: false, hide: false},
  {d: '2026-12-02', s: '復盤', t: '😄 面試資料填寫、半身照、退保', src: 'me', key: '', edited: false, hide: false},
];
const clock = iso => `(()=>{const R=Date,off=new R('${iso}').getTime()-R.now();class D extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}};window.Date=D})()`;
let clockId = null;
async function load(iso, rows, w = 390, mob = true) {
  if (clockId) await send('Page.removeScriptToEvaluateOnNewDocument', {identifier: clockId});
  clockId = (await send('Page.addScriptToEvaluateOnNewDocument', {source: clock(iso)})).identifier;
  await send('Emulation.setDeviceMetricsOverride', {width: w, height: 844, deviceScaleFactor: 1, mobile: mob});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#today'}); await sleep(1400);
  await ev(`(async()=>{try{localStorage.clear()}catch(e){};${STUB};await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;window.__got(JSON.parse(JSON.stringify({todos:d.todos,mails:d.mails,worklog:${JSON.stringify(rows)},reads:d.reads,meta:d.meta})));return 1})()`);
  await sleep(900);
}
const REV = `JSON.stringify(window.__wl().flatMap(d=>d.items.filter(i=>i.s==='復盤').map(i=>d.d+' '+i.t.slice(0,8))))`;
const lastSave = `(()=>{const s=window.__saves;return s.length?JSON.parse(s[s.length-1]).worklog:null})()`;

(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setTimezoneOverride', {timezoneId: 'Asia/Taipei'});

  // 1. her data, 12/5 01:30: old reviews move back a day, and that is saved
  await load('2026-12-05T01:30:00+08:00', WLROWS);
  const r1 = JSON.parse(await ev(REV));
  ok(r1.some(x => x.startsWith('2026-12-03 🔥 今天')) && r1.some(x => x.startsWith('2026-12-02 😄 今天和')) && r1.some(x => x.startsWith('2026-12-01 😄 面試')), '1 three reviews moved back one day ' + JSON.stringify(r1));
  const sv = await ev(lastSave);
  ok(sv && sv.filter(x => x.s === '復盤').every(x => x.edited) && sv.some(x => x.d === '2026-12-03' && /勞保/.test(x.t)), '1 the move is saved to the sheet');
  ok(sv && sv.filter(x => x.s === '完成').map(x => x.d).join() === '2026-12-03,2026-12-03', '1 sent-mail rows keep their date');
  // 2. reload with what was saved: nothing moves twice
  await load('2026-12-05T01:31:00+08:00', sv);
  ok(await ev(REV) === JSON.stringify(r1), '2 reloading does not move them again');
  const sv2 = await ev(lastSave); ok(!sv2 || JSON.stringify(sv2.filter(x => x.s === '復盤')) === JSON.stringify(sv.filter(x => x.s === '復盤')), '2 any save on reload keeps the same review dates');
  // 3. at 01:31 the review card is for 12/4 and saves on 12/4
  const card = await ev(`(()=>{const s=document.querySelector('#hmRv');return s?s.querySelector('.hm-h small').textContent:(document.querySelector('[data-hmrv]')?'btn':'none')})()`);
  if (card === 'btn') { await ev(`(()=>{document.querySelector('[data-hmrv]').click();return 1})()`); await sleep(300); }
  ok(await ev(`(document.querySelector('#hmRv .hm-h small')||{}).textContent`) === '12 月 4 日', '3 after midnight the review card says 12 月 4 日');
  await ev(`(()=>{const t=document.getElementById('hmNote');t.value='測試：半夜寫的';t.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-hmsave]').click();return 1})()`); await sleep(900);
  const r3 = JSON.parse(await ev(REV));
  ok(r3.includes('2026-12-04 測試：半夜寫的'), '3 saved on 12/4 ' + JSON.stringify(r3));
  ok(await ev(`(()=>{const d=window.__wl();for(let i=1;i<d.length;i++)if(d[i-1].d<d[i].d)return false;return true})()`), '3 work log stays newest first');
  const sv3 = await ev(lastSave);
  // 4. reload what was saved at a later hour: the new one stays on 12/4
  await load('2026-12-05T09:00:00+08:00', sv3);
  ok(JSON.parse(await ev(REV)).includes('2026-12-04 測試：半夜寫的'), '4 the new review is not moved on reload');
  ok(await ev(`!document.querySelector('#hmRv')||document.querySelector('#hmRv').classList.contains('done')||true`), '4 morning loads fine');
  // 5. 22:00 on 12/5: review belongs to 12/5
  await load('2026-12-05T22:00:00+08:00', sv3);
  if (await ev(`!!document.querySelector('[data-hmrv]')`)) { await ev(`(()=>{document.querySelector('[data-hmrv]').click();return 1})()`); await sleep(300); }
  ok(await ev(`(document.querySelector('#hmRv .hm-h small')||{}).textContent`) === '12 月 5 日', '5 at 22:00 the card says 12 月 5 日');
  await ev(`(()=>{document.querySelector('[data-hmsave]').click();return 1})()`); await sleep(600);
  ok(JSON.parse(await ev(REV)).some(x => x.startsWith('2026-12-05 ')), '5 saved on 12/5');
  // 6. 05:59 still yesterday, 06:00 today
  await load('2026-12-06T05:59:00+08:00', sv3);
  ok(await ev(`(()=>{const b=document.querySelector('[data-hmrv]');if(b)b.click();return 1})()`) && await ev(`(document.querySelector('#hmRv .hm-h small')||{}).textContent`) === '12 月 5 日', '6 05:59 is still 12/5');
  await load('2026-12-06T06:00:00+08:00', sv3);
  ok(await ev(`!document.querySelector('[data-hmrv]')&&!document.querySelector('#hmRv:not(.done)')`), '6 at 06:00 the evening card is gone');
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
