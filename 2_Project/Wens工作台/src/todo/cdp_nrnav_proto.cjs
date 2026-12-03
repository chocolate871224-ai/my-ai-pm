// mockup v2: render the proposed 心得 navigation in the real preview (her data) and screenshot it
const fs = require('fs'), path = require('path'); const OUT = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', 'img');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(res => { wait[id] = x => res(x.result || x); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); return r.result ? r.result.value : r; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64')); }

const CSS = `
.fx-scrim{background:rgba(18,14,26,.46)!important;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.rv.nr{box-shadow:0 2px 6px rgba(0,0,0,.08),0 24px 64px rgba(0,0,0,.34)!important}
/* desktop: quiet glass buttons beside the card */
.pv-nav{position:fixed;z-index:68;top:50%;width:48px;height:48px;margin-top:-24px;border-radius:50%;border:1px solid rgba(255,255,255,.55);
  background:rgba(255,255,255,.22);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);
  color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.pv-nav svg{width:22px;height:22px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.pv-nav.off{opacity:.3}
.pv-nav.hov{background:rgba(255,255,255,.92);color:#1f1c2b}
.pv-tip{position:fixed;z-index:68;height:28px;padding:0 12px;border-radius:14px;background:rgba(255,255,255,.95);color:#1f1c2b;font-size:13px;display:flex;align-items:center;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.18)}
.pv-dots{position:fixed;z-index:68;left:50%;transform:translateX(-50%);display:flex;gap:6px}
.pv-dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.5)}
.pv-dots i.on{width:18px;background:#fff}
@media (max-width:760px){
  .rv.nr,.rv.pv-back{left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;width:calc(100vw - 72px)!important;max-width:318px;scrollbar-width:none;
    max-height:min(68dvh,560px)!important;transform:translate(-50%,-50%)!important;animation:none!important}
  .rv.nr::before,.rv.pv-back::before{display:none}
  .rv.pv-back{pointer-events:none;overflow:hidden!important}
  .rv.pv-back.b1{transform:translate(-50%,-50%) translateY(30px) scale(.94)!important;opacity:.92;box-shadow:0 18px 40px rgba(0,0,0,.25)!important}
  .rv.pv-back.b2{transform:translate(-50%,-50%) translateY(58px) scale(.88)!important;opacity:.8;box-shadow:0 12px 30px rgba(0,0,0,.2)!important}
  .rv.pv-back > *{visibility:hidden}
  .rv.pv-back.show > *{visibility:visible}
}`;
const NAV_SVG = d => '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>';

(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('live-state.json').then(r=>r.json()));return 1})()`); await sleep(300);
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(400);
    // grab the next note's sheet html first, then open 包種茶
    const info = await ev(`(async()=>{const S=ms=>new Promise(r=>setTimeout(r,ms));const rows=[...document.querySelectorAll('.nl-e[data-review]')].filter(r=>r.offsetHeight);
      const i=rows.findIndex(r=>/包種茶/.test(r.textContent));rows[i+1].querySelector('.nl-t').click();await S(500);
      window.__nextHTML=document.querySelector('.rv.nr').innerHTML;document.querySelector('.rv.nr [data-fx="close"],.rv.nr .rv-x,.rv.nr [aria-label="關閉"]').click();await S(400);
      rows[i].scrollIntoView({block:'center'});rows[i].querySelector('.nl-t').click();await S(600);
      return {i:i,n:rows.length,prev:rows[i-1].querySelector('.nl-t').textContent,next:rows[i+1].querySelector('.nl-t').textContent,nextName:rows[i+1].querySelector('.nl-t').firstChild.textContent}})()`);
    console.log(w, JSON.stringify(info));
    await ev(`(()=>{const st=document.createElement('style');st.textContent=${JSON.stringify(CSS)};document.head.appendChild(st);return 1})()`); await sleep(300);
    if (!mob) {
      await ev(`(()=>{const q=document.querySelector('.rv.nr').getBoundingClientRect();
        const mk=(cls,x,svg)=>{const b=document.createElement('button');b.className='pv-nav '+cls;b.style.left=x+'px';b.innerHTML=svg;document.body.appendChild(b);return b};
        mk('',q.left-24-48,${JSON.stringify(NAV_SVG('M15 5l-7 7 7 7'))});const n=mk('hov',q.right+24,${JSON.stringify(NAV_SVG('M9 5l7 7-7 7'))});
        const t=document.createElement('div');t.className='pv-tip';t.textContent='下一篇 · ${info.nextName}';document.body.appendChild(t);
        const r=n.getBoundingClientRect();t.style.left=Math.min(r.left,innerWidth-t.offsetWidth-16)+'px';t.style.top=(r.bottom+10)+'px';return 1})()`);
      await sleep(200); await shot('nrnav2-1440');
    } else {
      // A: centered, narrower, deck of cards behind
      await ev(`(()=>{const cur=document.querySelector('.rv.nr');[2,1].forEach(k=>{const b=document.createElement('div');b.className='rv pv-back b'+k;b.innerHTML=window.__nextHTML;b.style.height=cur.offsetHeight+'px';cur.parentNode.insertBefore(b,cur)});return 1})()`);
      await sleep(250); await shot('nrnav2-390-a');
      // B: mid-swipe, the card flies left and tilts, the next one rises
      await ev(`(()=>{const cur=document.querySelector('.rv.nr');cur.style.setProperty('transform','translate(-50%,-50%) translateX(-58%) rotate(-9deg)','important');
        const b1=document.querySelector('.pv-back.b1');b1.classList.add('show');b1.style.setProperty('transform','translate(-50%,-50%) translateY(6px) scale(.98)','important');b1.style.opacity='1';return 1})()`);
      await sleep(250); await shot('nrnav2-390-b');
    }
  }
  process.exit(0);
})();
