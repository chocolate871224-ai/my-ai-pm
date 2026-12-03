p = '99_TEMP/todo/dx.js'; s = open(p, encoding='utf-8').read()
a = s.index('// 12/2 the old parser dropped 報到當日填寫資料')
b = s.index('var _dxGotF=deskGot;')
b = s.index('\n', b) + 1
new = r"""// 12/2 her 三創 to-do was missing items from the offer mail (生活照與自我介紹, 體檢 to do first, 台新 account, 離職/薪資證明 details,
// staff entrance + phone, two-week deadline). Replace its details once with the full list from the real mail; ticks carry over.
var DX_SYN={v:'syn-full-1',info:['報到：12/7（一）09:30，三創生活園區（市民大道三段 2 號）','到了走一樓星巴克旁的「三創員工出入口」，打 02 7736-6600：Noah #66925／Chainey #66915','資料要在報到後兩週內繳齊，不然會影響錄用','附件（體檢項目、自我介紹、服裝規範）在錄取信的雲端連結'],
 secs:[{h:'回覆',items:[{t:'回覆報到意願',sm:'2 日內，11/29 已回'}]},
  {h:'報到前先辦',items:[{t:'去認可醫院做勞工體檢',sm:'項目看附件 01；報告沒拿到可先帶收據'},{t:'跟前公司要離職證明',sm:'要公司用印的正本'},{t:'準備台新銀行臺幣活儲帳戶',sm:'沒有的話要先開戶'},{t:'整理最後 3 個月薪資單',sm:'紙本、電子或網銀轉帳明細都可以'}]},
  {h:'報到前 Email（寄 Noah＋Chainey 兩個信箱）',items:[{t:'半身照電子檔',sm:'白底，做識別證用'},{t:'生活照電子檔與自我介紹',sm:'格式看附件 02'}]},
  {h:'報到當天帶',items:[{t:'身分證正反面影本',sm:'帶正本給他們看'},{t:'最高學歷影本',sm:'帶正本給他們看'},{t:'離職證明',sm:'前公司用印正本'},{t:'薪資證明',sm:'前一份工作最後 3 個月'},{t:'台新銀行臺幣活儲帳戶影本',sm:'帶存摺正本'},{t:'體檢表正本',sm:'6 個月內；沒拿到先帶收據'},{t:'相關證照影本',sm:'帶正本給他們看'},{t:'特殊身分證明',sm:'有才需要'}]},
  {h:'報到當天填寫',items:[{t:'健保及勞退意願徵詢表',sm:''},{t:'勞工退休金自願提繳申請表',sm:''},{t:'薪資所得受領免稅額申請表',sm:''},{t:'其他公司表單',sm:''}]},
  {h:'服裝',items:[{t:'看員工服勤服裝規範',sm:'附件 03'}]}]};
function dxSynKey(x){return String(x||'').replace(/[\s（(].*$/,'').replace(/一份|電子檔|影本|正本/g,'').slice(0,4)}
function dxFillFix(){var hit=0;(TD||[]).forEach(function(t){if(!t.sub||!/三創/.test(t.t+' '+t.sub))return;var o;try{o=JSON.parse(t.sub)}catch(_){return}
  if(!o.secs||o.v===DX_SYN.v||!o.secs.some(function(s){return /報到當天/.test(s.h)}))return;
  var done={};o.secs.forEach(function(s){s.items.forEach(function(it){if(it.done)done[dxSynKey(it.t)]=1})});
  var n=JSON.parse(JSON.stringify(DX_SYN));n.secs.forEach(function(s){s.items.forEach(function(it){if(done[dxSynKey(it.t)]||/^回覆/.test(it.t))it.done=1})});
  if(o.note)n.note=o.note;t.sub=JSON.stringify(n);hit=1});if(hit){try{deskSave()}catch(_){}}return hit}
var _dxGotF=deskGot;deskGot=function(){var r=_dxGotF.apply(this,arguments);if(dxFillFix())render();return r};
"""
s = s[:a] + new + s[b:]
open(p, 'w', encoding='utf-8').write(s); print('ok')
