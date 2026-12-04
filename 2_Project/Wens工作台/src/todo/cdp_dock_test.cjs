// 12/3 phone tab bar press-and-slide magnify: tap still switches pages; slide grows icons ≤1.3×, shows the name, opens the page under the finger;
// everything settles back to 40px with the dark circle on the right icon. Real touch events, 390 + 320 wide, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const touch = (type, x, y) => send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y}]});
const iconAt = p => ev(`(()=>{const r=document.querySelector('.tabbar a[data-p="${p}"]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
const state = `(()=>{const n=document.querySelector('.tabbar'),as=[...n.querySelectorAll('a[data-p]')],th=n.querySelector('.thumb').getBoundingClientRect(),ca=n.querySelector('a[aria-current="page"]'),cr=ca?ca.getBoundingClientRect():null;
  return {page:location.hash.slice(1)||'',cur:ca&&ca.dataset.p,w:as.map(a=>Math.round(a.getBoundingClientRect().width)),dk:n.classList.contains('dk'),
    thumbOn:cr?Math.abs(th.left-cr.left)<1.5&&Math.abs(th.width-cr.width)<1.5:false,tip:(n.querySelector('.dk-tip.show')||{}).textContent||'',hot:(n.querySelector('a.ns-hot')||{dataset:{}}).dataset.p||'',circleOn:(as.find(a=>{const r=a.getBoundingClientRect();return Math.abs(r.left+r.width/2-(th.left+th.width/2))<6})||{dataset:{}}).dataset.p,
    inScreen:n.getBoundingClientRect().left>=0&&n.getBoundingClientRect().right<=innerWidth,hs:document.documentElement.scrollWidth<=innerWidth}})()`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  await send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  for (const [w, tag] of [[390, '390'], [320, '320']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: 844, deviceScaleFactor: 2, mobile: true});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1500);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`); await sleep(300);
    let s = await ev(state);
    ok(s.cur === 'todo' && s.w.every(x => x === 40) && s.thumbOn && !s.dk, T + ' at rest: 5 icons 40px, circle on 待辦 ' + JSON.stringify(s));
    // plain tap
    let c = await iconAt('calendar'); await touch('touchStart', c.x, c.y); await sleep(60); await touch('touchEnd'); await sleep(900);
    s = await ev(state);
    ok(s.cur === 'calendar' && s.w.every(x => x === 40) && s.thumbOn && !s.dk, T + ' tap 行程日曆 → opens it, circle follows, sizes back ' + JSON.stringify(s));
    // press on 行程日曆, slide to 麵包貝果 slowly
    c = await iconAt('calendar'); const e = await iconAt('bread'); await touch('touchStart', c.x, c.y); await sleep(80);
    let peak = 0, mid = null;
    for (let i = 1; i <= 12; i++) { const x = c.x + (e.x - c.x) * i / 12; await touch('touchMove', x, c.y); await sleep(40); const m = await ev(state); peak = Math.max(peak, ...m.w); if (i === 6) mid = m; }
    await sleep(250); const atEnd = await ev(state); await shot('dock-' + T + '-slide');
    ok(peak === 40, T + ' slide: icons stay 40px, no growing (peak ' + peak + 'px)');
    ok(mid && mid.hot === 'worklog' && atEnd.circleOn === 'bread', T + ' capsule heads for the item under the finger (0.4s glide): ' + (mid && mid.hot) + ' → ' + atEnd.circleOn);
    ok(mid && mid.tip === '工作日誌' && atEnd.tip === '麵包貝果', T + ' name above the finger: ' + (mid && mid.tip) + ' → ' + atEnd.tip);
    ok(atEnd.inScreen && atEnd.hs, T + ' bar stays on screen, no sideways scroll ' + JSON.stringify(atEnd.w));
    await touch('touchEnd'); await sleep(1100);
    s = await ev(state);
    ok(s.cur === 'bread' && s.page === 'bread' && s.w.every(x => x === 40) && s.thumbOn && !s.dk && !s.tip, T + ' let go on 麵包貝果 → opens it, all back to rest ' + JSON.stringify(s));
    // slide but come back and let go on the page you're on: stays, nothing breaks
    c = await iconAt('bread'); const t2 = await iconAt('worklog'); await touch('touchStart', c.x, c.y);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', c.x + (t2.x - c.x) * i / 6, c.y); await sleep(30); }
    for (let i = 5; i >= 0; i--) { await touch('touchMove', c.x + (t2.x - c.x) * i / 6, c.y); await sleep(30); }
    await touch('touchEnd'); await sleep(1100); s = await ev(state);
    ok(s.cur === 'bread' && s.w.every(x => x === 40) && s.thumbOn, T + ' slide out and back → stays on 麵包貝果 ' + JSON.stringify(s));
    // page itself still scrolls by finger outside the bar
    ok(await ev(`getComputedStyle(document.querySelector('.canvas')||document.body).touchAction!=='none'`), T + ' page area still scrolls');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
