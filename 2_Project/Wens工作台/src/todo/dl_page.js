/* ---------- 12/6 Daily log（每日紀錄）: replaces 工作日誌 ----------
   Her spec (mockup round 7, approved 12/6):
   - each day folds; folded = date + weekday + mood icon only; every day starts folded
   - an open day has four parts in this order: 時間軸 (automatic, she never types times) → 💼 工作日誌 → 🌙 復盤 → 🙏 感恩日記 (three)
   - the timeline fills itself: calendar (start time), sent mail (sent time), ticked to-dos (tick time), parcels (arrival day),
     reading links added (time added); eaten bagels are left out; rows without a time sit under 整天
   - 復盤 shows her own words as written: no first sentence turned into a title
   - moods: 🧡 🫶🏻 🙂‍↔️ 🫩 🤬; small on the phone
   - one button 🌙 寫今天 (mood → 復盤, may be empty → three thanks); a bottom sheet on the phone, inline in the day on a computer
   - ＋ 補一筆 stays: type only, the time is "now"
   - no reminder card; the timeline refreshes by itself when the page opens */
var DL_MOODS = ['🧡', '🫶🏻', '🙂‍↔️', '🫩', '🤬'];
var DL_OPEN = {}, DL_W = null, DL_ADD = null, DL_SYNC = 0;
var DL_SLOTS = [['整天', -1], ['早上', 0], ['中午', 11], ['下午', 14], ['晚上', 18]];
var DL_SRC = {cal: ['📅', '行事曆'], mail: ['✉️', '寄出的信'], me: ['✍️', '我記的'], desk: ['💻', '工作台'], todo: ['☑️', '待辦打勾'], pkg: ['📦', '包裹'], read: ['🔖', '待閱讀']};
function dlNow() { var n = new Date(); return ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2); }
function dlMood(t) { var m = /^((?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|‍|️)+)\s*/u.exec(String(t || '')); return m ? {m: m[1], rest: String(t).slice(m[0].length)} : {m: '', rest: String(t || '')}; }
function dlPhone() { return document.documentElement.classList.contains('phone') || innerWidth < 721; }

/* the work log rows now carry tm (HH:mm); keep it through load and save */
wlGroup = function (rows) {
  var by = {}, order = [];
  rows.forEach(function (r) { if (!by[r.d]) { by[r.d] = {d: r.d, items: []}; order.push(r.d); } by[r.d].items.push({s: r.s, t: r.t, src: r.src || 'me', key: r.key || '', edited: !!r.edited, hide: !!r.hide, tm: r.tm || ''}); });
  order.sort(function (a, b) { return a < b ? 1 : a > b ? -1 : 0; });
  return order.map(function (d) { return by[d]; });
};
wlFlat = function () {
  var out = [];
  WL.forEach(function (day) { day.items.forEach(function (x) { if (!x.t && !x.key) return; out.push({d: day.d, s: x.s, t: x.t, src: x.src, key: x.key || '', edited: !!x.edited, hide: !!x.hide, tm: x.tm || ''}); }); });
  return out;
};

/* stamp the moment a to-do is ticked and a reading link is added (only what changes while the page is open) */
var DL_SNAP = null;
function dlStamp() {
  if (typeof TD === 'undefined') return;
  var tk = isoD(TODAY), now = dlNow();
  if (DL_SNAP) {
    TD.forEach(function (t) { var was = DL_SNAP.td[t.id];
      if (t.done && !t.at && was !== undefined && !was && t.done === tk) t.at = now;
      if (!t.done && t.at) t.at = ''; });
    (RD || []).forEach(function (r) { if (!r.at && !DL_SNAP.rd[r.id] && r.added === tk) r.at = now; });
  }
  DL_SNAP = {td: {}, rd: {}};
  TD.forEach(function (t) { DL_SNAP.td[t.id] = !!t.done; });
  (RD || []).forEach(function (r) { DL_SNAP.rd[r.id] = 1; });
}
var _dlSave = deskSave; deskSave = function () { dlStamp(); return _dlSave.apply(this, arguments); };
var _dlGot = deskGot; deskGot = function () { DL_SNAP = null; var o = _dlGot.apply(this, arguments); dlStamp(); return o; };

/* one day's pieces */
function dlCalEvents(iso) {
  if (typeof calCache === 'undefined') return [];
  var p = iso.split('-'), d = calCache[(+p[0]) + '-' + (+p[1])]; if (!d) return [];
  var byK = {}, out = [], seen = {}, now = new Date();
  (d.cals || []).forEach(function (c) { byK[c.k] = c; });
  (d.events || []).forEach(function (e) {
    var c = byK[e.k]; if (!e.s || e.s.slice(0, 10) !== iso) return;
    if (c && (liveOf(c) || calOff[c.id] || c.k === 'holiday')) return;
    if (!e.all && new Date(e.s.replace(' ', 'T')) > now) return; // only what has started
    var k = e.t + '|' + e.s; if (seen[k]) return; seen[k] = 1;
    out.push({t: e.t, tm: e.all ? '' : e.s.slice(11, 16), src: 'cal'});
  });
  return out;
}
function dlDay(iso) {
  var D = {d: iso, rv: null, gr: [], tl: [], work: []}, di = -1;
  WL.some(function (x, i) { if (x.d === iso) { di = i; return true; } });
  var wl = di >= 0 ? WL[di] : null, calN = [];
  if (wl) wl.items.forEach(function (x, ii) {
    if (x.hide || (!x.t && !x.key && wEdit !== di + '-' + ii)) return;
    var k = di + '-' + ii;
    if (x.s === '復盤') { if (!D.rv) D.rv = {x: x, k: k}; return; }
    if (x.s === '感恩') { D.gr.push({x: x, k: k}); return; }
    var t = x.src === 'mail' ? wlMail(x.t) : x.t, n = wlNorm(t);
    if (x.src === 'cal') { if (n && calN.some(function (y) { return y.indexOf(n) >= 0 || n.indexOf(y) >= 0; })) return; calN.push(n); }
    D.tl.push({t: t, tm: x.tm || '', src: x.src || 'me', k: k, note: x.s === '紀錄'});
    // 12/6 ＋補一筆 rows (s 紀錄) are for the timeline only; the work part keeps work
    if (x.s !== '紀錄' && (x.src === 'me' || !WL_LIFE.test(x.t || ''))) D.work.push({x: x, k: k, t: t, src: x.src || 'me'});
  });
  dlCalEvents(iso).forEach(function (e) { var n = wlNorm(e.t); if (n && calN.some(function (y) { return y.indexOf(n) >= 0 || n.indexOf(y) >= 0; })) return; calN.push(n); D.tl.push(e); });
  TD.forEach(function (t) { if (t.done !== iso) return; D.tl.push({t: t.t, tm: t.at || '', src: 'todo', todo: t});
    if (WL_WORKCAT[t.cat]) D.work.unshift({todo: t, t: t.t, src: 'todo'}); });
  var pk = {};
  (typeof OM !== 'undefined' && OM || []).forEach(function (o) { var dd = o && (o.kind === 'arrive' ? o.d : o.arr); if (dd !== iso) return; var nm = (o.shop || '包裹') + ' 到店'; if (pk[nm]) return; pk[nm] = 1; D.tl.push({t: nm, tm: '', src: 'pkg'}); });
  (RD || []).forEach(function (r) { if (r.added === iso && r.t) D.tl.push({t: '加入待閱讀：' + r.t, tm: r.at || '', src: 'read'}); });
  D.di = di;
  return D;
}
function dlDates() {
  // 12/7 her rule: only the days she wrote a 復盤 for are listed (days without one were just empty dates)
  var set = {}, tk = isoD(TODAY);
  WL.forEach(function (x) { if (x.items.some(function (i) { return !i.hide && i.s === '復盤'; })) set[x.d] = 1; });
  if (DL_W) set[DL_W.d] = 1; // the day she is writing right now (on a computer the writer opens inside that day)
  return Object.keys(set).filter(function (d) { return d <= tk; }).sort(function (a, b) { return a < b ? 1 : -1; });
}

/* render pieces */
function dlHead(t, n) { return '<div class="dl-sh">' + t + (n ? '<span class="dl-shn">' + n + '</span>' : '') + '</div>'; }
function dlTimeline(D) {
  var add = DL_ADD === D.d, h = dlHead('🕒 時間軸', '自動');
  if (!D.tl.length) h += '<div class="dl-empty">這天沒有自動抓到的事</div>';
  else DL_SLOTS.forEach(function (s, i) {
    var lo = s[1], hi = i + 1 < DL_SLOTS.length ? DL_SLOTS[i + 1][1] : 99;
    var it = D.tl.filter(function (e) { if (lo < 0) return !e.tm; if (!e.tm) return false; var hr = +e.tm.slice(0, 2); return hr >= lo && hr < hi; })
      .sort(function (a, b) { return (a.tm || '') < (b.tm || '') ? -1 : 1; });
    if (!it.length) return;
    h += '<div class="dl-slot"><div class="dl-sl">' + s[0] + '</div><div class="dl-lane">' + it.map(function (e) {
      var ic = DL_SRC[e.src] || DL_SRC.me, life = e.note || e.src === 'pkg' || (e.src !== 'todo' && WL_LIFE.test(e.t || ''));
      return '<div class="dl-ev ' + (e.src === 'mail' ? 'mail' : life ? 'life' : 'work') + '">' + (e.tm ? '<time>' + e.tm + '</time>' : '') + '<span class="dl-et">' + ic[0] + ' ' + esc(e.t) + '</span><small>來自 ' + ic[1] + '</small></div>';
    }).join('') + '</div></div>';
  });
  if (add) h += '<div class="dl-add"><input id="dlAddIn" placeholder="做了什麼？" enterkeyhint="done" aria-label="補一筆"><button type="button" class="mini" data-dladdx>取消</button><button type="button" class="mini primary" data-dladdok>存</button></div>';
  else h += '<button type="button" class="dl-plus" data-dladd="' + D.d + '">＋ 補一筆</button>';
  return h;
}
function dlWork(D) {
  var n = D.work.filter(function (w) { return w.todo || w.x.s === '完成'; }).length;
  var h = dlHead('💼 工作日誌', D.work.length ? '完成 ' + n + ' 件' : '');
  if (!D.work.length) return h + '<div class="dl-empty">這天沒有工作紀錄</div>';
  return h + '<div class="dl-wl">' + D.work.map(function (w) {
    var ic = DL_SRC[w.src] || DL_SRC.me;
    if (w.todo) return '<button type="button" class="dl-wr" data-topen="' + w.todo.id + '"><span class="dl-st done">✓ 完成</span><span class="dl-wt">' + esc(w.t) + '<small>來自 ' + ic[1] + '</small></span></button>';
    if (wEdit === w.k) return wlEditRow(w.x, w.k);
    var s = w.x.s || '完成', c = s === '延後' ? 'later' : s === '進行中' ? 'doing' : 'done';
    return '<button type="button" class="dl-wr" data-wedit="' + w.k + '"><span class="dl-st ' + c + '">' + (c === 'done' ? '✓ ' : c === 'later' ? '→ ' : '● ') + esc(s) + '</span><span class="dl-wt">' + esc(w.t) + '<small>來自 ' + ic[1] + '</small></span><span class="dl-pen" aria-hidden="true">✎</span></button>';
  }).join('') + '</div>';
}
function dlReview(D) {
  var h = dlHead('🌙 復盤');
  if (!D.rv) return h + '<button type="button" class="dl-empty dl-dash" data-dlw="' + D.d + '">' + (D.d === isoD(hmRvDay()) ? '睡前花一分鐘　<b>🌙 寫今天</b>' : '這天沒寫　<b>✎ 補寫</b>') + '</button>';
  var p = dlMood(D.rv.x.t), txt = p.rest.trim() === '收工 ✓' ? '' : p.rest;
  return h + '<div class="dl-rv"><div class="dl-rvm">' + (p.m ? '<span class="dl-big">' + p.m + '</span><span class="dl-ml">' + (D.d === isoD(TODAY) ? '今天' : '那天') + '的心情</span>' : '<span class="dl-ml">沒選心情</span>') +
    '<button type="button" class="dl-edit" data-dlw="' + D.d + '">✎ 改</button></div>' +
    (txt ? txt.split(/\n+/).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') : '<p class="dl-mute">只記了心情</p>') + '</div>';
}
function dlThanks(D) {
  var g = D.gr, n = Math.max(3, g.length);
  var h = dlHead('🙏 感恩日記', g.length + ' / 3') + '<div class="dl-gr"><ol>';
  for (var i = 0; i < n; i++) h += g[i] ? '<li>' + esc(g[i].x.t) + '</li>' : '<li class="dl-g0">還沒寫</li>';
  return h + '</ol>' + (g.length < 3 ? '<button type="button" class="dl-gadd" data-dlw="' + D.d + '">＋ 寫感恩</button>' : '') + '</div>';
}
function dlWriter(inline) {
  var w = DL_W;
  return '<div class="dl-wf' + (inline ? ' inline' : '') + '"><div class="dl-wh"><b>🌙 ' + (w.d === isoD(hmRvDay()) ? '寫今天' : '補寫 ' + md(parseD(w.d))) + '</b><span>' + md(parseD(w.d)) + ' 週' + wd(w.d) + '</span>' +
    '<button type="button" class="mini" data-dlwx>晚點</button><button type="button" class="mini primary" data-dlwok>存</button></div>' +
    '<div class="dl-lb">1　心情</div><div class="dl-moods" role="group" aria-label="心情">' + DL_MOODS.map(function (m) { return '<button type="button" data-dlfeel="' + m + '" aria-pressed="' + (w.feel === m) + '">' + m + '</button>'; }).join('') + '</div>' +
    '<div class="dl-lb">2　想說什麼（可以不寫）</div><textarea id="dlNote" rows="4" placeholder="寫幾句，或留空">' + esc(w.note) + '</textarea>' +
    '<div class="dl-lb">3　三件感恩</div>' + [0, 1, 2].map(function (i) { return '<label class="dl-gi"><span>' + (i + 1) + '</span><input data-dlgr="' + i + '" value="' + esc(w.gr[i] || '') + '" placeholder="第 ' + (i + 1) + ' 件" enterkeyhint="next"></label>'; }).join('') + '</div>';
}
function dlDayHTML(iso, i) {
  var D = dlDay(iso), open = !!(DL_OPEN[iso] || (DL_W && DL_W.d === iso && !dlPhone())), p = D.rv ? dlMood(D.rv.x.t) : {m: ''};
  var h = '<section class="dl-day' + (open ? ' open' : '') + '" style="--i:' + i + '"><button type="button" class="dl-dbtn" data-dlday="' + iso + '" aria-expanded="' + open + '">' +
    '<b>' + md(parseD(iso)) + '</b><span class="dl-wd">週' + wd(iso) + (iso === isoD(TODAY) ? '・今天' : '') + '</span>' +
    '<span class="dl-mood">' + (p.m ? p.m : '<i class="dl-nomood" title="還沒寫心情"></i>') + '</span>' +
    '<svg class="dl-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg></button>';
  if (!open) return h + '</section>';
  var inl = DL_W && DL_W.d === iso && !dlPhone();
  return h + '<div class="dl-body"><div class="dl-grid"><div class="dl-blk">' + dlTimeline(D) + '</div><div class="dl-blk">' + dlWork(D) + '</div>' +
    (inl ? '<div class="dl-blk dl-wide">' + dlWriter(true) + '</div>' : (D.rv ? '<div class="dl-blk">' + dlReview(D) + '</div>' : '') + '<div class="dl-blk">' + dlThanks(D) + '</div>') + '</div></div></section>';
}
function dlPage() {
  deskInit(); if (deskSt === 'loading' || deskSt === 'err') return deskWait('Daily log', '📝', 'Daily log');
  dlAutoSync();
  var h = '<header class="ph dl-ph"><div class="head"><h1 class="title"><span class="emo" aria-hidden="true">📝</span><span class="dl-tt">Daily log<small>每日紀錄</small></span></h1>' +
    '<div class="wl-btns"><button type="button" class="btn primary" data-dlw="' + isoD(hmRvDay()) + '">🌙 寫今天</button></div></div></header>';
  var dates = dlDates(), lastW = '', thisW = wlWeekKey(isoD(TODAY)), n = 0, fake = dates.map(function (d) { return {d: d}; });
  dates.forEach(function (iso) {
    var wk = wlWeekKey(iso);
    if (wk !== lastW) {
      if (lastW) h += '</div></div></div>';
      lastW = wk; n = 0;
      var e = addDays(parseD(wk), 6), inW = dates.filter(function (x) { return wlWeekKey(x) === wk; }),
        nr = inW.filter(function (x) { var w = WL.filter(function (y) { return y.d === x; })[0]; return w && w.items.some(function (i) { return i.s === '復盤' && !i.hide; }); }).length;
      var op = wkIsOpen(wk, fake);
      h += '<div class="wkf' + (op ? ' open' : '') + '" data-wkb="' + wk + '"><button type="button" class="wweek wkf-btn" data-wkt="' + wk + '" aria-expanded="' + op + '"><b>' +
        (wk === thisW ? '這週 ' : wk === isoD(addDays(parseD(thisW), -7)) ? '上週 ' : '') + md(parseD(wk)) + '–' + md(e) + '</b><span>' + (nr ? '寫了 ' + nr + ' 天' : '') + '</span>' +
        '<svg class="wkf-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg></button><div class="wkf-panel"><div class="wkf-in">';
    }
    h += dlDayHTML(iso, n++);
  });
  if (lastW) h += '</div></div></div>';
  if (!dates.length) h += '<p class="note">還沒有寫過復盤。按右上的「🌙 寫今天」，寫好那天就會出現在這裡。</p>';
  return h + '<p class="note">時間軸自己來：📅 行事曆　✉️ 寄出的信　☑️ 待辦打勾　📦 包裹　🔖 待閱讀。以前沒有時間的放在「整天」。工作日誌的那一行點一下可以改。</p>';
}
PAGES.worklog = dlPage;

/* refresh the timeline from calendar and sent mail when the page opens (at most every 10 minutes) */
function dlAutoSync() {
  if (deskSt !== 'ok' || Date.now() - DL_SYNC < 6e5) return;
  DL_SYNC = Date.now();
  var y = TODAY.getFullYear(), m = TODAY.getMonth() + 1;
  if (typeof calCache !== 'undefined' && hasGas() && !calCache[y + '-' + m]) calLoadYM(y, m);
  var before = wlFlat().length;
  setTimeout(function () { deskCall('compileWorklog', 3, function () { var k = wlFlat().length - before; if (k > 0) toast('🕒 時間軸多了 ' + k + ' 筆', false); }); }, 50);
}

/* the writer: one sheet on the phone, inside the day on a computer */
function dlOpenW(iso) {
  var w = WL.filter(function (x) { return x.d === iso; })[0], rv = null, gr = [];
  if (w) w.items.forEach(function (x) { if (x.hide) return; if (x.s === '復盤' && !rv) rv = x; if (x.s === '感恩') gr.push(x.t); });
  var p = rv ? dlMood(rv.t) : {m: '', rest: ''};
  DL_W = {d: iso, feel: DL_MOODS.indexOf(p.m) >= 0 ? p.m : (p.m || ''), note: p.rest.trim() === '收工 ✓' ? '' : p.rest, gr: [gr[0] || '', gr[1] || '', gr[2] || '']};
  DL_OPEN[iso] = true;
  render();
  setTimeout(function () { var f = document.querySelector('.dl-wf textarea'); if (f && !dlPhone()) { f.closest('.dl-day').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'start'}); } }, 30);
}
function dlSaveW() {
  var w = DL_W; if (!w) return;
  var note = String(w.note || '').trim(), gr = w.gr.map(function (g) { return String(g || '').trim(); }).filter(Boolean);
  var day = hmDay(w.d), rv = day.items.filter(function (x) { return x.s === '復盤' && !x.hide; })[0];
  var txt = ((w.feel ? w.feel + ' ' : '') + note).trim();
  if (rv) { if (txt) { rv.t = txt; rv.edited = true; } else if (!gr.length) { if (rv.key) rv.hide = true; else day.items.splice(day.items.indexOf(rv), 1); } }
  else if (txt || gr.length) day.items.push({s: '復盤', t: txt || '收工 ✓', src: 'me', key: '', edited: true, hide: false, tm: ''});
  var old = day.items.filter(function (x) { return x.s === '感恩' && !x.hide; });
  gr.forEach(function (g, i) { if (old[i]) { old[i].t = g; old[i].edited = true; } else day.items.push({s: '感恩', t: g, src: 'me', key: '', edited: true, hide: false, tm: ''}); });
  old.slice(gr.length).forEach(function (x) { if (x.key) x.hide = true; else day.items.splice(day.items.indexOf(x), 1); });
  DL_W = null; deskSave(); toast('🌙 記好了', false); render();
}
function dlSheetSync() {
  var el = document.getElementById('dlSheet');
  var want = DL_W && dlPhone() && curPage === 'worklog';
  if (!want) { if (el) el.remove(); document.documentElement.classList.remove('dl-lock'); return; }
  if (!el) { el = document.createElement('div'); el.id = 'dlSheet'; el.className = 'dl-sheetwrap'; document.body.appendChild(el); }
  var keep = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id || document.activeElement.dataset.dlgr : null;
  el.innerHTML = '<div class="dl-scrim" data-dlwx></div><div class="dl-sheet" role="dialog" aria-modal="true" aria-label="寫今天">' + dlWriter(false) + '</div>';
  document.documentElement.classList.add('dl-lock');
  if (keep != null) { var f = el.querySelector('#' + keep) || el.querySelector('[data-dlgr="' + keep + '"]'); if (f) f.focus(); }
}
var _dlRender = render; render = function () { dlStamp(); var o = _dlRender.apply(this, arguments); dlSheetSync(); return o; };

document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-dlday],[data-dlw],[data-dlwx],[data-dlwok],[data-dlfeel],[data-dladd],[data-dladdx],[data-dladdok]'); if (!t) return;
  var d = t.dataset;
  if (d.dlday) {
    var hadW = DL_W && DL_W.d === d.dlday;
    DL_OPEN[d.dlday] = !DL_OPEN[d.dlday]; if (!DL_OPEN[d.dlday] && hadW) DL_W = null;
    // 12/7 swap only this day: a full render() rebuilt the page and replayed the week's open animation (the whole page jumped)
    var sec = t.closest('.dl-day');
    if (sec && !hadW) { var tmp = document.createElement('div'); tmp.innerHTML = dlDayHTML(d.dlday, +sec.style.getPropertyValue('--i') || 0); var nw = tmp.firstChild; sec.replaceWith(nw); var nb = nw.querySelector('[data-dlday]'); if (nb) nb.focus({preventScroll: true}); }
    else render();
    return;
  }
  if (d.dlw) { dlOpenW(d.dlw); return; }
  if (d.dlwx != null) { DL_W = null; render(); return; }
  if (d.dlwok != null) { dlSaveW(); return; }
  if (d.dlfeel) { DL_W.feel = DL_W.feel === d.dlfeel ? '' : d.dlfeel; document.querySelectorAll('[data-dlfeel]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dlfeel === DL_W.feel)); }); return; }
  if (d.dladd) { DL_ADD = d.dladd; render(); var f = document.getElementById('dlAddIn'); if (f) f.focus(); return; }
  if (d.dladdx != null) { DL_ADD = null; render(); return; }
  if (d.dladdok != null) { dlAddSave(); return; }
});
function dlAddSave() {
  var f = document.getElementById('dlAddIn'), v = f ? f.value.trim() : '';
  if (!v) { if (f) f.focus(); return; }
  var iso = DL_ADD, day = hmDay(iso);
  day.items.push({s: '紀錄', t: v, src: 'me', key: '', edited: true, hide: false, tm: iso === isoD(TODAY) ? dlNow() : ''});
  DL_ADD = null; deskSave(); toast('記好了' + (iso === isoD(TODAY) ? '：' + dlNow() : ''), false); render();
}
document.addEventListener('input', function (e) {
  if (!DL_W) return;
  if (e.target.id === 'dlNote') DL_W.note = e.target.value;
  else if (e.target.dataset && e.target.dataset.dlgr != null) DL_W.gr[+e.target.dataset.dlgr] = e.target.value;
});
document.addEventListener('keydown', function (e) {
  if (e.isComposing) return;
  if (e.key === 'Enter' && e.target.id === 'dlAddIn') { e.preventDefault(); dlAddSave(); }
  else if (e.key === 'Escape' && DL_W) { DL_W = null; render(); }
});

/* the page is called Daily log everywhere it is named */
(function () {
  NAV1.forEach(function (n) { if (n[0] === 'worklog') n[1] = 'Daily log'; });
  document.querySelectorAll('.tabbar a[data-p="worklog"]').forEach(function (a) { a.setAttribute('aria-label', 'Daily log'); });
  document.querySelectorAll('.nav-item[data-p="worklog"] .nav-t').forEach(function (s) { s.innerHTML = 'Daily log <small class="dl-navs">每日紀錄</small>'; });
})();
