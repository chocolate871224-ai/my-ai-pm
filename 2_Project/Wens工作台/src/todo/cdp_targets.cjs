// list the test browser's tabs; open one if there is none: node 99_TEMP/todo/cdp_targets.cjs
(async () => {
  const l = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  console.log(JSON.stringify(l.map(p => [p.type, p.url])));
  if (!l.some(p => p.type === 'page')) { const r = await fetch('http://127.0.0.1:9333/json/new?about:blank', {method: 'PUT'}); console.log('new', r.status); }
})().catch(e => { console.error(String(e)); process.exit(1); });
