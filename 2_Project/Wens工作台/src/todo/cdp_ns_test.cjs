// 12/5 Sliding Nav Highlight: mouse hover moves the capsule (0.4s, slight overshoot) and flips the hovered icon to the contrast colour,
// leaving the bar sends it back to the current page; switching tabs adds no history step (edge swipe can't go "back" a tab);
// html/body have overscroll-behavior-x:none. 390 wide, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const mouse = (type, x, y) => send('Input.dispatchMouseEvent', {type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1});
const iconAt = p => ev(`(()=>{const r=document.querySelector('.tabbar a[data-p="${p}"]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
const st = `(()=>{const n=document.querySelector('.tabbar'),th=n.querySelector('.thumb'),tr=th.getBoundingClientRect(),as=[...n.querySelectorAll('a[data-p]')];
  const on=as.find(a=>{const r=a.getBoundingClientRect();return Math.abs(r.left-tr.left)<1.5&&Math.abs(r.width-tr.width)<1.5});
  const col=a=>getComputedStyle(a).color, cs=getComputedStyle(th);
  return {on:on&&on.dataset.p,cur:(n.querySelector('a[aria-current="page"]')||{dataset:{}}).dataset.p,hot:(n.querySelector('a.ns-hot')||{dataset:{}}).dataset.p||'',
    col:Object.fromEntries(as.map(a=>[a.dataset.p,col(a)])),sheet:getComputedStyle(document.documentElement).getPropertyValue('--sheet').trim(),
    bg:cs.backgroundColor,tf:cs.transitionDuration+' '+cs.transitionTimingFunction,len:history.length,ox:getComputedStyle(document.documentElement).overscrollBehaviorX+'/'+getComputedStyle(document.body).overscrollBehaviorX}})()`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  await send('Emulation.setTouchEmulationEnabled', {enabled: false});
  for (const th of ['light', 'dark']) {
    const T = '390-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: false});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1500);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`); await sleep(300);
    let s = await ev(st);
    ok(s.on === 'todo' && s.cur === 'todo', T + ' at rest: capsule on 待辦');
    ok(/0\.4s/.test(s.tf) && /cubic-bezier\(0\.2, 0\.9, 0\.3, 1\.1\)/.test(s.tf), T + ' capsule glide 0.4s cubic-bezier(.2,.9,.3,1.1): ' + s.tf);
    ok(s.ox === 'none/none', T + ' html/body overscroll-behavior-x none: ' + s.ox);
    const startLen = s.len;
    // hover 工作日誌 with the mouse
    const out = await iconAt('todo'); const w = await iconAt('worklog');
    await mouse('mouseMoved', out.x, out.y - 120); await sleep(100);
    await mouse('mouseMoved', w.x, w.y); await sleep(60); const mid = await ev(st); await sleep(540); s = await ev(st); await shot('ns-' + T + '-hover');
    ok(mid.on !== 'todo' && mid.on !== 'worklog', T + ' mid-glide the capsule is between items (it slides, not jumps)');
    ok(s.on === 'worklog' && s.hot === 'worklog' && s.cur === 'todo', T + ' hover 工作日誌 → capsule settles on it, page still 待辦 ' + JSON.stringify({on: s.on, hot: s.hot, cur: s.cur}));
    ok(s.col.worklog !== s.col.calendar && s.col.todo === s.col.calendar, T + ' hovered icon in contrast colour, 待辦 back to plain ' + JSON.stringify(s.col));
    // leave the bar
    await mouse('mouseMoved', w.x, w.y - 160); await sleep(600); s = await ev(st);
    ok(s.on === 'todo' && !s.hot && s.col.todo !== s.col.calendar, T + ' leave the bar → capsule back on 待辦, its icon in contrast colour');
    // click 行程日曆, then 麵包貝果: pages open, history doesn't grow
    for (const p of ['calendar', 'bread', 'worklog']) { const c = await iconAt(p); await mouse('mouseMoved', c.x, c.y); await mouse('mousePressed', c.x, c.y); await mouse('mouseReleased', c.x, c.y); await sleep(700); }
    await mouse('mouseMoved', w.x, w.y - 160); await sleep(600); s = await ev(st);
    ok(s.cur === 'worklog' && s.on === 'worklog', T + ' clicks open 行程日曆 → 麵包貝果 → 工作日誌, capsule on it');
    ok(s.len === startLen, T + ' 3 tab switches added no history steps (' + startLen + ' → ' + s.len + ') — swipe back can\'t go to the previous tab');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
