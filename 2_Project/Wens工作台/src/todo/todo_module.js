/* ===== mockup 11/25: 待辦＋看信、工作日誌、行程 hover、吃過的貝果可改種類 ===== */
/* --- real data snapshot (Gmail iamsyuanyu.chen + Google 日曆 + 寄件備份 + 工作台 commits, read 2026-11-25) --- */
var TD_SAMPLE=[
 {id:'t1',t:'貼上工作台新版後台（Code.gs）＋部署新版本',due:'2026-11-25',cat:'專案',src:'me'},
 {id:'t2',t:'取崧鹿家麵包（蛋黃酥 ×10，11:00–19:00 自取）',due:'2026-11-26',cat:'生活',src:'cal'},
 {id:'t3',t:'自取來口貝果（已付款，按門鈴報姓名）',due:'2026-11-27',cat:'生活',src:'cal'},
 {id:'t4',t:'準備穩立企業二面（12/4 14:30・南港）',due:'2026-12-03',cat:'求職',src:'mail',mail:'m1'},
 {id:'t5',t:'CAPSULE 業務夥伴職缺投遞（研究報告已做好）',due:'',cat:'求職',src:'me'},
 {id:'t6',t:'LINE 小助理貼上 forecast patch',due:'',cat:'專案',src:'me'},
 {id:'d1',t:'回覆子皿：確認入帳 3,648 元',due:'2026-11-24',cat:'工作',src:'mail',done:'2026-11-24'},
 {id:'d2',t:'回傳穩立「人員資料表」Excel',due:'2026-11-16',cat:'求職',src:'mail',done:'2026-11-13'}
];
var MAILS_SAMPLE=[
 {id:'m1',from:'104 人力銀行',subj:'【穩立企業有限公司】發給您的【面試邀約】',d:'2026-11-24',unread:1,
  sum:'「演唱會／展演活動專案執行」職缺的面試邀約。',sug:'準備穩立企業二面（12/4 14:30・南港）',due:'2026-12-03',cat:'求職',st:'added',cal:'行事曆已有：12/4（五）14:30 穩立企業面試'},
 {id:'m2',from:'劉家妤・台新新光金控 品牌公關處',subj:'2027頑童大巨蛋演唱會_LOGO與冠名名稱',d:'2026-11-24',cc:1,
  sum:'LOGO 以台新銀行｜Richart 為主，版位夠就加台新新光金控；冠名確認為「台新銀行頑童MJ116 OGS 台北大巨蛋演唱會」。',sug:'確認頑童大巨蛋 LOGO 與冠名用法',due:'',cat:'工作',st:'new'},
 {id:'m3',from:'二馬・FREES',subj:'宣瑜你好。我是FREES 二馬',d:'2026-11-17',
  sum:'收到你的應徵，問你目前是否在職、有沒有意願談工作（LINE：freesboss）。',sug:'回覆 FREES 二馬：要不要約時間談',due:'',cat:'求職',st:'new'},
 {id:'m4',from:'邱冬梅・子皿',subj:'Re: 子皿 X 陳宣瑜/Wendy合作模式討論',d:'2026-11-19',
  sum:'11/10 已匯款 3,648 元（收付網）。',sug:'確認子皿入帳',due:'',cat:'工作',st:'done',why:'你 11/24 已回信'}
];
var MAIL_SKIP=[['Wendy Daily Forecast',13],['商務英文電子報',19],['104 訊息通知',1]];
var WL_SAMPLE=[
 ['2026-11-25',[['完成','貝果頁 v5 上線：物理冷凍庫、心得筆記本、品牌 logo、進貨單存雲端','desk'],['完成','修好提示框不會消失、YOLON 改 Yolan','desk']]],
 ['2026-11-24',[['完成','CAPSULE 面試功課（公司研究＋面試準備報告）','me'],['完成','回覆子皿：確認入帳 3,648 元','mail'],['完成','貝果頁新互動示意（冷凍庫、訂單卡、筆記本）','desk'],['完成','打給雞老二改時間','cal']]],
 ['2026-11-23',[['完成','工作台改用 Google 試算表當資料庫（部署第 7 版）','desk'],['完成','行程日曆接上 Google 日曆','desk']]],
 ['2026-11-19',[['完成','Ticket & Seat 系統（Apps Script 第 29 版）','desk'],['完成','NTSO 交響派對結案封存','me']]],
 ['2026-11-18',[['完成','LINE 小助理雙向版安裝','me'],['延後','LINE 小助理貼 forecast patch','me']]],
 ['2026-11-17',[['完成','穩立企業面試（演唱會／展演活動專案執行）','cal']]],
 ['2026-11-13',[['完成','回傳穩立「人員資料表」','mail'],['完成','應徵 FREES「專案行政助理」','mail']]],
 ['2026-11-12',[['完成','三創生活面試（展演空間場務人員）','cal']]],
 ['2026-11-09',[['完成','寄出三創「應徵資料表」Word 檔','mail']]],
 ['2026-11-07',[['完成','NTSO 交響派對 演出日進場・跳彩・正式演出','cal']]],
 ['2026-11-06',[['完成','NTSO 交響派對 總彩排','cal'],['完成','回覆三創面試邀約','cal']]],
 ['2026-11-05',[['完成','NTSO 交響派對 團練 Day2（台中霧峰）','cal']]],
 ['2026-11-04',[['完成','NTSO 交響派對 團練 Day1（台中霧峰）','cal']]],
 ['2026-11-03',[['完成','回覆子皿：金音獎報價與建檔資料','mail']]]
].map(function(d){return {d:d[0],items:d[1].map(function(x){return {s:x[0],t:x[1],src:x[2]}})}});
var SRCI={me:['✍️','手動'],cal:['📅','行事曆'],mail:['✉️','信件'],desk:['💻','工作台']};
var TCAT={'工作':'#2f6fd6','求職':'#7A3FC4','專案':'#16968a','生活':'#e0761a','有空再做':'#3f8f4f'};
var TPAL=['#c2477a','#8a6d1f','#2b8fb8','#9b51e0','#d14d3b','#4f7a28'],tNewMode='none';
function tColor(c){if(TCAT[c])return TCAT[c];var h=0;c=String(c||'');for(var i=0;i<c.length;i++)h=(h*31+c.charCodeAt(i))>>>0;return TPAL[h%TPAL.length]}
function tCats(){var a=Object.keys(TCAT);(TD||[]).forEach(function(t){if(!t.done&&t.cat&&a.indexOf(t.cat)<0)a.push(t.cat)});return a}
function tCatOpts(sel){var a=tCats();if(sel&&a.indexOf(sel)<0)a.push(sel);return a.map(function(c){return '<option'+(c===sel?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'<option value="__new">＋ 新分類…</option>'}
function tSubObj(t){try{var o=JSON.parse(t.sub||'');return o&&typeof o==='object'?o:null}catch(_){return null}}
function tBy(t){var o=tSubObj(t);return !!(o&&o.by)}
function tBySet(t,v){var o=tSubObj(t)||{};if(v)o.by=1;else delete o.by;t.sub=Object.keys(o).length?JSON.stringify(o):''}
function tMode(t){return !t.due?'none':tBy(t)?'by':'on'}
function tNow(t){if(!t.due||t.done)return false;var n=Math.round((parseD(t.due)-TODAY)/864e5);return tBy(t)?n<=2:n<=0}
function tDueInfo(t){var d=dueInfo(t.due);if(!d||!tBy(t))return d;var n=Math.round((parseD(t.due)-TODAY)/864e5),p=t.due.split('-');
  return {cls:n<0?'late':n<=2?'soon':'far',txt:n<0?'逾期 '+(-n)+' 天':(+p[1])+'/'+(+p[2])+' 前'}}
function tDmSeg(k,m){return '<div class="tdm" role="group" aria-label="時間" data-tdmk="'+k+'">'+[['none','不排時間'],['on','哪天做'],['by','幾號前']].map(function(x){return '<button type="button" data-tdm="'+x[0]+'" aria-pressed="'+(m===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'}
var RD=[],rdOld=false,TD=[],MAILS=[],WL=[],deskSt='',deskErr='',deskMeta={},deskT=null;
function wlGroup(rows){var by={},order=[];rows.forEach(function(r){if(!by[r.d]){by[r.d]={d:r.d,items:[]};order.push(r.d)}by[r.d].items.push({s:r.s,t:r.t,src:r.src||'me',key:r.key||'',edited:!!r.edited,hide:!!r.hide})});
  order.sort(function(a,b){return a<b?1:a>b?-1:0});return order.map(function(d){return by[d]})}
function wlFlat(){var out=[];WL.forEach(function(day){day.items.forEach(function(x){if(!x.t&&!x.key)return;out.push({d:day.d,s:x.s,t:x.t,src:x.src,key:x.key||'',edited:!!x.edited,hide:!!x.hide})})});return out}
function deskGot(r){try{localStorage.setItem('wd_desk',JSON.stringify(r))}catch(e){}TD=r.todos||[];MAILS=r.mails||[];WL=wlGroup(r.worklog||[]);rdOld=!r.reads;RD=r.reads||[];deskMeta=r.meta||{};deskSt='ok';deskErr='';render()}
function deskInit(){if(deskSt&&deskSt!=='err')return;
  if(!hasGas()){TD=TD_SAMPLE;MAILS=MAILS_SAMPLE;WL=WL_SAMPLE;RD=RD_SAMPLE.slice();deskSt='local';return}
  var c=null;try{c=JSON.parse(localStorage.getItem('wd_desk')||'null')}catch(e){c=null}
  if(c&&c.todos){RD=c.reads||[];TD=c.todos;MAILS=c.mails||[];WL=wlGroup(c.worklog||[]);deskMeta=c.meta||{};deskSt='cache'}else deskSt='loading';
  google.script.run.withSuccessHandler(deskGot).withFailureHandler(function(e){if(deskSt==='cache')return;deskSt='err';deskErr=String(e&&e.message||e);render()}).getDesk()}
/* hover-card note: drop web links (long map / ticket URLs) and a line that only repeats the 📍 place */
function ctNote(e){var place=String(e.loc||'').split(/[,，|｜]/)[0].trim();
  return String(e.note||'').split('\n').map(function(l){return l.replace(/(https?:\/\/|www\.)\S+/g,'').trim()})
    .filter(function(l){if(!/[A-Za-z0-9㐀-鿿]/.test(l))return false;return !(place.length>=2&&l.indexOf(place)>=0)}).join('\n').trim()}
function deskCall(fn,arg,ok){google.script.run.withSuccessHandler(function(r){if(r&&r.todos)deskGot(r);if(ok)ok(r)}).withFailureHandler(function(e){var m=String(e&&e.message||e),w=m.indexOf('⚠');toast(w>=0?m.slice(w):'沒存到試算表：'+m)})[fn](arg)}
function deskSave(){if(deskSt!=='ok')return;clearTimeout(deskT);deskT=setTimeout(function(){deskCall('saveDesk',JSON.stringify(rdOld?{todos:TD,worklog:wlFlat()}:{todos:TD,worklog:wlFlat(),reads:RD}))},500)}
function deskWait(title,emo,eb){return '<header class="ph"><div class="eyebrow">'+eb+'</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">'+emo+'</span>'+title+'</h1></div></div></header>'+
  (deskSt==='err'?'<div class="card note">讀不到試算表：'+esc(deskErr)+'<br>如果剛更新後台，要先在 Apps Script 執行一次 setupDesk 並按「允許」。</div>':'<div class="card note">讀取試算表中…</div>')}
var tTab='todo',tCat='全部',tEdit=null,tShowDone=false,wEdit=null,mOpen=null,mHow=false,TD_SEQ=10;

function wd(iso){return '日一二三四五六'[parseD(iso).getDay()]}
function dueInfo(iso){if(!iso)return null;var n=Math.round((parseD(iso)-TODAY)/864e5),p=iso.split('-');
  if(n<0)return {cls:'late',txt:'逾期 '+(-n)+' 天'};if(n===0)return {cls:'today',txt:'今天'};if(n===1)return {cls:'soon',txt:'明天'};
  if(n<7)return {cls:'soon',txt:'週'+wd(iso)};return {cls:'far',txt:(+p[1])+'/'+(+p[2])+'（'+wd(iso)+'）'}}
function catTag(c){return '<span class="tcat" style="--tc:'+tColor(c)+'">'+esc(c)+'</span>'}
function srcTag(k,extra){var s=SRCI[k]||SRCI.me;return '<span class="tsrc" title="來自'+s[1]+'">'+s[0]+'<span>'+s[1]+(extra?'・'+esc(extra):'')+'</span></span>'}
function tTabsHTML(){var nNew=MAILS.filter(function(m){return m.st==='new'}).length,open=TD.filter(function(t){return !t.done}).length;
  return '<div class="btabs tt" role="tablist" aria-label="待辦分頁">'+[['todo','✅','待辦',open],['mail','📬','信件建議',nNew]].map(function(t){
    return '<button type="button" role="tab" data-ttab="'+t[0]+'" aria-selected="'+(tTab===t[0])+'"><span class="e" aria-hidden="true">'+t[1]+'</span>'+t[2]+(t[3]?'<span class="tn">'+t[3]+'</span>':'')+'</button>'}).join('')+'</div>'}

function todoRow(t){
  if(tEdit===t.id)return '<div class="trow edit" data-tid="'+t.id+'"><input class="te-t" data-te="t" value="'+esc(t.t)+'" aria-label="待辦內容">'+
    tDmSeg(t.id,tMode(t))+'<div class="te-bar"><input type="date" data-te="due" value="'+t.due+'" aria-label="日期"'+(tMode(t)==='none'?' hidden':'')+'><select data-te="cat" aria-label="分類">'+tCatOpts(t.cat)+'</select>'+
    '<span class="sp"></span><button type="button" class="mini danger" data-tdel="'+t.id+'">刪除</button><button type="button" class="mini primary" data-tok>完成編輯</button></div></div>';
  var d=t.done?null:tDueInfo(t),m=t.mail&&MAILS.filter(function(x){return x.id===t.mail})[0];
  return '<div class="trow'+(t.done?' done':'')+'" data-tid="'+t.id+'"><button type="button" class="box'+(t.done?' on':'')+'" data-tdone="'+t.id+'" aria-label="'+(t.done?'改回未完成':'標成完成')+'"></button>'+
    '<div class="tmain"><div class="tt-t">'+esc(t.t)+'</div><div class="tmeta">'+catTag(t.cat)+srcTag(t.src,m?m.from.split('・')[0]:'')+(t.done?'<span class="tdone-on">'+md(parseD(t.done))+' 完成</span>':'')+'</div></div>'+
    (d?'<span class="tdue '+d.cls+'">'+d.txt+'</span>':'')+'<button type="button" class="tedit" data-tedit="'+t.id+'" aria-label="編輯">✎</button></div>'}
function todoGroups(list){var g=[['late','⏰ 逾期'],['today','今天'],['week','這 7 天'],['later','之後'],['none','有空再做（沒排時間）']],by={};
  list.forEach(function(t){var k='none';if(t.due){var n=Math.round((parseD(t.due)-TODAY)/864e5);k=n<0?'late':n===0?'today':n<7?'week':'later'}(by[k]=by[k]||[]).push(t)});
  return g.filter(function(x){return by[x[0]]}).map(function(x){var l=by[x[0]].sort(function(a,b){return (a.due||'9')<(b.due||'9')?-1:1});
    return '<section class="tgrp"><h3>'+x[1]+'<span>'+l.length+'</span></h3><div class="tlist">'+l.map(todoRow).join('')+'</div></section>'}).join('')}
function todoView(){
  var open=TD.filter(function(t){return !t.done&&(tCat==='全部'||t.cat===tCat)}),done=TD.filter(function(t){return t.done}),all=TD.filter(function(t){return !t.done});
  var cats=['全部'].concat(tCats());
  return '<div class="tadd"><input data-tnew placeholder="新增待辦，按 Enter" aria-label="新增待辦">'+tDmSeg('new',tNewMode)+'<input type="date" data-tnewdue aria-label="日期"'+(tNewMode==='none'?' hidden':'')+'><select data-tnewcat aria-label="分類">'+tCatOpts(tCat!=='全部'?tCat:'')+'</select><button type="button" class="btn primary sm" data-tadd>加入</button></div>'+
    '<div class="chips tchips">'+cats.map(function(c){var n=c==='全部'?all.length:all.filter(function(t){return t.cat===c}).length;return '<button type="button" class="chip" data-tcat="'+esc(c)+'" aria-pressed="'+(tCat===c)+'">'+(c==='全部'?'':'<i style="background:'+tColor(c)+'"></i>')+esc(c)+' <span class="n">'+n+'</span></button>'}).join('')+'</div>'+
    (open.length?todoGroups(open):'<div class="tempty">這個分類沒有待辦 🎉</div>')+
    '<button type="button" class="tdone-tg" data-tshowdone aria-expanded="'+tShowDone+'">'+(tShowDone?'▾':'▸')+' 已完成 '+done.length+'</button>'+
    (tShowDone?'<div class="tlist">'+done.map(todoRow).join('')+'</div>':'')}
function mailCard(m){
  var st=m.st,link=m.st==='added'?TD.filter(function(t){return t.mail===m.id})[0]:null,o=mOpen===m.id;
  return '<article class="mcard st-'+st+'" data-mid="'+m.id+'"><div class="mtop"><span class="mfrom">'+esc(m.from)+'</span>'+(m.unread?'<span class="mdot" title="未讀"></span>':'')+(m.cc?'<span class="mcc">副本</span>':'')+'<span class="mdate">'+md(parseD(m.d))+'（'+wd(m.d)+'）</span></div>'+
    '<div class="msubj">'+esc(m.subj)+'</div><p class="msum">'+esc(m.sum)+'</p>'+
    (m.cal?'<div class="mcal">📅 '+esc(m.cal)+'</div>':'')+
    (st==='new'?'<div class="msug"><span class="msug-l">建議待辦</span>'+(o?'<input data-msug="'+m.id+'" value="'+esc(m.sug)+'" aria-label="待辦內容"><div class="msug-bar"><input type="date" data-mdue="'+m.id+'" value="'+m.due+'" aria-label="期限"><select data-mcat="'+m.id+'" aria-label="分類">'+tCatOpts(m.cat)+'</select></div>':'<b>'+esc(m.sug)+'</b>'+catTag(m.cat)+'<button type="button" class="mini quiet" data-mopen="'+m.id+'">✎ 改</button>')+'</div>'+
      '<div class="mact"><button type="button" class="mini" data-mskip="'+m.id+'">略過</button><button type="button" class="mini" data-mdone="'+m.id+'">已處理</button><button type="button" class="mini primary" data-madd="'+m.id+'">＋ 加入待辦</button></div>':
     '<div class="mstate">'+(st==='added'?'✅ 已加入待辦'+(link?'：'+esc(link.t):''):st==='done'?'☑️ 已處理'+(m.why?'・'+esc(m.why):''):'略過了')+'<button type="button" class="mini quiet" data-mundo="'+m.id+'">復原</button></div>')+
    (m.url?'<a class="mopen" href="'+esc(m.url)+'" target="_blank" rel="noopener">在 Gmail 開啟 ↗</a>':'')+'</article>'}
function mailView(){
  var nw=MAILS.filter(function(m){return m.st==='new'}),old=MAILS.filter(function(m){return m.st!=='new'}),sk=MAIL_SKIP.reduce(function(a,x){return a+x[1]},0);
  return '<div class="mbar">'+(deskSt==='local'||deskMeta.auto?'<span class="mlive"><i></i>每 30 分鐘自動看一次信</span>':'<span class="mlive off"><i></i>還沒開自動看信</span>')+'<span class="mlast">'+(deskSt==='local'?'上次：今天 03:30':deskMeta.lastScan?'上次：'+esc(deskMeta.lastScan):'還沒看過')+'・收件匣近 14 天</span><span class="sp"></span><button type="button" class="btn sm" data-mnow>📬 現在看一次</button></div>'+
    '<button type="button" class="mhow" data-mhow aria-expanded="'+mHow+'">'+(mHow?'▾':'▸')+' 它怎麼挑信？</button>'+
    (mHow?'<div class="mrules"><div><b>會挑出來</b><span>面試邀約、要你回覆的信、有截止日或「請於…前」、付款／入帳、寄給你或副本給你的工作信</span></div><div><b>不會挑</b><span>你自己寄的、電子報、Forecast、廣告、社群通知</span></div><div><b>不會重複</b><span>行事曆已經有的行程、已經在待辦裡的，只會標「已有」</span></div><div><b>不會動你的信</b><span>只讀不改：不會標已讀、不會封存、不會回信</span></div></div>':'')+
    (nw.length?'<h3 class="mh">要不要加進待辦？<span>'+nw.length+'</span></h3>'+nw.map(mailCard).join(''):'<div class="tempty">新信都看完了 ✨</div>')+
    (old.length?'<h3 class="mh">處理過的<span>'+old.length+'</span></h3>'+old.map(mailCard).join(''):'')+
    '<p class="note mskip">另外略過 '+sk+' 封：'+MAIL_SKIP.map(function(x){return x[0]+' '+x[1]}).join('、')+'</p>'}
function todoPage(){
  deskInit();if(deskSt==='loading'||deskSt==='err')return deskWait('待辦清單','✅','To-do');
  return '<header class="ph"><div class="eyebrow">To-do</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">✅</span>待辦清單</h1>'+tTabsHTML()+'</div>'+
    '<div class="tsum"><b>'+TD.filter(tNow).length+'</b> 件今天要做・<b>'+TD.filter(function(t){return !t.done}).length+'</b> 件沒做完</div></div></header>'+
    '<div class="tpage">'+(tTab==='todo'?todoView():mailView())+'</div>';
}
/* --- work log --- */
function wlWeekKey(iso){var d=parseD(iso),m=addDays(d,-((d.getDay()+6)%7));return isoD(m)}
function wlPage(){
  deskInit();if(deskSt==='loading'||deskSt==='err')return deskWait('工作日誌','📝','Work log');
  var h='<header class="ph"><div class="eyebrow">Work log</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">📝</span>工作日誌</h1>'+
    '<p class="lede">每晚 11 點自動從行事曆、寄出的信、工作台彙整；點任一行就能改。</p></div><div style="display:flex;gap:8px"><button type="button" class="btn" data-wsync>🔄 重新彙整</button><button type="button" class="btn primary" data-wday>＋ 新增一天</button></div></div></header>';
  var lastW='';
  WL.forEach(function(day,di){if(!day.items.some(function(x){return !x.hide}))return;var wk=wlWeekKey(day.d);
    if(wk!==lastW){lastW=wk;var e=addDays(parseD(wk),6),n=WL.filter(function(x){return wlWeekKey(x.d)===wk}).reduce(function(a,x){return a+x.items.filter(function(y){return !y.hide}).length},0);
      h+='<div class="wweek"><b>'+md(parseD(wk))+'–'+md(e)+'</b>'+(wk===wlWeekKey(isoD(TODAY))?'<span class="wnow">這週</span>':'')+'<span>'+n+' 筆</span></div>'}
    h+='<section class="wday"><div class="wdh"><b>'+md(parseD(day.d))+'</b><span>週'+wd(day.d)+'</span></div><div class="wlist">'+
      day.items.map(function(x,ii){var k=di+'-'+ii;if(x.hide)return '';
        if(wEdit===k)return '<div class="wrow edit"><select data-we="s" aria-label="狀態">'+['完成','進行中','延後'].map(function(s){return '<option'+(s===x.s?' selected':'')+'>'+s+'</option>'}).join('')+'</select><input data-we="t" value="'+esc(x.t)+'" aria-label="內容"><button type="button" class="mini danger" data-wdel="'+k+'">刪除</button><button type="button" class="mini primary" data-wok>存</button></div>';
        var c=x.s==='完成'?'ok':x.s==='延後'?'late':'run';
        return '<button type="button" class="wrow" data-wedit="'+k+'"><span class="wst '+c+'">'+x.s+'</span><span class="wt">'+esc(x.t)+'</span><span class="wsrc" title="來自'+SRCI[x.src][1]+'">'+SRCI[x.src][0]+'</span><span class="wpen" aria-hidden="true">✎</span></button>'}).join('')+
      '<button type="button" class="wadd" data-wadd="'+di+'">＋ 加一筆</button></div></section>'});
  return h+'<p class="note">✍️ 手動　📅 行事曆　✉️ 寄出的信　💻 工作台。你改過的那一行，重新彙整時不會被蓋掉。</p>';
}
PAGES.todo=todoPage;PAGES.worklog=wlPage;

/* --- events --- */
function tFind(id){return TD.filter(function(t){return t.id===id})[0]}
function mFind(id){return MAILS.filter(function(m){return m.id===id})[0]}
function demoSaved(w){if(deskSt==='local')toast('本機預覽：不會存到試算表');else deskSave()}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ttab],[data-tcat],[data-tdone],[data-tedit],[data-tok],[data-tdel],[data-tadd],[data-tshowdone],[data-madd],[data-mskip],[data-mdone],[data-mundo],[data-mopen],[data-mhow],[data-mnow],[data-wedit],[data-wok],[data-wdel],[data-wadd],[data-wday],[data-wsync]');if(!t)return;
  var d=t.dataset;e.preventDefault();e.stopPropagation();
  if(d.ttab){tTab=d.ttab;tEdit=null}
  else if(d.tcat)tCat=d.tcat;
  else if(d.tdone){var x=tFind(d.tdone);x.done=x.done?'':isoD(TODAY);toast(x.done?'✅ 完成：'+x.t:'改回未完成');demoSaved('待辦')}
  else if(d.tedit)tEdit=d.tedit;
  else if(d.tok!=null){var xe=tFind(tEdit);if(xe&&!xe.due)tBySet(xe,false);tEdit=null;demoSaved('待辦')}
  else if(d.tdel){var i=TD.indexOf(tFind(d.tdel));toast('🗑 已刪除：'+TD[i].t);TD.splice(i,1);tEdit=null;demoSaved('待辦')}
  else if(d.tadd!=null){var inp=document.querySelector('[data-tnew]');if(!inp.value.trim()){inp.focus();return}var ndue=tNewMode==='none'?'':document.querySelector('[data-tnewdue]').value,nt={id:'t'+Date.now().toString(36),t:inp.value.trim(),due:ndue,cat:document.querySelector('[data-tnewcat]').value,src:'me'};if(nt.cat==='__new')nt.cat='有空再做';if(ndue&&tNewMode==='by')tBySet(nt,true);TD.push(nt);tNewMode='none';demoSaved('待辦')}
  else if(d.tshowdone!=null)tShowDone=!tShowDone;
  else if(d.madd){var m=mFind(d.madd),si=document.querySelector('[data-msug="'+m.id+'"]');if(si){m.sug=si.value.trim()||m.sug;m.due=document.querySelector('[data-mdue="'+m.id+'"]').value;m.cat=document.querySelector('[data-mcat="'+m.id+'"]').value}
    TD.push({id:'t'+Date.now().toString(36),t:m.sug,due:m.due,cat:m.cat,src:'mail',mail:m.id});m.st='added';mOpen=null;toast('✅ 加進待辦：'+m.sug);if(deskSt==='ok'){deskCall('setMailState',m.id+'|added');deskSave()}}
  else if(d.mskip){mFind(d.mskip).st='skip';mOpen=null;if(deskSt==='ok')deskCall('setMailState',d.mskip+'|skip')}
  else if(d.mdone){mFind(d.mdone).st='done';mOpen=null;if(deskSt==='ok')deskCall('setMailState',d.mdone+'|done')}
  else if(d.mundo){var m2=mFind(d.mundo);if(m2.st==='added'){TD=TD.filter(function(x){return x.mail!==m2.id||x.done});demoSaved('待辦')}m2.st='new';if(deskSt==='ok')deskCall('setMailState',m2.id+'|new')}
  else if(d.mopen)mOpen=d.mopen;
  else if(d.mhow!=null)mHow=!mHow;
  else if(d.mnow!=null){if(deskSt!=='ok'){toast('本機預覽不會看信');return}toast('📬 看信中…');deskCall('scanMail',null,function(r){var n=(r.mails||[]).filter(function(x){return x.st==='new'}).length;toast(n?'📬 有 '+n+' 封建議':'📬 看過了，沒有新的待辦信')});return}
  else if(d.wedit)wEdit=d.wedit;
  else if(d.wok!=null){var p=wEdit.split('-'),it=WL[+p[0]].items[+p[1]];it.s=document.querySelector('[data-we="s"]').value;it.t=document.querySelector('[data-we="t"]').value.trim()||it.t;it.edited=true;if(!it.key)it.src='me';wEdit=null;demoSaved('工作日誌')}
  else if(d.wdel){var q=d.wdel.split('-'),wi=WL[+q[0]].items[+q[1]];if(wi.key)wi.hide=true;else{WL[+q[0]].items.splice(+q[1],1);if(!WL[+q[0]].items.length)WL.splice(+q[0],1)}wEdit=null;toast('已刪除這一筆');demoSaved('工作日誌')}
  else if(d.wadd){WL[+d.wadd].items.push({s:'完成',t:'',src:'me'});wEdit=d.wadd+'-'+(WL[+d.wadd].items.length-1)}
  else if(d.wday!=null){var td=isoD(TODAY);if(!WL.length||WL[0].d!==td)WL.unshift({d:td,items:[]});WL[0].items.push({s:'完成',t:'',src:'me'});wEdit='0-'+(WL[0].items.length-1)}
  else if(d.wsync!=null){if(deskSt!=='ok'){toast('本機預覽不會彙整');return}toast('🔄 彙整這 7 天…');deskCall('compileWorklog',7,function(){toast('🔄 已從行事曆、寄出的信彙整好了')});return}
  render();var f=document.querySelector('.trow.edit .te-t,.wrow.edit input,[data-msug]');if(f&&(d.tedit||d.wedit||d.wadd||d.wday!=null||d.mopen)){f.focus();f.select&&f.select()}
},true);
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing)return;var t=e.target;
  if(t.matches&&t.matches('[data-tnew]')){e.preventDefault();document.querySelector('[data-tadd]').click()}
  else if(t.matches&&t.matches('.trow.edit input')){e.preventDefault();document.querySelector('[data-tok]').click()}
  else if(t.matches&&t.matches('.wrow.edit input')){e.preventDefault();document.querySelector('[data-wok]').click()}},true);
document.addEventListener('input',function(e){var t=e.target;if(!t.dataset)return;
  if(t.dataset.te&&tEdit){var x=tFind(tEdit);if(x)x[t.dataset.te]=t.value}},true);
document.addEventListener('change',function(e){var t=e.target;if(t.dataset&&t.dataset.te&&tEdit){var x=tFind(tEdit);if(x)x[t.dataset.te]=t.value}},true);

/* --- calendar: hover (or tap) an event to see everything --- */
var EVS=[],calTipEl=null,CALS_TIP=[];
function evReg(e){EVS.push(e);return EVS.length-1}
function calTip(el,list){if(!calTipEl){calTipEl=document.createElement('div');calTipEl.className='cal-tip';calTipEl.setAttribute('role','tooltip');document.body.appendChild(calTipEl)}
  var cs=CALS_TIP||[],lab={};cs.forEach(function(c){lab[c.k]=c});
  calTipEl.innerHTML=list.map(function(e){var c=lab[e.k]||{label:'🥯 貝果',color:'#b7791f'},tm=e.all?'整天':e.s.slice(11,16)+(e.e&&e.e.slice(11,16)!==e.s.slice(11,16)?'–'+e.e.slice(11,16):''),
    d=parseD(e.s.slice(0,10));
    return '<div class="ct-ev"><div class="ct-t">'+esc(e.t)+'</div><div class="ct-r"><span>🕒</span>'+(d.getMonth()+1)+'/'+d.getDate()+'（'+'日一二三四五六'[d.getDay()]+'）'+tm+'</div>'+
      (e.loc?'<div class="ct-r"><span>📍</span>'+esc(e.loc)+'</div>':'')+(ctNote(e)?'<div class="ct-r ct-n"><span>📝</span>'+esc(ctNote(e))+'</div>':'')+
      '<div class="ct-cal"><i style="background:'+esc(c.color||'var(--em)')+'"></i>'+esc(c.label)+'</div></div>'}).join('');
  calTipEl.hidden=false;var r=el.getBoundingClientRect(),w=calTipEl.offsetWidth,h=calTipEl.offsetHeight,x=Math.min(Math.max(8,r.left),innerWidth-w-8),y=r.bottom+6;
  if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);calTipEl.style.left=x+'px';calTipEl.style.top=y+'px'}
function calTipHide(){if(calTipEl)calTipEl.hidden=true}
function evTarget(t){return t&&t.closest&&t.closest('.cal [data-evi],.cal [data-evday]')}
function evList(el){return el.dataset.evi!=null?[EVS[+el.dataset.evi]]:(el.dataset.evday||'').split(',').map(function(i){return EVS[+i]})}
document.addEventListener('mouseover',function(e){var el=evTarget(e.target);if(el)calTip(el,evList(el));else if(!(e.target.closest&&e.target.closest('.cal-tip')))calTipHide()});
document.addEventListener('focusin',function(e){var el=evTarget(e.target);if(el)calTip(el,evList(el))});
document.addEventListener('click',function(e){var el=evTarget(e.target);if(el&&matchMedia('(hover:none)').matches){e.stopPropagation();e.preventDefault();calTip(el,evList(el))}},true);
document.addEventListener('scroll',calTipHide,true);
var _cp=calPage;calPage=function(){EVS=[];calTipHide();return _cp()};PAGES.calendar=calPage;

/* --- eaten bagels: fix the category in the review sheet --- */
eCat=function(e){var it=e.id&&byId(e.id);return e.cat||(it&&it.cat)||'other'};
var _rs6=reviewSheet;reviewSheet=function(i){_rs6(i);var e=eaten[i];if(!e||!fx)return;var head=fx.querySelector('.rv-head');if(!head)return;
  var row=document.createElement('div');row.className='rv-cat';
  var draw=function(){var cur=eCat(e);row.innerHTML='<h3>種類</h3><div class="rv-cats" role="group" aria-label="種類">'+CATS.map(function(c){return '<button type="button" data-rvcat="'+c.id+'" aria-pressed="'+(cur===c.id)+'">'+c.emoji+' '+esc(c.label)+'</button>'}).join('')+'</div>'};
  draw();head.parentNode.insertBefore(row,head.nextSibling);
  row.addEventListener('click',function(ev){var b=ev.target.closest('[data-rvcat]');if(!b)return;snap('種類 '+e.n);e.cat=b.dataset.rvcat;var it=e.id&&byId(e.id);if(it&&it.status==='done')it.cat=e.cat;
    var c=cat(e.cat),ico=fx.querySelector('.rv-ico');if(ico){ico.style.background=c.color+'26';if(!e.photo){ico.dataset.orig=catIco(c);var f0=ico.firstElementChild;if(f0&&!f0.classList.contains('rv-cam')){var tw=document.createElement('div');tw.innerHTML=catIco(c);if(tw.firstElementChild)f0.replaceWith(tw.firstElementChild)}}}draw();render();toast('種類改成「'+c.label+'」',true)})};

/* ---------- 🔖 待閱讀 (12/1): real list in the 待閱讀 tab, saved with saveDesk ---------- */
var RD_SAMPLE=[{id:'r1',t:'Apps Script 觸發器的配額限制',url:'https://developers.google.com/apps-script/guides/services/quotas',site:'developers.google.com',cat:'工具',note:'',added:'2026-11-28',read:''},
  {id:'r2',t:'台北新開的貝果店整理',url:'https://www.instagram.com/',site:'instagram.com',cat:'麵包',note:'',added:'2026-11-30',read:''},
  {id:'r3',t:'產品企劃面試常見題',url:'https://medium.com/',site:'medium.com',cat:'求職',note:'',added:'2026-11-20',read:'2026-11-25'}];
var RCAT_DEF=['工具','求職','工作','麵包','生活','其他'],rCat='全部',rNewCat='工具',rShowDone=false,rEdit=null;
function rCats(){var a=RCAT_DEF.slice();RD.forEach(function(r){if(r.cat&&a.indexOf(r.cat)<0)a.push(r.cat)});return a}
function rSite(u){var m=/^https?:\/\/([^\/?#]+)/i.exec(u||'');return m?m[1].replace(/^www\.|^m\./i,''):''}
function rGuessTitle(u){try{var x=new URL(u),seg=x.pathname.split('/').filter(Boolean).pop()||'';seg=decodeURIComponent(seg).replace(/\.(html?|php|aspx?)$/i,'').replace(/[-_+]+/g,' ').trim();
  var site=rSite(u);if(/youtube\.com|youtu\.be/.test(site))return 'YouTube 影片';
  return /\s/.test(seg)||/[^\x00-\x7f]/.test(seg)?seg:site+' 的連結'}catch(_){return rSite(u)}}
/* "標題 https://…" (what a phone's share sheet gives) or just the link */
function rParse(txt){var m=/(https?:\/\/[^\s<>"']+)/i.exec(txt||'');if(!m)return null;var url=m[1].replace(/[)\]）。，,]+$/,'');
  var t=(txt.slice(0,m.index)+' '+txt.slice(m.index+m[1].length)).replace(/\s+/g,' ').replace(/^[\s\-–—|｜:：]+|[\s\-–—|｜:：]+$/g,'').trim();
  return {url:url,t:t||rGuessTitle(url),site:rSite(url)}}
function rAdd(){var inp=page.querySelector('[data-rin]');if(!inp)return;var p=rParse(inp.value);
  if(!p){toast('要貼上一個連結（http 開頭）',false);return}
  if(RD.some(function(r){return r.url===p.url&&!r.read})){toast('這個連結已經在清單裡了',false);inp.value='';return}
  RD.unshift({id:'r'+Date.now().toString(36),t:p.t,url:p.url,site:p.site,cat:rNewCat,note:'',added:isoD(TODAY),read:''});
  inp.value='';deskSave();render();toast('🔖 存好了：'+p.t,false)}
function readPage(){deskInit();
  if(deskSt==='loading'||deskSt==='err')return deskWait('待閱讀','🔖','Read later');
  var open=RD.filter(function(r){return !r.read}),done=RD.filter(function(r){return r.read}).sort(function(a,b){return a.read<b.read?1:-1}),cats=rCats();
  var h='<header class="ph"><div class="eyebrow">Read later</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">🔖</span>待閱讀</h1><p class="lede">看到想讀的連結先丟進來，有空再讀。'+(deskSt==='local'?' <span class="sample">本機預覽 · 範例</span>':'')+'</p></div></div></header>';
  if(rdOld)return h+'<div class="card note">後台還是舊版，存不了待閱讀。照步驟頁貼上新的 Code.gs、部署新版本後重新整理就能用。</div>';
  h+='<div class="input-row rd-in"><input data-rin placeholder="貼上連結，或「標題＋連結」" aria-label="連結" inputmode="url" enterkeyhint="done"><select data-rnewcat aria-label="分類">'+cats.map(function(c){return '<option'+(c===rNewCat?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><button class="btn primary" type="button" data-radd>加入</button></div>';
  var used=cats.filter(function(c){return open.some(function(r){return r.cat===c})});
  if(rCat!=='全部'&&used.indexOf(rCat)<0)rCat='全部';
  if(used.length>1)h+='<div class="chips">'+['全部'].concat(used).map(function(c){var n=c==='全部'?open.length:open.filter(function(r){return r.cat===c}).length;return '<button class="chip" type="button" data-rcatf="'+esc(c)+'" aria-pressed="'+(rCat===c)+'">'+esc(c)+' <span class="n">'+n+'</span></button>'}).join('')+'</div>';
  var list=open.filter(function(r){return rCat==='全部'||r.cat===rCat}).sort(function(a,b){return a.added<b.added?1:-1});
  function row(r){var p=(r.read||r.added||'').split('-'),d=p.length===3?(+p[1])+'/'+(+p[2]):'';
    return '<div class="row rd-row'+(r.read?' done':'')+'"><button type="button" class="box'+(r.read?' on':'')+'" data-rdone="'+r.id+'" aria-label="'+(r.read?'改回沒讀':'讀完了')+'"></button>'+
      (rEdit===r.id?'<div class="grow"><input class="rd-ed" data-rtitle="'+r.id+'" value="'+esc(r.t)+'" aria-label="標題"><div class="sub">按 Enter 存好</div></div>'+
      '<select class="rd-cat" data-rcatset="'+r.id+'" aria-label="分類">'+rCats().map(function(c){return '<option'+(c===r.cat?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><button type="button" class="rd-del" data-rok aria-label="完成">✓</button></div>':
      '<a class="grow rd-link" href="'+esc(r.url)+'" target="_blank" rel="noopener"><div class="rd-t">'+esc(r.t)+'</div><div class="sub">'+esc(r.site||rSite(r.url))+(d?' · '+(r.read?d+' 讀完':d+' 加入'):'')+'</div></a>'+
      '<span class="tag t-plain">'+esc(r.cat||'其他')+'</span><button type="button" class="rd-del" data-redit="'+r.id+'" aria-label="改標題和分類">✎</button><button type="button" class="rd-del" data-rdel="'+r.id+'" aria-label="刪除">×</button></div>')}
  h+=list.length?'<div class="rows">'+list.map(row).join('')+'</div>':'<div class="card note">'+(open.length?'這個分類沒有要讀的。':'清單是空的。看到想讀的文章、影片，把連結貼到上面就好。')+'</div>';
  if(done.length)h+='<button type="button" class="btn sm rd-donebtn" data-rshowdone aria-expanded="'+rShowDone+'">'+(rShowDone?'收起':'看')+'已讀的 '+done.length+' 篇</button>'+(rShowDone?'<div class="rows">'+done.map(row).join('')+'</div>':'');
  return h+'<p class="note">點標題會開新分頁。讀完打勾，會收到「已讀」。手機上可以從分享選單複製連結，連標題一起貼進來。</p>'}
PAGES.reading=readPage;
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-radd],[data-rdone],[data-rdel],[data-rcatf],[data-rshowdone],[data-redit],[data-rok]');if(!t||current()!=='reading')return;
  if(t.dataset.redit){rEdit=t.dataset.redit;render();var ed=page.querySelector('[data-rtitle]');if(ed){ed.focus();ed.select()}return}
  if(t.dataset.rok!==undefined){rSaveEdit();return}
  if(t.dataset.radd!==undefined){rAdd();return}
  if(t.dataset.rcatf){rCat=t.dataset.rcatf;render();return}
  if(t.dataset.rshowdone!==undefined){rShowDone=!rShowDone;render();return}
  var id=t.dataset.rdone||t.dataset.rdel,i=RD.findIndex(function(r){return r.id===id});if(i<0)return;
  if(t.dataset.rdone){RD[i].read=RD[i].read?'':isoD(TODAY);deskSave();render();if(RD[i].read)toast('✓ 讀完：'+RD[i].t,false);return}
  var gone=RD.splice(i,1)[0];deskSave();render();toast('已刪除：'+gone.t,false)});
function rSaveEdit(){var ed=page.querySelector('[data-rtitle]');if(ed){var r=RD.filter(function(x){return x.id===ed.dataset.rtitle})[0];if(r&&ed.value.trim())r.t=ed.value.trim()}rEdit=null;deskSave();render()}
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing||!e.target.dataset)return;if(e.target.dataset.rin!==undefined){e.preventDefault();rAdd()}else if(e.target.dataset.rtitle){e.preventDefault();rSaveEdit()}});
document.addEventListener('change',function(e){var d=e.target.dataset;if(!d)return;if(d.rnewcat!==undefined)rNewCat=e.target.value;if(d.rcatset){var r=RD.filter(function(x){return x.id===d.rcatset})[0];if(r){r.cat=e.target.value;deskSave()}}});
