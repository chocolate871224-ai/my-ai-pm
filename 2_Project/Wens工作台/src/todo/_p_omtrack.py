import shutil
p = '99_TEMP/todo/dx.js'
shutil.copyfile(p, '99_TEMP/todo/dx.pre_omtrack.js')
s = open(p, encoding='utf-8').read()
assert 'omTrackSync' not in s
s += r"""
/* 12/2 non-bagel 賣貨便 orders (「不是貝果」, e.g. 外套 12/1) still need tracking: each becomes a to-do 「取件：…」 with a 進度 list
   (下單 → 賣家寄出 → 到店 → 去取件) that ship / arrive mails with the same order number tick on their own; the arrival sets 期限 = 取件期限.
   The order-mail row is then marked 'track' (saved in the sheet) so a to-do she deletes is not made again. */
function omtD(x){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(x||'');return m?(+m[2])+'/'+(+m[3]):''}
function omtName(m){var n=(typeof omItems==='function'?omItems(m):[]).map(function(x){return typeof omCleanName==='function'?omCleanName(x.n):x.n}).filter(function(n){return n&&(typeof omIsBread!=='function'||omIsBread(n))});
  var s=n.join('、')||String(m.shop||'').replace(/<[^>]*>|https?:\/\/\S+/g,'').trim()||'包裹';return s.length>16?s.slice(0,15)+'…':s}
function omtFind(ono){return (TD||[]).filter(function(t){var o=dxParse(t.sub);return o&&o.om===ono})[0]}
function omTrackSync(){if(typeof OM==='undefined'||!OM||!OM.length||typeof deskSt==='undefined'||deskSt!=='ok')return 0;
  var ch=0,lim=new Date(TODAY.getTime()-21*864e5).toISOString().slice(0,10);
  OM.forEach(function(m){if(m.kind!=='order'||m.st!=='skip'||!m.ono||(m.d||'')<lim||omtFind(m.ono))return;
    var nm=omtName(m),pay=(m.total?'共 $'+m.total:'')+(m.pay?(m.total?'，':'')+m.pay:'');
    TD.push({id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:'取件：'+nm+'（賣貨便）',due:'',cat:'生活',src:'mail',mail:'',
      sub:JSON.stringify({om:m.ono,info:['賣貨便訂單 '+m.ono].concat(pay?[pay]:[]).concat(m.store?['取貨：7-ELEVEN '+m.store]:[]),
        secs:[{h:'進度',items:[{t:'下單',sm:omtD(m.d),done:1},{t:'賣家寄出',sm:''},{t:'到店',sm:''},{t:'去取件',sm:''}]}],note:''})});
    (typeof _omtSet==='function'?_omtSet:function(x,y){x.st=y})(m,'track');ch=1});
  (TD||[]).forEach(function(t){var o=dxParse(t.sub);if(!o||!o.om||!o.secs||!o.secs[0])return;var it=o.secs[0].items,k=0;
    OM.forEach(function(m){if(m.ono!==o.om)return;
      if(m.kind==='ship'&&it[1]&&!it[1].done){it[1].done=1;it[1].sm=(omtD(m.sent||m.d)+(m.track?' · 交貨便 '+m.track:'')).replace(/^ · /,'');k=1}
      if(m.kind==='arrive'&&it[2]&&!it[2].done){it[2].done=1;if(it[1])it[1].done=1;it[2].sm=[omtD(m.arr||m.d)+' 到'+(m.store?' '+m.store:''),m.due?omtD(m.due)+' 前取':'',m.code?'代碼 '+m.code:''].filter(String).join(' · ');
        if(m.due&&!t.done)t.due=m.due;k=1}});
    if(k){t.sub=JSON.stringify(o);ch=1}});
  if(ch){try{deskSave()}catch(_){}}return ch}
var _omtGot=deskGot;deskGot=function(){var r=_omtGot.apply(this,arguments);if(omTrackSync())render();return r};
if(typeof importState==='function'){var _omtImp=importState;importState=function(){var r=_omtImp.apply(this,arguments);if(omTrackSync())setTimeout(render,0);return r}}
var _omtSet=typeof omSet==='function'?omSet:null;if(_omtSet)omSet=function(m,st){if(st==='skip'&&m.kind==='order'&&deskSt==='ok'){m.st='skip';if(omTrackSync()){try{toast('📦 已加到待辦追蹤，寄出、到店會自己更新')}catch(_){}return}}_omtSet(m,st)};
"""
open(p, 'w', encoding='utf-8').write(s); print('ok')
