// 12/4 心得 read view: filled note opens to read (photos strip, meta + small ✎ ✕, name + 回購, small stars, 加熱方式 / 心得 with subheadings, full text);
// photo viewer swipes; ✎ opens the editor with 加熱方式 + several photos + growing note box; save keeps them; an empty note opens the editor. 390 + 1440, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
async function tap(sel, mob) { const r = await ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.offsetHeight);if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`); if (!r) return 0;
  if (mob) { await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: r[0], y: r[1]}]}); await sleep(50); await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); }
  else for (const t of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type: t, x: r[0], y: r[1], button: 'left', clickCount: 1});
  await sleep(350); return 1; }
const svg = (a, b) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="${a}"/><circle cx="200" cy="150" r="90" fill="${b}"/></svg>`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  const P1 = svg('#d9b98a', '#b8874f'), P2 = svg('#c9d6a8', '#8fa45e');
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Emulation.setTouchEmulationEnabled', {enabled: mob, maxTouchPoints: mob ? 5 : 1});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());const e=s.eaten.find(x=>x.n==='濃鐵觀音空貝');
      e.note='茶味很濃，一咬下去就是鐵觀音的焙火香，回甘很明顯。外皮烤過之後很脆，裡面還是有嚼勁，不會乾。單吃就很好吃，抹奶油乳酪會更順。下次想試試看抹花生醬，應該也很搭。';
      e.photo=${JSON.stringify(P1)};e.photo2=${JSON.stringify(P2)};e.heat='噴水後氣炸鍋 160 度 4 分鐘';e.r=4.5;e.rebuy='會想補貨';
      s.eaten.push({d:'12/1',n:'空白測試貝果',b:'ICF',per:1,r:0,note:'',cat:'plain'});
      window.__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(300);
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(400);
    const idx = await ev(`window.__exp().eaten.findIndex(x=>x.n==='濃鐵觀音空貝')`);
    await tap(`.nl-e[data-review="${idx}"] .nl-t`, mob);
    const rd = await ev(`(()=>{const r=document.querySelector('.rv.nr');if(!r)return null;const q=s=>r.querySelector(s);const ps=[...r.querySelectorAll('.nr-blk')];
      const ic=[...r.querySelectorAll('.nr-ic')].map(b=>Math.round(b.getBoundingClientRect().width));
      const order=[...r.children].map(c=>c.className.split(' ')[0]);
      return {order,meta:q('.nr-meta').textContent,ttl:q('.nr-ttl h2').textContent,rb:(q('.nr-ttl .nl-tag')||{}).textContent,stars:!!q('.nr-rate .nb-stars'),starPx:parseFloat(getComputedStyle(q('.nr-rate .nb-stars')).fontSize),
        heads:ps.map(p=>p.querySelector('h3').textContent),full:ps.every(p=>{const t=p.querySelector('p');return t.scrollHeight<=t.clientHeight+1}),ph:r.querySelectorAll('.nr-pi').length,ic,
        big:r.querySelectorAll('.rv-foot,.pill').length,inView:r.getBoundingClientRect().right<=innerWidth+1}})()`);
    ok(rd && rd.order.join() === 'nr-sw,nr-top,nr-ttl,nr-rate,nr-blk,nr-blk', T + ' read view order: photos, meta+icons, name, stars, 加熱方式, 心得 ' + JSON.stringify(rd && rd.order));
    ok(rd && /ICF/.test(rd.meta) && /11\/24/.test(rd.meta) && rd.ttl === '濃鐵觀音空貝' && rd.rb === '會想補貨', T + ' meta + name + 回購 right of name ' + JSON.stringify(rd && [rd.meta, rd.ttl, rd.rb]));
    ok(rd && rd.heads.join() === '加熱方式,心得' && rd.full, T + ' subheadings 加熱方式 / 心得, full text shown');
    ok(rd && rd.stars && rd.starPx <= 17 && rd.ph === 2 && rd.ic.every(x => x <= 36) && rd.big === 0 && rd.inView, T + ' small stars, 2 photos, small ✎ ✕, no big buttons ' + JSON.stringify(rd && [rd.starPx, rd.ic]));
    await shot('nr-' + T + '-read');
    // viewer
    await tap('.nr-pi[data-nrph="0"]', mob);
    let vw = await ev(`(()=>{const v=document.querySelector('.nr-vw');return v?{n:v.querySelectorAll('.nr-slide').length,on:[...v.querySelectorAll('.nr-dots i')].findIndex(i=>i.classList.contains('on'))}:null})()`);
    ok(vw && vw.n === 2 && vw.on === 0, T + ' tap photo → viewer with both photos ' + JSON.stringify(vw));
    if (mob) {
      await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 320, y: 420}]});
      for (let x = 300; x >= 80; x -= 40) { await send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x, y: 425}]}); await sleep(16); }
      await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(400);
    } else { await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))`); await sleep(350); }
    vw = await ev(`(()=>{const v=document.querySelector('.nr-vw');return v?[...v.querySelectorAll('.nr-dots i')].findIndex(i=>i.classList.contains('on')):-9})()`);
    ok(vw === 1, T + (mob ? ' swipe left' : ' → key') + ' shows photo 2 ' + vw);
    await shot('nr-' + T + '-viewer');
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await sleep(200);
    ok(await ev(`!document.querySelector('.nr-vw')&&!!document.querySelector('.rv.nr')`), T + ' Esc closes the viewer, read view still open');
    // edit
    await tap('[data-nr="edit"]', mob);
    const ed = await ev(`(()=>{const r=document.querySelector('.rv.nr-edit');if(!r)return null;const ta=r.querySelector('#rvNote');return {heat:r.querySelector('#rvHeat').value,ph:r.querySelectorAll('.nr-et').length,add:!!r.querySelector('.nr-add input[multiple]'),grow:ta.clientHeight+2>=ta.scrollHeight,cam:!!r.querySelector('.rv-cam')}})()`);
    ok(ed && ed.heat === '噴水後氣炸鍋 160 度 4 分鐘' && ed.ph === 2 && ed.add && ed.grow && !ed.cam, T + ' ✎ → editor: 加熱方式, 2 photos, add-many, note box fits text ' + JSON.stringify(ed));
    await shot('nr-' + T + '-edit');
    await ev(`(()=>{const i=document.querySelector('#rvHeat');i.value='烤箱 180 度 5 分鐘';return 1})()`);
    await tap('[data-nrdel="1"]', mob);
    await tap('[data-fx="save"]', mob); await sleep(200);
    const sv = await ev(`(()=>{const e=window.__exp().eaten.find(x=>x.n==='濃鐵觀音空貝');return {heat:e.heat,p1:!!e.photo,p2:e.photo2||''}})()`);
    ok(sv.heat === '烤箱 180 度 5 分鐘' && sv.p1 && !sv.p2, T + ' save keeps 加熱方式 + removes the deleted photo ' + JSON.stringify(sv));
    // empty note opens the editor straight away
    const ei = await ev(`window.__exp().eaten.findIndex(x=>x.n==='空白測試貝果')`);
    await ev(`(()=>{const r=document.querySelector('.nl-e[data-review="${ei}"]');if(r)r.scrollIntoView({block:'center'});return 1})()`);
    await tap(`.nl-e[data-review="${ei}"] .nl-t`, mob);
    ok(await ev(`!!document.querySelector('.rv.nr-edit')&&!document.querySelector('.rv.nr')`), T + ' empty note opens the editor');
    await ev(`(()=>{const b=document.querySelector('[data-fx="close"]');if(b)b.click();return 1})()`);
    ok(await ev(`document.documentElement.scrollWidth<=innerWidth`), T + ' no sideways scroll');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
