// 12/9 💳 扣款 group (tick on/off) + a phone turned sideways keeps the phone layout. Phone upright, phone sideways, laptop; light + dark.
// node 99_TEMP/basket/cdp_pay_test.cjs [outdir]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'pay_shots')); fs.mkdirSync(out, {recursive: true});
const shot = async (name) => { const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(p.data, 'base64')); };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 180000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h, mob] of [[390, 844, true], [932, 430, true], [1440, 900, false]]) for (const th of ['light', 'dark']) {
    const tag = w + 'x' + h + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: mob});
    await send('Emulation.setTouchEmulationEnabled', {enabled: mob, maxTouchPoints: mob ? 5 : 1});
    await send('Emulation.setEmitTouchEventsForMouse', {enabled: mob});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#calendar'}); await sleep(1300);
    await ev(`(()=>{localStorage.setItem('wens.calView','month');document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#calendar'}); await sleep(1300);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`);
    const r = await ev(`(async()=>{const S=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>[...document.querySelectorAll(s)];const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
      const r={coarse:matchMedia('(pointer:coarse)').matches};
      const side=document.querySelector('.side,aside.nav,.sidebar,nav.nav');r.side=side?Math.round(side.getBoundingClientRect().width):0;r.sideVis=vis(side)&&r.side>0;
      const dock=document.querySelector('.dock,.btabs');r.dock=vis(dock);
      const main=document.querySelector('.page,main');const mb=main.getBoundingClientRect();r.mainL=Math.round(mb.left);r.mainW=Math.round(mb.width);
      r.hs=document.documentElement.scrollWidth>innerWidth+1;
      r.chips=q('.calck .t').map(x=>x.textContent);
      const pay=()=>q('.ev,.wev').filter(x=>/💳/.test(x.textContent)).length;r.pay0=pay();
      const b=q('.calck').find(x=>/扣款/.test(x.textContent));if(b){b.click();await S(300);r.pay1=pay();q('.calck').find(x=>/扣款/.test(x.textContent)).click();await S(300);r.pay2=pay()}
      const add=document.querySelector('.ph [data-caladd]');add.click();await S(300);const f=document.querySelector('.calform');
      if(f){const fb=f.getBoundingClientRect();r.formIn=fb.left>=-1&&fb.right<=innerWidth+1;const d=f.querySelector('[data-cf="date"]');if(d){const db=d.getBoundingClientRect();r.dateIn=db.right<=fb.right+1}}
      r.cals=[...f.querySelectorAll('option')].map(o=>o.textContent);document.querySelector('.calform [data-caladd]').click();await S(200);
      return r})()`);
    console.log(tag, JSON.stringify(r));
    const phone = mob;
    ok(phone ? r.mainL <= 24 : r.mainL > 150, tag + (phone ? ' phone layout: page starts at the left edge (no empty sidebar column)' : ' laptop layout: sidebar on the left ' + r.mainL));
    ok(!r.hs, tag + ' no sideways scroll');
    ok(r.chips.includes('💳 扣款'), tag + ' 💳 扣款 is its own tick ' + JSON.stringify(r.chips));
    ok(r.pay0 > 0 && r.pay1 === 0 && r.pay2 === r.pay0, tag + ' unticking 扣款 hides the charges, ticking shows them ' + [r.pay0, r.pay1, r.pay2]);
    ok(r.formIn && r.dateIn !== false && !r.cals.some(c => /扣款/.test(c)), tag + ' add form fits; 扣款 is not a place to add to ' + JSON.stringify(r.cals));
    await shot('cal-' + tag);
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
