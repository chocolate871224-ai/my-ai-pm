/* 12/22 (approved 12/22): company projects = one plain table 專案｜日期｜場地｜狀態, sorted by date.
   Tap a row: phone sheet from the bottom / laptop panel on the right, with the four fields + 備註 (備註 never shows in the table).
   ＋ adds a row, 🗑 deletes with undo. No stage tabs, SV/Rider tracks or checklists on screen (their data stays in the sheet).
   Fields: n 專案, go/ss/se 日期 (typed as text, read back into dates), v 場地, note 狀態, memo 備註. */
var ptOpen = null, ptNew = null, ptWas = null, ptAnim = false;
function ptCo() { return PJ.list.filter(function (p) { return p.k === 'co'; }).map(pcFix); }
function ptFirst(p) { return p.go || p.ss || ''; }
function ptRange(a, b) { if (!a) return ''; var x = a.split('-'), y = (b || a).split('-'); if (!b || b === a) return +x[1] + '/' + +x[2]; return +x[1] + '/' + +x[2] + '–' + (x[1] === y[1] ? '' : +y[1] + '/') + +y[2]; }
function ptDate(p) { if (!p.ss && !p.go) return p.dt || ''; return (p.go ? pjMD(p.go) + ' 進' + (p.ss ? '・' : '') : '') + ptRange(p.ss, p.se); }
/* read what she typed back into dates: 「1/8–1/10」「1/16-17」「2/26 進・2/27」「3/30進、4/5演出」 */
function ptIso(m, d) {
  var t = parseD(isoD(TODAY)), y = TODAY.getFullYear(), c = new Date(y, m - 1, d);
  if (c.getMonth() !== m - 1) return '';
  if ((t - c) / 864e5 > 120) c = new Date(y + 1, m - 1, d);
  return isoD(c);
}
function ptParse(s) {
  s = String(s || '').replace(/\s+/g, ' ').trim(); if (!s) return {go: '', ss: '', se: ''};
  var o = {go: '', ss: '', se: ''}, g = s.match(/(\d{1,2})\/(\d{1,2})\s*進(場)?/);
  if (g) { o.go = ptIso(+g[1], +g[2]); s = s.replace(g[0], ' '); }
  s = s.replace(/演出|演|[・、，,]/g, ' ').trim();
  var r = s.match(/^(\d{1,2})\/(\d{1,2})(?:\s*[-–~～]\s*(?:(\d{1,2})\/)?(\d{1,2}))?$/);
  if (!r) { if (!s && o.go) return o; return null; }
  o.ss = ptIso(+r[1], +r[2]); o.se = r[4] ? ptIso(+(r[3] || r[1]), +r[4]) : o.ss;
  if (!o.ss || !o.se || o.se < o.ss || (o.go && o.go > o.ss)) return null;
  return o;
}
function ptSoon(p) { var f = ptFirst(p); return f && pjDays(f) >= 0 && pjDays(f) <= 21; }
function ptRows(L) {
  var ph = pjPhone();
  return L.map(function (p) {
    var d = esc(ptDate(p)), s = ptSoon(p) ? ' soon' : '';
    return '<tr data-pti="' + p.id + '" class="' + (ptOpen === p.id ? 'sel' : '') + '"><td class="pt-n">' + (esc(p.n) || '<span class="pt-mute">新專案</span>') + '</td>' +
      (ph ? '<td class="pt-d' + s + '">' + d + (p.v ? '<small>' + esc(p.v) + '</small>' : '') + '</td>' : '<td class="pt-d' + s + '">' + d + '</td><td class="pt-v">' + esc(p.v) + '</td>') +
      '<td class="pt-s">' + esc(p.note) + '</td></tr>';
  }).join('');
}
function ptList() {
  var L = ptCo(); if (ptNew) L.unshift(ptNew);
  return L.sort(function (a, b) { if (a === ptNew) return -1; if (b === ptNew) return 1; var x = ptFirst(a) || '9999', y = ptFirst(b) || '9999'; return x < y ? -1 : x > y ? 1 : (a.n || '').localeCompare(b.n || ''); });
}
function ptSheet(p) {
  var F = [['n', '專案', '例如 TXT'], ['dt', '日期', '例如 3/5–7、2/26 進・2/27'], ['v', '場地', '例如 台北小巨蛋']];
  return '<div class="pt-scrim" data-ptok></div><div class="pt-sheet' + (ptAnim ? ' up' : '') + '" role="dialog" aria-label="' + esc(p.n || '新專案') + '">' +
    '<div class="pt-sh"><b>' + (esc(p.n) || '新專案') + '</b><button type="button" class="pt-ic" data-ptdel aria-label="刪除" title="刪除">🗑</button><button type="button" class="pt-ic go" data-ptok aria-label="完成" title="完成">✓</button></div>' +
    F.map(function (f) { var v = f[0] === 'dt' ? ptDate(p) : p[f[0]] || ''; return '<label class="pt-f"><span>' + f[1] + '</span><input data-ptk="' + f[0] + '" value="' + esc(v) + '" placeholder="' + f[2] + '"' + (f[0] === 'dt' ? ' inputmode="text"' : '') + '></label>'; }).join('') +
    '<p class="pt-bad" hidden>看不懂這個日期，會照你打的字存起來，不會排進日曆</p>' +
    '<label class="pt-f"><span>狀態</span><textarea data-ptk="note" rows="1" placeholder="例如 需求單來了，我們確認中">' + esc(p.note) + '</textarea></label>' +
    '<label class="pt-f pt-memo"><span>備註</span><textarea data-ptk="memo" placeholder="只有點開才看得到，表格上不顯示">' + esc(p.memo) + '</textarea></label></div>';
}
function ptPage() {
  if (!pjSt || (pjSt === 'ok' && Date.now() - pjLoadAt > 60000 && !pjBusyInput())) pjLoad();
  var gas = hasGas(), L = ptList(), ph = pjPhone(), p = ptOpen && (ptNew && ptNew.id === ptOpen ? ptNew : pjFind(ptOpen));
  var h = '<header class="ph"><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">💼</span>專案管理</h1></div></div></header>';
  if (gas && pjSt === 'local') h += '<div class="card note pj-warn"><span aria-hidden="true">⚠️</span><span><b>讀不到試算表的專案</b>：' + esc(String(pjErr).slice(0, 120)) + '<br>專案先存在這台裝置，沒有不見。</span></div>';
  h += '<div class="pt-top"><div class="homeseg" role="group" aria-label="公司或個人">' + [['co', '🏢 公司'], ['me', '🙋 個人']].map(function (k) { return '<button type="button" data-pjk="' + k[0] + '" aria-pressed="' + (pjK === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div></div>';
  if (gas && (pjSt === 'loading' || (pjSt === 'desk' && !pjDeskRows)) && !PJ.list.length) h += '<div class="card note">讀取專案中…</div>';
  else if (!L.length) h += '<div class="pj-empty">還沒有公司專案，按右上 ＋ 加一列</div>';
  else h += '<div class="pt-wrap' + (p && !ph ? ' withp' : '') + '"><table class="pt"><thead><tr>' + (ph ? '<th>專案</th><th>日期・場地</th><th>狀態</th>' : '<th>專案</th><th>日期</th><th>場地</th><th>狀態</th>') + '</tr></thead><tbody>' + ptRows(L) + '</tbody></table></div>';
  if (p) h += ptSheet(p);
  return h;
}
PAGES.projects = function () { return pjK === 'co' ? ptPage() : pjPage(); };

/* open / close / save */
function ptRender(focus) { var y = scrollY; render(); scrollTo(0, y); ptAnim = false; if (focus) { var f = document.querySelector(focus); if (f) f.focus(); } }
function ptShow(id) { ptCommit(); var p = pjFind(id); if (!p) return; ptAnim = !ptOpen; ptOpen = id; ptWas = pjSnap(p); ptRender(); }
function ptSame(a, b) { return ['n', 'v', 'note', 'memo', 'go', 'ss', 'se', 'dt'].every(function (k) { return (a[k] || '') === (b[k] || ''); }); }
function ptCommit() {
  if (!ptOpen) return;
  var p = ptNew && ptNew.id === ptOpen ? ptNew : pjFind(ptOpen), was = ptWas;
  ptOpen = null; ptWas = null;
  if (!p) return;
  if (p === ptNew) { ptNew = null; if (!(p.n || p.dt || p.ss || p.v || p.note || p.memo)) return; pcFix(p); PJ.list.unshift(p); pjTouch(p); pjToastU('加了「' + (p.n || '新專案') + '」', function () { PJ.list = PJ.list.filter(function (x) { return x !== p; }); pjGone.push(p.id); pjSave(); pjRender(); }); return; }
  if (was && ptSame(p, was)) return;
  pcSt(p); pjTouch(p);
}
function ptBlank() {
  return {id: pjId('p'), k: 'co', ph: 'run', cv: 2, n: '', cl: '', v: '', ss: '', se: '', go: '', dt: '', code: '', note: '', memo: '', created: isoD(TODAY),
    st: [], links: [], files: [], msg: [], s: 0, amt: '', sv: {st: 0, ver: 1, log: []}, rd: {log: [], wait: '我方整理中', item: '', st: 1, ver: 1}, q: [], g6: [0, 0, 0, 0, 0, 0], c6: [0, 0, 0, 0, 0, 0], upd: pjNow()};
}
function ptCell(p) { var tr = document.querySelector('tr[data-pti="' + p.id + '"]'); if (!tr) return; var tb = document.createElement('tbody'); tb.innerHTML = ptRows([p]); tr.replaceWith(tb.firstElementChild); }

/* the ＋ in the header (ux.js gives it data-pcnew on this page) and the rows; capture so the old company page code never sees these */
document.addEventListener('click', function (e) {
  if (current() !== 'projects' || pjK !== 'co') return;
  var t = e.target, stop = function () { e.preventDefault(); e.stopImmediatePropagation(); };
  if (t.closest('[data-pcnew]')) { stop(); ptCommit(); ptNew = ptBlank(); ptOpen = ptNew.id; ptWas = null; ptAnim = true; ptRender('.pt-sheet input[data-ptk="n"]'); return; }
  var r = t.closest('tr[data-pti]'); if (r) { stop(); if (r.dataset.pti !== ptOpen) ptShow(r.dataset.pti); return; }
  if (t.closest('[data-ptok]')) { stop(); ptCommit(); ptRender(); return; }
  if (t.closest('[data-ptdel]')) {
    stop(); var id = ptOpen; ptOpen = null; ptWas = null;
    if (ptNew && ptNew.id === id) { ptNew = null; ptRender(); return; }
    var p = pjFind(id); if (!p) { ptRender(); return; }
    var w = pjSnap(p), tds = pjTodos(p);
    PJ.list = PJ.list.filter(function (x) { return x !== p; }); pjGone.push(p.id);
    TD = TD.filter(function (x) { return tds.indexOf(x) < 0; }); if (tds.length) deskSave(); pjSave(); ptRender();
    pjToastU('刪掉「' + (p.n || '專案') + '」', function () { TD = TD.concat(tds); if (tds.length) deskSave(); pjRestore(w); });
  }
}, true);
document.addEventListener('input', function (e) {
  var t = e.target, k = t.dataset && t.dataset.ptk; if (!k || !ptOpen) return;
  var p = ptNew && ptNew.id === ptOpen ? ptNew : pjFind(ptOpen); if (!p) return;
  if (k === 'dt') {
    var o = ptParse(t.value), bad = document.querySelector('.pt-bad');
    if (o) { p.go = o.go; p.ss = o.ss; p.se = o.se; p.dt = ''; } else { p.dt = t.value.trim(); p.go = ''; p.ss = ''; p.se = ''; }
    if (bad) bad.hidden = !!o || !t.value.trim();
  } else p[k] = k === 'memo' ? t.value : t.value.replace(/\n+/g, ' ');
  if (k !== 'memo') { ptCell(p); var b = document.querySelector('.pt-sh b'); if (b && k === 'n') b.textContent = p.n || '新專案'; }
}, true);
document.addEventListener('keydown', function (e) {
  if (current() !== 'projects' || pjK !== 'co' || !ptOpen) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); ptCommit(); ptRender(); }
  else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && e.target.tagName === 'INPUT' && e.target.dataset.ptk) { e.preventDefault(); ptCommit(); ptRender(); }
}, true);
/* leaving the page or the app: keep what she typed */
document.addEventListener('visibilitychange', function () { if (document.hidden && ptOpen) ptCommit(); });
addEventListener('pagehide', function () { if (ptOpen) ptCommit(); });
addEventListener('hashchange', function () { if (ptOpen) { ptCommit(); } });
document.addEventListener('click', function (e) { if (ptOpen && e.target.closest && e.target.closest('[data-pjk]')) ptCommit(); }, true);
