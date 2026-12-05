// 12/5 冷凍庫清單 drag to reorder, her live data. Finger on ⠿ (390) and mouse on the row (1440), light + dark:
// lifted row grows + accent outline; passed rows shift by one row; drop → order saved, numbers 1..n follow, 下一個吃 = new first; undo works.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const rows = `[...document.querySelectorAll('.col.st-fridge .grp > .bcard')].filter(c=>c.offsetHeight)`;
const st = `(()=>{const cs=${rows};return {names:cs.map(c=>c.querySelector('.bc-name').textContent),nums:cs.map(c=>(c.querySelector('.dr-n')||{}).textContent),
  next:(cs.find(c=>c.querySelector('.next'))||{querySelector:()=>({textContent:''})}).querySelector('.bc-name').textContent,
  tf:cs.map(c=>{const m=new DOMMatrix(getComputedStyle(c).transform);return Math.round(m.f)}),sc:cs.map(c=>{const m=new DOMMatrix(getComputedStyle(c).transform);return +m.a.toFixed(2)}),
  lift:cs.findIndex(c=>c.classList.contains('dr-lift')),bc:(cs.find(c=>c.classList.contains('dr-lift'))?getComputedStyle(cs.find(c=>c.classList.contains('dr-lift'))).borderTopColor:''),
  hs:document.documentElement.scrollWidth<=innerWidth}})()`;
const at = (i, sel) => ev(`(()=>{const c=${rows}[${i}];c.scrollIntoView({block:'center'});const r=(${sel ? `c.querySelector('${sel}')` : 'c'}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,h:c.getBoundingClientRect().height}})()`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, mob] of [[390, true], [1440, false]]) for (const th of ['light', 'dark']) {
    const T = w + '-' + th;
    await send('Emulation.setTouchEmulationEnabled', {enabled: mob, maxTouchPoints: mob ? 5 : 1});
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: mob ? 844 : 900, deviceScaleFactor: 2, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(400);
    await ev(`(()=>{const b=document.querySelector('[data-fv="list"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click();return 1})()`); await sleep(400);
    let s0 = await ev(st);
    ok(s0.names.length >= 4 && s0.nums.join(',') === s0.names.map((_, i) => i + 1).join(','), T + ' numbers 1..' + s0.names.length + ' on the right');
    ok(s0.next === s0.names[0], T + ' 下一個吃 = row 1 (' + s0.next + ')');
    // drag row 1 down past rows 2 and 3
    const a = await at(0, mob ? '.grip' : '.bc-name'); const H = a.h + 8;
    const down = mob ? (x, y) => send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]}) : (x, y) => send('Input.dispatchMouseEvent', {type: 'mousePressed', x, y, button: 'left', clickCount: 1});
    const move = mob ? (x, y) => send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x, y}]}) : (x, y) => send('Input.dispatchMouseEvent', {type: 'mouseMoved', x, y, button: 'left', buttons: 1});
    const up = mob ? (x, y) => send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}) : (x, y) => send('Input.dispatchMouseEvent', {type: 'mouseReleased', x, y, button: 'left', clickCount: 1});
    await down(a.x, a.y); await sleep(60);
    const steps = 14, dist = H * 2.2; let y = a.y;
    for (let i = 1; i <= steps; i++) { y = a.y + dist * i / steps; await move(a.x, y); await sleep(24); }
    await sleep(350); const mid = await ev(st); await shot('dr-' + T + '-drag');
    ok(mid.lift === 0 && mid.sc[0] > 1.01 && mid.tf[0] > H * 1.8, T + ' lifted row grows (×' + mid.sc[0] + ') and follows the pointer (' + mid.tf[0] + 'px)');
    ok(mid.bc && mid.bc !== 'rgba(0, 0, 0, 0)', T + ' lifted row has the accent outline ' + mid.bc);
    ok(Math.abs(mid.tf[1] + H) < 3 && Math.abs(mid.tf[2] + H) < 3 && mid.tf[3] === 0, T + ' rows 2 and 3 slid up one row to make room, row 4 stays ' + JSON.stringify(mid.tf.slice(0, 4)));
    ok(mid.nums.slice(0, 4).join(',') === '3,1,2,4', T + ' numbers already show the new order while dragging ' + mid.nums.slice(0, 4));
    ok(mid.hs, T + ' no sideways scroll while dragging');
    await up(a.x, y); await sleep(160); const land = await ev(`(()=>{const c=${rows}[0];return c?c.classList.contains('dr-drop'):false})()`); await sleep(600);
    const s1 = await ev(st);
    ok(land, T + ' let go → row springs into place (drop animation running)');
    const want = [s0.names[1], s0.names[2], s0.names[0]].concat(s0.names.slice(3));
    ok(JSON.stringify(s1.names) === JSON.stringify(want), T + ' new order saved: ' + s1.names.slice(0, 4).join(' / '));
    ok(s1.nums.join(',') === s1.names.map((_, i) => i + 1).join(',') && s1.tf.every(t => Math.abs(t) <= 1) && s1.lift < 0, T + ' numbers 1..n, every row back at rest');
    ok(s1.next === want[0], T + ' 下一個吃 moves to the new first row (' + s1.next + ')');
    const persisted = await ev(`(()=>{const it=window.__st?window.__st():null;return 1})()`);
    // undo
    await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/復原/.test(b.textContent)&&b.offsetHeight);if(b)b.click();return !!b})()`); await sleep(500);
    const s2 = await ev(st);
    ok(JSON.stringify(s2.names) === JSON.stringify(s0.names), T + ' 復原 puts the old order back');
    // drag back up a row (row 3 → row 1) and a cancelled tiny press doesn't change anything
    const b = await at(2, mob ? '.grip' : '.bc-name'); await down(b.x, b.y); await sleep(40);
    for (let i = 1; i <= 10; i++) { await move(b.x, b.y - H * 2.1 * i / 10); await sleep(24); }
    await sleep(300); await up(b.x, b.y - H * 2.1); await sleep(800);
    const s3 = await ev(st);
    ok(s3.names[0] === s0.names[2] && s3.names[1] === s0.names[0] && s3.names[2] === s0.names[1], T + ' drag row 3 up to the top → ' + s3.names.slice(0, 3).join(' / '));
    if (!mob) { const c = await at(1, '.bc-name'); await down(c.x, c.y); await up(c.x, c.y); await sleep(500); const s4 = await ev(st); ok(JSON.stringify(s4.names) === JSON.stringify(s3.names), T + ' a plain click does not reorder'); await ev(`document.querySelector('.dx-wrap .dx-x, .sheet-x, [data-act="close"]')?.click();1`); }
    else { ok(await ev(`getComputedStyle(${rows}[0]).touchAction`) === 'pan-y', T + ' the rest of the row still scrolls the page with a finger'); }
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
