// 12/5 (approved mockup 9G7U1YbNdJ8gyWSyJj4YG2): 今天 page — 開賣 in its own box, new 今天的演出 box, 提醒 no longer lists 開賣;
// 今日復盤 has 🙏 感恩筆記 (3 lines) saved with 收工 and shown under the 復盤 line in 工作日誌;
// 待辦 tab shows 📬 信件追蹤 cards from her two real threads (CAPSULE / Lexi S and 三創 錄取, real times from Gmail).
// Her real desk data, 390 + 1440, light + dark.
const fs = require('fs'), path = require('path'); const MOCK = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}, errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
async function shot(name) { const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(MOCK, 'shots', name + '.png'), Buffer.from(r.data, 'base64')); }
const LOAD = fs.readFileSync(path.join(__dirname, 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
const d0 = new Date(), iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const TK = iso(d0), TM = iso(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 1));
// her real threads (iamsyuanyu.chen inbox), times = Gmail dates in +08:00, gists = what mxGist_ makes of each body
const LEXI = [
  {m: 1, w: '', at: '2026-11-25 18:13', k: '我是宣瑜，日前看到您在Threads釋出徵人資訊，故想應徵 CAPSULE 的「創作者商案業務 Creator Business Buddy」一職。'},
  {m: 0, w: 'Lexi S', at: '2026-11-27 18:39', k: '感謝來信和提供履歷！請問你下週三 12/2 5pm有空線上聊聊嗎？謝謝😊'},
  {m: 1, w: '', at: '2026-11-27 18:59', k: '很開心收到您的回覆 下週三12/2 下午17:00的時間沒有問題的！ 請再告訴我需準備的通訊軟體或相關資料'},
  {m: 0, w: 'Lexi S', at: '2026-11-30 12:37', k: '已發出Google日曆邀請，再請協助確認，當天線上見，謝謝！'},
  {m: 1, w: '', at: '2026-11-30 13:48', k: '實在很不好意思我這邊未收到Google日曆邀請， 是否方便再提供我google日曆連結？ 謝謝您！'},
  {m: 1, w: '', at: '2026-12-02 11:14', k: '由於我這邊Google行事曆未能出現您的行程邀請，我這邊也試著發出行程邀請，連結如下'},
  {m: 0, w: 'Lexi S', at: '2026-12-02 11:18', k: '已收到日曆邀約，下午線上見，謝謝！'}];
const SYN = [
  {m: 0, w: '何建明(Noah Ho)', at: '2026-11-27 17:43', k: '恭喜您通過甄選程序，正式獲得錄取，成為我們的工作夥伴 請您務必於收到後2日內，以電子郵件回覆報到意願'},
  {m: 1, w: '', at: '2026-11-29 13:24', k: '感謝貴司的錄取通知，很榮幸能加入三創團隊！ 謹回覆報到意願如下：'},
  {m: 1, w: '', at: '2026-12-03 17:08', k: '新人報到自我介紹的表單已填寫完成， 半身照電子檔如附件，'}];
const CAL = {cals: [{k: 'me', label: '個人'}, {k: 'lv', label: 'LIVE王 演出'}, {k: 'lt', label: 'LIVE王 售票'}],
  events: [{t: '測試演出甲', s: TK + 'T19:30', e: TK + 'T21:30', all: false, k: 'lv', loc: '測試場館'},
    {t: '測試售票乙', s: TK + 'T12:00', e: TK + 'T12:30', all: false, k: 'lt', loc: '售票系統', url: 'https://example.com/'},
    {t: '測試售票丙', s: TM + 'T11:00', e: TM + 'T11:30', all: false, k: 'lt'},
    {t: '測試售票丁（後天）', s: iso(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 2)) + 'T11:00', e: '', all: false, k: 'lt'}]};
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception ? m.params.exceptionDetails.exception.description : m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  const fail = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail.push(m); };
  const open = async (p, th) => {
    await send('Page.navigate', {url: 'http://localhost:8765/_preview_tmp.html?' + Date.now() + '#' + p}); await sleep(1400);
    await ev(`(()=>{const cal=${JSON.stringify(CAL)};window.google={script:{run:new Proxy({},{get:(t,k)=>{let ok=()=>{};const o=new Proxy({},{get:(_,f)=>f==='withSuccessHandler'?(fn=>{ok=fn;return o}):f==='withFailureHandler'?(()=>o):((...a)=>setTimeout(()=>ok(f==='getEvents'?cal:f==='peekLink'?{t:'',desc:''}:{}),30))});return o[k]}})}};return 1})()`);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(300);
    // the real mail rows get their threads; the calendar call answers with LIVE王 shows/sales for today
    await ev(`(()=>{const d=window.__dxData;d.mails.forEach(m=>{if(m.id==='1a21c63905044b0a')m.tl=${JSON.stringify(JSON.stringify(SYN))};if(/^f:1a2122f4dbc38b4c:/.test(m.id))m.tl=${JSON.stringify(JSON.stringify(LEXI))}});
      const cal=${JSON.stringify(CAL)},run0=google.script.run;
      google.script.run=new Proxy({},{get:(t,k)=>{let ok=()=>{};const o=new Proxy({},{get:(_,f)=>f==='withSuccessHandler'?(fn=>{ok=fn;return o}):f==='withFailureHandler'?(()=>o):((...a)=>setTimeout(()=>ok(f==='getEvents'?cal:f==='peekLink'?{t:'',desc:''}:{}),30))});return o[k]}});return 1})()`);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(500);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`); await sleep(200);
  };
  for (const [w, h, mob, tag] of [[390, 844, true, '390'], [1440, 900, false, '1440']]) for (const th of ['light', 'dark']) {
    const T = tag + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: mob});
    await open('today', th); await sleep(400);
    const td = await ev(`(()=>{const q=s=>[...document.querySelectorAll(s)];const box=s=>{const b=document.querySelector(s);return b?{h:b.querySelector('h2').textContent,rows:[...b.querySelectorAll('.hm-ri')].map(r=>r.innerText.replace(/\\s+/g,' ').trim())}:null};
      const order=q('.hm-grid .hm-box').filter(b=>b.offsetHeight).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top||a.getBoundingClientRect().left-b.getBoundingClientRect().left).map(b=>b.querySelector('h2').textContent.replace(/^\\S+\\s/,''));
      return {tix:box('.hm-tix'),gig:box('.hm-gig'),rem:box('.hm-rem'),order,hs:document.documentElement.scrollWidth<=innerWidth}})()`);
    ok(td.tix && td.tix.rows.length === 2 && /測試售票乙.*今天 12:00 開賣.*今天.*購票頁/.test(td.tix.rows[0]) && /測試售票丙.*明天 11:00 開賣.*明天/.test(td.tix.rows[1]), T + ' 🎫 開賣 box: today then tomorrow, not the day after ' + JSON.stringify(td.tix && td.tix.rows));
    ok(td.gig && td.gig.rows.length === 1 && /19:30.*測試演出甲.*測試場館/.test(td.gig.rows[0]), T + ' 🎤 今天的演出: time, show, venue ' + JSON.stringify(td.gig && td.gig.rows));
    ok(!td.rem || !td.rem.rows.some(r => /開賣/.test(r)), T + ' 提醒 no longer lists 開賣 ' + JSON.stringify(td.rem && td.rem.rows));
    if (mob) ok(td.order.join('>').indexOf('提醒>開賣>今天的演出') >= 0 && td.order[0] === '今天優先', T + ' phone order: ' + td.order.join(' > '));
    else ok(await ev(`(()=>{const c=[...document.querySelectorAll('.hm-col')];return c.length===2&&c[1].querySelector('.hm-tix')&&c[1].querySelector('.hm-gig')&&c[0].querySelector('.hm-pri')?1:0})()`) === 1, T + ' desktop: 開賣 and 演出 sit in the right column under 提醒');
    ok(td.hs, T + ' no sideways scroll');
    await ev(`(()=>{const b=document.querySelector('.hm-tix');b&&b.scrollIntoView({block:'center'});return 1})()`); await sleep(200); await shot('t5-' + T + '-today');
    // 今日復盤 with 感恩筆記
    await ev(`(()=>{const b=document.createElement('button');b.dataset.hmrv='';document.getElementById('page').appendChild(b);b.click();return 1})()`); await sleep(600);
    const rv = await ev(`(()=>{const s=document.querySelector('.hm-rv');if(!s)return null;const ins=[...s.querySelectorAll('[data-hmgr]')];return {n:ins.length,lab:(s.querySelector('.hm-grs b')||{}).textContent,ph:ins[0]&&ins[0].placeholder,fs:ins[0]&&getComputedStyle(ins[0]).fontSize,
      order:[...s.querySelectorAll('.hm-rvsec > b')].map(b=>b.textContent.slice(0,6))}})()`);
    ok(rv && rv.n === 3 && /感恩筆記/.test(rv.lab) && rv.fs === '16px', T + ' 復盤 has 🙏 感恩筆記 with 3 lines (16px, no zoom on iPhone) ' + JSON.stringify(rv));
    ok(rv && rv.order.indexOf('一句話記下今') < rv.order.findIndex(x => /感恩/.test(x)), T + ' 感恩筆記 comes after 一句話記下今天');
    const typeIn = async (sel, txt) => { await ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});i.focus();i.value=${JSON.stringify(txt)};i.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`); };
    await ev(`document.querySelector('[data-hmfeel="🙂"]').click()`); await sleep(200);
    await typeIn('#hmNote', '測試一句話'); await typeIn('[data-hmgr="0"]', '感謝測試一'); await typeIn('[data-hmgr="2"]', '感謝測試三');
    await ev(`(()=>{document.querySelector('.hm-rv').scrollIntoView({block:'center'});return 1})()`); await sleep(200); await shot('t5-' + T + '-rv');
    await ev(`document.querySelector('[data-hmsave]').click()`); await sleep(600);
    const after = await ev(`(()=>{const s=document.querySelector('.hm-rv.done');return s?s.innerText.replace(/\\s+/g,' '):''})()`);
    ok(/收工了 ✓ 🙂 測試一句話/.test(after) && /🙏 感恩測試一/.test(after.replace('感謝', '感恩')) && /🙏 感謝測試三/.test(after), T + ' 收工 once saves both; done card lists them: ' + after);
    await ev(`location.hash='#worklog'`); await sleep(600);
    const wl = await ev(`(()=>{const sec=[...document.querySelectorAll('.wday')].find(s=>s.querySelector('.wmood'));if(!sec)return null;return [...sec.querySelectorAll('.wlist > *')].map(x=>x.innerText.replace(/\\s+/g,' ').replace('✎','').trim()).slice(0,4)})()`);
    ok(wl && /測試一句話/.test(wl[0]) && /🙏 感謝測試一/.test(wl[1]) && /🙏 感謝測試三/.test(wl[2]), T + ' 工作日誌: 🙏 lines right under the 復盤 line ' + JSON.stringify(wl));
    await ev(`(()=>{const s=[...document.querySelectorAll('.wday')].find(s=>s.querySelector('.wmood'));s.scrollIntoView({block:'center'});return 1})()`); await sleep(300); await shot('t5-' + T + '-wl');
    // 信件追蹤 in 待辦
    await ev(`location.hash='#todo'`); await sleep(600);
    const mt = await ev(`(()=>{const s=document.querySelector('.mt-sec');if(!s)return null;const cs=[...s.querySelectorAll('.mt-card')];
      const tabs=[...document.querySelectorAll('[data-ttab]')].map(b=>b.textContent);
      const before=s.compareDocumentPosition(document.querySelector('.tdone-tg'))&Node.DOCUMENT_POSITION_FOLLOWING;
      return {tabs,before:!!before,cards:cs.map(c=>({ti:c.querySelector('.mt-ti b').textContent,sub:c.querySelector('.mt-ti small').textContent,pill:c.querySelector('.mt-h .mt-pill').textContent,
        steps:[...c.querySelectorAll('.mt-steps i')].map(i=>i.className||'-').join(','),labels:[...c.querySelectorAll('.mt-sl span')].map(s=>s.textContent),
        msgs:[...c.querySelectorAll('.mt-m')].map(m=>m.querySelector('.mt-w').innerText.replace(/\\s+/g,' ')),more:(c.querySelector('.mt-more')||{}).textContent||'',todo:c.querySelector('.mt-todo').textContent})),hs:document.documentElement.scrollWidth<=innerWidth}})()`);
    ok(mt && mt.tabs.length === 2 && mt.before, T + ' 信件追蹤 sits inside the 待辦 tab (no new tab), above 已完成 ' + JSON.stringify(mt && mt.tabs));
    const syn = mt && mt.cards.find(c => /三創/.test(c.ti)), lex = mt && mt.cards.find(c => /創作者商案/.test(c.ti));
    ok(syn && syn.sub === '何建明(Noah Ho) · 3 封' && syn.labels.join('|') === '錄取|回覆意願|寄資料|12/7 報到' && syn.steps === 'done,done,done,now' && syn.pill === '12/7 報到', T + ' 三創: 錄取 → 回覆意願 → 寄資料 → 12/7 報到 ' + JSON.stringify(syn));
    ok(syn && /妳 11\/29（日） 13:24 1 天 19 小時後回 在期限內/.test(syn.msgs[1]), T + ' 三創: her reply time, how long it took, within the 2-day limit: ' + (syn && syn.msgs[1]));
    ok(lex && lex.sub === 'Lexi S · 7 封' && lex.labels.join('|') === '應徵|約面試|面試 12/2|等結果' && lex.steps === 'done,done,done,now' && lex.pill === '等結果', T + ' CAPSULE (interview 12/2 is over → 等結果, not 等妳回): 應徵 → 約面試 → 面試 12/2 → 等結果 ' + JSON.stringify(lex && [lex.labels, lex.steps, lex.pill]));
    ok(lex && lex.msgs.length === 3 && /前面還有 4 封/.test(lex.more) && /Lexi S 12\/2 11:18/.test(lex.msgs[2]), T + ' CAPSULE: last 3 messages, 4 older folded ' + JSON.stringify(lex && lex.msgs));
    await ev(`(()=>{const c=[...document.querySelectorAll('.mt-card')].find(c=>/創作者商案/.test(c.textContent));c.querySelector('[data-mtx]').click();return 1})()`); await sleep(400);
    const all = await ev(`(()=>{const c=[...document.querySelectorAll('.mt-card')].find(c=>/創作者商案/.test(c.textContent));return [...c.querySelectorAll('.mt-m')].map(m=>m.querySelector('.mt-w').innerText.replace(/\\s+/g,' '))})()`);
    ok(all.length === 7 && /妳 11\/27 18:59 20 分鐘後回/.test(all[2]) && /妳 11\/30 13:48 1 小時 11 分後回/.test(all[4]), T + ' tap → all 7, with reply gaps ' + JSON.stringify([all[2], all[4]]));
    ok(mt && mt.hs, T + ' no sideways scroll');
    await ev(`(()=>{document.querySelector('.mt-sec').scrollIntoView({block:'start'});return 1})()`); await sleep(300); await shot('t5-' + T + '-mt');
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? fail.length + ' FAILED' : 'ALL OK'); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
