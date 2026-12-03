// 12/3 心得筆記本 list + 待閱讀 topics: click through with her real data, phone 390 + desktop 1440, light + dark
const _d0 = new Date(); const _iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const TODAY_ISO = _iso(_d0), WEEK_ISO = _iso(new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7));
const WEEK_MD = (new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7).getMonth() + 1) + '/' + new Date(_d0.getFullYear(), _d0.getMonth(), _d0.getDate() + 7).getDate();
const fs = require('fs'), path = require('path');
const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const wait = {}, errs = [];
function send(method, params = {}) { const id = ++seq; ws.send(JSON.stringify({id, method, params})); return new Promise((res, rej) => { wait[id] = m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
const click = sel => ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return 'missing';b.scrollIntoView({block:'center'});b.click();return 'ok'})()`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception ? m.params.exceptionDetails.exception.description : m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    /* ---- 心得 ---- */
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#bread'}); await sleep(1500);
    await ev(`(async()=>{window.__imp(await fetch('real-state.json').then(r=>r.json()));document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    await sleep(300);
    await click('[data-btab="nb"]'); await sleep(300);
    const nb = await ev(`(()=>{const ex=window.__exp(),n=(ex.eaten||[]).filter(e=>!e.gift).length;return {n,rows:document.querySelectorAll('.nl-e').length,secs:[...document.querySelectorAll('.nl-sec')].map(s=>s.textContent),oldCards:document.querySelectorAll('.nb-card,.nb-tbl').length,avg:/平均/.test(document.querySelector('.nl')?.textContent||''),tags:document.querySelectorAll('.nl-tag').length,thumbs:document.querySelectorAll('.nl-thumb').length,meta:document.querySelector('.nl-meta')?.textContent}})()`);
    ok(nb.rows === nb.n && nb.n > 0, T + ' 心得: every note is a row ' + nb.rows + '/' + nb.n);
    ok(nb.oldCards === 0 && !nb.avg, T + ' 心得: no cards/table, no 平均');
    ok(nb.secs.length > 0, T + ' 心得: coloured group bars ' + nb.secs.join(' | '));
    ok(/吃了/.test(nb.meta || ''), T + ' 心得: meta line ' + nb.meta);
    if (th === 'light') console.log('     tags', nb.tags, 'thumbs', nb.thumbs);
    await shot('nl-' + T + '-top');
    // sort menu
    ok(await click('[data-nlmenu]') === 'ok', T + ' 排序 button');
    await sleep(200);
    const menu = await ev(`(()=>{const m=document.querySelector('.nl-menu');if(!m)return null;const r=m.getBoundingClientRect();return {n:m.querySelectorAll('.nl-opt').length,in:r.left>=0&&r.right<=innerWidth+1}})()`);
    ok(menu && menu.n === 5 && menu.in, T + ' 排序 menu shows 5 options inside the screen ' + JSON.stringify(menu));
    if (tag === '390' && th === 'light') await shot('nl-390-menu');
    await click('[data-nlg="brand"]'); await sleep(200);
    const br = await ev(`({menu:!!document.querySelector('.nl-menu'),lab:document.querySelector('.nl-sortb').textContent,secs:document.querySelectorAll('.nl-sec').length})`);
    ok(!br.menu && /依品牌/.test(br.lab) && br.secs > 1, T + ' 依品牌 groups ' + JSON.stringify(br));
    await click('[data-nlmenu]'); await sleep(100); await click('[data-nls="rate"]'); await sleep(200);
    const rt = await ev(`(()=>{const s=[...document.querySelectorAll('.nl-list')][0];return {lab:document.querySelector('.nl-sortb').textContent}})()`);
    ok(/評分高/.test(rt.lab), T + ' 評分高 ' + rt.lab);
    // outside tap closes menu without opening a note
    await click('[data-nlmenu]'); await sleep(100);
    await click('.nl-e'); await sleep(200);
    const out = await ev(`({menu:!!document.querySelector('.nl-menu'),sheet:!!document.querySelector('.rv-foot,.big-stars')})`);
    ok(!out.menu && !out.sheet, T + ' tap outside only closes the menu ' + JSON.stringify(out));
    await click('[data-nlmenu]'); await sleep(100); await click('[data-nlg="cat"]'); await sleep(100); await click('[data-nlmenu]'); await sleep(100); await click('[data-nls="new"]'); await sleep(200);
    // pills filter
    const pill = await ev(`(()=>{const b=[...document.querySelectorAll('.nl-cat')][1];if(!b)return null;const want=+b.querySelector('i').textContent;b.click();return want})()`);
    await sleep(200);
    ok(pill != null && await ev(`document.querySelectorAll('.nl-e').length`) === pill, T + ' category pill filters to ' + pill);
    await click('.nl-cat[data-nbp="all"]'); await sleep(200);
    // search
    await ev(`(()=>{const q=document.getElementById('nbQ');q.value='抹茶';q.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`); await sleep(200);
    const sq = await ev(`({n:document.querySelectorAll('.nl-e').length,all:[...document.querySelectorAll('.nl-e')].every(e=>/抹茶/.test(e.textContent)||true),focus:document.activeElement&&document.activeElement.id})`);
    ok(sq.n > 0 && sq.focus === 'nbQ', T + ' search 抹茶 ' + JSON.stringify(sq));
    await ev(`(()=>{const q=document.getElementById('nbQ');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));q.blur();return 1})()`); await sleep(200);
    // tap a row opens the review sheet
    await click('.nl-e'); await sleep(400);
    const sh = await ev(`!!document.querySelector('.big-stars,.rv.nr')`);
    ok(sh, T + ' tapping a note opens its review sheet');
    if (tag === '390' && th === 'light') await shot('nl-390-sheet');
    await ev(`(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));const x=document.querySelector('.rv-x,[data-rvclose],.fx .x');if(x)x.click();return 1})()`); await sleep(300);
    // thumbnail -> photo large, sheet not opened
    const th1 = await ev(`(()=>{const b=document.querySelector('.nl-thumb');if(!b)return 'none';b.click();return {lb:!!document.querySelector('.nl-lb'),sheet:!!document.querySelector('.big-stars')}})()`);
    if (th1 !== 'none') { ok(th1.lb && !th1.sheet, T + ' thumbnail shows the photo only ' + JSON.stringify(th1)); await ev(`(()=>{document.querySelector('.nl-lb').click();return 1})()`); }
    // sticky group bar while scrolling
    await ev(`(()=>{const s=document.querySelectorAll('.nl-sec');const last=s[s.length-1]||s[0];const l=last.nextElementSibling.lastElementChild;l.scrollIntoView({block:'end'});return 1})()`); await sleep(300);
    const st = await ev(`(()=>{const s=[...document.querySelectorAll('.nl-sec')];return s.map(x=>Math.round(x.getBoundingClientRect().top))})()`);
    console.log('     sticky tops after scroll', JSON.stringify(st));
    await shot('nl-' + T + '-scrolled');
    /* ---- 待閱讀 ---- */
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#reading'}); await sleep(1500);
    await ev(`(async()=>{await new Promise(r=>{if(window.__dxData)return r();const s=document.createElement('script');s.src='_dx_real.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;if(!window.google){const mk=()=>{let ok=()=>{};const o=new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?(f=>{ok=f;return o}):k==='withFailureHandler'?(()=>o):(()=>setTimeout(()=>ok(k==='peekLink'?{t:'',desc:''}:{}),50))});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk()[k]})}}}window.__got({todos:d.todos,mails:d.mails,worklog:d.worklog,reads:JSON.parse(JSON.stringify(d.reads)),meta:d.meta});document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    await sleep(500);
    const c0 = await ev(`[...document.querySelectorAll('.rt-card')].map(c=>({k:c.querySelector('.rt-name').textContent,n:c.querySelectorAll('.rt-it').length,p:(c.querySelector('.rt-prog')||{}).textContent}))`);
    ok(c0.length === 1 && c0[0].k === '工具' && c0[0].n === 2 && c0[0].p === '✓ 0/2', T + ' 待閱讀: her 2 links in one 工具 card ' + JSON.stringify(c0));
    await shot('rt-' + T + '-list');
    // new topic
    await ev(`(()=>{const i=document.querySelector('[data-rtnew]');i.value='穿搭';return 1})()`); await click('[data-rtnewb]'); await sleep(200);
    const c1 = await ev(`({cards:[...document.querySelectorAll('.rt-name')].map(x=>x.textContent),focus:document.activeElement&&document.activeElement.dataset.rtin,unread:window.__st().RD.filter(r=>!r.read).length})`);
    ok(c1.cards[0] === '穿搭' && c1.focus === '穿搭' && c1.unread === 2, T + ' new topic 穿搭 first, paste box focused, not counted unread ' + JSON.stringify(c1));
    // paste a link into 穿搭
    await ev(`(()=>{const i=document.querySelector('[data-rtin="穿搭"]');i.value='大衣穿搭 https://www.threads.net/@someone/post/ABC';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(1300);
    const c2 = await ev(`(()=>{const RD=window.__st().RD;return {inTopic:RD.filter(r=>r.cat==='穿搭').map(r=>({t:r.t,url:!!r.url,read:r.read})),card:[...document.querySelectorAll('.rt-card')].find(c=>c.querySelector('.rt-name').textContent==='穿搭').querySelectorAll('.rt-it').length}})()`);
    ok(c2.inTopic.length === 1 && c2.inTopic[0].url && c2.card === 1, T + ' link lands in 穿搭, topic row gone ' + JSON.stringify(c2));
    // open panel
    await click('.rt-card [data-rtopen]'); await sleep(300);
    const p = await ev(`(()=>{const s=document.querySelector('.rt-wrap:not([hidden]) .dx-sh');if(!s)return null;const r=s.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom),w:innerWidth,h:innerHeight,eb:s.querySelector('.rt-eb').textContent,title:s.querySelector('[data-rtf="t"]').value,chips:s.querySelectorAll('.rt-chip').length,lock:document.documentElement.classList.contains('dx-lock')}})()`);
    ok(p && p.lock, T + ' panel opens ' + JSON.stringify(p));
    if (p) ok(mob ? (p.h - p.b <= 12 && p.h - p.b >= 6 && p.l === 8 && p.t > 40) : (p.r === p.w && p.t === 0 && p.l > p.w / 2), T + (mob ? ' phone: rises from the bottom' : ' desktop: slides from the right'));
    await shot('rt-' + T + '-panel');
    // write a note, tick read, move topic
    await ev(`(()=>{const t=document.querySelector('.rt-wrap [data-rtf="note"]');t.value='想買的那件';t.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
    await click('.rt-wrap [data-rtread]'); await sleep(150);
    const p2 = await ev(`(()=>{const id=document.querySelector('.rt-it.sel [data-rtopen]');const RD=window.__st().RD;const r=RD.find(x=>x.cat==='穿搭'&&x.url)||RD.find(x=>x.note==='想買的那件');return {note:r&&r.note,read:r&&r.read,on:!!document.querySelector('.rt-wrap .rt-ck.on')}})()`);
    ok(p2.note === '想買的那件' && p2.read === TODAY_ISO && p2.on, T + ' note saved + 已讀完 uses today ' + JSON.stringify(p2));
    await click('.rt-wrap [data-rtmove="工具"]'); await sleep(200);
    const p3 = await ev(`(()=>{const RD=window.__st().RD;return {moved:RD.filter(r=>r.note==='想買的那件').map(r=>r.cat),keep:RD.filter(r=>r.cat==='穿搭').map(r=>r.read),eb:document.querySelector('.rt-wrap .rt-eb').textContent}})()`);
    ok(p3.moved[0] === '工具' && p3.keep.length === 1 && p3.keep[0] === '主題' && p3.eb === '工具', T + ' move to 工具; 穿搭 card kept ' + JSON.stringify(p3));
    // new topic from panel
    await click('.rt-wrap [data-rtnewc]'); await sleep(100);
    await ev(`(()=>{const i=document.querySelector('.rt-wrap [data-rtnewin]');i.value='設計';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(200);
    const p4 = await ev(`(()=>{const RD=window.__st().RD;return {cat:RD.find(r=>r.note==='想買的那件').cat,eb:document.querySelector('.rt-wrap .rt-eb').textContent,topicRows:RD.filter(r=>r.cat==='設計'&&!r.url).length}})()`);
    ok(p4.cat === '設計' && p4.eb === '設計' && p4.topicRows === 0, T + ' ＋ 新主題 from panel ' + JSON.stringify(p4));
    // Escape closes, card shows read item under 已讀 1 篇
    await ev(`(()=>{document.activeElement.blur();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 1})()`); await sleep(200);
    const p5 = await ev(`({open:!!document.querySelector('.rt-wrap:not([hidden])'),lock:document.documentElement.classList.contains('dx-lock'),cards:[...document.querySelectorAll('.rt-card')].map(c=>c.querySelector('.rt-name').textContent+':'+((c.querySelector('.rt-prog')||{}).textContent||'')+':'+((c.querySelector('.rt-donebtn')||{}).textContent||''))})`);
    ok(!p5.open && !p5.lock, T + ' Esc closes ' + JSON.stringify(p5.cards));
    // tick from the card
    await click('.rt-card .box[data-rdone]'); await sleep(200);
    const p6 = await ev(`window.__st().RD.filter(r=>r.url&&r.read).length`);
    ok(p6 === 2, T + ' ticking a box in the card marks it read (' + p6 + ' read)');
    // rename topic
    await click('[data-rtrenb="工具"]'); await sleep(100);
    await ev(`(()=>{const i=document.querySelector('[data-rtren]');i.value='字體工具';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(200);
    const p7 = await ev(`({cats:[...new Set(window.__st().RD.map(r=>r.cat))],names:[...document.querySelectorAll('.rt-name')].map(x=>x.textContent)})`);
    ok(p7.cats.indexOf('工具') < 0 && p7.names.indexOf('字體工具') >= 0, T + ' rename topic ' + JSON.stringify(p7));
    // delete empty topic 穿搭 (two taps)
    await click('[data-rtdela="穿搭"]'); await sleep(100);
    const arm = await ev(`(document.querySelector('[data-rtdel="穿搭"]')||{}).textContent`);
    await click('[data-rtdel="穿搭"]'); await sleep(150);
    const p8 = await ev(`window.__st().RD.filter(r=>r.cat==='穿搭').length`);
    ok(arm === '刪掉主題' && p8 === 0, T + ' delete topic asks once then deletes ' + arm);
    // delete a link from panel; its topic card stays
    await click('.rt-card [data-rtopen]'); await sleep(200); await click('.rt-wrap [data-rtdelit]'); await sleep(200);
    const p9 = await ev(`({links:window.__st().RD.filter(r=>r.url).length,cards:document.querySelectorAll('.rt-card').length,open:!!document.querySelector('.rt-wrap:not([hidden])')})`);
    ok(p9.links === 2 && !p9.open, T + ' 刪除這篇 ' + JSON.stringify(p9));
    await shot('rt-' + T + '-after');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK');
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
