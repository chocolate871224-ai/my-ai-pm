// Drives a headless Chrome (port 9333) through the preview: real taps + typing on the to-do panel. Screenshots to mockups/shots/.
const fs = require('fs'), path = require('path');
const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {};
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function tap(sel) { const b = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+Math.min(r.width/2,40),r.y+r.height/2]})()`);
  if (!b) throw new Error('no element ' + sel);
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type, x: b[0], y: b[1], button: 'left', clickCount: 1}); await sleep(150); }
async function key(k) { const map = {Enter: 13, Escape: 27}; for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', {type, key: k, code: k, windowsVirtualKeyCode: map[k]}); await sleep(150); }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
async function load(hash, width, theme) {
  await send('Emulation.setDeviceMetricsOverride', {width, height: 760, deviceScaleFactor: 2, mobile: width < 500});
  await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + hash}); await sleep(1500);
  await ev(`new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)})`);
  await ev(`(window.__dx(window.__dxData),document.documentElement.setAttribute('data-theme','${theme || 'light'}'),location.hash='${hash}',1)`); await sleep(500);
}
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  const pg = list.find(p => p.type === 'page');
  ws = new WebSocket(pg.webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const out = {}, fail = [];
  const ok = (c, msg) => { (c ? [] : fail).push(msg); out[msg] = !!c; };
  await load('#todo', 390);
  await tap('[data-topen="tx"] .tt-t');
  ok(await ev(`!!document.querySelector('.dx-sh')`), 'panel opens on tap');
  // edit item 1-0 (半身照電子檔)
  await tap('[data-dxedit="1-0"]');
  ok(await ev(`document.activeElement&&document.activeElement.dataset.dxsave==='1-0'`), 'tap item → input focused');
  await shot('edit-item-open');
  await ev(`(()=>{const i=document.activeElement;i.select();return 1})()`);
  await send('Input.insertText', {text: '半身照（白底）寄給 Noah'}); await key('Enter');
  const v = await ev(`JSON.parse(window.__dx().TD.find(t=>t.id==='tx').sub).secs[1].items[0].t`);
  ok(v === '半身照（白底）寄給 Noah', 'item text saved: ' + v);
  ok(await ev(`!document.querySelector('.dx-ed')`), 'edit closes after Enter');
  // Escape cancels
  await tap('[data-dxedit="1-1"]'); await send('Input.insertText', {text: 'XXX'}); await key('Escape');
  ok(await ev(`JSON.parse(window.__dx().TD.find(t=>t.id==='tx').sub).secs[1].items[1].t==='生活照電子檔與自我介紹'`), 'Escape keeps old text');
  // tapping elsewhere saves
  await tap('[data-dxedit="2-1"]'); await ev(`(document.activeElement.select(),1)`); await send('Input.insertText', {text: '最高學歷影本（正本也帶）'});
  await tap('.dx-info');
  ok(await ev(`JSON.parse(window.__dx().TD.find(t=>t.id==='tx').sub).secs[2].items[1].t==='最高學歷影本（正本也帶）'`), 'tap outside saves');
  // title
  await tap('[data-dxedit="title"]'); await ev(`(document.activeElement.select(),1)`); await send('Input.insertText', {text: '三創報到準備（12/7）'}); await key('Enter');
  ok(await ev(`window.__dx().TD.find(t=>t.id==='tx').t==='三創報到準備（12/7）'`), 'title saved');
  ok(await ev(`document.querySelector('[data-tid="tx"] .tt-t').innerText==='三創報到準備（12/7）'`), 'list shows new title');
  // tick still works (box is not inside the edit button)
  await tap('[data-dxck="1-1"]');
  ok(await ev(`JSON.parse(window.__dx().TD.find(t=>t.id==='tx').sub).secs[1].items[1].done===1`), 'tick still works');
  await shot('edit-item-done');
  // close button
  await tap('.dx-x'); ok(await ev(`!document.querySelector('.dx-sh')`), 'close');
  // phone audit with panel open + editing, light and dark
  const code = fs.readFileSync(path.join(MOCK, '_phone_audit.js'), 'utf8');
  for (const th of ['light', 'dark']) {
    await load('#todo', 390, th); await tap('[data-topen="tx"] .tt-t'); await tap('[data-dxedit="1-0"]');
    const r = JSON.parse(await ev(code)); out['audit ' + th] = r.issues; if (r.issues.length) fail.push('audit ' + th);
    if (th === 'dark') await shot('edit-item-dark');
  }
  await load('#todo', 1190); await tap('[data-topen="tx"] .tt-t'); await tap('[data-dxedit="2-0"]'); await shot('edit-item-desktop');
  ok(await ev(`document.activeElement&&document.activeElement.dataset.dxsave==='2-0'`), 'desktop edit');
  console.log(JSON.stringify(out, null, 1));
  console.log(fail.length ? 'FAILED: ' + fail.join(' | ') : 'all ok');
  ws.close(); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
