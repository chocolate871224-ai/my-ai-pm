// Tests for mailx.gs with her real mails (三創 offer, the 11/30 mail to Lexi) and her 2 reading links.
const fs = require('fs'), path = require('path'), vm = require('vm');
const code = fs.readFileSync(path.join(__dirname, 'mailx.gs'), 'utf8');
const ctx = {JSON, Object, String, Number, Date, Math, RegExp, parseInt, console};
vm.createContext(ctx);
vm.runInContext(code, ctx);
let fail = 0;
function ok(c, msg) { if (!c) { fail++; console.log('FAIL', msg); } else console.log('ok  ', msg); }

const OFFER = `陳宣瑜 您好：

恭喜您錄取三創數位股份有限公司 創作者經濟事業部 專員一職，報到時間及相關資訊如下：

報到時間：2026/12/07 (一)，上午09：30
報到地點：三創生活園區 (台北市中正區市民大道三段2號)
交通資訊：捷運板南線忠孝新生站1號出口

應繳交資料:
Email繳交:
• 半身照電子檔（白底）
• 生活照電子檔與自我介紹
報到當天繳交:
• 身分證正反面影本(攜帶正本複查)
• 最高學歷影本
• 離職證明與薪資證明
• 台新銀行帳戶影本
• 公立或區域級醫院體檢表正本
• 特殊身分證明
• 相關證照影本
※ 體檢項目請參考附件02
報到當日填寫資料:
• 健保及勞退意願徵詢表
• 勞工退休金自願提繳申請表
• 薪資所得受領免稅額申請表
服裝儀容規範（附件03）

請於收到後2日內，以電子郵件回覆報到意願：
□ 會如期報到
□ 不克報到

若有任何問題，歡迎來信詢問。
何建明 Noah Ho`;

const d = ctx.mxDetail_(OFFER);
console.log(JSON.stringify(d, null, 1));
ok(d.info.some(x => /報到時間：2026\/12\/07/.test(x)), 'info has 報到時間');
ok(d.info.some(x => /報到地點：三創生活園區/.test(x)), 'info has 報到地點');
const all = d.secs.flatMap(s => s.items.map(i => i.t));
ok(all.includes('半身照電子檔（白底）') || all.includes('半身照電子檔'), 'Email item 半身照');
ok(all.some(t => /體檢表/.test(t)), '報到當天 has 體檢表');
ok(all.some(t => /身分證/.test(t)), '報到當天 has 身分證');
ok(d.secs.some(s => s.h === '報到當天填寫' && s.items.length === 3 && s.items.some(i => /勞退/.test(i.t))), '報到當天填寫 has the 3 forms');
ok(!all.some(t => /如期|不克/.test(t)), 'skips □ options');
ok(!all.some(t => /體檢項目/.test(t)), 'skips ※ notes');
ok(d.secs.some(s => s.h === '回覆' && s.items.some(i => /回覆/.test(i.t) && /2日內/.test(i.sm))), '回覆 2日內');
ok(d.secs.some(s => /Email/.test(s.h)) && d.secs.some(s => /報到當天/.test(s.h)), 'section heads');
ok(ctx.mxKind_('【三創數位股份有限公司 錄取通知】陳宣瑜') === 'offer', 'kind offer');
// her real 11/27 三創 offer mail, word for word: nothing she must prepare may be dropped
const R = ctx.mxDetail_(fs.readFileSync(path.join(__dirname, 'real_offer.txt'), 'utf8'));
const RA = R.secs.flatMap(s => s.items.map(i => i.t + '｜' + i.sm)).join('\n');
ok(/生活照電子檔與自我介紹/.test(RA), 'real: 生活照與自我介紹 kept');
ok(/^台新銀行臺幣活儲帳戶影本一份/m.test(RA) && !/[<>]/.test(RA), 'real: 台新 line clean');
ok(/離職證明｜需有公司用印完成之正本/.test(RA) && /薪資證明｜前一份工作最後三個月/.test(RA), 'real: 離職／薪資證明 details');
ok(/員工服勤服裝規範｜看附件03/.test(RA), 'real: 服裝規範 item');
ok(R.info.some(x => /員工出入口/.test(x)) && R.info.some(x => /兩週內/.test(x)), 'real: entrance + two-week deadline in info');
ok(R.secs.find(s => s.h === '報到當天填寫').items.length === 4, 'real: 4 forms');
ok(ctx.mxKind_('應徵 創作者商案業務 — 面試邀約') === 'interview', 'kind interview');
ok(ctx.mxReportDue_(OFFER) === '2026-12-07', 'report due');

const LEXI = `Lexi 您好，

實在很不好意思我這邊未收到Google日曆邀請，
是否方便再提供我google日曆連結？
謝謝您！

宣瑜

於 2026年11月28日 週六 下午3:12 Lexi S <lexi@example.com> 寫道：
> 我們會寄 Google 日曆邀請給您`;
const w = ctx.mxWait_(LEXI);
console.log('wait:', w);
ok(w === "未收到Google日曆邀請", 'Lexi wait phrase');
ok(ctx.mxWait_('好的，謝謝您，12/7 見！\n宣瑜') === '', 'plain thanks → no follow-up');
ok(ctx.mxWait_('謝謝！\n\nOn Mon, Lexi wrote:\n> 方便再提供履歷嗎') === '', 'ignores quoted text');

const GH = `<html><head><title>Release Skel Sans Version 1.001 · pacpapapa/skel-sans · GitHub</title>
<meta property="og:title" content="Release Skel Sans Version 1.001 · pacpapapa/skel-sans" />
<meta property="og:description" content="Restored Chinese font metadata. Glyphs unchanged. - Release Skel Sans Version 1.001 · pacpapapa/skel-sans" /></head></html>`;
const p = ctx.mxPeek_(GH, 'https://github.com/pacpapapa/skel-sans/releases/latest');
console.log(p);
ok(p.t === 'Skel Sans Version 1.001', 'github title');
ok(/Restored Chinese/.test(p.desc) && !p.walled, 'github desc');

const IG = `<html><head><meta property="og:title" content="Instagram" /><title>Instagram</title></head></html>`;
const q = ctx.mxPeek_(IG, 'https://www.instagram.com/reel/DgaF2V4uusq/?igsh=x');
ok(q.walled && q.t === 'IG 影片', 'IG blocked, no account → IG 影片: ' + q.t);
const IG2 = `<meta property="og:title" content="Hailey on Instagram: &quot;穿搭&quot;" /><meta property="og:description" content="1,234 likes, 5 comments - haileys.murmur on December 1, 2026" />`;
const q2 = ctx.mxPeek_(IG2, 'https://www.instagram.com/reel/DgaF2V4uusq/');
console.log(q2);
ok(q2.t === 'Hailey 的 IG 影片','IG account title: ' + q2.t);
ok(q2.walled, 'IG likes-only desc counts as blocked');

console.log(fail ? `\n${fail} FAILED` : '\nall ok');
process.exit(fail ? 1 : 0);
