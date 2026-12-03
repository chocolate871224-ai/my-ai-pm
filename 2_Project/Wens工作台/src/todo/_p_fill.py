p='99_TEMP/todo/mailx.gs';s=open(p,encoding='utf-8').read()
a="var MX_SKIP_SEC = /填寫資料|現場填寫|當日填寫/;      // filled in on the day, nothing to prepare"
assert s.count(a)==1
s=s.replace(a,"var MX_SKIP_SEC = /^$/;      // nothing skipped: forms filled in on the day are still things she must do")
b=".replace(/^(報到)?當天繳交$/, '報到當天帶'); });"
assert s.count(b)==1
s=s.replace(b,".replace(/^(報到)?當天繳交$/, '報到當天帶').replace(/^(報到)?當[日天]填寫資料$/, '報到當天填寫'); });")
open(p,'w',encoding='utf-8').write(s)
t='99_TEMP/todo/test_mailx.cjs';u=open(t,encoding='utf-8').read()
c="ok(!all.some(t => /勞退|免稅額|提繳/.test(t)), 'skips on-site forms');"
assert u.count(c)==1
u=u.replace(c,"ok(d.secs.some(s => s.h === '報到當天填寫' && s.items.length === 3 && s.items.some(i => /勞退/.test(i.t))), '報到當天填寫 has the 3 forms');")
open(t,'w',encoding='utf-8').write(u)
j='99_TEMP/todo/dx.js';v=open(j,encoding='utf-8').read()
v+="""
// 12/2 the old parser dropped 報到當日填寫資料 from the 三創 offer: add it to her existing to-do once (keeps her ticks and edits)
var DX_FILL={h:'報到當天填寫',items:[{t:'健保及勞退意願徵詢表',sm:''},{t:'勞工退休金自願提繳申請表',sm:''},{t:'薪資所得受領免稅額申請表',sm:''}]};
function dxFillFix(){var hit=0;(TD||[]).forEach(function(t){if(!t.sub||!/三創/.test(t.t+' '+t.sub))return;var o;try{o=JSON.parse(t.sub)}catch(_){return}
  if(!o.secs||!o.secs.some(function(s){return /報到當天/.test(s.h)})||o.secs.some(function(s){return /填寫/.test(s.h)}))return;
  o.secs.push(JSON.parse(JSON.stringify(DX_FILL)));t.sub=JSON.stringify(o);hit=1});if(hit){try{deskSave()}catch(_){}}return hit}
var _dxGotF=deskGot;deskGot=function(){var r=_dxGotF.apply(this,arguments);if(dxFillFix())render();return r};
"""
open(j,'w',encoding='utf-8').write(v);print('ok')
