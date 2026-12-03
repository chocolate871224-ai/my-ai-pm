// touch-tap a selector and log the events that reach the document
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result ? r.result.value : r; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  const sels = process.argv.slice(2), sel = sels.pop();
  for (const x of sels) { const q = await ev(`(()=>{const b=document.querySelector(${JSON.stringify(x)});if(!b)return null;b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`); if (!q) { console.log('missing', x); continue }
    await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: q[0], y: q[1]}]}); await sleep(50); await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(450); }
  await ev(`(()=>{window.__lg=[];['touchstart','touchend','pointerdown','mousedown','click','focusout','focusin'].forEach(t=>document.addEventListener(t,e=>__lg.push(t+':'+(e.target.className||e.target.tagName)+(e.defaultPrevented?'(prevented)':'')),true));return 1})()`);
  const r = await ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})()`);
  await send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: r[0], y: r[1]}]}); await sleep(50); await send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await sleep(400);
  console.log(await ev(`JSON.stringify(__lg)+' ren='+!!document.querySelector('[data-inrenv]')`));
  process.exit(0);
})();
