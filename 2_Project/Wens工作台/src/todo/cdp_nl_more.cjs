// 心得 list with more notes (photo, 會回購 tags) to check the sticky group bar and thumbnails, phone + desktop
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } }; await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());const c=document.createElement('canvas');c.width=c.height=60;const x=c.getContext('2d');x.fillStyle='#c98a4b';x.fillRect(0,0,60,60);x.fillStyle='#f3dcb5';x.beginPath();x.arc(30,30,14,0,7);x.fill();const ph=c.toDataURL('image/jpeg');
      const base=s.eaten.filter(e=>!e.gift);const more=[];for(let i=0;i<10;i++){const e=Object.assign({},base[i%base.length]);e.n=e.n+' '+(i+1);e.d='11/'+(10+i);e.rebuy=['會','再想想','不會'][i%3];if(i%3===0)e.photo=ph;e.note=(e.note||'')+' 第二次吃，這次用氣炸 5 分鐘，外殼更脆';more.push(e)}s.eaten=s.eaten.concat(more);window.__imp(s);return 1})()`);
    await sleep(300); await ev(`document.querySelector('[data-btab="nb"]').click()`); await sleep(300);
    await shot('nl-more-' + tag + '-top');
    await ev(`(()=>{const secs=[...document.querySelectorAll('.nl-sec')];const l=secs[1].nextElementSibling;const tgt=l.children[3]||l.lastElementChild;tgt.scrollIntoView({block:'center'});return 1})()`); await sleep(300);
    const st = await ev(`(()=>{const secs=[...document.querySelectorAll('.nl-sec')].map(s=>[s.textContent,Math.round(s.getBoundingClientRect().top)]);let sc=null,el=document.querySelector('.nl');while(el&&el!==document.body){const o=getComputedStyle(el).overflowY;if(o==='auto'||o==='scroll'){sc=el.className+'|top='+Math.round(el.getBoundingClientRect().top);break}el=el.parentElement}return {secs,sc,y:scrollY}})()`);
    console.log(tag, JSON.stringify(st)); await shot('nl-more-' + tag + '-scrolled');
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
