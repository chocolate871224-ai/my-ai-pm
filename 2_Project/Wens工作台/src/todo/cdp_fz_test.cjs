// 12/4 冷凍庫「＋ 加入」 with her real data (mockups/live-state.json): 1440 / 390 / 320, light + dark
const fs = require('fs'), path = require('path'); const OUT = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'img');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) return 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 300); return r.result ? r.result.value : r; }
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(r.data, 'base64')); }
const click = sel => ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return false;b.scrollIntoView({block:'center'});b.click();return true})()`);
const type = (sel, v) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return false;i.focus();i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
const pressed = i => ev(`(()=>{const b=document.querySelectorAll('#fzForm .fz-cats')[${i}];return b?[...b.children].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.fzcat.split('|')[1]).join():''})()`);
const FR = `window.__exp().items.filter(i=>i.status==='fridge')`;

(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h, mob, dark] of [[1440, 900, false, false], [390, 844, true, false], [390, 844, true, true], [320, 700, true, false]]) {
    const T = '[' + w + (dark ? ' dark' : '') + ']';
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: dark ? 'dark' : 'light'}]});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(400);
    const n0 = await ev(`${FR}.length`);
    const g = await ev(`(()=>{const h=document.querySelector('.col.st-fridge .col-h'),b=h&&h.querySelector('[data-fzadd]');if(!b)return null;const q=b.getBoundingClientRect(),hr=h.getBoundingClientRect();
      const others=[...h.children].filter(x=>x!==b&&x.offsetWidth).map(x=>x.getBoundingClientRect());const hit=others.some(o=>!(o.right<=q.left||o.left>=q.right||o.bottom<=q.top||o.top>=q.bottom));
      return {w:q.width,h:q.height,in:q.left>=hr.left-1&&q.right<=hr.right+1,hit:hit,one:b.textContent==='＋ 加入'&&getComputedStyle(b).whiteSpace==='nowrap',n:h.querySelectorAll('[data-fzadd]').length}})()`);
    ok(g && g.n === 1 && g.in && !g.hit && g.one && g.h >= (mob ? 36 : 24), T + ' 「＋ 加入」 on the freezer header, not overlapping ' + JSON.stringify(g));
    await ev(`(()=>{document.querySelector('.col.st-fridge .col-h').scrollIntoView({block:'center'});return 1})()`); await sleep(200);
    if (w === 390 && !dark) await shot('fz-live-btn-390');
    ok(await click('[data-fzadd]'), T + ' tap 加入'); await sleep(400);
    ok(await ev(`!!document.querySelector('.drawer #fzForm')`), T + ' the 加進冷凍庫 sheet opens');
    ok(await pressed(0) === 'filled', T + ' default 分類 = 夾餡 (most in her freezer)');
    ok(await ev(`document.querySelector('#fzForm [data-fzhome]').value`) === await ev(`document.querySelector('.col.st-fridge [data-home][aria-pressed="true"]').dataset.home`), T + ' 放哪 = the freezer on screen');
    await click('[data-fzsave]'); await sleep(300);
    ok(/至少填一個品名/.test(await ev(`(document.querySelector('.fz-err')||{}).textContent||''`)) && await ev(`${FR}.length`) === n0, T + ' empty name: asks for a name, adds nothing');
    await type('#fzForm [data-fzk="name"]', '原味空貝'); await sleep(100);
    ok(await pressed(0) === 'plain', T + ' typing 空貝 guesses 空貝');
    await type('#fzForm [data-fzk="name"]', '包種茶'); await sleep(100);
    ok(await pressed(0) === 'filled', T + ' a name she already has takes its 分類');
    await click('#fzForm [data-fzcat="0|slice"]'); await type('#fzForm [data-fzk="name"]', '包種茶 '); await sleep(100);
    ok(await pressed(0) === 'slice', T + ' once she picks a 分類, typing does not change it');
    await type('#fzForm [data-fzk="brand"]', '甜麵匠 https://example.com/x'); await type('#fzForm [data-fzk="qty"]', '1.5');
    await ev(`(()=>{const s=document.querySelector('#fzForm [data-fzhome]');s.value='高雄';return 1})()`);
    await click('[data-fzmore]'); await sleep(300);
    ok(await ev(`document.querySelectorAll('#fzForm .fz-row').length`) === 2 && await ev(`document.querySelector('#fzForm [data-fzk="name"]').value`) === '包種茶 ' && await ev(`document.querySelector('#fzForm [data-fzhome]').value`) === '高雄', T + ' 再加一樣 keeps what was typed');
    ok(await ev(`document.activeElement&&document.activeElement.dataset.fzr==='1'`), T + ' focus moves to the new row');
    await type('#fzForm [data-fzr="1"][data-fzk="name"]', '刪掉這個'); await click('[data-fzdrop="1"]'); await sleep(300);
    ok(await ev(`document.querySelectorAll('#fzForm .fz-row').length`) === 1, T + ' 移除這樣 works');
    if (w === 390 && !dark) await shot('fz-live-form-390');
    if (dark) await shot('fz-live-form-390-dark');
    const nar = await ev(`(()=>{const f=document.querySelector('#fzForm');const bad=[...f.querySelectorAll('button,input,select,label,span')].filter(x=>x.offsetWidth&&(x.getBoundingClientRect().right>innerWidth+1||(x.textContent.trim().length>1&&x.offsetHeight>x.offsetWidth*2.2&&x.offsetWidth<40)));return bad.map(x=>x.tagName+':'+x.textContent.trim().slice(0,6))})()`);
    ok(nar.length === 0, T + ' nothing cut off or squeezed ' + JSON.stringify(nar));
    await ev(`(()=>{const i=document.querySelector('#fzForm [data-fzk="name"]');i.focus();i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(500);
    const it = await ev(`${FR}.filter(i=>i.name==='包種茶').sort((a,b)=>a.id<b.id?1:-1).find(i=>i.home==='高雄'&&i.qty===1.5)`);
    ok(it && it.cat === 'slice' && it.brand === '甜麵匠' && !it.order && it.added === await ev(`(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()`), T + ' Enter saves: 高雄, 1.5, 酸種片, shop cleaned, no order, added today ' + JSON.stringify(it && {cat: it.cat, brand: it.brand, order: it.order, added: it.added}));
    ok(await ev(`${FR}.length`) === n0 + 1 && !await ev(`!!document.querySelector('#fzForm')`), T + ' one item added, sheet closed');
    ok(await ev(`document.querySelector('.col.st-fridge [data-home][aria-pressed="true"]').dataset.home`) === '高雄', T + ' freezer switches to 高雄 to show it');
    ok(/放進高雄冷凍庫了/.test(await ev(`(document.querySelector('.toast')||{}).textContent||''`)), T + ' toast says where it went');
    if (w === 1440) await shot('fz-live-after-1440');
    // undo
    await click('.toast [data-undo]'); await sleep(400);
    ok(await ev(`${FR}.length`) === n0, T + ' 復原 takes it back out');
    // ✕ then 進貨單 is the normal form again
    await click('[data-fzadd]'); await sleep(300); await click('#fzForm [data-act="form"]'); await sleep(300);
    ok(!await ev(`!!document.querySelector('.drawer')`), T + ' ✕ closes the sheet');
    await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetHeight&&/進貨單/.test(x.textContent));b.click();return 1})()`); await sleep(400);
    ok(await ev(`!!document.querySelector('#inForm')&&!document.querySelector('#fzForm')`), T + ' 進貨單 still opens the normal form');
  }
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
