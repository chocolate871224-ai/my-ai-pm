// mockup: 「＋ 加入」 on the 冷凍庫 column + a small 加進冷凍庫 sheet, rendered in the real page with her data
const fs = require('fs'), path = require('path'); const OUT = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'img');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) console.log('ERR', JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result ? r.result.value : r; }
async function shot(n, clip) { const r = await send('Page.captureScreenshot', Object.assign({format: 'png'}, clip ? {clip} : {})); fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(r.data, 'base64')); }
const BTN = `(()=>{const h=document.querySelector('.col.st-fridge .col-h');const b=document.createElement('button');b.type='button';b.className='mini addord fz-mock';b.textContent='＋ 加入';
  const cnt=h.querySelector('.cnt');h.insertBefore(b,cnt);b.style.outline='2.5px dashed #e0761a';b.style.outlineOffset='3px';return 1})()`;
const FORM = `(()=>{const f=document.querySelector('#inForm');if(!f)return 'noform';
  const cats=[['🥯','空貝'],['🧀','夾餡'],['🍞','酸種片'],['🥐','其他']];
  f.innerHTML='<div class="drawer-h"><h2><span class="e" aria-hidden="true">🎁</span> 加進冷凍庫</h2><button type="button" class="icon-x" aria-label="關閉">✕</button></div>'+
   '<p style="margin:-4px 0 4px;color:var(--muted);font-size:13px">別人送的、自己買回來的，直接放進冷凍庫，不用建訂單。</p>'+
   '<div class="frow"><input class="full" placeholder="品名" value="" aria-label="品名"><input class="full" list="brandList" placeholder="店家（不知道可以空著）" value="" aria-label="店家">'+
   '<span class="flabel full">分類</span><div class="seg4 full" role="group" style="grid-template-columns:repeat(4,minmax(0,1fr))">'+cats.map((c,i)=>'<button type="button" aria-pressed="'+(i===1)+'"><span class="e">'+c[0]+'</span>'+c[1]+'</button>').join('')+'</div>'+
   '<label><span class="flabel">幾顆</span><input type="number" step="0.5" min="0.5" value="2"></label><label><span class="flabel">放哪</span><select><option selected>台北</option><option>高雄</option></select></label></div>'+
   '<button type="button" class="linkbtn">＋ 再加一樣</button>'+
   '<button type="button" class="btn primary big freeze"><span class="e" aria-hidden="true">🧊</span> 放進冷凍庫</button>';
  return 'ok'})()`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: 'light'}]});
  for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(400);
    await ev(BTN);
    if (mob) { const y = await ev(`(()=>{const h=document.querySelector('.col.st-fridge .col-h');h.scrollIntoView({block:'center'});return 1})()`); await sleep(300); }
    await shot('fz-btn-' + w);
    await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetHeight&&/進貨單/.test(x.textContent));b.click();return 1})()`); await sleep(500);
    console.log(w, await ev(FORM)); await sleep(300);
    await shot('fz-form-' + w);
  }
  process.exit(0);
})();
