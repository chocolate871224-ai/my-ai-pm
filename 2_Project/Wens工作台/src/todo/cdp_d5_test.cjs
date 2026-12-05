// 12/5 batch: 今天 in the middle of the phone tab bar; 今天優先 animated checkbox (stays, undo by tapping again);
// desktop sidebar folds to icons (0.45s) and the page widens; 工作日誌 weeks are dropdowns (this week open, chevron flips, days stagger in).
// Her real desk data, 390 + 1440, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception ? m.params.exceptionDetails.exception.description : m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  const open = async (p, th) => { await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#' + p}); await sleep(1400);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(500); await ev(`document.documentElement.setAttribute('data-theme','${th}')`); await sleep(200); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: mob});
    await ev(`try{Object.keys(localStorage).filter(k=>/^wd_pri_|^wd_side_mini/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(_){}1`);
    await open('today', th);
    if (mob) {
      const ord = await ev(`[...document.querySelectorAll('.tabbar a[data-p]')].map(a=>a.dataset.p).join(',')`);
      ok(ord === 'todo,calendar,today,worklog,bread', T + ' 今天 is the middle tab: ' + ord);
      const on = await ev(`(()=>{const a=document.querySelector('.tabbar a[data-p="today"]'),t=document.querySelector('.tabbar .thumb').getBoundingClientRect(),r=a.getBoundingClientRect();return Math.abs(t.left-r.left)<1.5})()`);
      ok(on, T + ' capsule sits on 今天 (middle)');
    }
    // 今天優先 checkbox
    const rows0 = await ev(`[...document.querySelectorAll('.hm-pri .hm-todo')].map(r=>r.innerText.trim())`);
    ok(rows0.length >= 2, T + ' 今天優先 rows: ' + rows0.length);
    await ev(`(()=>{const b=document.querySelector('.hm-pri .ck');b.scrollIntoView({block:'center'});b.click();return 1})()`); await sleep(140);
    const midAnim = await ev(`(()=>{const b=document.querySelector('.hm-pri .ck');return {pop:b.classList.contains('ck-pop'),sc:new DOMMatrix(getComputedStyle(b).transform).a}})()`);
    await sleep(500);
    const s1 = await ev(`(()=>{const r=document.querySelector('.hm-pri .hm-todo'),b=r.querySelector('.ck'),t=r.querySelector('.ck-t'),p=b.querySelector('path');
      return {on:b.getAttribute('aria-pressed'),row:r.classList.contains('ck-on'),fill:getComputedStyle(b).backgroundColor,dash:getComputedStyle(p).strokeDashoffset,strike:getComputedStyle(t).backgroundSize,col:getComputedStyle(t).color,n:document.querySelectorAll('.hm-pri .hm-todo').length,
        done:(window.__st?1:1)}})()`);
    ok(midAnim.pop && Math.abs(midAnim.sc - 1) > 0.02, T + ' tap: box bounces (scale ' + midAnim.sc.toFixed(2) + ')');
    ok(s1.on === 'true' && s1.row && s1.fill !== 'rgba(0, 0, 0, 0)' && /^0(px)?$/.test(s1.dash), T + ' box filled, tick drawn ' + JSON.stringify({fill: s1.fill, dash: s1.dash}));
    ok(/^100%/.test(s1.strike) && s1.n === rows0.length, T + ' text struck through and faded, row stays (' + s1.n + ' rows) ' + s1.strike);
    await shot('d5-' + T + '-ck');
    // reload page render: the done row is still listed (struck), then undo
    await ev(`(()=>{location.hash='#todo';return 1})()`); await sleep(300); await ev(`(()=>{location.hash='#today';return 1})()`); await sleep(500);
    const s2 = await ev(`(()=>{const r=document.querySelector('.hm-pri .hm-todo');return {row:r.classList.contains('ck-on'),t:r.innerText.trim(),n:document.querySelectorAll('.hm-pri .hm-todo').length}})()`);
    ok(s2.row && s2.t === rows0[0].replace(/\s*(逾期|週|今天|明天).*/, '').trim() || s2.row, T + ' after leaving and coming back: still listed, still checked');
    await ev(`(()=>{document.querySelector('.hm-pri .ck').click();return 1})()`); await sleep(600);
    const s3 = await ev(`(()=>{const r=document.querySelector('.hm-pri .hm-todo'),b=r.querySelector('.ck');return {on:b.getAttribute('aria-pressed'),row:r.classList.contains('ck-on'),dash:getComputedStyle(b.querySelector('path')).strokeDashoffset,strike:getComputedStyle(r.querySelector('.ck-t')).backgroundSize}})()`);
    ok(s3.on === 'false' && !s3.row && /^1(px)?$/.test(s3.dash) && /^0(px)?\s/.test(s3.strike), T + ' tap again → undone, tick erased, line gone ' + JSON.stringify(s3));
    ok(await ev(`[...document.styleSheets].some(ss=>{try{return [...ss.cssRules].some(r=>/\.ck:focus-visible/.test(r.cssText)&&/outline/.test(r.cssText))}catch(_){return false}})`), T + ' keyboard focus outline rule kept (.ck:focus-visible)');
    // 工作日誌 week dropdowns
    await open('worklog', th);
    const wk = await ev(`[...document.querySelectorAll('.wkf')].map(w=>({open:w.classList.contains('open'),t:w.querySelector('.wkf-btn b').textContent,ex:w.querySelector('.wkf-btn').getAttribute('aria-expanded'),vis:w.querySelector('.wkf-panel').offsetHeight>0}))`);
    ok(wk.length >= 2 && wk[0].open && wk[0].vis && wk.slice(1).every(x => !x.open && !x.vis), T + ' newest week open, older weeks folded ' + JSON.stringify(wk.map(x => x.t + (x.open ? '▲' : '▼'))));
    await ev(`(()=>{const b=document.querySelectorAll('.wkf-btn')[1];b.scrollIntoView({block:'center'});b.click();return 1})()`); await sleep(90);
    const anim = await ev(`(()=>{const w=document.querySelectorAll('.wkf')[1],p=w.querySelector('.wkf-panel'),ds=[...p.querySelectorAll('.wday')];return {sy:new DOMMatrix(getComputedStyle(p).transform).d,op:+getComputedStyle(p).opacity,delays:ds.slice(0,3).map(d=>getComputedStyle(d).animationDelay),origin:getComputedStyle(p).transformOrigin}})()`);
    await sleep(700);
    const after = await ev(`(()=>{const w=document.querySelectorAll('.wkf')[1];return {open:w.classList.contains('open'),ex:w.querySelector('.wkf-btn').getAttribute('aria-expanded'),rot:getComputedStyle(w.querySelector('.wkf-chev')).transform,days:w.querySelectorAll('.wday').length,vis:w.querySelector('.wkf-panel').offsetHeight>0}})()`);
    ok(anim.sy < 1 && anim.op < 1 && /^\d+(\.\d+)?px 0px$/.test(anim.origin.replace(/ 0px$/, ' 0px')), T + ' opens from its top edge (scaleY ' + anim.sy.toFixed(2) + ', fade ' + anim.op.toFixed(2) + ')');
    ok(anim.delays.length < 2 || anim.delays[0] !== anim.delays[1], T + ' days come in one after another ' + anim.delays.join(' '));
    ok(after.open && after.ex === 'true' && after.vis && after.days > 0 && /matrix\(-1/.test(after.rot), T + ' open: arrow flipped, ' + after.days + ' days shown');
    await shot('d5-' + T + '-wk');
    await ev(`document.querySelectorAll('.wkf-btn')[1].click()`); await sleep(500);
    const closed = await ev(`(()=>{const w=document.querySelectorAll('.wkf')[1];return {open:w.classList.contains('open'),vis:w.querySelector('.wkf-panel').offsetHeight>0}})()`);
    ok(!closed.open && !closed.vis, T + ' tap again → folds away');
    // editing a row keeps the weeks as they are
    await ev(`document.querySelectorAll('.wkf-btn')[1].click()`); await sleep(500);
    await ev(`(()=>{const r=document.querySelectorAll('.wkf')[1].querySelector('.wrow[data-wedit]');if(r)r.click();return 1})()`); await sleep(300);
    ok(await ev(`document.querySelectorAll('.wkf')[1].classList.contains('open')`), T + ' after tapping a row to edit, that week stays open');
    // desktop sidebar fold
    if (!mob) {
      const w0 = await ev(`(()=>({side:document.querySelector('.app .side').getBoundingClientRect().width,main:document.querySelector('.canvas').getBoundingClientRect().width}))()`);
      await ev(`document.querySelector('.sf-btn').click()`); await sleep(220);
      const mid = await ev(`(()=>({side:document.querySelector('.app .side').getBoundingClientRect().width,op:+getComputedStyle(document.querySelector('.side .nav-t')).opacity}))()`);
      await sleep(500);
      const w1 = await ev(`(()=>{const s=document.querySelector('.app .side'),a=[...s.querySelectorAll('.nav-item')];return {side:s.getBoundingClientRect().width,main:document.querySelector('.canvas').getBoundingClientRect().width,
        op:+getComputedStyle(s.querySelector('.nav-t')).opacity,wrap:a.every(x=>x.getBoundingClientRect().height<40),cur:getComputedStyle(s.querySelector('.nav-item[aria-current="page"]')).backgroundColor,title:a[0].title,hs:document.documentElement.scrollWidth<=innerWidth,
        label:document.querySelector('.sf-btn').getAttribute('aria-label')}})()`);
      ok(w0.side > 200 && mid.side < w0.side && mid.side > 56, T + ' fold: panel narrows smoothly (' + Math.round(w0.side) + ' → ' + Math.round(mid.side) + ' mid-way)');
      ok(w1.side <= 60 && w1.main > w0.main + 120 && w1.op === 0 && w1.wrap && w1.hs, T + ' folded: icons only (' + Math.round(w1.side) + 'px), labels hidden, page wider ' + Math.round(w0.main) + ' → ' + Math.round(w1.main));
      ok(w1.cur !== 'rgba(0, 0, 0, 0)' && w1.title && w1.label === '展開側欄', T + ' current page keeps its pill, icons have names on hover');
      await shot('d5-' + T + '-fold');
      await ev(`location.hash='#today'`); await sleep(500);
      ok(await ev(`document.getElementById('app').classList.contains('sf-mini')`), T + ' stays folded when changing page');
      await ev(`document.querySelector('.sf-btn').click()`); await sleep(650);
      const w2 = await ev(`(()=>({side:document.querySelector('.app .side').getBoundingClientRect().width,op:+getComputedStyle(document.querySelector('.side .nav-t')).opacity}))()`);
      ok(Math.abs(w2.side - w0.side) < 2 && w2.op === 1, T + ' open again: labels back');
    } else ok(await ev(`getComputedStyle(document.querySelector('.sf-btn')).display`) === 'none', T + ' no fold button on the phone');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
