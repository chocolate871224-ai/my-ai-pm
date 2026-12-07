// 12/8 信件建議 🗑: delete a mail suggestion (new or handled), it disappears; 復原 brings it back. Phone + laptop, light + dark.
// node 99_TEMP/todo/cdp_md_test.cjs [outdir]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'md_shots')); fs.mkdirSync(out, {recursive: true});
const shot = async (name, clip) => { const p = await send('Page.captureScreenshot', Object.assign({format: 'png'}, clip ? {clip} : {})); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(p.data, 'base64')); };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 240000).unref();
const S = `const S=ms=>new Promise(r=>setTimeout(r,ms));const cards=()=>[...document.querySelectorAll('.mcard')];const cnt=()=>{const b=document.querySelector('[data-ttab="mail"] .tn');return b?+b.textContent:0};`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th, phone = w < 721;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: phone});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1500);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`);
    const r = await ev(`(async()=>{${S}document.querySelector('[data-ttab="mail"]').click();await S(400);
      const r={n0:cards().length,new0:cnt(),bins:cards().every(c=>!!c.querySelector('.mtop .mdel'))};
      const b=cards()[0].querySelector('.mdel'),bb=b.getBoundingClientRect(),cb=cards()[0].getBoundingClientRect();r.size=[Math.round(bb.width),Math.round(bb.height)];r.inside=bb.right<=cb.right+1&&bb.top>=cb.top-1;
      r.label=b.getAttribute('aria-label');
      const first=cards()[0],id=first.dataset.mid,wasNew=first.classList.contains('st-new');b.click();await S(400);
      r.gone=!document.querySelector('.mcard[data-mid="'+id+'"]');r.n1=cards().length;r.new1=cnt();r.wasNew=wasNew;
      const tb=[...document.querySelectorAll('.toast button')].find(x=>/復原/.test(x.textContent));r.toast=(document.querySelector('.toast')||{}).textContent||'';r.undoBtn=!!tb;
      if(tb){tb.click();await S(400)}r.back=!!document.querySelector('.mcard[data-mid="'+id+'"]');r.n2=cards().length;r.new2=cnt();
      const old=cards().find(c=>!c.classList.contains('st-new'));if(old){const oid=old.dataset.mid;old.querySelector('.mdel').click();await S(400);r.oldGone=!document.querySelector('.mcard[data-mid="'+oid+'"]');
        const tb2=[...document.querySelectorAll('.toast button')].find(x=>/復原/.test(x.textContent));if(tb2){tb2.click();await S(400)}r.oldBack=!!document.querySelector('.mcard[data-mid="'+oid+'"]')}
      const n=cards()[0];n.querySelector('.mdel').click();await S(300);document.querySelector('[data-ttab="todo"]').click();await S(300);document.querySelector('[data-ttab="mail"]').click();await S(300);
      r.stays=!document.querySelector('.mcard[data-mid="'+n.dataset.mid+'"]');return r})()`);
    console.log(tag, JSON.stringify(r));
    ok(r.n0 > 0 && r.bins && r.inside && r.size[0] >= 32 && r.size[1] >= 32 && r.label === '刪除這封建議', tag + ' every mail card has a 🗑 inside the card, big enough to tap');
    ok(r.gone && r.n1 === r.n0 - 1 && (!r.wasNew || r.new1 === r.new0 - 1), tag + ' 🗑 removes the card' + (r.wasNew ? ' and the 信件建議 count drops' : ''));
    ok(r.undoBtn && /刪掉了/.test(r.toast) && r.back && r.n2 === r.n0 && r.new2 === r.new0, tag + ' 復原 puts it back ' + JSON.stringify(r.toast));
    ok(r.oldGone !== false && r.oldBack !== false, tag + ' handled cards can be deleted too, and undone');
    ok(r.stays, tag + ' a deleted card stays gone after switching tabs');
    if (th === 'light' || phone) { await ev(`(async()=>{document.querySelector('[data-ttab="mail"]').click();scrollTo(0,0);return 1})()`); await sleep(300);
      const c = await ev(`(()=>{const c=document.querySelector('.mcard');c.scrollIntoView({block:'start'});scrollBy(0,-20);const b=c.getBoundingClientRect();return [b.left,b.top,b.width,b.height]})()`); await sleep(200);
      await shot('mail-' + tag, {x: Math.max(0, c[0] - 12), y: Math.max(0, c[1] - 12), width: Math.min(w, c[2] + 24), height: Math.min(c[3] * 2 + 40, 700), scale: 1}); }
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
