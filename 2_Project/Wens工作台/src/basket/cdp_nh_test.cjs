// 12/7 貝果頁: 🥯／📝 tabs, Print, five 回購 tags, a re-bought product opens with every time, phone page-turn + ‹ ›.
// node 99_TEMP/basket/cdp_nh_test.cjs [outdir]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = process.argv[2] || '99_TEMP/nh_shots'; fs.mkdirSync(out, {recursive: true});
const shot = async (name, clip) => { const p = await send('Page.captureScreenshot', Object.assign({format: 'png'}, clip ? {clip} : {})); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(p.data, 'base64')); };
async function touch(type, x, y) { await send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y}]}); }
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 240000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th, phone = w < 721;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: phone});
    await send('Emulation.setTouchEmulationEnabled', {enabled: phone, maxTouchPoints: 1});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{const s=await fetch('real-state-1207.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(600);
    // 1. tab icons
    const tabs = await ev(`JSON.stringify([...document.querySelectorAll('[data-btab]')].map(b=>b.textContent.trim()))`);
    ok(/🥯\s*庫存/.test(tabs) && /📝\s*心得/.test(tabs), tag + ' tabs read 🥯 庫存 / 📝 心得 ' + tabs);
    // Print on an open order card
    const pr = await ev(`(()=>{const b=document.querySelector('[data-oarc]');return b?b.textContent.trim():'(no open order card)'})()`);
    ok(pr === '(no open order card)' || /^🧾\s*Print$/.test(pr), tag + ' receipt button reads Print: ' + pr);
    // phone: 庫存／心得 on the title row, right of the title, inside the page
    const hd = await ev(`(()=>{const t=document.querySelector('.ph .title').getBoundingClientRect(),b=document.querySelector('.btabs').getBoundingClientRect(),h=document.querySelector('.ph .head').getBoundingClientRect();return {sameRow:Math.abs((t.top+t.height/2)-(b.top+b.height/2))<6,right:b.left>t.right,inside:b.right<=h.right+1,full:[...document.querySelectorAll('.btabs button')].every(x=>x.scrollWidth<=x.clientWidth+1)}})()`);
    if (phone) ok(hd.sameRow && hd.right && hd.inside && hd.full, tag + ' 庫存／心得 sits on the title row, right of 麵包貝果 ' + JSON.stringify(hd));
    await shot('head-' + tag, {x: 0, y: 0, width: w, height: 420, scale: 1});
    // 2. notebook
    await ev(`(()=>{document.querySelector('[data-btab="nb"]').click();return 1})()`); await sleep(600);
    const tags = await ev(`JSON.stringify([...new Set([...document.querySelectorAll('.nl-tag')].map(t=>t.textContent))])`);
    ok(!/會想補貨|吃過就好|難吃/.test(tags) && /看到就補/.test(tags), tag + ' only the new 回購 words show ' + tags);
    await shot('list-' + tag);
    // open 伯爵空貝 (eaten twice)
    const opened = await ev(`(async()=>{const r=[...document.querySelectorAll('.nl-e[data-review]')].find(x=>/伯爵空貝/.test(x.textContent)&&x.classList.contains('nm-e'));if(!r)return null;r.scrollIntoView({block:'center'});r.querySelector('.nl-t').click();await new Promise(z=>setTimeout(z,500));
      const c=document.querySelector('.rv.nh');if(!c)return {card:false};
      return {card:true,times:[...c.querySelectorAll('.nh-t')].map(t=>({h:t.querySelector('.nh-h b').textContent,m:t.querySelector('.nh-m').textContent,tag:(t.querySelector('.nl-tag')||{}).textContent||'',note:!!t.querySelector('.nh-b p')})),meta:c.querySelector('.nr-meta').textContent}})()`);
    console.log(tag, JSON.stringify(opened));
    ok(opened && opened.card && opened.times.length === 2 && opened.times[0].h === '第 1 次' && /11\/30/.test(opened.times[0].m) && opened.times[0].tag === '看到就補' && opened.times[1].tag === '吃一次' && opened.times.every(t => t.note), tag + ' 伯爵空貝 opens with both times, first time on top with its own 回購 and 心得');
    await shot('card-' + tag);
    // the card fits on screen and scrolls inside
    const fit = await ev(`(()=>{const c=document.querySelector('.rv.nh').getBoundingClientRect();return c.top>=0&&c.bottom<=innerHeight&&c.left>=0&&c.right<=innerWidth})()`);
    ok(fit, tag + ' card fits on screen');
    // ✎ on the first time opens that time's editor
    await ev(`(()=>{document.querySelector('.rv.nh [data-nhed]').click();return 1})()`); await sleep(400);
    const ed = await ev(`(()=>{const n=document.getElementById('rvNote');return n?n.value.slice(0,10):null})()`);
    ok(ed && /林氏的空貝/.test(ed), tag + ' ✎ on 第 1 次 edits the 11/30 note: ' + ed);
    await ev(`(()=>{const c=document.querySelector('[data-fx="close"]');c&&c.click();return 1})()`); await sleep(300);
    // a dated line opens the whole product too
    const ln = await ev(`(async()=>{const li=[...document.querySelectorAll('.nm-li[data-review]')].pop();li.click();await new Promise(z=>setTimeout(z,500));return document.querySelectorAll('.rv.nh .nh-t').length})()`);
    ok(ln === 2, tag + ' tapping the older dated line opens the same two-time card');
    // 3. review sheet: five answers
    await ev(`(()=>{const c=document.querySelector('.rv.nh [data-nhed]');c.click();return 1})()`); await sleep(400);
    const rb = await ev(`(()=>{const b=[...document.querySelectorAll('[data-rvrb]')];const box=document.querySelector('.rv').getBoundingClientRect();return {w:b.map(x=>x.textContent),inside:b.every(x=>{const r=x.getBoundingClientRect();return r.left>=box.left-1&&r.right<=box.right+1&&x.scrollWidth<=x.clientWidth+1})}})()`);
    ok(JSON.stringify(rb.w) === JSON.stringify(['看到就補','湊單可買','不吃小可','沒記憶點','吃一次','狗都不吃']) && rb.inside, tag + ' editor offers the five 回購 words, none cut off ' + JSON.stringify(rb));
    const rbBox = await ev(`(()=>{const r=document.querySelector('.rv-rb4');r.scrollIntoView({block:'center'});const b=r.getBoundingClientRect();return [b.left,b.top,b.width,b.height]})()`); await sleep(200);
    await shot('rb-' + tag, {x: Math.max(0, rbBox[0] - 10), y: Math.max(0, rbBox[1] - 40), width: Math.min(w, rbBox[2] + 20), height: rbBox[3] + 60, scale: 1});
    await ev(`(()=>{const c=document.querySelector(".fx-scrim");c&&c.click();return 1})()`); await sleep(300);
    // 4. move between notes
    const first = await ev(`(async()=>{const r=document.querySelector('.nl-e[data-review]');r.scrollIntoView({block:'center'});r.querySelector('.nl-t').click();await new Promise(z=>setTimeout(z,500));return document.querySelector('.rv.nr h2').textContent})()`);
    const btns = await ev(`(()=>{return [...document.querySelectorAll('.nv-btn')].map(b=>{const r=b.getBoundingClientRect();const c=document.querySelector('.rv.nr').getBoundingClientRect();return {d:b.dataset.nv,vis:r.width>0&&getComputedStyle(b).display!=='none',below:r.top>=c.bottom,onscreen:r.bottom<=innerHeight}})})()`);
    ok(btns.length >= 1 && btns.every(b => b.vis && b.onscreen && (!phone || b.below)), tag + ' ‹ › buttons show' + (phone ? ' under the card' : ' beside the card') + ' ' + JSON.stringify(btns));
    await shot('nav-' + tag);
    await ev(`(()=>{document.querySelector('.nv-btn[data-nv="1"]').click();return 1})()`); await sleep(phone ? 800 : 500);
    const second = await ev(`document.querySelector('.rv.nr h2').textContent`);
    ok(second && second !== first, tag + ' › goes to the next note: ' + first + ' → ' + second);
    // 12/7 every note card is the same height: step through five notes with › and read each card's height and top
    const hs = await ev(`(async()=>{const out=[];for(let k=0;k<5;k++){const c=document.querySelector('.rv.nr');const r=c.getBoundingClientRect();out.push([Math.round(r.height),Math.round(r.top),c.querySelector('h2').textContent]);const n=document.querySelector('.nv-btn[data-nv="1"]');if(!n)break;n.click();await new Promise(z=>setTimeout(z,${phone ? 700 : 450}))}return out})()`);
    ok(hs.length >= 3 && hs.every(x => x[0] === hs[0][0] && x[1] === hs[0][1]), tag + ' every note card has the same height and top ' + JSON.stringify(hs));
    const cur = await ev(`document.querySelector('.rv.nr h2').textContent`);
    if (phone) {
      // swipe left halfway: the next card is beside, not underneath; let go → page turns
      const c = await ev(`(()=>{const b=document.querySelector('.rv.nr').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height*0.75,b.width]})()`);
      await touch('touchStart', c[0] + 80, c[1]); for (let k = 1; k <= 8; k++) { await touch('touchMove', c[0] + 80 - k * 20, c[1]); await sleep(16) }
      const mid = await ev(`(()=>{const a=document.querySelector('.rv.nr').getBoundingClientRect(),n=document.querySelector('.nv-b1').getBoundingClientRect();return {cardMoved:Math.round(a.left),next:Math.round(n.left),sameTop:Math.abs(a.top-n.top)<2,sameH:Math.abs(a.height-n.height)<2,nextShown:document.querySelector('.nv-b1').classList.contains('nv-show'),rot:getComputedStyle(document.querySelector('.rv.nr')).transform}})()`);
      await shot('swipe-mid-' + tag);
      console.log(tag, 'mid swipe', JSON.stringify(mid));
      ok(mid.nextShown && mid.sameTop && mid.sameH && mid.next > mid.cardMoved, tag + ' mid-swipe: the next card slides in beside, same height');
      await touch('touchEnd'); await sleep(800);
      const third = await ev(`document.querySelector('.rv.nr h2').textContent`);
      ok(third !== cur, tag + ' swipe left turns to the next note: ' + cur + ' → ' + third);
      // short swipe springs back
      const c2 = await ev(`(()=>{const b=document.querySelector('.rv.nr').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height*0.75]})()`);
      await touch('touchStart', c2[0], c2[1]); await touch('touchMove', c2[0] + 15, c2[1]); await touch('touchMove', c2[0] + 30, c2[1]); await sleep(300); await touch('touchEnd'); await sleep(700);
      const back = await ev(`(()=>{const b=document.querySelector('.rv.nr').getBoundingClientRect();return {h:document.querySelector('.rv.nr h2').textContent,c:Math.round(b.left+b.width/2)}})()`);
      ok(back.h === third && Math.abs(back.c - w / 2) < 3, tag + ' a short swipe springs back ' + JSON.stringify(back));
      // swipe right goes back
      await touch('touchStart', c2[0] - 80, c2[1]); for (let k = 1; k <= 8; k++) { await touch('touchMove', c2[0] - 80 + k * 20, c2[1]); await sleep(16) } await touch('touchEnd'); await sleep(800);
      ok(await ev(`document.querySelector('.rv.nr h2').textContent`) === cur, tag + ' swipe right goes back to ' + cur);
    }
    await ev(`(()=>{const c=document.querySelector(".fx-scrim");c&&c.click();return 1})()`);
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
