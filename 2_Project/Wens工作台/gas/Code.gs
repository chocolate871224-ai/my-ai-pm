/**
 * Wen's 工作台 · 貝果資料庫
 * Bound to the spreadsheet「Wen's 工作台 · 貝果資料庫」. The spreadsheet is the database:
 * each tab is one table, row 1 is the header. The web page (Index.html) calls getState / saveState.
 */
var SHEETS = {items: '品項', orders: '訂單', eaten: '吃掉紀錄', cats: '分類', sources: '來源', brands: '品牌'};
var COLS = {
  items:   [['id','id'],['name','品名'],['brand','店家'],['qty','剩幾顆'],['cat','分類'],['guess','分類是猜的'],['status','階段'],['order','訂單'],['home','放哪個冷凍庫'],['price','單價'],['added','放進冷凍庫日'],['unit','單位']],
  orders:  [['id','id'],['source','來源'],['seller','賣家'],['date','出貨日'],['pickup','取貨方式'],['plan','預計放'],['arrived','已到店'],['arrivedOn','到店日'],['platform','平台'],['fee','運費'],['ono','訂單編號'],['track','交貨便單號'],['sentOn','寄出日'],['total','總額'],['store','取貨門市'],['mail','原信'],['url','訂單連結'],['due','取件期限'],['code','取貨代碼']],
  eaten:   [['d','日期'],['n','品名'],['b','店家'],['per','吃了多少'],['id','品項id'],['r','星等'],['note','心得'],['gift','送出'],['rebuy','回購'],['cat','分類'],['photo','照片'],['heat','加熱方式'],['photo2','照片2'],['photo3','照片3'],['photo4','照片4'],['photo5','照片5'],['photo6','照片6']],
  cats:    [['id','id'],['label','名稱'],['emoji','emoji'],['color','顏色'],['per','一天的量'],['unit','單位']],
  sources: [['id','id'],['label','名稱'],['emoji','emoji']],
  brands:  [['name','品牌'],['ig','IG 帳號'],['url','網站'],['logo','logo'],['kind','類別'],['plat','平台']]
};
var NUM = {qty: 1, price: 1, per: 1, r: 1, fee: 1};
var BOOL = {guess: 1, arrived: 1, gift: 1};
var STATUS_ZH = {making: '製作中', shipping: '已抵達', arrived: '已抵達', fridge: '冷凍庫', done: '吃完'};
var STATUS_ID = {'製作中': 'making', '運送中': 'shipping', '已抵達': 'shipping', '冷凍庫': 'fridge', '吃完': 'done'};

/* The page and the first-run data live as files in Google Drive, so Claude can update the page
   without anyone pasting code or redeploying: to ship a new page, upload a new file with PAGE_TITLE;
   the newest one wins. seed.json = data copied from the old workspace, used once. */
var PAGE_TITLE = "Wen's 工作台 · 網頁（Index.html）";
var PAGE_FOLDER_ID = '1xMaBz9hOCJMaqRAQeR33ke5v8s7Q2p7D'; // 「Wen's 工作台 · 網頁」, shared with chocolate871224
var PAGE_FILE_ID = '1I7bRz-WRPyn9V5brmXII2vDFECXXseYM'; // fallback if no file with PAGE_TITLE is found
/* the newest page file id is remembered for 5 minutes, so opening the page skips the Drive search; ?fresh=1 skips the memory */
function pageHtml_(fresh) {
  var cache = CacheService.getScriptCache(), id = fresh ? null : cache.get('pageId');
  if (id) { try { return DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8'); } catch (e) {} }
  var it, best = null;
  /* the page files sit in a folder shared with the second account, so both accounts can read it */
  try { it = DriveApp.getFolderById(PAGE_FOLDER_ID).getFilesByName(PAGE_TITLE); if (!it.hasNext()) it = null; } catch (e) { it = null; }
  it = it || DriveApp.getFilesByName(PAGE_TITLE);
  while (it.hasNext()) {
    var f = it.next();
    if (f.isTrashed()) continue;
    if (!best || f.getDateCreated() > best.getDateCreated()) best = f;
  }
  best = best || DriveApp.getFileById(PAGE_FILE_ID);
  cache.put('pageId', best.getId(), 300);
  return best.getBlob().getDataAsString('UTF-8');
}
var SEED_FILE_ID = '1_aAi5_aFdY7Lf6YqULnJlj2p66zqSb4N';
function seed_() { return JSON.parse(DriveApp.getFileById(SEED_FILE_ID).getBlob().getDataAsString('UTF-8')); }

function doGet(e) {
  return HtmlService.createHtmlOutput(pageHtml_(e && e.parameter && e.parameter.fresh))
    .setTitle("Wen's 工作台")
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/* ---------- read ---------- */
function getState() {
  ensureSheets_();
  var s = {v: 1};
  Object.keys(SHEETS).forEach(function (k) { s[k] = readTable_(k); });
  var orders = {};
  s.orders.forEach(function (o) { orders[o.id] = o; });
  s.orders = orders;
  var sources = {};
  s.sources.forEach(function (x) { sources[x.id] = {label: x.label, emoji: x.emoji}; });
  s.sources = sources;
  var brands = {};
  s.brands.forEach(function (x) { if (x.name) brands[x.name] = {ig: x.ig, url: x.url, logo: x.logo, kind: x.kind || '', plat: x.plat || ''}; });
  s.brands = brands;
  var fix = function (b) { return /^yolon$/i.test(b || '') ? 'Yolan' : b; };
  s.items.forEach(function (it) { it.brand = fix(it.brand); });
  s.eaten.forEach(function (e) { e.b = fix(e.b); });
  s.cols = 'v18'; // 12/4: 心得 has 加熱方式 + up to 6 photos; 品牌 has 類別 (店家／網友) + 平台
  return s;
}

function readTable_(key) {
  var sh = sheet_(key), cols = COLS[key], n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var rows = sh.getRange(2, 1, n, cols.length).getDisplayValues();
  return rows.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    var o = {};
    cols.forEach(function (c, i) {
      var f = c[0], v = r[i];
      if (NUM[f]) v = v === '' ? 0 : Number(v);
      else if (BOOL[f]) v = v === 'TRUE' || v === '是' || v === 'true';
      else if (f === 'status') v = STATUS_ID[v] || v;
      else if ((f === 'date' || f === 'home' || f === 'order' || f === 'arrivedOn') && v === '') v = null;
      o[f] = v;
    });
    return o;
  });
}

/* ---------- write ---------- */
function saveState(state) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    if (typeof state === 'string') state = JSON.parse(state);
    // a page that loaded nothing must never blank a tab that still has bagels in it
    if (!(state.items || []).length && sheet_('items').getLastRow() > 1) throw new Error('refused: page sent 0 items but the sheet still has items');
    var orders = Object.keys(state.orders || {}).map(function (k) { var o = state.orders[k]; o.id = o.id || k; return o; });
    var sources = Object.keys(state.sources || {}).filter(function (k) { return k; })
      .map(function (k) { return {id: k, label: state.sources[k].label, emoji: state.sources[k].emoji}; });
    writeTable_('items', state.items || []);
    writeTable_('orders', orders);
    writeTable_('eaten', state.eaten || []);
    writeTable_('cats', state.cats || []);
    writeTable_('sources', sources);
    var brands = Object.keys(state.brands || {}).filter(function (k) { return k; })
      .map(function (k) { var b = state.brands[k] || {}; return {name: k, ig: b.ig || '', url: b.url || '', logo: b.logo || '', kind: b.kind || '', plat: b.plat || ''}; });
    if (brands.length) writeTable_('brands', brands);
    return {ok: true, at: new Date().toISOString()};
  } finally {
    lock.releaseLock();
  }
}

/* Safe write: never clear first. Keep a copy of the old rows, write the new rows over them,
   then blank only the leftover rows. If anything fails, put the old rows back and rethrow,
   so a failed save can never leave a tab empty. */
function writeTable_(key, list) {
  var sh = sheet_(key), cols = COLS[key], old = Math.max(0, sh.getLastRow() - 1);
  var backup = old ? sh.getRange(2, 1, old, cols.length).getValues() : [];
  var rows = list.map(function (o) {
    return cols.map(function (c) {
      var f = c[0], v = o[f];
      if (v === null || v === undefined) return '';
      if (BOOL[f]) return v ? '是' : '';
      if (f === 'status') return STATUS_ZH[v] || v;
      return String(v);
    });
  });
  try {
    if (rows.length) {
      var rg = sh.getRange(2, 1, rows.length, cols.length);
      try { rg.setNumberFormat('@'); SpreadsheetApp.flush(); } catch (e) {} // typed columns (Sheets tables) refuse number formats; Sheets defers the error, so flush here to catch it and keep going
      rg.setValues(rows);
    }
    if (old > rows.length) sh.getRange(2 + rows.length, 1, old - rows.length, cols.length).clearContent();
  } catch (err) {
    if (backup.length) sh.getRange(2, 1, backup.length, cols.length).setValues(backup);
    throw err;
  }
}

/* ---------- 進貨單圖片 → 雲端硬碟 ---------- */
var RECEIPT_FOLDER = "Wen's 工作台 · 進貨單";
var RECEIPT_FOLDER_ID = '13fRiGq8MRm2tnmcSjGt-71CwhlUBR45O'; // shared with chocolate871224 as editor
function saveReceipt(dataUrl, name) {
  var m = /^data:image\/png;base64,(.+)$/.exec(dataUrl || '');
  if (!m) throw new Error('不是 PNG 圖片');
  var folder = null;
  try { folder = DriveApp.getFolderById(RECEIPT_FOLDER_ID); } catch (e) { folder = null; }
  if (!folder) { var it = DriveApp.getFoldersByName(RECEIPT_FOLDER); folder = it.hasNext() ? it.next() : DriveApp.createFolder(RECEIPT_FOLDER); }
  var safe = String(name || 'receipt.png').replace(/[\\\/:*?"<>|]+/g, '');
  var f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/png', safe));
  return {id: f.getId(), url: f.getUrl(), name: safe};
}

/* ---------- tabs ---------- */
function sheet_(key) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEETS[key]) || makeSheet_(ss, key);
}

function makeSheet_(ss, key) {
  var sh = ss.insertSheet(SHEETS[key]);
  sh.getRange(1, 1, 1, COLS[key].length).setValues([COLS[key].map(function (c) { return c[1]; })]).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

/* columns added later (e.g. 訂單 → 平台) get their header written into row 1 */
function fillHeaders_(key) {
  try {
    var sh = sheet_(key), cols = COLS[key], head = sh.getRange(1, 1, 1, cols.length).getDisplayValues()[0];
    cols.forEach(function (c, i) { if (head[i] === '' || (c[0] === 'price' && head[i] === '價格')) sh.getRange(1, i + 1).setValue(c[1]); });
    SpreadsheetApp.flush();
  } catch (e) {}
}

/* if 品項 → 階段 is a dropdown, make sure it accepts 已抵達 */
function allowStatus_() {
  try {
    var sh = sheet_('items'), col = 1 + COLS.items.map(function (c) { return c[0]; }).indexOf('status');
    var rg = sh.getRange(2, col, Math.max(sh.getMaxRows() - 1, 1), 1), rule = rg.getDataValidation();
    if (!rule || rule.getCriteriaType() !== SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) return;
    var v = rule.getCriteriaValues(), list = v[0];
    if (list.indexOf('已抵達') < 0) { rg.setDataValidation(rule.copy().requireValueInList(list.concat(['已抵達']), v[1]).build()); SpreadsheetApp.flush(); }
  } catch (e) {}
}

/* checking every tab and header costs a few seconds, so it runs at most once every 6 hours per schema version */
var SCHEMA_V = 'v20';
function ensureSheets_(force) {
  var cache = CacheService.getScriptCache();
  if (!force && cache.get('sheetsOk') === SCHEMA_V) return;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var fresh = !ss.getSheetByName(SHEETS.items);
  Object.keys(SHEETS).forEach(function (k) { sheet_(k); fillHeaders_(k); });
  allowStatus_();
  ss.getSheets().forEach(function (sh) {
    var n = sh.getName();
    if ((n === '工作表1' || n === 'Sheet1') && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });
  var props = PropertiesService.getDocumentProperties();
  if (fresh && !props.getProperty('seeded')) {
    saveState(seed_());
    props.setProperty('seeded', new Date().toISOString());
  }
  cache.put('sheetsOk', SCHEMA_V, 21600);
}

/* ---------- 行程日曆 (Google Calendar) ---------- */
// k = key the page uses for colour; w = the page may add events to it
var CALS = [
  {id: 'iamsyuanyu.chen@gmail.com', k: 'work', label: '💼 Work', w: 1},
  {id: 'chocolate871224@gmail.com', k: 'me', label: '個人', w: 1},
  {id: 'zh.taiwan#holiday@group.v.calendar.google.com', k: 'holiday', label: '節假日', w: 0}
];
function calIso_(d) { return Utilities.formatDate(d, 'Asia/Taipei', "yyyy-MM-dd'T'HH:mm"); }
/* every calendar this account can see: the named ones in CALS first, then everything else in its
   calendar list (subscribed / shared calendars show up automatically once added to the list) */
function calList_() {
  var seen = {}, list = [];
  function add(cal, def, force) {
    var id = cal.getId();
    if (seen[id] || (!force && cal.isHidden && cal.isHidden())) return;
    seen[id] = 1;
    var col = '';
    try { col = cal.getColor() || ''; } catch (e) { col = ''; }
    var own = false;
    try { own = cal.isOwnedByMe(); } catch (e) { own = false; }
    var name = def ? def.label : cal.getName();
    list.push({cal: cal, id: id, k: def ? def.k : 'x' + list.length, label: name, w: def ? def.w : (own ? 1 : 0), color: col,
      live: /LIVE王/i.test(name) ? (/售票/.test(name) ? 'tix' : 'show') : ''});
  }
  CALS.forEach(function (c) {
    var cal = null;
    try { cal = CalendarApp.getCalendarById(c.id); } catch (e) { cal = null; }
    if (cal) add(cal, c);
  });
  var all = [];
  try { all = CalendarApp.getAllCalendars(); } catch (e) { all = []; }
  all.forEach(function (cal) { add(cal, null); });
  try { calShare_(list, seen, add); } catch (e) {} // never let this break the calendar
  return list;
}
/* both accounts should see the same calendars. When the owner opens the desk, remember the ids of
   every calendar it shows; when the other account opens it, any calendar it lacks is fetched by id,
   and if that fails it is subscribed to quietly (hidden, so it does not clutter that Google Calendar) */
function calShare_(list, seen, add) {
  var props = PropertiesService.getDocumentProperties(), me = '';
  try { me = Session.getEffectiveUser().getEmail(); } catch (e) { me = ''; }
  if (!me || me === OWNER) {
    var ids = JSON.stringify(list.map(function (c) { return c.id; }));
    if (props.getProperty('ownerCals') !== ids) props.setProperty('ownerCals', ids);
    return;
  }
  var want = [];
  try { want = JSON.parse(props.getProperty('ownerCals') || '[]'); } catch (e) { want = []; }
  want.forEach(function (id) {
    if (seen[id]) return;
    var cal = null;
    try { cal = CalendarApp.getCalendarById(id); } catch (e) { cal = null; }
    if (!cal) { try { cal = CalendarApp.subscribeToCalendar(id, {hidden: true, selected: false}); } catch (e) { cal = null; } }
    if (cal) add(cal, null, true);
  });
}
function calUrl_(e) {
  var t = '';
  try { t = (e.getDescription() || '') + ' ' + (e.getLocation() || ''); } catch (x) { t = ''; }
  var m = t.match(/https?:\/\/[^\s"'<>）)]+/);
  return m ? m[0].replace(/&amp;/g, '&') : '';
}
function calEv_(e, c) {
  return {t: e.getTitle(), s: calIso_(e.getStartTime()), e: calIso_(e.getEndTime()), all: e.isAllDayEvent(), k: c.k, loc: e.getLocation() || '', url: calUrl_(e), note: calNote_(e)};
}
/* event description for the hover card: plain text, first 300 characters */
function calNote_(e) {
  var d = '';
  try { d = e.getDescription() || ''; } catch (x) { return ''; }
  return d.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim().slice(0, 300);
}
function calInfo_(c) { return {k: c.k, label: c.label, id: c.id, w: c.w, color: c.color, live: c.live}; }
/* the two accounts subscribe to each other's calendars, so one event can show up twice:
   keep the first copy (CALS order = Work, then 個人, then the rest) and drop any later one;
   LIVE王 演出／售票 calendars are left out of this, so a show you also copied into your own calendar still shows 🎤
   with the same event id + start, or the same title + start + end */
function calDedupe_() {
  var seen = {};
  return function (e) {
    var a = '', b = '';
    try { a = 'id:' + e.getId() + '|' + e.getStartTime().getTime(); } catch (x) { a = ''; } // a repeating event shares one id, so add the start
    try { b = 't:' + String(e.getTitle() || '').replace(/\s+/g, '').toLowerCase() + '|' + e.getStartTime().getTime() + '|' + e.getEndTime().getTime(); } catch (x) { b = ''; }
    if ((a && seen[a]) || (b && seen[b])) return false;
    if (a) seen[a] = 1;
    if (b) seen[b] = 1;
    return true;
  };
}
/* events of one month (y, m = 1-12), plus a week either side so the grid edges fill in */
function getEvents(y, m) {
  var start = new Date(y, m - 1, 1), end = new Date(y, m, 1);
  start.setDate(start.getDate() - 7); end.setDate(end.getDate() + 7);
  var out = [], cals = [], keep = calDedupe_();
  calList_().forEach(function (c) {
    var evs = [];
    try { evs = c.cal.getEvents(start, end); } catch (e) { return; }
    cals.push(calInfo_(c));
    evs.forEach(function (e) { if (c.live || keep(e)) out.push(calEv_(e, c)); }); // LIVE王 (演出／售票) is never filtered
  });
  return {events: out, cals: cals};
}
/* 近期節目: LIVE王 calendars from today on (default 90 days) */
function getUpcoming(days) {
  var start = new Date(); start.setHours(0, 0, 0, 0);
  var end = new Date(start); end.setDate(end.getDate() + (+days || 90));
  var out = [];
  calList_().forEach(function (c) {
    if (!c.live) return;
    var evs = [];
    try { evs = c.cal.getEvents(start, end); } catch (e) { return; }
    evs.forEach(function (e) { var o = calEv_(e, c); o.g = c.live; out.push(o); });
  });
  out.sort(function (a, b) { return a.s < b.s ? -1 : a.s > b.s ? 1 : 0; });
  return {events: out};
}
/* o = {title, date: 'yyyy-MM-dd', time: 'HH:mm' or '', mins, cal} */
function addEvent(o) {
  var title = String(o && o.title || '').trim();
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(o.date || '')) throw new Error('需要標題和日期');
  var c = calList_().filter(function (x) { return x.id === o.cal && x.w; })[0];
  var cal = c ? c.cal : CalendarApp.getCalendarById(CALS[0].id);
  if (!cal) { try { cal = CalendarApp.getDefaultCalendar(); } catch (e) { cal = null; } } // second account: its own calendar
  if (!cal) throw new Error('找不到這個日曆');
  var p = o.date.split('-'), ev;
  if (o.time && /^\d{2}:\d{2}$/.test(o.time)) {
    var t = o.time.split(':'), st = new Date(+p[0], +p[1] - 1, +p[2], +t[0], +t[1]);
    ev = cal.createEvent(title, st, new Date(st.getTime() + (+o.mins || 60) * 60000));
  } else {
    ev = cal.createAllDayEvent(title, new Date(+p[0], +p[1] - 1, +p[2]));
  }
  return {ok: true, id: ev.getId()};
}
/* run once from the editor to approve calendar access */
function authorizeCalendar() { var d = new Date(); return getEvents(d.getFullYear(), d.getMonth() + 1).events.length; }

/* run from the editor: shows why each calendar in CALS can or cannot be read */
function checkCalendars() {
  try { var d = CalendarApp.getDefaultCalendar(); Logger.log('預設日曆：' + d.getId() + '（' + d.getName() + '）'); } catch (e) { Logger.log('預設日曆錯誤：' + e.message); }
  CALS.forEach(function (c) {
    try {
      var cal = CalendarApp.getCalendarById(c.id);
      if (!cal) { Logger.log(c.label + '（' + c.id + '）：找不到（沒有分享給這個帳號，或沒有加進日曆清單）'); return; }
      var n = cal.getEvents(new Date(2026, 10, 1), new Date(2026, 11, 1)).length;
      Logger.log(c.label + '（' + c.id + '）：讀得到，11 月有 ' + n + ' 個行程');
    } catch (e) { Logger.log(c.label + '（' + c.id + '）錯誤：' + e.message); }
  });
  try { Logger.log('這個帳號看得到的日曆：' + CalendarApp.getAllCalendars().map(function (x) { return x.getName() + ' = ' + x.getId(); }).join('；')); } catch (e) { Logger.log('列日曆錯誤：' + e.message); }
  var r = getEvents(2026, 11);
  Logger.log('getEvents(2026, 11)：' + r.cals.length + ' 個日曆、' + r.events.length + ' 個行程');
}

/* =====================================================================
 * 待辦・信件建議・工作日誌（2026-11-25）
 * Same spreadsheet, three more tabs. The page calls getDesk / saveDesk / setMailState / scanMail / compileWorklog.
 * Mail is read only: nothing here marks mail as read, archives, labels or replies.
 * Run setupDesk once from the editor: it asks for Gmail + trigger permission, then checks mail every 30 minutes
 * and compiles the work log every night at 23:00.
 * ===================================================================== */
SHEETS.todos = '待辦'; SHEETS.mails = '信件建議'; SHEETS.worklog = '工作日誌'; SHEETS.reads = '待閱讀';
COLS.todos = [['id','id'],['t','待辦'],['due','期限'],['cat','分類'],['src','來源'],['mail','信件id'],['done','完成日'],['sub','細節'],['at','完成時間']];
COLS.mails = [['id','id'],['from','寄件人'],['subj','主旨'],['d','日期'],['sum','摘要'],['sug','建議待辦'],['due','建議期限'],['cat','分類'],['st','狀態'],['cal','行事曆'],['why','備註'],['unread','未讀'],['cc','副本'],['url','連結'],['det','細節'],['kind','類型'],['fu','追蹤信'],['tl','往來']];
COLS.worklog = [['d','日期'],['s','狀態'],['t','內容'],['src','來源'],['key','自動key'],['edited','改過'],['hide','刪除'],['tm','時間']];
COLS.reads = [['id','id'],['t','標題'],['url','連結'],['site','網站'],['cat','分類'],['note','備註'],['added','加入日'],['read','讀完日'],['desc','說明'],['at','加入時間']];
BOOL.unread = 1; BOOL.cc = 1; BOOL.edited = 1; BOOL.hide = 1;
var DESK_SEED = {"todos":[{"id":"t1","t":"貼上工作台新版後台（Code.gs）＋部署新版本","due":"2026-11-25","cat":"專案","src":"me","mail":"","done":""},{"id":"t2","t":"取崧鹿家麵包（蛋黃酥 ×10，11:00–19:00 自取）","due":"2026-11-26","cat":"生活","src":"cal","mail":"","done":""},{"id":"t3","t":"自取來口貝果（已付款，按門鈴報姓名）","due":"2026-11-27","cat":"生活","src":"cal","mail":"","done":""},{"id":"t4","t":"準備穩立企業二面（12/4 14:30・南港）","due":"2026-12-03","cat":"求職","src":"mail","mail":"","done":""},{"id":"t5","t":"CAPSULE 業務夥伴職缺投遞（研究報告已做好）","due":"","cat":"求職","src":"me","mail":"","done":""},{"id":"t6","t":"LINE 小助理貼上 forecast patch","due":"","cat":"專案","src":"me","mail":"","done":""},{"id":"d1","t":"回覆子皿：確認入帳 3,648 元","due":"2026-11-24","cat":"工作","src":"mail","mail":"","done":"2026-11-24"},{"id":"d2","t":"回傳穩立「人員資料表」Excel","due":"2026-11-16","cat":"求職","src":"mail","mail":"","done":"2026-11-13"}],"worklog":[{"d":"2026-11-25","s":"完成","t":"貝果頁 v5 上線：物理冷凍庫、心得筆記本、品牌 logo、進貨單存雲端","src":"desk","key":"","edited":false,"hide":false},{"d":"2026-11-25","s":"完成","t":"修好提示框不會消失、YOLON 改 Yolan","src":"desk","key":"","edited":false,"hide":false},{"d":"2026-11-24","s":"完成","t":"CAPSULE 面試功課（公司研究＋面試準備報告）","src":"me","key":"","edited":false,"hide":false},{"d":"2026-11-24","s":"完成","t":"回覆子皿：確認入帳 3,648 元","src":"mail","key":"","edited":false,"hide":false},{"d":"2026-11-24","s":"完成","t":"貝果頁新互動示意（冷凍庫、訂單卡、筆記本）","src":"desk","key":"","edited":false,"hide":false},{"d":"2026-11-24","s":"完成","t":"打給雞老二改時間","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-23","s":"完成","t":"工作台改用 Google 試算表當資料庫（部署第 7 版）","src":"desk","key":"","edited":false,"hide":false},{"d":"2026-11-23","s":"完成","t":"行程日曆接上 Google 日曆","src":"desk","key":"","edited":false,"hide":false},{"d":"2026-11-19","s":"完成","t":"Ticket & Seat 系統（Apps Script 第 29 版）","src":"desk","key":"","edited":false,"hide":false},{"d":"2026-11-19","s":"完成","t":"NTSO 交響派對結案封存","src":"me","key":"","edited":false,"hide":false},{"d":"2026-11-18","s":"完成","t":"LINE 小助理雙向版安裝","src":"me","key":"","edited":false,"hide":false},{"d":"2026-11-18","s":"延後","t":"LINE 小助理貼 forecast patch","src":"me","key":"","edited":false,"hide":false},{"d":"2026-11-17","s":"完成","t":"穩立企業面試（演唱會／展演活動專案執行）","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-13","s":"完成","t":"回傳穩立「人員資料表」","src":"mail","key":"","edited":false,"hide":false},{"d":"2026-11-13","s":"完成","t":"應徵 FREES「專案行政助理」","src":"mail","key":"","edited":false,"hide":false},{"d":"2026-11-12","s":"完成","t":"三創生活面試（展演空間場務人員）","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-09","s":"完成","t":"寄出三創「應徵資料表」Word 檔","src":"mail","key":"","edited":false,"hide":false},{"d":"2026-11-07","s":"完成","t":"NTSO 交響派對 演出日進場・跳彩・正式演出","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-06","s":"完成","t":"NTSO 交響派對 總彩排","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-06","s":"完成","t":"回覆三創面試邀約","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-05","s":"完成","t":"NTSO 交響派對 團練 Day2（台中霧峰）","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-04","s":"完成","t":"NTSO 交響派對 團練 Day1（台中霧峰）","src":"cal","key":"","edited":false,"hide":false},{"d":"2026-11-03","s":"完成","t":"回覆子皿：金音獎報價與建檔資料","src":"mail","key":"","edited":false,"hide":false}]};
var TZ = 'Asia/Taipei';
/* the web app runs as whoever opens it; only the owner's mailbox feeds 信件建議／工作日誌 */
var OWNER = 'iamsyuanyu.chen@gmail.com';
function ownerOnly_() {
  var me = '';
  try { me = Session.getEffectiveUser().getEmail(); } catch (e) { me = ''; }
  if (me && me !== OWNER) throw new Error('⚠ 看信只看 iamsyuanyu.chen 的信箱，請用那個帳號按');
}

function getDesk() {
  ensureSheets_();
  var p = PropertiesService.getDocumentProperties();
  if (!p.getProperty('deskSeeded')) {
    if (!readTable_('todos').length) writeTable_('todos', DESK_SEED.todos);
    if (!readTable_('worklog').length) writeTable_('worklog', DESK_SEED.worklog);
    p.setProperty('deskSeeded', new Date().toISOString());
  }
  return {todos: readTable_('todos'), mails: readTable_('mails'), worklog: readTable_('worklog'), reads: readTable_('reads'),
    meta: {lastScan: p.getProperty('lastScan') || '', auto: deskAuto_(), v16: true}};
}
function deskAuto_() {
  try { if (ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'scanMail'; })) return true; } catch (e) {}
  /* the second account cannot see the owner's triggers: a scan in the last 2 hours means auto-check is on */
  var at = +PropertiesService.getDocumentProperties().getProperty('lastScanAt') || 0;
  return Date.now() - at < 2 * 3600 * 1000;
}

function saveDesk(json) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var s = typeof json === 'string' ? JSON.parse(json) : json;
    // same safety as the bagel tabs: a page that loaded nothing must never blank a full tab
    if (s.todos && !s.todos.length && sheet_('todos').getLastRow() > 4) throw new Error('refused: page sent 0 todos');
    if (s.worklog && !s.worklog.length && sheet_('worklog').getLastRow() > 4) throw new Error('refused: page sent 0 work log rows');
    if (s.reads && !s.reads.length && sheet_('reads').getLastRow() > 6) throw new Error('refused: page sent 0 reading links');
    if (s.todos && s.seen) {
      var inc = {}, seen = {};
      s.todos.forEach(function (t) { inc[t.id] = 1; });
      s.seen.forEach(function (id) { seen[id] = 1; });
      readTable_('todos').forEach(function (t) { if (!inc[t.id] && !seen[t.id]) s.todos.push(t); });
    }
    if (s.todos) writeTable_('todos', s.todos);
    if (s.reads) writeTable_('reads', s.reads);
    if (s.worklog) writeTable_('worklog', s.worklog);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

function setMailState(id, st) {
  if (st === undefined && String(id).indexOf('|') > 0) { var q = String(id).split('|'); id = q[0]; st = q[1]; }
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var list = readTable_('mails');
    list.forEach(function (m) { if (m.id === id) { m.st = st; if (st === 'new') m.why = ''; } });
    writeTable_('mails', list);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

/* ---------- 看信 ---------- */
var MAIL_SKIP = /Daily Forecast|商務英文|電子報|newsletter|unsubscribe|取消訂閱|廣告|優惠|折扣/i;
var MAIL_NOREPLY = /no-?reply|do-?not-?reply|notification|notify|mailer|newsletter|news@|service@|info@|support@/i;
var MAIL_KEY = /面試|邀約|邀請|請於|截止|期限|回覆|回信|確認|報價|合約|簽約|付款|匯款|入帳|繳費|發票|deadline|due|RSVP|請協助|麻煩您|麻煩你/i;
function addr_(s) { var m = /<([^>]+)>/.exec(s || ''); var a = (m ? m[1] : s || '').trim().toLowerCase(); var p = a.split('@'); return p[1] === 'gmail.com' ? p[0].replace(/\./g, '') + '@gmail.com' : a; }
function isMe_(from, me) { return addr_(from) === addr_(me); }
function fromName_(s) { var m = /^\s*"?([^"<]+?)"?\s*</.exec(s || ''); return m ? m[1].trim() : (s || '').replace(/@.*/, '').trim(); }
function cleanSubj_(s) { return String(s || '').replace(/^\s*((re|fwd?|回覆|轉寄)\s*[:：]\s*)+/i, '').trim(); }
function cut_(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function summary_(body) { return cut_(String(body || '').replace(/\s+/g, ' ').replace(/^(dear|hi|hello|您好|你好|嗨)[^，,。 ]*[，,。 ]*/i, '').trim(), 90); }
function sugText_(subj, name, text) {
  var s = cut_(cleanSubj_(subj), 28);
  if (/面試/.test(text)) return '回覆／準備面試：' + s;
  if (/付款|繳費|匯款|發票/.test(text)) return '處理付款：' + s;
  if (/確認|回覆|回信|報價|合約|簽約/.test(text)) return '回覆 ' + cut_(name, 10) + '：' + s;
  return '看一下 ' + cut_(name, 10) + ' 的信：' + s;
}
function dueFrom_(text, base) {
  var m = /(\d{1,2})\s*[\/月]\s*(\d{1,2})\s*日?\s*(?:[（(][^）)]{1,4}[）)])?\s*(?:前|之前|以前|截止|內)/.exec(text || '');
  if (!m) return '';
  var d = new Date(base.getFullYear(), +m[1] - 1, +m[2]);
  if (d < new Date(base.getTime() - 30 * 864e5)) d.setFullYear(d.getFullYear() + 1);
  return Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
}
function deskUpcoming_() {
  var out = [], now = new Date(), end = new Date(now.getTime() + 45 * 864e5);
  try {
    calList_().forEach(function (c) {
      if (!c.w || c.live) return;
      c.cal.getEvents(now, end).forEach(function (e) { out.push({t: e.getTitle(), s: e.getStartTime(), all: e.isAllDayEvent()}); });
    });
  } catch (e) {}
  return out;
}
function calMatch_(subj, name, ups) {
  var toks = [], m, re = /【([^】]+)】/g;
  while ((m = re.exec(subj))) toks.push(m[1]);
  toks.push(name);
  toks = toks.map(function (t) { return String(t || '').replace(/(股份)?有限公司|企業|公司|・.*$/g, '').trim(); }).filter(function (t) { return t.length >= 2; });
  for (var i = 0; i < ups.length; i++) for (var j = 0; j < toks.length; j++) if (ups[i].t.indexOf(toks[j]) >= 0) {
    var d = ups[i].s;
    return '行事曆已有：' + Utilities.formatDate(d, TZ, 'M/d') + '（' + '日一二三四五六'.charAt(+Utilities.formatDate(d, TZ, 'u') % 7) + '）' + (ups[i].all ? '' : Utilities.formatDate(d, TZ, 'HH:mm') + ' ') + ups[i].t;
  }
  return '';
}
/* 12/5 信件追蹤: every message of a tracked thread — hers or theirs, when, and the gist (quoted reply, greeting and signature cut off) */
function mxGist_(body) {
  var out = [], lines = String(body || '').split(/\r?\n/);
  for (var i = 0; i < lines.length; i++) {
    var l = lines[i].trim();
    if (/^>/.test(l) || /於.{0,40}寫道[：:]?$|^On .{0,80}wrote:?$|^-{2,}\s*$|^_{5,}|^(Cheers|Best|Regards|Best Regards|Thanks|Sincerely|敬祝|順頌|祝\s*好|Sent from)\b/i.test(l)) break;
    if (!l) continue;
    if (!out.length && l.length < 30 && /^(hi|hello|hey|dear)\b|您好|你好|^嗨|^哈囉/i.test(l)) { var rest = l.replace(/^.*?(您好|你好)[，,：:\s]*/, ''); if (rest === l || !rest) continue; l = rest; }
    out.push(l);
    if (out.join(' ').length > 120) break;
  }
  return cut_(out.join(' ').replace(/\s+/g, ' '), 70);
}
function mxTl_(msgs, me) {
  return JSON.stringify(msgs.slice(-12).map(function (x) {
    var mine = isMe_(x.getFrom(), me);
    return {m: mine ? 1 : 0, w: mine ? '' : fromName_(x.getFrom()), at: Utilities.formatDate(x.getDate(), TZ, 'yyyy-MM-dd HH:mm'), k: mxGist_(x.getPlainBody())};
  }));
}
function scanMail() {
  ownerOnly_();
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    ensureSheets_();
    var me = Session.getEffectiveUser().getEmail();
    var old = readTable_('mails'), byId = {};
    old.forEach(function (m) { byId[m.id] = m; });
    var ups = deskUpcoming_(), td = {list: readTable_('todos'), dirty: false};
    GmailApp.search('in:inbox newer_than:14d -category:promotions -category:social -category:forums', 0, 60).forEach(function (th) {
      var id = th.getId(), msgs = th.getMessages(), last = msgs[msgs.length - 1], lastMine = isMe_(last.getFrom(), me);
      var inc = msgs.filter(function (x) { return !isMe_(x.getFrom(), me); });
      if (!inc.length) return;
      var m = inc[inc.length - 1], subj = th.getFirstMessageSubject() || '', from = m.getFrom(), name = fromName_(from);
      if (MAIL_SKIP.test(subj) || MAIL_SKIP.test(name)) return;
      var body = m.getPlainBody() || '', text = subj + ' ' + body.slice(0, 1500);
      var ex = byId[id], kind = mxKind_(subj + ' ' + body.slice(0, 800)), det = '';
      if (kind || MAIL_KEY.test(text)) { var dd = mxDetail_(body); if (dd.secs.length) { if (lastMine) dxRepliedDone_(dd); det = JSON.stringify(dd); } }
      dxFollow_(th, last, lastMine, name, subj, text, ups, byId, td);
      var tlRows = Object.keys(byId).filter(function (k) { return k === id || k.indexOf('f:' + id + ':') === 0; });
      if (tlRows.length) { var tlj = mxTl_(msgs, me); tlRows.forEach(function (k) { byId[k].tl = tlj; }); }
      if (ex) {
        ex.unread = th.isUnread();
        if (det && !ex.det) { ex.det = det; ex.kind = kind; if (kind === 'offer') dxOfferBackfill_(ex, subj, name, body, td); }
        if (lastMine && ex.st === 'new' && ex.kind !== 'offer') { ex.st = 'done'; ex.why = '你已回信'; }
        return;
      }
      if (!MAIL_KEY.test(text) && MAIL_NOREPLY.test(from)) return;
      var to = m.getTo() || '', cc = m.getCc() || '';
      byId[id] = {id: id, from: name, subj: cleanSubj_(subj), d: Utilities.formatDate(m.getDate(), TZ, 'yyyy-MM-dd'), sum: summary_(body),
        sug: sugText_(subj, name, text), due: dueFrom_(text, m.getDate()), cat: /面試|履歷|應徵|職缺|人力銀行|徵才|求職/.test(text) ? '求職' : '工作',
        st: lastMine ? 'done' : 'new', cal: calMatch_(subj, name, ups), why: lastMine ? '你已回信' : '', unread: th.isUnread(),
        cc: addr_(cc).indexOf(addr_(me)) >= 0 || (cc.toLowerCase().indexOf(addr_(me).split('@')[0]) >= 0 && to.toLowerCase().indexOf(addr_(me).split('@')[0]) < 0), url: th.getPermalink(),
        det: det, kind: kind};
      byId[id].tl = mxTl_(msgs, me);
      if (kind === 'offer' && det) { var nw = byId[id]; nw.sug = dxOfferTitle_(subj, name); nw.due = mxReportDue_(body, m.getDate()) || nw.due; if (lastMine) { nw.st = 'new'; nw.why = '你已回信，信裡還有要準備的'; } }
    });
    if (td.dirty) writeTable_('todos', td.list);
    var list = Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }).slice(0, 80);
    writeTable_('mails', list);
    PropertiesService.getDocumentProperties().setProperty('lastScan', Utilities.formatDate(new Date(), TZ, 'M/d HH:mm'));
    PropertiesService.getDocumentProperties().setProperty('lastScanAt', String(Date.now()));
  } finally { lock.releaseLock(); }
  // 12/3 order mail from BOTH inboxes: chocolate871224's own trigger reads hers; this one (iamsyuanyu.chen) reads this inbox.
  // scanOrders keys rows by message id, so the two never duplicate each other.
  try { if (typeof scanOrders === 'function') scanOrders(); } catch (e) { Logger.log('scanOrders: ' + e); }
  return getDesk();
}

/* ---------- 工作日誌：從行事曆＋寄出的信彙整（改過或刪掉的不會被蓋回來） ---------- */
var WL_LIFE = /貝果|🥯|麵包|面交|取貨|自取|出貨|寄貨|團購|賣貨便|蝦皮|外送|^\s*w\/|w\/\s*\S|聚會|生日|看診|牙醫|剪髮|美甲|按摩|家聚/i;
var WL_SKIP = /健身|晚餐|午餐|早餐|cafe|咖啡|聚餐|直播|迷信|Reservation|鍋物|鼎泰豐|高鐵|飯店|check ?(in|out)|🚗|🚄|🏨/i;
function compileWorklog(days) {
  ownerOnly_();
  days = Math.max(1, Math.min(31, +days || 1));
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    ensureSheets_();
    var rows = readTable_('worklog'), keys = {}, now = new Date(), me = Session.getEffectiveUser().getEmail();
    // 12/6 Daily log: every automatic row keeps the time it happened (tm, HH:mm) so the page can lay it on a timeline;
    // rows saved before that get their time filled in the next time they are seen
    var byKey = {}, hm = function (d) { return Utilities.formatDate(d, TZ, 'HH:mm'); };
    rows.forEach(function (r) { if (r.key) { keys[r.key] = 1; byKey[r.key] = r; } });
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)), day = function (d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); };
    calList_().forEach(function (c) {
      if (!c.w || c.live) return;
      c.cal.getEvents(start, now).forEach(function (e) {
        var t = e.getTitle(), d = day(e.getStartTime()), key = 'cal:' + e.getId() + ':' + d;
        var tm = e.isAllDayEvent && e.isAllDayEvent() ? '' : hm(e.getStartTime());
        if (keys[key]) { if (byKey[key] && !byKey[key].tm && tm) byKey[key].tm = tm; return; }
        if (WL_SKIP.test(t) || e.getEndTime() > now) return; // 12/6 life events stay: the page keeps them out of the work part
        rows.push({d: d, s: '完成', t: t, src: 'cal', key: key, tm: tm}); keys[key] = 1;
      });
    });
    GmailApp.search('in:sent after:' + Utilities.formatDate(start, TZ, 'yyyy/MM/dd'), 0, 60).forEach(function (th) {
      th.getMessages().forEach(function (m) {
        if (!isMe_(m.getFrom(), me) || m.getDate() < start) return;
        var subj = cleanSubj_(m.getSubject()), key = 'mail:' + m.getId();
        if (keys[key]) { if (byKey[key] && !byKey[key].tm) byKey[key].tm = hm(m.getDate()); return; }
        if (MAIL_SKIP.test(subj) || addr_(m.getTo()) === addr_(me)) return;
        rows.push({d: day(m.getDate()), s: '完成', t: '寄信給 ' + cut_(fromName_(m.getTo().split(',')[0]), 12) + '：' + cut_(subj, 40), src: 'mail', key: key, tm: hm(m.getDate())}); keys[key] = 1;
      });
    });
    rows.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    writeTable_('worklog', rows);
  } finally { lock.releaseLock(); }
  return getDesk();
}
function nightlyWorklog() { compileWorklog(1); }

/* run once from the editor: approve Gmail + triggers, start the 30-minute mail check and the 23:00 work log */
function setupDesk() {
  ensureSheets_(true);
  getDesk(); // creates every tab (品牌／待辦／信件建議／工作日誌) and seeds to-dos + work log right away
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['scanMail', 'nightlyWorklog'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('scanMail').timeBased().everyMinutes(30).create();
  ScriptApp.newTrigger('nightlyWorklog').timeBased().atHour(23).everyDays(1).inTimezone(TZ).create();
  var r = scanMail();
  Logger.log('好了：信件建議 ' + r.mails.length + ' 封，之後每 30 分鐘看一次信、每晚 23:00 彙整工作日誌');
}


/* ---------- 名片 (12/1): each Google account keeps its own name and photo ----------
 * The web app runs as whoever opens it, so user properties are per account. The photo is a small
 * 96px JPEG (data URL, a few KB), well under the 9 KB per-property limit. */
function getProfile() {
  var p = PropertiesService.getUserProperties();
  return {name: p.getProperty('pfName') || '', photo: p.getProperty('pfPhoto') || '', email: Session.getEffectiveUser().getEmail() || ''};
}
function saveProfile(json) {
  var o = JSON.parse(json || '{}'), p = PropertiesService.getUserProperties();
  if (o.name != null) p.setProperty('pfName', String(o.name).trim().slice(0, 40));
  if (o.photo != null) {
    if (o.photo && !/^data:image\/(jpeg|png|webp);base64,/.test(o.photo)) throw new Error('照片格式不對');
    if (o.photo.length > 8500) throw new Error('照片太大，換一張試試');
    if (o.photo) p.setProperty('pfPhoto', o.photo); else p.deleteProperty('pfPhoto');
  }
  return getProfile();
}


/* ---------- 12/2：信件細節、報到準備、寄出信件的追蹤、連結預覽（純函式在 mailx.gs） ---------- */
function dxRepliedDone_(dd) { dd.secs.forEach(function (sc) { if (sc.h === '回覆') sc.items.forEach(function (it) { it.done = 1; it.sm = '已回信'; }); }); }
function dxCo_(subj, name) {
  var m = /【([^】]+)】/.exec(subj || ''), c = m ? m[1] : name;
  return String(c || '').replace(/(股份)?有限公司|錄取通知|任用通知|報到通知|\s+/g, '').trim() || name;
}
function dxOfferTitle_(subj, name) { return cut_(dxCo_(subj, name), 12) + '報到準備'; }
function dxSub_(det) { try { var d = JSON.parse(det); return JSON.stringify({info: d.info || [], secs: d.secs || [], note: ''}); } catch (e) { return ''; } }
/* an offer mail she already turned into 「回覆 …」: rename that open to-do to 「…報到準備」 and give it the list */
function dxOfferBackfill_(ex, subj, name, body, td) {
  var title = dxOfferTitle_(subj, name), due = mxReportDue_(body, new Date()) || ex.due;
  var open = td.list.filter(function (t) { return t.mail === ex.id && !t.done; })[0];
  ex.sug = title; ex.due = due; ex.why = ''; ex.st = 'added';
  if (open) { open.t = title; open.due = due || open.due; if (!open.sub) open.sub = dxSub_(ex.det); td.dirty = true; return; }
  td.list.push({id: 'a' + Date.now().toString(36), t: title, due: due, cat: '求職', src: 'mail', mail: ex.id, sub: dxSub_(ex.det)});
  td.dirty = true;
}
/* my last mail in the thread waits on them (沒收到邀請／麻煩再提供…) → a 追蹤 to-do; their reply closes it.
   One per message of mine: deleting the to-do does not bring it back unless I write again. */
function dxFollow_(th, last, lastMine, name, subj, text, ups, byId, td) {
  var id = th.getId(), pre = 'f:' + id + ':', today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  if (!lastMine) {
    Object.keys(byId).forEach(function (k) {
      if (k.indexOf(pre) !== 0 || byId[k].why === '對方已回信') return;
      byId[k].why = '對方已回信';
      td.list.forEach(function (t) { if (t.mail === k && !t.done) { t.done = today; td.dirty = true; } });
    });
    return;
  }
  var fid = pre + last.getId();
  if (byId[fid]) return;
  var w = mxWait_(last.getPlainBody() || '');
  if (!w) return;
  var sent = last.getDate(), hit = dxMeet_(text + ' ' + w, ups);
  var due = hit ? Utilities.formatDate(hit.s, TZ, 'yyyy-MM-dd') : Utilities.formatDate(new Date(sent.getTime() + 2 * 864e5), TZ, 'yyyy-MM-dd');
  var when = hit ? Utilities.formatDate(hit.s, TZ, 'M/d') + '（' + '日一二三四五六'.charAt(+Utilities.formatDate(hit.s, TZ, 'u') % 7) + '）' + (hit.all ? '' : Utilities.formatDate(hit.s, TZ, 'HH:mm') + ' ') + hit.t : '';
  var sug = '追蹤 ' + cut_(name, 10) + '：' + w, cat = /面試|面談|履歷|應徵|職缺|求職/.test(text + subj) ? '求職' : '工作';
  byId[fid] = {id: fid, from: name, subj: cleanSubj_(subj), d: Utilities.formatDate(sent, TZ, 'yyyy-MM-dd'),
    sum: '你 ' + Utilities.formatDate(sent, TZ, 'M/d') + ' 寫：「' + w + '」，對方還沒回。', sug: sug, due: due, cat: cat, st: 'added',
    cal: when ? '行事曆已有：' + when : '', why: '', unread: false, cc: false, url: th.getPermalink(), det: '', kind: 'follow', fu: last.getId()};
  td.list.push({id: 'a' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10), t: sug, due: due, cat: cat, src: 'mail', mail: fid,
    sub: JSON.stringify({info: when ? [when] : [], secs: [], note: '你 ' + Utilities.formatDate(sent, TZ, 'M/d') + ' 寫：' + w + '。對方回信後，這筆會自動打勾。'})});
  td.dirty = true;
}
/* the meeting the thread is about: the next 面試／會議 on her calendar within 7 days */
function dxMeet_(text, ups) {
  if (!/面試|面談|會議|邀請|聊聊|meeting|interview|call/i.test(text)) return null;
  var now = Date.now(), best = null;
  ups.forEach(function (u) {
    var t = u.s.getTime();
    if (t < now - 864e5 || t > now + 7 * 864e5 || !/面試|面談|會議|meeting|interview/i.test(u.t)) return;
    if (!best || u.s < best.s) best = u;
  });
  return best;
}
/* 待閱讀：the page asks for a link's own title + description right after a paste */
function peekLink(url) {
  url = String(url || '');
  if (!/^https?:\/\//i.test(url)) return {t: '', desc: '', site: '', walled: false};
  var html = '';
  try {
    var r = UrlFetchApp.fetch(url, {muteHttpExceptions: true, followRedirects: true,
      headers: {'User-Agent': 'Mozilla/5.0 (compatible; WensDesk/1.0)', 'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8'}});
    if (r.getResponseCode() < 400) html = r.getContentText();
  } catch (e) { html = ''; }
  return mxPeek_(html, url);
}
/* =====================================================================
 * 12/2 信件細節・追蹤・連結預覽（pure functions, tested by 99_TEMP/todo/test_mailx.cjs）
 * - mxDetail_(body)   : what a mail asks you to do → {info:[...], secs:[{h, items:[{t, sm}]}]}
 * - mxKind_(text)     : 'offer' | 'interview' | ''
 * - mxWait_(myBody)   : the sentence in MY mail that waits on the other side (未收到…／麻煩再提供…) or ''
 * - mxPeek_(html,url) : a page's own title + description for 待閱讀
 * ===================================================================== */
var MX_BULLET = /^[\s•●・‧·\-–—*□■◆◇▪►▶➤✔✓☐☑①-⑳]+/;
var MX_NUM = /^\s*(\(?\d{1,2}[.、)）]|[一二三四五六七八九十]{1,2}[、.．])\s*/;
var MX_QUOTE = /^(.*於\s*\d{4}年.*寫道[:：]?|On .+wrote:|-{3,}\s*Original Message|寄件者[:：]|From:\s)/;

function mxLines_(body) {
  var out = [], lines = String(body || '').replace(/\r/g, '').split('\n');
  for (var i = 0; i < lines.length; i++) {
    var raw = lines[i];
    if (MX_QUOTE.test(raw.trim()) || /^>/.test(raw.trim())) break; // stop at the quoted older mail
    var s = raw.replace(MX_BULLET, '').replace(MX_NUM, '').replace(/\s+/g, ' ').trim();
    if (s) out.push({s: s, raw: raw});
  }
  return out;
}
function mxClean_(s) { return String(s || '').replace(/<(https?:|mailto:)[^>]*>/g, '').replace(/https?:\/\/[^\s<>]+/g, '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '').replace(/\s+/g, ' ').replace(/[、，,；;:：\s]+$/, '').trim(); }
function mxCut_(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

/* a heading: short text ending with ： (or 「…如下」), or a short "X：(說明…)" line that introduces a list */
function mxHead_(s) {
  var m = /^([^：:]{2,12})[：:]\s*(.*)$/.exec(s);
  if (m && (!m[2] || /^[（(]/.test(m[2]))) return m[1].replace(/及相關資訊如下|如下/, '').trim();
  if (/^.{2,14}(如下|規範)$/.test(s)) return s.replace(/及相關資訊如下|如下/, '').trim();
  return '';
}
var MX_INFO = /^(報到|面試|面談|會議|活動|集合)?(時間|日期|地點|地址|聯絡人|聯絡電話)[：:]/;
var MX_ASK = /請(您)?(務必)?(於|在)?.{0,12}(回覆|回傳|繳交|攜帶|提供|填寫|準備|確認|簽署|寄回)/;
var MX_SKIP_SEC = /^$/;      // nothing skipped: forms filled in on the day are still things she must do
var MX_SKIP_LINE = /^(謝謝|感謝|若有任何問題|如有任何問題|竭誠歡迎|恭喜|敬祝|祝|Best|Regards|Cheers|Thanks)/i;

function mxDetail_(body) {
  var L = mxLines_(body), info = [], secs = [], cur = null, skip = false, n = 0;
  for (var i = 0; i < L.length && n < 30; i++) {
    var s = L[i].s, raw = L[i].raw.trim();
    if (MX_SKIP_LINE.test(s)) continue;
    if (/^[□☐■☑]/.test(raw)) continue;                  // reply options (□ 會如期報到…), not tasks
    if (/^※/.test(raw)) {                                // fine print: 「※ 離職證明：需有公司用印…」 details the item above; a deadline goes to info
      var fm = /^※\s*([^：:（(]{2,8})[：:]\s*(.+)$/.exec(s), last = cur && cur.items[cur.items.length - 1];
      if (fm && cur && /^\s{4,}/.test(L[i].raw)) {
        var ft = mxClean_(fm[1]), fs = mxClean_(fm[2]).replace(/[（(][^)）]*[)）]?/g, '').trim();
        if (last && !last.fine && last.t.indexOf(ft) >= 0) { cur.items.pop(); n--; }
        cur.items.push({t: mxCut_(ft, 30), sm: mxCut_(fs, 30), fine: 1}); n++;
      } else if (/逾期|期限|截止|週內|日內/.test(s) && info.length < 6) info.push(mxCut_(mxClean_(s.replace(/^※\s*/, '')), 60));
      continue;
    }
    if (MX_INFO.test(s)) { var v = mxClean_(s); if (v.length > 4 && info.length < 6) info.push(mxCut_(v, 60)); continue; }
    if (/電話聯繫|出入口/.test(s) && /^[（(]/.test(s) && info.length < 6) { info.push(mxCut_(mxClean_(s.replace(/^[（(]\s*(提醒您?[，,]?\s*)?(請)?/, '').replace(/[)）]$/, '')), 60)); continue; }
    if (/^(交通資訊|附件請於|醫療院所查詢)/.test(s)) continue;
    s = s.replace(/\s※.*$/, '');                         // 「…影本一份 ※三創數位 (股)公司統編…」: trailing fine print
    s = s.replace(/^請參[照閱](連結)?附件\s*[（(]?[一二三四五六七八九十\d]{0,2}[)）]?\s*/, '');   // 「請參照連結附件(三)員工服勤服裝規範」
    var h = mxHead_(s);
    if (h && /[：:]\s*[（(]/.test(s) && cur && L[i + 1] && mxHead_(L[i + 1].s)) h = '';   // 「生活照電子檔與自我介紹: (請參閱附件02)」 right before the next heading is an item
    if (h) { skip = MX_SKIP_SEC.test(h); if (!skip) { cur = {h: h, items: []}; secs.push(cur); } continue; }
    var bullet0 = MX_BULLET.test(raw) || MX_NUM.test(raw);
    if (skip && !(MX_ASK.test(s) && !bullet0)) continue;
    skip = false;
    var bullet = MX_BULLET.test(raw) || MX_NUM.test(raw);
    if (!bullet && !MX_ASK.test(s)) continue;
    var t = mxClean_(s);
    if (t.length < 2) continue;
    var sm = '', m = /^([^：:（(]{2,24})[：:（(]\s*(.+?)[)）]?$/.exec(t);
    if (m) { t = m[1].trim(); sm = mxClean_(m[2]).replace(/^[（(]|[)）]$/g, ''); }
    if (MX_ASK.test(s) && !bullet) { // a sentence like 「請於收到後2日內，以電子郵件回覆報到意願」
      var w = /(\d+\s*日內|\d{1,2}\s*[\/月]\s*\d{1,2}\s*日?\s*前)/.exec(s);
      t = (/回覆/.test(s) ? '回覆' + (/意願/.test(s) ? '意願' : '') : mxCut_(t, 24)); sm = w ? w[1].replace(/\s+/g, '') : sm;
      if (!cur || cur.h !== '回覆') { cur = {h: '回覆', items: []}; secs.push(cur); }
    } else if (!cur) { cur = {h: '要準備的', items: []}; secs.push(cur); }
    if (cur.items.some(function (x) { return x.t === t; })) continue;
    cur.items.push({t: mxCut_(t, 30), sm: mxCut_(sm, 30)}); n++;
  }
  secs = secs.filter(function (x) { return x.items.length; });
  secs.forEach(function (x) { x.items.forEach(function (it) { delete it.fine; it.sm = it.sm.replace(/^請參[照閱](連結)?(附件)\s*(\S+)$/, '看$2$3'); }); });
  secs.forEach(function (x) { x.h = x.h.replace(/^Email\s*繳交$/i, '報到前 Email').replace(/^(報到)?當天繳交$/, '報到當天帶').replace(/^(報到)?當[日天]填寫資料$/, '報到當天填寫'); });
  secs.sort(function (a, b) { return (b.h === '回覆') - (a.h === '回覆'); });
  return {info: info, secs: secs};
}

function mxKind_(text) {
  if (/錄取|報到|任用|offer letter|錄用/i.test(text)) return 'offer';
  if (/面試|面談|interview/i.test(text)) return 'interview';
  return '';
}
function mxReportDue_(text, base) {
  var m = /報到(時間|日期)?[：:\s]*(\d{4})\s*[\/年.-]\s*(\d{1,2})\s*[\/月.-]\s*(\d{1,2})/.exec(text || '');
  if (m) return m[2] + '-' + ('0' + m[3]).slice(-2) + '-' + ('0' + m[4]).slice(-2);
  m = /報到(時間|日期)?[：:\s]*(\d{1,2})\s*[\/月]\s*(\d{1,2})/.exec(text || '');
  if (!m) return '';
  var y = (base || new Date()).getFullYear();
  return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
}

/* the sentence in my own mail that is waiting on them */
var MX_WAIT = /(未收到|沒收到|沒有收到|還沒收到|尚未收到|再提供|再傳|再寄|方便.{0,6}提供|再麻煩.{0,10}(告訴|提供|回覆|確認)|請再告訴|再告訴我|等您(的)?(回覆|消息)|期待您的回覆|回覆我|請問.{0,20}(嗎|呢)[?？]?$)/;
function mxWait_(body) {
  var L = mxLines_(body).map(function (x) { return x.s; }).join('\n');
  var parts = L.split(/[\n。！!？?，,]/);
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].trim(), m = MX_WAIT.exec(p);
    if (!m) continue;
    var s = p.replace(/^(實在|真的)?很?不好意思|^抱歉|^另外|^想(再)?跟您確認|^請問/g, '').replace(/^[，,\s]*(我這邊|我)?/, '').replace(/[，,\s]+$/, '').trim();
    return mxCut_(s || p, 26);
  }
  return '';
}

/* 待閱讀: a page's own title and description */
function mxDecode_(s) {
  return String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(+n); }).replace(/&#x([0-9a-f]+);/gi, function (_, n) { return String.fromCharCode(parseInt(n, 16)); })
    .replace(/\s+/g, ' ').trim();
}
function mxMeta_(html, key) {
  var re = new RegExp('<meta[^>]+(?:property|name)=["\']' + key + '["\'][^>]*>', 'i'), m = re.exec(html);
  if (!m) return '';
  var c = /content=["']([^"']*)["']/i.exec(m[0]);
  return c ? mxDecode_(c[1]) : '';
}
var MX_WALLED = /(^|\.)(instagram\.com|threads\.net|threads\.com|facebook\.com|fb\.watch)$/i;
function mxPeek_(html, url) {
  html = String(html || '').slice(0, 300000);
  var host = (/^https?:\/\/([^\/?#]+)/i.exec(url || '') || [])[1] || '';
  host = host.replace(/^www\.|^m\./i, '');
  var t = mxMeta_(html, 'og:title') || mxMeta_(html, 'twitter:title') || mxDecode_((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '');
  var d = mxMeta_(html, 'og:description') || mxMeta_(html, 'description') || mxMeta_(html, 'twitter:description');
  t = t.replace(/\s*[·|｜-]\s*GitHub\s*$/i, '').replace(/^Release\s+/i, '').replace(/\s*·\s*[\w.-]+\/[\w.-]+\s*$/, '').trim();
  var walled = MX_WALLED.test(host), acct = '';
  if (walled) {
    var h1 = /\(@([\w.]+)\)/.exec(t + ' ' + d) || /@([\w.]{2,30})/.exec(d), n1 = /^(.{1,40}?)\s+(?:on|在)\s+(Instagram|Threads|Facebook)/i.exec(t);
    acct = h1 ? '@' + h1[1] : n1 ? n1[1].replace(/^@/, '') : '';
    if (!t || /^(Instagram|Threads|Facebook|Log in|登入)/i.test(t) || /Log in|登入/i.test(t) || /\s(on|在)\s(Instagram|Threads|Facebook)/i.test(t)) t = '';
    var kind = /\/reel|\/reels|\/tv\//i.test(url) ? '影片' : '貼文', app = /threads/i.test(host) ? 'Threads' : /facebook|fb\./i.test(host) ? 'FB' : 'IG';
    if (!t || t.length > 60) t = (acct ? acct + ' 的 ' : '') + app + ' ' + kind;
    if (/^\d[\d,.]*\s*(likes|個讚)|Log in|登入/i.test(d)) d = '';
  }
  return {t: mxCut_(t, 80), desc: mxCut_(d, 140), site: host, walled: walled && !d};
}

/* =====================================================================
 * 訂單信（2026-11-27）
 * Bread orders mail (7-11 賣貨便, shop sites) goes to the chocolate871224 inbox, so this part runs as
 * whoever installs it: open the editor as chocolate871224 and run setupOrderMail once. A trigger then
 * reads only order mail every 30 minutes and writes it to the 訂單信 tab; the page shows new orders
 * as suggestions and links them to bagel orders. Nothing here marks mail read, labels or replies.
 * ===================================================================== */
SHEETS.omails = '訂單信';
COLS.omails = [['id','id'],['kind','類型'],['d','日期'],['shop','賣場'],['ono','訂單編號'],['items','品項'],['fee','運費'],['total','總額'],
  ['store','取貨門市'],['pay','付款'],['track','交貨便單號'],['sent','寄出日'],['link','原信'],['url','訂單連結'],['st','狀態'],
  ['arr','到店日'],['due','取件期限'],['code','取貨代碼']];
NUM.total = 1;

var OM_KEEP = 80;

function omNum_(s) { return +(String(s || '').replace(/[^\d.]/g, '')) || 0; }
function omIso_(s) { var m = /(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/.exec(s || ''); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }

/* one 7-11 賣貨便 mail -> a row, or null when it is not an order mail */
function omParseMyship_(subj, text, html) {
  var kind = /訂單成立/.test(subj) ? 'order' : /寄貨|出貨/.test(subj) ? 'ship' : /取消/.test(subj) ? 'cancel' : /送達|到店|取貨/.test(subj) ? 'arrive' : '';
  if (!kind) return null;
  var g = function (re) { var m = re.exec(text); return m ? m[1].trim() : ''; };
  var r = {kind: kind, shop: g(/《([^》]+)》/) || g(/在\s*(.+?)\s*購物/) || g(/賣場名稱[:：]\s*(.+)/) || g(/[:：]\s*(\S+)\s*取消訂單詳情/),
    ono: g(/訂單編號[:：]\s*([A-Z]{2}\d{6,})/) || ((/([A-Z]{2}\d{10,})/.exec(subj + ' ' + text) || [])[1] || ''), d: omIso_(g(/訂單日期[:：]\s*(\S+)/)), items: '', fee: 0, total: 0, store: '', pay: '', track: '', sent: '', url: '', arr: '', due: '', code: ''};
  if (kind === 'order') {
    /* the item table may come as one row per line or one cell per line: flatten it, then read name $price qty $subtotal */
    var list = [], a = text.indexOf('商品名稱'), b = text.indexOf('商品總額'), m, re = /\s*(.+?)\s+\$\s*([\d,]+)\s+(\d+)\s+\$\s*([\d,]+)/g;
    var region = a >= 0 && b > a ? text.slice(a + 4, b).replace(/^\s*單價\s*數量\s*小計/, '').replace(/\s+/g, ' ') : '';
    while ((m = re.exec(region))) list.push({n: m[1].trim(), p: omNum_(m[2]), q: +m[3]});
    r.items = JSON.stringify(list);
    r.fee = omNum_(g(/運費[:：]\s*NT\$\s*([\d,]+)/));
    r.total = omNum_(g(/訂單總額[:：]\s*NT\$\s*([\d,]+)/));
    r.store = g(/(\S+門市)/);
    r.pay = g(/付款方式[:：]\s*(\S+)/);
  }
  if (kind === 'ship') { r.track = g(/交貨便單號[:：]\s*([A-Z0-9]+)/); r.sent = omIso_(g(/已於\s*(\d{4}\/\d{1,2}\/\d{1,2})\s*安排出貨/)); }
  /* 已送達: 11/30 mail says 已在2026-11-30 送達。(取貨代碼：J02651589942) … 請您於2026-12-02 前至7-ELEVEN 保健完成取件 */
  if (kind === 'arrive') {
    r.arr = omIso_(g(/已在\s*(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})\s*送達/)) || omIso_(g(/(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})\s*(?:送達|到店)/));
    r.due = omIso_(g(/於\s*(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})\s*前/));
    r.code = g(/取貨代碼[:：]\s*([A-Z0-9]+)/);
    r.store = g(/7-ELEVEN\s*(\S+?)\s*完成取件/) || g(/(\S+門市)/);
  }
  if (kind === 'cancel') r.ono = r.ono || g(/取消單號[:：]\s*([A-Z]{2}\d+)/);
  var u = /href="(https?:\/\/[^"]*myship[^"]*)"/i.exec(html || '');
  if (u) r.url = u[1].replace(/&amp;/g, '&');
  return r;
}

/* known bread brands: names in the 品牌 tab and on items */
function omBrands_() {
  var b = {};
  readTable_('brands').forEach(function (x) { if (x.name) b[x.name] = 1; });
  readTable_('items').forEach(function (x) { if (x.brand && x.brand !== '未填') b[x.brand] = 1; });
  return Object.keys(b).filter(function (n) { return n.length >= 2; });
}

var OM_SHOP_Q = 'newer_than:45d -from:sp88.com -from:me subject:(訂單 OR 訂購 OR order OR 出貨 OR 寄出 OR 發貨 OR 配送 OR 到店 OR 送達 OR 取貨 OR 抵達 OR 配達 OR 取件 OR shipped OR delivered)';

/* a shop-site mail -> row (or null): brand from sender / subject / top of the body, kind from subject + top of body */
function omShopMail_(from, subj, body, brands) {
  /* 12/4: a shop's 訂單查詢驗證碼 mail (one-time code to look an order up) is not an order */
  if (/驗證碼|驗證信|verification|verify|OTP|一次性密碼/i.test(String(subj || ''))) return null;
  var top = String(body || '').slice(0, 600), who = String(from || '') + ' ' + String(subj || ''), b = '';
  brands.forEach(function (n) { if (!b && who.indexOf(n) >= 0) b = n; });
  brands.forEach(function (n) { if (!b && top.indexOf(n) >= 0) b = n; });
  if (!b) return null;
  var t = String(subj || '') + ' ' + top,
      kind = /取消|退款/.test(subj) ? 'cancel'
        : /到店|送達|取貨|取件|抵達|配達|待領|delivered/i.test(t) ? 'arrive'
        : /出貨|寄出|發貨|配送中|已寄|shipped/i.test(t) ? 'ship'
        : /訂單|訂購|order/i.test(subj) ? 'order' : '';
  if (!kind) return null;
  var m = /訂單(?:編號|號碼|號)?\s*[:：#]?\s*#?([A-Za-z0-9][A-Za-z0-9-]{4,})/.exec(String(subj || '') + ' ' + String(body || '').slice(0, 2000));
  var due = omIso_((/(?:取貨|取件|領取)(?:期限|截止)[^0-9]{0,8}(\d{4}[\/-]\d{1,2}[\/-]\d{1,2})/.exec(top) || [])[1]);
  return {kind: kind, shop: b, ono: m ? m[1] : '', items: '', fee: 0, total: 0, store: '', pay: '', track: '', sent: '', url: '', arr: '', due: due, code: ''};
}

function scanOrders() {
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    ensureSheets_();
    var old = readTable_('omails'), byId = {}, out = [];
    old.forEach(function (m) { byId[m.id] = m; out.push(m); });
    function add(msg, th, r) {
      if (!r || byId[msg.getId()]) return;
      r.id = msg.getId(); r.d = r.d || Utilities.formatDate(msg.getDate(), TZ, 'yyyy-MM-dd');
      r.link = th.getPermalink(); r.st = r.kind === 'order' || r.kind === 'cancel' ? 'new' : 'auto';
      byId[r.id] = r; out.push(r);
    }
    GmailApp.search('from:sp88.com newer_than:45d', 0, 40).forEach(function (th) {
      th.getMessages().forEach(function (msg) { add(msg, th, omParseMyship_(msg.getSubject(), msg.getPlainBody(), msg.getBody())); });
    });
    /* shop sites (their own web shops): any mail that names a known brand in sender, subject or the top of the body,
       sorted into order / ship / arrive / cancel (omShopMail_); the page links it to that seller's open order */
    var brands = omBrands_();
    if (brands.length) GmailApp.search(OM_SHOP_Q, 0, 40).forEach(function (th) {
      th.getMessages().forEach(function (msg) {
        if (byId[msg.getId()]) return;
        add(msg, th, omShopMail_(msg.getFrom(), msg.getSubject(), msg.getPlainBody(), brands));
      });
    });
    out.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    writeTable_('omails', out.slice(0, OM_KEEP));
    PropertiesService.getDocumentProperties().setProperty('omScan', Utilities.formatDate(new Date(), TZ, 'M/d HH:mm'));
    return {ok: true, n: out.length};
  } finally { lock.releaseLock(); }
}

/* page: 接到這筆 / 另建新訂單 -> 'linked', 不是貝果 -> 'skip' */
function setOrderMail(id, st) {
  if (st === undefined && String(id).indexOf('|') > 0) { var q = String(id).split('|'); id = q[0]; st = q[1]; }
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    var list = readTable_('omails');
    list.forEach(function (m) { if (m.id === id) m.st = st; });
    writeTable_('omails', list);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

/* run once from the editor while signed in as chocolate871224 (the inbox the orders go to) */
function setupOrderMail() {
  ensureSheets_(true);
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'scanOrders') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('scanOrders').timeBased().everyMinutes(30).create();
  var r = scanOrders();
  Logger.log('好了：' + Session.getEffectiveUser().getEmail() + ' 的訂單信每 30 分鐘看一次，現在有 ' + r.n + ' 封');
}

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
