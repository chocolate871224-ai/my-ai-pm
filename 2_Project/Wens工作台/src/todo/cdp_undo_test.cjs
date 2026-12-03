// 12/3 every desk delete shows 復原 and 復原 brings it back (to-do, small item, whole panel to-do, reading link/topic, work log, home 不做了);
// a toast that isn't a delete keeps the bagel undo; tapping the photo in an open review shows it large. Phone 390 + desktop 1440.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const STUB = `if(!window.google){const mk=()=>{let ok=()=>{};const o=new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?(f=>{ok=f;return o}):k==='withFailureHandler'?(()=>o):(()=>setTimeout(()=>ok({}),50))});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk()[k]})}}}`;
const SIG = `JSON.stringify({td:window.__dx().TD.map(t=>t.id+':'+(t.sub||'').length),rd:window.__dx().RD.map(r=>r.id+r.t),wl:JSON.stringify(window.__dx().WL).length})`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    const load = async hash => {
      await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#' + hash}); await sleep(1400);
      await ev(`(async()=>{localStorage.setItem('wd_restore_syn','1');localStorage.setItem('wd_restore_syn2','1');${STUB}await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;window.__got(JSON.parse(JSON.stringify({todos:d.todos,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta})));return 1})()`);
      await sleep(500);
    };
    // click a series of selectors (each waits), then check something got removed, 復原 is shown, and 復原 puts everything back
    const trial = async (name, hash, steps) => {
      await load(hash); const before = await ev(SIG);
      for (const s0 of steps) { const s = s0.startsWith('JS:') ? await ev(s0.slice(3)) : s0; const hit = await ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)return 0;b.scrollIntoView({block:'center'});b.click();return 1})()`); if (!hit) { ok(false, tag + ' ' + name + ': no ' + s); return; } await sleep(300); }
      const mid = await ev(SIG), btn = await ev(`!!document.querySelector('.toast [data-undo]')||!![...document.querySelectorAll('[data-undo]')].length`);
      ok(mid !== before && btn, tag + ' ' + name + ': deleted and 復原 shown');
      await shot('undo-' + tag + '-' + name);
      await ev(`document.querySelector('[data-undo]').click()`); await sleep(300);
      ok(await ev(SIG) === before, tag + ' ' + name + ': 復原 brings it all back');
    };
    await trial('todo', 'todo', ['[data-tedit]', '[data-tdel]']);
    await trial('subitem', 'todo', ['[data-topen="tx"]', '[data-dxdel]']);
    await trial('paneltodo', 'todo', [`JS:(()=>{const t=window.__dx().TD.find(t=>!t.done&&!t.mail&&document.querySelector('[data-topen="'+t.id+'"]'));return t?'[data-topen="'+t.id+'"]':'#none'})()`, '[data-dxtdel]']);
    await trial('readlink', 'reading', ['[data-rtopen]', '[data-rtdelit]']);
    await trial('readtopic', 'reading', ['[data-rtopen]', '[data-rtdela]', '[data-rtdel]']);
    await trial('worklog', 'worklog', ['[data-wedit]', '[data-wdel]']);
    // non-delete toasts keep their own behaviour
    await load('todo');
    ok(await ev(`(()=>{document.querySelector('[data-tcat]').click();return !document.querySelector('[data-undo]')})()`), tag + ' a plain action shows no 復原');
    // photo in an open review → large view; closing it leaves the review open
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const st=await fetch('real-state.json').then(r=>r.json());const c=document.createElement('canvas');c.width=600;c.height=450;const g=c.getContext('2d');g.fillStyle='#c98a3c';g.fillRect(0,0,600,450);g.fillStyle='#fff';g.font='80px sans-serif';g.fillText('photo',140,250);st.eaten.find(e=>!e.gift).photo=c.toDataURL('image/jpeg',.8);window.__imp(st);return 1})()`); await sleep(300);
    await ev(`document.querySelector('[data-btab="nb"]').click()`); await sleep(300);
    const has = await ev(`(()=>{const e=document.querySelector('.nl-e.ph');if(!e)return 0;e.click();return 1})()`); await sleep(500);
    if (!has) ok(false, tag + ' no note with a photo in real data');
    else {
      // 12/4: a note with a photo opens to the read view; its photo opens the viewer; ✎ → the editor has 加照片
      const r = await ev(`(()=>{const p=document.querySelector('.rv.nr .nr-pi');if(!p)return {im:0};p.click();const lb=document.querySelector('.nr-vw img');return {im:1,lb:!!lb,w:lb?Math.round(lb.getBoundingClientRect().width):0}})()`);
      ok(r.im && r.lb && r.w > 200, tag + ' tap photo in the note → shown large ' + JSON.stringify(r));
      await sleep(200); await shot('undo-' + tag + '-photo');
      await ev(`document.querySelector('.nr-vx').click()`); await sleep(300);
      ok(await ev(`!document.querySelector('.nr-vw')&&!!document.querySelector('.rv.nr')`), tag + ' closing the photo keeps the note open');
      await ev(`document.querySelector('[data-nr="edit"]').click()`); await sleep(300);
      const cam = await ev(`!!document.querySelector('.rv.nr-edit .nr-add input[type=file]')`);
      ok(cam, tag + ' ✎ → editor can add photos');
    }
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
