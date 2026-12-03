// 12/3 回購 four answers: old values move over, review sheet has the 4 buttons (tap / tap again clears), list tags, phone 390 + desktop, light + dark
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());const b=s.eaten.filter(e=>!e.gift);b[0].rebuy='會';if(b[1])b[1].rebuy='再想想';if(b[2])b[2].rebuy='不會';window.__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    await sleep(300); await ev(`document.querySelector('[data-btab="nb"]').click()`); await sleep(300);
    const mig = await ev(`(window.__exp().eaten||[]).filter(e=>e.rebuy).map(e=>e.rebuy).sort().join(',')`);
    ok(mig === '會想補貨,吃過就好,沒記憶點'.split(',').sort().join(','), T + ' old answers moved over: ' + mig);
    const tags = await ev(`[...document.querySelectorAll('.nl-tag')].map(t=>t.textContent).sort().join(',')`);
    ok(tags === mig, T + ' list shows the new tags: ' + tags);
    await shot('rb4-' + T + '-list');
    // open the note without a rebuy answer and set 難吃, then tap again to clear
    const idx = await ev(`(()=>{const ex=window.__exp().eaten;let i=ex.findIndex(e=>!e.gift&&!e.rebuy);document.querySelector('.nl-e[data-review="'+i+'"]').click();const ed=document.querySelector('[data-nr="edit"]');if(ed)ed.click();return i})()`); await sleep(400);
    const btns = await ev(`(()=>{const b=[...document.querySelectorAll('[data-rvrb]')];return {m:b.map(x=>{const r=x.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),Math.round(r.height),x.scrollWidth,x.clientWidth]}),t:b.map(x=>x.textContent),fit:b.every(x=>{const r=x.getBoundingClientRect();return r.right<=innerWidth&&r.left>=0&&x.scrollWidth<=x.clientWidth+1&&r.height>=36}),h3:(document.querySelector('.rv-rb h3')||{}).textContent}})()`);
    ok(btns.t.join(',') === '會想補貨,吃過就好,沒記憶點,難吃' && btns.fit && btns.h3 === '回購', T + ' review sheet has the 4 answers, nothing cut ' + JSON.stringify(btns));
    await ev(`(()=>{[...document.querySelectorAll('[data-rvrb]')].find(b=>b.textContent==='難吃').click();return 1})()`); await sleep(200);
    const set = await ev(`({v:window.__exp().eaten[${idx}].rebuy,p:[...document.querySelectorAll('[data-rvrb][aria-pressed="true"]')].map(b=>b.textContent).join()})`);
    ok(set.v === '難吃' && set.p === '難吃', T + ' tap 難吃 saves it ' + JSON.stringify(set));
    await shot('rb4-' + T + '-sheet');
    await ev(`(()=>{[...document.querySelectorAll('[data-rvrb]')].find(b=>b.textContent==='難吃').click();return 1})()`); await sleep(200);
    ok(await ev(`window.__exp().eaten[${idx}].rebuy`) === '', T + ' tap again clears it');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
