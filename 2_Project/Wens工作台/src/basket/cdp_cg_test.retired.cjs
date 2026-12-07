// 12/7 🗂 訂閱日曆: three groups (Work・個人・Date｜演出售票｜三創) behind one switch. Phone + laptop, light + dark.
// node 99_TEMP/basket/cdp_cg_test.cjs [outdir]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'cg_shots')); fs.mkdirSync(out, {recursive: true});
const shot = async (name) => { const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(p.data, 'base64')); };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 240000).unref();
const state = `(()=>{const q=s=>[...document.querySelectorAll(s)];const seg=q('.cg-seg button');
  return {title:(document.querySelector('.ph .title')||{}).textContent,seg:seg.map(b=>b.textContent.trim()+(b.getAttribute('aria-pressed')==='true'?'*':'')),
    chips:q('.cg-box .calck .t').map(x=>x.textContent),ev:q('.cg-box .wev,.cg-box .ev,.cg-box .lvc').map(x=>x.textContent.trim()).slice(0,40),
    fit:seg.every(b=>b.scrollWidth<=b.clientWidth+1&&[...b.children].every(c=>!c.offsetParent||c.scrollWidth<=c.clientWidth+1)),
    segIn:seg.every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}),hscroll:document.documentElement.scrollWidth>innerWidth+1,
    view:(document.querySelector('.cg-box [data-calview][aria-pressed="true"]')||{}).textContent,h2:(document.querySelector('.cg-box .calhead h2')||{}).textContent,
    gig:!!document.querySelector('.cg-box ~ aside, .gig'),week:!!document.querySelector('.cg-box .wk'),month:!!document.querySelector('.cg-box .cal')}})()`;
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th, phone = w < 721;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: phone});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#calendar'}); await sleep(1200);
    await ev(`(()=>{localStorage.removeItem('wens.cgGrp');localStorage.setItem('wens.calView','week');document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#calendar'}); await sleep(1200);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`);
    const nav = await ev(`(()=>{const a=[...document.querySelectorAll('.nav-item')].map(a=>a.dataset.p);const i=a.indexOf('cgrp');return {i,after:a[i-1]}})()`);
    ok(nav.i > 0 && nav.after === 'live', tag + ' sidebar has 訂閱日曆 right under 演出售票 ' + JSON.stringify(nav));
    const before = await ev(`document.querySelector('.ph .title').textContent`);
    await ev(`(()=>{document.querySelector('.nav-item[data-p="cgrp"]').click();return 1})()`); await sleep(500);
    let s = await ev(state); console.log(tag, 'me', JSON.stringify(s));
    ok(/訂閱日曆/.test(s.title) && /行程日曆/.test(before), tag + ' opens its own page; 行程日曆 is still there');
    ok(JSON.stringify(s.seg) === JSON.stringify(['Me*', '🎤演出售票', '💼三創']) || (w <= 400 && s.seg[0].endsWith('*')), tag + ' three groups, first one on ' + JSON.stringify(s.seg));
    ok(s.fit && s.segIn && !s.hscroll, tag + ' switch fits, nothing cut, no sideways scroll');
    ok(JSON.stringify(s.chips) === JSON.stringify(['💼 Work', '個人', '🧚💖 Date', '節假日']), tag + ' Me group has only those calendars ' + JSON.stringify(s.chips));
    ok(s.week && !s.gig && s.view === '本週', tag + ' 本週 columns, no 演出 side list');
    if (w === 390 || th === 'light') await shot('me-' + tag);
    // 12/8: Me can still add events (＋ 新增行程 and tap a day), same card as 行程日曆
    const add = await ev(`(async()=>{const S=ms=>new Promise(r=>setTimeout(r,ms));const btn=document.querySelector('.ph [data-caladd]');const r={btn:!!btn};btn.click();await S(300);
      const f=document.querySelector('.cg-box ~ * .calform, .calform');r.form=!!f;r.focus=document.activeElement&&document.activeElement.dataset.cf==='title';
      if(f){const fb=f.getBoundingClientRect();r.inside=[...f.querySelectorAll('input,select,button')].every(x=>{const b=x.getBoundingClientRect();return b.left>=fb.left-1&&b.right<=fb.right+1});r.cals=[...f.querySelectorAll('option')].map(o=>o.textContent)}
      const ti=document.querySelector('[data-cf="title"]');ti.value='牙醫';ti.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-calsave]').click();await S(300);r.closed=!document.querySelector('.calform');
      const day=[...document.querySelectorAll('.cg-box .wkd[data-calday]')][3];r.days=document.querySelectorAll('.cg-box [data-calday]').length;day.querySelector('.wkh').click();await S(300);
      r.dayDate=(document.querySelector('[data-cf="date"]')||{}).value===day.dataset.calday;document.querySelector('.calform [data-caladd]').click();await S(300);r.cancel=!document.querySelector('.calform');return r})()`);
    console.log(tag, 'add', JSON.stringify(add));
    ok(add.btn && add.form && add.focus && add.inside !== false && add.closed, tag + ' Me: ＋ 新增行程 opens the card, title focused, everything inside, 加入 closes it');
    ok(add.days === 7 && add.dayDate && add.cancel, tag + ' Me: tapping a day opens the card on that date, 取消 closes');
    if (phone && th === 'light') { await ev(`(()=>{document.querySelector('.ph [data-caladd]').click();scrollTo(0,0);return 1})()`); await sleep(400); await shot('me-add-' + tag); await ev(`(()=>{document.querySelector('.calform [data-caladd]').click();return 1})()`); await sleep(300); }
    await ev(`(()=>{document.querySelector('[data-cggrp="syn"]').click();return 1})()`); await sleep(400);
    s = await ev(state); console.log(tag, 'syn', JSON.stringify(s));
    ok(s.seg[2].endsWith('*') && JSON.stringify(s.chips) === JSON.stringify(['1F中央光廊', '1F 市民廣場', '十二立方', 'Clapper Theater星光廳']), tag + ' 三創 = the venue calendars, 01_/00_ dropped, same order as her Google list ' + JSON.stringify(s.chips));
    ok(s.ev.some(t => /光廊快閃展/.test(t) && /1F中央光廊/.test(t)) && !s.ev.some(t => /約會|面試/.test(t)), tag + ' 三創 events show their venue; no Work／Date events');
    ok(s.fit && !s.hscroll, tag + ' 三創 fits');
    const noadd = await ev(`({btn:!!document.querySelector('.ph [data-caladd]'),days:document.querySelectorAll('.cg-box [data-calday]').length})`);
    ok(!noadd.btn && noadd.days === 0, tag + ' 三創 is read-only: no ＋ 新增行程, days not tappable');
    await shot('syn-' + tag);
    // tick a venue off and on
    const tick = await ev(`(async()=>{const b=[...document.querySelectorAll('.cg-box .calck')].find(b=>/中央光廊/.test(b.textContent));b.click();await new Promise(r=>setTimeout(r,300));
      const off=![...document.querySelectorAll('.cg-box .wev')].some(x=>/光廊快閃展/.test(x.textContent));[...document.querySelectorAll('.cg-box .calck')].find(b=>/中央光廊/.test(b.textContent)).click();await new Promise(r=>setTimeout(r,300));
      return {off,back:[...document.querySelectorAll('.cg-box .wev')].some(x=>/光廊快閃展/.test(x.textContent))}})()`);
    ok(tick.off && tick.back, tag + ' unticking 中央光廊 hides its events, ticking brings them back ' + JSON.stringify(tick));
    await ev(`(()=>{document.querySelector('[data-cggrp="live"]').click();return 1})()`); await sleep(400);
    s = await ev(state); console.log(tag, 'live', JSON.stringify(s));
    ok(s.seg[1].endsWith('*') && JSON.stringify(s.chips) === JSON.stringify(['🎫 開賣', '🎤 演出']), tag + ' 演出售票 shows 開賣／演出 ' + JSON.stringify(s.chips));
    ok(s.ev.length > 0 && s.ev.every(t => /🎫|🎤/.test(t)), tag + ' only LIVE王 events');
    await shot('live-' + tag);
    // 本月, then ‹ › and 今天
    await ev(`(()=>{document.querySelector('.cg-box [data-calview="month"]').click();return 1})()`); await sleep(400);
    s = await ev(state); ok(s.month && s.view === '本月' && /月/.test(s.h2), tag + ' 本月 grid ' + s.h2);
    const m0 = s.h2; await ev(`(()=>{document.querySelector('.cg-box [data-calnav="1"]').click();return 1})()`); await sleep(300);
    const m1 = (await ev(state)).h2; await ev(`(()=>{document.querySelector('.cg-box [data-calnav="0"]').click();return 1})()`); await sleep(300);
    const m2 = (await ev(state)).h2; ok(m1 !== m0 && m2 === m0, tag + ' › next month and 今天 back ' + [m0, m1, m2].join(' / '));
    await ev(`(()=>{document.querySelector('[data-cggrp="syn"]').click();return 1})()`); await sleep(300);
    s = await ev(state); ok(s.month && s.chips.length === 4, tag + ' 三創 in 本月');
    if (!phone) await shot('syn-month-' + tag);
    await ev(`(()=>{document.querySelector('.cg-box [data-calview="week"]').click();return 1})()`); await sleep(300);
    // the choice is remembered after reload
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#cgrp'}); await sleep(1200);
    s = await ev(state); ok(s.seg[2].endsWith('*'), tag + ' reopening keeps 三創');
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
