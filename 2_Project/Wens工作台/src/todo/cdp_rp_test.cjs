// 12/4 待閱讀「＋ 貼上訊息」: her two real messages (Skel Sans from 心如, 專案管理進度表 that expires in a week), with her real 待閱讀 data.
// Paste → sheet: links, titles, 誰給的, 期限, topic → 放進 N 篇 → list tags, panel fields, 筆記 keeps the markers hidden;
// a bare link still goes straight in; ＋ with nothing opens the sheet; 今天 page lists the expiring link first. 390 + 1440, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
const click = sel => ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return 'missing';b.scrollIntoView({block:'center'});b.click();return 'ok'})()`);
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
const M1 = '你好～～升級版專案管理進度表在這邊！(連結一週後失效 請儘快下載唷)\n這是我花很多時間製作分享給追蹤者的資源，麻煩不要外傳連結給別人，希望對你會有很大的幫助，讓你在工作上表現更加亮眼！！✨\nhttps://user317842.psee.io/9xl5g6';
const M2 = '嗨嗨，我來分享給你囉～\n\n1. Skel Sans 的三軸完整版檔案比較大，如果想連字寬和傾斜角度都一起調，可以到作者的下載頁，挑你喜歡的款式單獨下載：\nhttps://github.com/pacpapapa/skel-sans/releases/latest\n2. 貼文裡的五款字體，我都打包在這裡了！裡面有 Skel Sans 的四種風格，每款都可以調字重。我自己最喜歡筆畫抖抖的 Wiggle (´▽`ʃ♡ƪ)\nhttps://drive.google.com/file/d/1Grg_yu7uV1kUQyhyqVjX6w6DoQDDK9Fv/view?usp=sharing\n\n心如\nJUNORI Design Studio';
const d0 = new Date(), iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const DUE2 = iso(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 2)), DUE2MD = (+DUE2.slice(5, 7)) + '/' + (+DUE2.slice(8));
const DUE = iso(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 7)), DUEMD = (+DUE.slice(5, 7)) + '/' + (+DUE.slice(8));
const paste = (sel, txt) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return 'missing';i.focus();const dt=new DataTransfer();dt.setData('text/plain',${JSON.stringify(txt)});i.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));return 'ok'})()`);
const sheet = () => ev(`(()=>{const w=document.querySelector('.rp-wrap');if(!w||w.hidden)return null;return {n:(w.querySelector('.rp-n')||{}).textContent,ts:[...w.querySelectorAll('[data-rpt]')].map(x=>x.value),from:(w.querySelector('[data-rpfrom]')||{}).value,due:[...w.querySelectorAll('.rp-warn')].map(x=>x.textContent).join(''),topic:(w.querySelector('[data-rptopic][aria-pressed="true"]')||{}).textContent,save:w.querySelector('[data-rpsave]').textContent,dis:w.querySelector('[data-rpsave]').disabled}})()`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception ? m.params.exceptionDetails.exception.description : m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob});
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#reading'}); await sleep(1500);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(500);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`);
    const ph = await ev(`(document.querySelector('[data-rtin="工具"]')||{}).placeholder`);
    ok(ph === '＋ 貼上訊息', T + ' box says ＋ 貼上訊息 ' + ph);
    /* message 2: two links */
    ok(await paste('[data-rtin="工具"]', M2) === 'ok', T + ' pasted 心如 message'); await sleep(300);
    let s = await sheet();
    ok(s && s.n === '2 個 → 2 篇' && s.ts[0] === 'Skel Sans 的三軸完整版' && s.ts[1] === '貼文裡的五款字體' && s.from === '心如 · JUNORI Design Studio' && !s.due && s.topic === '工具' && s.save === '放進 2 篇',
      T + ' sheet: 2 links, titles, 誰給的, no 期限 ' + JSON.stringify(s));
    const box = await ev(`(()=>{const b=document.querySelector('.rp-wrap .rt-sh').getBoundingClientRect();return {l:Math.round(b.left),r:Math.round(b.right),b:Math.round(b.bottom),w:innerWidth,h:innerHeight,sx:document.documentElement.scrollWidth}})()`);
    ok(box.sx <= box.w && (mob ? box.h - box.b <= 12 : box.r === box.w), T + ' sheet placed like 補充資訊, no sideways scroll ' + JSON.stringify(box));
    await shot('rp-' + T + '-sheet2');
    // untick the second, tick back; rename the first
    await click('.rp-wrap [data-rpon="1"]'); s = await sheet(); ok(s.save === '放進待閱讀', T + ' untick → 放進待閱讀 ' + s.save);
    await click('.rp-wrap [data-rpon="1"]'); s = await sheet(); ok(s.save === '放進 2 篇', T + ' tick back ' + s.save);
    await ev(`(()=>{const i=document.querySelector('.rp-wrap [data-rpt="0"]');i.value='Skel Sans 三軸完整版（作者下載頁）';i.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
    await click('.rp-wrap [data-rpsave]'); await sleep(400);
    let st = await ev(`(()=>{const RD=window.__st().RD.filter(r=>/skel-sans|1Grg_yu7/.test(r.url));return RD.map(r=>({t:r.t,cat:r.cat,note:r.note.split('\\n').slice(0,3).join('|'),site:r.site}))})()`);
    ok(st.length === 2 && st.some(r => r.t === 'Skel Sans 三軸完整版（作者下載頁）') && st.some(r => r.t === '貼文裡的五款字體') && st.every(r => r.cat === '工具' && r.note.startsWith('〔誰給的〕心如 · JUNORI Design Studio|')) && st.find(r => r.site === 'drive.google.com').note.includes('|嗨嗨'),
      T + ' new drive row + her old github row (was 「github.com 的連結」) gets the title and 心如, keeping her old 筆記 ' + JSON.stringify(st));
    const rows = await ev(`[...document.querySelectorAll('.rt-card .rt-it')].map(x=>x.innerText.replace(/\\s+/g,' ')).filter(x=>/Skel|五款/.test(x))`);
    ok(rows.length === 2 && rows.every(x => /心如/.test(x) && !/JUNORI/.test(x) && !/有筆記/.test(x)), T + ' rows show 心如 tag ' + JSON.stringify(rows));
    /* message 1: one link that expires */
    await paste('[data-rtin="工具"]', M1); await sleep(300); s = await sheet();
    ok(s && s.n === '1 個' && s.ts[0] === '升級版專案管理進度表' && s.from === '' && s.due === '⏰ ' + DUEMD + ' 前・還有 7 天' && s.save === '放進待閱讀', T + ' sheet: 進度表, 期限 ' + DUEMD + ' ' + JSON.stringify(s));
    await shot('rp-' + T + '-sheet1');
    await click('.rp-wrap [data-rpsave]'); await sleep(400);
    st = await ev(`(()=>{const r=window.__st().RD.find(r=>/psee/.test(r.url));return r&&{t:r.t,n:r.note.split('\\n')[0]}})()`);
    ok(st && st.t === '升級版專案管理進度表' && st.n === '〔期限〕' + DUE, T + ' saved with 期限 ' + JSON.stringify(st));
    const r1 = await ev(`([...document.querySelectorAll('.rt-it')].find(x=>/進度表/.test(x.innerText))||{}).innerText`);
    ok(/⏰ /.test(r1 || '') && r1.includes(DUEMD + ' 前・還有 7 天'), T + ' row shows 期限 ' + (r1 || '').replace(/\s+/g, ' '));
    await shot('rp-' + T + '-list');
    /* panel: 誰給的 / 期限 fields; 筆記 box hides the marker lines and keeps them when edited */
    await ev(`(()=>{const b=[...document.querySelectorAll('[data-rtopen]')].find(x=>/五款/.test(x.innerText));b.click();return 1})()`); await sleep(300);
    let p = await ev(`(()=>{const w=document.querySelector('.rt-wrap:not(.rp-wrap)');return {from:w.querySelector('[data-rpmf]').value,due:w.querySelector('[data-rpmd]').value,note:w.querySelector('[data-rtf="note"]').value.slice(0,6)}})()`);
    ok(p.from === '心如 · JUNORI Design Studio' && p.due === '' && p.note === '嗨嗨，我來分', T + ' panel: 誰給的, empty 期限, 筆記 without marker ' + JSON.stringify(p));
    await ev(`(()=>{const t=document.querySelector('.rt-wrap:not(.rp-wrap) [data-rtf="note"]');t.value='想試 Wiggle\\n'+t.value;t.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
    await ev(`(()=>{const i=document.querySelector('.rt-wrap:not(.rp-wrap) [data-rpmd]');i.value='${DUE}';i.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`); await sleep(200);
    st = await ev(`(()=>window.__st().RD.find(r=>/1Grg_yu7/.test(r.url)).note.split('\\n').slice(0,3).join('|'))()`);
    ok(st === '〔誰給的〕心如 · JUNORI Design Studio|〔期限〕' + DUE + '|想試 Wiggle', T + ' panel edits keep 誰給的 + 期限 ' + st);
    await shot('rp-' + T + '-panel');
    await click('.rt-wrap:not(.rp-wrap) [data-rpmdx]'); await sleep(150);
    st = await ev(`(()=>window.__st().RD.find(r=>/1Grg_yu7/.test(r.url)).note.split('\\n')[1])()`);
    ok(st === '想試 Wiggle', T + ' 不用期限 removes it ' + st);
    await click('.rt-wrap:not(.rp-wrap) [data-rtclose]'); await sleep(200);
    /* a bare link still goes straight in; ＋ with nothing opens the sheet; typing a message there finds links */
    await ev(`(()=>{const i=document.querySelector('[data-rtin="工具"]');i.value='https://example.com/a-b-c';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(300);
    const bare = await ev(`({open:!!document.querySelector('.rp-wrap:not([hidden])'),has:window.__st().RD.some(r=>r.url==='https://example.com/a-b-c')})`);
    ok(!bare.open && bare.has, T + ' bare link added straight away ' + JSON.stringify(bare));
    await click('[data-rtadd="工具"]'); await sleep(200);
    s = await ev(`(()=>{const w=document.querySelector('.rp-wrap');return w&&!w.hidden&&{ta:!!w.querySelector('[data-rpraw]'),dis:w.querySelector('[data-rpsave]').disabled}})()`);
    ok(s && s.ta && s.dis, T + ' ＋ with nothing → empty sheet, save off ' + JSON.stringify(s));
    await ev(`(()=>{const t=document.querySelector('[data-rpraw]');t.value='這篇講排版 https://example.org/type 還有 https://example.org/grid';t.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`); await sleep(150);
    s = await sheet(); ok(s && s.n === '2 個 → 2 篇' && !s.dis, T + ' typed message finds 2 links ' + JSON.stringify(s));
    // paste the same message again → duplicates are flagged and unticked
    await ev(`(()=>{const t=document.querySelector('[data-rpraw]');t.value=${JSON.stringify(M2)};t.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`); await sleep(150);
    s = await ev(`(()=>{const w=document.querySelector('.rp-wrap');return {dup:w.querySelectorAll('.rp-dup').length,dis:w.querySelector('[data-rpsave]').disabled}})()`);
    ok(s.dup === 2 && s.dis, T + ' already-saved links flagged, nothing to add ' + JSON.stringify(s));
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await sleep(100);
    ok(await ev(`!document.querySelector('.rp-wrap:not([hidden])')`), T + ' Esc closes');
    /* 今天: the expiring link first */
    await ev(`location.hash='#today'`); await sleep(500);
    const far = await ev(`[...document.querySelectorAll('.hm-rd .hm-link')].map(a=>a.innerText.replace(/\\s+/g,' '))`);
    ok(!far.some(x => /⏰/.test(x)), T + ' 今天: a link due in 7 days is not pushed up yet ' + JSON.stringify(far));
    await ev(`(()=>{const r=window.__st().RD.find(r=>/psee/.test(r.url));r.note=r.note.replace(/〔期限〕\\S+/,'〔期限〕${DUE2}');location.hash='#reading';return 1})()`); await sleep(300);
    await ev(`location.hash='#today'`); await sleep(500);
    const hm = await ev(`[...document.querySelectorAll('.hm-rd .hm-link')].map(a=>a.innerText.replace(/\\s+/g,' '))`);
    ok(hm.length && /進度表/.test(hm[0]) && hm[0].includes(DUE2MD + ' 前・還有 2 天'), T + ' 今天: due in 2 days → listed first with its 期限 ' + JSON.stringify(hm));
    const sx = await ev(`document.documentElement.scrollWidth<=innerWidth`); ok(sx, T + ' 今天 no sideways scroll');
    await shot('rp-' + T + '-today');
  }
  ok(!errs.length, 'no page errors ' + errs.join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
