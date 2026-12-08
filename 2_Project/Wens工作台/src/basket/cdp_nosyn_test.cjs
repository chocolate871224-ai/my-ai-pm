// 12/8 三創 dropped: no 訂閱日曆 page, the 00_/01_ venue calendars never show; 行程日曆 is back to how it was. Phone + laptop, light + dark.
// node 99_TEMP/basket/cdp_nosyn_test.cjs [outdir]
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {}; const errs = [];
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(e) { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'PASS ' : 'FAIL ') + m); };
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'nosyn_shots')); fs.mkdirSync(out, {recursive: true});
const shot = async (name) => { const p = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(p.data, 'base64')); };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 180000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable'); await send('Page.bringToFront');
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const th of ['light', 'dark']) {
    const tag = w + '-' + th, phone = w < 721;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 2, mobile: phone});
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#cgrp'}); await sleep(1300);
    await ev(`document.documentElement.setAttribute('data-theme','${th}')`);
    const r = await ev(`(async()=>{const S=ms=>new Promise(r=>setTimeout(r,ms));const r={};const src=[...document.scripts].map(x=>x.textContent).find(t=>t.includes('function calDrop('));const calDrop=new Function(src.slice(src.indexOf('function calDrop('),src.indexOf('return r}',src.indexOf('function calDrop('))+9)+';return calDrop')();
      r.nav=[...document.querySelectorAll('.nav-item')].map(a=>a.dataset.p);r.oldLink=document.body.innerText.slice(0,200);
      // the real data shape: Me + LIVE王 + the venue calendars
      const d=calDrop({cals:[{k:'work',label:'💼 Work',w:1},{k:'me',label:'個人',w:1},{k:'x5',label:'🧚💖 Date',w:0},{k:'holiday',label:'節假日',w:0},
        {k:'x2',label:'LIVE王 售票',live:'tix',w:0},{k:'x3',label:'LIVE王 演出',live:'show',w:0},{k:'x6',label:'01_1F中央光廊',w:0},{k:'x7',label:'00_十二立方',w:0},{k:'x8',label:'01_ Clapper Theater星光廳',w:0}],
        events:[{t:'會議',k:'work'},{t:'約會',k:'x5'},{t:'開賣',k:'x2'},{t:'光廊快閃展',k:'x6'},{t:'十二立方展',k:'x7'},{t:'星光廳',k:'x8'}]});
      r.cals=d.cals.map(c=>c.label);r.evs=d.events.map(e=>e.t);r.nul=calDrop(null)===null;
      document.querySelector('.nav-item[data-p="calendar"]').click();await S(500);
      r.title=document.querySelector('.ph .title').textContent;r.chips=[...document.querySelectorAll('.calck .t')].map(x=>x.textContent);
      r.hs=document.documentElement.scrollWidth>innerWidth+1;
      const b=document.querySelector('.ph [data-caladd]');r.add=!!b;if(b){b.click();await S(300);r.form=!!document.querySelector('.calform');document.querySelector('.calform [data-caladd]').click();await S(300);r.closed=!document.querySelector('.calform')}
      const v=[...document.querySelectorAll('[data-calview]')];r.views=v.map(x=>x.textContent);
      const m=v.find(x=>x.dataset.calview==='month');if(m){m.click();await S(300);r.month=!!document.querySelector('.cal')}
      const wk=v.find(x=>x.dataset.calview==='week');if(wk){document.querySelector('[data-calview="week"]').click();await S(300)}
      return r})()`);
    console.log(tag, JSON.stringify(r));
    ok(!r.nav.includes('cgrp') && r.nav[r.nav.indexOf('live') - 1] === 'calendar', tag + ' sidebar: 行程日曆, 演出售票, no 訂閱日曆');
    ok(/晚安|早安|午安|你好/.test(r.oldLink || '') && !/訂閱日曆/.test(r.oldLink), tag + ' an old #cgrp link opens 今天');
    ok(JSON.stringify(r.cals) === JSON.stringify(['💼 Work', '個人', '🧚💖 Date', '節假日', 'LIVE王 售票', 'LIVE王 演出']), tag + ' venue calendars dropped, the rest kept ' + JSON.stringify(r.cals));
    ok(JSON.stringify(r.evs) === JSON.stringify(['會議', '約會', '開賣']) && r.nul, tag + ' their events dropped too');
    ok(/行程日曆/.test(r.title) && !r.chips.some(c => /光廊|立方|星光/.test(c)) && !r.hs, tag + ' 行程日曆 opens, no venue chips, no sideways scroll ' + JSON.stringify(r.chips));
    ok(r.add && r.form && r.closed && r.month, tag + ' 行程日曆 still adds events and switches 本週／本月');
    await shot('cal-' + tag);
  }
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
