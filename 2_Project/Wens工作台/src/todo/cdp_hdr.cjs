// which element is the fixed/sticky top bar over the page (for the 心得 group-bar offset)
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true}); return r.result.value; }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } }; await new Promise(r => ws.onopen = r);
  for (const w of [390, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: 800, deviceScaleFactor: 1, mobile: w < 500}); await sleep(300);
    console.log(w, await ev(`(()=>{let e=document.elementFromPoint(innerWidth/2,10),out=[];while(e&&e!==document.body){const s=getComputedStyle(e);if(s.position!=='static')out.push(e.tagName+'.'+e.className+' '+s.position+' top='+s.top+' bottom='+Math.round(e.getBoundingClientRect().bottom));e=e.parentElement}return out.join(' > ')})()`));
  }
  process.exit(0);
})();
