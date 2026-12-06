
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
var DESK_SEED = __DESK_SEED__;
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
