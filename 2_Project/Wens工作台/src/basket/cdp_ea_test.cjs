// 12/6 吃了幾顆 (ea_amt.js): her real bagel data, freezer list, phone 390 + desktop 1440, light + dark.
// node 99_TEMP/basket/cdp_ea_test.cjs   (preview server on 8765, test browser on 9333)
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: 'window.__in(' + JSON.stringify(expr) + ')', awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const shot = async (name) => { const r = await send('Page.captureScreenshot', {format: 'png'}); require('fs').writeFileSync('2_Project/Wens工作台/mockups/shots/' + name + '.png', Buffer.from(r.data, 'base64')); };
const rvUp = async () => { const t0 = Date.now(); while (Date.now() - t0 < 4000) { if (await ev(`(()=>{const r=document.querySelector('.rv');return !!r&&r.getBoundingClientRect().height>0})()`)) return Date.now() - t0; await sleep(100); } return -1; };
let fails = 0; const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
async function open(w, th) {
  await send('Emulation.setDeviceMetricsOverride', {width: w, height: w < 721 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 721});
  await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(500);
  const lm = await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='📋 清單');if(!b)return false;b.click();return true})()`); await sleep(500);
  ok(lm, w + ' ' + th + ' 切到「📋 清單」');
}
// a fridge row that is not a sourdough slice, with at least `min` left; returns its id
const pick = (min) => ev(`(()=>{const b=[...document.querySelectorAll('.col.st-fridge [data-eat]')].filter(b=>b.offsetParent).map(b=>byId(b.dataset.eat)).find(it=>it&&it.cat!=='slice'&&it.qty>=${min});return b?b.id:null})()`);
const clickEat = (id) => ev(`(()=>{const b=document.querySelector('.col.st-fridge [data-eat="${id}"]');b.scrollIntoView({block:'center'});b.click();return 1})()`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, th] of [[390, 'light'], [390, 'dark'], [1440, 'light'], [1440, 'dark']]) {
    const tag = w + ' ' + th; await open(w, th);
    const today = await ev(`isoD(TODAY)`); ok(today === new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), tag + ' 用今天的真實日期 ' + today);
    let id = await pick(1); ok(!!id, tag + ' 冷凍庫有可以吃的貝果 ' + id);
    const q0 = await ev(`byId('${id}').qty`), n0 = await ev(`eaten.length`);
    // 1) 取消 → nothing changes
    await clickEat(id); await sleep(300);
    const chips = await ev(`[...document.querySelectorAll('.ep-wrap [data-eaa]')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':''))`);
    ok(chips.length >= 2 && chips[0] === '半顆' + (chips[0].endsWith('*') ? '*' : '') || chips[0].startsWith('半'), tag + ' 面板選項 ' + chips.join(' / '));
    await ev(`document.querySelector('.ep-wrap [data-ea="x"].btn').click()`); await sleep(200);
    ok(!(await ev(`!!document.querySelector('.ep-wrap')`)) && (await ev(`byId('${id}').qty`)) === q0 && (await ev(`eaten.length`)) === n0, tag + ' 取消：面板關掉、數量和紀錄都沒變');
    // 2) 半顆 → stock -0.5, entry per 0.5, review sheet opens for that entry
    await clickEat(id); await sleep(300);
    await ev(`document.querySelector('.ep-wrap [data-eaa="0.5"]').click()`); await sleep(100);
    const left = await ev(`document.querySelector('.ep-wrap .ea-left').textContent`);
    ok(left.includes('吃完還剩') || left.includes('沒有了'), tag + ' 選半顆後顯示「' + left + '」');
    if (w === 390 && th === 'light') await shot('ea-390-light-panel'); if (w === 1440 && th === 'dark') await shot('ea-1440-dark-panel');
    // panel fits on the phone and its buttons are reachable
    const box = await ev(`(()=>{const r=document.querySelector('.ep-wrap .ep').getBoundingClientRect(),b=document.querySelector('.ep-wrap [data-ea="ok"]').getBoundingClientRect();return {l:r.left,r:r.right,b:r.bottom,ob:b.bottom,oh:b.height,vw:innerWidth,vh:innerHeight}})()`);
    ok(box.l >= 0 && box.r <= box.vw && box.ob <= box.vh && box.oh >= 32, tag + ' 面板沒被切、「記下來」按得到 ' + JSON.stringify(box));
    await ev(`document.querySelector('.ep-wrap [data-ea="ok"]').click()`); await sleep(1300);
    const q1 = await ev(`byId('${id}').qty`), e0 = await ev(`({per:eaten[0].per,id:eaten[0].id,d:eaten[0].d})`);
    ok(Math.abs(q1 - (q0 - 0.5)) < 1e-9, tag + ' 庫存 ' + q0 + ' → ' + q1);
    ok(e0.per === 0.5 && e0.id === id, tag + ' 吃掉紀錄記 0.5 顆 ' + JSON.stringify(e0));
    const rvt = await rvUp(), rv = rvt >= 0 ? await ev(`document.querySelector('.rv .rv-name').textContent`) : null;
    ok(!!rv, tag + ' 心得頁自動打開（' + rvt + 'ms）：' + rv);
    if (w === 390 && th === 'dark') await shot('ea-390-dark-review');
    // write a note and save — it lands on the 0.5 entry
    await ev(`(()=>{const t=document.querySelector('#rvNote');t.value='測試：只吃半顆';t.dispatchEvent(new Event('input'));document.querySelector('[data-fx="save"]').click();return 1})()`); await sleep(500);
    ok((await ev(`eaten[0].note`)) === '測試：只吃半顆' && (await ev(`eaten[0].per`)) === 0.5, tag + ' 心得存在這筆半顆紀錄上');
    const rowTxt = await ev(`(()=>{const c=document.querySelector('.col.st-fridge .bcard[data-id="${id}"] .bq');return c?c.textContent:'(吃完了)'})()`);
    ok(/半/.test(rowTxt) || rowTxt === '(吃完了)', tag + ' 清單數量顯示「' + rowTxt + '」');
    if (w === 390 && th === 'light') { await ev(`document.querySelector('.col.st-fridge .bcard[data-id="${id}"]').scrollIntoView({block:'center'})`); await sleep(200); await shot('ea-390-light-row'); }
    // 3) the last half: eat it → finish moment, item done
    await ev(`(()=>{const it=byId('${id}');it.qty=0.5;render();return 1})()`); await sleep(200);
    await clickEat(id); await sleep(300);
    const c2 = await ev(`[...document.querySelectorAll('.ep-wrap [data-eaa]')].map(b=>b.textContent)`);
    ok(c2.length === 1 && c2[0] === '半顆', tag + ' 只剩半顆時只給「半顆」 ' + c2.join('/'));
    await ev(`document.querySelector('.ep-wrap [data-ea="ok"]').click()`); await sleep(300);
    ok((await ev(`byId('${id}').status`)) === 'done' && (await ev(`!!document.querySelector('.yum')`)), tag + ' 吃完最後半顆：狀態吃完、出現吃完動畫');
    { const t = await rvUp(); ok(t >= 0, tag + ' 吃完後接著開評分心得（' + t + 'ms）'); }
    await ev(`(()=>{const x=document.querySelector('[data-fx="close"]');x&&x.click();return 1})()`); await sleep(300);
    // 4) slices keep their own sheet
    const sl = await ev(`(()=>{const b=[...document.querySelectorAll('.col.st-fridge [data-eat]')].find(b=>{const it=byId(b.dataset.eat);return it&&it.cat==='slice'});if(!b)return 'none';b.scrollIntoView({block:'center'});b.click();const r=!!document.querySelector('.ep-wrap [data-epa]');const x=document.querySelector('.ep-wrap [data-ep="x"]');x&&x.click();return r})()`);
    ok(sl === true || sl === 'none', tag + ' 酸種片還是用原本的片數面板 (' + sl + ')');
  }
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
