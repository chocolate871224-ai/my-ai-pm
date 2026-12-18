// 12/6 phone audit (Skills/ship-wens-desk/scripts/phone_audit.js) on every phone page at 390, her real desk + bagel data,
// plus the freezer list with the new 吃了多少 sheet open. Writes 99_TEMP/phone-audit.json for ship_check.py --audit.
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws, seq = 0; const wait = {};
function send(m, p = {}) { const id = ++seq; ws.send(JSON.stringify({id, method: m, params: p})); return new Promise((res, rej) => { wait[id] = x => x.error ? rej(new Error(x.error.message)) : res(x.result); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600)); return r.result.value; }
const LOAD = fs.readFileSync(path.join(__dirname, '..', 'todo', 'cdp_nlrt_test.cjs'), 'utf8').split('\n').find(l => l.includes('_dx_real.js')).trim();
const AUDIT = fs.readFileSync('Skills/ship-wens-desk/scripts/phone_audit.js', 'utf8');
const th = process.argv[2] || 'light';
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 300000).unref();
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json(); ws = new WebSocket((list.find(p => p.type === 'page' && p.url === 'about:blank') || list.find(p => p.type === 'page' && !/atlassian/.test(p.url)) || list.find(p => p.type === 'page')).webSocketDebuggerUrl);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
  await new Promise(r => ws.onopen = r); await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
  // the background test browser may not paint frames for this tab → CSS animations stay on their first frame; make it the active, focused tab
  await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', {enabled: true});
  const out = [];
  for (const pg of (process.argv[3] ? process.argv[3].split(",") : ["today", "todo", "calendar", "worklog", "bread", "bread+ea", "spending", "reading"])) {
    const hash = pg.split('+')[0];
    await send('Page.navigate', {url: 'http://127.0.0.1:8765/_preview_tmp.html?' + Date.now() + '#' + hash}); await sleep(1500);
    await eval('(async()=>{' + LOAD + '})()'); await sleep(300);
    await ev(`(async()=>{const s=await fetch('real-state.json').then(r=>r.json());__imp(s);document.documentElement.setAttribute('data-theme','${th}');return 1})()`); await sleep(600);
    if (hash === 'bread') { await ev(`(()=>{const b=[...document.querySelectorAll('button[data-fv="list"]')].find(b=>b.offsetParent);b&&b.click();return 1})()`); await sleep(400); }
    if (pg === 'bread+nb') { await ev(`window.__in(${JSON.stringify("(()=>{const i=eaten.findIndex(e=>!e.gift&&e.note);const c=JSON.parse(JSON.stringify(eaten[i]));c.d='12/6';eaten.unshift(c);render();return 1})()")})`); await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/心得$/.test(b.textContent.trim())&&b.textContent.length<8);b&&b.click();return 1})()`); await sleep(500); }
    if (pg === 'bread+ea') { await ev(`(()=>{const b=[...document.querySelectorAll('.col.st-fridge [data-eat]')].find(b=>b.offsetParent);b.click();return 1})()`); await sleep(400); }
    if (pg === 'bread+oa' || pg === 'bread+oa2') { await ev(`window.__in(${JSON.stringify("(function(){var P={'蘭姆無花果可可酸種':340,'薰衣草桑椹魔杖':115,'薄荷可可黑巧優酪':85,'茶花烏龍空貝':70,'伯爵藍莓乳酪':120,'抹茶乳酪':120};items.forEach(function(x){if(P[x.name])x.price=P[x.name]});ORDERS.o6.fee=129;ORDERS.o5.fee=60;oexp={o6:1,o7:1,o5:1};render();return 1})()")})`); await ev(`(()=>{const b=document.querySelector('[data-mtab="${pg === 'bread+oa' ? 'making' : 'shipping'}"]');b&&b.click();return 1})()`); await sleep(500); }
    if (pg === 'worklog+open') { await ev(`(()=>{document.querySelectorAll('[data-dlday]').forEach((b,i)=>{if(i<3)b.click()});return 1})()`); await sleep(400); }
    if (pg === 'worklog+write') { await ev(`(()=>{document.querySelector('.dl-ph [data-dlw]').click();return 1})()`); await sleep(400); }
    await sleep(1200); // let open/reveal animations (wk_fold scaleY .6→1) finish before measuring
    // 12/18 the preview's import pops a transient toast (auto-linked order mail, with 復原) that sits over the bottom bar; it fades by itself, so drop it before measuring the page
    await ev(`document.querySelectorAll('.toast').forEach(t=>t.remove());1`);
    const r = JSON.parse(await ev(AUDIT)); r.page = '#' + pg; out.push(r);
    console.log(r.page, r.width, r.issues.length ? JSON.stringify(r.issues) : 'ok');
  }
  fs.writeFileSync('99_TEMP/phone-audit.json', JSON.stringify(out, null, 1)); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
