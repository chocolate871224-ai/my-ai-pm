// Preview data = her sheet on 12/2 + what the new backend produces from it (三創 list, Lexi follow-up). Writes mockups/_dx_real.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = {JSON, Object, String, Number, Date, Math, RegExp, parseInt, console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'mailx.gs'), 'utf8'), ctx);
const OFFER = fs.readFileSync(path.join(__dirname, 'test_mailx.cjs'), 'utf8').split('const OFFER = `')[1].split('`;')[0];
const det = ctx.mxDetail_(OFFER);
det.secs.forEach(s => { if (s.h === '回覆') s.items.forEach(i => { i.done = 1; i.sm = '已回信'; }); });
const todos = [
  {id: 't1', t: '貼上工作台新版後台（Code.gs）＋部署新版本', due: '2026-11-25', cat: '專案', src: 'me', mail: '', done: '2026-11-26', sub: ''},
  {id: 't2', t: '取崧鹿家麵包（蛋黃酥 ×10，11:00–19:00 自取）', due: '2026-11-26', cat: '生活', src: 'cal', mail: '', done: '2026-11-26', sub: ''},
  {id: 't3', t: '自取來口貝果（已付款，按門鈴報姓名）', due: '2026-11-27', cat: '生活', src: 'cal', mail: '', done: '2026-11-29', sub: ''},
  {id: 't4', t: '準備穩立企業二面（12/4 14:30・南港）', due: '2026-12-03', cat: '求職', src: 'mail', mail: '', done: '', sub: ''},
  {id: 't5', t: 'CAPSULE 業務夥伴職缺投遞（研究報告已做好）', due: '', cat: '求職', src: 'me', mail: '', done: '2026-11-27', sub: ''},
  {id: 't6', t: 'LINE 小助理貼上 forecast patch', due: '', cat: '專案', src: 'me', mail: '', done: '2026-11-27', sub: ''},
  {id: 'tx', t: '三創數位報到準備', due: '2026-12-07', cat: '求職', src: 'mail', mail: '1a21c63905044b0a', done: '', sub: JSON.stringify({info: det.info, secs: det.secs, note: ''})},
  {id: 'af1', t: '追蹤 Lexi S：未收到Google日曆邀請', due: '2026-12-02', cat: '求職', src: 'mail', mail: 'f:1a2122f4dbc38b4c:1a22aff115f1b522', done: '',
    sub: JSON.stringify({info: ['12/2（三）17:00 線上面試'], secs: [], note: '你 11/30 寫：未收到Google日曆邀請。對方回信後，這筆會自動打勾。'})},
  {id: 'tm', t: 'LINE 小助理加上天氣', due: '', cat: '專案', src: 'me', mail: '', done: '', sub: ''}];
const mails = [
  {id: '1a21c63905044b0a', from: '何建明(Noah Ho)', subj: '【三創數位股份有限公司 錄取通知】陳宣瑜', d: '2026-11-27', sum: '陳宣瑜 君 您好， 恭喜您通過甄選程序，正式獲得錄取…', sug: '三創數位報到準備', due: '2026-12-07', cat: '求職', st: 'added', cal: '', why: '', url: 'https://mail.google.com/', det: JSON.stringify(det), kind: 'offer'},
  {id: 'f:1a2122f4dbc38b4c:1a22aff115f1b522', from: 'Lexi S', subj: '應徵 創作者商案業務 Creator Business Buddy — 陳宣瑜 Wendy Chen', d: '2026-11-30', sum: '你 11/30 寫：「未收到Google日曆邀請」，對方還沒回。', sug: '追蹤 Lexi S：未收到Google日曆邀請', due: '2026-12-02', cat: '求職', st: 'added', cal: '行事曆已有：12/2（三）17:00 線上面試', why: '', url: 'https://mail.google.com/', kind: 'follow'},
  {id: '1a2122f4dbc38b4c', from: 'Lexi S', subj: '應徵 創作者商案業務 Creator Business Buddy — 陳宣瑜 Wendy Chen', d: '2026-11-27', sum: 'Wendy 感謝來信和提供履歷！請問你下週三 12/2 5pm有空線上聊聊嗎？', sug: '看一下 Lexi S 的信', due: '', cat: '求職', st: 'done', why: '你已回信', url: 'https://mail.google.com/'},
  {id: 'mnew', from: '穩立企業 人資', subj: '【穩立企業】二面報到須知', d: '2026-12-01', sum: '二面當天請攜帶以下資料…', sug: '回覆／準備面試：【穩立企業】二面報到須知', due: '2026-12-03', cat: '求職', st: 'new', cal: '行事曆已有：12/4（五）14:30 穩立企業二面', why: '', url: 'https://mail.google.com/',
    det: JSON.stringify({info: ['面試時間：12/4 (五) 14:30', '面試地點：南港'], secs: [{h: '當天攜帶', items: [{t: '作品集', sm: ''}, {t: '身分證', sm: ''}]}]}), kind: 'interview'}];
const worklog = [
  {d: '2026-12-02', s: '復盤', t: '😄 面試資料填寫、半身照、退保', src: 'me', key: ''},
  {d: '2026-12-01', s: '完成', t: '貝果面交', src: 'cal', key: 'cal:a'},
  {d: '2026-12-01', s: '完成', t: '🥯 市政府面交貝果｜帶 $295 現金', src: 'cal', key: 'cal:b'},
  {d: '2026-12-01', s: '完成', t: '面交貝果🥯', src: 'cal', key: 'cal:c'},
  {d: '2026-11-30', s: '完成', t: '寄信給 Lexi S：應徵 創作者商案業務 Creator Business Buddy — 陳宣瑜…', src: 'mail', key: 'mail:1a22aff115f1b522'},
  {d: '2026-11-29', s: '完成', t: '寄信給 何建明(Noah Ho)：【三創數位股份有限公司 錄取通知】陳宣瑜', src: 'mail', key: 'mail:1a225c30513ec25a'}];
const reads = [
  {id: 'rmx4x8rcr', t: 'instagram.com 的連結', url: 'https://www.instagram.com/reel/DgaF2V4uusq/?lqvp=bTRqaXRmN3o0bWZ4', site: 'instagram.com', cat: '工具', note: '', added: '2026-12-02', read: '', desc: ''},
  {id: 'rmx4t6w8u', t: '下載字體我來分享給你囉～ 1. Skel Sans 的三軸完整版檔案比較大，如果想連字寬和傾斜角度都一起調，可以到作者的下載頁，挑你喜歡的款式單獨下載： 2. 貼文裡的五款字體，我都打包在這裡了！', url: 'https://github.com/pacpapapa/skel-sans/releases/latest', site: 'github.com', cat: '工具', note: '', added: '2026-12-01', read: '', desc: ''}];
const js = 'window.__dxData=' + JSON.stringify({todos, mails, worklog, reads, meta: {v16: true, auto: true, lastScan: '12/2 15:00'}}) + ';';
const out = path.join(__dirname, '..', '..', '2_Project', 'Wens工作台', 'mockups', '_dx_real.js');
fs.writeFileSync(out, js);
console.log('wrote', out, js.length);
