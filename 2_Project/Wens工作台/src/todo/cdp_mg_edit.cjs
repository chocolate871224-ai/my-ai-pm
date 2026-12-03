// 12/3 "現在版本不能讓我修改": on a merged card, ✎ opens the edit form, fields save, tapping an item opens the item editor.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
async function tap(sel) { const r = await ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`); if (!r) return 0;
  await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: r[0], y: r[1]}]}); await sleep(60); await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(250); return 1; }
async function mclick(sel) { const r = await ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`); if (!r) return 0;
  for (const t of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type: t, x: r[0], y: r[1], button: 'left', clickCount: 1}); await sleep(250); return 1; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) {
    const press = mob ? tap : mclick;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Emulation.setTouchEmulationEnabled', {enabled: mob, maxTouchPoints: mob ? 5 : 1});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());s.orders.o99={id:'o99',source:'shop',seller:'派不賴',date:'2026-12-01',pickup:'超商',plan:'台北',arrived:false,fee:0,total:180,ono:'CM-TEST-2',track:'J-TEST-99',sentOn:'2026-12-02',store:'保健',platform:'併:o6|60|'};
      s.items.push({id:'iT99',name:'伯爵奶茶貝果（測試）',brand:'派不賴',qty:2,cat:'plain',status:'making',order:'o99',home:'台北'});window.__imp(s);return 1})()`); await sleep(400);
    await ev(`(()=>{const t=document.querySelector('[data-mtab="making"]');if(t&&t.offsetHeight)t.click();return 1})()`); await sleep(300);
    await press('.ocard[data-oc="o6"]'); await sleep(300);
    const open = await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o6"]');return {open:c&&c.classList.contains('open'),pars:c?c.querySelectorAll('.mg-par').length:0,lists:c?c.querySelectorAll('.oc-items').length:0,items:c?[...c.querySelectorAll('.oc-it .nm')].map(n=>n.textContent).join('、'):'',hd:c?c.querySelectorAll('.mg-ph').length:0}})()`);
    ok(open.open && open.lists === 1 && open.hd === 0 && /伯爵/.test(open.items) && /薰衣草/.test(open.items), tag + ' open: one item list, no 第 n 筆 ' + JSON.stringify(open));
    await shot('mge-' + tag + '-open');
    await press('.ocard[data-oc="o6"] [data-oedit]'); await sleep(300);
    const ed = await ev(`(()=>{const f=document.querySelector('.oce[data-oce="o6"]');return f?{n:f.querySelectorAll('.oce-it').length,name:(f.querySelector('.oce-name')||{}).value}:null})()`);
    ok(ed && ed.n === 3, tag + ' ✎ opens edit form with all 3 items ' + JSON.stringify(ed));
    await shot('mge-' + tag + '-edit');
    if (ed) {
      await ev(`(()=>{const i=document.querySelector('.oce [data-oq="iT99"]');i.value='3';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`); await sleep(150);
      await press('[data-oedone]'); await sleep(300);
      const q = await ev(`window.__exp().items.find(i=>i.id==='iT99').qty`);
      ok(String(q) === '3', tag + ' edit qty of the joined order item saves ' + q);
    }
    await ev(`(()=>{const c=document.querySelector('.ocard[data-oc="o6"]:not(.open)');if(c)c.click();return 1})()`); await sleep(300);
    await press('.ocard[data-oc="o6"] [data-oit="iT99"]'); await sleep(400);
    const it = await ev(`(()=>{const v=[...document.querySelectorAll('input,textarea')].filter(x=>x.offsetHeight&&x.value==='伯爵奶茶貝果（測試）');return v.length})()`);
    ok(it > 0, tag + ' tapping an item opens its editor ' + it);
    await shot('mge-' + tag + '-item');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
