// Daily log page test with her real desk data: node 99_TEMP/todo/cdp_dl_test.cjs <outdir>
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const out = process.argv[2] || '99_TEMP'; const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const LOAD = th => `(async()=>{await new Promise(r=>{const s=document.createElement('script');s.src='_dx_real_dl.js?'+Date.now();s.onload=r;document.head.appendChild(s)});const d=window.__dxData;
  if(!window.__stub){window.__stub=1;const mk=()=>{let ok=()=>{};const o=new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?(f=>{ok=f;return o}):k==='withFailureHandler'?(()=>o):(()=>setTimeout(()=>ok({}),50))});return o};window.google={script:{run:new Proxy({},{get:(t,k)=>mk()[k]})}}}
  window.__got({todos:d.todos,mails:d.mails,worklog:d.worklog,reads:JSON.parse(JSON.stringify(d.reads)),meta:d.meta});
  window.__in('OM.length=0;'+JSON.stringify(d.om)+'.forEach(function(o){OM.push(o)});render()');
  document.documentElement.setAttribute('data-theme','${th}');return 1})()`;
const click = sel => ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return 0;b.click();return 1})()`);
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page' && !/atlassian/.test(p.url)) || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: w < 721});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#worklog'}); await sleep(1500);
    await ev(LOAD(th)); await sleep(800);
    await ev(`(()=>{location.hash='#worklog';return 1})()`); await sleep(400);
    ok(await ev(`(document.querySelector('.dl-tt')||{}).textContent||''`) === 'Daily log每日紀錄', tag + ' title Daily log + 每日紀錄');
    ok(await ev(`document.querySelectorAll('.dl-day.open').length`) === 0, tag + ' every day starts folded');
    ok(/Daily log/.test(await ev(`[...document.querySelectorAll('.nav-item[data-p="worklog"] .nav-t')].map(x=>x.textContent).join('|')`)), tag + ' sidebar says Daily log');
    ok((await ev(`(document.querySelector('[data-dlday="2026-12-05"] .dl-mood')||{}).textContent`)) === '😄', tag + ' 12/5 folded row shows only its mood');
    await shot(out, 'dl-' + tag + '-folded.png', w);
    await click('[data-dlday="2026-12-05"]'); await sleep(400);
    ok(await ev(`document.querySelectorAll('.dl-day.open .dl-blk').length`) === 4, tag + ' open day has four parts');
    ok(await ev(`[...document.querySelectorAll('.dl-day.open .dl-sh')].map(x=>x.textContent.replace(/\\d.*$/,'').replace('自動','')).join('|')`) === '🕒 時間軸|💼 工作日誌|🌙 復盤|🙏 感恩日記', tag + ' parts in her order');
    ok(await ev(`document.querySelectorAll('.dl-day.open .dl-rv p').length`) >= 2, tag + ' review keeps her paragraphs');
    ok(await ev(`!document.querySelector('.dl-day.open .dl-rv b,.dl-day.open .dl-rv h3,.dl-day.open .dl-rv strong')`), tag + ' review has no made-up title');
    ok(await ev(`document.querySelectorAll('.dl-day.open .dl-gr li').length`) === 3, tag + ' three thanks slots');
    ok(await ev(`/三明治自己來 到店/.test(document.querySelector('.dl-day.open').textContent)`), tag + ' parcel arrival on the 12/5 timeline');
    await shot(out, 'dl-' + tag + '-open125.png', w, true);
    await click('[data-dlday="2026-12-05"]'); await click('[data-dlday="2026-12-04"]'); await sleep(300);
    ok(await ev(`(()=>{const d=document.querySelector('.dl-day.open');return /12:42/.test(d.textContent)&&/寄給 分工合作/.test(d.textContent)&&/早上|中午/.test(d.textContent)})()`), tag + ' 12/4 mail sits at 12:42 under 中午');
    await click('[data-dlday="2026-12-04"]');
    // write today
    await click('.dl-ph [data-dlw]'); await sleep(400);
    const phone = w < 721;
    ok(await ev(phone ? `!!document.querySelector('#dlSheet .dl-sheet')` : `!!document.querySelector('.dl-day.open .dl-wf.inline')`), tag + (phone ? ' writer is a bottom sheet' : ' writer sits inside today'));
    if (phone) { const r = await ev(`(()=>{const s=document.querySelector('.dl-sheet').getBoundingClientRect();return [s.left,s.right,s.bottom,innerWidth,innerHeight]})()`); ok(r[0] >= 4 && r[1] <= r[3] - 4 && r[2] <= r[4], tag + ' sheet inside the screen with space around'); }
    await shot(out, 'dl-' + tag + '-write.png', w);
    await click('[data-dlfeel="🫶🏻"]');
    await ev(`(()=>{const t=document.getElementById('dlNote');t.value='今天把 Daily log 改好了';t.dispatchEvent(new Event('input',{bubbles:true}));['天氣很好','Yoyo','可以記半顆'].forEach((v,i)=>{const f=document.querySelector('[data-dlgr="'+i+'"]');f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}))});return 1})()`);
    await click('[data-dlwok]'); await sleep(400);
    const saved = await ev(`window.__in('JSON.stringify((WL.filter(function(x){return x.d===isoD(TODAY)})[0]||{items:[]}).items.map(function(i){return i.s+":"+i.t}))')`);
    ok(/復盤:🫶🏻 今天把 Daily log 改好了/.test(saved) && (saved.match(/感恩:/g) || []).length === 3, tag + ' saved mood + review + three thanks: ' + saved);
    ok(await ev(`!document.getElementById('dlSheet')`), tag + ' sheet closes after 存');
    ok((await ev(`(document.querySelector('[data-dlday="'+window.__in('isoD(TODAY)')+'"] .dl-mood')||{}).textContent`)) === '🫶🏻', tag + ' today row shows the chosen mood');
    // edit it again: prefilled
    await click('.dl-ph [data-dlw]'); await sleep(300);
    ok(await ev(`document.getElementById('dlNote').value==='今天把 Daily log 改好了'&&document.querySelector('[data-dlfeel="🫶🏻"]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-dlgr="2"]').value==='可以記半顆'`), tag + ' ✎ opens with what she wrote');
    await click('[data-dlwx]'); await sleep(200);
    // 補一筆
    const today = await ev(`window.__in('isoD(TODAY)')`);
    if (!(await ev(`!!document.querySelector('[data-dlday="${today}"]')&&document.querySelector('[data-dlday="${today}"]').getAttribute('aria-expanded')==='true'`))) await click(`[data-dlday="${today}"]`);
    await sleep(200); await click(`[data-dladd="${today}"]`); await sleep(200);
    await ev(`(()=>{const f=document.getElementById('dlAddIn');f.value='跟 Yoyo 去看展';f.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`); await sleep(300);
    ok(await ev(`window.__in('(function(){var d=WL.filter(function(x){return x.d===isoD(TODAY)})[0];var i=d&&d.items.filter(function(x){return x.t==="跟 Yoyo 去看展"})[0];return !!(i&&/^\\\\d\\\\d:\\\\d\\\\d$/.test(i.tm))})()')`), tag + ' 補一筆 saves with the time now');
    ok(await ev(`/跟 Yoyo 去看展/.test(document.querySelector('.dl-day.open .dl-lane').textContent)`), tag + ' 補一筆 shows on the timeline');
    ok(await ev(`!/跟 Yoyo 去看展/.test((document.querySelector('.dl-day.open .dl-wl')||{textContent:''}).textContent)`), tag + ' 補一筆 stays out of the work log');
    ok(await ev(`(document.querySelector('.dl-day.open .dl-ml')||{}).textContent==='今天的心情'`), tag + ' today says 今天的心情');
    // tick a to-do → stamped
    ok(await ev(`window.__in('(function(){var t=TD.filter(function(x){return !x.done})[0];if(!t)return true;t.done=isoD(TODAY);deskSave();var ok=/^\\\\d\\\\d:\\\\d\\\\d$/.test(t.at||"");t.done="";deskSave();return ok&&!t.at})()')`), tag + ' ticking a to-do stamps the time, unticking clears it');
    await shot(out, 'dl-' + tag + '-today.png', w, true);
    // home page moods
    await ev(`(()=>{location.hash='#today';return 1})()`); await sleep(400);
  }
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
async function shot(dir, name, w, full) {
  const r = full ? await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: 0, width: w, height: Math.min(3000, await ev('document.documentElement.scrollHeight')), scale: 1}}) : await send('Page.captureScreenshot', {format: 'png'});
  fs.writeFileSync(path.join(dir, name), Buffer.from(r.data, 'base64'));
}
