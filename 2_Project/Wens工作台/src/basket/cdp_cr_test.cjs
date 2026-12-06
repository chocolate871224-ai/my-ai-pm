// 12/7 冷凍庫 one row (🥯｜📋 → 台北｜高雄 → ＋加入) and no frame around order cards on the phone. Phone + laptop, light + dark.
// node 99_TEMP/basket/cdp_cr_test.cjs [outdir]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'cr_shots')); fs.mkdirSync(out, {recursive: true});
const shot = async (name, clip) => { const p = await send('Page.captureScreenshot', Object.assign({format: 'png'}, clip ? {clip} : {})); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(p.data, 'base64')); };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 240000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th, phone = w < 721;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: phone});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state-1207.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(700);
    if (phone) { await ev(`(()=>{const b=[...document.querySelectorAll('.mtabs button')].find(b=>/冷凍庫/.test(b.textContent));b&&b.click();return 1})()`); await sleep(500); }
    const row = await ev(`(()=>{const h=document.querySelector('.col.st-fridge>.col-h'),hb=h.getBoundingClientRect();const vis=[...h.children].filter(c=>c.offsetParent&&c.getBoundingClientRect().width>0);
      const tb=h.querySelector(':scope>b');const titleOk=!tb||!tb.offsetParent||tb.getBoundingClientRect().height<26;const k=vis.map(c=>c.classList.contains('cr-fv')?'fv':c.classList.contains('col-home')?'home':c.classList.contains('fz-add')?'add':c.tagName==='B'?'title':c.classList.contains('st-ico')?'ico':c.classList.contains('cnt')?'cnt':c.className);
      const mid=c=>{const r=c.getBoundingClientRect();return r.top+r.height/2};const fv=h.querySelector('.cr-fv'),hm=h.querySelector('.col-home'),ad=h.querySelector('.fz-add');
      return {k,titleOk,oneRow:[fv,hm,ad].every(c=>Math.abs(mid(c)-mid(hm))<4),inside:vis.every(c=>{const r=c.getBoundingClientRect();return r.left>=hb.left-1&&r.right<=hb.right+1}),
        order:fv.getBoundingClientRect().left<hm.getBoundingClientRect().left&&hm.getBoundingClientRect().right<ad.getBoundingClientRect().left,
        leftover:!!document.querySelector('.col.st-fridge>.col-body>.fv-seg'),labels:[...fv.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')+':'+b.textContent.trim()),
        line:getComputedStyle(h).borderBottomWidth}})()`);
    console.log(tag, JSON.stringify(row));
    ok(row.oneRow && row.order && row.inside && !row.leftover && row.titleOk, tag + ' 🥯｜📋 → 台北｜高雄 → ＋加入 on one row, inside the header');
    ok(JSON.stringify(row.labels) === JSON.stringify(['貝果:🥯', '清單:📋']), tag + ' switch shows icons, words kept as labels ' + JSON.stringify(row.labels));
    ok(row.line === '0px', tag + ' no line under the header');
    const fr = await ev(`(()=>{const c=document.querySelector('.col.st-fridge');c.scrollIntoView({block:'start'});scrollBy(0,-80);const b=c.getBoundingClientRect();return [b.left,b.top,b.width,Math.min(b.height,420)]})()`); await sleep(300);
    await shot('fridge-' + tag, {x: Math.max(0, fr[0] - 16), y: Math.max(0, fr[1] - 16), width: Math.min(w, fr[2] + 32), height: fr[3] + 32, scale: 1});
    // the switch still works: 📋 → list, 🥯 → basket; the sliding pill sits under the chosen one
    const sw = await ev(`(async()=>{const q=s=>document.querySelector('.col.st-fridge .cr-fv '+s);q('[data-fv="list"]').click();await new Promise(r=>setTimeout(r,500));
      const a={pressed:q('[data-fv="list"]').getAttribute('aria-pressed'),inHeader:!!document.querySelector('.col.st-fridge>.col-h>.cr-fv'),basket:!!document.querySelector('.col.st-fridge .bk canvas')&&!!document.querySelector('.col.st-fridge .bk').offsetParent};
      const t=q('.seg-thumb').getBoundingClientRect(),b=q('[data-fv="list"]').getBoundingClientRect();a.thumbOn=Math.abs(t.left-b.left)<3&&Math.abs(t.width-b.width)<3;
      q('[data-fv="basket"]').click();await new Promise(r=>setTimeout(r,500));a.back=q('[data-fv="basket"]').getAttribute('aria-pressed');return a})()`);
    ok(sw.pressed === 'true' && sw.inHeader && sw.thumbOn && sw.back === 'true', tag + ' 📋 switches to the list and 🥯 back, pill follows ' + JSON.stringify(sw));
    const hm = await ev(`(async()=>{const bs=[...document.querySelectorAll('.col.st-fridge .col-home button')];const off=bs.find(b=>b.getAttribute('aria-pressed')!=='true');const t=off.textContent.trim();off.click();await new Promise(r=>setTimeout(r,500));
      const now=[...document.querySelectorAll('.col.st-fridge .col-home button')].find(b=>b.textContent.trim()===t);const ok1=now.getAttribute('aria-pressed')==='true'&&!!document.querySelector('.col.st-fridge>.col-h>.cr-fv');
      [...document.querySelectorAll('.col.st-fridge .col-home button')].find(b=>b.textContent.trim()!==t).click();await new Promise(r=>setTimeout(r,400));return ok1})()`);
    ok(hm, tag + ' 台北／高雄 still switches, and the row stays together');
    // order cards: no panel around them on the phone; on the laptop the column keeps its title but no line
    if (phone) await ev(`(()=>{const b=[...document.querySelectorAll('.mtabs button')].find(b=>/製作中/.test(b.textContent));b&&b.click();return 1})()`); await sleep(500);
    const mk = await ev(`(()=>{const c=document.querySelector('.col.st-making'),cs=getComputedStyle(c),h=c.querySelector('.col-h'),card=c.querySelector('.ocard'),sheet=document.querySelector('.stats,.ph .head');
      return {bg:cs.backgroundColor,rad:cs.borderTopLeftRadius,head:!!(h&&h.offsetParent),headLine:h?getComputedStyle(h).borderBottomWidth:'',card:!!card,cardL:card?Math.round(card.getBoundingClientRect().left):0,pageL:Math.round(document.querySelector('.ph .head').getBoundingClientRect().left)}})()`);
    console.log(tag, 'making', JSON.stringify(mk));
    if (phone) ok(/rgba\(0, 0, 0, 0\)|transparent/.test(mk.bg) && mk.rad === '0px' && !mk.head && mk.card && Math.abs(mk.cardL - mk.pageL) <= 1, tag + ' 製作中: no panel, no empty title strip, cards line up with the page');
    else ok(mk.head && mk.headLine === '0px' && mk.card, tag + ' 製作中 column keeps its title, no line, cards inside');
    const mc = await ev(`(()=>{const c=document.querySelector('.col.st-making');c.scrollIntoView({block:'start'});scrollBy(0,-90);const b=c.getBoundingClientRect();return [b.left,b.top,b.width,Math.min(b.height,520)]})()`); await sleep(300);
    await shot('making-' + tag, {x: Math.max(0, mc[0] - 16), y: Math.max(0, mc[1] - (phone ? 80 : 16)), width: Math.min(w, mc[2] + 32), height: mc[3] + 96, scale: 1});
    if (!phone) { await ev(`scrollTo(0,0)`); await sleep(200); await shot('board-' + tag); }
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
