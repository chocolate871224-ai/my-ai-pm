// 12/4 心得 prev/next: desktop ‹ › + keys, phone card-deck swipe — with her real data (mockups/live-state.json)
const fs = require('fs'), path = require('path'); const SH = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'img');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; let bad = 0;
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) return 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 300); return r.result ? r.result.value : r; }
function ok(c, m) { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(SH, n + '.png'), Buffer.from(r.data, 'base64')); }
const TTL = `(document.querySelector('.rv.nr .nr-ttl h2')||{}).textContent||''`;
async function touch(x0, y0, x1, y1, end = true) {
  await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: x0, y: y0}]});
  for (let k = 1; k <= 8; k++) { await send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: x0 + (x1 - x0) * k / 8, y: y0 + (y1 - y0) * k / 8}]}); await sleep(30); }
  if (end) { await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(700); }
}
async function load(w, h, mob, dark) {
  await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
  await send('Emulation.setTouchEmulationEnabled', {enabled: mob, maxTouchPoints: mob ? 1 : 0});
  await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: dark ? 'dark' : 'light'}]});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(300);
  await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(400);
  return ev(`(()=>{const rows=[...document.querySelectorAll('.nl-e[data-review]')].filter(r=>r.offsetHeight);return rows.map(r=>r.querySelector('.nl-t').firstChild.textContent)})()`);
}
async function openNote(re) { return ev(`(async()=>{const rows=[...document.querySelectorAll('.nl-e[data-review]')].filter(r=>r.offsetHeight);const r=rows.find(r=>${re}.test(r.textContent));r.scrollIntoView({block:'center'});r.querySelector('.nl-t').click();await new Promise(r=>setTimeout(r,500));return ${TTL}})()`); }
async function key(k) { await send('Input.dispatchKeyEvent', {type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: k === 'ArrowLeft' ? 37 : k === 'ArrowRight' ? 39 : 27}); await send('Input.dispatchKeyEvent', {type: 'keyUp', key: k, code: k}); await sleep(450); }

(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const errs = []; ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description); });

  for (const dark of [false, true]) {
    const T = '[1440 ' + (dark ? 'dark' : 'light') + ']';
    const names = await load(1440, 900, false, dark);
    const filled = await ev(`window.__nvT()`);
    const i = filled.indexOf('包種茶'); ok(i > 0 && i < filled.length - 1, T + ' 包種茶 has neighbours in list order (' + i + '/' + filled.length + ')');
    ok((await openNote('/包種茶/')) === '包種茶', T + ' opens 包種茶');
    const g = await ev(`(()=>{const c=document.querySelector('.rv.nr').getBoundingClientRect();const b=[...document.querySelectorAll('.nv-btn')].map(x=>x.getBoundingClientRect());return {n:b.length,l:b[0]&&b[0].right<c.left,r:b[1]&&b[1].left>c.right,mid:b[0]&&Math.abs(b[0].top+24-innerHeight/2)<2,label:[...document.querySelectorAll('.nv-btn')].map(x=>x.getAttribute('aria-label'))}})()`);
    ok(g.n === 2 && g.l && g.r && g.mid, T + ' two buttons outside the card, vertically centred ' + JSON.stringify(g));
    ok(g.label[1] === '下一篇：' + filled[i + 1] && g.label[0] === '上一篇：' + filled[i - 1], T + ' button names match the list');
    const sc = await ev(`getComputedStyle(document.querySelector('.fx-scrim')).backgroundColor`); ok(dark ? /0, 0, 0, 0.62/.test(sc) : /18, 14, 26, 0.46/.test(sc), T + ' deeper backdrop ' + sc);
    if (!dark) { const b = await ev(`JSON.stringify((()=>{const r=document.querySelector('.nv-r').getBoundingClientRect();return [r.left+24,r.top+24]})())`); const [x, y] = JSON.parse(b);
      await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x, y}); await sleep(300);
      ok(await ev(`getComputedStyle(document.querySelector('.nv-r .nv-tip')).opacity==='1'`), T + ' hover shows the name'); await shot('nv-1440-hover');
      await send('Input.dispatchMouseEvent', {type: 'mousePressed', x, y, button: 'left', clickCount: 1}); await send('Input.dispatchMouseEvent', {type: 'mouseReleased', x, y, button: 'left', clickCount: 1}); await sleep(500);
    } else await ev(`(()=>{document.querySelector('.nv-r').click();return 1})()`), await sleep(500);
    ok((await ev(TTL)) === filled[i + 1], T + ' › goes to ' + filled[i + 1]);
    await key('ArrowLeft'); ok((await ev(TTL)) === '包種茶', T + ' ← comes back');
    await key('ArrowRight'); ok((await ev(TTL)) === filled[i + 1], T + ' → goes forward');
    await key('ArrowLeft');
    // photo viewer keeps ← →
    const hasPh = await ev(`!!document.querySelector('.rv.nr .nr-pi')`);
    if (hasPh) { await ev(`(()=>{document.querySelector('.rv.nr .nr-pi').click();return 1})()`); await sleep(300); await key('ArrowRight');
      ok(await ev(`!!document.querySelector('.nr-vw')`) && (await ev(TTL)) === '包種茶', T + ' → in the photo viewer stays on the photos'); await key('Escape'); }
    // ends of the list
    ok((await openNote(new RegExp(filled[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).toString())) === filled[0] && await ev(`!document.querySelector('.nv-l')&&!!document.querySelector('.nv-r')`), T + ' first note: no ‹');
    await key('ArrowLeft'); ok((await ev(TTL)) === filled[0], T + ' ← on the first note does nothing');
    // ✎ and ✕ still work, arrows in the editor do not move
    await ev(`(()=>{document.querySelector('.rv.nr [data-nr="edit"]').click();return 1})()`); await sleep(400);
    ok(await ev(`!!document.querySelector('.rv.nr-edit')&&!document.querySelector('.nv-btn')`), T + ' ✎ opens the editor without the buttons');
    await ev(`(()=>{const t=document.querySelector('#rvNote');t&&t.focus();return 1})()`); await key('ArrowRight');
    ok(await ev(`!!document.querySelector('.rv.nr-edit')`), T + ' → while editing stays in the editor');
    await ev(`(()=>{fxClose();return 1})()`); await openNote('/包種茶/'); await ev(`(()=>{document.querySelector('.rv.nr [data-fx="close"].nr-ic').click();return 1})()`); await sleep(300);
    ok(await ev(`!document.querySelector('.rv.nr')&&!document.querySelector('.nv-btn')`), T + ' ✕ closes card and buttons');
    if (dark) { await openNote('/包種茶/'); await shot('nv-1440-dark'); }
  }

  for (const dark of [false, true]) {
    const T = '[390 ' + (dark ? 'dark' : 'light') + ']';
    await load(390, 844, true, dark);
    const filled = await ev(`window.__nvT()`);
    const i = filled.indexOf('包種茶');
    await openNote('/包種茶/'); await sleep(300);
    const g = await ev(`(()=>{const c=document.querySelector('.rv.nr').getBoundingClientRect();const b=[...document.querySelectorAll('.nv-back')].map(x=>[x.getBoundingClientRect().bottom,getComputedStyle(x).display]);return {w:c.width,cx:c.left+c.width/2,cy:c.top+c.height/2,h:c.height,b:b,btn:[...document.querySelectorAll('.nv-btn')].filter(x=>x.offsetWidth).length}})()`);
    ok(Math.abs(g.cx - 195) < 1 && Math.abs(g.cy - 422) < 1 && g.w === 318, T + ' card centred and 318 wide ' + JSON.stringify(g));
    ok(g.b.length === 2 && g.b.every(x => x[1] === 'flex' && x[0] > g.cy + g.h / 2 + 4), T + ' two card edges peek below');
    ok(g.btn === 0, T + ' no buttons on the phone');
    if (!dark) await shot('nv-390-rest');
    const txt = JSON.parse(await ev(`JSON.stringify((()=>{const p=document.querySelector('.rv.nr .nr-blk p')||document.querySelector('.rv.nr .nr-ttl');const r=p.getBoundingClientRect();return [r.left+r.width/2,r.top+20]})())`));
    // short swipe springs back
    await touch(txt[0] + 40, txt[1], txt[0] + 10, txt[1]); ok((await ev(TTL)) === '包種茶', T + ' a short swipe springs back');
    // mid-swipe look
    if (!dark) { await touch(txt[0] + 100, txt[1], txt[0] - 60, txt[1] + 6, false); await shot('nv-390-mid');
      ok(await ev(`document.querySelector('.nv-b1').classList.contains('nv-show')&&/${filled[i + 1].slice(0, 4).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/.test(document.querySelector('.nv-b1').textContent)`), T + ' next note rises from the stack while swiping');
      await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(700);
      ok((await ev(TTL)) === filled[i + 1], T + ' swipe left → ' + filled[i + 1]);
    } else { await touch(txt[0] + 100, txt[1], txt[0] - 80, txt[1]); ok((await ev(TTL)) === filled[i + 1], T + ' swipe left → next'); }
    const t2 = JSON.parse(await ev(`JSON.stringify((()=>{const p=document.querySelector('.rv.nr .nr-blk p')||document.querySelector('.rv.nr .nr-ttl');const r=p.getBoundingClientRect();return [r.left+r.width/2,r.top+20]})())`));
    await touch(t2[0] - 100, t2[1], t2[0] + 80, t2[1]); ok((await ev(TTL)) === '包種茶', T + ' swipe right → back to 包種茶');
    // photo strip swipe keeps the note
    const ps = await ev(`(()=>{const s=document.querySelector('.rv.nr .nr-strip');if(!s)return null;const r=s.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
    if (ps) { await touch(ps[0] + 60, ps[1], ps[0] - 80, ps[1]); ok((await ev(TTL)) === '包種茶', T + ' a swipe on the photos does not change the note'); }
    // vertical drag does not change the note
    await touch(txt[0], txt[1] + 60, txt[0] + 10, txt[1] - 60); ok((await ev(TTL)) === '包種茶', T + ' scrolling up/down does not change the note');
    // first note: swipe right only bounces
    await ev(`(()=>{fxClose();return 1})()`); await openNote(new RegExp(filled[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).toString());
    const t3 = JSON.parse(await ev(`JSON.stringify((()=>{const p=document.querySelector('.rv.nr .nr-ttl');const r=p.getBoundingClientRect();return [r.left+r.width/2,r.top+12]})())`));
    await touch(t3[0] - 100, t3[1], t3[0] + 100, t3[1]); ok((await ev(TTL)) === filled[0], T + ' first note: swiping right only bounces');
    ok(await ev(`(()=>{const c=document.querySelector('.rv.nr').getBoundingClientRect();return Math.abs(c.left+c.width/2-195)<1})()`), T + ' card back in the centre after the bounce');
    // tapping ✎ right after opening still works (no swallowed tap)
    await ev(`(()=>{document.querySelector('.rv.nr [data-nr="edit"]').click();return 1})()`); await sleep(400);
    ok(await ev(`!!document.querySelector('.rv.nr-edit')`), T + ' ✎ still opens the editor');
    await ev(`(()=>{fxClose();return 1})()`);
    if (dark) { await openNote('/包種茶/'); await sleep(300); await shot('nv-390-dark'); }
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
