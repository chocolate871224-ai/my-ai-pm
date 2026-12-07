/* ---------- 12/7 🗂 訂閱日曆: one page, three groups behind a segmented switch ----------
   Her: 「針對今天新增的訂閱日曆幫我另外開一個頁面 work 個人 date 為一組 演出售票一組 其他訂閱的群組為三創 設置控制項讓我可以點選切換」
   Groups are decided by rule so new subscriptions land on their own:
     me   = 💼 Work, 個人, holidays, any calendar whose name has "date"
     live = the two LIVE王 calendars (演出／售票)
     syn  = everything else (the 三創 venue calendars: 01_1F 中央光廊, 00_十二立方 …)
   Shares 本週／本月 and ‹ 今天 › with 行程日曆 (calView, calWk, calY, calM and their click handlers),
   so moving a week here moves it there too. 行程日曆 itself is unchanged. */
var cgGrp = 'me';
try { cgGrp = localStorage.getItem('wens.cgGrp') || 'me' } catch (_) {}
if (!/^(me|live|syn)$/.test(cgGrp)) cgGrp = 'me';
var CG_TABS = [['me', '', 'Me'], ['live', '🎤', '演出售票'], ['syn', '💼', '三創']];  // 12/7 her names: Me ／ 🎤 演出售票 ／ 💼 三創
function cgOf(c) {
  if (liveOf(c)) return 'live';
  if (c.k === 'work' || c.k === 'me' || c.k === 'holiday' || /date/i.test(c.label || '')) return 'me';
  return 'syn';
}
function cgName(c) { return String(c.label || '').replace(/^\d+_\s*/, '') }
/* preview only (no Google): add a Date calendar and a few 三創 venues so the page is not empty */
function cgSample() {
  var d = calSample(), y = calY, m = pad(calM);
  function ev(n, t, k, tm, loc) { var day = y + '-' + m + '-' + pad(n); return { t: t, s: day + 'T' + (tm || '00:00'), e: day + 'T' + (tm || '23:59'), all: !tm, k: k, loc: loc || '' } }
  d.cals = d.cals.concat([
    { k: 'x5', label: '🧚💖 Date', id: 'date', w: 0, color: '#c86bd6' },
    { k: 'x6', label: '01_1F中央光廊', id: 'v1', w: 0, color: '#8fb6e0' },
    { k: 'x7', label: '01_1F 市民廣場', id: 'v2', w: 0, color: '#e8743b' },
    { k: 'x8', label: '00_十二立方', id: 'v3', w: 0, color: '#9b8cf0' },
    { k: 'x9', label: '00_Clapper Theater星光廳', id: 'v4', w: 0, color: '#e0503c' }]);
  var t0 = TODAY, wd = t0.getDate();
  function dd(o) { var x = addDays(t0, o); return x.getMonth() + 1 === calM ? x.getDate() : 0 }
  [[0, '晚餐約會', 'x5', '19:00'], [2, '週末市集 · 手作選物', 'x7'], [1, '光廊快閃展 · 插畫聯展', 'x6', '11:00'], [3, '十二立方 · 新品發表', 'x8', '14:00'],
   [4, 'Clapper 星光廳 · 獨立樂團專場', 'x9', '19:30'], [6, '光廊快閃展 · 插畫聯展', 'x6', '11:00'], [5, '電影約會', 'x5', '20:10']].forEach(function (a) {
    var n = dd(a[0]); if (n) d.events.push(ev(n, a[1], a[2], a[3]))
  });
  return d;
}
function cgData(y, m) {
  if (!hasGas()) { var sy = calY, sm = calM; calY = y; calM = m; var d = cgSample(); calY = sy; calM = sm; return d }
  var d2 = calCache[y + '-' + m]; if (!d2) { calLoadYM(y, m); cgWait(y + '-' + m) } return d2;
}
/* calLoadYM only re-renders 行程日曆／今天／演出售票, so watch the cache for this page */
var cgWaiting = {};
function cgWait(k) {
  if (cgWaiting[k]) return; cgWaiting[k] = 1; var n = 0;
  (function tick() { if (calCache[k] || ++n > 80) { cgWaiting[k] = 0; if (calCache[k] && current() === 'cgrp') render(); return } setTimeout(tick, 400) })();
}
function cgPage() {
  if (calView === 'week') { calY = calWk.getFullYear(); calM = calWk.getMonth() + 1 }
  var gas = hasGas(), data = cgData(calY, calM), tk = isoD(TODAY), wkE = addDays(calWk, 6), thisY = TODAY.getFullYear();
  var ttl = calView === 'week' ? (calWk.getFullYear() !== thisY ? calWk.getFullYear() + ' 年 ' : '') + (calWk.getMonth() + 1) + '/' + calWk.getDate() + ' – ' + (wkE.getMonth() + 1) + '/' + wkE.getDate() : calY + ' 年 ' + calM + ' 月',
    unit = calView === 'week' ? '週' : '個月';
  var h = '<header class="ph"><div class="eyebrow">Calendars</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">🗂</span>訂閱日曆</h1><p class="lede">你的日曆分三組看，點上面切換。' + (gas ? '' : ' <span class="sample">本機預覽 · 範例行程</span>') + '</p></div>' +
    (cgGrp === 'me' ? '<div style="display:flex;gap:8px;align-items:center"><button class="btn primary" type="button" data-caladd>＋ 新增行程</button></div>' : '') + '</div></header>';
  h += '<div class="cg-bar"><div class="calv cg-seg" role="group" aria-label="看哪一組">' + CG_TABS.map(function (g) {
    return '<button type="button" data-cggrp="' + g[0] + '" aria-pressed="' + (cgGrp === g[0]) + '">' + (g[1] ? '<span class="e" aria-hidden="true">' + g[1] + '</span>' : '') + '<span class="t">' + g[2] + '</span></button>' }).join('') + '</div></div>';
  h += '<div class="calbox cg-box"><div class="calmain"><div class="sec-head calhead"><h2>' + ttl + '</h2><div class="calv" role="group" aria-label="看哪種">' + [['week', '本週'], ['month', '本月']].map(function (v) { return '<button type="button" data-calview="' + v[0] + '" aria-pressed="' + (calView === v[0]) + '">' + v[1] + '</button>' }).join('') + '</div>' +
    '<div style="display:flex;gap:6px"><button class="btn sm" type="button" data-calnav="-1" aria-label="上一' + unit + '">‹</button><button class="btn sm" type="button" data-calnav="0">今天</button><button class="btn sm" type="button" data-calnav="1" aria-label="下一' + unit + '">›</button></div></div>';
  var cals = ((data && data.cals) || []).filter(function (c) { return cgOf(c) === cgGrp });
  /* 12/8 her: 「我 me 的行事曆不能再加上行程了嗎」→ Me keeps 行程日曆's ＋ 新增行程 card and tap-a-day-to-add (same calForm／calSave) */
  var canAdd = cgGrp === 'me';
  if (canAdd && calForm) { var wc = cals.filter(function (c) { return c.w });
    h += '<div class="card calform"><input class="full" data-cf="title" placeholder="要做什麼，例如：牙醫" value="' + esc(calForm.title) + '"><input type="date" data-cf="date" value="' + calForm.date + '"><input type="time" data-cf="time" value="' + calForm.time + '" aria-label="時間（不填＝整天）">' +
      '<select data-cf="cal" aria-label="加到哪個日曆">' + (wc.length ? wc : [{ id: '', label: '💼 Work' }]).map(function (c) { return '<option value="' + esc(c.id) + '"' + (calForm.cal === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>' }).join('') + '</select>' +
      '<button class="btn primary" type="button" data-calsave' + (calForm.saving ? ' disabled' : '') + '>' + (calForm.saving ? '加入中…' : '加入') + '</button><button class="btn" type="button" data-caladd>取消</button></div><p class="note" style="margin-top:-16px">時間不填就是整天的行程；加好會直接出現在 Google 日曆。</p>' }
  if (cgGrp === 'live') h += '<div class="calck-row" role="group" aria-label="要看哪些">' + ckBtn('#3f9e5e', '🎫 開賣', !!lvShow.tix, 'data-cgshow="tix"') + ckBtn('#4f7fe0', '🎤 演出', !!lvShow.show, 'data-cgshow="show"') + '</div>';
  else if (cals.length) h += '<div class="calck-row" role="group" aria-label="要顯示的日曆">' + cals.slice().sort(function (a, b) { function r(c) { return c.k === 'work' ? 0 : c.k === 'me' ? 1 : c.k === 'holiday' ? 3 : 2 } return r(a) - r(b) || cals.indexOf(a) - cals.indexOf(b) })
    .map(function (c) { return ckBtn(calColor(c), esc(cgName(c)), !calOff[c.id], 'data-calck="' + esc(c.id) + '"') }).join('') + '</div>';
  if (gas && !data) return h + '<div class="card note">讀取 Google 日曆中…</div></div></div>';
  if (!cals.length) return h + '<div class="card note">這一組目前沒有日曆。' + (cgGrp === 'syn' ? '在 Google 日曆訂閱的新日曆，只要不是 Work、個人、Date、LIVE王，就會出現在這裡。' : '') + '</div></div></div>';
  var byK = {}; cals.forEach(function (c) { byK[c.k] = c });
  var byDay = {}, seen = {};
  function put(key, x) { (byDay[key] = byDay[key] || []).push(x) }
  (data.events || []).forEach(function (e) {
    var c = byK[e.k]; if (!c) return;
    if (cgGrp === 'live') { var L = liveOf(c); if (!lvShow[L]) return; var q = e.t + '|' + e.s + '|' + L; if (seen[q]) return; seen[q] = 1; put(e.s.slice(0, 10), { e: e, L: L }); return }
    if (calOff[c.id]) return;
    var x = { e: e, c: c }, sd = e.s.slice(0, 10);
    if (e.all) { var d = parseD(sd), end = parseD(e.e.slice(0, 10)); if (!(end > d)) end = addDays(d, 1); for (var g = 0; d < end && g < 62; g++) { put(isoD(d), x); d = addDays(d, 1) } } else put(sd, x);
  });
  Object.keys(byDay).forEach(function (k) { byDay[k].sort(function (a, b) { return (b.e.all ? 1 : 0) - (a.e.all ? 1 : 0) || (a.e.s < b.e.s ? -1 : 1) }) });
  function sty(c) { return /^x/.test(c.k) ? ' style="--cc:' + esc(c.color || '#9aa59e') + '"' : '' }
  function kcls(c) { return /^x/.test(c.k) ? 'k-x' : 'k-' + c.k }
  function where(x) { var l = x.e.loc && !/^https?:/i.test(x.e.loc) ? x.e.loc : ''; return cgGrp === 'syn' ? (l || cgName(x.c)) : l }
  function wItem(x, day) {
    if (cgGrp === 'live') return lvItem(x);
    var e = x.e, lc = where(x);
    return '<div class="wev ' + kcls(x.c) + '"' + sty(x.c) + (typeof evReg === 'function' ? ' tabindex="0" data-evi="' + evReg(e) + '"' : '') + '>' + (e.k === 'holiday' ? '' : '<span class="tm">' + (e.all ? '整天' : e.s.slice(11, 16) + (e.e && e.e.slice(0, 10) === day && e.e.slice(11, 16) !== e.s.slice(11, 16) ? '–' + e.e.slice(11, 16) : '')) + '</span>') +
      '<span class="nm">' + esc(e.t) + '</span>' + (lc ? '<span class="lc">' + esc(lc) + '</span>' : '') + '</div>';
  }
  if (calView === 'week') {
    h += '<div class="wk">';
    for (var i = 0; i < 7; i++) {
      var wd = addDays(calWk, i), k = isoD(wd), l = byDay[k] || [];
      h += '<div class="wkd' + (k === tk ? ' today' : '') + (k < tk ? ' past' : '') + '"' + (canAdd ? ' data-calday="' + k + '"' : '') + '><div class="wkh"><small>週' + '日一二三四五六'[wd.getDay()] + '</small><b>' + wd.getDate() + '</b></div><div class="wke">' + (l.length ? l.map(function (x) { return wItem(x, k) }).join('') : '<span class="wnone">沒有行程</span>') + '</div></div>';
    }
    return h + '</div>' + (canAdd ? '<p class="note">點任一天可以直接在那天新增行程。</p>' : '') + '</div></div>';
  }
  var f0 = new Date(calY, calM - 1, 1), s0 = addDays(f0, -f0.getDay()), l0 = new Date(calY, calM, 0), n0 = Math.ceil((f0.getDay() + l0.getDate()) / 7) * 7;
  h += '<div class="cal' + (cgGrp === 'live' ? ' lvcal' : '') + '">'; '日一二三四五六'.split('').forEach(function (x) { h += '<div class="dow">' + x + '</div>' });
  for (var j = 0; j < n0; j++) {
    var ld = addDays(s0, j), lk = isoD(ld), list = byDay[lk] || [];
    h += '<div class="' + ((lk === tk ? 'today' : '') + (ld.getMonth() !== calM - 1 ? ' out' : '')).trim() + '"' + (canAdd ? ' data-calday="' + lk + '" title="點一下在這天新增行程"' : '') + '><span class="dn">' + ld.getDate() + '</span>';
    if (cgGrp === 'live') h += list.map(function (x) { var t = (x.e.all ? '' : '<span class="tm">' + x.e.s.slice(11, 16) + '</span>') + esc(x.e.t);
      return x.e.url ? '<a class="lvc ' + x.L + '" href="' + esc(x.e.url) + '" target="_blank" rel="noopener" title="' + esc(x.e.t) + '">' + t + '</a>' : '<span class="lvc ' + x.L + '" title="' + esc(x.e.t) + '">' + t + '</span>' }).join('');
    else h += list.slice(0, 3).map(function (x) { var e = x.e, lc = where(x); return '<span class="ev ' + kcls(x.c) + '"' + sty(x.c) + ' title="' + esc(e.t + (lc ? ' · ' + lc : '')) + '">' + (e.all ? '' : '<span class="tm">' + e.s.slice(11, 16) + '</span>') + esc(e.t) + '</span>' }).join('') +
      (list.length > 3 ? '<span class="ev-more">還有 ' + (list.length - 3) + ' 個</span>' : '');
    h += '</div>';
  }
  return h + '</div>' + (canAdd ? '<p class="note">點任一天可以直接在那天新增行程。</p>' : '') + '</div></div>';
}
PAGES.cgrp = cgPage;
document.addEventListener('click', function (e) {
  if (current() !== 'cgrp') return;
  var t = e.target.closest && e.target.closest('[data-cggrp],[data-cgshow]'); if (!t) return;
  if (t.dataset.cggrp) { if (t.dataset.cggrp !== cgGrp) { cgGrp = t.dataset.cggrp; calForm = null; try { localStorage.setItem('wens.cgGrp', cgGrp) } catch (_) {} render() } return }
  var s = t.dataset.cgshow; lvShow[s] = lvShow[s] ? 0 : 1; if (!lvShow.tix && !lvShow.show) lvShow[s === 'tix' ? 'show' : 'tix'] = 1; lvKeep(); render();
});
var _cgRender = render;
render = function () {
  _cgRender.apply(this, arguments);
  if (current() === 'cgrp') { page.classList.add('wide'); if (typeof segGlass === 'function') segGlass() }
};
