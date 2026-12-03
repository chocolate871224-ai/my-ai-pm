// 12/4 加熱方式 before the new Code.gs: the box is not locked; saving keeps it (rides on 心得 as 〔加熱〕…), reloading shows it
// as 加熱方式 with a clean 心得. With the new backend it saves in its own column. 390 + 1440.
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, mob] of [[390, true], [1440, false]]) for (const oldB of [true, false]) {
    const T = w + (oldB ? ' old backend' : ' new backend');
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: 844, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());window.__imp(s);__inT().setNR(${!oldB});return 1})()`); await sleep(300);
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(300);
    const name = await ev(`(()=>{const e=window.__exp().eaten.find(x=>x.note&&x.note.length>10);return e?e.n:null})()`);
    const idx = await ev(`window.__exp().eaten.findIndex(x=>x.n===${JSON.stringify(name)})`);
    await ev(`(()=>{const r=document.querySelector('.nl-e[data-review="${idx}"] .nl-t');r.scrollIntoView({block:'center'});r.click();return 1})()`); await sleep(300);
    await ev(`(()=>{const b=document.querySelector('[data-nr="edit"]');if(b)b.click();return 1})()`); await sleep(300);
    const box = await ev(`(()=>{const i=document.querySelector('#rvHeat');return i?{dis:i.disabled,lock:(document.querySelector('.nr-lock')||{}).textContent||''}:null})()`);
    ok(box && !box.dis && !/加熱方式/.test(box.lock), T + ' 加熱方式 box can be typed in ' + JSON.stringify(box));
    await ev(`(()=>{const i=document.querySelector('#rvHeat');i.focus();i.value='烤箱 180 度 5 分鐘';i.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-fx="save"]').click();return 1})()`); await sleep(400);
    const ex = await ev(`(()=>{const e=window.__exp().eaten.find(x=>x.n===${JSON.stringify(name)});return {note:(e.note||'').slice(0,30),heat:e.heat||''}})()`);
    if (oldB) ok(/^〔加熱〕烤箱 180 度 5 分鐘\n/.test(ex.note) && !ex.heat, T + ' saved to the sheet inside 心得 ' + JSON.stringify(ex));
    else ok(ex.heat === '烤箱 180 度 5 分鐘' && !/〔加熱〕/.test(ex.note), T + ' saved in its own column ' + JSON.stringify(ex));
    // reload what the sheet would give back
    await ev(`(()=>{const s=JSON.parse(JSON.stringify(window.__exp()));window.__imp(s);return 1})()`); await sleep(300);
    const ix2 = await ev(`window.__exp().eaten.findIndex(x=>x.n===${JSON.stringify(name)})`);
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();const r=document.querySelector('.nl-e[data-review="${ix2}"] .nl-t');r.scrollIntoView({block:'center'});r.click();return 1})()`); await sleep(300);
    const rd = await ev(`(()=>{const r=document.querySelector('.rv.nr');if(!r)return null;const b=[...r.querySelectorAll('.nr-blk')].map(x=>x.querySelector('h3').textContent+':'+x.querySelector('p').textContent.slice(0,14));return b})()`);
    ok(rd && rd[0] === '加熱方式:烤箱 180 度 5 分鐘' && rd[1] && !/〔加熱〕/.test(rd[1]), T + ' after reload: 加熱方式 shown, 心得 clean ' + JSON.stringify(rd));
    await ev(`(()=>{const b=document.querySelector('[data-fx="close"]');if(b)b.click();return 1})()`);
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
