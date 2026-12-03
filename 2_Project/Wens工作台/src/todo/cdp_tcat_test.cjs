// 12/3 待辦：時間三選一（不排時間／哪天做／幾號前）＋自己加分類. Real data, today = 2026-12-03, phone 390 + desktop 1440, light + dark.
const _d0 = new Date(); const _iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const TODAY_ISO = _iso(_d0), WEEK_ISO = _iso(new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7));
const WEEK_MD = (new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7).getMonth() + 1) + '/' + new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7).getDate();
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; }
async function shot(n) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', n + '.png'), Buffer.from(r.data, 'base64')); }
const STUB = `if(!window.google){const mk=()=>{let ok=()=>{};const o=new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?(f=>{ok=f;return o}):k==='withFailureHandler'?(()=>o):(()=>setTimeout(()=>ok({}),50))});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk()[k]})}}}`;
const click = s => ev(`(()=>{const b=document.querySelector(${JSON.stringify(s)});if(!b)return 0;b.scrollIntoView({block:'center'});b.click();return 1})()`);
const type = (s, v) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(s)});i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
const pick = (s, v) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(s)});i.focus();i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('change',{bubbles:true}));return i.value})()`);
const find = t => `window.__dx().TD.find(x=>x.t===${JSON.stringify(t)})`;
const rowOf = t => `[...document.querySelectorAll('.trow')].find(r=>(r.querySelector('.tt-t')||{}).textContent===${JSON.stringify(t)})`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 200)); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#todo'}); await sleep(1400);
    await ev(`(async()=>{localStorage.setItem('wd_restore_syn','1');localStorage.setItem('wd_restore_syn2','1');${STUB}await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;window.__got(JSON.parse(JSON.stringify({todos:d.todos,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta})));document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    await sleep(500);
    const st0 = await ev(`(()=>{const s=document.querySelector('.tadd .tdm');return {seg:s?[...s.querySelectorAll('button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join():'',dateHidden:document.querySelector('[data-tnewdue]').hidden,opts:[...document.querySelector('[data-tnewcat]').options].map(o=>o.textContent).join()}})()`);
    ok(st0.seg === '不排時間*,哪天做,幾號前' && st0.dateHidden && /有空再做,＋ 新分類…$/.test(st0.opts), T + ' add bar: 不排時間 first, no date box, 有空再做 + 新分類 in menu ' + JSON.stringify(st0));
    await shot('tcat-' + T + '-add');
    // 1) something for when she has time: no date, 有空再做
    await type('[data-tnew]', '整理相簿'); await pick('[data-tnewcat]', '有空再做'); await click('[data-tadd]'); await sleep(300);
    let r = await ev(`(()=>{const t=${find('整理相簿')};const row=${rowOf('整理相簿')};return {due:t&&t.due,cat:t&&t.cat,grp:row&&row.closest('.tgrp').querySelector('h3').firstChild.textContent,pill:row&&!!row.querySelector('.tdue')}})()`);
    ok(r.due === '' && r.cat === '有空再做' && r.grp === '有空再做（沒排時間）' && !r.pill, T + ' 不排時間 → in 有空再做 section, no date pill ' + JSON.stringify(r));
    // 2) deadline: 幾號前 pre-fills a week from today
    await type('[data-tnew]', '寄半身照給三創'); await click('.tadd [data-tdm="by"]'); await sleep(100);
    const pre = await ev(`({v:document.querySelector('[data-tnewdue]').value,h:document.querySelector('[data-tnewdue]').hidden,typed:document.querySelector('[data-tnew]').value})`);
    ok(pre.v === WEEK_ISO && !pre.h && pre.typed === '寄半身照給三創', T + ' 幾號前 shows the date box with 12/10, typed text kept ' + JSON.stringify(pre));
    await shot('tcat-' + T + '-by');
    await pick('[data-tnewcat]', '求職'); await click('[data-tadd]'); await sleep(300);
    r = await ev(`(()=>{const t=${find('寄半身照給三創')};const row=${rowOf('寄半身照給三創')};return {due:t.due,sub:t.sub,pill:row.querySelector('.tdue').textContent,grp:row.closest('.tgrp').querySelector('h3').firstChild.textContent,sum:(document.querySelector('.tsum b')||{}).textContent}})()`);
    ok(r.due === WEEK_ISO && r.sub === '{"by":1}' && r.pill === WEEK_MD + ' 前' && r.grp === '之後', T + ' 幾號前 saved, row says 12/10 前 ' + JSON.stringify(r));
    // 3) a day: 哪天做 pre-fills today
    const sumBefore = await ev(`window.__dx().TD.filter(t=>!t.done&&t.due&&t.due<='${TODAY_ISO}').length`);
    await type('[data-tnew]', '去郵局寄包裹'); await click('.tadd [data-tdm="on"]'); await sleep(100); await click('[data-tadd]'); await sleep(300);
    r = await ev(`(()=>{const t=${find('去郵局寄包裹')};const row=${rowOf('去郵局寄包裹')};return {due:t.due,by:t.sub||'',pill:row.querySelector('.tdue').textContent}})()`);
    ok(r.due === TODAY_ISO && r.by === '' && r.pill === '今天', T + ' 哪天做 → today ' + JSON.stringify(r));
    ok(await ev(`document.querySelector('.tadd [data-tdm][aria-pressed="true"]').textContent+'|'+document.querySelector('[data-tnewdue]').hidden`) === '不排時間|true', T + ' after adding, the bar is back to 不排時間');
    // 4) own category
    await type('[data-tnew]', '讀完一本書'); await pick('[data-tnewcat]', '__new'); await sleep(100);
    const nb = await ev(`({box:!!document.querySelector('.tc-new'),focus:document.activeElement&&document.activeElement.className,selHidden:document.querySelector('[data-tnewcat]').hidden})`);
    ok(nb.box && nb.focus === 'tc-new' && nb.selHidden, T + ' 新分類 opens a name box ' + JSON.stringify(nb));
    await shot('tcat-' + T + '-newcat');
    await ev(`(()=>{const i=document.querySelector('.tc-new');i.value='讀書';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(100);
    const nb2 = await ev(`({v:document.querySelector('[data-tnewcat]').value,box:!!document.querySelector('.tc-new'),n:window.__dx().TD.length,typed:document.querySelector('[data-tnew]').value})`);
    ok(nb2.v === '讀書' && !nb2.box && nb2.typed === '讀完一本書', T + ' Enter adds 讀書, picks it, did not add the to-do yet ' + JSON.stringify(nb2));
    await click('[data-tadd]'); await sleep(300);
    r = await ev(`(()=>{const c=[...document.querySelectorAll('[data-tcat]')].map(b=>b.textContent.replace(/\\s+/g,''));const tg=${rowOf('讀完一本書')}.querySelector('.tcat');return {chips:c.join(),tag:tg.textContent,col:tg.style.getPropertyValue('--tc')}})()`);
    ok(/讀書1/.test(r.chips) && /有空再做1/.test(r.chips) && r.tag === '讀書' && /^#/.test(r.col), T + ' 讀書 is a chip and a tag with its own colour ' + JSON.stringify(r));
    ok(await ev(`[...document.querySelector('[data-tnewcat]').options].map(o=>o.textContent).includes('讀書')`), T + ' 讀書 stays in the menu for the next to-do');
    // Esc backs out to the previous choice
    await pick('[data-tnewcat]', '工作'); await pick('[data-tnewcat]', '__new'); await sleep(50);
    await ev(`document.querySelector('.tc-new').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await sleep(50);
    ok(await ev(`document.querySelector('[data-tnewcat]').value`) === '工作', T + ' Esc in name box goes back to 工作');
    // chip filter for own category
    await click('[data-tcat="讀書"]'); await sleep(200);
    ok(await ev(`[...document.querySelectorAll('.trow .tt-t')].map(x=>x.textContent).join()`) === '讀完一本書', T + ' 讀書 chip filters'); await click('[data-tcat="全部"]'); await sleep(200);
    // 5) edit: 幾號前 → 不排時間 → 哪天做
    const id = await ev(`${find('寄半身照給三創')}.id`);
    await click(`[data-tedit="${id}"]`); await sleep(200);
    r = await ev(`({p:document.querySelector('.trow.edit [data-tdm][aria-pressed="true"]').textContent,d:document.querySelector('.trow.edit [data-te="due"]').value,hid:document.querySelector('.trow.edit [data-te="due"]').hidden})`);
    ok(r.p === '幾號前' && r.d === WEEK_ISO && !r.hid, T + ' edit opens on 幾號前 12/10 ' + JSON.stringify(r));
    await shot('tcat-' + T + '-edit');
    await click('.trow.edit [data-tdm="none"]'); await click('[data-tok]'); await sleep(200);
    r = await ev(`(()=>{const t=${find('寄半身照給三創')};const row=${rowOf('寄半身照給三創')};return {due:t.due,sub:t.sub,grp:row.closest('.tgrp').querySelector('h3').firstChild.textContent}})()`);
    ok(r.due === '' && r.sub === '' && r.grp === '有空再做（沒排時間）', T + ' edit → 不排時間 moves it to 有空再做 ' + JSON.stringify(r));
    await click(`[data-tedit="${id}"]`); await sleep(200); await click('.trow.edit [data-tdm="on"]'); await click('[data-tok]'); await sleep(200);
    ok(await ev(`${find('寄半身照給三創')}.due`) === TODAY_ISO, T + ' edit → 哪天做 = today');
    // edit category to a new one inside the edit row
    await click(`[data-tedit="${id}"]`); await sleep(200); await pick('.trow.edit [data-te="cat"]', '__new'); await sleep(50);
    await ev(`(()=>{const i=document.querySelector('.tc-new');i.value='三創';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(100);
    r = await ev(`({cat:${find('寄半身照給三創')}.cat,editing:!!document.querySelector('.trow.edit')})`);
    ok(r.cat === '三創' && r.editing, T + ' new category in edit row saved, edit row stays open ' + JSON.stringify(r));
    await click('[data-tok]'); await sleep(200);
    // 6) mail to-do with a 20-item checklist: 幾號前 keeps the checklist
    await click('[data-tedit="tx"]'); await sleep(200);
    if (await ev(`!!document.querySelector('.trow.edit')`)) {
      await click('.trow.edit [data-tdm="by"]'); await click('[data-tok]'); await sleep(200);
      r = await ev(`(()=>{const t=window.__dx().TD.find(x=>x.id==='tx');const o=JSON.parse(t.sub);return {by:o.by,items:o.secs.flatMap(s=>s.items).length,pill:document.querySelector('[data-tid="tx"] .tdue').textContent,prog:(document.querySelector('[data-tid="tx"]').textContent.match(/準備 \\d+\\/\\d+/)||[''])[0]}})()`);
      ok(r.by === 1 && r.items === 20 && /前$/.test(r.pill) && r.prog === '準備 1/20', T + ' 三創 set to 幾號前 keeps its 20 items ' + JSON.stringify(r));
      await click('[data-topen="tx"]'); await sleep(300);
      ok(/前完成/.test(await ev(`(document.querySelector('.dx-due')||{}).textContent||''`)), T + ' details panel says 前完成');
      // ticking an item keeps the 幾號前 mark
      await click('[data-dxck]'); await sleep(200);
      ok(await ev(`JSON.parse(window.__dx().TD.find(x=>x.id==='tx').sub).by`) === 1, T + ' ticking an item keeps 幾號前');
      await ev(`(document.querySelector('[data-dxclose]')||{click(){}}).click()`); await sleep(200);
    } else ok(false, T + ' 三創 not on the list');
    // layout: nothing cut or squeezed
    const lay = await ev(`(()=>{const bs=[...document.querySelectorAll('.tdm button')];return {hs:document.documentElement.scrollWidth<=innerWidth,seg:bs.every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().height>=30)}})()`);
    ok(lay.hs && lay.seg, T + ' no sideways scroll, time buttons not cut ' + JSON.stringify(lay));
    await shot('tcat-' + T + '-list');
    // 7) home: 幾號前 shows as 「…前」, only from 2 days before
    await ev(`(()=>{const t=window.__dx().TD;t.push({id:'hb1',t:'交報告',due:'2026-12-04',cat:'工作',src:'me',sub:'{"by":1}'});t.push({id:'hb2',t:'繳房租',due:'2026-12-20',cat:'生活',src:'me',sub:'{"by":1}'});return 1})()`);
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#today'}); await sleep(1400);
    await ev(`(async()=>{${STUB}await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;const td=JSON.parse(JSON.stringify(d.todos));td.push({id:'hb1',t:'交報告',due:'2026-12-04',cat:'工作',src:'me',sub:'{"by":1}'});td.push({id:'hb2',t:'繳房租',due:'2026-12-20',cat:'生活',src:'me',sub:'{"by":1}'});window.__got({todos:td,mails:d.mails,worklog:d.worklog,reads:d.reads,meta:d.meta});document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(500);
    r = await ev(`(()=>{const t=[...document.querySelectorAll('.hm-todo')].map(x=>x.textContent);return {all:t.join(' | ').slice(0,300),rep:t.some(x=>/交報告/.test(x)&&/12\\/4 前/.test(x)),rent:t.some(x=>/繳房租/.test(x))}})()`);
    ok(r.rep && !r.rent, T + ' home: 交報告 shows 12/4 前, 繳房租 (12/20) not yet ' + JSON.stringify(r));
    await shot('tcat-' + T + '-home');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
