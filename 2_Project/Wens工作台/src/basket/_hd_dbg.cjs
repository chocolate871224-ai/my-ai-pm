// debug: bread page header structure on the phone
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.exceptionDetails ? 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 400) : r.result.value; }
setTimeout(() => process.exit(2), 60000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
  console.log(await ev(`(()=>{const b=document.querySelector('.btabs');let p=b,out=[];for(let k=0;k<4;k++){out.push(p.tagName+'.'+p.className+' w'+Math.round(p.getBoundingClientRect().width));p=p.parentElement}
    const par=b.parentElement;return out.join(' < ')+'\\nSIBS '+[...par.children].map(c=>c.tagName+'.'+c.className).join(' | ')+'\\nPH '+[...document.querySelector('.ph .head').children].map(c=>c.tagName+'.'+c.className).join(' | ')})()`));
  process.exit(0);
})();
