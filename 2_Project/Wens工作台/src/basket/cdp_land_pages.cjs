// 12/9 every page with a phone held sideways (932x430, touch): no sideways scroll, no empty sidebar column
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
const send = (m, p = {}) => { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(r => wait[id] = r) };
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m.result); delete wait[m.id] } }; await new Promise(r => ws.onopen = r);
  await send('Emulation.setDeviceMetricsOverride', {width: 932, height: 430, deviceScaleFactor: 1, mobile: true}); await send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 5});
  let bad = 0;
  for (const p of ['today', 'todo', 'calendar', 'live', 'projects', 'worklog', 'reading', 'ideas', 'spending', 'bread']) {
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#' + p}); await sleep(1100);
    const r = (await send('Runtime.evaluate', {expression: "JSON.stringify({hs:document.documentElement.scrollWidth>innerWidth+1,l:Math.round((document.querySelector('.page,main')||document.body).getBoundingClientRect().left)})", returnByValue: true})).result.value;
    const o = JSON.parse(r); const k = !o.hs && o.l <= 24; if (!k) bad++; console.log((k ? 'ok   ' : 'BAD  ') + p, r);
  }
  console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
