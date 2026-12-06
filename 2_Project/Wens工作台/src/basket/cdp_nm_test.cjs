// 12/6 (1) 貝果模式 tap → 吃掉 asks how much (phone, touch); (2) 心得 notebook merges repeat buys into one row with dated lines.
// node 99_TEMP/basket/cdp_nm_test.cjs   (preview server on 8765, test browser on 9333)
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: 'window.__in(' + JSON.stringify(expr) + ')', awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const shot = async (name) => { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync('2_Project/Wens工作台/mockups/shots/' + name + '.png', Buffer.from(r.data, 'base64')); };
let fails = 0; const ok = (c, msg) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const until = async (expr, ms = 4000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(expr)) return true; await sleep(100); } return false; };
async function open(w, th) {
  await send('Emulation.setDeviceMetricsOverride', {width: w, height: w < 721 ? 844 : 900, deviceScaleFactor: 1, mobile: w < 721});
  await send('Emulation.setTouchEmulationEnabled', {enabled: w < 721, maxTouchPoints: 5});
  await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(600);
}
const tapBtn = (txt) => ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()===${JSON.stringify(txt)});if(!b)return false;b.click();return true})()`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, th] of [[390, 'light'], [390, 'dark'], [1440, 'light'], [1440, 'dark']]) {
    const tag = w + ' ' + th;
    // ---------- (1) 貝果模式: tap a bagel, 吃掉 ----------
    await open(w, th);
    ok(await tapBtn('🥯 貝果'), tag + ' 切到「🥯 貝果」');
    await sleep(900);
    const b = await ev(`(()=>{const bs=Matter.Composite.allBodies(BK.eng.world).filter(b=>b.iid&&byId(b.iid)&&byId(b.iid).cat!=='slice'&&byId(b.iid).status==='fridge');const whole=bs.find(b=>uq(byId(b.iid),b.kind)>=1),half=bs.find(b=>uq(byId(b.iid),b.kind)===.5);window.__bW=whole;window.__bH=half;return {whole:whole?whole.iid:null,half:half?half.iid:null}})()`);
    ok(!!b.whole, tag + ' 籃子裡有整顆的貝果 ' + JSON.stringify(b));
    const q0 = await ev(`byId(__bW.iid).qty`), n0 = await ev(`eaten.length`);
    await ev(`(()=>{bkSheet(__bW);return 1})()`); await sleep(300);
    ok(await ev(`!!document.querySelector('[data-bks="eat"]')`), tag + ' 點貝果出現「😋 吃掉」');
    await ev(`(()=>{document.querySelector('[data-bks="eat"]').click();return 1})()`); await sleep(400);
    const panel = await ev(`[...document.querySelectorAll('.ep-wrap [data-eaa]')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':''))`);
    ok(panel.length >= 2, tag + ' 按吃掉 → 先問吃了多少：' + panel.join(' / '));
    ok(!(await ev(`(()=>{const r=document.querySelector('.rv');return !!r&&r.getBoundingClientRect().height>0})()`)), tag + ' 還沒跳去心得');
    ok((await ev(`byId(__bW.iid).qty`)) === q0 && (await ev(`eaten.length`)) === n0, tag + ' 選之前庫存沒被扣');
    if (w === 390 && th === 'light') await shot('nm-390-light-bk-panel');
    await ev(`document.querySelector('.ep-wrap [data-eaa="0.5"]').click()`); await sleep(100);
    await ev(`document.querySelector('.ep-wrap [data-ea="ok"]').click()`);
    ok(await until(`(()=>{const r=document.querySelector('.rv');return !!r&&r.getBoundingClientRect().height>0})()`), tag + ' 記下來 → 開心得');
    ok(Math.abs((await ev(`byId(__bW.iid).qty`)) - (q0 - .5)) < 1e-9 && (await ev(`eaten[0].per`)) === .5, tag + ' 貝果模式吃半顆：庫存 ' + q0 + ' → ' + (await ev(`byId(__bW.iid).qty`)));
    await ev(`(()=>{const x=document.querySelector('[data-fx="close"]');x&&x.click();return 1})()`); await sleep(400);
    ok(await until(`Matter.Composite.allBodies(BK.eng.world).filter(b=>b.iid).length>0`), tag + ' 籃子裡的貝果還在（沒有消失）');
    // cancel from basket mode leaves everything as it was
    const b2 = await ev(`(()=>{const x=Matter.Composite.allBodies(BK.eng.world).find(b=>b.iid&&byId(b.iid).cat!=='slice'&&byId(b.iid).status==='fridge');window.__b2=x;return x?{id:x.iid,q:byId(x.iid).qty,n:Matter.Composite.allBodies(BK.eng.world).filter(b=>b.iid).length}:null})()`);
    await ev(`(()=>{bkSheet(__b2);document.querySelector('[data-bks="eat"]').click();return 1})()`); await sleep(300);
    await ev(`document.querySelector('.ep-wrap [data-ea="x"].btn').click()`); await sleep(1200);
    const after = await ev(`({q:byId('${b2.id}').qty,n:Matter.Composite.allBodies(BK.eng.world).filter(b=>b.iid).length})`);
    ok(after.q === b2.q && after.n === b2.n, tag + ' 貝果模式按取消：數量不變、貝果放回籃子 ' + JSON.stringify([b2, after]));
    // ---------- (2) 心得: repeat buy merges ----------
    await open(w, th);
    const base = await ev(`(()=>{const i=eaten.findIndex(e=>!e.gift&&e.note);const e=eaten[i];const c=JSON.parse(JSON.stringify(e));c.d='12/6';c.note='第二次吃，這次加熱比較好吃';c.r=4.5;c.per=.5;eaten.unshift(c);const c2=JSON.parse(JSON.stringify(e));c2.d='11/2';c2.note='';c2.r=0;eaten.push(c2);render();return {n:e.n,b:e.b,d:e.d}})()`);
    ok(await tapBtn('📒心得') || await tapBtn('📒 心得') || await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/心得$/.test(b.textContent.trim())&&b.textContent.length<8);b&&b.click();return !!b})()`), tag + ' 打開心得');
    await sleep(500);
    const rows = await ev(`(()=>{const name=nbName(${JSON.stringify(base.n)});const rs=[...document.querySelectorAll('.nl-e')].filter(r=>r.querySelector('.nl-t b').textContent===name);return rs.map(r=>({cls:r.className,meta:r.querySelector('.nl-meta').textContent,lines:[...r.querySelectorAll('.nm-li')].map(l=>l.querySelector('.nm-h').textContent+' | '+l.querySelector('.nm-n').textContent.slice(0,14))}))})()`);
    ok(rows.length === 1, tag + ' 同一品項只剩一則（' + base.n + '・' + base.b + '）');
    const r0 = rows[0] || {lines: []};
    ok(/吃了 3 次/.test(r0.meta || ''), tag + ' 標題寫「' + r0.meta + '」');
    ok(r0.lines.length === 3 && /^12\/6/.test(r0.lines[0]) && /^11\/2/.test(r0.lines[2]), tag + ' 三行日期、新到舊：' + r0.lines.join(' ‖ '));
    ok(/寫幾句心得/.test(r0.lines[2] || ''), tag + ' 沒寫心得的那次顯示「✎ 寫幾句心得」');
    const singles = await ev(`[...document.querySelectorAll('.nl-e:not(.nm-e)')].filter(r=>r.offsetParent).length`);
    ok(singles > 0 && (await ev(`document.querySelectorAll('.nl-e:not(.nm-e) .nm-list').length`)) === 0, tag + ' 只吃一次的照舊（' + singles + ' 則）');
    await ev(`document.querySelector('.nm-e').scrollIntoView({block:'center'})`); await sleep(200);
    if (w === 390) await shot('nm-390-' + th + '-merged'); else if (th === 'light') await shot('nm-1440-light-merged');
    // tap the middle (older) line → that time's review sheet, with that time's note
    await ev(`(()=>{document.querySelectorAll('.nm-e .nm-li')[1].click();return 1})()`);
    ok(await until(`(()=>{const r=document.querySelector('.rv');return !!r&&r.getBoundingClientRect().height>0})()`), tag + ' 點第二行打開心得頁');
    const rvTxt = await ev(`document.querySelector('.rv').innerText.replace(/\\s+/g,' ').slice(0,160)`);
    ok(rvTxt.includes(base.d) && !rvTxt.includes('這次加熱比較好吃'), tag + ' 打開的是 ' + base.d + ' 那一次：' + rvTxt.slice(0, 60));
    if (w === 390 && th === 'light') await shot('nm-390-light-open-older');
    await ev(`(()=>{const x=document.querySelector('[data-fx="close"]');x&&x.click();return 1})()`); await sleep(400);
    // search for a word only in the newest note: the product shows with just that line
    await ev(`(()=>{const q=document.querySelector('#nbQ');q.value='加熱比較好吃';q.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`); await sleep(500);
    const sr = await ev(`[...document.querySelectorAll('.nl-e')].map(r=>r.querySelectorAll('.nm-li').length+':'+r.querySelector('.nl-meta').textContent)`);
    ok(sr.length === 1, tag + ' 搜尋只命中那一次 → 顯示 ' + JSON.stringify(sr));
  }
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
