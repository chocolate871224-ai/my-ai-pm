# one-off: turn the mockup module into the live one (sheet data through Apps Script; samples only for local preview)
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'todo_module.js')
s = open(p, encoding='utf-8').read()
def R(a, b):
    global s
    assert s.count(a) == 1, ('not unique', a[:60], s.count(a))
    s = s.replace(a, b)

R("var TD=[\n", "var TD_SAMPLE=[\n")
R("var MAILS=[\n", "var MAILS_SAMPLE=[\n")
R("var WL=[\n", "var WL_SAMPLE=[\n")
R("var tTab='todo',", """var TD=[],MAILS=[],WL=[],deskSt='',deskErr='',deskMeta={},deskT=null;
function wlGroup(rows){var by={},order=[];rows.forEach(function(r){if(!by[r.d]){by[r.d]={d:r.d,items:[]};order.push(r.d)}by[r.d].items.push({s:r.s,t:r.t,src:r.src||'me',key:r.key||'',edited:!!r.edited,hide:!!r.hide})});
  order.sort(function(a,b){return a<b?1:a>b?-1:0});return order.map(function(d){return by[d]})}
function wlFlat(){var out=[];WL.forEach(function(day){day.items.forEach(function(x){if(!x.t&&!x.key)return;out.push({d:day.d,s:x.s,t:x.t,src:x.src,key:x.key||'',edited:!!x.edited,hide:!!x.hide})})});return out}
function deskGot(r){TD=r.todos||[];MAILS=r.mails||[];WL=wlGroup(r.worklog||[]);deskMeta=r.meta||{};deskSt='ok';deskErr='';render()}
function deskInit(){if(deskSt&&deskSt!=='err')return;
  if(!hasGas()){TD=TD_SAMPLE;MAILS=MAILS_SAMPLE;WL=WL_SAMPLE;deskSt='local';return}
  deskSt='loading';google.script.run.withSuccessHandler(deskGot).withFailureHandler(function(e){deskSt='err';deskErr=String(e&&e.message||e);render()}).getDesk()}
function deskCall(fn,arg,ok){google.script.run.withSuccessHandler(function(r){if(r&&r.todos)deskGot(r);if(ok)ok(r)}).withFailureHandler(function(e){toast('沒存到試算表：'+String(e&&e.message||e))})[fn](arg)}
function deskSave(){if(deskSt!=='ok')return;clearTimeout(deskT);deskT=setTimeout(function(){deskCall('saveDesk',JSON.stringify({todos:TD,worklog:wlFlat()}))},500)}
function deskWait(title,emo,eb){return '<header class="ph"><div class="eyebrow">'+eb+'</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">'+emo+'</span>'+title+'</h1></div></div></header>'+
  (deskSt==='err'?'<div class="card note">讀不到試算表：'+esc(deskErr)+'<br>如果剛更新後台，要先在 Apps Script 執行一次 setupDesk 並按「允許」。</div>':'<div class="card note">讀取試算表中…</div>')}
var tTab='todo',""")
R("function demoSaved(w){toast('示意：正式版會存到試算表「'+w+'」')}",
  "function demoSaved(w){if(deskSt==='local')toast('本機預覽：不會存到試算表');else deskSave()}")
# pages wait for the sheet
R("function todoPage(){\n  return", "function todoPage(){\n  deskInit();if(deskSt==='loading'||deskSt==='err')return deskWait('待辦清單','✅','To-do');\n  return")
R("function wlPage(){\n  var h=", "function wlPage(){\n  deskInit();if(deskSt==='loading'||deskSt==='err')return deskWait('工作日誌','📝','Work log');\n  var h=")
# mail bar from the real scan status; real Gmail link
R("'<div class=\"mbar\"><span class=\"mlive\"><i></i>每 30 分鐘自動看一次信</span><span class=\"mlast\">上次：今天 03:30・收件匣近 14 天</span>",
  "'<div class=\"mbar\">'+(deskSt==='local'||deskMeta.auto?'<span class=\"mlive\"><i></i>每 30 分鐘自動看一次信</span>':'<span class=\"mlive off\"><i></i>還沒開自動看信</span>')+'<span class=\"mlast\">'+(deskSt==='local'?'上次：今天 03:30':deskMeta.lastScan?'上次：'+esc(deskMeta.lastScan):'還沒看過')+'・收件匣近 14 天</span>'")
R("'<a class=\"mopen\" href=\"#\" data-mgmail onclick=\"return false\">在 Gmail 開啟 ↗</a></article>'",
  "(m.url?'<a class=\"mopen\" href=\"'+esc(m.url)+'\" target=\"_blank\" rel=\"noopener\">在 Gmail 開啟 ↗</a>':'')+'</article>'")
# work log: hidden rows stay as tombstones so the nightly compile does not bring them back
R("      day.items.map(function(x,ii){var k=di+'-'+ii;\n", "      day.items.map(function(x,ii){var k=di+'-'+ii;if(x.hide)return '';\n")
R("WL.forEach(function(day,di){var wk=wlWeekKey(day.d);", "WL.forEach(function(day,di){if(!day.items.some(function(x){return !x.hide}))return;var wk=wlWeekKey(day.d);")
R("n=WL.filter(function(x){return wlWeekKey(x.d)===wk}).reduce(function(a,x){return a+x.items.length},0);",
  "n=WL.filter(function(x){return wlWeekKey(x.d)===wk}).reduce(function(a,x){return a+x.items.filter(function(y){return !y.hide}).length},0);")
R("it.src='me';wEdit=null;demoSaved('工作日誌')}", "it.edited=true;if(!it.key)it.src='me';wEdit=null;demoSaved('工作日誌')}")
R("else if(d.wdel){var q=d.wdel.split('-');WL[+q[0]].items.splice(+q[1],1);if(!WL[+q[0]].items.length)WL.splice(+q[0],1);wEdit=null;toast('已刪除這一筆',true)}",
  "else if(d.wdel){var q=d.wdel.split('-'),wi=WL[+q[0]].items[+q[1]];if(wi.key)wi.hide=true;else{WL[+q[0]].items.splice(+q[1],1);if(!WL[+q[0]].items.length)WL.splice(+q[0],1)}wEdit=null;toast('已刪除這一筆');demoSaved('工作日誌')}")
# mail actions go to the sheet
R("TD.push({id:'t'+(TD_SEQ++),t:m.sug,due:m.due,cat:m.cat,src:'mail',mail:m.id});m.st='added';mOpen=null;toast('✅ 加進待辦：'+m.sug,true)}",
  "TD.push({id:'t'+Date.now().toString(36),t:m.sug,due:m.due,cat:m.cat,src:'mail',mail:m.id});m.st='added';mOpen=null;toast('✅ 加進待辦：'+m.sug);if(deskSt==='ok'){deskCall('setMailState',m.id+'|added');deskSave()}}")
R("else if(d.mskip){mFind(d.mskip).st='skip';mOpen=null}", "else if(d.mskip){mFind(d.mskip).st='skip';mOpen=null;if(deskSt==='ok')deskCall('setMailState',d.mskip+'|skip')}")
R("else if(d.mdone){mFind(d.mdone).st='done';mOpen=null}", "else if(d.mdone){mFind(d.mdone).st='done';mOpen=null;if(deskSt==='ok')deskCall('setMailState',d.mdone+'|done')}")
R("if(m2.st==='added'){TD=TD.filter(function(x){return x.mail!==m2.id||x.done})}m2.st='new'}",
  "if(m2.st==='added'){TD=TD.filter(function(x){return x.mail!==m2.id||x.done});demoSaved('待辦')}m2.st='new';if(deskSt==='ok')deskCall('setMailState',m2.id+'|new')}")
R("else if(d.mnow!=null){toast('📬 看過了，沒有新的待辦信（示意）');return}",
  "else if(d.mnow!=null){if(deskSt!=='ok'){toast('本機預覽不會看信');return}toast('📬 看信中…');deskCall('scanMail',null,function(r){var n=(r.mails||[]).filter(function(x){return x.st==='new'}).length;toast(n?'📬 有 '+n+' 封建議':'📬 看過了，沒有新的待辦信')});return}")
R("else if(d.wsync!=null){toast('🔄 已從行事曆、寄出的信重新彙整（示意）');return}",
  "else if(d.wsync!=null){if(deskSt!=='ok'){toast('本機預覽不會彙整');return}toast('🔄 彙整這 7 天…');deskCall('compileWorklog',7,function(){toast('🔄 已從行事曆、寄出的信彙整好了')});return}")
# to-do changes save
R("toast(x.done?'✅ 完成：'+x.t:'改回未完成',true)}", "toast(x.done?'✅ 完成：'+x.t:'改回未完成');demoSaved('待辦')}")
R("toast('🗑 已刪除：'+TD[i].t,true);TD.splice(i,1);tEdit=null}", "toast('🗑 已刪除：'+TD[i].t);TD.splice(i,1);tEdit=null;demoSaved('待辦')}")
R("TD.push({id:'t'+(TD_SEQ++),t:inp.value.trim(),", "TD.push({id:'t'+Date.now().toString(36),t:inp.value.trim(),")
open(p, 'w', encoding='utf-8').write(s)
print('live module ok')
