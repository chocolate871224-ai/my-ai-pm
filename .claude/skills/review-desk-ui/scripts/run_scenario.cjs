// Run one of her scenarios in the 工作台 preview, at her real screen sizes, light + dark.
// usage: node Skills/review-desk-ui/scripts/run_scenario.cjs <scenario.json> [outDir]
// Needs: preview server on 8765 (2_Project/Wens工作台/mockups) and headless Chrome on CDP 9333.
// scenario.json:
// { "name": "專案卡片", "hash": "#projects",
//   "sizes": [[1160,820],[1440,900],[390,844]],            // default: her laptop in Dia, full laptop, phone
//   "themes": ["dark","light"],                              // default both
//   "localStorage": {"wd_pj": {...}},                        // her data written before load
//   "setup": "__in(\"TD.push({id:'x1',t:'填報名表',src:'pj:pjA'})\")",   // JS run after real-state.json import
//   "steps": [ {"click":"[data-pjk=me]"}, {"button":"已完成"}, {"js":"..."}, {"wait":300},
//              {"check":".pj-list"}, {"shot":"list"}, {"read":".pj-c"} ] }
// Every "check" runs layout_check.js; every "read" saves the visible text; results go to <outDir>/res.json.
const fs = require('fs'), path = require('path');
const sc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3] || path.join(path.dirname(process.argv[2]), 'out'); fs.mkdirSync(out, {recursive: true});
const CHECK = fs.readFileSync(path.join(__dirname, 'layout_check.js'), 'utf8');
const BASE = 'http://127.0.0.1:8765/_preview_tmp.html?';
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
const send = (m, p = {}) => { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise(r => wait[id] = r) };
const ev = async e => { const r = await send('Runtime.evaluate', {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) return 'JS錯誤：' + JSON.stringify(r.exceptionDetails).slice(0, 200); return r.result.value };
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  ws = new WebSocket(list.find(p => p.type === 'page').webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m.result); delete wait[m.id] } }; await new Promise(r => ws.onopen = r);
  await send('Runtime.enable'); const errs = [];
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text) });
  const res = {};
  for (const [w, h] of (sc.sizes || [[1160, 820], [1440, 900], [390, 844]])) for (const th of (sc.themes || ['dark', 'light'])) {
    const k = w + th, mob = w < 721;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: mob});
    await send('Page.navigate', {url: BASE + Date.now() + '#today'}); await sleep(900);
    if (sc.localStorage) await ev(`(()=>{const o=${JSON.stringify(sc.localStorage)};for(const k in o)localStorage.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]));return 1})()`);
    await send('Page.navigate', {url: BASE + Date.now() + (sc.hash || '#today')}); await sleep(1100);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`);
    if (sc.setup) await ev(sc.setup);
    await ev(`location.hash='#today';1`); await sleep(150); await ev(`location.hash='${sc.hash || '#today'}';1`); await sleep(500);
    await ev(CHECK + ';1');
    let n = 0;
    for (const s of (sc.steps || [])) {
      n++;
      if (s.click) res[k + ' ' + n + ' 點 ' + s.click] = await ev(`(()=>{const b=document.querySelector(${JSON.stringify(s.click)});if(!b)return '找不到';b.click();return 'ok'})()`);
      if (s.button) res[k + ' ' + n + ' 按 ' + s.button] = await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(b=>b.textContent.includes(${JSON.stringify(s.button)}));if(!b)return '找不到';b.click();return 'ok'})()`);
      if (s.js) res[k + ' ' + n + ' js'] = await ev(s.js);
      if (s.wait || s.click || s.button || s.js) await sleep(s.wait || 300);
      if (s.check) res[k + ' 版面 ' + s.check] = await ev(`__layoutCheck(${JSON.stringify(s.check)})`);
      if (s.read) res[k + ' 文字 ' + s.read] = await ev(`[...document.querySelectorAll(${JSON.stringify(s.read)})].map(e=>e.innerText.replace(/\\n+/g,' / ')).join(' || ')`);
      if (s.shot) { const sh = await send('Page.captureScreenshot', {format: 'jpeg', quality: 80, clip: {x: 0, y: 0, width: w, height: h, scale: 1}}); fs.writeFileSync(path.join(out, k + '-' + s.shot + '.jpg'), Buffer.from(sh.data, 'base64')) }
    }
  }
  res['JS 錯誤'] = errs;
  fs.writeFileSync(path.join(out, 'res.json'), JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1)); process.exit(0);
})().catch(e => { console.error(e); process.exit(1) });
