/* 12/11 data safety: a page that was opened earlier (other device / old tab) must never overwrite newer data.
   Every save: read the sheet first, merge only what THIS page changed since it loaded (3-way: base / mine / sheet),
   then save the merged rows. The page also reloads the sheet when it comes back to the front. */
var dsBase = null, dsBusy = 0, dsAgain = 0;
function dsCopy(x) { return JSON.parse(JSON.stringify(x)) }
function dsWlRows(rows) { /* same shape as wlFlat(), so base / mine / sheet compare equal when unchanged */
  var out = []; wlGroup(dsCopy(rows || [])).forEach(function (day) { day.items.forEach(function (x) { if (!x.t && !x.key) return;
    out.push({d: day.d, s: x.s, t: x.t, src: x.src, key: x.key || '', edited: !!x.edited, hide: !!x.hide}) }) }); return out }
function dsDays(rows) { var by = {}, order = []; rows.forEach(function (r) { if (!by[r.d]) { by[r.d] = {d: r.d, rows: []}; order.push(r.d) } by[r.d].rows.push(r) });
  return order.map(function (d) { return by[d] }) }
/* compare a row only on the columns the sheet has, so fields the page adds on screen do not count as an edit */
function dsSame(a, b) { if (!a || !b) return false; var ks = Object.keys(b); for (var i = 0; i < ks.length; i++) { var k = ks[i];
  if (JSON.stringify(a[k] === undefined ? '' : a[k]) !== JSON.stringify(b[k] === undefined ? '' : b[k])) return false } return true }
function dsMerge(base, mine, srv, key) {
  var B = {}, M = {}, out = [], done = {};
  (base || []).forEach(function (x) { B[key(x)] = x }); mine.forEach(function (x) { M[key(x)] = x });
  srv.forEach(function (x) { var k = key(x); done[k] = 1;
    if (k in M) out.push(B[k] && dsSame(M[k], B[k]) ? x : M[k]);       /* I did not touch it → sheet's copy; I edited it → mine */
    else if (B[k]) { if (!dsSame(x, B[k])) out.push(x) }                /* I deleted it; keep only if someone else changed it since */
    else out.push(x) });                                                /* new from another device / the mail scan */
  mine.forEach(function (x) { var k = key(x); if (done[k]) return;
    if (!B[k] || !dsSame(x, B[k])) out.push(x) });                       /* new here, or edited here after another device deleted it */
  return out }
/* projects ride in the reads table as「_pj:」rows (see pj.js): split them off so 待閱讀 never shows them */
function dsSplit(reads) { var rd = [], pj = []; (reads || []).forEach(function (x) { (typeof pjIsRow === 'function' && pjIsRow(x) ? pj : rd).push(x) }); return {rd: rd, pj: pj} }
function dsSnapBase(r) { var sp = dsSplit(r.reads); dsBase = {todos: dsCopy(r.todos || []), wl: dsWlRows(r.worklog), reads: r.reads ? dsCopy(sp.rd) : null, pj: dsCopy(sp.pj)} }
var _dsGot = deskGot; deskGot = function (r) { dsSnapBase(r); var sp = dsSplit(r.reads), r2 = {};
  for (var k in r) r2[k] = r[k]; if (r.reads) r2.reads = sp.rd; _dsGot(r2);
  if (typeof pjFromDesk !== 'function') return;
  if (r.reads) pjFromDesk(sp.pj); else if (pjSt === 'desk') { pjSt = 'local'; pjErr = 'OLD'; if (current() === 'projects') pjRender() } };
function dsTyping() { var a = document.activeElement; return !!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) }
function dsRun() {
  if (dsBusy) { dsAgain = 1; return } dsBusy = 1; var pjr = typeof pjRev !== 'undefined' ? pjRev : 0;
  var fail = function (e) { dsBusy = 0; var m = String(e && e.message || e), w = m.indexOf('⚠'); toast(w >= 0 ? m.slice(w) : '沒存到試算表：' + m) };
  google.script.run.withSuccessHandler(function (r) {
    if (!r || !Array.isArray(r.todos) || !Array.isArray(r.worklog)) { fail('⚠ 讀不到試算表，這次沒有存，請重新整理再試'); return }
    var b = dsBase || {todos: [], wl: [], reads: null};
    var T = dsMerge(b.todos, TD, r.todos || [], function (x) { return x.id });
    var mineW = dsDays(wlFlat()), srvW = dsDays(dsWlRows(r.worklog)), baseW = dsDays(b.wl);
    var W = []; dsMerge(baseW, mineW, srvW, function (x) { return x.d }).forEach(function (day) { W = W.concat(day.rows) });
    var sv = dsSplit(r.reads), R = !rdOld && r.reads ? dsMerge(b.reads || [], RD, sv.rd, function (x) { return x.id }) : null;
    var pjOn = typeof pjSt !== 'undefined' && pjSt === 'desk', P = R ? (pjOn ? dsMerge(b.pj || [], pjDeskMine(), sv.pj, function (x) { return x.id }) : sv.pj) : null;
    var seen = {}; [b.todos, TD, r.todos || [], T].forEach(function (a) { a.forEach(function (x) { seen[x.id] = 1 }) });
    var o = {todos: T, worklog: W, seen: Object.keys(seen)}; if (R) o.reads = R.concat(P);
    google.script.run.withSuccessHandler(function () {
      dsBusy = 0; var nr = {todos: T, mails: r.mails, worklog: W, reads: R || RD, meta: r.meta};
      if (P) { if (pjOn && pjRev === pjr) { pjDirty = 0; pjFromDesk(P, true) } dsSnapBase({todos: T, worklog: W, reads: R.concat(P)}) }
      var changed = JSON.stringify(T) !== JSON.stringify(TD) || JSON.stringify(W) !== JSON.stringify(wlFlat()) || (R && JSON.stringify(R) !== JSON.stringify(RD));
      if (!P) dsSnapBase(nr);
      if (changed && !dsTyping()) { TD = T; WL = wlGroup(W); if (R) RD = R; MAILS = r.mails || MAILS; try { localStorage.setItem('wd_desk', JSON.stringify(nr)) } catch (e) {} render() }
      if (dsAgain) { dsAgain = 0; dsRun() }
    }).withFailureHandler(fail).saveDesk(JSON.stringify(o));
  }).withFailureHandler(fail).getDesk();
}
deskSave = function () { if (deskSt !== 'ok') return; clearTimeout(deskT); if (typeof dxSeen === 'function') dxSeen(); deskT = setTimeout(dsRun, 500) };
/* coming back to the page (switching app / tab / device wake) → read the sheet again */
function dsReload() { if (deskSt !== 'ok' || dsBusy || dsTyping() || document.visibilityState !== 'visible') return;
  google.script.run.withSuccessHandler(function (r) { if (r && Array.isArray(r.todos) && Array.isArray(r.worklog) && !dsBusy && !dsTyping()) deskGot(r) }).getDesk() }
document.addEventListener('visibilitychange', dsReload); window.addEventListener('focus', dsReload);
setInterval(dsReload, 120000);
