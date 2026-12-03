// non-bagel 賣貨便 order (her real 12/1 外套 row, already 「不是貝果」) becomes a 取件 to-do; ship / arrive mails tick it; 「不是貝果」 on a new one adds it too
const fs = require('fs'), path = require('path');
const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {};
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
const COAT = {id: '1a2300265880367a', kind: 'order', d: '2026-12-01', shop: '外套 <https://myship.7-11.com.tw/cart/confirm/GM2612010499093>', ono: 'CM2612015754856', items: '[{"n":"外套","p":20,"q":1}]', fee: 38, total: 58, store: '保健門市', pay: '取貨付款', track: '', sent: '', link: '', url: '', st: 'skip'};
const SHIP = {id: 's1', kind: 'ship', d: '2026-12-02', shop: '外套', ono: 'CM2612015754856', items: '', fee: 0, total: 0, store: '', pay: '', track: 'J0270001', sent: '2026-12-02', link: '', url: '', st: 'auto'};
const ARR = {id: 'a1', kind: 'arrive', d: '2026-12-04', shop: '外套', ono: 'CM2612015754856', items: '', fee: 0, total: 0, store: '保健', pay: '', track: '', sent: '', link: '', url: '', st: 'auto', arr: '2026-12-04', due: '2026-12-11', code: 'J02700019942'};
const NEWO = {id: 'n1', kind: 'order', d: '2026-12-02', shop: '手機殼小舖', ono: 'CM2612029999999', items: '[{"n":"手機殼","p":150,"q":1}]', fee: 38, total: 188, store: '保健門市', pay: '取貨付款', track: '', sent: '', link: '', url: '', st: 'new'};
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  const audit = fs.readFileSync(path.join(MOCK, '_phone_audit.js'), 'utf8');
  for (const th of ['light', 'dark']) {
    await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 820, deviceScaleFactor: 2, mobile: true});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1500);
    const load = async om => {
      await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());window.__imp(s);return 1})()`);
      await ev(`new Promise(r=>{if(window.__dxData)return r();const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)})`);
      await ev(`(()=>{const x=window.__st&&window.__st().TD&&window.__st().TD.length?window.__st():null;const d=window.__dxData;window.__got({todos:x?x.TD:d.todos,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta});document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
      await ev(`(()=>{window.__om(${JSON.stringify(om)});return 1})()`);
      await sleep(400);
    };
    const coat = `(()=>{const t=window.__st().TD.filter(t=>/CM2612015754856/.test(t.sub||''));return t.length?{n:t.length,t:t[0].t,due:t[0].due,o:JSON.parse(t[0].sub)}:{n:0}})()`;
    await load([COAT]);
    let c = await ev(coat);
    ok(c.n === 1 && c.t === '取件：外套（賣貨便）' && c.o.info.join('|') === '賣貨便訂單 CM2612015754856|共 $58，取貨付款|取貨：7-ELEVEN 保健門市', th + ': 外套 to-do made ' + JSON.stringify(c).slice(0, 200));
    ok(c.o.secs[0].items.map(i => i.done ? 1 : 0).join('') === '1000', th + ': only 下單 ticked');
    await load([COAT, SHIP]);
    c = await ev(coat);
    ok(c.n === 1 && c.o.secs[0].items[1].done === 1 && c.o.secs[0].items[1].sm === '12/2 · 交貨便 J0270001', th + ': ship mail ticks 賣家寄出, no second to-do ' + c.o.secs[0].items[1].sm);
    await load([COAT, SHIP, ARR]);
    c = await ev(coat);
    ok(c.o.secs[0].items[2].done === 1 && c.due === '2026-12-11' && /12\/11 前取/.test(c.o.secs[0].items[2].sm) && /代碼 J02700019942/.test(c.o.secs[0].items[2].sm), th + ': arrive ticks 到店, due = 取件期限 ' + c.o.secs[0].items[2].sm);
    // a new non-bagel order: press 「不是貝果」 on the bagel page
    await load([COAT, SHIP, ARR, NEWO]);
    await ev(`(()=>{location.hash='#bread';return 1})()`); await sleep(700);
    const btn = await ev(`!!document.querySelector('[data-oml="n1|skip"]')`);
    ok(btn, th + ': 不是貝果 button shown for the new order');
    if (btn) { await ev(`(()=>{document.querySelector('[data-oml="n1|skip"]').click();return 1})()`); await sleep(400); }
    const n = await ev(`window.__st().TD.filter(t=>/CM2612029999999/.test(t.sub||'')).map(t=>t.t)`);
    ok(n.length === 1 && n[0] === '取件：手機殼（賣貨便）', th + ': 不是貝果 adds 取件 to-do ' + JSON.stringify(n));
    ok(!(await ev(`!!document.querySelector('[data-oml="n1|skip"]')`)), th + ': suggestion gone after 不是貝果');
    await ev(`(()=>{location.hash='#todo';return 1})()`); await sleep(600);
    const row = await ev(`(()=>{const r=[...document.querySelectorAll('[data-tid]')].find(x=>/外套/.test(x.innerText));return r?r.innerText.replace(/\\s+/g,' '):''})()`);
    ok(/準備 3\/4/.test(row), th + ': 外套 row shows 準備 3/4 ' + row);
    await sleep(6800); const a = JSON.parse(await ev(audit)); ok(!a.issues.length, th + ': phone audit todo ' + JSON.stringify(a.issues));
    await ev(`(()=>{const r=[...document.querySelectorAll('[data-topen]')].find(x=>/外套/.test(x.innerText));r.click();return 1})()`); await sleep(500);
    await shot('omtrack-' + th);
    const b = JSON.parse(await ev(audit)); ok(!b.issues.length, th + ': phone audit panel ' + JSON.stringify(b.issues));
  }
  console.log(fail.length ? 'FAILED' : 'all ok'); ws.close(); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
