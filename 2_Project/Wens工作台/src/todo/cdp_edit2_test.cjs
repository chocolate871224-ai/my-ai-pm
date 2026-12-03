// Real touch taps (phone) on the to-do panel + reading edit with 說明 + 辣三 → 三明治自己來 migration. Headless Chrome on 9333.
const fs = require('fs'), path = require('path');
const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {};
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function pos(sel, right) { const b = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [${right ? 'r.right-8' : 'r.x+Math.min(r.width/2,40)'},r.y+r.height/2]})()`); if (!b) throw new Error('no element ' + sel); return b; }
async function touch(sel, right) { const [x, y] = await pos(sel, right);
  await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]}); await sleep(60);
  await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(250); }
async function key(k) { const map = {Enter: 13, Escape: 27}; for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', {type, key: k, code: k, windowsVirtualKeyCode: map[k]}); await sleep(150); }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
async function load(hash, width, theme) {
  await send('Emulation.setDeviceMetricsOverride', {width, height: 760, deviceScaleFactor: 2, mobile: width < 500});
  await send('Emulation.setTouchEmulationEnabled', {enabled: width < 500, maxTouchPoints: 5});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + hash}); await sleep(1500);
  await ev(`new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)})`);
  await ev(`(window.__dx(window.__dxData),document.documentElement.setAttribute('data-theme','${theme || 'light'}'),location.hash='${hash}',1)`); await sleep(500);
}
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const out = {}, fail = [];
  const ok = (c, msg) => { if (!c) fail.push(msg); out[msg] = !!c; };
  const sub = `JSON.parse(window.__dx().TD.find(t=>t.id==='tx').sub)`;
  // --- to-do, touch ---
  await load('#todo', 390);
  ok(await ev(`document.documentElement.classList.contains('phone')`), 'phone mode');
  await touch('[data-topen="tx"] .tt-t');
  ok(await ev(`!!document.querySelector('.dx-sh')`), 'touch: panel opens');
  ok(await ev(`document.querySelectorAll('.dx-it .dx-pen').length>5`), 'every item shows ✎');
  await shot('edit2-items-pen');
  await touch('[data-dxedit="1-0"]');
  ok(await ev(`document.activeElement&&document.activeElement.dataset.dxsave==='1-0'`), 'touch item → input focused');
  await ev(`(document.activeElement.select(),1)`); await send('Input.insertText', {text: '半身照（白底）'}); await key('Enter');
  ok(await ev(`${sub}.secs[1].items[0].t==='半身照（白底）'`), 'touch: item saved');
  await touch('[data-dxedit="2-0"]'); await touch('[data-dxsavesm="2-0"]');
  ok(await ev(`document.activeElement&&document.activeElement.dataset.dxsavesm==='2-0'`), 'touch: second line focusable');
  await ev(`(document.activeElement.select(),1)`); await send('Input.insertText', {text: '帶正本'}); await key('Enter');
  ok(await ev(`${sub}.secs[2].items[0].sm==='帶正本'`), 'touch: small line saved');
  await touch('[data-dxedit="title"]'); await ev(`(document.activeElement.select(),1)`); await send('Input.insertText', {text: '三創報到'}); await key('Enter');
  ok(await ev(`window.__dx().TD.find(t=>t.id==='tx').t==='三創報到'`), 'touch: title saved');
  // --- reading edit with 說明 ---
  await load('#reading', 390);
  const rid = await ev(`window.__dx().RD.filter(r=>!r.read)[0].id`);
  const navBefore = await ev(`location.href`);
  await touch(`.rd-row .rd-t`);
  ok(await ev(`!!document.querySelector('[data-rdesc="${rid}"]')`), 'tap row opens edit (not the link)');
  ok((await ev(`location.href`)) === navBefore && (await (await fetch('http://127.0.0.1:9333/json/list')).json()).filter(p => p.type === 'page').length === 1, 'no new tab opened');
  ok(await ev(`(()=>{const a=document.querySelector('.rd-open');return !!a&&a.href.startsWith('http')&&a.target==='_blank'&&a.getBoundingClientRect().height>=32})()`), '打開連結 button there');
  await shot('edit2-reading-open');
  await touch(`[data-rdesc="${rid}"]`); await ev(`(document.activeElement.select(),1)`); await send('Input.insertText', {text: '大衣穿搭影片'}); await key('Enter');
  ok(await ev(`window.__dx().RD.find(r=>r.id==='${rid}').desc==='大衣穿搭影片'`), 'reading 說明 saved');
  ok(await ev(`[...document.querySelectorAll('.rd-d')].some(e=>e.innerText==='大衣穿搭影片')`), 'reading shows new 說明');
  await touch(`[data-redit="${rid}"]`); await ev(`(document.querySelector('[data-rtitle]').focus(),document.querySelector('[data-rtitle]').select(),1)`); await send('Input.insertText', {text: '冬天大衣'}); await touch('[data-rok]');
  ok(await ev(`window.__dx().RD.find(r=>r.id==='${rid}').t==='冬天大衣'`), 'reading title saved via ✓');
  await shot('edit2-reading-done');
  const code = fs.readFileSync(path.join(MOCK, '_phone_audit.js'), 'utf8');
  for (const th of ['light', 'dark']) {
    await load('#reading', 390, th); const id2 = await ev(`window.__dx().RD.filter(r=>!r.read)[0].id`); await touch(`[data-redit="${id2}"]`);
    const r = JSON.parse(await ev(code)); out['audit reading edit ' + th] = r.issues; if (r.issues.length) fail.push('audit reading ' + th);
    await load('#todo', 390, th); await touch('[data-topen="tx"] .tt-t');
    const r2 = JSON.parse(await ev(code)); out['audit todo panel ' + th] = r2.issues; if (r2.issues.length) fail.push('audit todo ' + th);
    if (th === 'dark') await shot('edit2-items-dark');
  }
  // --- 辣三 → 三明治自己來 ---
  await load('#bread', 390);
  const m = await ev(`(()=>{const j=JSON.stringify(window.__exp()).split('三明治自己來').join('辣三');const had=j.indexOf('辣三')>=0;window.__imp(JSON.parse(j));const o=window.__exp(),a=JSON.stringify(o);const B=o.brands||{};return {had, keys:Object.keys(o), left:a.indexOf('辣三'), now:a.indexOf('三明治自己來')>=0, logo:!!(B['三明治自己來']&&B['三明治自己來'].logo), oldLogo:!!B['辣三']}})()`);
  out.migrate = m; ok(m.left < 0 && m.now && m.logo && !m.oldLogo, '辣三 renamed everywhere, logo kept');
  console.log(JSON.stringify(out, null, 1));
  console.log(fail.length ? 'FAILED: ' + fail.join(' | ') : 'all ok');
  ws.close(); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
