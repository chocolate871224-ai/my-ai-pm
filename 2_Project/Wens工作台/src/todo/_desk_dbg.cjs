// debug: desktop width — what moves / animates when a Daily log day is opened, and how the theme switch runs
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.exceptionDetails ? 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 400) : r.result.value; }
setTimeout(() => process.exit(2), 90000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 2, mobile: false});
  await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#worklog'}); await sleep(1800);
  const LOAD = require('fs').readFileSync(require('path').join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
  const th = 'light'; await eval('(async()=>{' + LOAD + '})()'); await sleep(800);
  console.log(await ev(`(()=>{const b=[...document.querySelectorAll('[data-dlday]')];return 'days '+b.map(x=>x.dataset.dlday).join(',')+' | html.phone='+document.documentElement.classList.contains('phone')+' | sheet scrollTop '+(document.scrollingElement.scrollTop)})()`));
  // click the first day, watch every element's position + running animations
  console.log(await ev(`(async()=>{const b=document.querySelector('[data-dlday]');if(!b)return 'no day';
    const els=[...document.querySelectorAll('.dl-day, .sheet, .wrap, header, h1, .dl-ph, [data-dlday]')].slice(0,40);const before=els.map(e=>e.getBoundingClientRect().top);
    const sc=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+5&&getComputedStyle(e).overflowY!=='visible').map(e=>[e,e.scrollTop]);
    b.click();await new Promise(r=>requestAnimationFrame(()=>r()));
    const anim=document.getAnimations().map(a=>(a.effect&&a.effect.target?(a.effect.target.className||a.effect.target.tagName)+'':'?')+':'+(a.animationName||a.transitionProperty||'')).slice(0,20);
    await new Promise(r=>setTimeout(r,500));
    const moved=els.map((e,i)=>[e.className||e.tagName,Math.round((e.isConnected?e.getBoundingClientRect().top:NaN)-before[i])]).filter(x=>x[1]!==0);
    const scr=sc.map(([e,t])=>[e.className||e.tagName,t,e.scrollTop]).filter(x=>x[1]!==x[2]);
    return JSON.stringify({anim,moved:moved.slice(0,12),scrolled:scr})})()`));
  console.log('closed/open page height vs window:', await ev(`(async()=>{const b=document.querySelector('[data-dlday]');const o=b.getAttribute('aria-expanded');const h1=document.documentElement.scrollHeight;b.click();await new Promise(r=>setTimeout(r,500));const h2=document.documentElement.scrollHeight;return JSON.stringify({wasOpen:o,h1,h2,vh:innerHeight,gutter:getComputedStyle(document.documentElement).scrollbarGutter})})()`));
  for (const W of [1440, 390]) {
    await send('Emulation.setDeviceMetricsOverride', {width: W, height: W > 700 ? 900 : 844, deviceScaleFactor: 2, mobile: W < 700}); await sleep(600);
    console.log(W, 'full render:', await ev(`(async()=>{window.scrollTo(0,200);const sc=document.scrollingElement.scrollTop;await new Promise(r=>setTimeout(r,200));window.__in('render()');await new Promise(r=>requestAnimationFrame(()=>r()));
      const anim=[...new Set(document.getAnimations().map(a=>(a.effect&&a.effect.target?String(a.effect.target.className||a.effect.target.tagName).slice(0,30):'?')+':'+(a.animationName||a.transitionProperty||'')))].slice(0,15);
      return JSON.stringify({anim,scrollBefore:sc,scrollAfter:document.scrollingElement.scrollTop,docH:document.documentElement.scrollHeight,vh:innerHeight})})()`));
  }
  // theme: how is it switched on desktop?
  console.log(await ev(`(()=>{const items=[...document.querySelectorAll('[data-theme-set],[data-th],[data-act*="theme"],[data-themeset]')].map(b=>b.outerHTML.slice(0,140));return JSON.stringify({vt:!!document.startViewTransition,items,themeSet:typeof themeSet,src:String(window.themeSet||'').slice(0,200)})})()`));
  process.exit(0);
})();
