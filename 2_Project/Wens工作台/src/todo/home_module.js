
/* ---------- 🏠 今天 (home, 12/1): 下一步 card, 今天優先, 提醒, 今天行程, 待閱讀, evening 今日復盤 ---------- */
var hmSkip=0,hmRvOpen=false,hmFeel='',hmNote='',hmGr=['','',''];
function hmKey(k){return 'wd_'+k+'_'+isoD(TODAY)}
function hmGet(k){try{return localStorage.getItem(hmKey(k))}catch(_){return null}}
function hmSet(k,v){try{localStorage.setItem(hmKey(k),v)}catch(_){}}
/* 12/2 review done = today's work log has a 復盤 line (shared by every device), not this browser's memory */
/* 12/4 she writes the evening review after midnight: before 06:00 the review belongs to the day before */
function hmRvDay(){var d=new Date();d.setHours(0,0,0,0);if(new Date().getHours()<6)d=addDays(d,-1);return d}
function hmDay(tk){var d=WL.filter(function(x){return x.d===tk})[0];if(!d){d={d:tk,items:[]};WL.push(d);WL.sort(function(a,b){return a.d<b.d?1:-1})}return d}
function hmRvDone(){var tk=isoD(hmRvDay()),d=WL.filter(function(x){return x.d===tk})[0],it=d&&d.items.filter(function(i){return i.s==='復盤'&&!i.hide})[0];return it?it.t:null}
function hmTd(){return TD.filter(function(t){return !t.done})}
/* 12/5 今天優先: the rows shown today stay put (ids remembered for today on this device); done ones stay, struck through, until tomorrow */
function hmPriList(c){var ids=[];try{ids=JSON.parse(hmGet('pri')||'[]')}catch(_){}var tk=isoD(TODAY),out=[];
  ids.forEach(function(id){var t=TD.filter(function(q){return q.id===id})[0];if(t&&(!t.done||t.done===tk)&&c.concat(TD.filter(function(q){return q.done===tk})).indexOf(t)>=0)out.push(t)});
  c.forEach(function(t){if(hmPriOpen(out)<3&&out.indexOf(t)<0)out.push(t)});hmSet('pri',JSON.stringify(out.map(function(t){return t.id})));return out}
function hmPriOpen(l){return l.filter(function(t){return !t.done}).length}
/* order: overdue → due today → due in 3 days → later → no date */
function hmRank(t){var tk=isoD(TODAY);if(!t.due)return 4;if(t.due<tk)return 0;if(tBy(t))return tNow(t)?2:3;if(t.due===tk)return 1;return Math.round((parseD(t.due)-TODAY)/864e5)<=3?2:3}
function hmCands(){return hmTd().slice().sort(function(a,b){return hmRank(a)-hmRank(b)||String(a.due||'9').localeCompare(String(b.due||'9'))})}
function hmEvents(){var y=TODAY.getFullYear(),m=TODAY.getMonth()+1,d=hasGas()?calCache[y+'-'+m]:calSample();if(hasGas()&&!d)calLoadYM(y,m);
  if(!d)return null;var byK={};(d.cals||[]).forEach(function(c){byK[c.k]=c});var tk=isoD(TODAY),ev=[],live=[],seen={};
  (d.events||[]).forEach(function(e){var c=byK[e.k],k=e.t+'|'+e.s;if(seen[k])return;seen[k]=1;
    if(c&&liveOf(c)){live.push({e:e,L:liveOf(c)});return}if(c&&calOff[c.id])return;
    var s=e.s.slice(0,10),en=(e.e||e.s).slice(0,10);if(e.all?(s<=tk&&tk<(en>s?en:s+'~'))||s===tk:s===tk)ev.push(e)});
  ev.sort(function(a,b){return (b.all?1:0)-(a.all?1:0)||(a.s<b.s?-1:1)});return {ev:ev,live:live}}
function hmMin(e){var p=e.s.slice(11,16).split(':');var d=parseD(e.s.slice(0,10));d.setHours(+p[0],+p[1],0,0);return d}
function hmHello(){var h=new Date().getHours();return h<5?'晚安':h<11?'早安':h<18?'午安':'晚安'}
function hmNight(){var h=new Date().getHours();return h>=21||h<6}
function hmDur(min){var h=Math.floor(min/60),m=Math.round(min%60);return (h?h+' 小時':'')+(m||!h?(h?' ':'')+m+' 分':'')}

function hmNext(evs){var now=new Date(),rk=isoD(hmRvDay()),done=TD.filter(function(t){return t.done===rk}).length;
  if(hmNight()){if(hmRvDone())return {cls:'night',k:'今天辛苦了',say:'已經收工了，好好休息 🌙',why:'明天打開會從下一件開始。',a:[]};
    return {cls:'night',k:'收工時間',say:'今天完成 '+done+' 件，花 1 分鐘復盤一下？',why:hmTd().filter(function(t){return t.due&&t.due<=rk}).length?'還有沒做完的，一起決定要延到哪天。':'看看今天做了什麼，記一句話就好。',a:[['開始復盤','data-hmrv'],['明天再說','data-hmlater']]}}
  var timed=(evs?evs.ev:[]).filter(function(e){return !e.all&&hmMin(e)>now}),nx=timed[0],mins=nx?(hmMin(nx)-now)/6e4:1e9;
  if(nx&&mins<=60&&hmGet('seen_'+nx.s)!=='1')return {k:'快到了',say:nx.s.slice(11,16)+'「'+nx.t+'」',why:'還有 '+hmDur(mins)+(nx.loc&&!/^https?:/i.test(nx.loc)?' · '+nx.loc:''),a:[['知道了','data-hmseen="'+esc(nx.s)+'"'],['看行程','data-hmgo="calendar"']]};
  var c=hmCands();if(!c.length)return {k:'下一步',say:nx?'今天的待辦都清空了，下一個是 '+nx.s.slice(11,16)+'「'+nx.t+'」':'今天的待辦都清空了 🎉',why:'想加新的事，到待辦清單加。',a:[['看待辦','data-hmgo="todo"']]};
  var t=c[hmSkip%c.length],di=tDueInfo(t),gap=nx?'，'+nx.s.slice(11,16)+' 前還有 '+hmDur(mins):'';
  return {k:'下一步',say:'先把「'+t.t+'」做掉',why:(di?(di.cls==='late'?'已經'+di.txt:di.txt==='今天'?'今天到期':di.txt+'到期'):'沒有期限')+gap,a:[['完成','data-hmdone="'+t.id+'"'],c.length>1?['換一件','data-hmskip']:null].filter(Boolean),tid:t.id}}

function hmRemind(evs){var out=[],tk=isoD(TODAY),tm=isoD(addDays(TODAY,1));
  try{var hmPar={};Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(!o.arrived||!liveItems(k).length)return;
    /* 12/16: one reminder per parcel - merged orders and orders sharing an order no. / pickup code are the same parcel */
    var pks=[typeof mgRoot==='function'?'g'+mgRoot(k):'g'+k,o.code?'c'+o.code:'',o.ono?'n'+o.ono:''].filter(Boolean);if(pks.some(function(x){return hmPar[x]}))return;pks.forEach(function(x){hmPar[x]=1});
    var p=(o.due||'').split('-');out.push({ic:'📦',hot:true,t:'貝果到店了'+(p.length===3?'，'+(+p[1])+'/'+(+p[2])+' 前要取':'，記得去取'),s:(o.store?o.store+' · ':'')+(o.code?'取貨代碼 '+o.code:oname(o)),act:o.code?'<button type="button" class="hm-go" data-cp="'+esc(o.code)+'">複製代碼</button>':'<button type="button" class="hm-go" data-hmgo="bread">看訂單</button>'})})}catch(_){}
  try{var fs=sum(items.filter(function(it){return it.status==='fridge'&&it.home===here}));if(mode!=='loading'&&fs<=5){var end=addDays(TODAY,Math.max(0,Math.floor(fs)-1));
    out.push({ic:'🥯',t:fs<1?here+'冷凍庫空了':here+'冷凍庫夠吃到 '+md(end),s:fs<1?'可以訂下一批了':'剩 '+fmt(spaceSum(items.filter(function(it){return it.status==='fridge'&&it.home===here})))+' 顆，可以訂下一批了',act:'<button type="button" class="hm-go" data-hmgo="bread">看冷凍庫</button>'})}}catch(_){}
  var nm=MAILS.filter(function(m){return m.st==='new'});if(nm.length)out.push({ic:'✉️',t:nm.length+' 封信可能要加成待辦',s:nm.slice(0,2).map(function(m){return m.from}).join('、'),act:'<button type="button" class="hm-go" data-hmmail>看一下</button>'});
  return out}

/* 12/5 開賣: today + tomorrow, its own box */
function hmTix(evs){if(!evs)return '';var tk=isoD(TODAY),tm=isoD(addDays(TODAY,1)),L=evs.live.filter(function(x){var d=x.e.s.slice(0,10);return x.L==='tix'&&(d===tk||d===tm)}).sort(function(a,b){return a.e.s<b.e.s?-1:1});
  if(!L.length)return '';return '<section class="hm-box hm-tix"><div class="hm-h"><h2>🎫 開賣</h2><button type="button" class="hm-more" data-hmgo="live">演出售票 ›</button></div>'+L.map(function(x){var d=x.e.s.slice(0,10),lc=x.e.loc&&!/^https?:/i.test(x.e.loc)?x.e.loc:'';
    return '<div class="hm-ri tix"><span class="hm-ic">🎫</span><div class="hm-rt"><span>'+esc(x.e.t)+'</span><small>'+(d===tk?'今天':'明天')+(x.e.all?'':' '+x.e.s.slice(11,16))+' 開賣'+(lc?' · '+esc(lc):'')+'</small></div><span class="hm-pill '+(d===tk?'today':'soon')+'">'+(d===tk?'今天':'明天')+'</span>'+(x.e.url?'<a class="hm-go" href="'+esc(x.e.url)+'" target="_blank" rel="noopener">購票頁</a>':'')+'</div>'}).join('')+'</section>'}
/* 12/5 今天的演出 */
/* 12/13 a LIVE王 event can run 12/12–12/13 as one all-day block; its note lists each show 「演出｜2026.12.13 (日) 17:00 venue」 */
function hmGigToday(e,tk){var sd=e.s.slice(0,10),ed=(e.e||e.s).slice(0,10),on=sd<=tk&&(e.all?tk<ed||sd===tk:tk<=ed);if(!on)return null;
  var segs=String(e.note||'').split(/(?=演出｜|售票｜|索票｜|地點｜|系統｜|網址｜|陣容｜)/),shows=[],hit=[],place='',rng=false;
  segs.forEach(function(g){if(/^地點｜/.test(g))place=g.slice(3).trim();if(!/^演出｜/.test(g))return;
    var r=/(\d{4})\.(\d{1,2})\.(\d{1,2})/.exec(g);if(!r)return;var d=r[1]+'-'+('0'+r[2]).slice(-2)+'-'+('0'+r[3]).slice(-2),rest=g.slice(r.index+r[0].length);
    var r2=/^\s*\([^)]*\)\s*[-–~]\s*(\d{1,2})\.(\d{1,2})/.exec(rest);if(r2){var d2=r[1]+'-'+('0'+r2[1]).slice(-2)+'-'+('0'+r2[2]).slice(-2);shows.push(d);if(d<=tk&&tk<=d2){rng=true;hit.push({tm:'',loc:'',day:Math.round((Date.parse(tk)-Date.parse(d))/864e5)+1})}return}
    shows.push(d);if(d!==tk)return;var tm=/(\d{1,2}:\d{2})/.exec(rest),loc=(tm?rest.slice(tm.index+tm[0].length):rest.replace(/^\s*\([^)]*\)/,'')).replace(/#\S+/g,'').trim();hit.push({tm:tm?('0'+tm[1]).slice(-5):'',loc:loc})});
  if(shows.length&&!hit.length&&sd!==tk)return null;
  var lc=e.loc&&!/^https?:/i.test(e.loc)?e.loc:'',h=hit[0]||{tm:e.all?'':(sd===tk?e.s.slice(11,16):''),loc:''};
  return {tm:h.tm,loc:h.loc||place||lc,day:h.day&&h.day>1?h.day:0,more:hit.slice(1).map(function(x){return x.tm}).filter(Boolean)}}
function hmGigs(evs){if(!evs)return '';var tk=isoD(TODAY),L=evs.live.filter(function(x){if(x.L==='tix')return false;x.td=hmGigToday(x.e,tk);return !!x.td}).sort(function(a,b){return (a.td.tm||'00:00')<(b.td.tm||'00:00')?-1:(a.td.tm||'00:00')>(b.td.tm||'00:00')?1:0});
  if(!L.length)return '';var top=L.slice(0,8);return '<section class="hm-box hm-gig"><div class="hm-h"><h2>🎤 今天的演出'+(L.length>1?' · '+L.length+' 場':'')+'</h2><button type="button" class="hm-more" data-hmgo="live">演出售票 ›</button></div>'+top.map(function(x){var d=x.td,sub=[d.loc,d.day?'第 '+d.day+' 天':'',d.more.length?'還有 '+d.more.join('、'):''].filter(Boolean).join(' · ');
    return '<div class="hm-ri gig"><span class="hm-tm2">'+(d.tm||'整天')+'</span><span class="hm-ic">🎤</span><div class="hm-rt"><span>'+esc(x.e.t.replace(/[▁▂▃𖤣⠀]+/g,' ').trim())+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div></div>'}).join('')+(L.length>8?'<p class="hm-sub">還有 '+(L.length-8)+' 場</p>':'')+'</section>'}
function hmReview(evs){var R=hmRvDay(),tk=isoD(R),now=new Date();if(tk!==isoD(TODAY))evs=null;
  if(hmRvDone()){var gw=WL.filter(function(x){return x.d===tk})[0],gr=gw?gw.items.filter(function(i){return i.s==='感恩'&&!i.hide}):[];
    return '<section class="hm-box hm-rv done"><h2>🌙 今日復盤</h2><p class="hm-sub">收工了 ✓'+(hmRvDone()==='收工 ✓'?'':' '+esc(hmRvDone()))+'</p>'+gr.map(function(i){return '<p class="hm-sub hm-grd">🙏 '+esc(i.t)+'</p>'}).join('')+'</section>'}
  var done=TD.filter(function(t){return t.done===tk}).map(function(t){return [t.t,'待辦']});
  if(evs)evs.ev.forEach(function(e){if(!e.all&&hmMin(e)<now)done.push([e.t,'行程'])});
  var wl=WL.filter(function(d){return d.d===tk})[0];if(wl)wl.items.forEach(function(x){if(x.s==='完成'&&!x.hide&&x.src!=='me')done.push([x.t,'日誌'])});
  var pid={};hmPriList(hmCands()).forEach(function(t){pid[t.id]=1});var left0=hmTd().filter(function(t){return t.due&&t.due<=tk}),left=left0.filter(function(t){return !pid[t.id]}),lpri=left0.length-left.length;
  var h='<section class="hm-box hm-rv" id="hmRv"><div class="hm-h"><h2>🌙 今日復盤</h2><small>'+(tk===isoD(TODAY)?'今天':'昨天')+' '+(R.getMonth()+1)+'/'+R.getDate()+'</small></div>';
  h+='<div class="hm-rvsec"><b>今天完成了</b>'+(done.length?done.map(function(d){return '<div class="hm-line"><span class="hm-ok">✓</span><span class="hm-t">'+esc(d[0])+'</span><small>'+d[1]+'</small></div>'}).join(''):'<p class="hm-sub">今天還沒有完成的紀錄，沒關係。</p>')+'</div>';
  if(left.length)h+='<div class="hm-rvsec"><b>還沒做的，要怎麼辦？</b>'+left.map(function(t){return '<div class="hm-left"><span class="hm-t">'+esc(t.t)+'</span><span class="hm-mini"><button type="button" data-hmmove="'+t.id+'|1">明天</button><button type="button" data-hmmove="'+t.id+'|w">這週</button><button type="button" data-hmmove="'+t.id+'|x">不做了</button></span></div>'}).join('')+(lpri?'<p class="hm-sub">另外 '+lpri+' 件在「今天優先」，不重複列</p>':'')+'</div>';
  else if(lpri)h+='<div class="hm-rvsec"><b>還沒做的</b><p class="hm-sub">'+lpri+' 件都在「今天優先」，在那裡勾或延就好</p></div>';
  h+='<div class="hm-rvsec"><b>今天的狀態</b><div class="hm-feel" role="group" aria-label="今天的狀態">'+['🧡','🫶🏻','🙂‍↔️','🫩','🤬'].map(function(f){return '<button type="button" data-hmfeel="'+f+'" aria-pressed="'+(hmFeel===f)+'">'+f+'</button>'}).join('')+'</div></div>';
  h+='<div class="hm-rvsec"><b>一句話記下今天</b><textarea id="hmNote" rows="2" placeholder="例如：面試資料比想像中快弄完，下次早上先做">'+esc(hmNote)+'</textarea></div>';
  h+='<div class="hm-rvsec hm-grs"><b>🙏 感恩筆記 <small>今天想感謝的 3 件事，寫 1 件也可以</small></b>'+[0,1,2].map(function(i){return '<label class="hm-gl"><span>'+(i+1)+'.</span><input data-hmgr="'+i+'" value="'+esc(hmGr[i])+'" placeholder="'+(i?'':'想感謝的人或事')+'" aria-label="感恩的事 '+(i+1)+'"></label>'}).join('')+'</div>';
  return h+'<div class="hm-foot"><small>會存進今天的工作日誌</small><button type="button" class="btn primary" data-hmsave>收工</button></div></section>'}

function homePage(){deskInit();
  var evs=hmEvents(),nm=(typeof ME!=='undefined'&&ME.name)||'Wendy',night=hmNight();
  var h='<header class="hm-hello"><small>'+(TODAY.getMonth()+1)+' 月 '+TODAY.getDate()+' 日 週'+'日一二三四五六'[TODAY.getDay()]+(deskSt==='local'?' · <span class="sample">本機預覽 · 範例</span>':'')+'</small><h1>'+hmHello()+'，'+esc(nm)+'</h1></header>';
  if(deskSt==='loading')return h+'<div class="card note">讀取待辦和行程中…</div>';
  if(deskSt==='err')return h+'<div class="card note">讀不到試算表：'+esc(deskErr)+'</div>';
  var nx=hmNext(evs);
  h+='<section class="hm-next'+(nx.cls?' '+nx.cls:'')+'"><div class="k"><i></i>'+esc(nx.k)+'</div><div class="say">'+esc(nx.say)+'</div><div class="why">'+esc(nx.why)+'</div>'+(nx.a.length?'<div class="act">'+nx.a.map(function(a,i){return '<button type="button" class="'+(i?'hm-gh':'')+'" '+a[1]+'>'+a[0]+'</button>'}).join('')+'</div>':'')+'</section>';
  /* 12/9 (approved): 復盤 stays folded until 開始復盤, so 今天優先 is on the first screen */
  if(hmRvOpen||hmRvDone())h+=hmReview(evs);
  /* 今天優先: up to 3, not repeating the one in 下一步 */
  var c=hmCands().filter(function(t){return t.id!==nx.tid}),tk=isoD(TODAY),top=hmPriList(c);
  var pri='<section class="hm-box hm-pri"><div class="hm-h"><h2>📌 今天優先</h2><button type="button" class="hm-more" data-hmgo="todo">全部待辦 ›</button></div>'+
    (top.length?top.map(function(t){var di=t.done?null:tDueInfo(t);return '<div class="hm-todo'+(t.done?' ck-on':'')+'">'+ckBox(t.done,'data-hmdone="'+t.id+'"','完成「'+esc(t.t)+'」')+'<span class="hm-t"><span class="ck-t">'+esc(t.t)+'</span></span>'+(di?'<span class="hm-pill '+di.cls+'">'+esc(di.txt)+'</span>':'')+'</div>'}).join('')+(c.length>hmPriOpen(top)?'<p class="hm-sub">還有 '+(c.length-hmPriOpen(top))+' 件</p>':''):'<p class="hm-sub">'+(nx.tid?'除了上面那件，沒有別的了。':'沒有待辦。')+'</p>')+'</section>';
  var rm=hmRemind(evs),rem=rm.length?'<section class="hm-box hm-rem"><div class="hm-h"><h2>🔔 提醒</h2></div>'+rm.map(function(r){return '<div class="hm-ri'+(r.hot?' hot':'')+(r.tix?' tix':'')+'"><span class="hm-ic">'+r.ic+'</span><div class="hm-rt"><span>'+esc(r.t)+'</span>'+(r.s?'<small>'+esc(r.s)+'</small>':'')+'</div>'+(r.act||'')+'</div>'}).join('')+'</section>':'';
  /* 今天行程 with a 現在 line */
  var now=new Date(),sch='<section class="hm-box hm-sch"><div class="hm-h"><h2>📅 今天行程</h2><button type="button" class="hm-more" data-hmgo="calendar">看本週 ›</button></div>';
  if(!evs)sch+='<p class="hm-sub">讀取行程中…</p>';
  else{var all=evs.ev.filter(function(e){return e.all}),tm=evs.ev.filter(function(e){return !e.all}),bread=[];
    try{var hmG={};Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k],g=typeof mgRoot==='function'?mgRoot(k):k;if(!o.arrived&&liveItems(k).length&&isoD(arrivalOf(o))===tk&&!hmG[g]){hmG[g]=1;bread.push('🥯 '+oname(ORDERS[g]||o)+' 到貨')}})}catch(_){}
    if(all.length||bread.length)sch+='<div class="hm-all">'+all.map(function(e){return '<span>'+esc(e.t)+'</span>'}).join('')+bread.map(function(b){return '<span class="b">'+esc(b)+'</span>'}).join('')+'</div>';
    var put=false;tm.forEach(function(e){var st=hmMin(e),past=st<now;if(!past&&!put){sch+='<div class="hm-now"><span>現在</span><i></i></div>';put=true}
      var lc=e.loc&&!/^https?:/i.test(e.loc)?e.loc:'';sch+='<div class="hm-ev'+(past?' past':'')+'"><span class="hm-tm">'+e.s.slice(11,16)+'</span><div class="hm-eb k-'+esc(e.k)+'"><span>'+esc(e.t)+'</span>'+(lc?'<small>'+esc(lc)+'</small>':'')+'</div></div>'});
    if(tm.length&&!put)sch+='<div class="hm-now"><span>現在</span><i></i></div>';
    if(!all.length&&!tm.length&&!bread.length)sch+='<p class="hm-sub">今天沒有行程。</p>'}
  sch+='</section>';
  var rpS=function(r){var d=typeof rtMeta==='function'?rtMeta(r).due:'',n=d?rpDays(d):null;return n!=null&&n<=3?n:99};/* 12/4: links that expire within 3 days come first, with their 期限 */
  var ur=RD.filter(function(r){return !r.read&&r.url}).sort(function(a,b){var x=rpS(a),y=rpS(b);return x!==y?x-y:a.added<b.added?1:-1}).slice(0,2);
  var rd=ur.length?'<section class="hm-box hm-rd"><div class="hm-h"><h2>🔖 待閱讀</h2><button type="button" class="hm-more" data-hmgo="reading">全部 ›</button></div>'+ur.map(function(r){return '<a class="hm-link" href="'+esc(r.url)+'" target="_blank" rel="noopener"><span class="hm-t">'+esc(r.t)+'</span><small>'+(rpS(r)<99?'<b class="rp-tag rp-tw'+(rpS(r)<=2?' soon':'')+'">'+esc(rpDueTxt(rtMeta(r).due))+'</b> ':'')+esc(r.site||'')+'</small></a>'}).join('')+'</section>':'';
  return h+'<div class="hm-grid"><div class="hm-col">'+pri+sch+'</div><div class="hm-col">'+rem+hmTix(evs)+hmGigs(evs)+rd+'</div></div>'}
PAGES.today=homePage;

function hmToday(){var tk=isoD(TODAY),d=WL.filter(function(x){return x.d===tk})[0];if(!d){d={d:tk,items:[]};WL.unshift(d)}return d}
document.addEventListener('click',function(e){if(current()!=='today')return;var t=e.target.closest&&e.target.closest('[data-hmdone],[data-hmskip],[data-hmgo],[data-hmrv],[data-hmlater],[data-hmseen],[data-hmmail],[data-hmmove],[data-hmfeel],[data-hmsave],[data-hmundone]');if(!t)return;
  var d=t.dataset;
  /* 12/14 下一步 › 完成: mark it done (never toggle back), say so with 復原, and move the card on to the next one */
  if(d.hmdone&&t.closest('.hm-next')){var y=TD.filter(function(q){return q.id===d.hmdone})[0];if(y&&!y.done){y.done=isoD(TODAY);deskSave();render();toast('✅ 完成「'+y.t+'」',false,'<button type="button" data-hmundone="'+esc(y.id)+'">復原</button>')}return}
  if(d.hmundone){var z=TD.filter(function(q){return q.id===d.hmundone})[0];if(z){z.done='';deskSave();render()}if(toastEl)toastEl.hidden=true;return}
  if(d.hmdone){var x=TD.filter(function(q){return q.id===d.hmdone})[0];if(x){x.done=x.done?'':isoD(TODAY);deskSave();ckSet(t,!!x.done)}return}
  if(d.hmskip!==undefined){hmSkip++;render();return}
  if(d.hmgo){go(d.hmgo);return}
  if(d.hmmail!==undefined){tTab='mail';go('todo');return}
  if(d.hmrv!==undefined){hmRvOpen=true;render();var r=document.getElementById('hmRv');if(r)r.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(d.hmlater!==undefined){hmSet('later','1');render();return}
  if(d.hmseen){hmSet('seen_'+d.hmseen,'1');render();return}
  if(d.hmfeel){hmFeel=hmFeel===d.hmfeel?'':d.hmfeel;render();return}
  if(d.hmmove){var p=d.hmmove.split('|'),y=TD.filter(function(q){return q.id===p[0]})[0];if(!y)return;
    if(p[1]==='x'){TD.splice(TD.indexOf(y),1);toast('收掉了：'+y.t,false)}
    else{var B=hmRvDay(),to=p[1]==='1'?addDays(B,1):addDays(B,Math.max(1,6-B.getDay()));y.due=isoD(to);toast('改到 '+md(to)+'：'+y.t,false)}
    deskSave();render();return}
  if(d.hmsave!==undefined){var nt=document.getElementById('hmNote'),txt=((hmFeel?hmFeel+' ':'')+(nt?nt.value.trim():'')).trim();
    var hd=hmDay(isoD(hmRvDay()));hd.items.push({s:'復盤',t:txt||'收工 ✓',src:'me',key:'',edited:true,hide:false});
    hmGr.forEach(function(g){g=String(g||'').trim();if(g)hd.items.push({s:'感恩',t:g,src:'me',key:'',edited:true,hide:false})});hmGr=['','',''];hmRvOpen=false;deskSave();toast('🌙 收工！今天辛苦了',false);render();return}
});
document.addEventListener('input',function(e){if(e.target.id==='hmNote')hmNote=e.target.value;else if(e.target.dataset&&e.target.dataset.hmgr)hmGr[+e.target.dataset.hmgr]=e.target.value});
