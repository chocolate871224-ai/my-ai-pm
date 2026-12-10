
/* =====================================================================
 * 專案管理（2026-12-10）
 * One tab 「專案」: a row per project (the whole project is JSON in 資料), plus a row id=_flows with her two step flows.
 * The page calls getProjects / saveProjects / uploadProjectFile.
 * saveProjects merges by row: a project another device changed later is kept, a project the page never saw is kept,
 * and only ids the page deleted (gone) are removed.
 * ===================================================================== */
SHEETS.projects = '專案';
COLS.projects = [['id','id'],['k','公司/個人'],['n','名稱'],['data','資料'],['upd','更新時間']];

function getProjects() {
  var rows = readTable_('projects'), list = [], flows = null;
  rows.forEach(function (r) {
    var d = null;
    try { d = JSON.parse(r.data || 'null'); } catch (e) { d = null; }
    if (!d) return;
    if (r.id === '_flows') flows = d; else list.push(d);
  });
  return {projects: list, flows: flows, v: 1};
}

function saveProjects(json) {
  var o = JSON.parse(json || '{}');
  if (!o || !Array.isArray(o.projects) || !o.flows) throw new Error('⚠ 專案資料不完整，沒有存');
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var cur = getProjects(), byId = {}, gone = {};
    (o.gone || []).forEach(function (id) { gone[id] = 1; });
    cur.projects.forEach(function (p) { if (p && p.id && !gone[p.id]) byId[p.id] = p; });
    o.projects.forEach(function (p) {
      if (!p || !p.id || gone[p.id]) return;
      var old = byId[p.id];
      if (!old || String(p.upd || '') >= String(old.upd || '')) byId[p.id] = p;
    });
    var flows = o.flows;
    if (cur.flows && String(cur.flows.upd || '') > String(flows.upd || '')) flows = cur.flows;
    var out = [{id: '_flows', k: '', n: '流程設定', data: JSON.stringify(flows), upd: flows.upd || ''}];
    Object.keys(byId).forEach(function (id) {
      var p = byId[id];
      out.push({id: id, k: p.k === 'me' ? '個人' : '公司', n: p.n || '', data: JSON.stringify(p), upd: p.upd || ''});
    });
    writeTable_('projects', out);
    var r = getProjects();
    try { r.calNote = syncProjectCal_(r); } catch (e) { r.calNote = '⚠ 日曆沒同步：' + (e && e.message || e); }
  } finally { lock.releaseLock(); }
  return r;
}

/* every dated step of an open project is an all-day event 「📁 專案 · 步驟」: 公司 → Work calendar, 個人 → 個人 calendar.
   pjEv (document property) remembers which event belongs to which step, so a changed date moves it and a removed step deletes it. */
function syncProjectCal_(r) {
  var props = PropertiesService.getDocumentProperties(), map = {};
  try { map = JSON.parse(props.getProperty('pjEv') || '{}'); } catch (e) { map = {}; }
  var hide = {}, star = {};
  ['co', 'me'].forEach(function (k) { ((r.flows && r.flows[k]) || []).forEach(function (f) { if (f.hide) hide[f.id] = 1; if (f.star) star[f.id] = 1; }); });
  var want = {};
  r.projects.forEach(function (p) {
    if (!p || p.done) return;
    (p.st || []).forEach(function (x) {
      if (!x || !x.d || !/^\d{4}-\d{2}-\d{2}$/.test(x.d) || (x.fk && hide[x.fk])) return;
      want[p.id + '|' + x.id] = {t: '📁 ' + (p.n || '專案') + ' · ' + x.n + (x.fk && star[x.fk] ? ' ★' : ''), d: x.d, cal: p.k === 'me' ? CALS[1].id : CALS[0].id};
    });
  });
  var cals = {};
  function cal(id) {
    if (!(id in cals)) { var c = null; try { c = CalendarApp.getCalendarById(id); } catch (e) { c = null; } if (!c) { try { c = CalendarApp.getDefaultCalendar(); } catch (e) { c = null; } } cals[id] = c; }
    return cals[id];
  }
  function day(d) { var p = d.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function find(m) { var c = cal(m.cal); if (!c) return null; try { return c.getEventById(m.id); } catch (e) { return null; } }
  var n = 0;
  Object.keys(map).forEach(function (k) {
    var m = map[k], w = want[k];
    if (w && w.t === m.t && w.d === m.d && w.cal === m.cal) return;
    var ev = find(m);
    if (w && ev && w.cal === m.cal) {
      try { if (w.t !== m.t) ev.setTitle(w.t); if (w.d !== m.d) ev.setAllDayDate(day(w.d)); map[k] = {id: m.id, t: w.t, d: w.d, cal: w.cal}; n++; return; } catch (e) {}
    }
    if (ev) { try { ev.deleteEvent(); } catch (e) {} }
    delete map[k]; n++;
  });
  Object.keys(want).forEach(function (k) {
    if (map[k]) return;
    var w = want[k], c = cal(w.cal);
    if (!c) return;
    var ev = c.createAllDayEvent(w.t, day(w.d), {description: '來自 Wen\'s 工作台 · 專案管理'});
    map[k] = {id: ev.getId(), t: w.t, d: w.d, cal: w.cal}; n++;
  });
  props.setProperty('pjEv', JSON.stringify(map));
  return n;
}

var PROJ_FOLDER = "Wen's 工作台 · 專案檔案";
function uploadProjectFile(dataUrl, name, folderName) {
  var m = /^data:([^;,]*);base64,(.+)$/.exec(dataUrl || '');
  if (!m) throw new Error('讀不到這個檔案');
  var it = DriveApp.getFoldersByName(PROJ_FOLDER), root = it.hasNext() ? it.next() : DriveApp.createFolder(PROJ_FOLDER);
  var folder = root;
  var sub = String(folderName || '').replace(/[\\\/:*?"<>|]+/g, '').trim().slice(0, 60);
  if (sub) { var s2 = root.getFoldersByName(sub); folder = s2.hasNext() ? s2.next() : root.createFolder(sub); }
  var safe = String(name || 'file').replace(/[\\\/:*?"<>|]+/g, '').slice(0, 120) || 'file';
  var f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1] || 'application/octet-stream', safe));
  return {id: f.getId(), url: f.getUrl(), name: safe, size: f.getSize()};
}
