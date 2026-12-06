// Integration test: scanMail + compileWorklog with a fake Gmail/Calendar built from her real 12/2 data.
// - 三創 offer thread (she already replied 11/29, todo 「回覆 何建明…」 open) → renamed 「三創數位報到準備」 with the list
// - Lexi thread (her 11/30 mail says she didn't get the invite) → 「追蹤 Lexi S：…」 todo due 12/2 (her 線上面試)
// - Lexi replies → the follow-up todo ticks itself
// - saveDesk keeps a todo the page never saw
// - work log skips bagel errands
const fs = require('fs'), path = require('path'), vm = require('vm');
let fail = 0;
function ok(c, msg) { if (!c) { fail++; console.log('FAIL', msg); } else console.log('ok  ', msg); }
const pad = n => ('0' + n).slice(-2);
function fmt(d, tz, f) {
  const t = new Date(d.getTime() + 8 * 3600e3);
  const Y = t.getUTCFullYear(), M = t.getUTCMonth() + 1, D = t.getUTCDate(), h = t.getUTCHours(), mi = t.getUTCMinutes(), u = t.getUTCDay() || 7;
  return f.replace('yyyy', Y).replace('MM', pad(M)).replace('dd', pad(D)).replace('HH', pad(h)).replace('mm', pad(mi)).replace(/\bM\b/, M).replace(/\bd\b/, D).replace(/\bu\b/, u);
}
const T = s => new Date(s + '+08:00');
const NOW = T('2026-12-02T15:00:00');
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(NOW.getTime()); } static now() { return NOW.getTime(); } }

const tables = {
  todos: [
    {id: 't4', t: '準備穩立企業二面（12/4 14:30・南港）', due: '2026-12-03', cat: '求職', src: 'mail', mail: '', done: '', sub: ''},
    {id: 'tx', t: '回覆 何建明(Noah …：【三創數位股份有限公司 錄取通知】陳宣瑜', due: '', cat: '工作', src: 'mail', mail: '1a21c63905044b0a', done: '', sub: ''}],
  mails: [
    {id: '1a21c63905044b0a', from: '何建明(Noah Ho)', subj: '【三創數位股份有限公司 錄取通知】陳宣瑜', d: '2026-11-27', sug: '回覆 何建明…', st: 'added', det: '', kind: ''},
    {id: '1a2122f4dbc38b4c', from: 'Lexi S', subj: '應徵 創作者商案業務 Creator Business Buddy — 陳宣瑜 Wendy Chen', d: '2026-11-27', st: 'done', why: '你已回信', det: '', kind: ''}],
  worklog: [], reads: []
};
const ME = 'iamsyuanyu.chen@gmail.com';
const OFFER = fs.readFileSync(path.join(__dirname, 'test_mailx.cjs'), 'utf8').split('const OFFER = `')[1].split('`;')[0];
function msg(id, from, date, body, subj) { return {getId: () => id, getFrom: () => from, getDate: () => T(date), getPlainBody: () => body, getTo: () => from === ME ? 'Lexi S <lexi@capsule.example>' : ME, getCc: () => '', getSubject: () => subj || ''}; }
let lexiMsgs = [
  msg('l1', 'Lexi S <lexi@capsule.example>', '2026-11-27T10:00:00', 'Wendy 感謝來信和提供履歷！請問你下週三 12/2 5pm有空線上聊聊嗎？我們會寄 Google 日曆邀請。'),
  msg('l2', ME, '2026-11-28T09:00:00', '好的，12/2 17:00 可以，謝謝您！\n宣瑜'),
  msg('l3', ME, '2026-11-30T13:48:00', 'Lexi 您好，\n實在很不好意思我這邊未收到Google日曆邀請，\n是否方便再提供我google日曆連結？\n謝謝您！\n\n\n於 2026年11月28日 寫道：\n> 我們會寄邀請')];
const offerMsgs = [msg('o1', '何建明(Noah Ho) <noah@3c.example>', '2026-11-27T11:00:00', OFFER), msg('o2', ME, '2026-11-29T10:00:00', '何先生您好，我會如期報到，謝謝！')];
function thread(id, subj, msgsFn) { return {getId: () => id, getMessages: msgsFn, getFirstMessageSubject: () => subj, isUnread: () => false, getPermalink: () => 'https://mail.google.com/x/' + id}; }
const threads = [thread('1a21c63905044b0a', '【三創數位股份有限公司 錄取通知】陳宣瑜', () => offerMsgs),
  thread('1a2122f4dbc38b4c', '應徵 創作者商案業務 Creator Business Buddy — 陳宣瑜 Wendy Chen', () => lexiMsgs)];
const ev = (t, s, e) => ({getTitle: () => t, getStartTime: () => T(s), getEndTime: () => T(e), isAllDayEvent: () => false, getId: () => t});
const events = [ev('線上面試', '2026-12-02T17:00:00', '2026-12-02T18:00:00'), ev('🥯 市政府面交貝果｜帶 $295 現金', '2026-12-01T12:00:00', '2026-12-01T12:30:00'),
  ev('穩立企業二面', '2026-12-04T14:30:00', '2026-12-04T15:30:00'), ev('w/BiBi 晚上', '2026-12-01T19:00:00', '2026-12-01T21:00:00'), ev('專案會議', '2026-12-01T10:00:00', '2026-12-01T11:00:00')];
const sent = [thread('s1', '', () => [msg('sm1', ME, '2026-12-01T09:00:00', '', '面交貝果時間確認')]), thread('s2', '', () => [msg('sm2', ME, '2026-12-01T09:30:00', '', 'Re: 應徵 創作者商案業務')])];

const ctx = {
  JSON, Object, String, Number, Math, RegExp, parseInt, console, Date: FakeDate,
  SHEETS: {}, COLS: {}, BOOL: {}, NUM: {},
  readTable_: k => JSON.parse(JSON.stringify(tables[k] || [])),
  writeTable_: (k, l) => { tables[k] = JSON.parse(JSON.stringify(l)); },
  sheet_: k => ({getLastRow: () => (tables[k] || []).length + 1}),
  ensureSheets_: () => {}, calList_: () => [{w: 1, live: 0, cal: {getEvents: (a, b) => events.filter(e => e.getStartTime() >= a && e.getStartTime() <= b)}}],
  LockService: {getDocumentLock: () => ({waitLock() {}, releaseLock() {}})},
  PropertiesService: {getDocumentProperties: () => ({getProperty: k => k === 'deskSeeded' ? 'x' : '', setProperty() {}})},
  Session: {getEffectiveUser: () => ({getEmail: () => ME})},
  ScriptApp: {getProjectTriggers: () => []},
  Utilities: {formatDate: fmt},
  GmailApp: {search: q => /in:sent/.test(q) ? sent : threads},
  UrlFetchApp: {fetch: () => ({getResponseCode: () => 200, getContentText: () => ''})}
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'desk.gs'), 'utf8').replace('__DESK_SEED__', '{}'), ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'mailx.gs'), 'utf8'), ctx);

ctx.scanMail();
const td = tables.todos, prep = td.find(t => t.id === 'tx');
ok(prep && prep.t === '三創數位報到準備', 'offer todo renamed: ' + (prep && prep.t));
ok(prep && prep.due === '2026-12-07', 'offer todo due 12/7');
const sub = prep && JSON.parse(prep.sub || '{}');
ok(sub.secs && sub.secs.some(s => s.h === '回覆' && s.items.every(i => i.done)), '回覆 item already ticked (she replied 11/29)');
ok(sub.secs && sub.secs.reduce((a, s) => a + s.items.length, 0) >= 9, 'offer list has the items: ' + (sub.secs || []).map(s => s.h + ' ' + s.items.length).join(', '));
ok(td.length === 3, 'one new todo (follow-up), no duplicate offer todo: ' + td.length);
const fu = td.find(t => /^追蹤/.test(t.t));
ok(fu && /Lexi S/.test(fu.t) && /未收到Google日曆邀請$/.test(fu.t), 'follow-up title: ' + (fu && fu.t));
ok(fu && fu.due === '2026-12-02', 'follow-up due on the interview day: ' + (fu && fu.due));
ok(fu && /12\/2（三）17:00 線上面試/.test(fu.sub), 'follow-up shows the interview');
const fm = tables.mails.find(m => m.kind === 'follow');
ok(fm && fm.st === 'added' && fm.fu === 'l3', 'follow-up mail row');
ok(tables.mails.find(m => m.id === '1a2122f4dbc38b4c').st === 'done', 'Lexi row stays done');

// second scan: nothing new, even if she deleted the follow-up todo
tables.todos = tables.todos.filter(t => t !== undefined && !/^追蹤/.test(t.t));
ctx.scanMail();
ok(!tables.todos.some(t => /^追蹤/.test(t.t)), 'deleted follow-up does not come back');
// put it back, then Lexi replies → ticks itself
tables.todos.push(fu);
lexiMsgs = lexiMsgs.concat([msg('l4', 'Lexi S <lexi@capsule.example>', '2026-12-02T14:00:00', '抱歉！連結在這：meet.google.com/abc')]);
ctx.scanMail();
ok(tables.todos.find(t => t.id === fu.id).done === '2026-12-02', 'follow-up ticked after Lexi replied');
ok(tables.mails.find(m => m.kind === 'follow').why === '對方已回信', 'mail row says 對方已回信');

// saveDesk keeps a todo the page never saw
tables.todos.push({id: 'anew', t: '背景新增', due: '', cat: '工作', src: 'mail'});
const page = tables.todos.filter(t => t.id !== 'anew' && t.id !== 't4');
ctx.saveDesk(JSON.stringify({todos: page, seen: tables.todos.filter(t => t.id !== 'anew').map(t => t.id)}));
ok(tables.todos.some(t => t.id === 'anew'), 'unseen todo kept');
ok(!tables.todos.some(t => t.id === 't4'), 'todo the page deleted stays deleted');

// work log
ctx.compileWorklog(3);
const wl = tables.worklog.map(r => r.t);
console.log(wl);
// 12/6 Daily log: life rows stay (the timeline shows them; the page keeps them out of the work part), and every row keeps its time
ok(wl.some(t => /貝果/.test(t)), 'life rows kept for the Daily log timeline');
ok(tables.worklog.filter(r => r.src === 'mail' || r.src === 'cal').every(r => /^\d\d:\d\d$/.test(r.tm || '')), 'calendar and mail rows keep HH:mm');
ok(wl.includes('專案會議'), 'work meeting kept');
ok(wl.some(t => /應徵 創作者商案業務/.test(t)) && wl.some(t => /面交貝果時間/.test(t)), 'work mail and life mail both kept');

console.log(fail ? `\n${fail} FAILED` : '\nall ok');
process.exit(fail ? 1 : 0);
