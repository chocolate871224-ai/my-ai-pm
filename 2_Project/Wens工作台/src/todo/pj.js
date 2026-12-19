/* ---------- 12/10 專案管理 (replaces the 案件進度 sample; mockup v6, she said 「今天就是要上線」 12/10) ----------
   - 公司｜個人 switch, 進行中／已完成, ⚙ 流程 (her own step lists: type, 顯示中／隱藏, ★ 交付日, ↑↓✕, 結案 fixed last)
   - a card per project: client, counts, the steps with dates; tap a step = progress is now there (toast 復原), tap a date = change it
   - the folder (right drawer on the laptop, own page on the phone): 客戶／名稱／合作內容, 執行期程 editor, 下個期限, 預算 已收/未收,
     Brief, 待辦 (real to-dos: src 'pj:<id>', cat 專案), 連結, 檔案 (uploaded to Drive), 訊息 (stamped with date + time), 完成, 刪除 (復原)
   - every dated step shows in 行程日曆 as its own tickable group 📁 專案, and the backend writes it to Google Calendar (公司→Work, 個人→個人;
     the Google copies start with 📁 and are hidden here so nothing shows twice)
   - saved in the sheet tab 「專案」 (getProjects/saveProjects); until the new Code.gs is deployed it stays on this device with a banner */
var PJ={list:[],flows:null},pjSt='',pjErr='',pjLoadAt=0,pjK=(function(){try{return localStorage.getItem('pjK')||'co'}catch(e){return 'co'}})(),
  pjShowDone=false,pjOpen=null,pjFlow=false,pjFlowK='co',pjTyPick=null,pjGone=[],pjT=null,pjRev=0,pjUndoFn=null,pjUp={},pjListY=0;
var PJ_TY=[['🤝','洽談'],['📂','送審'],['🎨','製作'],['📤','交付'],['📷','拍攝'],['📌','上架'],['💡','構想'],['🧪','測試'],['🛫','出差'],['☕️','私人'],['➰','其他']];
function pjId(x){return (x||'p')+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function pjNow(){return new Date().toISOString()}
function pjDefFlows(){return {upd:'',co:[{id:'fc1',n:'洽談',ty:'🤝'},{id:'fc2',n:'確認',ty:'📂'},{id:'fc3',n:'製作',ty:'🎨'},{id:'fc4',n:'交付',ty:'📤',star:1}],
  me:[{id:'fm1',n:'構想',ty:'💡'},{id:'fm2',n:'進行中',ty:'🎨'},{id:'fm3',n:'測試',ty:'🧪'},{id:'fm4',n:'完成',ty:'📤',star:1}]}}
function pjFixP(p){p.st=p.st||[];if(!p.st.some(function(x){return x.end}))p.st.push({id:'end',n:'結案',ty:'✓',end:1});
  p.links=p.links||[];p.files=p.files||[];p.msg=p.msg||[];p.k=p.k==='me'?'me':'co';if(!(p.s>=0))p.s=0;return p}
/* 12/11: her 專輯 project, copied from the laptop (Dia) so every device shows it before the new backend runs;
   used only when this device has no saved projects; moves into the sheet like any device-only project */
var PJ_SEED={"list":[{"id":"pmxhul17pmtw","k":"me","n":"專輯","cl":"相當藝術","what":"金曲報名＆社群開通","s":0,"bud":"","paid":0,"brief":"可以報名新人獎、沒有實體專輯","st":[{"id":"smxhul17pc5g","fk":"fm1","n":"系統註冊＋社群帳號開通","ty":"🧪","d":"2026-12-13"},{"id":"smxhul17pjrp","fk":"fm2","n":"整理報名資料","ty":"🎨","d":""},{"id":"smxhul17pyi4","fk":"fm4","n":"完成","ty":"📤","d":""},{"id":"end","n":"結案","ty":"✓","end":1}],"created":"2026-12-11","links":[{"n":"金曲將報名網站","u":"https://www.goldenmelodyawards.com/"},{"n":"金曲38報名詳細資訊","u":"https://drive.google.com/drive/u/0/folders/1y3r_641nvQnGiUHtcCMJ9hJ6Uuc7q5Qr"},{"n":"專輯資訊","u":"https://drive.google.com/drive/folders/1Cy2xPTIc36o7mRRKH_NOpq_reHkXJBwA?usp=drive_link"}],"files":[],"msg":[],"upd":"2026-12-10T19:21:14.696Z"}],"flows":{"upd":"2026-12-10T17:50:36.471Z","co":[{"id":"fc1","n":"洽談","ty":"🤝"},{"id":"fc2","n":"確認","ty":"📂"},{"id":"fc3","n":"製作","ty":"🎨"},{"id":"fc4","n":"交付","ty":"📤","star":1}],"me":[{"id":"fm1","n":"步驟","ty":"➰"},{"id":"fm3","n":"測試","ty":"🧪","hide":false},{"id":"fm4","n":"完成","ty":"📤","star":1}]},"local":true};
function pjLS(){try{var v=localStorage.getItem('wd_pj');return v?JSON.parse(v):JSON.parse(JSON.stringify(PJ_SEED))}catch(e){return null}}
function pjKeep(local){try{localStorage.setItem('wd_pj',JSON.stringify({list:PJ.list,flows:PJ.flows,local:!!local}))}catch(e){}}
function pjUse(r){PJ.list=(r.projects||r.list||[]).map(pjFixP);PJ.flows=r.flows||PJ.flows||pjDefFlows()}
function pjLoad(){if(pjSt==='loading')return;var L=pjLS();
  if(!PJ.flows){if(L)pjUse(L);else PJ.flows=pjDefFlows()}
  if(!hasGas()){pjSt='local';return}
  pjSt='loading';var rev=pjRev,lt=setTimeout(function(){if(pjSt==='loading'){pjSt='local';pjErr='後台 15 秒沒有回應';if(current()==='projects')pjRender()}},15000);
  try{google.script.run.withSuccessHandler(function(r){clearTimeout(lt);pjSt='ok';pjErr='';pjLoadAt=Date.now();if(pjRev!==rev){pjSave();return}
      var L2=pjLS(),add=[];
      if(L2&&L2.local){var have={};(r.projects||[]).forEach(function(p){have[p.id]=1});add=(L2.list||[]).filter(function(p){return !have[p.id]});if(!r.flows&&L2.flows)r.flows=L2.flows}
      pjUse(r);if(add.length){PJ.list=PJ.list.concat(add.map(pjFixP))}
      if(add.length||!r.flows){pjSave();if(add.length)toast('📁 這台裝置先存的 '+add.length+' 個專案已搬到試算表',false)}else pjKeep(false);
      if(current()==='projects'||current()==='calendar')pjRender()})
    .withFailureHandler(function(e){clearTimeout(lt);pjSt='local';pjErr=String(e&&e.message||e);if(current()==='projects')pjRender()}).getProjects()}catch(e){clearTimeout(lt);pjSt='desk';pjErr='';if(typeof deskInit==='function')deskInit();if(pjDeskRows)pjFromDesk(pjDeskRows,true);return}}
/* 12/11 the deployed backend has no getProjects: projects ride in the 待閱讀 tab as hidden rows (id「_pj:<id>」, JSON in 備註),
   saved with the same 3-way merge as to-dos (desk_sync.js), so phone and laptop share them without a new deployment */
var pjDeskRows=null,pjDirty=0,pjRaw={};
function pjIsRow(x){return x&&String(x.id).indexOf('_pj:')===0}
function pjRowBlank(id,t,note){return {id:id,t:t,url:'',site:'',cat:'',note:note,added:'',read:'',desc:'',at:''}}
function pjDeskMine(){var out=PJ.list.map(function(p){var j=JSON.stringify(p),r=pjRaw[p.id];
    return pjRowBlank('_pj:'+p.id,'📁 '+(p.n||'專案')+'（工作台的專案資料，請勿刪改）',r&&r.fix===j?r.raw:j)});
  var fj=JSON.stringify(PJ.flows),fr=pjRaw._flows;
  out.push(pjRowBlank('_pj:_flows','📁 專案流程設定（工作台的專案資料，請勿刪改）',fr&&fr.fix===fj?fr.raw:fj));return out}
function pjFromDesk(rows,force){pjDeskRows=rows;if(pjSt!=='desk')return;if(pjDirty&&!force)return;if(!force&&pjBusyInput())return;
  var list=[],flows=null;pjRaw={};
  rows.forEach(function(r){var d=null;try{d=JSON.parse(r.note||'null')}catch(e){d=null}if(!d)return;
    if(r.id==='_pj:_flows'){flows=d;pjRaw._flows={raw:r.note,fix:JSON.stringify(d)}}else{var f=pjFixP(d);list.push(f);pjRaw[f.id]={raw:r.note,fix:JSON.stringify(f)}}});
  var L=pjLS(),add=[];try{if(rows.length&&!localStorage.getItem('wd_pj'))L=null}catch(e){}   /* the built-in copy only fills an empty sheet; never brings a deleted project back */
  if(L&&L.local){var have={};list.forEach(function(p){have[p.id]=1});add=(L.list||[]).filter(function(p){return !have[p.id]}).map(pjFixP);if(!flows&&L.flows)flows=L.flows}
  PJ.list=list.concat(add);PJ.flows=flows||PJ.flows||pjDefFlows();
  if(add.length||!rows.length){pjSave();if(add.length)toast('📁 這台裝置先存的 '+add.length+' 個專案已存進試算表',false)}else pjKeep(false);
  if(current()==='projects'||current()==='calendar')pjRender()}
function pjSave(){pjRev++;PJ.flows.upd=PJ.flows.upd||'';pjKeep(pjSt!=='ok');if(pjSt==='desk'){pjDirty=1;if(typeof deskSave==='function')deskSave();return}if(pjSt!=='ok')return;clearTimeout(pjT);
  pjT=setTimeout(function(){var rev=pjRev,gone=pjGone.slice();
    google.script.run.withSuccessHandler(function(r){pjGone=pjGone.filter(function(g){return gone.indexOf(g)<0});if(r&&typeof r.calNote==='string'&&r.calNote)toast(r.calNote,false);if(pjRev===rev&&r){pjUse(r);pjKeep(false);if(current()==='projects'&&!pjBusyInput())pjRender()}})
      .withFailureHandler(function(e){toast('專案沒存到試算表：'+String(e&&e.message||e),false)})
      .saveProjects(JSON.stringify({projects:PJ.list,flows:PJ.flows,gone:gone}))},600)}
function pjBusyInput(){var a=document.activeElement;return !!(a&&page.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName))}
function pjTouch(p){if(p)p.upd=pjNow();pjSave()}
function pjFind(id){return PJ.list.filter(function(p){return p.id===id})[0]}
function pjFStep(fk){if(!fk||!PJ.flows)return null;var r=null;['co','me'].forEach(function(k){(PJ.flows[k]||[]).forEach(function(f){if(f.id===fk)r=f})});return r}
function pjVis(p){return p.st.map(function(x,i){return {x:x,i:i}}).filter(function(o){var f=pjFStep(o.x.fk);return !(f&&f.hide)})}
function pjStar(x){var f=pjFStep(x.fk);return !!(f&&f.star)}
function pjMD(d){var p=String(d||'').split('-');return p.length===3?(+p[1])+'/'+(+p[2]):''}
function pjDays(d){var a=parseD(d),t=parseD(isoD(TODAY));return Math.round((a-t)/864e5)}
function pjLeft(n){return n<0?'已過 '+(-n)+' 天':n===0?'今天':n===1?'明天':'還有 '+n+' 天'}
function pjNext(p){var v=pjVis(p);for(var j=0;j<v.length;j++){var o=v[j];if(o.i>=p.s&&!o.x.end&&o.x.d)return o}return null}
function pjDeliver(p){var v=pjVis(p);for(var j=0;j<v.length;j++)if(pjStar(v[j].x)&&v[j].x.d)return v[j];return null}
function pjMoney(v){v=+v||0;return v?v.toLocaleString('en-US'):''}
function pjStamp(iso){var d=new Date(iso);if(isNaN(d))return '';return (d.getMonth()+1)+'/'+d.getDate()+'（'+'日一二三四五六'[d.getDay()]+'）'+pad(d.getHours())+':'+pad(d.getMinutes())}
function pjHost(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}}
function pjTodos(p){return TD.filter(function(t){return t.src==='pj:'+p.id})}
function pjOpenTd(p){return pjTodos(p).filter(function(t){return !t.done}).length}
function pjSnap(p){return JSON.parse(JSON.stringify(p))}
function pjToastU(msg,fn){pjUndoFn=fn;toast(msg,false,fn?'<button type="button" data-pjundo>復原</button>':'')}
function pjRender(fsel){var dr=document.querySelector('.pj-drawer'),st=dr?dr.scrollTop:0;render();dr=document.querySelector('.pj-drawer');if(dr)dr.scrollTop=st;
  if(fsel){var f=document.querySelector(fsel);if(f){f.focus();if(f.select&&/新/.test(f.value))f.select()}}}
function pjPhone(){return innerWidth<721}

/* ----- the page ----- */
function pjStepsHTML(p){var d0=isoD(TODAY);
  return '<div class="pj-steps dt">'+pjVis(p).map(function(o){var x=o.x,i=o.i,warn=x.d&&i>=p.s&&!x.end&&x.d<=isoD(addDays(TODAY,3));
    return '<span class="pj-st'+(i<p.s?' past':i===p.s?' now':'')+'"><button type="button" class="pj-stb" data-pjstep="'+p.id+'|'+i+'" aria-label="進度改成「'+esc(x.n)+'」"><u></u><b>'+esc(x.n)+'</b></button>'+
      '<label class="pj-sdl"><em class="'+(warn?'warn':'')+(x.d?'':' pj-nod')+'">'+(x.d?pjMD(x.d):'＋日期')+'</em><input type="date" data-pjsd="'+p.id+'|'+i+'" value="'+esc(x.d||'')+'" aria-label="'+esc(x.n)+' 的日期"></label></span>'}).join('')+'</div>'}
function pjCard(p){var nt=pjOpenTd(p),bits=[],v=pjVis(p),ix=0,cur=null;
  v.forEach(function(o,k){if(o.i===p.s){ix=k;cur=o.x}});if(!cur&&v.length){cur=v[0].x}
  if(nt)bits.push('待辦 <b>'+nt+'</b>');if(p.brief)bits.push('📝 Brief');if(p.links.length)bits.push('🔗 '+p.links.length);if(p.files.length)bits.push('📁 '+p.files.length);if(p.msg.length)bits.push('💬 '+p.msg.length);
  if(+p.bud)bits.push('💰 '+pjMoney(p.bud)+' <i class="pj-paid'+(p.paid?' y':'')+'">'+(p.paid?'已收':'未收')+'</i>');
  var dv=pjDeliver(p),nx=pjNext(p),due='';
  if(p.done)due='<span class="pj2-due ok">✓ '+pjMD(p.done)+' 完成</span>';
  else if(dv&&dv.i>=p.s){var n=pjDays(dv.x.d);due='<span class="pj2-due'+(n<=3?' warn':'')+'">★ '+pjMD(dv.x.d)+' 交付・'+pjLeft(n)+'</span>'}
  else if(nx){var n2=pjDays(nx.x.d);due='<span class="pj2-due'+(n2<=3?' warn':'')+'">'+pjMD(nx.x.d)+(nx.i===p.s?' 到期':' '+esc(nx.x.n))+'・'+pjLeft(n2)+'</span>'}
  var bar='<div class="pj2-bar" style="--n:'+v.length+'">'+v.map(function(o){var x=o.x,i=o.i;
    return '<button type="button" class="pj2-seg'+(i<p.s?' past':i===p.s?' now':'')+'" data-pjstep="'+p.id+'|'+i+'" aria-label="進度改成「'+esc(x.n)+'」"><i></i><span>'+esc(x.n)+'</span>'+(x.d&&i>=p.s&&!x.end?'<small>'+pjMD(x.d)+'</small>':'')+'</button>'}).join('')+'</div>';
  return '<article class="pj-c pj2'+(pjOpen===p.id&&!pjPhone()?' sel':'')+'" data-pjo="'+p.id+'" tabindex="0">'+
    '<div class="pj2-top"><b class="pj2-nm">'+esc(p.n||'（未命名）')+'</b>'+(p.cl?'<span class="pj2-cl">'+esc(p.cl)+'</span>':'')+due+'</div>'+
    (p.what?'<div class="pj2-wh">'+esc(p.what)+'</div>':'')+bar+
    (cur?'<div class="pj2-cur"><span>第 '+(ix+1)+'/'+v.length+' 步　</span><b>'+esc(cur.n)+'</b></div>':'')+
    (bits.length?'<div class="pj2-ft">'+bits.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>':'')+'</article>'}
function pjTyChips(attr){return '<div class="pj-typs" role="group" aria-label="選類型">'+PJ_TY.map(function(t){return '<button type="button" '+attr+t[0]+'">'+t[0]+' '+t[1]+'</button>'}).join('')+'</div>'}
function pjTyName(e){var t=PJ_TY.filter(function(x){return x[0]===e})[0];return t?t[1]:''}
function pjFlowHTML(){var F=PJ.flows[pjFlowK]||[];
  return '<section class="pj-flowp"><div class="pj-fph"><div><b>⚙ 流程設定</b><small>新專案會先帶這一組步驟；每個專案點進去還能再改</small></div><button type="button" class="btn primary" data-pjflow>完成</button></div>'+
    '<div class="homeseg pj-fpt" role="group" aria-label="哪一種流程">'+[['co','🏢 公司流程'],['me','🙋 個人流程']].map(function(k){return '<button type="button" data-pjfk="'+k[0]+'" aria-pressed="'+(pjFlowK===k[0])+'">'+k[1]+'</button>'}).join('')+'</div>'+
    F.map(function(f,i){return '<div class="pj-fr'+(f.hide?' off':'')+'"><span class="pj-frn">'+(i+1)+'</span><input class="pj-fri" data-pjfn="'+i+'" value="'+esc(f.n)+'" aria-label="第 '+(i+1)+' 步名稱">'+
      '<span class="pj-frmv"><button type="button" data-pjfmv="'+i+'|-1"'+(i?'':' disabled')+' aria-label="往上">↑</button><button type="button" data-pjfmv="'+i+'|1"'+(i<F.length-1?'':' disabled')+' aria-label="往下">↓</button><button type="button" class="x" data-pjfdel="'+i+'" aria-label="刪除這一步">✕</button></span>'+
      '<div class="pj-fro"><button type="button" class="pj-sel" data-pjfty="'+i+'" aria-expanded="'+(pjTyPick==='f'+i)+'">'+f.ty+' '+(pjTyName(f.ty)||'類型')+' ▾</button><button type="button" class="pj-tog'+(f.hide?'':' on')+'" data-pjfhide="'+i+'">'+(f.hide?'已隱藏・點一下顯示':'顯示中')+'</button>'+
      '<button type="button" class="pj-star'+(f.star?' on':'')+'" data-pjfstar="'+i+'">'+(f.star?'★ 交付日':'設為交付日')+'</button></div>'+(pjTyPick==='f'+i?'<div class="pj-fro">'+pjTyChips('data-pjftyset="'+i+'|')+'</div>':'')+'</div>'}).join('')+
    '<button type="button" class="pj-tladd pj-fadd" data-pjfadd>＋ 新增步驟</button><div class="pj-fend">✓ 結案（固定在最後）</div>'+
    '<p class="pj-hint2">類型＝這一步在行程日曆上的圖示・隱藏＝每個專案都先不顯示這一步（已填的日期保留）・★ 交付日＝卡片上顯示這天和倒數</p></section>'}
function pjDetail(p){var id=p.id,ph=pjPhone(),v=pjVis(p),nx=pjNext(p),tds=pjTodos(p).slice().sort(function(a,b){return (a.done?1:0)-(b.done?1:0)});
  var sec=function(ico,t,n,body){return '<section class="pj-sec"><div class="pj-sh"><span>'+ico+' '+t+(n!==''?' <small>'+n+'</small>':'')+'</span></div>'+body+'</section>'};
  var tl='<div class="pj-tl">'+v.map(function(o,j){var x=o.x,i=o.i,warn=x.d&&i>=p.s&&!x.end&&x.d<=isoD(addDays(TODAY,3));
      return '<div class="pj-tli'+(i<p.s?' past':i===p.s?' now':'')+'"><div class="pj-tlh"><button type="button" class="pj-tlc" data-pjset="'+i+'" aria-label="進度改成「'+esc(x.n)+'」">'+(i<p.s?'✓':j+1)+'</button>'+
        (x.end?'<span class="pj-tlty">✓</span><span class="pj-tln pj-tlend">'+esc(x.n)+'</span>':'<button type="button" class="pj-tlty" data-pjty="'+i+'" aria-label="換類型">'+x.ty+'</button><textarea class="pj-tln" data-pjsn="'+i+'" rows="2" aria-label="步驟名稱">'+esc(x.n)+'</textarea>')+'</div>'+
        '<label class="pj-tld'+(warn?' warn':'')+'">📅 '+(x.d?x.d.replace(/-/g,'/')+(pjStar(x)?' ★':''):'<span class="pj-tl0">選日期</span>')+'<input type="date" data-pjsd="'+id+'|'+i+'" value="'+esc(x.d||'')+'" aria-label="'+esc(x.n)+' 的日期"></label>'+
        (x.end?'':'<span class="pj-tlmv"><button type="button" data-pjmv="'+i+'|-1"'+(j?'':' disabled')+' aria-label="往前">‹</button><button type="button" data-pjmv="'+i+'|1"'+(j<v.length-2?'':' disabled')+' aria-label="往後">›</button><button type="button" class="x" data-pjsdel="'+i+'" aria-label="刪除這一步">✕</button></span>')+(i===p.s?'<div class="pj-tlnow2">進行中</div>':'')+(pjTyPick===i?pjTyChips('data-pjtyset="'+i+'|'):'')+'</div>'}).join('')+'<button type="button" class="pj-tladd" data-pjsadd>＋ 新增步驟</button></div>'+
    '<p class="pj-hint2">點名稱直接改・點日期改日期（會出現在行程日曆）・‹ › 換順序・點圓圈標記做到哪一步</p>';
  var nxH=nx?'<b class="'+(pjDays(nx.x.d)<=3?'warn':'')+'">'+pjMD(nx.x.d)+(nx.i===p.s?'':' '+esc(nx.x.n))+'</b><span>'+pjLeft(pjDays(nx.x.d))+'</span>':'<b class="pj-tl0">—</b><span>在期程填日期就會出現</span>';
  return '<div class="pj-d">'+(ph?'<button type="button" class="pj-back" data-pjclose>‹ 專案管理</button>':'<div class="pj-dtop"><span>專案資料夾</span><button type="button" class="pj-x" data-pjclose aria-label="關閉">×</button></div>')+
    '<div class="pj-dh"><h2>'+esc(p.n||'（未命名）')+'</h2><button type="button" class="pj-kind" data-pjkind aria-label="換成'+(p.k==='co'?'個人':'公司')+'">'+(p.k==='co'?'🏢 公司':'🙋 個人')+' ⇄</button><button type="button" class="pj-copy" data-pjcopy="'+p.id+'" aria-label="複製「'+esc(p.n)+'」成新專案">複製成新專案</button></div>'+
    '<div class="pj-fields"><label><small>客戶</small><input data-pjf="cl" value="'+esc(p.cl||'')+'" placeholder="例如：A 品牌"></label><label><small>專案名稱</small><input data-pjf="n" value="'+esc(p.n||'')+'"></label>'+
      '<label class="w"><small>合作內容</small><input data-pjf="what" value="'+esc(p.what||'')+'" placeholder="例如：IG 貼文＋限動"></label></div>'+
    sec('🗓','執行期程',(v.length)+' 步',tl)+
    '<div class="pj-facts"><div><small>下個期限</small>'+nxH+'</div><div><small>預算</small><label class="pj-budl">$ <input data-pjf="bud" inputmode="numeric" value="'+(+p.bud?pjMoney(p.bud):'')+'" placeholder="0" aria-label="預算"></label>'+
      (+p.bud?'<button type="button" class="pj-pay'+(p.paid?' y':'')+'" data-pjpaid>'+(p.paid?'✓ 已收':'未收・點一下改已收')+'</button>':'')+'</div></div>'+
    sec('📝','Brief／重點筆記','','<textarea class="pj-brief" data-pjf="brief" rows="5" placeholder="對方要求、重點、禁忌…">'+esc(p.brief||'')+'</textarea>')+
    pjMore(p,sec,tds)+
    '<div class="pj-end"><button type="button" class="btn" data-pjdone>'+(p.done?'移回進行中':'✓ 標記完成')+'</button><button type="button" class="btn pj-rm" data-pjdel>刪除專案</button></div></div>'}
/* 12/19 待辦・連結・檔案・訊息 shared by the personal folder and the company folder (pjc.js) */
function pjMore(p,sec,tds){var id=p.id;
  return sec('✅','待辦',tds.length?(tds.filter(function(t){return !t.done}).length+' / '+tds.length):'','<ul class="pj-ul">'+tds.map(function(t){return '<li class="'+(t.done?'done':'')+'"><button type="button" class="pj-box'+(t.done?' on':'')+'" data-pjtd="'+esc(t.id)+'" aria-label="'+(t.done?'改回沒做':'完成')+'：'+esc(t.t)+'"></button><span class="pj-tt">'+esc(t.t)+'</span></li>'}).join('')+'</ul>'+
      '<div class="pj-in"><input data-pjtdin placeholder="新增待辦（也會出現在待辦清單）"><button type="button" class="pj-btn" data-pjtdadd>加入</button></div>')+
    sec('🔗','連結',p.links.length||'','<ul class="pj-ul pj-files">'+p.links.map(function(l,i){return '<li><span class="pj-fi">🔗</span><a class="pj-fn" href="'+esc(l.u)+'" target="_blank" rel="noopener"><b>'+esc(l.n)+'</b><small>'+esc(pjHost(l.u))+'</small></a><button type="button" class="pj-del" data-pjldel="'+i+'" aria-label="刪除連結">✕</button></li>'}).join('')+'</ul>'+
      '<div class="pj-in pj-in2"><input data-pjln placeholder="名稱"><input data-pjlu placeholder="貼上網址" inputmode="url"><button type="button" class="pj-btn" data-pjladd>加入</button></div>')+
    sec('📁','檔案',p.files.length||'','<ul class="pj-ul pj-files">'+p.files.map(function(f,i){var ext=(String(f.n).split('.').pop()||'').toUpperCase().slice(0,4);return '<li><span class="pj-fi pj-ft">'+esc(ext||'檔')+'</span><a class="pj-fn" href="'+esc(f.u)+'" target="_blank" rel="noopener"><b>'+esc(f.n)+'</b><small>'+pjMD(f.at)+(f.sz?' · '+(f.sz>1048576?(f.sz/1048576).toFixed(1)+' MB':Math.max(1,Math.round(f.sz/1024))+' KB'):'')+'</small></a><button type="button" class="pj-del" data-pjfldel="'+i+'" aria-label="從專案移除（雲端硬碟的檔案保留）">✕</button></li>'}).join('')+'</ul>'+
      '<button type="button" class="pj-up" data-pjup'+(pjUp[id]?' disabled':'')+'>'+(pjUp[id]?'上傳中：'+esc(pjUp[id])+'…':'＋ 上傳檔案（PDF／PPT／圖片）')+'</button><p class="pj-upn">存到你的 Google 雲端硬碟「Wen\'s 工作台 · 專案檔案」，手機、電腦都打得開</p>')+
    sec('💬','訊息',p.msg.length||'','<div class="pj-in"><input data-pjmin placeholder="記一則訊息（自動記下日期時間）"><button type="button" class="pj-btn" data-pjmadd>記下</button></div><ul class="pj-msg">'+
      p.msg.map(function(m,i){return '<li><small>'+pjStamp(m.at)+'</small><button type="button" class="pj-del" data-pjmdel="'+i+'" aria-label="刪除訊息">✕</button><p>'+esc(m.t)+'</p></li>'}).join('')+'</ul>')}
function pjPage(){if(!pjSt||(pjSt==='ok'&&Date.now()-pjLoadAt>60000&&!pjBusyInput()))pjLoad();
  var gas=hasGas(),all=PJ.list,inK=all.filter(function(p){return p.k===pjK}),act=inK.filter(function(p){return !p.done}),dn=inK.filter(function(p){return p.done}),
    open=pjOpen&&pjFind(pjOpen);
  if(open&&pjPhone())return pjDetail(open);
  var cnt=function(k){return all.filter(function(p){return p.k===k&&!p.done}).length};
  var h='<header class="ph"><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">💼</span>專案管理</h1></div><button class="btn primary" type="button" data-pjnew>＋ 新增專案</button></div></header>';
  if(gas&&pjSt==='local')h+='<div class="card note pj-warn"><span aria-hidden="true">⚠️</span><span>'+(pjErr==='OLD'?'<b>這個網址的後台還是舊版</b>，專案先存在這台裝置，還沒進試算表。<br>到 Apps Script：部署 › 管理部署作業 › ✏️ 編輯 › 版本選「新版本」› 部署，再重開這頁。':'<b>讀不到試算表的專案</b>：'+esc(pjErr.slice(0,120))+'<br>專案先存在這台裝置，沒有不見。')+'</span></div>';
  h+='<div class="pj-bar"><div class="homeseg" role="group" aria-label="公司或個人">'+[['co','🏢 公司'],['me','🙋 個人']].map(function(k){return '<button type="button" data-pjk="'+k[0]+'" aria-pressed="'+(pjK===k[0])+'">'+k[1]+' <i>'+cnt(k[0])+'</i></button>'}).join('')+'</div>'+
    '<div class="pj-f"><button type="button" data-pjfil="0" aria-pressed="'+!pjShowDone+'">進行中 '+act.length+'</button><button type="button" data-pjfil="1" aria-pressed="'+pjShowDone+'">已完成 '+dn.length+'</button><button type="button" class="pj-flow pj2-gear" data-pjflow aria-pressed="'+pjFlow+'">⚙ 設定流程</button></div></div>';
  if(pjFlow)h+=pjFlowHTML();
  var L=pjShowDone?dn:act;
  if(gas&&(pjSt==='loading'||(pjSt==='desk'&&!pjDeskRows))&&!all.length)h+='<div class="card note">讀取專案中…</div>';
  else if(!L.length)h+='<div class="pj-empty">'+(pjShowDone?'還沒有完成的'+(pjK==='co'?'公司':'個人')+'專案。':'還沒有'+(pjK==='co'?'公司':'個人')+'專案，按「＋ 新增專案」開始。')+'</div>';
  else h+='<div class="pj-list">'+L.map(pjCard).join('')+'</div>';
  if(open)h+='<div class="pj-dim" data-pjclose></div><aside class="pj-drawer" aria-label="專案資料夾">'+pjDetail(open)+'</aside>';
  return h}
PAGES.projects=pjPage;
NAV1.forEach(function(x){if(x[0]==='projects')x[1]='專案管理'});EMO['專案管理']='💼';
(function(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,L=[];while(n=w.nextNode())if(n.nodeValue.indexOf('案件進度')>=0)L.push(n);L.forEach(function(t){t.nodeValue=t.nodeValue.replace(/案件進度/g,'專案管理')});
  document.querySelectorAll('[aria-label*="案件進度"],[title*="案件進度"]').forEach(function(x){['aria-label','title'].forEach(function(a){var v=x.getAttribute(a);if(v)x.setAttribute(a,v.replace(/案件進度/g,'專案管理'))})})})();

/* ----- actions ----- */
function pjNew(){var F=(PJ.flows||pjDefFlows())[pjK]||[];
  var p=pjFixP({id:pjId('p'),k:pjK,n:'新專案',cl:'',what:'',s:0,bud:'',paid:0,brief:'',st:F.filter(function(f){return !f.hide}).map(function(f){return {id:pjId('s'),fk:f.id,n:f.n,ty:f.ty,d:''}}),created:isoD(TODAY)});
  PJ.list.unshift(p);pjShowDone=false;pjOpenP(p.id);pjTouch(p);pjRender('[data-pjf="n"]')}
function pjOpenP(id){if(pjPhone()&&!pjOpen)pjListY=scrollY;pjOpen=id;pjTyPick=null;if(pjPhone())scrollTo(0,0)}
function pjClose(){var was=pjOpen;pjOpen=null;pjTyPick=null;render();if(pjPhone())scrollTo(0,pjListY);var c=was&&page.querySelector('[data-pjo="'+was+'"]');if(c&&document.documentElement.classList.contains('kbd'))c.focus()}
function pjSetStep(p,i){if(p.s===i)return;var was=pjSnap(p),x=p.st[i];if(!x)return;
  if(x.end){p.s=i;p.done=isoD(TODAY);pjTouch(p);render();pjToastU('「'+p.n+'」結案，移到已完成',function(){pjRestore(was)});return}
  p.s=i;pjTouch(p);pjRender();pjToastU('「'+p.n+'」進度改成「'+x.n+'」',function(){pjRestore(was)})}
function pjRestore(snap){var i=PJ.list.map(function(p){return p.id}).indexOf(snap.id);snap.upd=pjNow();if(i>=0)PJ.list[i]=snap;else PJ.list.unshift(snap);pjGone=pjGone.filter(function(g){return g!==snap.id});pjSave();pjRender()}
function pjUrl(u){u=String(u||'').trim();if(!u)return '';if(!/^[a-z]+:\/\//i.test(u))u='https://'+u;return u}
function pjUpload(p){if(!hasGas()){toast('預覽版不能上傳，正式網頁才可以',false);return}
  var inp=document.createElement('input');inp.type='file';inp.accept='.pdf,.ppt,.pptx,.key,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,image/*';
  inp.onchange=function(){var f=inp.files&&inp.files[0];if(!f)return;if(f.size>20*1048576){toast('檔案超過 20 MB，請先放雲端硬碟再用「連結」貼網址',false);return}
    pjUp[p.id]=f.name;pjRender();var rd=new FileReader();
    rd.onload=function(){google.script.run.withSuccessHandler(function(r){delete pjUp[p.id];p.files.unshift({n:r.name,u:r.url,id:r.id,sz:r.size||f.size,at:isoD(TODAY)});pjTouch(p);pjRender();toast('📁 已上傳：'+r.name,false)})
      .withFailureHandler(function(e){delete pjUp[p.id];pjRender();var m=String(e&&e.message||e);toast(/not found|找不到/i.test(m)?'要先貼上新的 Code.gs 並部署，才能上傳檔案':'上傳沒成功：'+m,false)})
      .uploadProjectFile(rd.result,f.name,p.n)};
    rd.onerror=function(){delete pjUp[p.id];pjRender();toast('讀不到這個檔案',false)};rd.readAsDataURL(f)};
  inp.click()}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-pjundo]');
  if(t){if(pjUndoFn){var f=pjUndoFn;pjUndoFn=null;f()}if(typeof toastEl!=='undefined'&&toastEl)toastEl.hidden=true;return}
  if(current()!=='projects')return;
  var b=e.target.closest('button,[data-pjo],.pj-dim,label.pj-sdl,label.pj-tld');if(!b||!page.contains(b))return;var d=b.dataset,p=pjOpen&&pjFind(pjOpen);
  if(b.matches('label.pj-sdl,label.pj-tld')){var di=b.querySelector('input[type=date]');if(di&&di.showPicker&&e.target!==di){try{di.showPicker();e.preventDefault()}catch(x){}}return}
  if(d.pjnew!==undefined){pjNew();return}
  if(d.pjk){pjK=d.pjk;try{localStorage.setItem('pjK',pjK)}catch(x){}pjFlowK=pjK;render();return}
  if(d.pjfil){pjShowDone=d.pjfil==='1';render();return}
  if(d.pjflow!==undefined){pjFlow=!pjFlow;pjFlowK=pjK;pjTyPick=null;render();return}
  if(d.pjfk){pjFlowK=d.pjfk;pjTyPick=null;render();return}
  var F=PJ.flows&&PJ.flows[pjFlowK],fi;
  if(d.pjfmv){var a=d.pjfmv.split('|'),i=+a[0],j=i+(+a[1]);if(F[j]){var tmp=F[i];F[i]=F[j];F[j]=tmp;PJ.flows.upd=pjNow();pjSave();pjRender('[data-pjfmv="'+j+'|'+a[1]+'"]')}return}
  if(d.pjfdel){fi=+d.pjfdel;var gone=F.splice(fi,1)[0];PJ.flows.upd=pjNow();pjSave();pjRender();pjToastU('流程刪掉「'+gone.n+'」（已經在用的專案不受影響）',function(){F.splice(fi,0,gone);PJ.flows.upd=pjNow();pjSave();pjRender()});return}
  if(d.pjfty){pjTyPick=pjTyPick==='f'+d.pjfty?null:'f'+d.pjfty;render();return}
  if(d.pjftyset){var a2=d.pjftyset.split('|');F[+a2[0]].ty=a2[1];pjTyPick=null;PJ.flows.upd=pjNow();pjSave();render();return}
  if(d.pjfhide){fi=+d.pjfhide;F[fi].hide=!F[fi].hide;PJ.flows.upd=pjNow();pjSave();render();return}
  if(d.pjfstar){fi=+d.pjfstar;var on=!F[fi].star;F.forEach(function(f){f.star=0});F[fi].star=on?1:0;PJ.flows.upd=pjNow();pjSave();render();return}
  if(d.pjfadd!==undefined){F.push({id:pjId('f'),n:'新步驟',ty:'➰'});PJ.flows.upd=pjNow();pjSave();pjRender('[data-pjfn="'+(F.length-1)+'"]');return}
  if(d.pjstep){var s=d.pjstep.split('|');pjSetStep(pjFind(s[0]),+s[1]);return}
  if(d.pjcopy){var src=pjFind(d.pjcopy),c=pjSnap(src);c.id=pjId('p');c.n=src.n+'（複製）';c.s=0;c.done='';c.msg=[];c.files=[];c.st.forEach(function(x){if(!x.end)x.id=pjId('s');x.d=''});c.created=isoD(TODAY);
    PJ.list.splice(PJ.list.indexOf(src)+1,0,c);pjTouch(c);pjOpenP(c.id);pjRender('[data-pjf="n"]');toast('已複製成「'+c.n+'」（日期、訊息、檔案沒有帶過來）',false);return}
  if(d.pjclose!==undefined){pjClose();return}
  if(d.pjo){if(e.target.closest('input,a'))return;pjOpenP(d.pjo);render();var x0=document.querySelector('.pj-drawer .pj-x');if(x0&&document.documentElement.classList.contains('kbd'))x0.focus();return}
  if(!p)return;
  if(d.pjkind!==undefined){p.k=p.k==='co'?'me':'co';pjK=p.k;pjTouch(p);pjRender();return}
  if(d.pjset){pjSetStep(p,+d.pjset);return}
  if(d.pjty){var ti=+d.pjty;pjTyPick=pjTyPick===ti?null:ti;pjRender();return}
  if(d.pjtyset){var a3=d.pjtyset.split('|');p.st[+a3[0]].ty=a3[1];pjTyPick=null;pjTouch(p);pjRender();return}
  if(d.pjmv){var m=d.pjmv.split('|'),i1=+m[0],dir=+m[1],v=pjVis(p),pos=v.map(function(o){return o.i}).indexOf(i1),o2=v[pos+dir];
    if(!o2||o2.x.end)return;var i2=o2.i,t1=p.st[i1];p.st[i1]=p.st[i2];p.st[i2]=t1;if(p.s===i1)p.s=i2;else if(p.s===i2)p.s=i1;pjTouch(p);pjRender('[data-pjmv="'+i2+'|'+dir+'"]');return}
  if(d.pjsdel){var k=+d.pjsdel,was=pjSnap(p),gone2=p.st.splice(k,1)[0];if(p.s>k)p.s--;if(p.s>=p.st.length)p.s=p.st.length-1;pjTouch(p);pjRender();pjToastU('刪掉步驟「'+gone2.n+'」',function(){pjRestore(was)});return}
  if(d.pjsadd!==undefined){var at=p.st.length-1;p.st.splice(at,0,{id:pjId('s'),fk:'',n:'新步驟',ty:'➰',d:''});if(p.s>=at)p.s++;pjTouch(p);pjRender('[data-pjsn="'+at+'"]');return}
  if(d.pjpaid!==undefined){p.paid=p.paid?0:1;pjTouch(p);pjRender();return}
  if(d.pjtd){var td=TD.filter(function(x){return x.id===d.pjtd})[0];if(!td)return;td.done=td.done?'':isoD(TODAY);if(td.done)td.at=pjNow();deskSave();pjRender();return}
  if(d.pjtdadd!==undefined){pjAddTodo(p);return}
  if(d.pjladd!==undefined){pjAddLink(p);return}
  if(d.pjldel){var li=+d.pjldel,lk=p.links.splice(li,1)[0];pjTouch(p);pjRender();pjToastU('刪掉連結「'+lk.n+'」',function(){p.links.splice(li,0,lk);pjTouch(p);pjRender()});return}
  if(d.pjfldel){var fj=+d.pjfldel,fl=p.files.splice(fj,1)[0];pjTouch(p);pjRender();pjToastU('從專案移除「'+fl.n+'」（雲端硬碟的檔案還在）',function(){p.files.splice(fj,0,fl);pjTouch(p);pjRender()});return}
  if(d.pjup!==undefined){pjUpload(p);return}
  if(d.pjmadd!==undefined){pjAddMsg(p);return}
  if(d.pjmdel){var mi=+d.pjmdel,mg=p.msg.splice(mi,1)[0];pjTouch(p);pjRender();pjToastU('刪掉一則訊息',function(){p.msg.splice(mi,0,mg);pjTouch(p);pjRender()});return}
  if(d.pjdone!==undefined){var w2=pjSnap(p);if(p.done){p.done='';if(p.st[p.s]&&p.st[p.s].end)p.s=Math.max(0,p.st.length-2)}else{p.done=isoD(TODAY);p.s=p.st.length-1}
    pjTouch(p);var dn=!!p.done;pjOpen=null;render();if(pjPhone())scrollTo(0,pjListY);pjToastU(dn?'「'+p.n+'」完成，移到已完成':'「'+p.n+'」移回進行中',function(){pjRestore(w2)});return}
  if(d.pjdel!==undefined){var w3=pjSnap(p),tds=pjTodos(p);PJ.list=PJ.list.filter(function(x){return x!==p});pjGone.push(p.id);
    TD=TD.filter(function(x){return tds.indexOf(x)<0});if(tds.length)deskSave();pjSave();pjOpen=null;render();if(pjPhone())scrollTo(0,pjListY);
    pjToastU('刪掉專案「'+p.n+'」',function(){TD=TD.concat(tds);if(tds.length)deskSave();pjRestore(w3)});return}
});
function pjAddTodo(p){var inp=page.querySelector('[data-pjtdin]'),v=inp&&inp.value.trim();if(!v){if(inp)inp.focus();return}
  TD.push({id:'t'+Date.now().toString(36),t:v,due:'',cat:'專案',src:'pj:'+p.id,sub:'📁 '+p.n});deskSave();pjRender('[data-pjtdin]')}
function pjAddLink(p){var n=page.querySelector('[data-pjln]'),u=page.querySelector('[data-pjlu]'),url=pjUrl(u&&u.value);
  if(!url){if(u)u.focus();return}p.links.push({n:(n&&n.value.trim())||pjHost(url)||url,u:url});pjTouch(p);pjRender('[data-pjln]')}
function pjAddMsg(p){var inp=page.querySelector('[data-pjmin]'),v=inp&&inp.value.trim();if(!v){if(inp)inp.focus();return}
  p.msg.unshift({at:pjNow(),t:v});pjTouch(p);pjRender('[data-pjmin]')}
document.addEventListener('keydown',function(e){if(current()!=='projects')return;var t=e.target,p=pjOpen&&pjFind(pjOpen);
  if(e.key==='Escape'){if(pjTyPick!==null){pjTyPick=null;render();return}if(pjOpen){pjClose();return}}
  if(e.key==='Enter'&&!e.isComposing&&t.dataset){if(t.dataset.pjo&&t===document.activeElement&&t.matches('.pj-c')){pjOpenP(t.dataset.pjo);render();return}
    if(!p)return;if(t.dataset.pjtdin!==undefined){e.preventDefault();pjAddTodo(p)}else if(t.dataset.pjlu!==undefined||t.dataset.pjln!==undefined){e.preventDefault();pjAddLink(p)}else if(t.dataset.pjmin!==undefined){e.preventDefault();pjAddMsg(p)}
    else if(t.matches('.pj-fields input,.pj-tln,.pj-fri,.pj-budl input')){e.preventDefault();t.blur()}}});
document.addEventListener('input',function(e){if(current()!=='projects')return;var t=e.target,d=t.dataset,p=pjOpen&&pjFind(pjOpen);
  if(d.pjfn!==undefined){var F=PJ.flows[pjFlowK];if(F[+d.pjfn]){F[+d.pjfn].n=t.value.trim().slice(0,12)||'步驟';PJ.flows.upd=pjNow();pjSave()}return}
  if(!p)return;
  if(d.pjf){var f=d.pjf,v=t.value;if(f==='bud'){v=v.replace(/[^\d]/g,'');p.bud=v?+v:''}else p[f]=f==='brief'?v:v.trim();pjTouch(p);
    if(f==='n'){var h2=document.querySelector('.pj-dh h2');if(h2)h2.textContent=v.trim()||'（未命名）'}return}
  if(d.pjsn!==undefined){var x=p.st[+d.pjsn];if(x){x.n=t.value.trim().slice(0,12)||'步驟';pjTouch(p)}}});
document.addEventListener('change',function(e){if(current()!=='projects')return;var t=e.target,d=t.dataset;
  if(d.pjsd){var a=d.pjsd.split('|'),p=pjFind(a[0]),x=p&&p.st[+a[1]];if(!x)return;x.d=t.value||'';pjTouch(p);pjRender();return}
  var p2=pjOpen&&pjFind(pjOpen);if(!p2)return;
  if(d.pjf==='n'){TD.forEach(function(x){if(x.src==='pj:'+p2.id)x.sub='📁 '+p2.n});deskSave()}
  if(d.pjf==='bud'&&+p2.bud)t.value=pjMoney(p2.bud)});

/* ----- 行程日曆: dated steps as the tickable group 📁 專案 ----- */
function pjCalAdd(r){if(!r||!r.events)return r;r.events=r.events.filter(function(e){return e.k!=='pj'&&!/^📁 /.test(e.t||'')});var any=0;
  PJ.list.forEach(function(p){if(p.done)return;pjVis(p).forEach(function(o){var x=o.x;if(!x.d)return;any=1;
    r.events.push({t:(x.end?'✓':x.ty)+' '+p.n+' · '+x.n+(pjStar(x)?' ★':''),s:x.d+'T00:00',e:x.d+'T23:59',all:true,k:'pj'})})});
  r.cals=(r.cals||[]).filter(function(c){return c.k!=='pj'});if(any)r.cals.push({k:'pj',label:'📁 專案',id:'pj',w:0,color:'#6d5fd8'});return r}
var _pjCalSample=calSample;calSample=function(){return pjCalAdd(_pjCalSample())};
var _pjCalPage=calPage;calPage=function(){if(!pjSt)pjLoad();var y=calY,m=calM;if(calView==='week'){y=calWk.getFullYear();m=calWk.getMonth()+1}
  if(hasGas())pjCalAdd(calCache[y+'-'+m]);return _pjCalPage()};
PAGES.calendar=calPage;
/* 12/11: step-name boxes grow to fit the whole name */
function pjFitTa(){[].forEach.call(document.querySelectorAll('textarea.pj-tln'),function(t){t.style.height='auto';t.style.height=t.scrollHeight+'px'})}
var _pjRender2=pjRender;pjRender=function(){var r=_pjRender2.apply(this,arguments);pjFitTa();return r};
document.addEventListener('input',function(e){if(e.target&&e.target.matches&&e.target.matches('textarea.pj-tln'))pjFitTa()});
(function(){var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;if(document.querySelector('textarea.pj-tln'))pjFitTa()})}).observe(document.body,{childList:true,subtree:true})})();
