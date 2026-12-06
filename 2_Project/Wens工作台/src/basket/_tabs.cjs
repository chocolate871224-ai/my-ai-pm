// list the test browser's tabs; with "close" close all but one blank tab
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  list.forEach(p => console.log(p.type, p.id, p.url.slice(0, 80)));
  if (process.argv[2] === 'close') {
    const pages = list.filter(p => p.type === 'page');
    await fetch('http://127.0.0.1:9333/json/new?about:blank', {method: 'PUT'});
    for (const p of pages) await fetch('http://127.0.0.1:9333/json/close/' + p.id);
    console.log('closed', pages.length);
  }
})();
