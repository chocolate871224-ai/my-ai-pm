// Prints the tx to-do's sub sections as seen in the open headless page.
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  const ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) { console.log(JSON.stringify(m.result.result.value, null, 1)); process.exit(0); } };
  ws.send(JSON.stringify({id: 1, method: 'Runtime.evaluate', params: {returnByValue: true, expression: `(()=>{const t=window.__dx().TD.find(t=>t.id==='tx');return {t:t.t,sub:JSON.parse(t.sub).secs.map(s=>[s.h,s.items.map(i=>i.t)]),btns:[...document.querySelectorAll('[data-dxedit]')].map(b=>b.dataset.dxedit)}})()`}}));
})();
