// debug: phone + laptop structure of the bagel stage columns
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.exceptionDetails ? 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 400) : r.result.value; }
setTimeout(() => process.exit(2), 60000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const W of [390, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', {width: W, height: 900, deviceScaleFactor: 1, mobile: W < 700});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);return 1})()`); await sleep(500);
    console.log(W, await ev(`(()=>{const d=e=>e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().replace(/\\s+/g,'.'):'')+(e.offsetParent?'':'[hidden]');
      const col=document.querySelector('.board .col');const walk=(e,dep)=>dep>3?'':[...e.children].map(c=>'  '.repeat(dep)+d(c)+' h'+Math.round(c.getBoundingClientRect().height)+'\\n'+walk(c,dep+1)).join('');
      const S=e=>{const c=getComputedStyle(e);return d(e)+' bd='+c.borderTopWidth+'/'+c.borderTopStyle+' bg='+c.backgroundColor+' sh='+(c.boxShadow!=='none'?'Y':'n')+' rad='+c.borderRadius+' pad='+c.padding};
      let up=[],p=col;for(let k=0;k<4;k++){up.push(S(p));p=p.parentElement}
      const mk=document.querySelector('.col.st-making');up.push('MAKING '+S(mk)+' | H '+S(mk.querySelector('.col-h'))+' bb='+getComputedStyle(mk.querySelector('.col-h')).borderBottomWidth+' | BODY '+S(mk.querySelector('.col-body'))+' | CARD '+(mk.querySelector('.ocard')?S(mk.querySelector('.ocard')):'-'));
      return up.join('\\n');
      const cs=getComputedStyle(col);return 'COL '+d(col)+' border='+cs.borderTopWidth+' '+cs.borderTopColor+' bg='+cs.backgroundColor+' pad='+cs.padding+'\\n'+walk(col,0).split('\\n').slice(0,40).join('\\n')})()`));
  }
  process.exit(0);
})();
