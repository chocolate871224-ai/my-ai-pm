// close the background test browser on 9333 (the one started with --user-data-dir=99_TEMP/hc_dia)
(async () => {
  const v = await (await fetch('http://127.0.0.1:9333/json/version')).json(); const ws = new WebSocket(v.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r); ws.send(JSON.stringify({id: 1, method: 'Browser.close'})); setTimeout(() => process.exit(0), 500);
})().catch(e => { console.error(String(e)); process.exit(1); });
