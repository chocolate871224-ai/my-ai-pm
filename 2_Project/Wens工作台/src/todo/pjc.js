/* ---------- 12/19 公司專案 = 音響業務流程 (mockup _pjflow v4, she said 「先上線」 12/19) ----------
   - stage tabs # 洽談中 / # 執行中 / # 結案中 (p.ph); 建立專案 asks which stage; the folder has the same stage switch
   - 洽談中: one row per project with its 目前狀況 (✏️ edit in place)
   - 執行中 card: Soundvision 進度 / 器材清單（Rider）確認進度 / 進場前 x/6
   - 12/19 folder v2 (mockup _pjlog): label + small hint, soft status box, one fine dashed divider, faint ＋ rows, Rider track 收件→定版
   - folder: facts (✏️ edit, 演出 is a date range), Soundvision (step track you can tap, version −/+, 主辦回覆 ✓核可 ✕退回 box,
     記一筆), Rider round trips (記一筆 + 目前狀態), 補充提醒, 進場前 6 checks, 結案流程 6 checks + 含稅承接金額, 備註, 待辦/連結/檔案/訊息
   - no ⚙ 流程, no step dates, no 預算 for company projects; the calendar gets 進場日 + every 演出 day (kept in p.st so the
     backend calendar sync works unchanged); the old steps are kept in p.oldSt
   - every change: 復原 toast; the page keeps its scroll position; personal projects are untouched (pj.js) */
var PC_STAGES=[['pend','洽談中','p'],['run','執行中','r'],['close','結案中','d']],PC_NAME={pend:'洽談中',run:'執行中',close:'結案中'};
var PC_SV=['3D 建模','音場模擬','主辦確認','修改','核可','平面圖'],PC_SVNOW={0:'3D 建模中',1:'音場模擬中',2:'主辦確認中',3:'修改中'};
var PC_RD=['收件','調整','送審','核可','定版'],PC_RDNOW=['收件','調整中','送審中','已核可','定版'],PC_RDW=['我方整理中','我方整理中','主辦確認中','',''];
var PC_WHO={sv:['3D 建模','音場模擬','我方送審','主辦回覆'],rd:['我方送審','主辦回覆']};
var PC_GO=['電力配置圖','進場人數＋名單','進場時間','車號','便當數量','外縣市住宿（總機訂房）'];
var PC_CL=['報價單提供','議價','報價單給會計','藍單','發票開立','已收款'];
var PC_QC=['額外購買','外租','主辦另提','追加'],PC_CN='一二三四五六七八九十';
var pcTab=(function(){try{return localStorage.getItem('pcTab')||'run'}catch(e){return 'run'}})(),pcSort='near',pcQ='',pcEdit=null,pcNew=false,pcNewSt='pend',pcFlash=null,pcFlashP=null,pcSent='';
function pcIso(d){return /^\d{4}-\d{2}-\d{2}$/.test(d||'')?d:''}
function pcShow(p){var a=pjMD(p.ss),b=pjMD(p.se);return a?(b&&b!==a?a+'–'+b:a):''}
/* company project fields + the calendar steps (進場 + each 演出 day) */
function pcFix(p){if(p.k!=='co')return p;
  if(!p.ph)p.ph=p.done?'close':'run';
  if(p.v==null)p.v='';if(p.code==null)p.code='';if(p.note==null)p.note='';if(p.amt==null)p.amt='';
  p.go=pcIso(p.go);p.ss=pcIso(p.ss);p.se=pcIso(p.se)||p.ss;
  if(p.memo==null){var m=[];if(p.what)m.push('合作內容：'+p.what);if(p.brief)m.push(p.brief);p.memo=m.join('\n')}
  if(!p.sv)p.sv={st:0,ver:1,log:[]};if(!p.rd)p.rd={log:[],wait:'我方整理中',item:''};
  /* 器材清單 has the same step track + version as Soundvision; older records only had a wait text */
  if(p.rd.st==null){var rn=p.rd.log.filter(function(x){return x[1]==='我方送審'}).length,rl=p.rd.log[p.rd.log.length-1];
    p.rd.st=!p.rd.wait?3:p.rd.wait==='主辦確認中'?2:1;p.rd.ver=Math.max(1,rn+(p.rd.st===1&&rl&&rl[1]==='主辦回覆'?1:0))}
  if(!p.q)p.q=[];if(!p.g6)p.g6=[0,0,0,0,0,0];if(!p.c6)p.c6=[0,0,0,0,0,0];
  if(p.cv!==2){if(p.st&&p.st.some(function(x){return !x.end&&x.d})){p.oldSt=p.st.filter(function(x){return !x.end&&x.d});
      p.oldSt.forEach(function(x){var d=pcIso(x.d);if(!d)return;if(!p.go&&/進場/.test(x.n||''))p.go=d;if(!p.ss&&/演出/.test(x.n||'')){p.ss=d;p.se=d}})}p.cv=2}
  pcSt(p);return p}
function pcSt(p){var st=[];if(p.go)st.push({id:'go',n:'進場',ty:'🚚',d:p.go});
  if(p.ss){var a=parseD(p.ss),b=parseD(p.se||p.ss),n=0;while(a<=b&&n<14){st.push({id:'show'+n,n:n?'演出 Day'+(n+1):'演出',ty:'🎤',d:isoD(a)});a=addDays(a,1);n++}}
  /* dated steps from before 12/19 stay on Google Calendar (the backend deletes events whose step disappears) */
  (p.oldSt||[]).forEach(function(x){if(pcIso(x.d)&&!/進場|演出/.test(x.n||'')&&!st.some(function(y){return y.id===x.id}))st.push({id:x.id,n:x.n,ty:x.ty||'📌',d:x.d,fk:x.fk})});
  st.push({id:'end',n:'結案',ty:'✓',end:1});p.st=st;p.s=0}
var _pcFixP=pjFixP;pjFixP=function(p){return pcFix(_pcFixP(p))};
function pcLast(l){return l[l.length-1]}
function pcSince(l){return l.length?Math.max(0,-pjDays(pcLast(l)[0])):0}
function pcDay(d){return '<span class="'+(d>=3?'pc-late':'')+'">第 '+(d+1)+' 天</span>'}
function pcSvNow(p){var s=p.sv;
  if(s.st===5)return {t:'<span class="pc-ok">✓ v'+s.ver+' 核可 · 平面圖已完成</span>',sub:''};
  if(s.st===4)return {t:'<span class="pc-ok">✓ v'+s.ver+' 核可</span>',sub:'平面圖製作中'};
  return {t:'v'+s.ver+' · '+PC_SVNOW[s.st]+(s.log.length?'（'+pcDay(pcSince(s.log))+'）':''),sub:''}}
function pcRdNow(p){var r=p.rd;if(r.st>=3)return {t:'<span class="pc-ok">✓ v'+r.ver+' '+PC_RDNOW[r.st]+'</span>',sub:''};
  return {t:'v'+r.ver+' · '+PC_RDNOW[r.st]+(r.log.length?'（'+pcDay(pcSince(r.log))+'）':''),sub:pcDep(p)[0]}}
/* the Rider line that follows Soundvision by itself: [text, class] */
function pcDep(p){var s=p.sv;if(s.st>=4)return ['✓ Soundvision v'+s.ver+' 已核可 · 喇叭數量可以定了',' ok'];
  if(s.st===3)return ['Soundvision 退回修改 v'+s.ver+' · 喇叭數量可能要跟著改',' warn'];
  return ['喇叭數量跟著 Soundvision · 現在 v'+s.ver+' '+PC_SVNOW[s.st],'']}
function pcClNow(p){var n=p.c6.filter(Boolean).length,i=p.c6.indexOf(0);return {t:n===6?'<span class="pc-ok">✓ 行政流程完成</span>':n+'/6',sub:i>=0?'下一步：'+PC_CL[i]:''}}
function pcWait(p){if(p.ph!=='run')return -1;return Math.max(p.sv.st<4?pcSince(p.sv.log):-1,p.rd.st<3?pcSince(p.rd.log):-1)}
function pcLn(k,o){return '<div class="pc-ln"><span class="pc-k">'+k+'</span><span class="pc-v">'+o.t+(o.sub?'<small>'+o.sub+'</small>':'')+'</span></div>'}
function pcMatch(p){if(!pcQ)return true;return ((p.n||'')+' '+(p.cl||'')+' '+(p.v||'')+' '+(p.code||'')).toLowerCase().indexOf(pcQ.toLowerCase())>=0}
function pcCard(p){var g=p.go?pjDays(p.go):null,L=p.ph==='close'?pcLn('🧾 結案流程',pcClNow(p)):pcLn('🔊 Soundvision',pcSvNow(p))+pcLn('🎛 器材清單',pcRdNow(p))+pcLn('🚚 進場前',{t:p.g6.filter(Boolean).length+'/6',sub:''});
  return '<article class="pc-card'+(pjOpen===p.id&&!pjPhone()?' sel':'')+(pcFlashP===p.id?' pc-flash':'')+'" data-pjo="'+p.id+'" tabindex="0"><div class="pc-ch"><b>'+esc(p.n||'（未命名）')+'</b><span class="pc-meta">'+esc([p.v,pcShow(p)].filter(Boolean).join(' · '))+'</span>'+
    (p.ph==='run'&&g!==null?'<span class="pc-dd'+(g<=21?' soon':'')+'">'+(g>=0?'距進場 '+g+' 天':'進場已過 '+(-g)+' 天')+'</span>':'')+'</div><div class="pc-lines">'+L+'</div></article>'}
function pcNoteEd(p){return '<input class="pc-in" data-pcnv value="'+esc(p.note)+'" aria-label="目前狀況"><button type="button" class="pc-ib" data-pcncancel aria-label="取消">✕</button><button type="button" class="pc-ib ok" data-pcnsave="'+p.id+'" aria-label="存">✓</button>'}
function pcRow(p){var ed=pcEdit&&pcEdit.note===p.id&&pjOpen!==p.id;
  return '<div class="pc-row'+(pjOpen===p.id&&!pjPhone()?' sel':'')+(pcFlashP===p.id?' pc-flash':'')+'" data-pcrow="'+p.id+'"><button type="button" class="pc-rn" data-pjo="'+p.id+'">'+esc(p.n||'（未命名）')+'</button><span class="pc-meta">'+esc([p.v,pcShow(p)].filter(Boolean).join(' · '))+'</span>'+
    '<span class="pc-st">'+(ed?pcNoteEd(p):'<span>'+esc(p.note||'')+'</span><button type="button" class="pc-ib" data-pcne="'+p.id+'" aria-label="修改狀況">✏️</button>')+'</span>'+
    '<button type="button" class="pc-go" data-pcstage="run" data-pcid="'+p.id+'">轉執行中</button></div>'}
function pcTl(sec,l){if(!l.length)return '';
  return '<ul class="pc-tl">'+l.map(function(x,i){return [x,i]}).reverse().map(function(a){var x=a[0],i=a[1];
    if(pcEdit&&pcEdit.sec===sec&&pcEdit.i===i)return '<li class="ed"><input class="pc-in" data-pced="d" type="date" value="'+esc(x[0])+'" aria-label="日期"><select class="pc-in" data-pced="w" aria-label="誰">'+PC_WHO[sec].concat(PC_WHO[sec].indexOf(x[1])<0?[x[1]]:[]).map(function(w){return '<option'+(w===x[1]?' selected':'')+'>'+esc(w)+'</option>'}).join('')+'</select><input class="pc-in tx" data-pced="t" value="'+esc(x[2])+'" aria-label="內容"><span class="pc-btns"><button type="button" class="pc-ib" data-pcecancel aria-label="取消">✕</button><button type="button" class="pc-ib ok" data-pcesave aria-label="存">✓</button></span></li>';
    return '<li class="'+(pcFlash===sec+':'+i?'pc-flash':'')+'"><span class="d">'+pjMD(x[0])+'</span><span><b class="pc-who'+(x[1]==='我方送審'?' us':x[1]==='主辦回覆'?' them':'')+'">'+esc(x[1])+'</b>'+esc(x[2])+'</span><span class="pc-ops"><button type="button" class="pc-ib" data-pcte="'+sec+':'+i+'" aria-label="修改">✏️</button><button type="button" class="pc-ib" data-pctd="'+sec+':'+i+'" aria-label="刪除">🗑</button></span></li>'}).join('')+'</ul>'}
/* a faint empty row that opens when tapped: who / category + ✕ ✓ */
function pcGh(k){var q=k==='q',o=q?PC_QC:PC_WHO[k];
  return '<div class="pc-gh" data-pcgh="'+k+'"><label class="pc-ghl"><span aria-hidden="true">＋</span><input class="pc-gin" '+(q?'data-pcqn':'data-pcln="'+k+'"')+' aria-label="新增'+(q?'補充提醒':'紀錄')+'"></label><div class="pc-ghm"><select class="pc-in" '+(q?'data-pcqc aria-label="類別"':'data-pclw="'+k+'" aria-label="誰"')+'>'+o.map(function(w){return '<option>'+w+'</option>'}).join('')+'</select>'+
    (q?'<input class="pc-in cost" data-pcqp inputmode="numeric" placeholder="$" aria-label="費用">':'')+'<span class="sp"><button type="button" class="pc-ib" data-pcghx aria-label="取消">✕</button><button type="button" class="pc-ib ok" '+(q?'data-pcqa':'data-pclog="'+k+'"')+' aria-label="加進去">✓</button></span></div></div>'}
function pcTrk(a,st,key,fin){return '<ol class="pc-trk" style="grid-template-columns:repeat('+a.length+',minmax(0,1fr))" aria-label="步驟，點一站可調整">'+a.map(function(n,i){var c=i<st?'done':i===st?(i===a.length-1?'fin':'cur'):'';return '<li class="'+c+'"><button type="button" data-'+key+'="'+i+'" aria-pressed="'+(i===st)+'"><i></i>'+(fin&&i===a.length-1&&st===i?fin:n)+'</button></li>'}).join('')+'</ol>'}
function pcVer(k,v){return '<span class="pc-ver">版本<button type="button" class="pc-ib sm" data-pcvd="'+k+'" aria-label="版本減一"><i>－</i></button><b>v'+v+'</b><button type="button" class="pc-ib sm" data-pcvu="'+k+'" aria-label="版本加一"><i>＋</i></button></span>'}
function pcRes(k){return '<div class="pc-dv"></div><div class="pc-res"><span>主辦回覆</span><button type="button" class="yes" data-'+k+'="ok">✓ 核可</button><button type="button" class="no" data-'+k+'="back">✕ 退回</button></div>'}
function pcNxt(k,v,t,hint){return '<div class="pc-dv"></div><div class="pc-nxt"><button type="button" data-'+k+'="'+v+'">'+t+'</button><span>'+hint+'</span></div>'}
function pcStageSeg(p){return '<div class="pc-stage" role="group" aria-label="階段">'+PC_STAGES.map(function(s){return '<button type="button" class="'+s[2]+'" data-pcstage="'+s[0]+'" data-pcid="'+p.id+'" aria-pressed="'+(p.ph===s[0])+'">'+s[1]+'</button>'}).join('')+'</div>'}
function pcForm(p){var n=!p,btm=n;p=p||{n:'',cl:'',v:'',ss:'',se:'',go:'',code:'',note:'',ph:pcNewSt};
  function f(k,l,v,t,c){return '<label'+(c?' class="'+c+'"':'')+'><small>'+l+'</small><input class="pc-in" data-pcff="'+k+'" type="'+(t||'text')+'" value="'+esc(v)+'"></label>'}
  return '<div class="pc-ff">'+f('n','案名',p.n,'','w2')+f('cl','客戶',p.cl)+f('v','場地',p.v)+
    '<label class="w2"><small>演出日</small><span class="pc-rng"><input class="pc-in" data-pcff="ss" type="date" value="'+esc(p.ss)+'" aria-label="演出開始"><span>到</span><input class="pc-in" data-pcff="se" type="date" value="'+esc(p.se)+'" aria-label="演出結束"></span></label>'+
    f('go','進場日',p.go,'date')+f('code','案號',p.code)+(n||p.ph==='pend'?f('note','目前狀況',p.note,'','w2'):'')+'</div>'+(!btm?'':
    '<div class="pc-btns"><button type="button" class="pc-ib bd" data-pcfcancel aria-label="取消">✕</button><button type="button" class="pc-ib ok" data-pcfsave aria-label="建立">✓</button></div>')}
function pcNewHTML(){return '<div class="pc-fh"><b>建立專案</b><button type="button" class="pc-ib bd" data-pcx aria-label="關閉">✕</button></div><small class="pc-lbl">放在哪個階段</small><div class="pc-stage two" role="group" aria-label="階段">'+
  PC_STAGES.slice(0,2).map(function(s){return '<button type="button" class="'+s[2]+'" data-pcnst="'+s[0]+'" aria-pressed="'+(pcNewSt===s[0])+'">'+s[1]+'</button>'}).join('')+'</div>'+pcForm(null)}
function pcChecks(arr,key,names){return '<div class="pc-ck">'+names.map(function(n,i){return '<button type="button" role="checkbox" aria-checked="'+!!arr[i]+'" data-'+key+'="'+i+'"><span class="pc-box" aria-hidden="true"><i></i></span><span>'+n+'</span></button>'}).join('')+'</div>'}
function pcLb(t,hint,r){return '<div class="pc-lb"><h3>'+t+'</h3>'+(hint?'<span class="h">'+hint+'</span>':'')+(r||'')+'</div>'}
function pcCnt(a){return '<span class="pc-ver">'+a.filter(Boolean).length+'/6</span>'}
function pcClose(p){return '<div class="pc-sec pc-clo">'+pcLb('🧾 結案流程',p.ph==='close'?'':'結案中時移到最上面',pcCnt(p.c6))+'<label class="pc-amt"><small>含稅承接金額</small><input class="pc-in" data-pcamt inputmode="numeric" placeholder="$" value="'+(+p.amt?pjMoney(p.amt):'')+'"></label>'+pcChecks(p.c6,'pccl',PC_CL)+'</div>'}
function pcSub(l,on){return on&&l.length?'<div class="pc-sub">'+pcDay(pcSince(l))+'</div>':''}
function pcDetail(p){var ph=pjPhone(),s,r,N,tds=pjTodos(p).slice().sort(function(a,b){return (a.done?1:0)-(b.done?1:0)}),ed=pcEdit==='facts';
  var sec=function(ico,t,n,body){return '<section class="pj-sec"><div class="pj-sh"><span>'+ico+' '+t+(n!==''?' <small>'+n+'</small>':'')+'</span></div>'+body+'</section>'};
  var fr=function(k,v){return '<div><span>'+k+'</span><b>'+v+'</b></div>'};
  var h='<div class="pc-fh"><b class="pc-title">'+esc(p.n||'（未命名）')+'</b>'+(ed?'<button type="button" class="pc-ib bd" data-pcfcancel aria-label="取消">✕</button><button type="button" class="pc-ib ok" data-pcfsave aria-label="存">✓</button>':'<button type="button" class="pc-ib bd" data-pcfedit aria-label="編輯基本資料">✏️</button>'+(ph?'':'<button type="button" class="pc-ib" data-pjclose aria-label="關閉">✕</button>'))+'</div>'+pcStageSeg(p);
  if(ed)h+=pcForm(p);
  else h+='<div class="pc-facts">'+fr('客戶',esc(p.cl||'—'))+fr('場地',esc(p.v||'—'))+fr('演出',pcShow(p)||'—')+fr('進場',(pjMD(p.go)||'—')+(p.go?'（'+pjLeft(pjDays(p.go))+'）':''))+fr('案號',esc(p.code||'—'))+'</div>';
  if(p.ph==='pend')h+='<div class="pc-sec">'+pcLb('📍 目前狀況')+(pcEdit&&pcEdit.note===p.id?'<div class="pc-st wide">'+pcNoteEd(p)+'</div>':'<div class="pc-now sm">'+esc(p.note||'（還沒寫）')+'<button type="button" class="pc-ib" data-pcne="'+p.id+'" aria-label="修改狀況">✏️</button></div>')+'</div>';
  else{
    if(p.ph==='close')h+=pcClose(p);
    s=p.sv;r=p.rd;
    h+='<div class="pc-sec" data-pcsec="sv">'+pcLb('🔊 Soundvision','點步驟可改狀態',pcVer('sv',s.ver))+'<div class="pc-bx"><div class="pc-now">'+(s.st>=4?'<span class="pc-ok">✓ v'+s.ver+(s.st===5?' 核可 · 平面圖已完成':' 已核可')+'</span>':'v'+s.ver+' · '+PC_SVNOW[s.st])+'</div>'+pcSub(s.log,s.st<4)+pcTrk(PC_SV,s.st,'pcsvst','平面圖已完成');
    N={0:['next','建模完成','接著音場模擬'],1:['next','送審 v'+s.ver,'交給主辦確認'],3:['send','送審 v'+s.ver,'交給主辦確認'],4:['plan','平面圖完成','']}[s.st];
    h+=(s.st===2?pcRes('pcsv'):N?pcNxt('pcsv',N[0],N[1],N[2]):'')+'</div>'+pcGh('sv')+pcTl('sv',s.log)+'</div>';
    var dp=pcDep(p);
    h+='<div class="pc-sec" data-pcsec="rd">'+pcLb('🎛 器材清單 Rider','點步驟可改狀態',pcVer('rd',r.ver))+'<div class="pc-bx"><div class="pc-now">'+(r.st>=3?'<span class="pc-ok">✓ v'+r.ver+' '+PC_RDNOW[r.st]+'</span>':'v'+r.ver+' · '+PC_RDNOW[r.st])+'</div>'+pcSub(r.log,r.st<3)+(r.item?'<div class="pc-sub">待確認：'+esc(r.item)+'</div>':'')+
      '<button type="button" class="pc-dep'+dp[1]+'" data-pcgosv>'+dp[0]+' ›</button>'+pcTrk(PC_RD,r.st,'pcrdst');
    N={1:['send','送審 v'+r.ver,'交給主辦確認'],3:['fin','定版','之後改動要開新版']}[r.st];
    h+=(r.st===2?pcRes('pcrd'):N?pcNxt('pcrd',N[0],N[1],N[2]):'')+'</div>'+pcGh('rd')+pcTl('rd',r.log)+'</div>';
    h+='<div class="pc-sec">'+pcLb('📌 補充提醒','額外購買、外租、追加')+pcGh('q')+p.q.map(function(x,i){return [x,i]}).reverse().map(function(a){var x=a[0],i=a[1];return '<div class="pc-qw'+(pcFlash==='q:'+i?' pc-flash':'')+'"><span class="pc-tag'+(x[1]==='追加'?' me':'')+'">'+esc(x[1])+'</span><span>'+esc(x[0])+'</span><span class="c">'+(+x[2]?'$'+pjMoney(x[2]):'')+'</span><button type="button" class="pc-ib" data-pcqd="'+i+'" aria-label="刪除">🗑</button></div>'}).join('')+'</div>';
    h+='<div class="pc-sec">'+pcLb('🚚 進場前','',pcCnt(p.g6))+pcChecks(p.g6,'pcg',PC_GO)+'</div>';
    if(p.ph!=='close')h+=pcClose(p);
  }
  h+=sec('📝','備註','','<textarea class="pj-brief" data-pcmemo rows="4" placeholder="合作內容、重點、禁忌…">'+esc(p.memo||'')+'</textarea>')+pjMore(p,sec,tds)+
    '<div class="pj-end"><button type="button" class="btn pj-rm" data-pjdel>刪除專案</button></div>';
  return (ph?'<button type="button" class="pj-back" data-pjclose>‹ 專案管理</button>':'')+'<div class="pj-d pc-d">'+h+'</div>'}
function pcPage(){if(!pjSt||(pjSt==='ok'&&Date.now()-pjLoadAt>60000&&!pjBusyInput()))pjLoad();
  var gas=hasGas(),all=PJ.list,co=all.filter(function(p){return p.k==='co'}).map(pcFix),open=pjOpen&&pjFind(pjOpen);
  if(open&&open.k!=='co')open=null;
  if(open&&pjPhone())return pcDetail(open);
  var cmp={near:function(a,b){return (a.go||'9999')<(b.go||'9999')?-1:(a.go||'9999')>(b.go||'9999')?1:0},far:function(a,b){return (a.go||'')<(b.go||'')?1:(a.go||'')>(b.go||'')?-1:0},wait:function(a,b){return pcWait(b)-pcWait(a)||((a.go||'9999')<(b.go||'9999')?-1:1)}}[pcSort];
  var cnt={};PC_STAGES.forEach(function(s){cnt[s[0]]=co.filter(function(p){return p.ph===s[0]&&pcMatch(p)}).length});
  var L=co.filter(function(p){return p.ph===pcTab&&pcMatch(p)}).sort(cmp);
  var h='<header class="ph"><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">💼</span>專案管理</h1></div></div></header>';
  if(gas&&pjSt==='local')h+='<div class="card note pj-warn"><span aria-hidden="true">⚠️</span><span><b>讀不到試算表的專案</b>：'+esc(String(pjErr).slice(0,120))+'<br>專案先存在這台裝置，沒有不見。</span></div>';
  h+='<div class="pc-tools"><div class="homeseg" role="group" aria-label="公司或個人">'+[['co','🏢 公司'],['me','🙋 個人']].map(function(k){return '<button type="button" data-pjk="'+k[0]+'" aria-pressed="'+(pjK===k[0])+'">'+k[1]+'</button>'}).join('')+'</div>'+
    '<label class="pc-srch"><input class="pc-in" data-pcq type="search" placeholder="搜尋案名、客戶、場地、案號" value="'+esc(pcQ)+'" aria-label="搜尋"></label>'+
    '<select class="pc-in pc-sort" data-pcsort aria-label="排序">'+[['near','進場日：近到遠'],['far','進場日：遠到近'],['wait','等待天數：多到少']].map(function(o){return '<option value="'+o[0]+'"'+(pcSort===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>'+
    '<div class="pc-tabs" role="tablist">'+PC_STAGES.map(function(s){return '<button type="button" class="'+s[2]+'" data-pctab="'+s[0]+'" aria-pressed="'+(pcTab===s[0])+'"># '+s[1]+'<i>'+cnt[s[0]]+'</i></button>'}).join('')+'</div>';
  if(pcTab==='pend')h+='<button type="button" class="pc-new" data-pcnew><b>＋</b>建立專案</button>';
  if(gas&&(pjSt==='loading'||(pjSt==='desk'&&!pjDeskRows))&&!all.length)h+='<div class="card note">讀取專案中…</div>';
  else if(!L.length)h+='<div class="pj-empty">'+(pcQ?'沒有符合的案子':'還沒有'+PC_NAME[pcTab]+'的案子')+'</div>';
  else h+='<div class="pc-list">'+L.map(pcTab==='pend'?pcRow:pcCard).join('')+'</div>';
  if(open)h+='<div class="pj-dim" data-pjclose></div><aside class="pj-drawer" aria-label="專案資料夾">'+pcDetail(open)+'</aside>';
  else if(pcNew)h+=pjPhone()?'<div class="pc-scrim" data-pcx></div><div class="pc-sheet" role="dialog" aria-label="建立專案"><div class="pc-grab"></div>'+pcNewHTML()+'</div>':'<div class="pj-dim" data-pcx></div><aside class="pj-drawer pc-newd" aria-label="建立專案">'+pcNewHTML()+'</aside>';
  return h}
PAGES.projects=function(){return pjK==='co'?pcPage():pjPage()};
/* render, keeping where she is (page, drawer, phone sheet) */
function pcRender(focus){try{localStorage.setItem('pcTab',pcTab)}catch(x){}var y=scrollY,dr=document.querySelector('.pj-drawer'),dy=dr?dr.scrollTop:0,dft=[].map.call(document.querySelectorAll('.pc-gh.open'),function(g){return [pjOpen,g.dataset.pcgh,[].map.call(g.querySelectorAll('input,select'),function(x){return x.value})]});render();
  dft.forEach(function(a){if(a[1]===pcSent||a[0]!==pjOpen||!a[2][0].trim())return;var g=document.querySelector('[data-pcgh="'+a[1]+'"]');if(g){g.classList.add('open');g.querySelectorAll('input,select').forEach(function(x,i){x.value=a[2][i]})}});pcSent='';
  scrollTo(0,y);dr=document.querySelector('.pj-drawer');if(dr)dr.scrollTop=dy;
  if(pcFlashP){var r=document.querySelector('[data-pcrow="'+pcFlashP+'"],.pc-card[data-pjo="'+pcFlashP+'"]');if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})}
  if(focus){var f=document.querySelector(focus);if(f){f.focus();if(f.setSelectionRange&&f.type==='search')f.setSelectionRange(f.value.length,f.value.length)}}
  pcFlash=null;pcFlashP=null}
function pcDo(p,msg,fn){var was=pjSnap(p);fn();pcEdit=null;pjTouch(p);pcRender();pjToastU(msg,function(){pjRestore(was)})}
function pcVal(sel){var e=document.querySelector(sel);return e?e.value.trim():''}
function pcToday(){return isoD(TODAY)}
function pcRdSet(p,k){p.rd.st=k;p.rd.wait=PC_RDW[k];p.rd.item=''}
function pcRdLog(p,x){p.rd.log.push(x);pcFlash='rd:'+(p.rd.log.length-1)}
function pcSvLog(p,x){p.sv.log.push(x);pcFlash='sv:'+(p.sv.log.length-1)}
document.addEventListener('click',function(e){if(current()!=='projects'||pjK!=='co')return;
  var b=e.target.closest('button,[data-pcx]');if(!b||!document.body.contains(b))return;var d=b.dataset,p=pjOpen&&pjFind(pjOpen);
  if(d.pctab){pcTab=d.pctab;try{localStorage.setItem('pcTab',pcTab)}catch(x){}render();return}
  if(d.pcnew!==undefined){pcNew=true;pcNewSt='pend';pjOpen=null;if(typeof toastEl!=='undefined'&&toastEl)toastEl.hidden=true;pcRender();var i0=!pjPhone()&&document.querySelector('[data-pcff="n"]');if(i0)i0.focus();return}
  if(d.pcx!==undefined){pcNew=false;pcRender();return}
  if(d.pcnst){pcNewSt=d.pcnst;document.querySelectorAll('[data-pcnst]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});return}
  if(d.pcfcancel!==undefined){if(pcNew)pcNew=false;pcEdit=null;pcRender();return}
  if(d.pcfsave!==undefined){var nm=pcVal('[data-pcff="n"]');if(!nm){toast('請填案名',false);return}
    var ss=pcVal('[data-pcff="ss"]'),se=pcVal('[data-pcff="se"]')||ss;if(ss&&se<ss)se=ss;
    var F={n:nm,cl:pcVal('[data-pcff="cl"]'),v:pcVal('[data-pcff="v"]'),ss:ss,se:se,go:pcVal('[data-pcff="go"]'),code:pcVal('[data-pcff="code"]')};
    if(pcNew){var np=pjFixP({id:pjId('p'),k:'co',ph:pcNewSt,cv:2,n:F.n,cl:F.cl,v:F.v,ss:F.ss,se:F.se,go:F.go,code:F.code,note:pcVal('[data-pcff="note"]'),memo:'',created:isoD(TODAY)});
      PJ.list.unshift(np);pcNew=false;pcTab=np.ph;pcFlashP=np.id;pjTouch(np);pcRender();pjToastU('已建立「'+np.n+'」，放在'+PC_NAME[np.ph],function(){PJ.list=PJ.list.filter(function(x){return x.id!==np.id});pjGone.push(np.id);pjSave();pcRender()});return}
    if(!p)return;var nmOld=p.n;
    pcDo(p,'已更新基本資料，行程日曆跟著改',function(){Object.keys(F).forEach(function(k){p[k]=F[k]});if(p.ph==='pend')p.note=pcVal('[data-pcff="note"]');pcSt(p)});
    if(nmOld!==p.n){TD.forEach(function(x){if(x.src==='pj:'+p.id)x.sub='📁 '+p.n});deskSave()}return}
  if(d.pcstage){var sp=pjFind(d.pcid),ns=d.pcstage;if(!sp||sp.ph===ns)return;var inF=pjOpen===sp.id;
    pcDo(sp,'「'+sp.n+'」移到'+PC_NAME[ns],function(){sp.ph=ns;pcTab=ns;pcFlashP=sp.id;});
    if(!inF&&ns==='run'){pjOpenP(sp.id);render()}return}
  if(d.pcne){pcEdit={note:d.pcne};pcRender('[data-pcnv]');return}
  if(d.pcncancel!==undefined){pcEdit=null;pcRender();return}
  if(d.pcnsave){var q2=pjFind(d.pcnsave),nv=pcVal('[data-pcnv]');if(q2)pcDo(q2,'已更新狀況',function(){q2.note=nv});return}
  if(d.pcecancel!==undefined){pcEdit=null;pcRender();return}
  if(d.pcesave!==undefined&&p&&pcEdit&&pcEdit.sec){var L=pcEdit.sec==='sv'?p.sv.log:p.rd.log,ix=pcEdit.i,a=[pcVal('[data-pced="d"]')||L[ix][0],pcVal('[data-pced="w"]'),pcVal('[data-pced="t"]')],sc=pcEdit.sec;
    pcDo(p,'已修改',function(){L[ix]=a;pcFlash=sc+':'+ix});return}
  if(!p||p.k!=='co')return;
  if(d.pcfedit!==undefined){pcEdit='facts';pcRender();var ed=document.querySelector('.pj-drawer'),ec=document.querySelector('.pc-d');if(ed)ed.scrollTop=0;else if(ec){var ey=ec.getBoundingClientRect().top+scrollY-57;if(scrollY>ey)scrollTo(0,ey)}return}
  if(d.pcte){var z=d.pcte.split(':');pcEdit={sec:z[0],i:+z[1]};pcRender('[data-pced="t"]');return}
  if(d.pctd){var y=d.pctd.split(':'),LL=y[0]==='sv'?p.sv.log:p.rd.log;pcDo(p,'已刪除一筆紀錄',function(){LL.splice(+y[1],1)});return}
  if(d.pcsvst){var k=+d.pcsvst;if(k===p.sv.st)return;pcDo(p,'步驟調到「'+PC_SV[k]+'」',function(){p.sv.st=k});return}
  if(d.pcvu||d.pcvd){var vk=d.pcvu||d.pcvd,vo=p[vk],vn=vo.ver+(d.pcvu?1:-1);if(vn<1)return;pcDo(p,(vk==='rd'?'器材清單':'Soundvision')+'改為 v'+vn,function(){vo.ver=vn});return}
  if(d.pcrdst){var rk=+d.pcrdst;if(rk===p.rd.st)return;pcDo(p,'步驟調到「'+PC_RD[rk]+'」',function(){pcRdSet(p,rk)});return}
  if(d.pcgosv!==undefined){var sv0=document.querySelector('[data-pcsec="sv"]');if(sv0){sv0.style.scrollMarginTop=pjPhone()?'120px':'64px';sv0.scrollIntoView({behavior:'smooth',block:'start'});sv0.classList.remove('pc-flash');void sv0.offsetWidth;sv0.classList.add('pc-flash')}return}
  if(d.pcghx!==undefined){var gx=b.closest('.pc-gh');gx.querySelectorAll('input').forEach(function(x){x.value='';x.blur()});gx.classList.remove('open');return}
  var sv=d.pcsv,t0=pcToday();
  if(sv==='next'){pcDo(p,'已記下',function(){p.sv.st++;pcSvLog(p,p.sv.st===1?[t0,'3D 建模','建模完成']:[t0,'我方送審','Soundvision v'+p.sv.ver])});return}
  if(sv==='send'){pcDo(p,'已記下',function(){p.sv.st=2;pcSvLog(p,[t0,'我方送審','Soundvision v'+p.sv.ver])});return}
  if(sv==='ok'){pcDo(p,'已記下：v'+p.sv.ver+' 核可',function(){p.sv.st=4;pcSvLog(p,[t0,'主辦回覆','核可 v'+p.sv.ver])});return}
  if(sv==='back'){pcDo(p,'已記下：v'+p.sv.ver+' 退回',function(){p.sv.ver++;p.sv.st=3;pcSvLog(p,[t0,'主辦回覆','退回，修改 v'+p.sv.ver])});return}
  if(sv==='plan'){pcDo(p,'已記下：平面圖已完成',function(){p.sv.st=5;pcSvLog(p,[t0,'我方送審','平面圖完成'])});return}
  var rv=d.pcrd;
  if(rv==='send'){pcDo(p,'已記下',function(){pcRdSet(p,2);pcRdLog(p,[t0,'我方送審','Rider v'+p.rd.ver])});return}
  if(rv==='ok'){pcDo(p,'已記下：Rider v'+p.rd.ver+' 核可',function(){pcRdSet(p,3);pcRdLog(p,[t0,'主辦回覆','核可 v'+p.rd.ver])});return}
  if(rv==='back'){pcDo(p,'已記下：Rider v'+p.rd.ver+' 退回',function(){p.rd.ver++;pcRdSet(p,1);pcRdLog(p,[t0,'主辦回覆','退回，調整 v'+p.rd.ver])});return}
  if(rv==='fin'){pcDo(p,'已記下：Rider v'+p.rd.ver+' 定版',function(){pcRdSet(p,4);pcRdLog(p,[t0,'我方送審','v'+p.rd.ver+' 定版'])});return}
  if(d.pclog==='sv'){var sw=pcVal('[data-pclw="sv"]'),sn=pcVal('[data-pcln="sv"]');if(!sn){var i1=document.querySelector('[data-pcln="sv"]');if(i1)i1.focus();return}pcSent='sv';pcDo(p,'已記下',function(){pcSvLog(p,[t0,sw,sn])});return}
  if(d.pclog==='rd'){var w=pcVal('[data-pclw="rd"]'),n=pcVal('[data-pcln="rd"]');if(!n){var i3=document.querySelector('[data-pcln="rd"]');if(i3)i3.focus();return}pcSent='rd';pcDo(p,'已記下',function(){pcRdLog(p,[t0,w,n])});return}
  if(d.pcqa!==undefined){var qn=pcVal('[data-pcqn]');if(!qn){var i2=document.querySelector('[data-pcqn]');if(i2)i2.focus();return}var qc=pcVal('[data-pcqc]'),qp=pcVal('[data-pcqp]').replace(/[^\d]/g,'');
    pcSent='q';pcDo(p,'已加入補充提醒',function(){p.q.push([qn,qc,qp?+qp:0]);pcFlash='q:'+(p.q.length-1)});return}
  if(d.pcqd){var qi=+d.pcqd,qq=p.q[qi];pcDo(p,'已刪除「'+qq[0]+'」',function(){p.q.splice(qi,1)});return}
  if(d.pcg){var gi=+d.pcg;p.g6[gi]=p.g6[gi]?0:1;pjTouch(p);pcRender();return}
  if(d.pccl){var ci=+d.pccl;p.c6[ci]=p.c6[ci]?0:1;pjTouch(p);pcRender();return}
});
document.addEventListener('input',function(e){if(current()!=='projects'||pjK!=='co')return;var t=e.target,d=t.dataset,p=pjOpen&&pjFind(pjOpen);
  if(d.pcq!==undefined){if(e.isComposing)return;pcQ=t.value;pcRender('[data-pcq]');return}
  if(!p||p.k!=='co')return;
  if(d.pcmemo!==undefined){p.memo=t.value;pjTouch(p);return}
  if(d.pcamt!==undefined){var v=t.value.replace(/[^\d]/g,'');p.amt=v?+v:'';pjTouch(p);return}});
document.addEventListener('compositionend',function(e){if(current()==='projects'&&e.target.dataset&&e.target.dataset.pcq!==undefined){pcQ=e.target.value;pcRender('[data-pcq]')}});
document.addEventListener('change',function(e){if(current()!=='projects'||pjK!=='co')return;var t=e.target;
  if(t.dataset.pcsort!==undefined){pcSort=t.value;pcRender();return}
  if(t.dataset.pcamt!==undefined){var p=pjOpen&&pjFind(pjOpen);if(p&&+p.amt)t.value=pjMoney(p.amt)}});
document.addEventListener('focusin',function(e){if(e.target.classList&&e.target.classList.contains('pc-gin'))e.target.closest('.pc-gh').classList.add('open')});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&e.target.classList&&e.target.classList.contains('pc-gin')){e.preventDefault();e.target.closest('.pc-gh').querySelector('.pc-ib.ok').click()}});
document.addEventListener('keydown',function(e){if(current()!=='projects'||pjK!=='co'||e.key!=='Escape')return;if(pcNew){pcNew=false;pcRender()}else if(pcEdit){pcEdit=null;pcRender()}},true);
/* opening or closing a folder drops any half-done edit and the 建立專案 form (runs before pj.js's own click handler) */
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-pjo],[data-pjclose]')){pcEdit=null;pcNew=false}},true);
