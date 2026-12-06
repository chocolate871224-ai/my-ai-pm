// screenshot any preview URL: node 99_TEMP/todo/cdp_shot_url.cjs <url> <width> <out.png> [fullHeight]
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
const [url, w, out, full] = process.argv.slice(2);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page' && !/atlassian/.test(p.url)) || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', {width: +w, height: +w < 721 ? 844 : 900, deviceScaleFactor: 1, mobile: +w < 721});
  await send('Page.navigate', {url}); await sleep(1500);
  const h = full ? (await send('Runtime.evaluate', {expression: 'document.documentElement.scrollHeight', returnByValue: true})).result.value : 0;
  const r = await send('Page.captureScreenshot', h ? {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: 0, width: +w, height: Math.min(h, 6000), scale: 1}} : {format: 'png'});
  fs.writeFileSync(out, Buffer.from(r.data, 'base64')); console.log('ok', h); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
