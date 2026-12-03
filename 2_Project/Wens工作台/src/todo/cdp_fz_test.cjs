// 12/4 冷凍庫「＋加入」 v2 with her real data (mockups/live-state.json): 1440 / 390 / 320, light + dark
// v2: same size as 「＋訂單」, form pops up centred like the 心得 card (outline), 分類 = picture buttons of the 心得 editor
const fs = require('fs'), path = require('path'); const OUT = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'img');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) return 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 300); return r.result ? r.result.value : r; }
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(r.data, 'base64')); }
const F = '.rv.fz-rv';
const click = sel => ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return false;b.scrollIntoView({block:'nearest'});b.click();return true})()`);
const type = (sel, v) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return false;i.focus();i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
const pressed = i => ev(`(()=>{const b=document.querySelectorAll('${F} .fz-cats')[${i}];return b?[...b.children].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.fzcat.split('|')[1]).join():''})()`);
const FR = `window.__exp().items.filter(i=>i.status==='fridge')`;

(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h, mob, dark] of [[1440, 900, false, false], [1440, 900, false, true], [390, 844, true, false], [390, 844, true, true], [320, 700, true, false]]) {
    const T = '[' + w + (dark ? ' dark' : '') + ']';
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: dark ? 'dark' : 'light'}]});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(400);
    const n0 = await ev(`${FR}.length`);
    // same component as ＋訂單 (compare with one on another column; on the phone show that tab first)
    const look = async sel => ev(`(()=>{const b=document.querySelector('${sel}');if(!b)return null;const s=getComputedStyle(b),q=b.getBoundingClientRect();return {h:Math.round(q.height),fs:s.fontSize,fw:s.fontWeight,pad:s.padding,br:s.borderRadius,bg:s.backgroundColor,bd:s.borderTopColor+' '+s.borderTopWidth,cls:b.className.replace(' fz-add','')}})()`);
    const a = await look('.col.st-fridge [data-fzadd]');
    if (mob) { await ev(`(()=>{const t=[...document.querySelectorAll('button')].find(x=>x.offsetHeight&&/製作中/.test(x.textContent)&&x.getBoundingClientRect().top>300);if(t)t.click();return 1})()`); await sleep(400); }
    const o = await look('.col.st-making [data-neword]');
    ok(a && o && JSON.stringify(a) === JSON.stringify(o), T + ' 「＋加入」 looks exactly like 「＋訂單」 ' + JSON.stringify([a, o]));
    ok(await ev(`(document.querySelector('[data-fzadd]')||{}).textContent`) === '＋加入', T + ' same text pattern as ＋訂單');
    if (mob) { await ev(`(()=>{const t=[...document.querySelectorAll('button')].find(x=>x.offsetHeight&&/冷凍庫/.test(x.textContent)&&x.getBoundingClientRect().top>300);if(t)t.click();return 1})()`); await sleep(400);
      const hit = await ev(`(()=>{const b=document.querySelector('[data-fzadd]');const q=b.getBoundingClientRect();const e=document.elementFromPoint(q.left+q.width/2,q.top-4);return !!(e&&e.closest('[data-fzadd]'))})()`);
      ok(hit, T + ' tap area reaches a bit beyond the button'); }
    await ev(`(()=>{document.querySelector('.col.st-fridge .col-h').scrollIntoView({block:'center'});return 1})()`); await sleep(200);
    if (w === 1440 && !dark) await shot('fz2-btn-1440');
    ok(await click('[data-fzadd]'), T + ' tap 加入'); await sleep(500);
    const card = await ev(`(()=>{const c=document.querySelector('${F}');if(!c)return null;const q=c.getBoundingClientRect(),s=getComputedStyle(c);return {cx:Math.round(q.left+q.width/2),cy:Math.round(q.top+q.height/2),w:Math.round(q.width),bw:s.borderTopWidth,bc:s.borderTopColor,drawer:!!document.querySelector('.drawer')}})()`);
    ok(card && Math.abs(card.cx - w / 2) <= 1 && Math.abs(card.cy - h / 2) <= 1 && !card.drawer, T + ' form pops up in the middle (not the side drawer) ' + JSON.stringify(card));
    ok(card && card.bw === '1px' && card.bc !== 'rgba(0, 0, 0, 0)', T + ' card has an outline');
    ok(await ev(`document.querySelectorAll('${F} .fz-cats .nb-pi').length`) === 4 && await ev(`!/[🥯🧀🍞]/u.test(document.querySelector('${F} .fz-cats').textContent)`), T + ' 分類 uses the picture buttons of the 心得 editor');
    ok(await pressed(0) === 'filled', T + ' default 分類 = 夾餡 (most in her freezer)');
    ok(await ev(`document.querySelector('${F} [data-fzhome][aria-pressed="true"]').dataset.fzhome`) === await ev(`document.querySelector('.col.st-fridge [data-home][aria-pressed="true"]').dataset.home`), T + ' 放哪 = the freezer on screen');
    ok(await ev(`document.activeElement&&document.activeElement.dataset.fzk==='name'`), T + ' cursor starts in 品名');
    await click('[data-fzsave]'); await sleep(300);
    ok(/至少填一個品名/.test(await ev(`(document.querySelector('.fz-err')||{}).textContent||''`)) && await ev(`${FR}.length`) === n0, T + ' empty name: asks for a name, adds nothing');
    await type(F + ' [data-fzk="name"]', '原味空貝'); await sleep(100);
    ok(await pressed(0) === 'plain', T + ' typing 空貝 guesses 空貝');
    await type(F + ' [data-fzk="name"]', '包種茶'); await sleep(100);
    ok(await pressed(0) === 'filled', T + ' a name she already has takes its 分類');
    await click(F + ' [data-fzcat="0|slice"]'); await type(F + ' [data-fzk="name"]', '包種茶 '); await sleep(100);
    ok(await pressed(0) === 'slice', T + ' once she picks a 分類, typing does not change it');
    await type(F + ' [data-fzk="brand"]', '甜麵匠 https://example.com/x'); await type(F + ' [data-fzk="qty"]', '1.5');
    await click(F + ' [data-fzhome="高雄"]');
    await click('[data-fzmore]'); await sleep(300);
    ok(await ev(`document.querySelectorAll('${F} .fz-row').length`) === 2 && await ev(`document.querySelector('${F} [data-fzk="name"]').value`) === '包種茶 ' && await ev(`document.querySelector('${F} [data-fzhome][aria-pressed="true"]').dataset.fzhome`) === '高雄', T + ' 再加一樣 keeps what was typed');
    ok(await ev(`document.activeElement&&document.activeElement.dataset.fzr==='1'`), T + ' focus moves to the new row');
    if (w === 390 && !dark) await shot('fz2-form-390-2rows');
    await type(F + ' [data-fzr="1"][data-fzk="name"]', '刪掉這個'); await click('[data-fzdrop="1"]'); await sleep(300);
    ok(await ev(`document.querySelectorAll('${F} .fz-row').length`) === 1, T + ' 移除 works');
    await ev(`(()=>{document.querySelector('${F}').scrollTop=0;return 1})()`);
    await shot('fz2-form-' + w + (dark ? '-dark' : ''));
    const nar = await ev(`(()=>{const f=document.querySelector('${F}'),fr=f.getBoundingClientRect();const bad=[...f.querySelectorAll('button,input,h3,span')].filter(x=>x.offsetWidth&&getComputedStyle(x).visibility!=='hidden').filter(x=>{const q=x.getBoundingClientRect();return q.right>fr.right+1||q.left<fr.left-1||(x.textContent.trim().length>1&&q.height>q.width*2.2&&q.width<40)});return bad.map(x=>x.tagName+':'+x.textContent.trim().slice(0,6))})()`);
    ok(nar.length === 0, T + ' nothing cut off or squeezed ' + JSON.stringify(nar));
    ok(await ev(`(()=>{const f=document.querySelector('${F} .rv-foot').getBoundingClientRect(),c=document.querySelector('${F}').getBoundingClientRect();return f.bottom<=c.bottom+1&&f.top>c.top})()`), T + ' 放進冷凍庫 button visible without scrolling');
    await ev(`(()=>{const i=document.querySelector('${F} [data-fzk="name"]');i.focus();i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(500);
    const it = await ev(`${FR}.filter(i=>i.name==='包種茶').sort((a,b)=>a.id<b.id?1:-1).find(i=>i.home==='高雄'&&i.qty===1.5)`);
    ok(it && it.cat === 'slice' && it.brand === '甜麵匠' && !it.order && it.added === await ev(`(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()`), T + ' Enter saves: 高雄, 1.5, 酸種片, shop cleaned, no order, added today');
    ok(await ev(`${FR}.length`) === n0 + 1 && !await ev(`!!document.querySelector('${F}')`), T + ' one item added, card closed');
    ok(await ev(`document.querySelector('.col.st-fridge [data-home][aria-pressed="true"]').dataset.home`) === '高雄', T + ' freezer switches to 高雄 to show it');
    ok(/放進高雄冷凍庫了/.test(await ev(`(document.querySelector('.toast')||{}).textContent||''`)), T + ' toast says where it went');
    await click('.toast [data-undo]'); await sleep(400);
    ok(await ev(`${FR}.length`) === n0, T + ' 復原 takes it back out');
    // ✕, 取消, backdrop and Esc all close; 進貨單 is untouched
    for (const how of ['[data-fzx].nr-ic', '.rv-foot [data-fzx]', '.fx-scrim[data-fzx]', 'ESC']) {
      await click('[data-fzadd]'); await sleep(300);
      if (how === 'ESC') await ev(`(()=>{document.querySelector('${F} input').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 1})()`); else await click(how);
      await sleep(250); ok(!await ev(`!!document.querySelector('${F}')`), T + ' closes with ' + how);
    }
    await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetHeight&&/進貨單/.test(x.textContent));b.click();return 1})()`); await sleep(400);
    ok(await ev(`!!document.querySelector('#inForm')`), T + ' 進貨單 still opens its own form');
    await ev(`(()=>{const x=document.querySelector('[data-act="form"].icon-x');if(x)x.click();return 1})()`); await sleep(200);
    // 心得 card has the outline too
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(400);
    await ev(`(()=>{const r=[...document.querySelectorAll('.nl-e[data-review]')].find(r=>r.offsetHeight&&/包種茶/.test(r.textContent));r.scrollIntoView({block:'center'});r.querySelector('.nl-t').click();return 1})()`); await sleep(500);
    const nb = await ev(`(()=>{const c=document.querySelector('.rv.nr');if(!c)return null;const s=getComputedStyle(c);return [s.borderTopWidth,s.borderTopColor]})()`);
    ok(nb && nb[0] === '1px' && nb[1] !== 'rgba(0, 0, 0, 0)', T + ' 心得 card has an outline ' + JSON.stringify(nb));
    if (!dark) await shot('fz2-nr-' + w); else if (w === 390) await shot('fz2-nr-390-dark');
  }
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
