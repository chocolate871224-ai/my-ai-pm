
(function(){
var TODAY=new Date();TODAY.setHours(0,0,0,0);
var NAV1=[['today','今天','i-home'],['todo','待辦清單','i-todo'],['calendar','行程日曆','i-cal'],['live','演出售票','i-tix'],['projects','案件進度','i-proj'],['worklog','工作日誌','i-log'],['reading','待閱讀','i-read'],['ideas','靈感筆記','i-idea']];
var NAV2=[['spending','我的消費','i-spend'],['bread','麵包貝果','i-bread']];

/* ---------- bread data: Wendy's real list ---------- */
// categories are editable (管理分類). per = how many units make one serving (one day).
var CATS=[
 {id:'plain',label:'空貝',emoji:'🥯',color:'#b7791f',per:1,unit:'顆'},
 {id:'filled',label:'夾餡',emoji:'🧀',color:'#d9468f',per:.5,unit:'顆'},
 {id:'slice',label:'酸種片',emoji:'🍞',color:'#5f8a1e',per:2,unit:'片'},
 {id:'other',label:'其他',emoji:'🥐',color:'#7d8590',per:1,unit:'個'}];
var SHEET_URL='https://docs.google.com/spreadsheets/d/1OQIZFtB58dPozx_AaMIydJBx4pOnnD3rz9lbucIpdB4/edit';
var CATIMG={"plain": "data:image/webp;base64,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", "filled": "data:image/webp;base64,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", "slice": "data:image/webp;base64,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"};
function catIco(c){return CATIMG[c.id]&&(!c.emoji||c.emoji===({plain:'🥯',filled:'🧀',slice:'🍞'})[c.id])?'<img class="cimg" src="'+CATIMG[c.id]+'" alt="">':c.emoji}
function cat(id){for(var i=0;i<CATS.length;i++)if(CATS[i].id===id)return CATS[i];return CATS[CATS.length-1]}
// the bagel's journey: making 製作中 → shipping 出貨中 → arrived 待取貨 → fridge 冰箱 → eaten (drag to 😋)
var STAGES=[
 {id:'making',label:'製作中',emoji:'🏭',ic:'i-oven',btn:'到店了',bulk:'整筆到店了',to:'shipping',empty:'沒有在做的貝果'},
 {id:'shipping',label:'待取貨',emoji:'📦',ic:'i-truck',btn:'取件',bulk:'全部取件',to:'fridge',empty:'沒有等你取的貝果'},
 {id:'fridge',label:'冷凍庫',emoji:'🧊',ic:'i-snow',btn:null,empty:'冷凍庫空空的'}];
var BOARD=['fridge','shipping','making'],CAP=12;
var FRIDGE='<svg class="fridge-ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><rect x="5" y="1.8" width="14" height="20" rx="3" fill="#eef7fc" stroke="#5f93b8" stroke-width="1.4"/><path d="M5 9.2h14" stroke="#5f93b8" stroke-width="1.4"/><path d="M8.2 4.6v2.4M8.2 12v4.4" stroke="#3f7299" stroke-width="1.8" stroke-linecap="round"/><path d="M7.5 21.8v1.2M16.5 21.8v1.2" stroke="#5f93b8" stroke-width="1.4" stroke-linecap="round"/></svg>';
function stIcon(st){return st.id==='fridge'?FRIDGE:st.emoji}
var PICKUP={'超商':'🏪','寄貨便':'🏪','面交':'🤝','宅配':'🏠'};
function pickOpts(src){return src==='resale'?['寄貨便','面交']:src==='group'?['寄貨便','面交','宅配']:['超商','宅配','面交']}
function fixPick(o){var p=pickOpts(o.source);if(p.indexOf(o.pickup)<0)o.pickup=p[0]}
var SOURCE={shop:{label:'店家購買',emoji:'🏬'},resale:{label:'網友收購',emoji:'👥'},group:{label:'社團團購',emoji:'📣'},'':{label:'來源未填',emoji:'✎'}};
var PLAT={
 IG:{label:'IG',svg:'<svg viewBox="0 0 24 24"><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".6" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#igg)"/><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.3" cy="7.7" r="1.1" fill="#fff"/></svg>'},
 Threads:{label:'Threads',svg:'<svg viewBox="0 0 24 24"><rect x="1" y="1" width="22" height="22" rx="6.5" fill="#111"/><text x="12" y="16.6" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="14" font-weight="700" fill="#fff">@</text></svg>'},
 LINE:{label:'LINE',svg:'<svg viewBox="0 0 24 24"><rect x="1" y="1" width="22" height="22" rx="6.5" fill="#06c755"/><path d="M12 5.6c-4 0-7.2 2.6-7.2 5.8 0 2.9 2.5 5.3 6 5.7.4.1.4.5.3 1l-.2 1.1c0 .3.3.6.6.4 2.9-1.6 7.7-4.6 7.7-8.2 0-3.2-3.2-5.8-7.2-5.8z" fill="#fff"/><text x="12" y="13.1" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="4.2" font-weight="800" fill="#06c755">LINE</text></svg>'}};
function platIco(p){return PLAT[p]?'<span class="pl-ico" aria-hidden="true">'+PLAT[p].svg+'</span>':''}
function platPicker(scope,cur){cur=cur||'';var other=!!cur&&!PLAT[cur];
  return '<div class="plat" role="group" aria-label="平台來源">'+Object.keys(PLAT).map(function(k){return '<button type="button" data-platpick="'+k+'" data-scope="'+scope+'" aria-pressed="'+(cur===k)+'">'+platIco(k)+PLAT[k].label+'</button>'}).join('')+
    '<button type="button" data-platpick="其他" data-scope="'+scope+'" aria-pressed="'+other+'"><span class="pl-ico" aria-hidden="true">✎</span>其他</button></div>'+
    (other?'<input class="plat-other" data-platother data-scope="'+scope+'" value="'+esc(cur==='其他'?'':cur)+'" placeholder="哪個平台，例如 FB 社團、蝦皮">':'')}
function setPlat(scope,v){if(scope==='form')form.platform=v;else if(scope==='paste')pasteSrc.platform=v;else{var o=ORDERS[scope.slice(2)];if(o){snap('修改訂單');o.platform=v}}render()}
function platList(){return '';var seen={};Object.keys(ORDERS).forEach(function(k){var p=ORDERS[k].platform;if(p)seen[p]=1});return '<datalist id="platList">'+Object.keys(seen).map(function(p){return '<option value="'+esc(p)+'">'}).join('')+'</datalist>'}
function whoTxt(o){return [o.platform==='其他'?'':o.platform,o.seller].filter(Boolean).join(' · ')}
function whoHTML(o){var a=[];if(o.platform&&o.platform!=='其他')a.push(platIco(o.platform)+esc(o.platform));if(o.seller)a.push(esc(o.seller));return a.join(' · ')}
function splitOrder(oid,brand){var o=ORDERS[oid];if(!o)return null;var its=items.filter(function(it){return it.order===oid&&(it.status==='making'||it.status==='shipping')&&(brand==null||it.brand===brand)});if(!its.length)return null;
  var n=addOrder({source:o.source,platform:o.platform||'',seller:o.seller,date:o.date,pickup:o.pickup,plan:o.plan,arrived:o.arrived,arrivedOn:o.arrivedOn});its.forEach(function(it){it.order=n});return n}
function orderLabel(o){var b={};items.forEach(function(it){if(it.order===o.id&&(it.status==='making'||it.status==='shipping'))b[it.brand]=1});var bs=Object.keys(b);return (o.source&&o.source!=='shop'?srcLabel(o.source)+(whoTxt(o)?' · '+whoTxt(o):'')+'：':'')+(bs.join('、')||'（空的）')+(o.date?' · '+md(parseD(o.date))+' 出貨':'')}
function srcLabel(k){return SOURCE[k]?SOURCE[k].label:'來源未填'}
function srcButtons(attr,cur){return Object.keys(SOURCE).filter(function(k){return k}).map(function(k){return '<button type="button" '+attr+'="'+k+'" aria-pressed="'+(cur===k)+'"><span class="e" aria-hidden="true">'+SOURCE[k].emoji+'</span> '+esc(SOURCE[k].label)+'</button>'}).join('')}
function addSource(label){label=label.trim();if(!label)return null;for(var k in SOURCE)if(SOURCE[k].label===label)return k;var id='c'+Date.now().toString(36);SOURCE[id]={label:label,emoji:'📦'};return id}
var ADDSRC='<span class="addsrc"><input data-newsrc placeholder="新增來源，例如：團購、實體門市"><button type="button" class="btn sm" data-addsrc>新增</button></span>';
function stage(id){for(var i=0;i<STAGES.length;i++)if(STAGES[i].id===id)return STAGES[i]}
var HOMES=['台北','高雄'], here='台北';
// an order = one purchase: shop order (one brand, shipped to a store) or a resale buy-up (one seller, many brands)
var ORDERS={}, oid=0, uid=0, items=[];
function nid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function addOrder(o){var n=0;Object.keys(ORDERS).forEach(function(k){var m=/^o(\d+)$/.exec(k);if(m)n=Math.max(n,+m[1])});var id='o'+(n+1);o.id=id;ORDERS[id]=o;return id}
function dropEmptyOrder(oid){if(oid&&ORDERS[oid]&&!items.some(function(x){return x.order===oid}))delete ORDERS[oid]}
function seed(status,orderId,brand,list,home){list.forEach(function(x){items.push({id:nid('i'),name:x[0],qty:x[1],cat:x[2],guess:!!x[3],brand:brand,status:status,order:orderId,home:home||null,price:0})})}
var eaten=[];
var catFilter=null, showCats=false, showForm=false, flash='', editSrc=null, mTab='fridge';
var editId=null, delArm=false, guessId=null, pickKey=null, picked={}, pickTo='__new';
var pasteSrc={source:'resale',seller:''};
var showPaste=false, pasteText='', parsed=null, pendingPick=null, homeOpen={};
var folded={}; // making groups start folded
function newRow(b,c){return {brand:b||'',name:'',qty:1,cat:c||'filled',price:''}}
var form={source:'shop',seller:'',status:'making',date:'',pickup:'超商',home:'台北',rows:[newRow()]};

/* undo: snapshot before every change */
var undoStack=[];
function snap(label){undoStack.push({i:JSON.stringify(items),o:JSON.stringify(ORDERS),e:JSON.stringify(eaten),c:JSON.stringify(CATS),label:label});if(undoStack.length>30)undoStack.shift();setTimeout(scheduleSave,0)}
function undo(){var h=undoStack.pop();if(!h)return;items=JSON.parse(h.i);ORDERS=JSON.parse(h.o);eaten=JSON.parse(h.e);CATS=JSON.parse(h.c);render();scheduleSave();toast('已復原：'+h.label,false)}
var toastEl=null,toastT=null;
function toast(msg,canUndo,extra){
  if(!toastEl){toastEl=document.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl);
    toastEl.addEventListener('click',function(e){var a=e.target.closest('[data-adj]');if(a){adjEat(a.dataset.id,+a.dataset.v);return}if(e.target.closest('[data-undo]')){undo();return}if(!e.target.closest('button')){clearTimeout(toastT);toastEl.hidden=true}})}
  toastEl.innerHTML='<span>'+esc(msg)+'</span>'+(extra||'')+(canUndo?'<button type="button" data-undo>復原</button>':'');
  toastEl.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){toastEl.hidden=true},6000);
}

var LOAF=8; // a whole sourdough loaf is guessed as 8 slices until you set the real count
function iu(it){return (it.cat==='slice'&&it.unit)||cat(it.cat).unit}
function isLoaf(it){return it.cat==='slice'&&iu(it)==='顆'}
function cq(it){return isLoaf(it)?it.qty*LOAF:it.qty}
function srv(it){return cq(it)/cat(it.cat).per}
function fmt(n){return (Math.round(n*10)/10).toString()}
function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function md(d){return (d.getMonth()+1)+'/'+d.getDate()}
function parseD(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function qtyTxt(it){var u=iu(it);return it.qty===.5?'半'+u:fmt(it.qty)+' '+u}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(n){return 'NT$'+Math.round(n).toLocaleString()}
function byId(id){for(var i=0;i<items.length;i++)if(items[i].id===id)return items[i]}
/* 12/9 (approved): the freezer counts bagels (顆) in the freezer on screen, same as the summary card */
function bgQty(l){return fmt(spaceSum(l))}
function sum(list){return list.reduce(function(a,it){return a+srv(it)},0)}
function inStage(s){return items.filter(function(it){return it.status===s})}

function meetup(o){return !!o&&/面交|自取/.test(o.pickup||'')}
/* 面交／自取 has no 運送中: the order goes straight from 製作中 to 待取貨 on the meet-up day */
function shipped(o){return !!(o&&o.date&&!meetup(o)&&parseD(o.date)<=TODAY)}
function meetLabel(o){var d=parseD(o.date),t=isoD(d)===isoD(TODAY);return '🤝 '+(t?'今天面交':md(d)+' 面交')}
function cloneOrder(o,arrived){return addOrder({source:o.source||'',platform:o.platform||'',seller:o.seller||'',date:o.date||null,pickup:o.pickup||'超商',plan:o.plan||'台北',arrived:!!arrived,arrivedOn:arrived?(o.arrivedOn||isoD(TODAY)):null})}
/* one order = one stage: 待取貨 items mark the order arrived; if an order has items in both columns, the minority side moves to a copy of the order */
function syncOrders(){if(mode!=='loading'&&mode!=='slow'){omAuto();omApply();omArrToast()}/* 12/16: mails first, so every page counts an arrived order under 待取貨 */
  Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k],mk=[],sh=[];items.forEach(function(it){if(it.order!==k)return;if(it.status==='making')mk.push(it);else if(it.status==='shipping')sh.push(it)});
    if(mk.length&&sh.length){if(o.arrived){var n=cloneOrder(o,false);mk.forEach(function(it){it.order=n})}else{var n2=cloneOrder(o,true);sh.forEach(function(it){it.order=n2})}}
    else if(sh.length&&!o.arrived){o.arrived=true;o.arrivedOn=o.arrivedOn||isoD(TODAY)}
    else if(mk.length&&o.arrived){o.arrived=false;o.arrivedOn=null}});
}
function moveTo(it,status,date,home){if(status==='fridge'&&(it.status!=='fridge'||!it.added))it.added=isoD(TODAY);if(status!=='fridge')it.added='';it.status=status;if(status==='fridge')it.home=home||it.home||here}
function place(it,refId,before){
  items.splice(items.indexOf(it),1);
  var ref=refId?byId(refId):null;
  if(!ref){items.push(it);return}
  var i=items.indexOf(ref);items.splice(before?i:i+1,0,it);
}
function eatOne(it){
  var c=cat(it.cat),used=Math.min(c.per,it.qty);
  it.qty=Math.max(0,Math.round((it.qty-c.per)*10)/10);
  eaten.unshift({d:md(TODAY),n:it.name,b:it.brand,per:used,id:it.id});
  if(it.qty<=0)it.status='done';
}

// each brand gets a stable hue → soft chip with a 1-letter avatar
function brandHue(b){var h=0;for(var i=0;i<b.length;i++)h=(h*31+b.charCodeAt(i))%360;return h}
function brandChip(b,sm){return '<span class="bchip'+(sm?' sm':'')+'" style="--h:'+brandHue(b)+'"><span class="bav">'+esc(Array.from(b)[0])+'</span>'+esc(b)+'</span>'}
function card(it,isNext){
  var c=cat(it.cat),st=stage(it.status);
  if(catFilter&&it.cat!==catFilter)return '';
  var pk=pickKey&&pickKey===it.order+it.status;
  return '<div class="bcard'+(isNext?' is-next':'')+(pk?' picking'+(picked[it.id]?' on':''):'')+'" data-id="'+it.id+'">'+
    (pk?'<span class="pchk" aria-hidden="true">'+(picked[it.id]?'✓':'')+'</span>':'')+
    '<span class="grip" aria-hidden="true"><svg viewBox="0 0 10 16"><circle cx="3" cy="3" r="1.3"/><circle cx="7" cy="3" r="1.3"/><circle cx="3" cy="8" r="1.3"/><circle cx="7" cy="8" r="1.3"/><circle cx="3" cy="13" r="1.3"/><circle cx="7" cy="13" r="1.3"/></svg></span>'+
    '<span class="cemo" style="background:'+c.color+'26" title="'+esc(c.label)+'">'+catIco(c)+'</span>'+
    '<span class="bc-name">'+esc(it.name)+'</span>'+
    (it.guess?'<button type="button" class="guess-btn" data-guess="'+it.id+'" title="這是我依品名猜的種類，點一下確認或改掉"><span class="gl">'+esc(cat(it.cat).label)+'</span>？</button>':'')+
    '<span class="bmeta">'+(isNext?'<span class="next">下一個吃</span>':'')+brandChip(it.brand,1)+'<span class="bq">'+qtyTxt(it)+'</span></span>'+
    (it.status==='fridge'?'<button class="eat" type="button" data-eat="'+it.id+'">吃掉</button>':'')+
    '</div>';
}
function orderGroup(o,list,st){
  var key=o.id+st.id,fold=(key in folded)?folded[key]:st.id==='making',s=SOURCE[o.source]||SOURCE[''],brands={};list.forEach(function(it){brands[it.brand]=1});
  var bkeys=Object.keys(brands),who=o.source==='shop'?esc(o.seller||bkeys.join('、')||'店家購買'):(o.source?esc(srcLabel(o.source))+(whoHTML(o)?' · '+whoHTML(o):''):'來源未填');
  var meta=(st.id==='making'?(o.date?(meetup(o)?meetLabel(o):shipped(o)?'<b class="intransit">🚚 已出貨・運送中</b> '+md(parseD(o.date))+' 出貨':md(parseD(o.date))+' 出貨'):'出貨日未填'):PICKUP[o.pickup]+' '+o.pickup+(o.arrivedOn?' · '+md(parseD(o.arrivedOn))+' 到店':''));
  var h='<div class="grp" data-order="'+o.id+'"><div class="grp-h one">'+
    '<button type="button" class="fold" data-fold="'+key+'" aria-expanded="'+!fold+'" aria-label="收合">'+(fold?'▸':'▾')+'</button>'+
    '<button type="button" class="src'+(o.source?'':' unset')+'" data-src="'+o.id+'"><span class="e" aria-hidden="true">'+s.emoji+'</span>'+who+'</button>'+
    '<span class="gcnt">'+(st.id==='making'&&o.date?(meetup(o)?meetLabel(o)+' · ':shipped(o)?'🚚 運送中 · ':md(parseD(o.date))+' · '):'')+list.length+' 項</span></div>'+
    (fold?'':'<div class="grp-sub"><span><span class="ocode" title="試算表裡的訂單編號">'+o.id+'</span> '+meta+'</span>'+(list.length>1&&o.id!=='none'?'<button type="button" class="mini" data-pick="'+key+'">✂️ 拆單</button>':'')+''+''+'</div>');
  if(!fold&&!list.length)h+='<div class="empty-ord"><span>這筆還是空的<br>把卡片拖進來，或在別筆訂單按「✂️ 拆單」移過來</span><button type="button" class="mini" data-delord="'+o.id+'">刪掉這筆</button></div>';
  if(!fold&&pickKey===key){var np=list.filter(function(it){return picked[it.id]}).length;
    h+='<div class="pickbar"><div class="pb-t">點要拆出去的品項 · 已選 <b>'+np+'</b> 項</div><div class="pb-r"><select data-pickto aria-label="移到哪筆訂單"><option value="__new">＋ 新的一筆訂單</option>'+Object.keys(ORDERS).filter(function(k){return k!==o.id&&(ORDERS[k].stage||items.some(function(x){return x.order===k&&(x.status==='making'||x.status==='shipping')}))}).map(function(k){return '<option value="'+k+'"'+(pickTo===k?' selected':'')+'>移到 '+k+'：'+esc(orderLabel(ORDERS[k]))+'</option>'}).join('')+'</select>'+
       '<button type="button" class="btn sm primary" data-pickgo="'+o.id+'"'+(np?'':' disabled')+'>拆出去</button><button type="button" class="mini" data-pickx>取消</button></div></div>'}
  if(editSrc===o.id){
    h+='<div class="srcedit"><label><span class="flabel">來源</span><select data-oid="'+o.id+'" data-ok="source">'+Object.keys(SOURCE).filter(function(k){return k}).map(function(k){return '<option value="'+k+'"'+(o.source===k?' selected':'')+'>'+SOURCE[k].emoji+' '+esc(SOURCE[k].label)+'</option>'}).join('')+'<option value=""'+(!o.source?' selected':'')+'>未填</option></select></label>'+(o.source?'':'<label class="full"><span class="flabel">沒有適合的來源</span>'+ADDSRC.replace('data-addsrc','data-addsrc="'+o.id+'"')+'</label>')+
       (o.source==='shop'?'<label><span class="flabel">店家名稱</span><input data-oid="'+o.id+'" data-ok="seller" value="'+esc(o.seller)+'" placeholder="哪一家店"></label>':o.source?'<div class="full"><span class="flabel">平台來源</span>'+platPicker('o:'+o.id,o.platform)+'</div><label><span class="flabel">'+(o.source==='group'?'團主名稱':'對方名稱')+'</span><input data-oid="'+o.id+'" data-ok="seller" value="'+esc(o.seller)+'" placeholder="帳號或暱稱"></label>'+platList():'')+
       '<label><span class="flabel">出貨日</span><input type="date" data-oid="'+o.id+'" data-ok="date" value="'+(o.date||'')+'"></label>'+
       '<label><span class="flabel">取貨方式</span><select data-oid="'+o.id+'" data-ok="pickup">'+Object.keys(PICKUP).map(function(k){return '<option'+(o.pickup===k?' selected':'')+'>'+k+'</option>'}).join('')+'</select></label>'+
       '<button type="button" class="btn sm" data-src="'+o.id+'">完成</button></div>';
  }
  if(!fold){var bk=Object.keys(brands);h+='<div class="grp-items">'+bk.map(function(b){return list.filter(function(it){return it.brand===b}).map(function(it){return card(it,false)}).join('')}).join('')+'</div>'}
  return h+'</div>';
}

function pad(n){return ('0'+n).slice(-2)}
// what happens next for the freezer in the home you're in
function forecast(fs,A,S,Mk,FO,other){
  if(A.length){var e2=addDays(TODAY,Math.max(0,Math.floor(fs+sum(A))-1));return {k:'接下來',v:'先取件',d:'<b class="warn">'+A.length+' 項等取貨</b> · 取完可以吃到 '+md(e2)}}
  if(S.length)return {k:'接下來',v:'等取件',d:S.length+' 項已到店'};
  var end=addDays(TODAY,Math.max(0,Math.floor(fs)-1));
  var ds=Mk.map(function(it){return ORDERS[it.order]&&ORDERS[it.order].date}).filter(Boolean).sort();
  if(!ds.length)return {k:'接下來',v:'沒有下一批',d:here+' '+md(end)+' 吃完'};
  var arr=addDays(parseD(ds[0]),2),gap=Math.round((arr-addDays(end,1))/864e5);
  if(gap>0)return {k:'斷糧預警',v:'會空 '+gap+' 天',d:'<b class="warn">下一批 '+md(parseD(ds[0]))+' 才出貨</b>'+(sum(FO)?' · '+other+'有 '+fmt(sum(FO))+' 份可以帶':'')};
  return {k:'接下來',v:'來得及',d:'下一批 '+md(parseD(ds[0]))+' 出貨'};
}
/* ---------- freezer-first demo helpers ---------- */
var ANI={making:'<svg class="ic ani ani-oven" viewBox="0 0 20 20"><rect x="3.5" y="3.5" width="13" height="13" rx="2"/><path d="M3.5 7.5h13"/><rect class="glow" x="6.5" y="10" width="7" height="4" rx="1" stroke="none"/><rect x="6.5" y="10" width="7" height="4" rx="1"/></svg>',
 shipping:'<svg class="ic ani ani-truck" viewBox="0 0 20 20"><path d="M2.5 5.5h9v8h-9zM11.5 8.5h3l3 3v2h-6"/><circle cx="6" cy="14.5" r="1.5"/><circle cx="14.5" cy="14.5" r="1.5"/></svg>',
 fridge:'<svg class="ic ani ani-snow" viewBox="0 0 20 20"><path d="M10 2.5v15M3.5 6.2l13 7.6M16.5 6.2l-13 7.6M8 4l2 1.6L12 4M8 16l2-1.6 2 1.6"/></svg>'};
var LOW_DAYS=4, FULL_LEFT=2;
function isoD(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function sf(it){return it.cat==='slice'?.25:1}
function spaceSum(list){return list.reduce(function(a,it){return a+(it?cq(it)*sf(it):0)},0)}
function qtySum(list){return list.reduce(function(a,it){return a+it.qty},0)}
function ordersOf(list){var o={};list.forEach(function(it){o[it.order||'none']=1});return Object.keys(o)}
function liveItems(oid){return items.filter(function(it){return it.order===oid&&(it.status==='making'||it.status==='shipping')})}
function arrivalOf(o){if(o.arrived)return TODAY;if(o.date){var d=addDays(parseD(o.date),2);return d<TODAY?TODAY:d}return addDays(TODAY,1)}
function freedBy(list,d,m){var b=d*m,f=0;for(var i=0;i<list.length&&b>0;i++){var it=list[i],c=cat(it.cat),dd=cq(it)/c.per,tk=Math.min(dd,b);b-=tk;f+=tk*c.per*sf(it)}return f}
function homeOf(o){return o.plan||'台北'}
function fitOf(o){
  var h=homeOf(o),list=inStage('fridge').filter(function(it){return it.home===h}),need=spaceSum(liveItems(o.id)),d=Math.round((arrivalOf(o)-TODAY)/864e5);
  var extra=Object.keys(ORDERS).map(function(k){return ORDERS[k]}).filter(function(x){return x!==o&&homeOf(x)===h&&liveItems(x.id).length&&arrivalOf(x)<arrivalOf(o)}).reduce(function(a,x){return a+spaceSum(liveItems(x.id))},0);
  var used=spaceSum(list)+extra,f1=CAP-used+freedBy(list,d,1),f15=CAP-used+freedBy(list,d,1.5);
  if(f1>=need)return {k:'ok',d:d};
  if(f15>=need)return {k:'rush',d:d,short:Math.round((need-f1)*10)/10};
  return {k:'over',d:d,short:Math.round((need-f15)*10)/10};
}
function fitTag(o){if(!liveItems(o.id).length)return '';var f=fitOf(o);return '<span class="fit '+f.k+'">'+(f.k==='ok'?'放得下':f.k==='rush'?'要加速':'放不下')+'</span>'}
function waitDays(o){return o.arrivedOn?Math.max(1,Math.round((TODAY-parseD(o.arrivedOn))/864e5)+1):1}
function oname(o){var b={};liveItems(o.id).forEach(function(it){b[it.brand]=1});return o.source&&o.source!=='shop'?(whoTxt(o)||srcLabel(o.source)):Object.keys(b).join('、')}
function incomingTo(h){return Object.keys(ORDERS).filter(function(k){return liveItems(k).length&&homeOf(ORDERS[k])===h})}
/* inventory level, like a shop's stock warning */
function stockLevel(h){
  var list=inStage('fridge').filter(function(it){return it.home===h}),used=spaceSum(list),left=CAP-used,days=sum(list),coming=incomingTo(h).length;
  if(left<0)return {k:'over',t:'放不下了',d:'超出 '+fmt(-left)+' 顆，先吃掉或送出'};
  if(left<=FULL_LEFT)return {k:'full',t:'快放不下了',d:'只剩 '+fmt(left)+' 顆的位置，先別下單'};
  if(days<=LOW_DAYS&&!coming)return {k:'low',t:'可以下單了',d:'只夠吃 '+Math.max(0,Math.floor(days))+' 天，還能放 '+fmt(left)+' 顆'};
  return {k:'ok',t:'庫存正常',d:'還能放 '+fmt(left)+' 顆'+(coming?' · 有 '+coming+' 筆進貨中':'')};
}
function spaceHTML(list){var lv=stockLevel(here);return '<div class="stock-alert lv-'+lv.k+'"><span class="dot"></span><div><b>'+lv.t+'</b><small>'+lv.d+'</small></div></div>'}
function alertsHTML(){
  var out=[],h=here,lv=stockLevel(h);
  if(lv.k!=='ok')out.push({c:lv.k==='low'?'blue':'',t:'<b>'+h+'冷凍庫：'+lv.t+'</b><small>'+lv.d+'</small>'});
  incomingTo(h).forEach(function(k){var o=ORDERS[k],f=fitOf(o),when=f.d===0?'今天':md(arrivalOf(o));
    if(f.k==='rush')out.push({c:'',t:'<b>'+when+' '+esc(oname(o))+' 到貨，要先清出 '+fmt(f.short)+' 顆的位置</b><small>到貨前每天吃 1.5 顆就來得及</small>'});
    if(f.k==='over')out.push({c:'',t:'<b>'+when+' '+esc(oname(o))+' 到貨，差 '+fmt(f.short)+' 顆的位置</b><small>每天吃 1.5 顆也來不及，建議先釋出或送親友（先挑吃過的口味）</small>'});
    if(o.arrived)out.push({c:'blue',t:'<b>'+esc(oname(o))+' 已到店，等取件第 '+waitDays(o)+' 天</b><small>'+liveItems(k).length+' 項</small>'});
    else if(meetup(o)&&o.date&&parseD(o.date)<=TODAY)out.push({c:'blue',t:'<b>'+(isoD(parseD(o.date))===isoD(TODAY)?'今天':md(parseD(o.date))+' ')+'跟 '+esc(oname(o))+' 面交</b><small>拿到後按「放進冷凍庫」</small>'});
    else if(shipped(o))out.push({c:'blue',t:'<b>'+esc(oname(o))+' 已出貨，運送中</b><small>'+md(parseD(o.date))+' 出貨 · 到店後把訂單卡拖到「待取貨」</small>'});
  });
  if(!out.length)return '';
  return '<div class="alerts">'+out.slice(0,3).map(function(a){return '<div class="alert '+a.c+'"><span class="dot"></span><div class="txt">'+a.t+'</div></div>'}).join('')+'</div>';
}
function fsumHTML(used,end,fs,wait){
  var pct=Math.min(100,used/CAP*100),left=CAP-used,os=incomingTo(here).map(function(k){return ORDERS[k]}).sort(function(a,b){return arrivalOf(a)-arrivalOf(b)});
  var facts=[];
  facts.push(end?'<li>夠吃到 <b>'+end+'</b><span class="sub">'+Math.max(1,Math.floor(fs))+' 天</span></li>':'<li><b>冷凍庫空了</b></li>');
  var fitTxt=function(need){return need<=left?'<span class="sub ok">放得下</span>':'<span class="sub warn">差 '+fmt(need-left)+' 顆</span>'};
  var ready=os.filter(function(o){return o.arrived}),later=os.filter(function(o){return !o.arrived});
  if(ready.length){var rq=ready.reduce(function(t,o){return t+qtySum(liveItems(o.id))},0);
    facts.push('<li class="warn"><b>'+ready.length+' 筆</b>等你取件・'+fmt(rq)+' 顆'+fitTxt(rq)+'</li>')}
  else if(wait)facts.push('<li class="warn"><b>'+wait+' 筆</b>等你取件</li>');
  if(later.length){var o=later[0],f=fitOf(o),n=fmt(qtySum(liveItems(o.id)));
    facts.push('<li>下一批 <b>'+md(arrivalOf(o))+'</b> 進 '+n+' 顆'+(f.k==='ok'?'<span class="sub ok">放得下</span>':'<span class="sub warn">'+(f.k==='rush'?'先清出 ':'差 ')+fmt(f.short)+' 顆</span>')+'</li>')}
  else if(!ready.length)facts.push('<li>沒有新貨要進'+here+'</li>');
  return '<section class="fsum'+(left<0?' over':left<=FULL_LEFT?' full':'')+'"><div class="fs-top"><span class="k">'+here+'冷凍庫</span><span class="fs-n"><b>'+fmt(used)+'</b> / '+CAP+' 顆</span><span class="fs-left">'+(left<0?'超出 '+fmt(-left)+' 顆':'還能放 '+fmt(left)+' 顆')+'</span></div>'+
    '<div class="fs-bar"><i style="width:'+pct+'%"></i></div><ul class="fs-facts">'+facts.join('')+'</ul></section>';
}
function nextStat(){
  var os=incomingTo(here).map(function(k){return ORDERS[k]}).sort(function(a,b){return arrivalOf(a)-arrivalOf(b)});
  if(!os.length)return stat('下一批','沒有','','到'+here+'的訂單');
  var o=os[0],f=fitOf(o);
  return stat('下一批',f.d===0?'今天':md(arrivalOf(o)),'',f.k==='ok'?'放得下':'<b class="warn">'+(f.k==='rush'?'要先清出 ':'差 ')+fmt(f.short)+' 顆</b>');
}
function normalize(){
  if(SOURCE.resale&&SOURCE.resale.emoji==='🤝')SOURCE.resale.emoji='👥';
  if(!SOURCE.group)SOURCE.group={label:'社團團購',emoji:'📣'};
  if(SOURCE.shop&&SOURCE.shop.label==='店家直購')SOURCE.shop.label='店家購買';
  CATS.forEach(function(c){if(c.id==='slice'&&+c.per===2.5)c.per=2});
  items.forEach(function(it){if(it.cat==='slice'&&!it.unit&&+it.qty===8&&/蘭姆無花果可可/.test(it.name)){it.unit='顆';it.qty=1}});
  var ago=isoD(addDays(TODAY,-2));
  items.forEach(function(it){if(it.status==='arrived'){it.status='shipping';var o=ORDERS[it.order];if(o){o.arrived=true;o.arrivedOn=o.arrivedOn||ago}}});
  items.forEach(function(it){if(it.status==='shipping'){var o=ORDERS[it.order];if(!o||!o.arrived)it.status='making'}});
  var loose=null;items.forEach(function(it){var live=it.status==='making'||it.status==='shipping';
    if(it.order&&!ORDERS[it.order])ORDERS[it.order]={id:it.order,source:'',seller:'',date:null,pickup:'超商',plan:'台北'};
    else if(!it.order&&live){loose=loose||addOrder({source:'',seller:'',date:null,pickup:'超商',plan:'台北'});it.order=loose}});
  Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];o.id=o.id||k;if(!o.plan)o.plan='台北';if(!o.pickup)o.pickup='超商'});
  if(ORDERS.o1&&!ORDERS.o1.source){ORDERS.o1.source='resale';ORDERS.o1.seller='小麥的冷凍庫'}
  ['o2','o3'].forEach(function(k){if(ORDERS[k]&&!ORDERS[k].source)ORDERS[k].source='shop'});
}
function pulse(id){var el=document.getElementById(id);if(!el)return;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');setTimeout(function(){el.classList.remove('go')},2600)}
function flyEmo(from,to,emo){var f=document.createElement('span');f.className='fly';if(emo.charAt(0)==='<')f.innerHTML=emo;else f.textContent=emo;document.body.appendChild(f);
  f.style.transform='translate('+(from.x-13)+'px,'+(from.y-13)+'px)';
  requestAnimationFrame(function(){requestAnimationFrame(function(){f.style.transform='translate('+(to.x-13)+'px,'+(to.y-13)+'px) scale(.8)'})});
  setTimeout(function(){f.remove()},600)}
/* put picked-up bagels into the freezer: door opens, they slide in, door shuts and frosts */
function putAway(ids,hm,from){
  var list=ids.map(byId).filter(Boolean);if(!list.length)return;
  function commit(){snap('取件 '+list.length+' 項');list.forEach(function(x){moveTo(x,'fridge',null,hm);place(x,null)});render();
    var c2=document.querySelector('.st-fridge');if(c2&&hm===here){var b=document.createElement('div');b.className='frost-burst';c2.appendChild(b);setTimeout(function(){b.remove()},800)}
    pulse('ico-fridge');toast(list.length+' 項放進'+hm+'冷凍庫',true)}
  var door=document.getElementById('door'),col=document.querySelector('.st-fridge');
  if(hm!==here||!door||!col||getComputedStyle(col).display==='none'){
    var seg=document.querySelector('.homeseg [data-home="'+hm+'"]');
    if(seg){var r=seg.getBoundingClientRect();flyEmo(from||{x:innerWidth/2,y:innerHeight*.7},{x:r.left+r.width/2,y:r.top+r.height/2},'🧊')}
    setTimeout(commit,560);return}
  door.className='door shut';
  setTimeout(function(){door.className='door open';var r=col.getBoundingClientRect(),to={x:r.left+r.width/2,y:r.top+90},n=0;
    (function next(){if(n>=Math.min(list.length,4)){setTimeout(function(){door.className='door shut';setTimeout(commit,380)},150);return}
      flyEmo(from||{x:innerWidth/2,y:innerHeight-60},to,catIco(cat(list[n].cat)));n++;setTimeout(next,140)})()},360);
}
var fx=null;
function fxClose(){if(fx){fx.remove();fx=null}}
function fxOpen(html){fxClose();fx=document.createElement('div');fx.innerHTML=html;document.body.appendChild(fx);return fx}
/* the receipt printer for a new intake slip */
function printReceipt(rows,o,status,opt){
  opt=opt||{};
  var tot=Math.round(rows.reduce(function(a,r){return a+(+r.qty||0)},0)*10)/10,f=(o&&rows.length)?fitOf(o):null,st=status==='shipping'?'shipping':status==='fridge'?'fridge':'making';
  var src=o?(o.source?srcLabel(o.source):''):srcLabel(pasteSrc.source),seller=o?o.seller:pasteSrc.seller;
  var d=new Date(),tm=d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()+' · '+pad(d.getHours())+':'+pad(d.getMinutes());
  var m=o&&/^o(\d+)$/.exec(o.id||''),no=('000'+(m?m[1]:Object.keys(ORDERS).length)).slice(-4);
  var who=[src,seller].filter(Boolean).map(esc).join(' · ');
  var body=rows.length?
    rows.map(function(r){return '<div class="ln"><span>'+esc(r.brand)+' '+esc(r.name)+'</span><span>x'+r.qty+'</span></div>'}).join('')+
      '<hr><div class="ln tot"><span>BAGELS</span><span>'+tot+'</span></div>'+
      (f?'<hr><div class="ln"><span>放'+homeOf(o)+'</span><span>'+(f.k==='ok'?'放得下':f.k==='rush'?'要加速':'放不下')+'</span></div>':''):
    '<div class="ln"><span>訂單</span><span>'+esc(o?o.id:'')+'</span></div><div class="ln"><span>階段</span><span>'+stage(st).label+'</span></div><hr><div class="c">還沒有品項<br>把卡片拖進來就會加入</div>';
  fxOpen('<div class="fx-scrim"></div><div class="printer"><div class="printer-slot"></div><div class="paper-clip"><div class="paper">'+RC_TAPE_HTML+'<div class="rbrand">'+RC_BAGEL_SVG+'Wen\'s Bagel</div><div class="c">bagel shop · No. '+no+'</div><div class="c">'+tm+'</div>'+(who?'<div class="c">'+who+'</div>':'')+'<hr>'+
    body+'<hr><div class="bye">好好吃，不要再買了 =^.^=</div>'+rcBarsHTML(no)+'<div class="c">wens.desk</div></div></div><button type="button" class="btn primary" data-fx="filed">收進'+stage(st).label+'</button></div>');
  fx.querySelector('[data-fx="filed"]').addEventListener('click',function(){
    rcFile(this,fx.querySelector('.printer'),st,function(){fxClose();mTab=st;render();rcLand(st);toast(opt.msg||'進貨單收好了',true);if(opt.after)opt.after()});
  });
}
function crumbFx(x,y){for(var i=0;i<14;i++){var c=document.createElement('span');c.className='crumb';var a=Math.random()*Math.PI*2,r=50+Math.random()*60;c.style.left=x+'px';c.style.top=y+'px';c.style.setProperty('--dx',Math.cos(a)*r+'px');c.style.setProperty('--dy',(Math.sin(a)*r-20)+'px');c.style.background=['#d9a066','#b7791f','#f1d3a1','#8a5a2b'][i%4];document.body.appendChild(c);setTimeout(function(n){return function(){n.remove()}}(c),900)}}
function adjBtns(id){return '<span class="adj"><button type="button" data-adj data-id="'+id+'" data-v="-0.5" aria-label="少吃半個">−</button><button type="button" data-adj data-id="'+id+'" data-v="0.5" aria-label="多吃半個">＋</button></span>'}
/* after eating: a toast you can adjust, or — when it is the last one — the finish moment and a rating */
function afterEat(it){
  if(it.status!=='done'){var e0=eaten[0];toast('吃了 '+it.name+' '+(e0.per===.5?'半顆':fmt(e0.per)+' '+iu(it)),true,adjBtns(it.id));return}
  var y=fxOpen('<div class="yum"><span class="big">😋</span><span class="cap">'+esc(it.name)+' 吃完了</span></div>');crumbFx(innerWidth/2,innerHeight*.42);
  setTimeout(function(){var b=y.querySelector('.big');if(b){b.textContent='🍽️';b.style.animation='none';void b.offsetWidth;b.style.animation=''}},650);
  setTimeout(function(){rateSheet(it)},1400);
}
function adjEat(id,v){
  var it=byId(id),e0=eaten[0];if(!it||!e0)return;
  var nq=Math.max(0,Math.round((it.qty-v)*10)/10);e0.per=Math.max(0,Math.round((e0.per+(it.qty-nq))*10)/10);it.qty=nq;
  if(nq<=0){it.status='done';render();afterEat(it);return}
  if(it.status==='done')it.status='fridge';
  render();toast('這次吃 '+fmt(e0.per)+' '+iu(it)+'，還剩 '+fmt(it.qty),true,adjBtns(id));
}
function rateSheet(it){var i=0;for(;i<eaten.length;i++)if(eaten[i].id===it.id)break;if(i<eaten.length)reviewSheet(i)}
var STAR='M22 3.5l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L22 32.2l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8z';
function dToIso(d){var m=/^(\d{1,2})\/(\d{1,2})$/.exec(d||'');if(!m)return '';var x=new Date(TODAY.getFullYear(),+m[1]-1,+m[2]);if(x>TODAY)x.setFullYear(x.getFullYear()-1);return isoD(x)}
function reviewSheet(i){
  var e=eaten[i];if(!e)return;var it=e.id?byId(e.id):null,c=it?cat(it.cat):cat(guessCat(e.n,'',null).cat),o=it&&ORDERS[it.order],val=+e.r||0;
  var from=o?(srcLabel(o.source)+(o.seller?' · '+esc(o.seller):'')):'';
  var st='';for(var k=1;k<=5;k++)st+='<button type="button" class="bst" data-bst="'+k+'" aria-label="'+k+' 顆星"><svg viewBox="0 0 44 44"><path class="bg" d="'+STAR+'"/></svg><svg viewBox="0 0 44 44"><path class="fg" d="'+STAR+'"/></svg></button>';
  fxOpen('<div class="fx-scrim" data-fx="close"></div><div class="rv" role="dialog" aria-label="心得紀錄">'+
    '<div class="rv-head"><span class="rv-ico" style="background:'+c.color+'26">'+catIco(c)+'</span><div><div class="rv-name">'+esc(e.n)+'</div><div class="rv-brand">'+esc(e.b||'')+'</div>'+(from?'<div class="rv-src">來自「'+from+'」</div>':'')+'</div><button type="button" class="rv-x" data-fx="close" aria-label="關閉">✕</button></div>'+
    '<div><h3>我的評分</h3><div class="big-stars" role="group" aria-label="評分">'+st+'</div><div class="score"><b id="rvScore"></b><span>點星星左半邊是半顆</span><button type="button" data-fx="clear">清除評分</button></div></div>'+
    '<div><h3>我的筆記</h3><textarea id="rvNote" maxlength="2000" placeholder="記下吃起來的口感、喜歡的地方，或下次想不想再買。">'+esc(e.note||'')+'</textarea><div class="cnt2"><span id="rvCnt">0</span> / 2000</div></div>'+
    '<div><h3>哪天吃的</h3><input id="rvDate" type="date" value="'+dToIso(e.d)+'"></div>'+
    '<div class="rv-foot"><button type="button" class="del" data-fx="del">刪除這則紀錄</button><button type="button" class="pill" data-fx="close">取消</button><button type="button" class="pill save" data-fx="save">儲存</button></div></div>');
  var nt=fx.querySelector('#rvNote'),cn=fx.querySelector('#rvCnt');
  function cnt(){cn.textContent=nt.value.length}nt.addEventListener('input',cnt);cnt();
  function draw(){fx.querySelectorAll('.bst').forEach(function(b){var k=+b.dataset.bst;b.classList.toggle('full',val>=k);b.classList.toggle('half',val===k-.5)});fx.querySelector('#rvScore').textContent=fmt(val)+' / 5 顆星'}
  draw();
  fx.addEventListener('click',function(ev){
    var b=ev.target.closest('[data-bst]');if(b){var r=b.getBoundingClientRect(),k=+b.dataset.bst;val=(ev.clientX-r.left<r.width/2)?k-.5:k;draw();b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');return}
    var a=ev.target.closest('[data-fx]');if(!a)return;var act=a.dataset.fx;
    if(act==='clear'){val=0;draw();return}
    if(act==='close'){fxClose();return}
    if(act==='del'){snap('刪除紀錄 '+e.n);var bi=e.id?byId(e.id):null;if(bi){bi.qty=Math.round((bi.qty+e.per)*10)/10;if(bi.status==='done')bi.status='fridge'}
      eaten.splice(i,1);fxClose();render();toast(bi?'已刪除紀錄，'+e.n+' 退回冰箱':'已刪除紀錄：'+e.n,true);return}
    if(act==='save'){snap('心得 '+e.n);e.r=val;e.note=nt.value.trim();var dv=fx.querySelector('#rvDate').value;if(dv)e.d=md(parseD(dv));fxClose();render();toast('心得存好了',true)}
  });
}

function breadPage(){
  if(mode==='loading'||mode==='slow')return '<header class="ph"><div class="eyebrow">Bagel log</div><h1 class="title"><span class="emo" aria-hidden="true">🥯</span>麵包貝果</h1></header><div class="card note">'+(mode==='slow'?'暫時連不到資料庫，等一下再重新整理看看。':'讀取你的貝果資料中…')+'</div>';
  var F=inStage('fridge'),S=inStage('shipping'),Mk=inStage('making'),A=S.filter(function(it){return ORDERS[it.order]&&ORDERS[it.order].arrived});
  var other=HOMES[1-HOMES.indexOf(here)];
  var FH=F.filter(function(it){return it.home===here}),FO=F.filter(function(it){return it.home===other});
  var fs=sum(FH),road=sum(S)+sum(Mk),all=fs+sum(FO)+road,used=spaceSum(FH);
  var stockEnd=addDays(TODAY,Math.max(0,Math.floor(fs)-1)),allEnd=addDays(TODAY,Math.max(0,Math.floor(all)-1));
  var todayN=eaten.filter(function(e){return e.d===md(TODAY)}).length;
  var h='';
  h+='<header class="ph"><div class="eyebrow">Bagel log</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">🥯</span>麵包貝果</h1>'+bTabsHTML()+'</div>'+
     '<div class="hbtns"><span id="savestate" role="status">'+saveLabel()+'</span><button type="button" class="btn" data-act="undo"'+(undoStack.length?'':' disabled')+' title="Ctrl/⌘+Z">↶ 復原</button><a class="btn" href="'+SHEET_URL+'" target="_blank" rel="noopener" title="打開貝果資料庫（Google 試算表）"><span class="e" aria-hidden="true">📊</span> 資料庫</a><button type="button" class="btn" data-act="brands"><span class="e" aria-hidden="true">🏷️</span> 品牌</button><button type="button" class="btn" data-act="paste"><span class="e" aria-hidden="true">📋</span> 貼上清單</button><button type="button" class="btn primary" data-act="form"><span class="e" aria-hidden="true">🧾</span> 進貨單</button></div></div></header>';
  h+=bTab==='nb'?notebookHTML():'';if(bTab==='board'){
  h+=fsumHTML(used,FH.length?md(stockEnd):'',fs,ordersOf(A).length);
  var cc={};items.forEach(function(it){if(it.status==='fridge')cc[it.cat]=(cc[it.cat]||0)+1});
  h+='<div class="toolbar">';
  h+='<div class="legend" role="group" aria-label="分類篩選"><span class="note">冷凍庫裡</span>';
  CATS.forEach(function(c){if(!cc[c.id]&&catFilter!==c.id)return;h+='<button type="button" class="lg" data-cat="'+c.id+'" aria-pressed="'+(catFilter===c.id)+'"><span class="e" aria-hidden="true">'+catIco(c)+'</span>'+esc(c.label)+'<span class="n">'+(cc[c.id]||0)+'</span></button>'});
  h+='<button type="button" class="mng" data-act="cats" aria-expanded="'+showCats+'">管理分類</button></div></div>';
  if(showCats){
    h+='<div class="card catbox"><div class="note">改顏色、Emoji、名稱，以及「幾個算一天」。改完天數會馬上重算。</div>';
    CATS.forEach(function(c,i){h+='<div class="catrow"><input type="color" aria-label="顏色" value="'+c.color+'" data-ci="'+i+'" data-ck="color"><input aria-label="Emoji" value="'+c.emoji+'" data-ci="'+i+'" data-ck="emoji" class="emoin"><input aria-label="名稱" value="'+esc(c.label)+'" data-ci="'+i+'" data-ck="label"><span class="per"><input type="number" step="0.5" min="0.5" aria-label="幾個算一天" value="'+c.per+'" data-ci="'+i+'" data-ck="per"><input aria-label="單位" value="'+esc(c.unit)+'" data-ci="'+i+'" data-ck="unit" class="unitin">＝1 天</span></div>'});
    h+='<div style="display:flex;gap:8px"><button type="button" class="btn sm" data-act="addcat">＋ 新增分類</button><button type="button" class="btn sm primary" data-act="cats">完成</button></div></div>';
  }
  if(!items.length)h+='<div class="card note">'+(mode==='db'?'資料庫還是空的。按右上角「📋 貼上清單」，把現況貼進來就開始了。':'沒有資料。')+'</div>';
  h+='<div class="mtabs" role="tablist">'+BOARD.map(stage).map(function(st){var n=st.id==='fridge'?bgQty(FH)+' 顆':inStage(st.id).length;return '<button type="button" role="tab" data-mtab="'+st.id+'" aria-selected="'+(mTab===st.id)+'"><span class="e" aria-hidden="true">'+stIcon(st)+'</span>'+st.label+'<span class="n">'+n+'</span></button>'}).join('')+'</div>';
  h+='<div class="board m-'+mTab+'">';
  BOARD.map(stage).forEach(function(st){
    var list=st.id==='fridge'?FH:inStage(st.id),body='';
    if(st.id==='fridge'){
      body+='<div class="homeseg fv-seg" role="group" aria-label="冷凍庫顯示方式"><button type="button" data-fv="basket" aria-pressed="'+(fView==='basket')+'">🥯 貝果</button><button type="button" data-fv="list" aria-pressed="'+(fView==='list')+'">📋 清單</button></div>'+spaceHTML(FH);
      if(fView==='basket'){body+='<div class="bk" id="bkBox"><div class="bk-frost" aria-hidden="true"><span class="bk-handle"></span></div><span class="bk-ice a" aria-hidden="true">'+ICE+'</span><span class="bk-ice b" aria-hidden="true">'+ICE+'</span><span class="bk-ice c" aria-hidden="true">'+ICE+'</span><canvas id="bkCv" aria-label="冷凍庫裡的貝果，可以拖曳"></canvas><div class="bk-drop"><span class="e" aria-hidden="true">⤵️</span>放進'+here+'冷凍庫</div></div><div class="bk-tools"><button type="button" class="mini" data-bk="dice">🎲 今天吃哪顆</button></div><p class="bk-hint">拖出來吃掉／送人／換家 · 點一下改 · 長按抓同品牌</p>'}
      else{[here].forEach(function(hm){var g=list.filter(function(it){return it.home===hm}),end=addDays(TODAY,Math.max(0,Math.floor(sum(g))-1));
        var first=true;
        var hf=hm!==here&&!homeOpen[hm];
        body+='<div class="grp" data-home="'+hm+'">'+(hf?'':
          (g.length?g.map(function(it){var nx=hm===here&&first&&(!catFilter||it.cat===catFilter);var c=card(it,nx);if(c)first=false;return c}).join(''):'<div class="empty">'+hm+'的冰箱空空的</div>'))+'</div>'});}
    } else {
      if(st.id==='making')body+=omStrip();
      var seen={};list.forEach(function(it){var k=(it.order&&mgRoot(it.order))||'none';if(!seen[k])seen[k]=[];seen[k].push(it)});
      Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(!o.stage)return;if(items.some(function(x){return x.order===k&&(x.status==='making'||x.status==='shipping')})){delete o.stage;return}if(o.stage===st.id&&!seen[k])seen[k]=[]});
      Object.keys(seen).sort(function(a,b){var ea=seen[a].length?1:0,eb=seen[b].length?1:0;if(ea!==eb)return ea-eb;var da=(ORDERS[a]&&ORDERS[a].date)||'',db=(ORDERS[b]&&ORDERS[b].date)||'';return da<db?-1:da>db?1:0}).forEach(function(k){
        var o=ORDERS[k]||{id:'none',source:'',seller:'',date:null,pickup:'超商'};body+=k==='none'?orderGroup(o,seen[k],st):ocardHTML(o,seen[k],st)});
    }
    h+='<div class="col st-'+st.id+'" data-drop="'+st.id+'">'+(st.id==='fridge'?'<div class="door" id="door"></div>':'')+'<div class="col-h"><span class="st-ico" id="ico-'+st.id+'" aria-hidden="true">'+stIcon(st)+'</span><b>'+st.label+'</b>'+(st.id==='fridge'?'<div class="homeseg col-home" role="group" aria-label="現在在哪個家">'+HOMES.map(function(x){return '<button type="button" data-home="'+x+'" aria-pressed="'+(here===x)+'">'+x+'</button>'}).join('')+'</div>':'')+'<span class="cnt">'+(st.id==='fridge'?bgQty(list)+' 顆':list.length+' 項')+'</span></div>'+
       '<div class="col-body">'+(body||'<div class="empty"><span class="e" aria-hidden="true">'+stIcon(st)+'</span>'+st.empty+'</div>')+'</div></div>';
  });
  h+='</div>';
  
  }
  if(showBrands)h+=brandsHTML();
  if(showForm)h+='<div class="drawer-scrim" data-act="form"></div><aside class="drawer" aria-label="貝果進冷凍">'+formHTML()+'</aside>';
  if(showPaste)h+='<div class="drawer-scrim" data-act="paste"></div><aside class="drawer wide" aria-label="貼上清單">'+pasteHTML()+'</aside>';
  if(pendingPick)h+='<div class="modal-scrim" data-act="pickcancel"></div><div class="modal" role="dialog" aria-label="放哪個家"><div class="modal-emo" aria-hidden="true">🧊</div><b>放進哪個家的冷凍庫？</b><span class="note">'+pendingPick.ids.length+' 項</span><div class="modal-btns">'+HOMES.map(function(x){var left=CAP-spaceSum(inStage('fridge').filter(function(i){return i.home===x}))-spaceSum(pendingPick.ids.map(byId));return '<button type="button" class="btn'+(x==='台北'?' primary':'')+'" data-pickhome="'+x+'">'+x+'<span class="space-hint">'+(left>=0?'放完剩 '+fmt(left)+' 顆位置':'會超出 '+fmt(-left)+' 顆')+'</span></button>'}).join('')+'</div><button type="button" class="linkbtn" data-act="pickcancel">取消</button></div>';
  if(guessId&&byId(guessId)){var gi=byId(guessId);h+='<div class="modal-scrim" data-act="guessclose"></div><div class="modal" role="dialog" aria-label="選分類"><b>'+esc(gi.name)+' 是哪一種？</b><span class="note">種類決定一天吃多少：空貝 1 顆、夾餡半顆、酸種 2–3 片。我先猜是「'+esc(cat(gi.cat).label)+'」。</span><div class="modal-btns">'+CATS.map(function(c){return '<button type="button" class="btn" data-setcat="'+c.id+'"><span class="e" aria-hidden="true">'+catIco(c)+'</span>'+esc(c.label)+'</button>'}).join('')+'</div><button type="button" class="linkbtn" data-act="guessclose">取消</button></div>'}
  if(editId&&byId(editId))h+=editHTML(byId(editId));
  return h;
}
function dateBox(attr,v,ph){return '<span class="dwrap"><input type="date" '+attr+' value="'+(v||'')+'"'+(v?' class="has"':'')+' aria-label="'+ph+'"><span class="dph">'+ph+'</span></span>'}
document.addEventListener('input',function(e){var t=e.target;if(t.type==='date'&&t.parentNode&&t.parentNode.classList.contains('dwrap'))t.classList.toggle('has',!!t.value)},true);
function formHTML(){
  var brands={};items.forEach(function(it){brands[it.brand]=1});
  var h='<form class="panel" id="inForm" novalidate><div class="drawer-h"><h2><span class="e" aria-hidden="true">'+catIco(CATS[0])+'</span> 進貨單 · 專業版</h2><button type="button" class="icon-x" data-act="form" aria-label="關閉">✕</button></div>';
  h+='<span class="flabel">怎麼買的</span><div class="seg2" role="group" aria-label="來源">'+srcButtons('data-srcf',form.source)+'</div>'+ADDSRC;
  if(form.source!=='shop')h+='<div><span class="flabel">平台來源</span>'+platPicker('form',form.platform)+'</div><label><span class="flabel">'+(form.source==='group'?'團主名稱':'對方名稱')+'</span><input data-f2="seller" value="'+esc(form.seller)+'" placeholder="帳號或暱稱"></label>'+platList();
  else h+='<label><span class="flabel">店家名稱</span><input data-f2="seller" value="'+esc(form.seller)+'" placeholder="哪一家店（不填就用品項的店家）"></label>';
  fixPick(form);var meet=form.pickup==='面交';if(meet&&form.status==='making')form.status='shipping';
  h+='<span class="flabel">取貨方式</span><div class="seg2 pk" role="group" aria-label="取貨方式">'+pickOpts(form.source).map(function(k){return '<button type="button" data-pkup="'+k+'" aria-pressed="'+(form.pickup===k)+'"><span class="e" aria-hidden="true">'+PICKUP[k]+'</span> '+k+'</button>'}).join('')+'</div>';
  if(meet)h+='<p class="pk-note">面交不用等出貨，直接放進「待取貨」</p>';
  h+='<span class="flabel">現在在哪一站</span><div class="seg4" role="group" aria-label="階段">'+STAGES.map(function(st){var off=meet&&st.id==='making';return '<button type="button" data-st="'+st.id+'" aria-pressed="'+(form.status===st.id)+'"'+(off?' disabled':'')+'><span class="e" aria-hidden="true">'+stIcon(st)+'</span>'+st.label+(off?'<span class="sub">面交不用</span>':'')+'</button>'}).join('')+'</div>';
  if(form.status==='making')h+='<label><span class="flabel">出貨日</span>'+dateBox('data-f2="date"',form.date,'店家說哪天寄出')+'</label>';
  if(form.status==='shipping'&&meet)h+='<label><span class="flabel">面交日期</span>'+dateBox('data-f2="date"',form.date,'約好哪天面交')+'</label>';
  if(form.status==='fridge')h+='<label><span class="flabel">放哪個家</span><select data-f2="home">'+HOMES.map(function(k){return '<option'+(form.home===k?' selected':'')+'>'+k+'</option>'}).join('')+'</select></label>';
  h+='<div class="fpaste"><span class="flabel">貼上清單，自動拆品項</span><textarea data-f2="pasteTxt" rows="5" aria-label="貼上清單" placeholder="把 LINE／IG 的文字直接貼進來，例如：\n3️⃣瓜瓜\n桂花貝體/藍莓乳酪$135\n4️⃣詹胖\n黑莓球夾心貝果（檸檬乳酪）$80 x2">'+esc(form.pasteTxt||'')+'</textarea><button type="button" class="btn fsplit" data-act="fsplit"><span class="e" aria-hidden="true">✂️</span> 拆解，填進下面</button>'+(form.splitMsg?'<p class="fsplit-msg" role="status">'+form.splitMsg+'</p>':'')+'</div>';
  h+='<datalist id="brandList">'+Object.keys(brands).map(function(b){return '<option value="'+esc(b)+'">'}).join('')+'</datalist>';
  form.rows.forEach(function(r,i){
    h+='<div class="frow"><input class="full" data-r="'+i+'" data-rk="brand" list="brandList" placeholder="品牌，例如：派不賴" value="'+esc(r.brand)+'" aria-label="品牌">'+
       '<input class="full" data-r="'+i+'" data-rk="name" placeholder="品名，例如：伯爵藍莓乳酪" value="'+esc(r.name)+'" aria-label="品名">'+
       '<label><span class="flabel">數量</span><span class="uwrap"><input type="number" step="0.5" min="0.5" data-r="'+i+'" data-rk="qty" value="'+r.qty+'" placeholder="'+(r.cat==='slice'?'幾'+(r.unit||'顆'):'幾顆，半顆填 0.5')+'">'+(r.cat==='slice'?'<button type="button" class="u ub" data-runit="'+i+'" title="換單位">'+(r.unit||'顆')+' ⇄</button>':'<span class="u">'+cat(r.cat).unit+'</span>')+'</span></label>'+
       '<label><span class="flabel">單價</span><input type="number" min="0" data-r="'+i+'" data-rk="price" placeholder="一顆多少錢" value="'+r.price+'"></label>'+
       '<div class="full"><span class="flabel">分類</span><div class="catseg" role="group" aria-label="分類">'+CATS.map(function(c){return '<button type="button" data-rcat="'+i+':'+c.id+'" aria-pressed="'+(c.id===r.cat)+'"><span class="e" aria-hidden="true">'+catIco(c)+'</span>'+esc(c.label)+'</button>'}).join('')+'</div></div>'+
       (form.rows.length>1?'<button type="button" class="linkbtn drop" data-dropr="'+i+'">移除這項</button>':'')+'</div>';
  });
  h+='<button type="button" class="linkbtn" data-act="addrow">＋ 再加一顆</button>';
  h+='<label><span class="flabel">運費／其他費用（選填）</span><input type="number" min="0" data-f2="fee" value="'+(form.fee||'')+'" placeholder="運費多少，沒有就空著"></label><div class="fsum" id="fsum">'+fsum()+'</div>';
  h+='<button type="submit" class="btn primary big freeze"><span class="e" aria-hidden="true">🧾</span> 送出，印出進貨單</button>';
  h+='<div class="fmsg" id="fmsg" role="status">'+flash+'</div></form>';
  return h;
}
function fsum(){var s=0,p=0;form.rows.forEach(function(r){if(r.name){s+=(+r.qty||0)/cat(r.cat).per;p+=(+r.price||0)*(+r.qty||0)}});var q=0;form.rows.forEach(function(r){if(r.name)q+=+r.qty||0});return '<span>共 '+fmt(q)+' 顆</span><span>'+(p?money(p):'NT$ —')+'</span>'}
function submitForm(){
  var rows=form.rows.filter(function(r){return r.name.trim()&&+r.qty>0});
  if(!rows.length){flash='<span class="err">至少填一個品名。</span>';render();return}
  if(form.source==='shop'&&rows.some(function(r){return !r.brand.trim()})){flash='<span class="err">店家直購要填品牌。</span>';render();return}
  if(form.status==='making'&&!form.date){flash='<span class="err">製作中要填出貨日。</span>';render();return}
  snap('進冷凍 '+rows.length+' 項');
  var o=addOrder({source:form.source,platform:form.source==='shop'||form.platform==='其他'?'':(form.platform||'').trim(),seller:form.seller.trim(),date:form.status==='making'||(form.status==='shipping'&&form.pickup==='面交')?(form.date||null):null,pickup:form.pickup,plan:form.home,fee:+form.fee||0});
  rows.forEach(function(r){items.push({id:nid('i'),name:r.name.trim(),qty:+r.qty,cat:r.cat,unit:r.cat==='slice'?(r.unit||'顆'):'',guess:false,brand:r.brand.trim()||form.seller.trim()||'未填',status:form.status,order:o,home:form.status==='fridge'?form.home:null,price:r.price?+r.price:0})});
  var who=form.source!=='shop'?(form.seller.trim()||srcLabel(form.source)):(form.seller.trim()||rows[0].brand.trim());
  flash='🧊 '+esc(who)+' '+rows.length+' 項進冷凍了！';
  form={source:form.source,seller:'',status:form.status,date:form.date,pickup:form.pickup,home:form.home,rows:[newRow()]};
  showForm=false;render();printReceipt(rows.map(function(r){return {brand:r.brand.trim()||form.seller.trim()||'未填',name:r.name.trim(),qty:+r.qty,price:+r.price||0}}),ORDERS[o],form.status);
  var fb=document.querySelector('.freeze');if(fb){fb.classList.add('frozen');setTimeout(function(){fb.classList.remove('frozen')},700)}
  setTimeout(function(){flash='';var m=document.getElementById('fmsg');if(m)m.innerHTML=''},2500);
}
function smStars(r){r=+r||0;if(!r)return '<span class="sm-stars none">還沒評分</span>';var h='';for(var k=1;k<=5;k++)h+=r>=k?'★':r===k-.5?'½':'';for(k=Math.ceil(r);k<5;k++)h+='☆';return '<span class="sm-stars" aria-label="'+fmt(r)+' 顆星">'+h+'</span>'}
function stars(e,i){var r=e.r||0,h='<span class="stars" role="group" aria-label="評分">';for(var k=1;k<=5;k++)h+='<button type="button" data-rate="'+i+':'+k+'" aria-label="'+k+' 顆星" aria-pressed="'+(k<=r)+'">'+(k<=r?'★':'☆')+'</button>';return h+'</span>'}
function eatenList(){
  if(!eaten.length) return '<div class="card note">還沒有紀錄。按「吃掉」，或把冷凍庫的貝果拖到 😋。</div>';
  return '<ul class="log">'+eaten.map(function(e,i){var hasD=/^\d{1,2}\/\d{1,2}$/.test(e.d||'');return '<li data-review="'+i+'" title="點一下寫心得"><span class="d">'+(hasD?e.d:'<span class="nodate">補日期</span>')+'</span><span>'+esc(e.n)+' <span class="b">'+esc(e.b)+(e.gift?' · 送出':'')+'</span>'+(e.note?'<span class="nt">'+esc(e.note)+'</span>':'')+'</span><span class="log-r">'+smStars(e.r)+'</span></li>'}).join('')+'</ul>';
}

/* ---------- 📋 paste a list in the same format Wendy writes ---------- */
function norm(s){return String(s).replace(/[\s（）()．・.]/g,'')}
function guessCat(name,unit,prev){
  if(unit==='片')return {cat:'slice',guess:false};
  if(prev)return {cat:prev.cat,guess:prev.guess};
  if(/空貝/.test(name))return {cat:'plain',guess:false};
  if(/乳酪|夾心|奶酥|奶蓋|優格|優酪|肉鬆|夾餡/.test(name))return {cat:'filled',guess:false};
  if(/迷你|魔杖|鹼水|酸種/.test(name))return {cat:'other',guess:true};
  return {cat:'filled',guess:true};
}
function applyTitle(sec,l){
  if(/台北/.test(l)){sec.status='fridge';sec.home='台北'}
  else if(/高雄/.test(l)){sec.status='fridge';sec.home='高雄'}
  else if(/冰箱|冷凍|已取/.test(l)){sec.status='fridge';sec.home=here}
  else if(/面交/.test(l)){sec.status='shipping';sec.arrived=true;sec.pickup='面交'}
  else if(/等取貨|待取貨|已抵達|待取|到店/.test(l)){sec.status='shipping';sec.arrived=true}
  else if(/出貨|寄出|運送|配送/.test(l)){sec.status='making'}
  if(/寄貨便|交貨便/.test(l))sec.pickup='寄貨便';else if(/宅配/.test(l))sec.pickup='宅配';else if(/超商|7-?11|全家/.test(l)&&!sec.pickup)sec.pickup='超商';
  var m=l.match(/(\d{1,2})\s*\/\s*(\d{1,2})/);
  if(m&&sec.status!=='fridge'){var y=TODAY.getFullYear(),mo=+m[1];if(mo<TODAY.getMonth()+1-5)y++;sec.date=y+'-'+pad(mo)+'-'+pad(+m[2])}
  if(sec.status!=='fridge')sec.home=null;
}
function parseList(txt){
  var known={};items.forEach(function(it){known[it.brand]=1});
  var secs=[],cur=null,curBrand='';
  var SEC=/台北|高雄|冰箱|冷凍庫|已取|面交|取貨|已抵達|待取|到店|出貨|寄出|運送|配送|寄貨便|交貨便|宅配|超商|7-?11|全家|\d{1,2}\s*\/\s*\d{1,2}/;
  var BAGEL=/貝果|貝體|乳酪|夾心|麵包|酸種|吐司|奶酥|奶蓋|優格|肉鬆|口味|鹼水|迷你|球|司康|可頌|堡/;
  function newSec(label,untitled){var s={label:label,status:'making',home:null,date:null,rows:[],untitled:!!untitled};secs.push(s);cur=s;return s}
  function cutPrice(s){var m=s.match(/\s*(?:[@＠$＄]|NT\$?|NTD\s*)\s*(\d+)\s*元?\s*$/i)||s.match(/\s*(\d+)\s*元\s*$/);return m?{v:m[1],s:s.slice(0,m.index).trim()}:null}
  function cutQty(s){var m=s.match(/\s*[\*×xX＊]\s*([\d.]+)\s*(片|顆|根|個|入)?\s*$/)||s.match(/\s+([\d.]+)\s*(片|顆|根|個|入)\s*$/)||s.match(/(?:^|[^\d])([\d.]+)\s*(片|顆|根|個)\s*$/);
    if(!m)return null;var at=m.index+(m[0].length-m[0].replace(/^[^\d\*×xX＊\s]/,'').length);return {q:+m[1],u:m[2]||'',s:s.slice(0,at).trim()}}
  txt.split(/\r?\n/).forEach(function(line){
    var raw=line.trim();if(!raw)return;
    var bullet=/^[\*\-•・·▪︎▫️◦]/.test(raw);
    var numbered=/^(?:\d️?⃣|[①-⑳❶-❿]|\(\d+\)|（\d+）|\d+\s*[.、)）]\s*(?!\d))/.test(raw);
    var l=raw.replace(/^(?:[\*\-•・·▪︎▫️◦]|\d️?⃣|[①-⑳❶-❿]|\(\d+\)|（\d+）|\d+\s*[.、)）](?!\d))\s*/,'').replace(/[:：]\s*$/,'').trim();
    if(!l)return;
    var s=l,q=1,unit='',price='',x;
    var gotQ=false;x=cutQty(s);if(x){q=x.q;unit=x.u;s=x.s;gotQ=true}
    x=cutPrice(s);if(x){price=x.v;s=x.s}
    if(!gotQ){x=cutQty(s);if(x){q=x.q;unit=x.u;s=x.s}}
    var hasNum=!!price||s!==l;
    if(!bullet&&!hasNum){
      if(SEC.test(l)){
        if(cur&&cur.rows.length&&cur.untitled){cur.untitled=false;cur.label=l;applyTitle(cur,l);return}
        if(cur&&!cur.rows.length){cur.label=(cur.untitled?'':cur.label+' ')+l;cur.untitled=false;applyTitle(cur,l);return}
        var sec=newSec(l);sec.status='making';sec.home=null;applyTitle(sec,l);curBrand='';return;
      }
      if(numbered||known[l]||(l.length<=8&&!BAGEL.test(l))){curBrand=l;return}
    }
    if(!s)return;
    if(!cur)newSec('沒有標題',true);
    var brand='',name=s,bm=s.match(/^([^\-－–—:：]{1,12}?)\s*[\-－–—:：]\s*(.+)$/);
    if(bm){var p=bm[1].trim();if(known[p]||/^[A-Za-z0-9 &.']+$/.test(p)||(p.length<=4&&!BAGEL.test(p))){brand=p;name=bm[2].trim()}}
    if(!brand)brand=curBrand;
    var prev=null;items.forEach(function(it){if(!prev&&(norm(it.name)===norm(name)||norm(it.name).indexOf(norm(name))===0||norm(name).indexOf(norm(it.name))===0))prev=it});
    if(!brand&&prev)brand=prev.brand;
    var g=guessCat(name,unit,prev);
    cur.rows.push({brand:brand||'未填',name:name,qty:q,cat:g.cat,guess:g.guess,price:price});
  });
  return secs.filter(function(s){return s.rows.length});
}
function psum(){var q=0,p=0;(parsed||[]).forEach(function(sec){sec.rows.forEach(function(r){q+=+r.qty||0;p+=(+r.price||0)*(+r.qty||0)})});p+=+pasteSrc.fee||0;return '<span>共 '+fmt(q)+' 顆</span><span>'+(p?money(p):'NT$ —')+'</span>'}
function psecCtl(sec,si){var meet=sec.pickup==='面交';
  var h='<div class="pctl"><div class="seg4 sm" role="group" aria-label="現在在哪一站">'+STAGES.map(function(st){var off=meet&&st.id==='making';return '<button type="button" data-psst="'+si+':'+st.id+'" aria-pressed="'+(sec.status===st.id)+'"'+(off?' disabled':'')+'><span class="e" aria-hidden="true">'+stIcon(st)+'</span>'+st.label+'</button>'}).join('')+'</div>';
  if(sec.status!=='fridge'){var pk=sec.pickup||pickOpts(pasteSrc.source)[0];h+='<div class="seg2 pk sm" role="group" aria-label="取貨方式">'+pickOpts(pasteSrc.source).map(function(k){return '<button type="button" data-pspk="'+si+':'+k+'" aria-pressed="'+(pk===k)+'"><span class="e" aria-hidden="true">'+PICKUP[k]+'</span> '+k+'</button>'}).join('')+'</div>'}
  if(sec.status==='making')h+=dateBox('data-psd="'+si+'"',sec.date,'出貨日：店家說哪天寄出');
  else if(sec.status==='shipping'&&meet)h+=dateBox('data-psd="'+si+'"',sec.date,'面交日期：約好哪天面交');
  else if(sec.status==='fridge')h+='<div class="seg2 sm" role="group" aria-label="放哪個家">'+HOMES.map(function(x){return '<button type="button" data-pshome="'+si+':'+x+'" aria-pressed="'+((sec.home||here)===x)+'">'+x+'</button>'}).join('')+'</div>';
  return h+'</div>'}
function pasteHTML(){
  var h='<div class="panel"><div class="drawer-h"><h2><span class="e" aria-hidden="true">📋</span> 進貨單 · 簡易版</h2><button type="button" class="icon-x" data-act="paste" aria-label="關閉">✕</button></div>';
  h+='<span class="flabel">怎麼買的</span><div class="seg2" role="group" aria-label="來源">'+srcButtons('data-psrc',pasteSrc.source)+'</div>'+ADDSRC+(pasteSrc.source!=='shop'?'<div><span class="flabel">平台來源</span>'+platPicker('paste',pasteSrc.platform)+'</div><label><span class="flabel">'+(pasteSrc.source==='group'?'團主名稱':'對方名稱')+'</span><input data-pseller value="'+esc(pasteSrc.seller)+'" placeholder="帳號或暱稱"></label>'+platList():'<label><span class="flabel">店家名稱</span><input data-pseller value="'+esc(pasteSrc.seller)+'" placeholder="哪一家店"></label>');
  h+='<p class="note">怎麼打都可以，一行一個品項：有價錢（$80、80元）或數量（x2、2顆）的就是品項；短短一行像「3️⃣瓜瓜」當作下面品項的品牌；寫「12/1面交」「12/2出貨 寄貨便」「待取貨」「台北冷凍」就知道在哪一站。讀錯的話下面可以直接改。</p>';
  h+='<textarea class="paste-ta" data-paste aria-label="清單" placeholder="例如：\n12/1面交\n3️⃣瓜瓜\n桂花貝體/藍莓乳酪$135\n4️⃣詹胖\n黑莓球夾心貝果（檸檬乳酪）$80 x2">'+esc(pasteText)+'</textarea>';
  h+='<button type="button" class="btn" data-act="parse">看看會怎麼放</button>';
  if(parsed){
    if(!parsed.length)h+='<div class="card note">沒讀到品項。品項那行要用 * 或 - 開頭。</div>';
    var tot=0;
    parsed.forEach(function(sec,si){
      var st=stage(sec.status);
      h+='<div class="psec"><div class="psec-h"><span class="e" aria-hidden="true">'+stIcon(st)+'</span>'+st.label+(sec.home?' · '+sec.home:'')+(sec.date?' · '+md(parseD(sec.date))+(sec.pickup==='面交'?' 面交':' 出貨'):'')+(sec.pickup&&sec.pickup!=='面交'?' · '+sec.pickup:'')+'<span class="note" style="margin-left:auto;font-weight:400">'+(sec.untitled?'沒寫在哪一站，先放製作中':'讀到：'+esc(sec.label))+'</span></div>';
      h+=psecCtl(sec,si);
      sec.rows.forEach(function(r,ri){tot++;
        h+='<div class="prow"><button type="button" class="pcat" data-pcat="'+si+':'+ri+'" title="點一下換分類" aria-label="分類：'+esc(cat(r.cat).label)+'，點一下換">'+catIco(cat(r.cat))+'<span>'+esc(cat(r.cat).label)+'</span></button>'+
           '<input data-pr="'+si+':'+ri+'" data-pk="brand" value="'+esc(r.brand)+'" placeholder="品牌" aria-label="品牌"'+(r.brand==='未填'?' class="unset"':'')+'>'+
           '<input class="pname" data-pr="'+si+':'+ri+'" data-pk="name" value="'+esc(r.name)+'" placeholder="品名" aria-label="品名"><input class="pq" type="number" min="0" step="0.5" inputmode="decimal" data-pr="'+si+':'+ri+'" data-pk="qty" value="'+(+r.qty||0)+'" aria-label="'+esc(r.name)+' 數量"><input class="pprice" type="number" min="0" inputmode="numeric" data-pr="'+si+':'+ri+'" data-pk="price" value="'+esc(r.price||'')+'" placeholder="單價" aria-label="'+esc(r.name)+' 單價"></div>'});
      h+='</div>';
    });
    if(parsed.length)h+='<label><span class="flabel">運費／其他費用（選填）</span><input type="number" min="0" data-pfee value="'+(pasteSrc.fee||'')+'" placeholder="運費多少，沒有就空著"></label><div class="fsum">'+psum()+'</div>';
    if(parsed.length)h+='<div class="paste-act"><button type="button" class="btn primary big" data-act="paste-add"><span class="e" aria-hidden="true">🧊</span> 新增這 '+tot+' 項</button>'+
      '</div>'; /* 12/6 the replace-all button wiped her data; removed, 新增 only */
  }
  return h+'</div>';
}
function applyParsed(replace){
  snap(replace?'用清單更新':'貼上清單');var printed=[];
  if(replace){
    var keep={};parsed.forEach(function(sec){if(sec.status==='fridge')sec.rows.forEach(function(r){keep[norm(r.name)]=1})});
    items.forEach(function(it){if(it.status==='fridge'&&!keep[norm(it.name)])eaten.push({d:'—',n:it.name,b:it.brand,per:it.qty,id:null})});
    items=items.filter(function(it){return it.status==='done'});
  }
  var n=0,pst='making',po=null,feeLeft=+pasteSrc.fee||0;
  parsed.forEach(function(sec){if(sec.status!=='fridge')pst=sec.status;
    var o=sec.status==='fridge'?null:addOrder({source:pasteSrc.source,platform:pasteSrc.source==='shop'||pasteSrc.platform==='其他'?'':(pasteSrc.platform||'').trim(),seller:pasteSrc.seller.trim(),date:sec.date,pickup:sec.pickup||pickOpts(pasteSrc.source)[0],plan:'台北',arrived:!!sec.arrived,arrivedOn:sec.arrived?isoD(TODAY):null,fee:0});if(o&&!po){po=o;ORDERS[o].fee=feeLeft;feeLeft=0}
    sec.rows.forEach(function(r){n++;if(sec.status!=='fridge')printed.push(r);items.push({id:nid('i'),name:r.name,qty:r.qty,cat:r.cat,unit:r.cat==='slice'?(r.unit||'顆'):'',guess:r.guess,brand:r.brand,status:sec.status,order:o,home:sec.status==='fridge'?(sec.home||here):null,price:+r.price||0})});
  });
  showPaste=false;parsed=null;pasteText='';render();if(printed.length){pasteSrc.fee='';printReceipt(printed.map(function(r){return {brand:r.brand,name:r.name,qty:r.qty,price:+r.price||0}}),po?ORDERS[po]:null,pst)}else toast((replace?'🔄 已更新全部狀態，':'🧊 新增了 ')+n+' 項',true);
}

/* ---------- ✎ edit one bagel right on the page ---------- */
function editHTML(it){
  var c=cat(it.cat),brands={};items.forEach(function(x){brands[x.brand]=1});
  var h='<div class="drawer-scrim" data-act="editclose"></div><aside class="drawer" aria-label="編輯貝果"><div class="panel">';
  h+='<div class="drawer-h"><h2>✎ 編輯</h2><button type="button" class="icon-x" data-act="editclose" aria-label="關閉">✕</button></div>';
  h+='<div class="ed-top"><span class="cemo big" style="background:'+c.color+'26" aria-hidden="true">'+catIco(c)+'</span><div><b>'+esc(it.name)+'</b><div class="note">'+esc(it.brand)+' · 還有 '+qtyTxt(it).replace('×','')+'</div></div></div>';
  h+='<div><span class="flabel">剩餘數量（'+esc(iu(it))+'）</span>'+(it.cat==='slice'?'<div class="useg" role="group" aria-label="單位"><button type="button" data-eunit="顆" aria-pressed="'+(iu(it)==='顆')+'">顆</button><button type="button" data-eunit="片" aria-pressed="'+(iu(it)==='片')+'">片</button></div>':'')+'<div class="stepper"><button type="button" data-step="-0.5" aria-label="少半'+esc(c.unit)+'">−</button><input type="number" step="0.5" min="0" data-ef="qty" value="'+it.qty+'" aria-label="剩餘數量"><button type="button" data-step="0.5" aria-label="多半'+esc(c.unit)+'">＋</button></div></div>';
  h+='<label><span class="flabel">品名</span><input data-ef="name" value="'+esc(it.name)+'"></label>';
  h+='<label><span class="flabel">品牌</span><input data-ef="brand" list="brandList2" value="'+esc(it.brand)+'"><datalist id="brandList2">'+Object.keys(brands).map(function(x){return '<option value="'+esc(x)+'">'}).join('')+'</datalist></label>';
  h+='<div><span class="flabel">分類</span><div class="catseg" role="group" aria-label="分類">'+CATS.map(function(x){return '<button type="button" data-efcat="'+x.id+'" aria-pressed="'+(x.id===it.cat)+'"><span class="e" aria-hidden="true">'+catIco(x)+'</span>'+esc(x.label)+'</button>'}).join('')+'</div></div>';
  h+='<label><span class="flabel">價格</span><input type="number" min="0" data-ef="price" value="'+(it.price||'')+'" placeholder="NT$"></label>';
  if(it.status==='making'||it.status==='shipping')h+='<label><span class="flabel">屬於哪筆訂單</span><select data-ef="order">'+Object.keys(ORDERS).map(function(k){return ORDERS[k]}).filter(function(o){return o.id===it.order||o.stage||items.some(function(x){return x.order===o.id&&(x.status==='making'||x.status==='shipping')})}).map(function(o){return '<option value="'+o.id+'"'+(o.id===it.order?' selected':'')+'>'+esc(orderLabel(o))+'</option>'}).join('')+'<option value="__new">＋ 另開一筆新訂單</option></select></label>';
  h+='<label><span class="flabel">階段</span><select data-ef="status">'+STAGES.map(function(st){return '<option value="'+st.id+'"'+(st.id===it.status?' selected':'')+'>'+st.emoji+' '+st.label+'</option>'}).join('')+(it.status==='done'?'<option value="done" selected>😋 吃完了</option>':'')+'</select></label>';
  if(it.status==='fridge')h+='<label><span class="flabel">放哪個家</span><select data-ef="home">'+HOMES.map(function(x){return '<option'+(it.home===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>';
  h+='<button type="button" class="btn primary big" data-act="editclose">完成</button>';
  h+='<button type="button" class="btn danger" data-act="del">'+(delArm?'再按一次就刪除':'刪除這項')+'</button>';
  return h+'</div></aside>';
}

/* ---------- data: the artifact's db (one document), or bagel-sample.json in local preview ---------- */
var mode='loading', ref=null, lastJSON=null, saving=false, again=false, saveT=null, saveState='', loadTimer=null;
function exportState(){return {v:1,items:items,orders:ORDERS,eaten:eaten.slice(0,300),cats:CATS}}
function importState(s){s=s||{};items=s.items||[];ORDERS=s.orders||{};eaten=s.eaten||[];if(s.cats&&s.cats.length)CATS=s.cats;normalize()}
function scheduleSave(){if(mode!=='db')return;clearTimeout(saveT);saveT=setTimeout(flushSave,400)}
function flushSave(){
  if(saving){again=true;return}
  var json=JSON.stringify(exportState());if(json===lastJSON)return;
  saving=true;setSave('saving');
  ref.set(JSON.parse(json)).then(function(){lastJSON=json;setSave('ok')},function(){setSave('err')}).then(function(){saving=false;if(again){again=false;flushSave()}});
}
function setSave(s){saveState=s;var el=document.getElementById('savestate');if(el)el.innerHTML=saveLabel()}
function saveLabel(){
  if(mode==='local')return '<span class="ss warnc">互動示範 · 範例資料</span>';
  if(saveState==='saving')return '<span class="ss">儲存中…</span>';
  if(saveState==='err')return '<span class="ss warnc">沒存到，再改一次試試</span>';
  if(saveState==='ok')return '<span class="ss okc">已儲存 ✓</span>';
  return '<span class="ss okc">已同步</span>';
}
function quiet(){return current()==='bread'&&!editId&&!showForm&&!showPaste&&!pendingPick&&!(drag&&drag.started)}
function initData(){
  var c=window.claude;
  if(!c||!c.use)return localMode();
  c.use('db').then(function(db){
    if(!db)return localMode();
    ref=db.doc('bagel/state');
    loadTimer=setTimeout(function(){if(mode==='loading'){mode='slow';if(current()==='bread')render()}},10000);
    ref.onSnapshot(function(snap){
      clearTimeout(loadTimer);
      if(snap.metadata.hasPendingWrites)return;
      var first=mode!=='db';
      if(!snap.exists){mode='db';if(first)render();return}
      var json=JSON.stringify(snap.data());
      if(json===lastJSON&&!first)return;
      lastJSON=json;mode='db';importState(JSON.parse(json));
      if(first||quiet())render();
    },function(){clearTimeout(loadTimer);mode='slow';if(current()==='bread')render()});
  },localMode);
}
function localMode(){
  mode='local';
  fetch('bagel-sample.json').then(function(r){return r.ok?r:fetch('../bagel-sample.json')}).then(function(r){return r.ok?r.json():{}}).then(importState,function(){}).then(function(){if(current()==='bread')render()});
}
function stat(k,v,u,d,hl){return '<div class="card stat'+(hl?' hl':'')+'"><div class="k">'+k+'</div><div class="v">'+v+(u?'<small>'+u+'</small>':'')+'</div><div class="d">'+d+'</div></div>'}
function chip(k,l,n){return '<button class="chip" type="button" data-f="'+k+'" aria-pressed="'+(filter===k)+'">'+l+' <span class="n">'+n+'</span></button>'}
var EMO={'待辦清單':'✅','行程日曆':'📅','案件進度':'💼','工作日誌':'📝','待閱讀':'🔖','靈感筆記':'💡','我的消費':'🧾'};
function sampleHead(eb,t,lede,btn){return '<header class="ph"><div class="eyebrow">'+eb+'</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">'+EMO[t]+'</span>'+t+'</h1><p class="lede">'+lede+'</p></div><div style="display:flex;gap:8px;align-items:center"><span class="sample">範例內容</span>'+(btn?'<button class="btn primary" type="button">'+btn+'</button>':'')+'</div></div></header>'}

/* ---------- 📅 行程日曆: Google Calendar through Apps Script ---------- */
var calY=TODAY.getFullYear(),calM=TODAY.getMonth()+1,calCache={},calBusy={},calErr='',calForm=null;
var calOff={},gigTab='tix',gigPick='',gigData=null,gigBusy=false,gigErr='',calView='week';
function wkStart(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return addDays(x,-x.getDay())}
var calWk=wkStart(TODAY);
try{calOff=JSON.parse(localStorage.getItem('wens.calOff')||'{}')||{};gigTab=localStorage.getItem('wens.gigTab')||'tix';calView=localStorage.getItem('wens.calView')||'week'}catch(_){}
if(!/^(week|month)$/.test(calView))calView='week';
function calKeep(){try{localStorage.setItem('wens.calOff',JSON.stringify(calOff));localStorage.setItem('wens.gigTab',gigTab);localStorage.setItem('wens.calView',calView)}catch(_){}}
function liveOf(c){return c.live||(/LIVE王/i.test(c.label||'')?(/售票/.test(c.label)?'tix':'show'):'')}
function gigLoad(force){if(!hasGas()||gigBusy||(gigData&&!force))return;gigBusy=true;
  google.script.run.withSuccessHandler(function(r){gigBusy=false;gigData=r;gigErr='';if(current()==='calendar')render()})
    .withFailureHandler(function(e){gigBusy=false;gigErr=String(e&&e.message||e);if(current()==='calendar')render()}).getUpcoming(90)}
function gigSample(){function g(n,t,k,v,url,tm){var d=isoD(addDays(TODAY,n));return {t:t,s:d+'T'+(tm||'00:00'),e:d+'T'+(tm||'23:59'),all:!tm,k:k,g:k==='x3'?'show':'tix',loc:v,url:url||''}}
  return {events:[g(1,'草東沒有派對 巡迴','x4','拓元','https://tixcraft.com/','12:00'),g(3,'落日飛車 Legacy 加場','x4','KKTIX','https://kktix.com/','11:00'),g(4,'滅火器 秋季專場','x3','Legacy Taipei','https://www.facebook.com/'),g(9,'deca joins 跨年場','x4','拓元','https://tixcraft.com/','12:00'),g(12,'告五人 小巨蛋','x3','台北小巨蛋'),g(19,'傷心欲絕','x3','THE WALL'),g(40,'椅子樂團 春巡','x4','iNDIEVOX','','12:00')]}}
var CK_TICK='<svg viewBox="0 0 12 12"><path d="M2 6.5l2.6 2.5L10 3.5"/></svg>';
function ckBtn(c,t,state,attr,cls){return '<button type="button" class="calck'+(cls?' '+cls:'')+'" role="checkbox" aria-checked="'+state+'" '+(t?'':'aria-label="演出和售票" ')+attr+' style="--c:'+c+'"><span class="bx">'+CK_TICK+'</span>'+(t?'<span class="t">'+t+'</span>':'')+'</button>'}
function calColor(c){var L=liveOf(c);return c.k==='work'?'#8fa3ae':c.k==='me'?'var(--em2);--tick:var(--em2-ink)':c.k==='holiday'?'var(--tag-warn)':(c.color||'#9aa59e')}
function calLegend(cals){
  var main=cals.filter(function(c){return !liveOf(c)}),live=cals.filter(function(c){return liveOf(c)}).sort(function(a,b){return liveOf(a)==='show'?-1:1});
  main.sort(function(a,b){function r(c){return c.k==='work'?0:c.k==='me'?1:c.k==='holiday'?3:2}return r(a)-r(b)});
  var h='<div class="calck-row" role="group" aria-label="要顯示的日曆">'+main.map(function(c){return ckBtn(calColor(c),esc(c.label),!calOff[c.id],'data-calck="'+esc(c.id)+'"')}).join('');
  /* 12/7 演出／售票 have no tick boxes any more: always shown (right column + month icons) */
  return h+'</div>'}
/* right column: one week of 演出／售票 (the week you are looking at; in 本月／演出售票 the real this week).
   Header stays put, only the list scrolls. Data = the month calendar cache, which already holds a week either side. */
function gigPanel(cals){
  var gas=hasGas(),rs=calView==='week'?calWk:wkStart(TODAY),re=addDays(rs,7),y=rs.getFullYear(),m=rs.getMonth()+1;
  var data=gas?calCache[y+'-'+m]:calSample();if(gas&&!data)calLoadYM(y,m);
  var byK={};cals.forEach(function(c){byK[c.k]=c});((data&&data.cals)||[]).forEach(function(c){byK[c.k]=byK[c.k]||c});
  var tk=isoD(TODAY),from=isoD(rs),to=isoD(re),thisWk=tk>=from&&tk<to;if(thisWk)from=tk;
  var md=function(d){return (d.getMonth()+1)+'/'+d.getDate()};
  var h='<aside class="card gigs" aria-label="本週節目"><div class="gh"><h2>'+(thisWk?'本週節目':'這週節目')+' <small>'+md(rs)+' – '+md(addDays(re,-1))+'</small></h2>'+
    '<div class="gseg"><button type="button" data-gigtab="tix" aria-pressed="'+(gigTab==='tix')+'">🎫 開賣</button><button type="button" data-gigtab="show" aria-pressed="'+(gigTab==='show')+'">🎤 演出</button></div>';
  var src=data;
  if(gigPick){var pp=gigPick.split('-');h+='<div class="gpick">只看 '+(+pp[1])+'/'+(+pp[2])+' · <button type="button" data-gigclear>看整週</button></div>';src=gas?calCache[calKey()]:calSample()}
  h+='</div><div class="gl">';
  if(!src)return h+'<div class="gempty">讀取中…</div></div></aside>';
  var tabCal=cals.filter(function(c){return liveOf(c)===gigTab})[0];
  if(false&&tabCal&&calOff[tabCal.id])return h+'<div class="gempty">'+(gigTab==='tix'?'🎫 售票':'🎤 演出')+'目前關著，在圖例勾起來就會出現。</div></div></aside>';
  var seen={},list=(src.events||[]).filter(function(e){var c=byK[e.k],d=e.s.slice(0,10),k=e.t+'|'+e.s;if(!c||liveOf(c)!==gigTab||seen[k])return false;
    var ok=gigPick?d===gigPick:(d>=from&&d<to);if(ok)seen[k]=1;return ok}).sort(function(a,b){return a.s<b.s?-1:1});
  if(!list.length)return h+'<div class="gempty">'+(gigPick?'這天沒有':thisWk?'這週接下來沒有':'這週沒有')+(gigTab==='tix'?'開賣':'演出')+'</div></div></aside>';
  var goSvg='<svg viewBox="0 0 12 12"><path d="M4 2h6v6M10 2L3 9"/></svg>';
  var gPrev='';list.forEach(function(e){var d=parseD(e.s.slice(0,10)),n=Math.round((d-parseD(tk))/864e5),cls=n<=1?'hot':n<=3?'soon':'far',rep=e.s.slice(0,10)===gPrev;gPrev=e.s.slice(0,10);
    var when=n<0?'已過':n===0?'今天':n===1?'明天':n+' 天後',v=(e.all?'':e.s.slice(11,16))+(e.loc&&!/^https?:/i.test(e.loc)?(e.all?'':' · ')+e.loc:'');
    var inner=(rep?'<div class="gdt g-rep" aria-hidden="true"></div>':'<div class="gdt"><b>'+d.getDate()+'</b><small>週'+'日一二三四五六'[d.getDay()]+'</small></div>')+'<div style="min-width:0"><div class="gnm" title="'+esc(e.t)+'">'+esc(e.t)+'</div><div class="gsub">'+(rep?'':'<span class="gcd '+cls+'">'+when+(gigTab==='tix'&&n>=0?'開賣':'')+'</span>')+(v?'<span class="gv">'+esc(v)+'</span>':'')+'</div></div>';
    h+=e.url?'<a class="grow2" href="'+esc(e.url)+'" target="_blank" rel="noopener">'+inner+'<span class="ggo">'+(gigTab==='tix'?'購票':'詳情')+goSvg+'</span></a>':'<div class="grow2">'+inner+'<span></span></div>'});
  return h+'</div></aside>'}
function hasGas(){return !!(window.google&&google.script&&google.script.run)}
function calKey(){return calY+'-'+calM}
// 12/8 she dropped the 三創 venue calendars (00_/01_ ...): never shown anywhere on the desk
function calDrop(r){if(!r||!r.cals)return r;var gone={};r.cals=r.cals.filter(function(c){var x=!c.live&&!c.w&&/^0[01]_/.test(c.label||'');if(x)gone[c.k]=1;return !x});r.events=(r.events||[]).filter(function(e){return !gone[e.k]});
  // 12/9 her 💳 subscription charges (on 個人／Work) get their own tickable group
  var pay=0;r.events.forEach(function(e){if(/^💳/.test(e.t||'')&&!e.lk){e.k='pay';pay=1}});if(pay&&!r.cals.some(function(c){return c.k==='pay'}))r.cals.push({k:'pay',label:'💳 扣款',id:'pay',w:0,color:'#e0a030'});
  // 12/18 her Date calendar joins 個人 as one group "✨Wendy": one tick box, same purple, everywhere (calendar, home, tooltip)
  var me=r.cals.filter(function(c){return c.k==='me'})[0],dk={},nd=0;
  if(me){me.label='✨Wendy';r.cals.forEach(function(c){if(c.k!=='me'&&!liveOf(c)&&/^x/.test(c.k)&&/^[^a-z0-9]*date[^a-z0-9]*$/i.test(c.label||'')){dk[c.k]=1;nd++}});
    if(nd){r.cals=r.cals.filter(function(c){return !dk[c.k]});r.events.forEach(function(e){if(dk[e.k])e.k='me'})}}
  return r}
function calLoadYM(y,m){var k=y+'-'+m;if(!hasGas()||calBusy[k]||calCache[k])return;calBusy[k]=1;
  google.script.run.withSuccessHandler(function(r){calBusy[k]=0;calCache[k]=calDrop(r);if(current()==='calendar'||current()==='today'||current()==='live')render()})
    .withFailureHandler(function(){calBusy[k]=0}).getEvents(y,m)}
function calLoad(force){var k=calKey();if(!hasGas()||calBusy[k]||(calCache[k]&&!force))return;calBusy[k]=1;
  google.script.run.withSuccessHandler(function(r){calBusy[k]=0;calCache[k]=calDrop(r);calErr='';if(current()==='calendar')render()})
    .withFailureHandler(function(e){calBusy[k]=0;calErr=String(e&&e.message||e);if(current()==='calendar')render()}).getEvents(calY,calM)}
function calSample(){return calDrop(calSample0())}
function calSample0(){var y=calY,m=pad(calM);function d(n,t,k,tm){var day=y+'-'+m+'-'+pad(n);return {t:t,s:day+'T'+(tm||'00:00'),e:day+'T'+(tm||'23:59'),all:!tm,k:k}}
  return {events:[d(5,'面試 A 公司','work','14:00'),d(20,'💳 YouTube Premium NT$260','me'),d(2,'💳 iCloud+ 2TB NT$300','me'),d(12,'牙醫','me','10:30'),d(19,'寄履歷','work'),d(21,'咖啡 Amy','me','15:00'),d(22,'家族聚餐','me','18:30'),d(25,'行憲紀念日','holiday'),d(6,'滅火器 秋季專場','x3'),d(9,'草東 巡迴開賣','x4','12:00'),d(23,'看電影（示意）','x5','19:30'),d(14,'晚餐（示意）','x5','18:00')],
    cals:[{k:'work',label:'💼 Work',id:'work',w:1},{k:'me',label:'個人',id:'me',w:1},{k:'holiday',label:'節假日',id:'holiday',w:0},{k:'x3',label:'LIVE王 - 演出資訊',id:'live-show',w:0,color:'#4f7fe0'},{k:'x4',label:'LIVE王 - 售票資訊',id:'live-tix',w:0,color:'#3f9e5e'},{k:'x5',label:'Date',id:'date',w:0,color:'#e67c73'}]}}
function calPage(){
  if(calView==='week'){calY=calWk.getFullYear();calM=calWk.getMonth()+1}
  var gas=hasGas(),k=calKey(),data=gas?calCache[k]:calSample();
  if(gas&&!data&&!calErr)calLoad();
  var h='<header class="ph"><div class="eyebrow">Calendar</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">📅</span>行程日曆</h1><p class="lede">直接讀你的 Google 日曆，也可以從這裡新增。'+(gas?'':' <span class="sample">本機預覽 · 範例行程</span>')+'</p></div>'+
    '<div style="display:flex;gap:8px;align-items:center"><button class="btn primary" type="button" data-caladd>＋ 新增行程</button></div></div></header>';
  var cals=(data&&data.cals)||[];CALS_TIP=cals;
  if(calForm){var wc=cals.filter(function(c){return c.w});
    h+='<div class="card calform"><input class="full" data-cf="title" placeholder="要做什麼，例如：牙醫" value="'+esc(calForm.title)+'"><input type="date" data-cf="date" value="'+calForm.date+'"><input type="time" data-cf="time" value="'+calForm.time+'" aria-label="時間（不填＝整天）">'+
      '<select data-cf="cal" aria-label="加到哪個日曆">'+(wc.length?wc:[{id:'',label:'💼 Work'}]).map(function(c){return '<option value="'+esc(c.id)+'"'+(calForm.cal===c.id?' selected':'')+'>'+esc(c.label)+'</option>'}).join('')+'</select>'+
      '<button class="btn primary" type="button" data-calsave'+(calForm.saving?' disabled':'')+'>'+(calForm.saving?'加入中…':'加入')+'</button><button class="btn" type="button" data-caladd>取消</button></div><p class="note" style="margin-top:-16px">時間不填就是整天的行程；加好會直接出現在 Google 日曆。</p>'}
  h+='<div class="calbox"><div class="calwrap"><div class="calmain">';
  var wkE=addDays(calWk,6),thisY=TODAY.getFullYear(),
    ttl=calView==='week'?(calWk.getFullYear()!==thisY?calWk.getFullYear()+' 年 ':'')+(calWk.getMonth()+1)+'/'+calWk.getDate()+' – '+(wkE.getMonth()+1)+'/'+wkE.getDate():calY+' 年 '+calM+' 月',
    unit=calView==='week'?'週':'個月';
  h+='<div class="sec-head calhead"><h2>'+ttl+'</h2><div class="calv" role="group" aria-label="看哪種">'+[['week','本週'],['month','本月']].map(function(v){return '<button type="button" data-calview="'+v[0]+'" aria-pressed="'+(calView===v[0])+'">'+v[1]+'</button>'}).join('')+'</div>'+
    '<div style="display:flex;gap:6px"><button class="btn sm" type="button" data-calnav="-1" aria-label="上一'+unit+'">‹</button><button class="btn sm" type="button" data-calnav="0">今天</button><button class="btn sm" type="button" data-calnav="1" aria-label="下一'+unit+'">›</button></div></div>';
  if(calView!=='live')h+=calLegend(cals);
  if(gas&&calErr)h+='<div class="card note cal-msg"><span class="e" aria-hidden="true">🔒</span><span>讀不到 Google 日曆：'+esc(calErr)+'<br>如果是第一次用，要先在 Apps Script 編輯器執行一次 authorizeCalendar 並按「允許」。</span><button class="btn sm" type="button" data-calnav="r">再試一次</button></div>';
  else if(gas&&!data)h+='<div class="card note">讀取 Google 日曆中…</div>';
  // day → events
  var ccol={},byK={};cals.forEach(function(c){ccol[c.k]=c.color;byK[c.k]=c});
  var liveDay={},liveEv={};
  var byDay={};function put(key,e){(byDay[key]=byDay[key]||[]).push(e)}
  ((data&&data.events)||[]).forEach(function(e){var sd=e.s.slice(0,10),c=byK[e.k];if(c&&calOff[c.id]&&!liveOf(c))return;
    if(c&&liveOf(c)){var L=liveOf(c);(liveDay[sd]=liveDay[sd]||{})[L]=1;(liveEv[sd]=liveEv[sd]||[]).push({e:e,L:L});return}
    if(e.all){var d=parseD(sd),end=parseD(e.e.slice(0,10));if(!(end>d))end=addDays(d,1);for(var g=0;d<end&&g<62;g++){put(isoD(d),e);d=addDays(d,1)}}else put(sd,e)});
  var tail=(calView==='live'?'':'<p class="note">點任一天可以直接在那天新增行程。</p>')+'</div>'+gigPanel(cals)+'</div></div>';
  function evSort(a,b){return (b.all?1:0)-(a.all?1:0)||(a.s<b.s?-1:1)}
  function cleanLoc(l){return l&&!/^https?:/i.test(l)?l:''}
  if(calView==='week'){var tk0=isoD(TODAY);h+='<div class="wk">';
    for(var wi=0;wi<7;wi++){var wd=addDays(calWk,wi),wk=isoD(wd),wl=(byDay[wk]||[]).slice().sort(evSort),lv=[],seenL={};
      h+='<div class="wkd'+(wk===tk0?' today':'')+(wk<tk0?' past':'')+'" data-calday="'+wk+'"><div class="wkh"><small>週'+'日一二三四五六'[wd.getDay()]+'</small><b>'+wd.getDate()+'</b></div><div class="wke">'+
        wl.map(function(e){var lc=cleanLoc(e.loc);return '<div class="wev '+(e.k==='bread'?'bread':/^x/.test(e.k)?'k-x':'k-'+e.k)+'"'+(/^x/.test(e.k)?' style="--cc:'+esc(ccol[e.k]||'#9aa59e')+'"':'')+(typeof evReg==='function'&&e.k!=='bread'?' tabindex="0" data-evi="'+evReg(e)+'"':'')+'>'+(e.k==='holiday'||e.k==='bread'?'':'<span class="tm">'+(e.all?'整天':e.s.slice(11,16)+(e.e&&e.e.slice(0,10)===wk&&e.e.slice(11,16)!==e.s.slice(11,16)?'–'+e.e.slice(11,16):''))+'</span>')+'<span class="nm">'+esc(e.t)+'</span>'+(lc?'<span class="lc">'+esc(lc)+'</span>':'')+'</div>'}).join('')+
        lv.filter(function(x){var q=x.e.t+x.L;if(seenL[q])return false;return seenL[q]=1}).map(function(x){return '<button type="button" class="wev lv" data-gigday="'+wk+'">'+(x.L==='show'?'🎤 ':'🎫 ')+esc(x.e.t)+'</button>'}).join('')+
        (!wl.length&&!lv.length?'<span class="wnone">沒有行程</span>':'')+'</div></div>'}
    return h+'</div>'+tail}
  if(calView==='live'){var f0=new Date(calY,calM-1,1),s0=addDays(f0,-f0.getDay()),l0=new Date(calY,calM,0),n0=Math.ceil((f0.getDay()+l0.getDate())/7)*7,tk1=isoD(TODAY);
    h+='<div class="lvlegend"><span><i class="tix"></i>🎫 開賣</span><span><i class="show"></i>🎤 演出</span><span class="lvhint">點有連結的節目會開購票頁</span></div><div class="cal lvcal">';
    '日一二三四五六'.split('').forEach(function(d){h+='<div class="dow">'+d+'</div>'});
    for(var li=0;li<n0;li++){var ld=addDays(s0,li),lk=isoD(ld),seen2={},ls=(liveEv[lk]||[]).filter(function(x){var q=x.e.t+x.L;if(seen2[q])return false;return seen2[q]=1}).sort(function(a,b){return a.e.s<b.e.s?-1:1});
      h+='<div class="'+((lk===tk1?'today':'')+(ld.getMonth()!==calM-1?' out':'')).trim()+'"><span class="dn">'+ld.getDate()+'</span>'+ls.map(function(x){var t=(x.e.all?'':'<span class="tm">'+x.e.s.slice(11,16)+'</span>')+esc(x.e.t),cls='lvc '+x.L;
        return x.e.url?'<a class="'+cls+'" href="'+esc(x.e.url)+'" target="_blank" rel="noopener" title="'+esc(x.e.t)+'">'+t+'</a>':'<span class="'+cls+'" title="'+esc(x.e.t)+'">'+t+'</span>'}).join('')+'</div>'}
    return h+'</div>'+tail}
  var first=new Date(calY,calM-1,1),start=addDays(first,-first.getDay()),last=new Date(calY,calM,0),cells=Math.ceil((first.getDay()+last.getDate())/7)*7,tk=isoD(TODAY);
  h+='<div class="cal">';
  '日一二三四五六'.split('').forEach(function(d){h+='<div class="dow">'+d+'</div>'});
  for(var i=0;i<cells;i++){var dt=addDays(start,i),key=isoD(dt),list=(byDay[key]||[]).slice().sort(function(a,b){return (b.all?1:0)-(a.all?1:0)||(a.s<b.s?-1:1)}),
      cls=(key===tk?'today':'')+(dt.getMonth()!==calM-1?' out':'');
    h+='<div class="'+cls.trim()+'" data-calday="'+key+'"><span class="dnr"><span class="dn">'+dt.getDate()+'</span>'+(liveDay[key]?'<button type="button" class="live" data-gigday="'+key+'" aria-label="看這天的節目">'+(liveDay[key].show?'🎤':'')+(liveDay[key].tix?'🎫':'')+'</button>':'')+'</span>'+
      list.slice(0,3).map(function(e){return '<span class="ev '+(e.k==='bread'?'bread':/^x/.test(e.k)?'k-x':'k-'+e.k)+'"'+(/^x/.test(e.k)?' style="--cc:'+esc(ccol[e.k]||'#9aa59e')+'"':'')+' tabindex="0" data-evi="'+evReg(e)+'">'+(e.all?'':'<span class="tm">'+e.s.slice(11,16)+'</span>')+esc(e.t)+'</span>'}).join('')+
      (list.length>3?'<span class="ev-more" tabindex="0" data-evday="'+list.slice(3).map(function(x){return evReg(x)}).join(',')+'">還有 '+(list.length-3)+' 個</span>':'')+'</div>'}
  return h+'</div><p class="note">點任一天可以直接在那天新增行程。日期旁的 🎤／🎫 是演出和售票，點一下右邊清單會跳到那天。</p></div>'+gigPanel(cals)+'</div></div>';
}
/* ---------- 🎤🎫 演出售票: its own page. Shows every LIVE王 event whatever is ticked in 行程日曆. ---------- */
var lvView='week',lvWk=wkStart(TODAY),lvY=TODAY.getFullYear(),lvM=TODAY.getMonth()+1,lvShow={tix:1,show:1};
try{lvView=localStorage.getItem('wens.lvView')==='month'?'month':'week';var ls=JSON.parse(localStorage.getItem('wens.lvShow')||'null');if(ls)lvShow=ls}catch(_){}
function lvKeep(){try{localStorage.setItem('wens.lvView',lvView);localStorage.setItem('wens.lvShow',JSON.stringify(lvShow))}catch(_){}}
function lvData(y,m){var gas=hasGas();if(!gas){var sy=calY,sm=calM;calY=y;calM=m;var d=calSample();calY=sy;calM=sm;return d}var d2=calCache[y+'-'+m];if(!d2)calLoadYM(y,m);return d2}
function lvByDay(d){var byK={},out={},seen={};((d&&d.cals)||[]).forEach(function(c){byK[c.k]=c});
  ((d&&d.events)||[]).forEach(function(e){var c=byK[e.k],L=c&&liveOf(c);if(!L||!lvShow[L])return;var q=e.t+'|'+e.s+'|'+L;if(seen[q])return;seen[q]=1;
    (out[e.s.slice(0,10)]=out[e.s.slice(0,10)]||[]).push({e:e,L:L})});
  Object.keys(out).forEach(function(k){out[k].sort(function(a,b){return a.e.s<b.e.s?-1:1})});return out}
function lvItem(x){var t=(x.e.all?'':'<span class="tm">'+x.e.s.slice(11,16)+'</span>')+'<span class="nm">'+(x.L==='tix'?'🎫 ':'🎤 ')+esc(x.e.t)+'</span>'+(x.e.loc&&!/^https?:/i.test(x.e.loc)?'<span class="lc">'+esc(x.e.loc)+'</span>':'');
  return x.e.url?'<a class="wev lvw '+x.L+'" href="'+esc(x.e.url)+'" target="_blank" rel="noopener">'+t+'</a>':'<div class="wev lvw '+x.L+'">'+t+'</div>'}
function livePage(){
  if(lvView==='week'){lvY=lvWk.getFullYear();lvM=lvWk.getMonth()+1}
  var d=lvData(lvY,lvM),tk=isoD(TODAY),wkE=addDays(lvWk,6),thisY=TODAY.getFullYear();
  var ttl=lvView==='week'?(lvWk.getFullYear()!==thisY?lvWk.getFullYear()+' 年 ':'')+(lvWk.getMonth()+1)+'/'+lvWk.getDate()+' – '+(wkE.getMonth()+1)+'/'+wkE.getDate():lvY+' 年 '+lvM+' 月',unit=lvView==='week'?'週':'個月';
  var h='<header class="ph"><div class="eyebrow">Live</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">🎫</span>演出售票</h1><p class="lede">LIVE王的開賣和演出，點有連結的會開購票頁。'+(hasGas()?'':' <span class="sample">本機預覽 · 範例</span>')+'</p></div></div></header>';
  h+='<div class="calbox"><div class="calmain"><div class="sec-head calhead"><h2>'+ttl+'</h2><div class="calv" role="group" aria-label="看哪種">'+[['week','本週'],['month','本月']].map(function(v){return '<button type="button" data-lvview="'+v[0]+'" aria-pressed="'+(lvView===v[0])+'">'+v[1]+'</button>'}).join('')+'</div>'+
    '<div style="display:flex;gap:6px"><button class="btn sm" type="button" data-lvnav="-1" aria-label="上一'+unit+'">‹</button><button class="btn sm" type="button" data-lvnav="0">今天</button><button class="btn sm" type="button" data-lvnav="1" aria-label="下一'+unit+'">›</button></div></div>';
  h+='<div class="calck-row" role="group" aria-label="要看哪些">'+ckBtn('#3f9e5e','🎫 開賣',!!lvShow.tix,'data-lvshow="tix"')+ckBtn('#4f7fe0','🎤 演出',!!lvShow.show,'data-lvshow="show"')+'</div>';
  if(!d)return h+'<div class="card note">讀取中…</div></div></div>';
  var by=lvByDay(d);
  if(lvView==='week'){h+='<div class="wk">';
    for(var i=0;i<7;i++){var wd=addDays(lvWk,i),k=isoD(wd),l=by[k]||[];
      h+='<div class="wkd lvd'+(k===tk?' today':'')+(k<tk?' past':'')+'"><div class="wkh"><small>週'+'日一二三四五六'[wd.getDay()]+'</small><b>'+wd.getDate()+'</b></div><div class="wke">'+(l.length?l.map(lvItem).join(''):'<span class="wnone">沒有</span>')+'</div></div>'}
    return h+'</div></div></div>'}
  var f0=new Date(lvY,lvM-1,1),s0=addDays(f0,-f0.getDay()),l0=new Date(lvY,lvM,0),n0=Math.ceil((f0.getDay()+l0.getDate())/7)*7;
  h+='<div class="cal lvcal">';'日一二三四五六'.split('').forEach(function(x){h+='<div class="dow">'+x+'</div>'});
  for(var j=0;j<n0;j++){var ld=addDays(s0,j),lk=isoD(ld);h+='<div class="'+((lk===tk?'today':'')+(ld.getMonth()!==lvM-1?' out':'')).trim()+'"><span class="dn">'+ld.getDate()+'</span>'+(by[lk]||[]).map(function(x){var t=(x.e.all?'':'<span class="tm">'+x.e.s.slice(11,16)+'</span>')+esc(x.e.t);
    return x.e.url?'<a class="lvc '+x.L+'" href="'+esc(x.e.url)+'" target="_blank" rel="noopener" title="'+esc(x.e.t)+'">'+t+'</a>':'<span class="lvc '+x.L+'" title="'+esc(x.e.t)+'">'+t+'</span>'}).join('')+'</div>'}
  return h+'</div></div></div>'}
document.addEventListener('click',function(e){if(current()!=='live')return;var t=e.target.closest&&e.target.closest('[data-lvview],[data-lvnav],[data-lvshow]');if(!t)return;var dd=t.dataset;
  if(dd.lvview){if(dd.lvview!==lvView){if(dd.lvview==='week'){var f1=new Date(lvY,lvM-1,1);lvWk=(lvY===TODAY.getFullYear()&&lvM===TODAY.getMonth()+1)?wkStart(TODAY):wkStart(f1)}
      else{var tk3=isoD(TODAY),mid=(tk3>=isoD(lvWk)&&tk3<isoD(addDays(lvWk,7)))?TODAY:addDays(lvWk,3);lvY=mid.getFullYear();lvM=mid.getMonth()+1}lvView=dd.lvview;lvKeep();render()}return}
  if(dd.lvnav){var n=+dd.lvnav;if(n===0){lvWk=wkStart(TODAY);lvY=TODAY.getFullYear();lvM=TODAY.getMonth()+1}else if(lvView==='week')lvWk=addDays(lvWk,7*n);else{lvM+=n;if(lvM<1){lvM=12;lvY--}if(lvM>12){lvM=1;lvY++}}render();return}
  if(dd.lvshow){var w=dd.lvshow,other=w==='tix'?'show':'tix';if(lvShow[w]&&!lvShow[other]){toast('至少要留一種',false);return}lvShow[w]=lvShow[w]?0:1;lvKeep();render();return}});
function calSave(){
  var f=calForm;if(!f||f.saving)return;if(!f.title.trim()||!f.date){toast('要填「要做什麼」和日期',false);return}
  if(!hasGas()){toast('本機預覽不會真的加進日曆',false);calForm=null;render();return}
  f.saving=true;render();
  google.script.run.withSuccessHandler(function(){var t=f.title.trim(),p=f.date.split('-');calForm=null;calY=+p[0];calM=+p[1];delete calCache[calKey()];calLoad(true);render();toast('📅 已加進 Google 日曆：'+t,false)})
    .withFailureHandler(function(e){f.saving=false;render();toast('沒加成功：'+String(e&&e.message||e),false)}).addEvent({title:f.title,date:f.date,time:f.time,cal:f.cal});
}
function calOpenForm(date){var cs=calCache[calKey()],w=cs&&cs.cals.filter(function(c){return c.w})[0];calForm={title:'',date:date||isoD(TODAY),time:'',cal:w?w.id:'',saving:false};render();var ti=page.querySelector('[data-cf="title"]');if(ti)ti.focus()}

var PAGES={
 bread:breadPage,
 todo:function(){
  var t=[['寄履歷給 A 公司','今天',0,'t-warn','快到期'],['LINE 小助理貼 forecast patch','本週',0,'t-sheet','專案'],['回覆週六聚餐改期','今天',0,'t-warn','待確認'],['整理 11 月發票','11/30',0,'t-cal','11/30'],['NTSO 結案資料歸檔','',1]];
  return sampleHead('To-do','待辦清單','今天要做的事，<mark>快到期的標橘色</mark>。','')+
   '<div class="progress"><span>還有 4 件</span><div class="track"><div class="fill" style="width:20%"></div></div><span>✓ 1/5 完成</span></div>'+
   '<div class="input-row"><input placeholder="新增待辦，按 Enter"><button class="btn primary" type="button">加入</button></div>'+
   '<div class="rows">'+t.map(function(x){return '<div class="row'+(x[2]?' done':'')+'"><span class="box'+(x[2]?' on':'')+'"></span><div class="grow"><div>'+x[0]+'</div></div>'+(x[3]?'<span class="tag '+x[3]+'">'+x[4]+'</span>':'')+'</div>'}).join('')+'</div>'+
   '<p class="note">也可以直接跟 Claude 說「加一個待辦：…」。</p>';
 },
 calendar:calPage,
 live:livePage,
 projects:function(){
  var P=[['LINE 小助理','個人專案',['構想','進行中','測試','完成'],2,'等貼 forecast patch'],['票務預算系統','個人專案',['構想','進行中','測試','完成'],3,'11/18 示範版完成'],['A 公司 · 產品企劃','求職',['投遞','面試','等結果','結束'],1,'11/25 二面'],['品牌合作提案','接案',['洽談','確認','製作','交付','結案'],0,'等對方回覆報價']];
  return sampleHead('Projects','案件進度','每個案件可以選不同流程：個人專案、接案、求職。','＋ 新增案件')+
   '<div class="chips"><button class="chip" aria-pressed="true" type="button">進行中 <span class="n">3</span></button><button class="chip" aria-pressed="false" type="button">已結案 <span class="n">1</span></button><button class="chip" aria-pressed="false" type="button">全部 <span class="n">4</span></button></div>'+
   '<div class="proj">'+P.map(function(p){return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>'+p[0]+'</b><span class="tag t-plain">'+p[1]+'</span></div><div class="note">'+p[4]+'</div><div class="steps">'+p[2].map(function(s,i){return '<span class="'+(i<=p[3]?'on':'')+'"></span>'}).join('')+'</div><div class="steps-l">'+p[2].map(function(s,i){return '<span class="'+(i===p[3]?'on':'')+'">'+s+'</span>'}).join('')+'</div></div>'}).join('')+'</div>';
 },
 worklog:function(){
  var D=[['11/19（四）',[['完成','Wen\'s 版面規範收進設計系統'],['完成','規劃工作台頁面'],['進行中','工作台示意圖']]],['11/18（三）',[['完成','LINE 小助理雙向版安裝'],['完成','Wen\'s 設計系統建立'],['延後','貼 forecast patch → 11/20']]]];
  return sampleHead('Work log','工作日誌','跟 Claude 說今天做了什麼，或用 /log-work，會同時寫進 Planner 和這裡。','')+
   D.map(function(d){return '<div class="card day"><h3>'+d[0]+'</h3><ul style="list-style:none;padding:0">'+d[1].map(function(x){var c=x[0]==='完成'?'t-sheet':x[0]==='延後'?'t-warn':'t-cal';return '<li style="display:flex;gap:10px;align-items:center;min-height:32px"><span class="tag '+c+'">'+x[0]+'</span>'+x[1]+'</li>'}).join('')+'</ul></div>'}).join('');
 },
 reading:function(){
  var R=[['Apps Script 觸發器的配額限制','developers.google.com','工具',0],['台北新開的貝果店整理','instagram.com','麵包',0],['產品企劃面試常見題','medium.com','求職',1],['Notion 和 Heptabase 比較','youtube.com','工具',0]];
  return sampleHead('Read later','待閱讀','把網路上看到的連結丟進來，分類好之後再看。','')+
   '<div class="input-row"><input placeholder="貼上連結"><select aria-label="分類"><option>工具</option><option>求職</option><option>麵包</option><option>生活</option></select><button class="btn primary" type="button">加入</button></div>'+
   '<div class="chips"><button class="chip" aria-pressed="true" type="button">全部 <span class="n">4</span></button><button class="chip" aria-pressed="false" type="button">工具 <span class="n">2</span></button><button class="chip" aria-pressed="false" type="button">求職 <span class="n">1</span></button><button class="chip" aria-pressed="false" type="button">麵包 <span class="n">1</span></button></div>'+
   '<div class="rows">'+R.map(function(r){return '<div class="row'+(r[3]?' done':'')+'"><span class="box'+(r[3]?' on':'')+'" title="已讀"></span><div class="grow"><div>'+r[0]+'</div><div class="sub">'+r[1]+'</div></div><span class="tag t-plain">'+r[2]+'</span></div>'}).join('')+'</div>'+
   '<p class="note">也可以把連結丟給 Claude，說「存到待閱讀」，會自動分類。</p>';
 },
 ideas:function(){
  var I=[['沖繩',['想住北谷一晚','查美麗海水族館票']],['求職',['作品集加 LINE 小助理案例','準備英文自介']],['工作台',['麵包吃完提醒','消費月報寄到信箱']]];
  return sampleHead('Memo','靈感筆記','用主題分類的筆記。','＋ 新增主題')+
   '<div class="ideas">'+I.map(function(t){return '<div class="card idea"><h3>'+t[0]+'</h3><ul>'+t[1].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div>'}).join('')+'</div>';
 },
 spending:function(){
  var C=[['麵包貝果',3280],['餐飲',5420],['交通',1260],['購物',2890],['其他',640]],max=5420;
  return sampleHead('Spending','我的消費','記日期、品項、金額、分類；麵包會自動算進來。','＋ 記一筆')+
   '<section class="stats">'+stat('11 月花費','13,490','元','到 11/19',1)+stat('Q4 花費','38,920','元','10–12 月')+stat('月平均','12,640','元','2026 年')+stat('麵包貝果','3,280','元','佔本月 24%')+'</section>'+
   '<div class="two"><div class="card"><h2 style="margin-bottom:12px">分類</h2><div class="bars">'+C.map(function(c){return '<div class="bar"><span>'+c[0]+'</span><span><i style="width:'+(c[1]/max*100)+'%"></i></span><span>'+c[1].toLocaleString()+'</span></div>'}).join('')+'</div></div>'+
   '<div class="rows">'+[['11/19','ICF 貝果＋酸種','麵包貝果',620],['11/18','捷運儲值','交通',500],['11/17','雙日 貝果','麵包貝果',480],['11/16','午餐','餐飲',180]].map(function(r){return '<div class="row"><span class="note" style="width:40px">'+r[0]+'</span><div class="grow"><div>'+r[1]+'</div><div class="sub">'+r[2]+'</div></div><span style="font-variant-numeric:tabular-nums">'+r[3]+'</span></div>'}).join('')+'</div></div>';
 }
};

function navHTML(list){return list.map(function(n){return '<a class="nav-item" href="#'+n[0]+'" data-p="'+n[0]+'"><svg class="ic"><use href="#'+n[2]+'"/></svg><span class="nav-t">'+n[1]+'</span><span class="nav-n" data-n="'+n[0]+'"></span></a>'}).join('')}
document.getElementById('nav1').innerHTML=navHTML(NAV1);
document.getElementById('nav2').innerHTML=navHTML(NAV2);
/* phone: small frosted tab bar at the bottom, icons only (12/1); the ☰ drawer keeps every page, settings and colours */
(function(){var nav=document.createElement('nav');nav.className='tabbar';nav.setAttribute('aria-label','常用頁面');
  nav.innerHTML=[['todo','待辦清單','i-todo'],['calendar','行程日曆','i-cal'],['today','今天','i-home'],['worklog','工作日誌','i-log'],['bread','麵包貝果','i-bread']].map(function(n){return '<a href="#'+n[0]+'" data-p="'+n[0]+'" aria-label="'+n[1]+'"><svg viewBox="0 0 20 20"><use href="#'+n[2]+'"/></svg></a>'}).join('')+'';
  nav.insertAdjacentHTML('afterbegin','<span class="thumb" aria-hidden="true"></span>');nav.classList.add('still');
  document.body.appendChild(nav);
  var last=window.scrollY||0;
  window.addEventListener('scroll',function(){var y=window.scrollY||0,se=document.scrollingElement||document.documentElement,
      end=y+window.innerHeight>=se.scrollHeight-8;
    if(y<40||end||y<last-6)nav.classList.remove('hide');else if(y>last+6)nav.classList.add('hide');
    if(Math.abs(y-last)>6)last=y},{passive:true});
  window.addEventListener('hashchange',function(){nav.classList.remove('hide');last=window.scrollY||0});
  nav.addEventListener('click',function(){nav.classList.remove('hide')})})();
var page=document.getElementById('page'),app=document.getElementById('app'),mb=document.getElementById('menuBtn');
/* pages switch inside the page: inside Apps Script the page sits in a frame whose links go to the top window,
   so a plain #link never reaches us. Keep the page in a variable and mirror it to the address bar when we can. */
var curPage=location.hash.slice(1);
function current(){return PAGES[curPage]?curPage:'today'}
function gasNav(){return !!(window.google&&google.script&&google.script.history&&google.script.url)}
/* phone: the page slides in from the side of the tapped icon (tab order left→right) */
var TAB_ORDER=['todo','calendar','today','worklog','bread'];/* 12/5 她：今天放中間 */
function slideIn(from,to){try{var a=TAB_ORDER.indexOf(from),b=TAB_ORDER.indexOf(to);if(a<0||b<0||a===b||!page.animate)return;
  if(!matchMedia('(max-width:720px),(pointer:coarse) and (max-height:520px)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  page.animate([{transform:'translateX('+(b>a?28:-28)+'%)',opacity:0},{transform:'translateX(0)',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)'})}catch(_){}}
function tabThumb(p){var nav=document.querySelector('.tabbar');if(!nav)return;var th=nav.querySelector('.thumb'),i=TAB_ORDER.indexOf(p);if(!th)return;
  if(i<0){th.style.opacity='0';return}th.style.opacity='1';var was=th.dataset.i;var ta=nav.querySelector('a[data-p="'+p+'"]');th.style.transform='translateX('+(ta?ta.offsetLeft-th.offsetLeft:i*44)+'px)';th.dataset.i=i;
  if(was!=null&&+was!==i&&!nav.classList.contains('still')){nav.classList.add('moving');setTimeout(function(){nav.classList.remove('moving')},180)}
  if(nav.classList.contains('still'))requestAnimationFrame(function(){requestAnimationFrame(function(){nav.classList.remove('still')})})}
function go(p,quiet){if(!PAGES[p])return;var prev=current();curPage=p;if(!quiet){try{if(gasNav())google.script.history.replace(null,null,p);else if(location.hash.slice(1)!==p)history.replaceState(null,'','#'+p)}catch(_){}}render();toggle(false);window.scrollTo(0,0);if(prev!==p)slideIn(prev,p)}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var p=a.getAttribute('href').slice(1);if(!PAGES[p])return;e.preventDefault();go(p)},true);
if(gasNav()){try{google.script.url.getLocation(function(l){if(l&&l.hash&&PAGES[l.hash]&&l.hash!==current())go(l.hash,true)});google.script.history.setChangeHandler(function(ev){var h=ev&&ev.location&&ev.location.hash;go(PAGES[h]?h:'bread',true)})}catch(_){}}
/* side panel numbers: only what the desk already knows; blank when unknown */
function navCounts(){var n={};
  try{if(typeof RD!=='undefined'){var rn=RD.filter(function(r){return !r.read}).length;if(rn)n.reading=rn}}catch(_){}
  try{if(typeof TD!=='undefined'&&TD.length){var k=TD.filter(function(t){return !t.done}).length;if(k)n.todo=k}}catch(_){}
  try{var r=calCache[TODAY.getFullYear()+'-'+(TODAY.getMonth()+1)],ev=r&&(Array.isArray(r)?r:r.events),d=isoD(TODAY);if(ev){var c=ev.filter(function(e){return e&&String(e.s).slice(0,10)===d}).length;if(c)n.calendar=c}}catch(_){}
  try{var u=spaceSum(items.filter(function(i){return i.status==='fridge'&&i.home===here}));if(u)n.bread=fmt(u)}catch(_){}
  document.querySelectorAll('.nav-n').forEach(function(el){var v=n[el.dataset.n];el.textContent=v==null?'':v;el.hidden=v==null})}
/* 名片: name + photo per Google account (getProfile/saveProfile in Code.gs); shown at once from this browser's copy */
var ME={name:'',photo:'',email:''};
try{ME=Object.assign(ME,JSON.parse(localStorage.getItem('wd_profile')||'{}'))}catch(_){}
function meShow(){var nm=ME.name||(ME.email?ME.email.split('@')[0]:'Wendy'),ini=Array.from(nm)[0]||'W';
  ['meAv'].concat([]).forEach(function(id){var el=document.getElementById(id);if(!el)return;el.innerHTML=ME.photo?'<img src="'+ME.photo+'" alt="">':esc(ini.toUpperCase())});
  var top=document.querySelector('.top .avatar');if(top){top.innerHTML=ME.photo?'<img src="'+ME.photo+'" alt="">':esc(ini.toUpperCase());top.setAttribute('aria-label',nm)}
  var a=document.getElementById('meName');if(a)a.textContent=nm;var b=document.getElementById('meMail');if(b)b.textContent=ME.email?ME.email.split('@')[0]:''}
function meKeep(){try{localStorage.setItem('wd_profile',JSON.stringify(ME))}catch(_){}}
function meLoad(){meShow();if(window.google&&google.script&&google.script.run)google.script.run.withSuccessHandler(function(r){if(r){ME=r;meKeep();meShow()}}).getProfile()}
function meShrink(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var S=96,c=document.createElement('canvas');c.width=S;c.height=S;var x=c.getContext('2d'),m=Math.min(im.width,im.height);
  x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);var q=.85,u=c.toDataURL('image/jpeg',q);while(u.length>8000&&q>.4){q-=.1;u=c.toDataURL('image/jpeg',q)}cb(u)};im.onerror=function(){toast('這張照片讀不了，換一張試試')};im.src=fr.result};fr.readAsDataURL(file)}
function meSheet(){var d=document.createElement('div');d.className='me-sheet';var photo=ME.photo,nm=ME.name||'';
  function draw(){d.innerHTML='<div class="me-veil" data-mx></div><div class="me-box" role="dialog" aria-label="我的名片"><div class="me-top"><span class="me-big">'+(photo?'<img src="'+photo+'" alt="">':esc((Array.from(nm||'W')[0]||'W').toUpperCase()))+'</span><label class="me-f"><span>名稱</span><input id="meIn" maxlength="40" value="'+esc(nm)+'" placeholder="你的名字"></label></div>'+
    '<div class="me-btns"><label class="me-b">📷 換大頭貼<input type="file" accept="image/*" id="meFile" hidden></label>'+(photo?'<button type="button" class="me-b" data-mrm>拿掉照片</button>':'')+'<button type="button" class="me-b pri" data-msave>儲存</button></div></div>';
    d.querySelector('#meIn').addEventListener('input',function(e){nm=e.target.value});
    d.querySelector('#meFile').addEventListener('change',function(e){var f=e.target.files&&e.target.files[0];if(f)meShrink(f,function(u){photo=u;draw()})})}
  draw();document.body.appendChild(d);
  d.addEventListener('click',function(e){if(e.target.closest('[data-mx]')){d.remove();return}
    if(e.target.closest('[data-mrm]')){photo='';draw();return}
    if(e.target.closest('[data-msave]')){ME.name=nm.trim();ME.photo=photo;meKeep();meShow();d.remove();toast('名片存好了');
      if(window.google&&google.script&&google.script.run)google.script.run.withSuccessHandler(function(r){if(r){ME=r;meKeep();meShow()}}).withFailureHandler(function(er){toast('⚠ '+((er&&er.message)||'沒存到雲端，等一下再試'))}).saveProfile(JSON.stringify({name:ME.name,photo:ME.photo}))}})}
document.getElementById('meCard').addEventListener('click',function(){toggle(false);meSheet()});
meLoad();
function rsKey(el){return el.tagName+'.'+el.className+'|'+(el.getAttribute('aria-label')||'')+'|'+(el.parentElement&&el.parentElement.className||'')}
function render(){syncOrders();
  var rsWin=window.scrollY,rsKeep={};page.querySelectorAll('.drawer,.col-body,.modal,.panel').forEach(function(el){if(el.scrollTop)rsKeep[rsKey(el)]=el.scrollTop});
  var p=current();page.innerHTML=PAGES[p]();page.classList.toggle('wide',p==='bread'||p==='calendar');
  document.querySelectorAll('.nav-item,.tabbar a').forEach(function(a){if(a.dataset.p===p)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  try{tabThumb(p)}catch(_){}
  try{navCounts()}catch(_){}
  page.querySelectorAll('.drawer,.col-body,.modal,.panel').forEach(function(el){var k=rsKey(el);if(rsKeep[k])el.scrollTop=rsKeep[k]});
  if(Math.abs(window.scrollY-rsWin)>1)window.scrollTo(0,rsWin);
  popChanged(p);
}
/* numbers that changed since the last render hop once */
var prevV={};
function popChanged(p){
  page.querySelectorAll('.stat .v,.col .cnt').forEach(function(el){
    var box=el.closest('.stat'),key=p+'|'+(box?box.querySelector('.k').textContent:el.closest('.col').className.split(' ')[1]),t=el.textContent;
    if(key in prevV&&prevV[key]!==t)el.classList.add('mpop');prevV[key]=t});
}
function sparks(x,y){if(reduceMotion)return;for(var i=0;i<6;i++){var s=document.createElement('span');s.className='spk';s.textContent='✨';var a=Math.random()*Math.PI*2,r=18+Math.random()*16;
  s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--dx',Math.cos(a)*r+'px');s.style.setProperty('--dy',Math.sin(a)*r+'px');document.body.appendChild(s);setTimeout(function(n){return function(){n.remove()}}(s),750)}}
window.addEventListener('hashchange',function(){var h=location.hash.slice(1);if(PAGES[h]&&h!==curPage)go(h,true)});
window.addEventListener('popstate',function(){var h=location.hash.slice(1);go(PAGES[h]?h:'bread',true)});
function toggle(o){app.classList.toggle('open',o);mb.setAttribute('aria-expanded',String(o))}
mb.addEventListener('click',function(){toggle(!app.classList.contains('open'))});
document.getElementById('scrim').addEventListener('click',function(){toggle(false)});
page.addEventListener('click',function(e){
  var t,it;
  if(drag&&drag.justDropped)return;
  if(t=e.target.closest('[data-neword]')){var ns=t.dataset.neword;snap('新增訂單');var no=addOrder({source:'',seller:'',date:null,pickup:'超商',plan:'台北',stage:ns});folded[no+ns]=false;editSrc=null;oedit=no;oSel={};pickKey=null;picked={};render();
    printReceipt([],ORDERS[no],ns,{msg:'開了新訂單 '+no+'，填好來源後把卡片拖進來',after:function(){var ng=document.querySelector('.grp[data-order="'+no+'"]');if(ng)ng.scrollIntoView({block:'center',behavior:'smooth'})}});return}
  if(t=e.target.closest('[data-delord]')){var dk=t.dataset.delord;if(items.some(function(x){return x.order===dk}))return;snap('刪掉訂單');delete ORDERS[dk];if(editSrc===dk)editSrc=null;render();toast('刪掉了空訂單 '+dk,true);return}
  if(t=e.target.closest('[data-back]')){var bk2=t.dataset.back,bm=items.filter(function(x){return x.order===bk2&&x.status==='shipping'});if(!bm.length)return;snap('整筆移回製作中');omBack(bk2);bm.forEach(function(x){moveTo(x,'making');place(x,null)});folded[bk2+'making']=false;mTab='making';render();toast('🏭 '+bk2+' 整筆 '+bm.length+' 項 → 製作中',true);return}
  if(t=e.target.closest('[data-pick]')){pickKey=pickKey===t.dataset.pick?null:t.dataset.pick;picked={};pickTo='__new';editSrc=null;render();return}
  if(t=e.target.closest('[data-pickx]')){pickKey=null;picked={};render();return}
  if(t=e.target.closest('[data-pickgo]')){var from=t.dataset.pickgo,to=pickTo,mv=items.filter(function(x){return picked[x.id]});if(!mv.length)return;
    snap('拆訂單');var fo=ORDERS[from]||{};if(to==='__new')to=addOrder({source:fo.source||'',platform:fo.platform||'',seller:fo.seller||'',date:fo.date||null,pickup:fo.pickup||'超商',plan:fo.plan||'台北'});
    mv.forEach(function(x){x.order=to});dropEmptyOrder(from);pickKey=null;picked={};editSrc=to;render();toast(mv.length+' 項拆到 '+to+'，下面可以改這筆的來源、賣家、出貨日',true);return}
  if(pickKey&&(t=e.target.closest('.bcard.picking'))&&!e.target.closest('[data-adv],[data-eat],[data-guess]')){var pid=t.dataset.id;if(picked[pid])delete picked[pid];else picked[pid]=1;render();return}
  if(t=e.target.closest('[data-splitb]')){snap('拆訂單');var nb=splitOrder(t.dataset.splitb,t.dataset.brand);render();if(nb)toast(t.dataset.brand+' 拆成一筆新訂單',true);return}
  if(t=e.target.closest('[data-splitall]')){var so=t.dataset.splitall,bb={};snap('按店家拆開');items.forEach(function(it){if(it.order===so&&(it.status==='making'||it.status==='shipping'))bb[it.brand]=1});var bl=Object.keys(bb);bl.slice(1).forEach(function(b){splitOrder(so,b)});render();toast('拆成 '+bl.length+' 筆訂單',true);return}
  if(t=e.target.closest('[data-addsrc]')){var box=t.parentNode.querySelector('[data-newsrc]'),nk=addSource(box?box.value:'');if(!nk){if(box)box.focus();return}var oid=t.getAttribute('data-addsrc');if(oid&&ORDERS[oid]){snap('新增來源');ORDERS[oid].source=nk}else if(showForm)form.source=nk;else if(showPaste)pasteSrc.source=nk;render();toast('新增來源：'+SOURCE[nk].label,false);return}
  if(t=e.target.closest('[data-guess]')){guessId=t.dataset.guess;render();return}
  if(t=e.target.closest('[data-setcat]')){var gx=byId(guessId);if(gx){snap('分類 '+gx.name);gx.cat=t.dataset.setcat;gx.guess=false;toast(gx.name+' 分類改成 '+cat(gx.cat).label,true)}guessId=null;render();return}
  if(t=e.target.closest('[data-platpick]')){var pv=t.dataset.platpick,sc=t.dataset.scope;setPlat(sc,pv);if(pv==='其他')setTimeout(function(){var x=document.querySelector('[data-platother][data-scope="'+sc+'"]');if(x)x.focus()},0);return}
  if(t=e.target.closest('[data-arrive]')){var oa=ORDERS[t.dataset.arrive];if(oa){snap('到店');oa.arrived=!oa.arrived;oa.arrivedOn=oa.arrived?isoD(TODAY):null;var ka=t.dataset.arrive;items.forEach(function(x){if(x.order===ka&&(x.status==='making'||x.status==='shipping'))x.status=oa.arrived?'shipping':'making'})}render();return}
  if(t=e.target.closest('[data-psrc]')){pasteSrc.source=t.dataset.psrc;render();return}
  if(t=e.target.closest('[data-eunit]')){it=byId(editId);if(it){snap('改單位 '+it.name);it.unit=t.dataset.eunit;render()}return}
  if(t=e.target.closest('[data-runit]')){var rr=form.rows[+t.dataset.runit];if(rr){rr.unit=(rr.unit||'顆')==='顆'?'片':'顆';render()}return}
  if(t=e.target.closest('[data-step]')){it=byId(editId);if(it){snap('改數量 '+it.name);it.qty=Math.max(0,Math.round((it.qty+(+t.dataset.step))*10)/10);render()}return}
  if(t=e.target.closest('[data-homefold]')){homeOpen[t.dataset.homefold]=!homeOpen[t.dataset.homefold];render();return}
  if(t=e.target.closest('[data-calnav]')){var cn=t.dataset.calnav;if(cn==='r'){calErr='';delete calCache[calKey()];gigErr='';gigData=null}else if(cn==='0'){calY=TODAY.getFullYear();calM=TODAY.getMonth()+1;calWk=wkStart(TODAY)}else if(calView==='week'){calWk=addDays(calWk,7*cn);gigPick=''}else{calM+=+cn;if(calM<1){calM=12;calY--}if(calM>12){calM=1;calY++}}render();return}
  if(t=e.target.closest('[data-caladd]')){if(calForm){calForm=null;render()}else calOpenForm();return}
  if(t=e.target.closest('[data-calsave]')){calSave();return}
  if(t=e.target.closest('[data-calck]')){var ck=t.dataset.calck;if(calOff[ck])delete calOff[ck];else calOff[ck]=1;calKeep();render();return}
  if(t=e.target.closest('[data-calgrp]')){var lc=((calCache[calKey()]||(hasGas()?null:calSample()))||{cals:[]}).cals.filter(function(c){return liveOf(c)}),allOn=lc.every(function(c){return !calOff[c.id]});lc.forEach(function(c){if(allOn)calOff[c.id]=1;else delete calOff[c.id]});calKeep();render();return}
  if(t=e.target.closest('[data-calview]')){var nv=t.dataset.calview;if(nv!==calView){if(nv==='week'){var f1=new Date(calY,calM-1,1);calWk=(calY===TODAY.getFullYear()&&calM===TODAY.getMonth()+1)?wkStart(TODAY):wkStart(f1)}else if(calView==='week'){var tk2=isoD(TODAY),mid=(tk2>=isoD(calWk)&&tk2<isoD(addDays(calWk,7)))?TODAY:addDays(calWk,3);calY=mid.getFullYear();calM=mid.getMonth()+1}calView=nv;gigPick='';calKeep();render()}return}
  if(t=e.target.closest('[data-gigtab]')){gigTab=t.dataset.gigtab;gigPick='';calKeep();render();return}
  if(t=e.target.closest('[data-gigclear]')){gigPick='';render();return}
  if(t=e.target.closest('[data-gigday]')){gigPick=t.dataset.gigday;var dk=(calCache[calKey()]||(hasGas()?null:calSample())),seen={};if(dk)dk.events.forEach(function(ev){var c=dk.cals.filter(function(x){return x.k===ev.k})[0];if(c&&liveOf(c)&&ev.s.slice(0,10)===gigPick)seen[liveOf(c)]=1});if(!seen[gigTab]&&(seen.tix||seen.show))gigTab=seen.tix?'tix':'show';render();return}
  if(t=e.target.closest('[data-calday]')){calOpenForm(t.dataset.calday);return}
  if(t=e.target.closest('[data-review]')){reviewSheet(+t.dataset.review);return}
  if(t=e.target.closest('[data-rate]')){var pr=t.dataset.rate.split(':');eaten[+pr[0]].r=+pr[1];render();return}
  if(t=e.target.closest('[data-pickhome]')){var hm=t.dataset.pickhome,ids=pendingPick.ids;pendingPick=null;render();putAway(ids,hm,null);return}
  if(t=e.target.closest('.homeseg [data-home]')){here=t.dataset.home;try{localStorage.setItem('wens-here',here)}catch(_){}render();return}
  if(t=e.target.closest('[data-mtab]')){mTab=t.dataset.mtab;render();return}
  if(t=e.target.closest('[data-cat]')){catFilter=catFilter===t.dataset.cat?null:t.dataset.cat;render();return}
  if(t=e.target.closest('[data-efcat]')){var ei=byId(editId);if(ei){snap('編輯 '+ei.name);ei.cat=t.dataset.efcat;ei.guess=false;render()}return}
  if(t=e.target.closest('[data-psst]')){if(t.disabled)return;var a1=t.dataset.psst.split(':'),s1=parsed[+a1[0]];s1.status=a1[1];s1.untitled=false;s1.arrived=a1[1]==='shipping';if(a1[1]==='fridge'){s1.home=s1.home||here}else s1.home=null;render();return}
  if(t=e.target.closest('[data-pspk]')){var a2=t.dataset.pspk.split(':'),s2=parsed[+a2[0]];s2.pickup=a2[1];if(a2[1]==='面交'&&s2.status==='making'){s2.status='shipping';s2.arrived=true}s2.untitled=false;render();return}
  if(t=e.target.closest('[data-pshome]')){var a3=t.dataset.pshome.split(':');parsed[+a3[0]].home=a3[1];render();return}
  if(t=e.target.closest('[data-pcat]')){var pq=t.dataset.pcat.split(':'),pr=parsed[+pq[0]].rows[+pq[1]],ci=0;CATS.forEach(function(c,k){if(c.id===pr.cat)ci=k});pr.cat=CATS[(ci+1)%CATS.length].id;pr.guess=false;render();return}
  if(t=e.target.closest('[data-rcat]')){var rc=t.dataset.rcat.split(':');form.rows[+rc[0]].cat=rc[1];render();return}
  if(t=e.target.closest('[data-pkup]')){form.pickup=t.dataset.pkup;render();return}
  if(t=e.target.closest('[data-st]')){if(t.disabled)return;form.status=t.dataset.st;render();return}
  if(t=e.target.closest('[data-srcf]')){form.source=t.dataset.srcf;render();return}
  if(t=e.target.closest('[data-dropr]')){form.rows.splice(+t.dataset.dropr,1);render();return}
  if(t=e.target.closest('[data-fold]')){var fk=t.dataset.fold;folded[fk]=!((fk in folded)?folded[fk]:/making$/.test(fk));render();return}
  if(t=e.target.closest('[data-src]')){editSrc=editSrc===t.dataset.src?null:t.dataset.src;render();return}
  if(t=e.target.closest('[data-eat]')){it=byId(t.dataset.eat);if(it&&it.cat==='slice'){eatPanel(it);return}var er=t.getBoundingClientRect();snap('吃掉 '+it.name);eatOne(it);render();if(it.status!=='done')crumbs(er.left+er.width/2,er.top);afterEat(it);return}
  if(t=e.target.closest('.row .box')){var on=t.classList.toggle('on'),rw=t.closest('.row');rw.classList.toggle('done',on);t.classList.remove('bpop');void t.offsetWidth;t.classList.add('bpop');
    if(on){var xr=t.getBoundingClientRect();sparks(xr.left+xr.width/2,xr.top+xr.height/2)}return}
  if(t=e.target.closest('[data-adv]')){it=byId(t.dataset.adv);if(it.status==='shipping'){pendingPick={ids:[it.id]};render();return}
    if(it.status==='making'&&it.order){var all=items.filter(function(x){return x.order===it.order&&x.status==='making'});snap('到店 '+oname(ORDERS[it.order]||{}));all.forEach(function(x){moveTo(x,'shipping');place(x,null)});var oo=ORDERS[it.order];if(oo){oo.arrived=true;oo.arrivedOn=isoD(TODAY)}folded[it.order+'shipping']=false;render();toast('📦 '+all.length+' 項 → 待取貨',true);return}var st=stage(it.status),nx=stage(st.to);snap(nx.label+' '+it.name);moveTo(it,st.to);place(it,null);render();toast(nx.emoji+' '+it.name+' → '+nx.label,true);return}
  if(t=e.target.closest('[data-bulk]')){
    var o=t.dataset.bulk,sg=stage(t.dataset.stage),nx2=stage(sg.to);
    var moved=items.filter(function(x){return x.status===sg.id&&(x.order||'none')===o});
    if(sg.id==='shipping'){pendingPick={ids:moved.map(function(x){return x.id})};render();return}
    snap(sg.bulk);
    moved.forEach(function(x){moveTo(x,sg.to);place(x,null)});
    folded[o+sg.to]=false;render();toast(nx2.emoji+' '+moved.length+' 項 → '+nx2.label,true);return}
  if(t=e.target.closest('[data-uneat]')){
    var en=eaten[+t.dataset.uneat];snap('退回 '+en.n);it=byId(en.id);
    if(it){it.qty=Math.round((it.qty+en.per)*10)/10;if(it.status==='done')it.status='fridge'}
    eaten.splice(+t.dataset.uneat,1);render();toast('已退回冰箱：'+en.n,true);return}
  if(t=e.target.closest('[data-act]')){var a=t.dataset.act;
    if(a==='undo'){undo();return}
    if(a==='form'){showForm=!showForm;form.home='台北'}
    if(a==='paste')showPaste=!showPaste;
    if(a==='parse')parsed=parseList(pasteText);
    if(a==='paste-add'){applyParsed(false);return}
    if(a==='pickcancel')pendingPick=null;
    if(a==='guessclose')guessId=null;
    if(a==='editclose'){editId=null;delArm=false}
    if(a==='del'){var di=byId(editId);if(!di)return;if(!delArm){delArm=true;render();return}snap('刪除 '+di.name);items.splice(items.indexOf(di),1);editId=null;delArm=false;render();toast('已刪除：'+di.name,true);return}
    if(a==='cats')showCats=!showCats;
    if(a==='addcat'){snap('新增分類');CATS.push({id:'c'+Date.now(),label:'新分類',emoji:'🍩',color:'#4f7cc4',per:1,unit:'個'})}
    if(a==='fsplit'){var got=[];parseList(form.pasteTxt||'').forEach(function(sec){sec.rows.forEach(function(r){got.push(r)})});
      if(!got.length){form.splitMsg='<span class="err">讀不到品項：每個品項那行要有價錢（$80）或數量（x2）。</span>';render();return}
      var keepR=form.rows.filter(function(r){return r.name.trim()}),first=keepR.length;
      form.rows=keepR.concat(got.map(function(r){var n=newRow(r.brand==='未填'?'':r.brand,r.cat);n.name=r.name;n.qty=r.qty;n.price=r.price||'';return n}));
      form.pasteTxt='';form.splitMsg='✂️ 拆出 '+got.length+' 項，下面可以再改';render();
      var fr=document.querySelectorAll('#inForm .frow')[first];if(fr)fr.scrollIntoView({block:'start',behavior:reduceMotion?'auto':'smooth'});return}
    if(a==='addrow'){var last=form.rows[form.rows.length-1];form.rows.push(newRow(last.brand,last.cat))}
    render();return}
  if(t=e.target.closest('.bcard')){editId=t.dataset.id;delArm=false;render();return}
});
page.addEventListener('input',function(e){
  var t=e.target;
  if(t.dataset.cf&&calForm){calForm[t.dataset.cf]=t.value;return}
  if(t.hasAttribute('data-paste')){pasteText=t.value;return}
  if(t.hasAttribute('data-pseller')){pasteSrc.seller=t.value;return}
  if(t.hasAttribute('data-pfee')){pasteSrc.fee=t.value;var fs=t.closest('.panel').querySelector('.fsum');if(fs)fs.innerHTML=psum();return}
  if(t.dataset.psd!=null&&parsed){parsed[+t.dataset.psd].date=t.value||null;return}
  if(t.hasAttribute('data-pplat')){pasteSrc.platform=t.value;return}
  if(t.dataset.f2){form[t.dataset.f2]=t.value;return}
  if(t.dataset.rk){form.rows[+t.dataset.r][t.dataset.rk]=t.value;var s=document.getElementById('fsum');if(s)s.innerHTML=fsum();return}
});
page.addEventListener('change',function(e){
  var t=e.target;
  if(t.dataset.cf&&calForm){calForm[t.dataset.cf]=t.value;return}
  if(t.dataset.f2){form[t.dataset.f2]=t.value;return}
  if('pickto' in t.dataset){pickTo=t.value;return}
  if(t.dataset.ef){it=byId(editId);if(!it)return;snap('編輯 '+it.name);var k=t.dataset.ef,v=t.value;
    if(k==='qty')it.qty=Math.max(0,Math.round((+v||0)*10)/10);
    else if(k==='price')it.price=+v||0;
    else if(k==='status'){if(v==='fridge')moveTo(it,'fridge',null,it.home||here);else it.status=v}
    else if(k==='cat'){it.cat=v;it.guess=false}
    else if(k==='order'){var oldOrd=it.order;if(v==='__new'){var so2=ORDERS[it.order]||{};it.order=addOrder({source:so2.source||'',platform:so2.platform||'',seller:so2.seller||'',date:so2.date||null,pickup:so2.pickup||'超商',plan:so2.plan||'台北',arrived:so2.arrived,arrivedOn:so2.arrivedOn})}else it.order=v;dropEmptyOrder(oldOrd)}
    else it[k]=v.trim()||it[k];
    render();return}
  if(t.dataset.pr){var q=t.dataset.pr.split(':'),row=parsed[+q[0]].rows[+q[1]];var pk0=t.dataset.pk;if(pk0==='qty')row.qty=Math.max(.5,Math.round((+t.value||0)*10)/10);else if(pk0==='name')row.name=t.value.trim()||row.name;else row[pk0]=t.value;if(pk0==='cat')row.guess=false;render();return}
  if(t.hasAttribute('data-platother')){setPlat(t.dataset.scope,t.value.trim()||'其他');return}
  if(t.dataset.ok){var o=ORDERS[t.dataset.oid];if(o){snap('修改訂單');o[t.dataset.ok]=t.value||(t.dataset.ok==='date'?null:'');if(t.dataset.ok==='source')fixPick(o);if(o.pickup==='面交'){var mv=items.filter(function(x){return x.order===o.id&&x.status==='making'});if(mv.length){mv.forEach(function(x){moveTo(x,'shipping');place(x,null)});o.arrived=true;o.arrivedOn=isoD(TODAY);toast('🤝 面交 → 待取貨',true)}}render()}return}
  if(t.dataset.ck){snap('修改分類');var c=CATS[+t.dataset.ci];c[t.dataset.ck]=t.dataset.ck==='per'?Math.max(.5,+t.value||1):t.value;render();return}
  if(t.dataset.rk==='cat'){var s=document.getElementById('fsum');if(s)s.innerHTML=fsum()}
});
page.addEventListener('submit',function(e){e.preventDefault();submitForm()});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.cf&&calForm){e.preventDefault();calSave();return}if(e.key==='Enter'&&e.target.hasAttribute&&e.target.hasAttribute('data-newsrc')){e.preventDefault();var ab=e.target.parentNode.querySelector('[data-addsrc]');if(ab)ab.click();return}
  if(e.key==='Escape'&&(showForm||showPaste||pendingPick||editId)){showForm=showPaste=false;pendingPick=null;editId=null;render();return}
  if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&current()==='bread'){e.preventDefault();undo()}
});

/* ---------- the 😋 mouth: shows up while dragging, eats one serving on drop ---------- */
var mouth=document.createElement('div');mouth.className='mouth';mouth.setAttribute('aria-hidden','true');
mouth.innerHTML='<span class="m-emo">😋</span><span class="m-t">拖到這裡吃掉</span>';document.body.appendChild(mouth);
var mEmo=mouth.querySelector('.m-emo'),mTxt=mouth.querySelector('.m-t');
var reduceMotion=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function mouthState(s){
  mouth.classList.toggle('show',s!=='hide');mouth.classList.toggle('open',s==='open');mouth.classList.toggle('no',s==='no');
  mEmo.textContent=s==='open'?'😮':s==='no'?'🙂':'😋';
  mTxt.textContent=s==='open'?'啊～':s==='no'?'先放進冰箱才能吃':'拖到這裡吃掉';
}
function crumbs(x,y){
  if(reduceMotion)return;
  for(var i=0;i<12;i++){var c=document.createElement('span');c.className='crumb';
    var a=Math.random()*Math.PI*2,r=40+Math.random()*50;
    c.style.left=x+'px';c.style.top=y+'px';c.style.setProperty('--dx',Math.cos(a)*r+'px');c.style.setProperty('--dy',(Math.sin(a)*r-20)+'px');
    c.style.background=['#d9a066','#b7791f','#f1d3a1','#8a5a2b'][i%4];
    document.body.appendChild(c);setTimeout(function(n){return function(){n.remove()}}(c),800)}
  var p=document.createElement('span');p.className='plus';p.textContent='吃掉了';p.style.left=x+'px';p.style.top=(y-50)+'px';
  document.body.appendChild(p);setTimeout(function(){p.remove()},1100);
}
function chomp(ghost,it){
  var r=mouth.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  mEmo.textContent='😋';mTxt.textContent='好吃！';mouth.classList.remove('open');mouth.classList.add('yum');
  ghost.style.transition='transform .22s ease-in';
  ghost.style.transform='translate('+(cx-ghost.offsetWidth/2)+'px,'+(cy-ghost.offsetHeight/2)+'px) scale(.55)';
  setTimeout(function(){ghost.classList.add('bite1')},180);
  setTimeout(function(){ghost.classList.add('bite2')},300);
  setTimeout(function(){ghost.classList.add('gone');crumbs(cx,cy-10);try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}},420);
  setTimeout(function(){ghost.remove();mouth.classList.remove('yum');mouthState('hide')},900);
  if(it.cat==='slice'){setTimeout(function(){eatPanel(it)},450);return}
  snap('吃掉 '+it.name);eatOne(it);render();setTimeout(function(){afterEat(it)},450);
}

/* ---------- drag & drop (pointer events: mouse drags the whole card, touch drags by the ⠿ grip) ---------- */
var drag=null;
function clearMarks(){document.querySelectorAll('.over,.ins-before,.ins-after').forEach(function(x){x.classList.remove('over','ins-before','ins-after')})}
page.addEventListener('pointerdown',function(e){
  var c=e.target.closest('.bcard');if(!c||c.classList.contains('picking')||e.target.closest('button')||e.button>0)return;
  if(e.pointerType!=='mouse'&&!e.target.closest('.grip'))return;
  drag={id:c.dataset.id,x:e.clientX,y:e.clientY,el:c,started:false,target:null};
  if(e.pointerType!=='mouse')e.preventDefault();
});
document.addEventListener('pointermove',function(e){
  if(!drag||drag.justDropped)return;
  if(!drag.started){
    if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)<6)return;
    drag.started=true;var r=drag.el.getBoundingClientRect();
    drag.dx=drag.x-r.left;drag.dy=drag.y-r.top;
    drag.ghost=drag.el.cloneNode(true);drag.ghost.classList.add('ghost');drag.ghost.style.width=r.width+'px';document.body.appendChild(drag.ghost);
    drag.el.classList.add('dragging');document.body.classList.add('is-dragging');
    drag.fromFridge=byId(drag.id).status==='fridge';
    mouthState(drag.fromFridge?'show':'no');
  }
  e.preventDefault();
  drag.ghost.style.transform='translate('+(e.clientX-drag.dx)+'px,'+(e.clientY-drag.dy)+'px) rotate(2deg)';
  clearMarks();drag.target=null;
  // hit-test the mouth by its resting position, so a fast drag still lands even while it slides in
  var small=innerWidth<=720,mx=innerWidth/2,my=innerHeight-24-(small?64:75);
  if(Math.hypot(e.clientX-mx,e.clientY-my)<(small?78:92)){if(drag.fromFridge){mouthState('open');drag.target={eat:true}}else{mouthState('no')}return}
  var el=document.elementFromPoint(e.clientX,e.clientY);if(!el){return}
  mouthState(drag.fromFridge?'show':'no');
  var col=el.closest('.col');if(!col)return;
  var cb=col.querySelector('.col-body'),cr=cb.getBoundingClientRect();if(e.clientY<cr.top+36)cb.scrollTop-=10;else if(e.clientY>cr.bottom-36)cb.scrollTop+=10;
  var grp=el.closest('.grp'),zone=grp||col;zone.classList.add('over');
  var tgt={status:col.dataset.drop,date:null,home:grp?grp.dataset.home:null,order:grp?grp.dataset.order:null,ref:null,before:false};
  var c=el.closest('.bcard');
  if(c&&c.dataset.id!==drag.id){var r2=c.getBoundingClientRect();tgt.ref=c.dataset.id;tgt.before=e.clientY<r2.top+r2.height/2;c.classList.add(tgt.before?'ins-before':'ins-after')}
  drag.target=tgt;
  if(e.clientY<70)window.scrollBy(0,-12);else if(e.clientY>window.innerHeight-140)window.scrollBy(0,12);
},{passive:false});
function endDrag(){
  if(!drag||drag.justDropped)return;var d=drag;drag=null;
  if(!d.started)return;
  document.body.classList.remove('is-dragging');clearMarks();
  var it=byId(d.id),t=d.target;
  drag={justDropped:true};setTimeout(function(){drag=null},0);
  if(it&&t&&t.eat){chomp(d.ghost,it);return}
  d.ghost.remove();mouthState('hide');
  if(!it||!t){render();return}
  var from=it.status,st=stage(t.status);
  if(t.status==='fridge'&&from!=='fridge'){render();putAway([it.id],t.home||here,null);return}
  snap((from===t.status?'排順序 ':st.label+' ')+it.name);
  var hm0=it.home,ord0=it.order;moveTo(it,t.status,t.date,t.home);place(it,t.ref,t.before);if(t.order&&ORDERS[t.order]&&t.order!==ord0&&it.status!=='fridge'){it.order=t.order;dropEmptyOrder(ord0);render();toast(it.name+' 移到另一筆訂單',true);return}
  if(from===t.status&&t.status==='fridge'&&hm0!==it.home){render();toast('🧊 '+it.name+' 搬到'+it.home+'冰箱',true);return}
  render();toast(from===t.status?'已調整順序':st.emoji+' '+it.name+' → '+st.label,true);
}
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',endDrag);
document.documentElement.setAttribute('data-hl','plime');
/* 白天／夜晚: one switch in the avatar menu, remembered on this device */
function themeNow(){var t=document.documentElement.getAttribute('data-theme');if(t)return t;return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
function themeSet(t){document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem('wd_theme',t)}catch(_){}
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#1a1b1a':'#ffffff');
  document.querySelectorAll('[data-themeset]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.themeset===t))})}
try{var wt=localStorage.getItem('wd_theme');if(wt==='light'||wt==='dark')document.documentElement.setAttribute('data-theme',wt)}catch(_){}
var mePop=null;
function mePopClose(){if(mePop){mePop.remove();mePop=null}var b=document.getElementById('meBtn');if(b)b.setAttribute('aria-expanded','false')}
function mePopOpen(){if(mePop){mePopClose();return}var nm=ME.name||(ME.email?ME.email.split('@')[0]:'Wendy'),t=themeNow();
  mePop=document.createElement('div');mePop.className='me-pop';mePop.setAttribute('role','menu');
  mePop.innerHTML='<button type="button" class="mp-me" data-mpedit role="menuitem"><span class="me-av">'+(ME.photo?'<img src="'+ME.photo+'" alt="">':esc((Array.from(nm)[0]||'W').toUpperCase()))+'</span><span class="mp-nm"><b>'+esc(nm)+'</b><small>'+esc(ME.email||'')+'</small></span></button>'+
    '<div class="mp-sep"></div>'+
    '<button type="button" class="mp-row" data-mpedit role="menuitem"><svg viewBox="0 0 20 20"><circle cx="10" cy="7" r="3.2"/><path d="M4 16.5c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/></svg>改名字和大頭貼</button>'+
    '<div class="mp-row mp-theme"><svg viewBox="0 0 20 20"><path d="M15.5 12.5A6 6 0 0 1 7.5 4.5a6 6 0 1 0 8 8z"/></svg>外觀<span class="mp-seg" role="group" aria-label="白天或夜晚"><button type="button" data-themeset="light" aria-pressed="'+(t==='light')+'">☀️ 白天</button><button type="button" data-themeset="dark" aria-pressed="'+(t==='dark')+'">🌙 夜晚</button></span></div>';
  document.body.appendChild(mePop);document.getElementById('meBtn').setAttribute('aria-expanded','true')}
document.getElementById('meBtn').addEventListener('click',function(e){e.stopPropagation();mePopOpen()});
document.addEventListener('click',function(e){if(!mePop)return;var b=e.target.closest('[data-themeset]');if(b&&mePop.contains(b)){themeSet(b.dataset.themeset);return}
  if(e.target.closest('[data-mpedit]')){mePopClose();meSheet();return}if(!mePop.contains(e.target))mePopClose()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')mePopClose()});

/* ===== basket v1 (mockup): freezer basket, order cards, review notebook ===== */
var fView='basket', oexp={}, nbGroup='cat', justDragged=false, bTab='board', oedit=null, oSel={}, nbOpen={};
function bTabsHTML(){return '<div class="btabs" role="tablist" aria-label="麵包貝果分頁">'+[['board','🥯','庫存'],['nb','📝','心得']].map(function(t){return '<button type="button" role="tab" data-btab="'+t[0]+'" aria-selected="'+(bTab===t[0])+'"><span class="e" aria-hidden="true">'+t[1]+'</span>'+t[2]+'</button>'}).join('')+'</div>'}
var ICE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.6 10.4L6.8 9 5.9 5.6M20.4 13.6L17.2 15l.9 3.4M3.6 13.6L6.8 15l-.9 3.4M20.4 10.4L17.2 9l.9-3.4"/></svg>';
var SRCS={shop:'店家',resale:'收購',group:'團購'};
/* each source has its own colour: shop purple, resale teal, group-buy orange, custom ones get a stable hue */
var SRC_COL={shop:'#7A3FC4',resale:'#16968a',group:'#e0761a'};
function srcColor(k){if(!k)return 'var(--line)';if(SRC_COL[k])return SRC_COL[k];var l=(SOURCE[k]&&SOURCE[k].label)||k,h=0;for(var i=0;i<l.length;i++)h=(h*31+l.charCodeAt(i))%360;return 'hsl('+h+' 55% 45%)'}
/* freezer icons follow the amount left (11/27): one icon per 顆 (sourdough: 8 片 = 1 顆); what is left of the last one
   is drawn smaller — ¼ ½ ¾ (sourdough in steps of 2 片, never less than ¼ so it never disappears) */
function unitKind(it){return it.cat==='other'?'other':'whole'}
function perUnit(it){return !isLoaf(it)&&(it.cat==='slice'||cat(it.cat).unit==='片')?LOAF:1}
function unitsOf(it){var k=unitKind(it),pu=perUnit(it),q=+it.qty||0,w=Math.floor(q/pu+1e-9),r=q-w*pu,u=[];
  for(var j=0;j<w;j++)u.push(k);
  if(r>1e-6){var f=pu===LOAF?Math.floor(r/2+1e-9)/4:Math.round(r*4)/4;if(f<=0)f=.25;u.push(f>=1?k:k+':'+f)}
  return u}
function uq(it,kind){var pu=perUnit(it);if(String(kind).indexOf(':')<0)return pu;var q=+it.qty||0;return Math.round((q-Math.floor(q/pu+1e-9)*pu)*100)/100}
var FRAC_TXT={'0.25':'¼','0.5':'½','0.75':'¾'};
/* a category's picture: the drawn one for 空貝／夾餡／酸種 while their icon is unchanged; otherwise the icon you picked
   in 管理分類 (e.g. 其他 🥐), drawn as a picture so the freezer and lists use it too (12/1: 其他 used to show a bagel) */
var CAT_DEF={plain:'🥯',filled:'🧀',slice:'🍞'},EMO_IMG={};
function emojiImg(e){if(EMO_IMG[e])return EMO_IMG[e];try{var c=document.createElement('canvas');c.width=c.height=112;var x=c.getContext('2d');
  x.font='92px "Apple Color Emoji","Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,56,62);EMO_IMG[e]=c.toDataURL('image/png')}catch(_){EMO_IMG[e]=CATIMG.plain}return EMO_IMG[e]}
function catImg(id){var c=null;for(var i=0;i<CATS.length;i++)if(CATS[i].id===id)c=CATS[i];
  if(CATIMG[id]&&(!c||!c.emoji||c.emoji===CAT_DEF[id]))return CATIMG[id];return emojiImg((c&&c.emoji)||'🥯')}
var BK={eng:null,cv:null,ctx:null,W:0,H:0,R:0,walls:[],home:null,img:{},col:{},colAt:0};
function bkInit(){if(BK.eng||!window.Matter)return;var M=Matter;BK.eng=M.Engine.create();BK.eng.gravity.y=1.1;M.Runner.run(M.Runner.create(),BK.eng);
  Object.keys(CATIMG).forEach(function(k){var im=new Image();im.src=CATIMG[k];BK.img[k]=im});requestAnimationFrame(bkFrame)}
function bkImg(id){var src=catImg(id);if(!BK.img[src]){var im=new Image();im.src=src;BK.img[src]=im}return BK.img[src]}
function bkBodies(){return BK.eng?Matter.Composite.allBodies(BK.eng.world).filter(function(b){return b.iid}):[]}
function bkSize(){var cv=BK.cv;if(!cv)return;var w=cv.parentElement.clientWidth;if(!w)return;var dpr=window.devicePixelRatio||1;
  if(!BK.R)BK.R=Math.max(20,Math.min(30,w/10));
  /* just tall enough for 12 bagels plus a little headroom above the full line */
  var h=Math.round(Math.max(150,Math.min(260,(CAP/(w/(2*BK.R)))*2*BK.R*.9+BK.R*1.4+20)));
  cv.width=w*dpr;cv.height=h*dpr;cv.style.height=h+'px';BK.ctx=cv.getContext('2d');BK.ctx.setTransform(dpr,0,0,dpr,0,0);
  if(w!==BK.W||h!==BK.H){var M=Matter,t=80;BK.walls.forEach(function(b){M.Composite.remove(BK.eng.world,b)});
    BK.walls=[M.Bodies.rectangle(w/2,h+t/2,w*3,t,{isStatic:true}),M.Bodies.rectangle(-t/2,h/2-600,t,h+1400,{isStatic:true}),M.Bodies.rectangle(w+t/2,h/2-600,t,h+1400,{isStatic:true})];
    M.Composite.add(BK.eng.world,BK.walls);BK.W=w;BK.H=h;
    bkBodies().forEach(function(b){if(b.position.x>w-BK.R)M.Body.setPosition(b,{x:w-BK.R,y:b.position.y-BK.R})})}}
function bkMake(it,kind,x,y){var M=Matter,R=BK.R,o={restitution:.3,friction:.4,frictionAir:.012,density:.002},b;
  var kp=String(kind).split(':'),fr=+kp[1]||1;b=M.Bodies.circle(x,y,(kp[0]==='other'?R*.82:R)*(fr<1?.55+.45*fr:1),o);b.frac=fr;
  M.Body.setInertia(b,Infinity);b.iid=it.id;b.kind=kind;return b}
function bkSpawn(it,kind,delay){setTimeout(function(){if(!BK.eng)return;var b=bkMake(it,kind,BK.R+Math.random()*Math.max(1,BK.W-2*BK.R),-BK.R*2-Math.random()*60);Matter.Composite.add(BK.eng.world,b)},delay||0)}
function bkSync(){
  if(!BK.eng||!BK.W)return;var M=Matter;
  if(BK.home!==here){bkBodies().forEach(function(b){M.Composite.remove(BK.eng.world,b)});BK.home=here}
  var want={},have={},n=0;
  items.forEach(function(it){if(it.status==='fridge'&&it.home===here)unitsOf(it).forEach(function(k){var key=it.id+'|'+k;want[key]=(want[key]||0)+1})});
  bkBodies().forEach(function(b){var key=b.iid+'|'+b.kind;(have[key]=have[key]||[]).push(b)});
  Object.keys(have).forEach(function(key){var extra=have[key].length-(want[key]||0);for(var i=0;i<extra;i++)M.Composite.remove(BK.eng.world,have[key][have[key].length-1-i])});
  Object.keys(want).forEach(function(key){var miss=want[key]-((have[key]||[]).length);var p=key.split('|'),it=byId(p[0]);for(var i=0;i<miss;i++)bkSpawn(it,p[1],n++*70)});
}
function bkAttach(){bkInit();var cv=document.getElementById('bkCv');BK.cv=cv;if(!cv||!BK.eng)return;bkSize();bkSync()}
function bkDot(c,x,y,r,fill,txt,ink){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();c.lineWidth=1.5;c.strokeStyle=BK.col.sheet;c.stroke();
  c.fillStyle=ink||'#fff';c.font='700 '+Math.round(r*1.15)+'px -apple-system,"PingFang TC","Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.5)}
function bkOld(it){return it&&it.added&&(TODAY-parseD(it.added))/864e5>=21}
function bkDraw(c,b,dx,dy,now){
  var it=byId(b.iid);if(!it)return;var x=b.position.x+dx,y=b.position.y+dy,R=BK.R,im=bkImg(it.cat),w=b.circleRadius*2.25;
  if(b.glow&&b.glow>now){c.beginPath();c.arc(x,y,w*.5+2,0,7);c.fillStyle=BK.col.em2;c.globalAlpha=.55;c.fill();c.globalAlpha=1}
  c.save();c.shadowColor='rgba(60,30,0,.22)';c.shadowBlur=6;c.shadowOffsetY=3;if(im&&im.complete&&im.naturalWidth)c.drawImage(im,x-w/2,y-w/2,w,w);c.restore();
  var br=Math.max(8,R*.27),bi=brandImg(it.brand);if(bi&&bi.complete&&bi.naturalWidth){var cx=x+w*.32,cy=y+w*.3;c.save();c.beginPath();c.arc(cx,cy,br,0,7);c.fillStyle='#fff';c.fill();c.clip();c.drawImage(bi,cx-br,cy-br,br*2,br*2);c.restore();c.beginPath();c.arc(cx,cy,br,0,7);c.lineWidth=1.5;c.strokeStyle=BK.col.sheet;c.stroke()}else if(it.brand)bkDot(c,x+w*.32,y+w*.3,br,'hsl('+brandHue(it.brand)+' 55% 50%)',Array.from(it.brand)[0]);
  if(b.frac<1)bkDot(c,x-w*.32,y-w*.3,br*.9,BK.col.em,FRAC_TXT[String(b.frac)]||'½',BK.col.sheet);
  if(bkOld(it))bkDot(c,x+w*.32,y-w*.3,br*.8,BK.col.warn,'!');
}
function bkFrame(now){
  if(now-BK.colAt>400){var cs=getComputedStyle(document.documentElement);BK.col={em:cs.getPropertyValue('--em').trim(),em2:cs.getPropertyValue('--em2').trim(),sheet:cs.getPropertyValue('--sheet').trim(),warn:cs.getPropertyValue('--tag-warn').trim()||'#e3a061',muted:cs.getPropertyValue('--muted').trim(),line:cs.getPropertyValue('--line').trim(),bad:'#d64545'};BK.colAt=now}
  var cv=BK.cv;if(cv&&cv.isConnected&&BK.ctx&&BK.W){var c=BK.ctx,W=BK.W,H=BK.H,R=BK.R;c.clearRect(0,0,W,H);
    var used=spaceSum(items.filter(function(i){return i.status==='fridge'&&i.home===here})),over=used>CAP,ly=Math.max(30,H-(CAP/(W/(2*R)))*2*R*.9);
    c.setLineDash([7,7]);c.beginPath();c.moveTo(8,ly);c.lineTo(W-8,ly);c.strokeStyle=over?BK.col.bad:BK.col.line;c.lineWidth=2;c.stroke();c.setLineDash([]);
    c.fillStyle=over?BK.col.bad:BK.col.muted;c.font='600 11px -apple-system,"PingFang TC",sans-serif';c.textAlign='right';c.textBaseline='bottom';c.fillText(CAP+' 顆滿',W-10,ly-3);
    /* idle float + springy hover (scale up, lean toward the cursor); hovered one drawn on top */
    var hov=(typeof tipBody!=='undefined')?tipBody:null,all=bkBodies(),list=hov&&all.indexOf(hov)>=0?all.filter(function(b){return b!==hov}).concat([hov]):all;
    list.forEach(function(b){var it=byId(b.iid),dx=(!reduceMotion&&bkOld(it))?Math.sin(now/45+b.id)*1.3:0,dy=0;
      if(!reduceMotion){dy+=Math.sin(now/950+b.id*1.9)*2.2;dx+=Math.cos(now/1300+b.id*1.3)*1.2}
      var on=b===hov,ts=on?1.16:1,ta=on?Math.max(-.28,Math.min(.28,((BK.mx||b.position.x)-b.position.x)/R*.14)):0;
      if(b.as==null){b.as=1;b.av=0;b.aa=0;b.ar=0}
      if(reduceMotion){b.as=ts;b.aa=0}else{b.av+=(ts-b.as)*.16;b.av*=.74;b.as+=b.av;b.ar+=(ta-b.aa)*.14;b.ar*=.72;b.aa+=b.ar}
      dy-=(b.as-1)*R*.9;var px=b.position.x+dx,py=b.position.y+dy;
      c.save();c.translate(px,py);c.rotate(b.aa);c.scale(b.as,b.as);c.translate(-px,-py);bkDraw(c,b,dx,dy,now);c.restore()})}
  requestAnimationFrame(bkFrame);
}
/* --- dragging bagels out of the basket --- */
var bp=null,bd=null;
function bkPt(e){var r=BK.cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
document.addEventListener('pointerdown',function(e){
  if(!BK.cv||e.target!==BK.cv)return;var hit=Matter.Query.point(bkBodies(),bkPt(e))[0];if(!hit)return;
  /* 12/12 phone: tap → sheet; hold 0.25s then drag → drag out to 吃掉／送人／換家; hold 0.65s without moving → grab the whole brand */
  if(e.pointerType==='touch'){var tb={b:hit,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,touch:1};bp=tb;
    tb.arm=setTimeout(function(){if(bp===tb&&!bd){tb.armed=1;BK.cv.classList.add('bk-armed');try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}},250);
    tb.grp=setTimeout(function(){if(bp===tb&&!bd&&tb.armed){var it=byId(hit.iid),grp=bkBodies().filter(function(b){var x=byId(b.iid);return x&&x.brand===it.brand});bkStart(grp,tb.lx,tb.ly)}},650);return}
  e.preventDefault();
  bp={b:hit,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY};
  bp.timer=setTimeout(function(){if(bp&&!bd){var it=byId(hit.iid),grp=bkBodies().filter(function(b){var x=byId(b.iid);return x&&x.brand===it.brand});bkStart(grp,bp.lx,bp.ly)}},480);
});
document.addEventListener('pointermove',function(e){
  if(bd){bkMoveGhost(e.clientX,e.clientY);return}
  if(bp&&bp.touch){bp.lx=e.clientX;bp.ly=e.clientY;var mv=Math.hypot(e.clientX-bp.x,e.clientY-bp.y);
    if(!bp.armed){if(mv>10)bkTouchOff()}else if(mv>6){clearTimeout(bp.grp);bkStart([bp.b],e.clientX,e.clientY)}return}
  if(bp){bp.lx=e.clientX;bp.ly=e.clientY;if(Math.hypot(e.clientX-bp.x,e.clientY-bp.y)>6){clearTimeout(bp.timer);bkStart([bp.b],e.clientX,e.clientY)}}
});
function bkTouchOff(){if(bp&&bp.touch){clearTimeout(bp.arm);clearTimeout(bp.grp)}if(BK.cv)BK.cv.classList.remove('bk-armed');bp=null}
/* once the finger is holding a bagel the page must not scroll */
document.addEventListener('touchmove',function(e){if(bd||(bp&&bp.touch&&bp.armed))e.preventDefault()},{passive:false});
document.addEventListener('pointerup',function(e){if(bp&&bp.touch&&!bd){var tb=bp.b;bkTouchOff();bkSheet(tb);return}if(bp&&bp.touch){bkTouchOff();bkEnd(e.clientX,e.clientY);return}if(bp)clearTimeout(bp.timer);if(bd)bkEnd(e.clientX,e.clientY);else if(bp){editId=bp.b.iid;delArm=false;render()}bp=null});
document.addEventListener('pointercancel',function(){if(bp&&bp.touch&&bd)return;if(bp)clearTimeout(bp.timer);if(bp&&bp.touch){bkTouchOff();return}if(bd){bkPutBack(bd.bs);bkClean()}bp=null});
function bkStart(bs,x,y){
  bs.forEach(function(b){Matter.Composite.remove(BK.eng.world,b)});
  bd={bs:bs,vx:0,vy:0,lx:x,ly:y,lt:performance.now()};
  var b=bs[0],s=Math.ceil(BK.R*2.5),g=document.createElement('div');g.className='bk-ghost';
  var gc=document.createElement('canvas'),dpr=window.devicePixelRatio||1;gc.width=s*dpr;gc.height=s*dpr;gc.style.width=s+'px';gc.style.height=s+'px';
  var c=gc.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);bkDraw(c,b,s/2-b.position.x,s/2-b.position.y,0);g.appendChild(gc);g.dataset.s=s;
  if(bs.length>1){var n=document.createElement('span');n.className='cnt';n.textContent='×'+bs.length;g.appendChild(n)}
  document.body.appendChild(g);bd.g=g;
  var other=HOMES[1-HOMES.indexOf(here)],dock=document.createElement('div');dock.className='bk-dock';
  dock.innerHTML='<div class="bk-t eat" data-bkt="eat"><span class="e">😋</span>吃掉</div><div class="bk-t" data-bkt="gift"><span class="e">🎁</span>送親友</div><div class="bk-t" data-bkt="move"><span class="e">🏠</span>移到'+other+'</div>';
  document.body.appendChild(dock);bd.dock=dock;bkMoveGhost(x,y);
}
function bkMoveGhost(x,y){var s=+bd.g.dataset.s,now=performance.now(),dt=Math.max(1,now-bd.lt);bd.vx=(x-bd.lx)/dt*16;bd.vy=(y-bd.ly)/dt*16;bd.lx=x;bd.ly=y;bd.lt=now;
  bd.g.style.transform='translate('+(x-s/2)+'px,'+(y-s/2)+'px) scale(1.12)';var t=bkTarget(x,y);bd.dock.querySelectorAll('.bk-t').forEach(function(d){d.classList.toggle('over',d===t)})}
function bkTarget(x,y){var el=document.elementFromPoint(x,y);return el&&el.closest('[data-bkt]')}
function bkClean(){if(bd){bd.g.remove();bd.dock.remove()}bd=null}
function bkPutBack(bs){bs.forEach(function(b,i){Matter.Body.setPosition(b,{x:BK.R+Math.random()*(BK.W-2*BK.R),y:-BK.R*2-i*BK.R});Matter.Body.setVelocity(b,{x:0,y:0});Matter.Composite.add(BK.eng.world,b)})}
function bkFx(x,y,emo){var f=document.createElement('div');f.className='bk-pop e';f.textContent=emo;f.style.left=x+'px';f.style.top=y+'px';document.body.appendChild(f);setTimeout(function(){f.remove()},800);if(!reduceMotion)crumbs(x,y)}
function bkDo(a,bs,x,y){var it0=byId(bs[0].iid);
    if(a==='eat'&&it0.cat==='slice'){bkPutBack(bs);eatPanel(it0);return}
    if(a==='eat'&&typeof eaPanel==='function'){bkPutBack(bs);eaPanel(it0,uq(it0,bs[0].kind));return}
    if(a==='eat'){if(bs.length>1)bkPutBack(bs.slice(1));var q=uq(it0,bs[0].kind);snap('吃掉 '+it0.name);it0.qty=Math.max(0,Math.round((it0.qty-q)*10)/10);
      eaten.unshift({d:md(TODAY),n:it0.name,b:it0.brand,per:q,id:it0.id});if(it0.qty<=0)it0.status='done';render();bkFx(x,y,'😋');
      if(it0.status==='done')afterEat(it0);else{toast('😋 吃了 '+it0.name+'，順手記一下心得',true);setTimeout(function(){reviewSheet(0)},700)}return}
    if(a==='gift'){snap('送出 '+it0.brand);bs.forEach(function(b){var it=byId(b.iid),q=uq(it,b.kind);it.qty=Math.max(0,Math.round((it.qty-q)*10)/10);eaten.unshift({d:md(TODAY),n:it.name,b:it.brand,per:q,id:it.id,gift:true});if(it.qty<=0)it.status='done'});
      render();bkFx(x,y,'🎁');toast('🎁 送出 '+bs.length+' 個 '+it0.brand,true);return}
    if(a==='move'){var to=HOMES[1-HOMES.indexOf(here)];snap('移到'+to);bs.forEach(function(b,i){var it=byId(b.iid),q=uq(it,b.kind);
        var dest=items.find(function(x){return x.status==='fridge'&&x.home===to&&x.name===it.name&&x.brand===it.brand});
        if(!dest){dest=JSON.parse(JSON.stringify(it));dest.id='m'+Date.now().toString(36)+i;dest.qty=0;dest.home=to;items.push(dest)}
        dest.qty=Math.round((dest.qty+q)*10)/10;it.qty=Math.max(0,Math.round((it.qty-q)*10)/10);if(it.qty<=0)items.splice(items.indexOf(it),1)});
      render();bkFx(x,y,'🚚');toast('🏠 '+bs.length+' 個移到'+to,true);return}
}
function bkEnd(x,y){
  var t=bkTarget(x,y),bs=bd.bs,vx=bd.vx,vy=bd.vy,r=BK.cv.getBoundingClientRect();bkClean();
  if(t){bkDo(t.dataset.bkt,bs,x,y);return}
  if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){var cap=22,M=Matter;bs.forEach(function(b,i){M.Body.setPosition(b,{x:Math.min(BK.W-BK.R,Math.max(BK.R,x-r.left+(i%3-1)*BK.R*.8)),y:Math.min(BK.H-BK.R,y-r.top)-Math.floor(i/3)*BK.R});
    M.Body.setVelocity(b,{x:Math.max(-cap,Math.min(cap,vx)),y:Math.max(-cap,Math.min(cap,vy))});M.Composite.add(BK.eng.world,b)})}
  else bkPutBack(bs);
}
/* --- order cards --- */
function ocardHTML(o,list,st){
  var minis='',cnt=0;list.forEach(function(it){unitsOf(it).forEach(function(k){if(cnt++<14)minis+='<img class="oc-mini'+(k.indexOf(':')>0?' half':'')+'" src="'+catImg(it.cat)+'" alt="">'})});if(cnt>14)minis+='<span class="oc-more">+'+(cnt-14)+'</span>';
  var bs={};list.forEach(function(it){bs[it.brand]=1});
  var bl=o.source==='shop'&&brandLogoSrc(o.seller||Object.keys(bs)[0]||'');var logo=bl?'<span class="oc-logo"><img class="oc-blogo" src="'+esc(bl)+'" alt=""></span>':o.platform&&PLAT[o.platform]?'<span class="oc-logo" title="'+o.platform+'">'+PLAT[o.platform].svg+'</span>':'<span class="oc-logo e">'+(SOURCE[o.source]||SOURCE['']).emoji+'</span>';
  var name=esc(o.seller||Object.keys(bs).join('、')||'未命名訂單');
  var tag=o.source?'<span class="oc-tag" style="--sc:'+srcColor(o.source)+'"><span class="l">'+esc(srcLabel(o.source))+'</span><span class="s">'+esc(SRCS[o.source]||srcLabel(o.source))+'</span></span>':'<span class="oc-tag unset">未填來源</span>';
  var meta=st.id==='making'&&o.sentOn&&!meetup(o)?'<span class="oc-meta go">🚚 '+md(parseD(o.sentOn))+' 已寄出 · 約 '+md(addDays(parseD(o.sentOn),2))+'–'+(function(x,y){return x.getMonth()===y.getMonth()?y.getDate():md(y)})(addDays(parseD(o.sentOn),2),addDays(parseD(o.sentOn),4))+' 到</span>':st.id==='making'?(o.date?(meetup(o)?'<span class="oc-meta'+(parseD(o.date)<=TODAY?' go':'')+'">'+meetLabel(o)+'</span>':shipped(o)?'<span class="oc-meta go">🚚 運送中</span>':'<span class="oc-meta">預計 '+md(parseD(o.date))+' 出貨</span>'):'<span class="oc-meta">出貨日未填</span>'):o.due?'<span class="oc-meta go">⏰ '+md(parseD(o.due))+' 前取件</span>':o.pickup==='面交'?'<span class="oc-meta go">🤝 '+(o.date?md(parseD(o.date))+' 面交':'面交日未填')+'</span>':'<span class="oc-meta go">'+(PICKUP[o.pickup]||'')+' '+esc(o.pickup||'')+'取件</span>';
  if(oedit===o.id)return oeditHTML(o,list,st);
  var open=oexp[o.id],acts=open?'<div class="oc-acts">'+oValid(st.id).map(function(to){return '<button type="button" class="mini" data-omv="'+o.id+'|'+st.id+'|'+to+'">'+(to==='shipping'?'📦 到店了':to==='fridge'?'🧊 放進'+here+'冷凍庫':'↩ 移回製作中')+'</button>'}).join('')+'</div>':'',rows=open?'<div class="oc-items">'+list.map(function(it){var c=cat(it.cat);return '<button type="button" class="oc-it" data-oit="'+it.id+'"><img src="'+catImg(it.cat)+'" alt=""><span class="nm">'+esc(it.name)+'</span><span class="q">'+fmt(it.qty)+' '+iu(it)+'</span></button>'}).join('')+'</div>':'';rows=(open?omDetail(o):'')+rows+acts;
  return '<div class="ocard'+(open?' open':'')+'" style="--sc:'+srcColor(o.source)+'" data-oc="'+o.id+'" data-ost="'+st.id+'" tabindex="0" role="button" aria-expanded="'+!!open+'" aria-label="'+name+'，拖到下一欄，點一下看品項"><div class="oc-top">'+logo+'<span class="oc-name">'+name+'</span>'+(o.ono||o.mail?'<span class="om-chip">✉ 已連信</span>':'')+tag+'<button type="button" class="oc-edit" data-oedit="'+o.id+'" aria-label="修改這筆訂單" title="修改">✎</button></div><div class="oc-bot"><span class="oc-minis">'+minis+'</span>'+meta+'</div>'+rows+'</div>';
}
/* edit in place: the card's own fields turn into inputs */
function oeditHTML(o,list,st){
  var id=o.id,shop=o.source==='shop',sel=function(k,opts,cur,lbl){return '<select data-oid="'+id+'" data-ok="'+k+'" aria-label="'+lbl+'">'+opts.map(function(p){return '<option value="'+p[0]+'"'+((cur||'')===p[0]?' selected':'')+'>'+p[1]+'</option>'}).join('')+'</select>'};
  var logo=!shop&&o.platform&&PLAT[o.platform]?'<span class="oc-logo">'+PLAT[o.platform].svg+'</span>':'<span class="oc-logo e">'+(SOURCE[o.source]||SOURCE['']).emoji+'</span>';
  var plat=shop?'':'<label class="oce-plat">'+logo+sel('platform',[['','平台']].concat(Object.keys(PLAT).map(function(k){return [k,PLAT[k].label]})),o.platform,'平台')+'</label>';
  var n=Object.keys(oSel).filter(function(k){return oSel[k]}).length;
  return '<div class="oce" data-oce="'+id+'" data-ost="'+st.id+'">'+
    '<div class="oce-r">'+(shop?logo:plat)+'<input class="oce-name" data-oid="'+id+'" data-ok="seller" value="'+esc(o.seller||'')+'" placeholder="'+(shop?'店家名稱':o.source==='group'?'團主名稱':'對方帳號')+'" aria-label="名稱">'+
      sel('source',Object.keys(SOURCE).filter(function(k){return k}).map(function(k){return [k,SOURCE[k].label]}).concat([['','未填來源']]),o.source,'來源')+'</div>'+
    '<div class="oce-r sm"><span class="lb">取件</span>'+sel('pickup',pickOpts(o.source).map(function(k){return [k,PICKUP[k]+' '+k]}),o.pickup,'取件方式')+'<span class="lb">'+(o.pickup==='面交'?'面交日':'出貨日')+'</span>'+dateBox('data-oid="'+id+'" data-ok="date"',o.date,o.pickup==='面交'?'面交日期':'出貨日')+'</div>'+
    omBindHTML(o)+'<div class="oce-items">'+list.map(function(it){var c=cat(it.cat);return '<div class="oce-it"><input type="checkbox" data-osel="'+it.id+'"'+(oSel[it.id]?' checked':'')+' aria-label="選 '+esc(it.name)+'"><img src="'+catImg(it.cat)+'" alt=""><span class="nm">'+esc(it.name)+'</span><input type="number" min="0" step="0.5" inputmode="decimal" data-oq="'+it.id+'" value="'+it.qty+'" aria-label="'+esc(it.name)+' 數量"><span class="u">'+iu(it)+'</span></div>'}).join('')+'</div>'+
    '<div class="oce-foot"><button type="button" class="mini" data-osplit="'+id+'"'+(n&&n<list.length?'':' disabled')+'>✂️ 勾選的拆成新訂單</button><button type="button" class="mini oce-del'+(odelArm===id?' danger':'')+'" data-odel="'+id+'">'+(odelArm===id?'確定刪？連同 '+list.length+' 項':'🗑 刪掉這筆')+'</button><button type="button" class="btn sm primary" data-oedone>完成</button></div></div>';
}
var op=null,od=null;
function oMove(k,from,to,cx,cy){var e={clientX:cx,clientY:cy},its=items.filter(function(x){return x.order&&mgRoot(x.order)===k&&x.status===from});if(!its.length)return;

    if(to==='fridge'){putAway(its.map(function(x){return x.id}),here,{x:e.clientX,y:e.clientY});return}
    if(to==='shipping'){snap('到店 '+oname(ORDERS[k]||{}));its.forEach(function(x){moveTo(x,'shipping');place(x,null)});var oo=ORDERS[k];if(oo){oo.arrived=true;oo.arrivedOn=isoD(TODAY)}render();toast('📦 '+its.length+' 項 → 待取貨',true);return}
    if(to==='making'){snap('整筆移回製作中');omBack(k);its.forEach(function(x){moveTo(x,'making');place(x,null)});render();toast('🏭 '+its.length+' 項 → 製作中',true);return}
}
function oValid(from){return from==='making'?['shipping','fridge']:['making','fridge']}
document.addEventListener('pointerdown',function(e){var c=e.target.closest('.ocard');if(!c||e.button>0||e.target.closest('.oc-edit,.oc-it,.oc-acts,.om-det'))return;if(e.pointerType==='touch'||isPhone())return;e.preventDefault();op={el:c,k:c.dataset.oc,from:c.dataset.ost,x:e.clientX,y:e.clientY}});
document.addEventListener('pointermove',function(e){
  if(od){od.g.style.transform='translate('+(e.clientX-od.dx)+'px,'+(e.clientY-od.dy)+'px)';var z=oZone(e.clientX,e.clientY);
    document.querySelectorAll('.col[data-drop],#bkBox,[data-mtab]').forEach(function(x){x.classList.toggle('o-over',x===z||(z&&z.id==='bkBox'&&x.classList.contains('st-fridge')))});return}
  if(op&&Math.hypot(e.clientX-op.x,e.clientY-op.y)>6){var r=op.el.getBoundingClientRect(),g=op.el.cloneNode(true);g.classList.add('o-ghost');g.style.width=r.width+'px';document.body.appendChild(g);op.el.classList.add('lifted');
    od={k:op.k,from:op.from,el:op.el,g:g,dx:op.x-r.left,dy:op.y-r.top};op=null;document.body.classList.add('odrag');
    oValid(od.from).forEach(function(s){document.querySelectorAll('.col[data-drop="'+s+'"],[data-mtab="'+s+'"]').forEach(function(c){c.classList.add('o-ok')})});
    od.g.style.transform='translate('+(e.clientX-od.dx)+'px,'+(e.clientY-od.dy)+'px)'}
});
function oZone(x,y){var el=document.elementFromPoint(x,y);if(!el)return null;var b=el.closest('#bkBox');if(b)return b;
  var tb=el.closest('[data-mtab]');if(tb&&od&&oValid(od.from).indexOf(tb.dataset.mtab)>=0)return tb; /* phone: drop on the stage tabs */
  return el.closest('.col.o-ok')}
document.addEventListener('pointerup',function(e){
  if(od){var z=oZone(e.clientX,e.clientY),k=od.k,from=od.from;od.g.remove();od.el.classList.remove('lifted');document.body.classList.remove('odrag');
    document.querySelectorAll('.o-ok,.o-over').forEach(function(x){x.classList.remove('o-ok','o-over')});od=null;justDragged=true;setTimeout(function(){justDragged=false},50);
    if(!z)return;oMove(k,from,z.id==='bkBox'?'fridge':(z.dataset.mtab||z.dataset.drop),e.clientX,e.clientY);
    return}
  op=null;
});
/* --- notebook --- */
var _imp=importState;importState=function(s){_imp(s);if(mode!=='local')return;
  /* the sheet has no freezer dates yet; for the mockup only, Kaohsiung stock counts as old so the "eat soon" shake is visible */
  items.forEach(function(it){if(it.status==='fridge'&&!it.added)it.added=isoD(addDays(TODAY,it.home==='高雄'?-25:-6))})};
function eCat(e){var it=e.id&&byId(e.id);return (it&&it.cat)||e.cat||'other'}
function eMonth(e){var m=/^(\d{1,2})\/\d{1,2}$/.exec(e.d||'');return m?+m[1]:0}
function eKey(e){var m=/^(\d{1,2})\/(\d{1,2})$/.exec(e.d||'');return m?(+m[1])*100+(+m[2]):-1}
var nbPick='all',nbQ='',nbSort='new',nbView='card';
function nbKey(e){return nbGroup==='cat'?eCat(e):nbGroup==='brand'?e.b:String(eMonth(e))}
function nbTitle(k){return nbGroup==='cat'?'<span class="nb-gi">'+catIco(cat(k))+'</span>'+esc(cat(k).label):nbGroup==='brand'?esc(k):(k==='0'?'沒記日期':k+' 月')}
function nbStars(r){r=+r||0;if(!r)return '<span class="nb-unr">還沒評分</span>';var h='<span class="nb-stars" aria-label="'+r+' 顆星">';for(var i=0;i<5;i++)h+='<span class="st" style="--f:'+Math.max(0,Math.min(1,r-i))*100+'%">★</span>';return h+'</span>'}
function nbCard(x){var e=x.e,i=x.i,c=cat(eCat(e));
  var tile=function(k,v,u){return '<div class="nb-tile"><span class="k">'+k+'</span><b>'+v+'</b>'+(u?'<span class="u">'+u+'</span>':'')+'</div>'};
  var row=function(lbl,f,ph){return '<div class="nb-row"><span>'+lbl+'</span><input data-nbf="'+f+'" data-i="'+i+'" value="'+esc(e[f]||'')+'" placeholder="'+ph+'" aria-label="'+lbl+'"></div>'};
  var open=nbOpen[i],file='<input type="file" accept="image/*" data-nbfile="'+i+'" hidden>';
  var photo=!open?'':e.photo?'<label class="nb-photo"><img src="'+e.photo+'" alt="'+esc(e.n)+'的照片"><span class="nb-chg">換照片</span>'+file+'</label>':'<label class="nb-addph"><span class="e" aria-hidden="true">📷</span>加照片'+file+'</label>';
  return '<article class="nb-card'+(open?' open':'')+'" data-nbo="'+i+'" aria-expanded="'+!!open+'">'+(e.photo&&open?photo:'')+
    '<div class="nb-in"><div class="nb-tags">'+(nbGroup==='cat'?'':'<span class="nb-cat">'+esc(c.label)+'</span>')+(nbGroup==='brand'?'':brandChip(e.b,1))+(e.photo&&!open?'<span class="nb-hasph" title="有照片">📷</span>':'')+'<span class="nb-chev" aria-hidden="true">'+(open?'▴':'▾')+'</span></div>'+(open&&!e.photo?photo:'')+
    '<h3 class="nb-n">'+esc(e.n)+'</h3>'+
    '<div class="nb-tiles">'+tile('評分',e.r?fmt(+e.r):'—',e.r?'顆星':'')+tile('吃的日期',/^\d/.test(e.d||'')?e.d:'—','')+tile('吃了',e.per===.5?'半':fmt(e.per||1),c.unit)+tile('回購',e.rebuy||'—','')+'</div>'+
    '<div class="nb-table"><div class="nb-th">心　得</div>'+
      '<div class="nb-row"><span>評分</span><button type="button" class="nb-rate" data-review="'+i+'">'+nbStars(e.r)+'</button></div>'+
      row('口感','texture','例如 Q 彈、偏硬')+row('內餡','filling','例如 很多、偏甜')+
      '<div class="nb-row"><span>會回購嗎</span><span class="nb-yn">'+['會','再想想','不會'].map(function(v){return '<button type="button" data-nbrb="'+i+'" data-v="'+v+'" aria-pressed="'+(e.rebuy===v)+'">'+v+'</button>'}).join('')+'</span></div>'+
      '<button type="button" class="nb-note'+(e.note?'':' empty')+'" data-review="'+i+'">'+(e.note?esc(e.note):'✎ 寫幾句心得')+'</button></div></div></article>'}
function notebookHTML(){
  var all=[];eaten.forEach(function(e,i){if(!e.gift)all.push({e:e,i:i})});
  var counts={},order=[];all.forEach(function(x){var k=nbKey(x.e);if(!(k in counts)){counts[k]=0;order.push(k)}counts[k]++});
  if(nbGroup==='cat')order.sort(function(a,b){return CATS.findIndex(function(c){return c.id===a})-CATS.findIndex(function(c){return c.id===b})});
  else if(nbGroup==='brand')order.sort(function(a,b){return counts[b]-counts[a]});else order.sort(function(a,b){return (+b)-(+a)});
  if(nbPick!=='all'&&!(nbPick in counts))nbPick='all';
  var q=nbQ.trim().toLowerCase(),list=all.filter(function(x){return (nbPick==='all'||nbKey(x.e)===nbPick)&&(!q||(x.e.n+x.e.b+(x.e.note||'')).toLowerCase().indexOf(q)>=0)});
  list.sort(nbSort==='rate'?function(a,b){return (+b.e.r||0)-(+a.e.r||0)}:function(a,b){return eKey(b.e)-eKey(a.e)});
  var h='<section class="sec nb nb-fit">'+
    '<div class="nb-bar"><div class="homeseg" role="group" aria-label="分類方式">'+[['cat','依種類'],['date','依日期'],['brand','依品牌']].map(function(t){return '<button type="button" data-nbg="'+t[0]+'" aria-pressed="'+(nbGroup===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>'+
    '<div class="homeseg" role="group" aria-label="顯示方式"><button type="button" data-nbv="card" aria-pressed="'+(nbView==='card')+'">卡片</button><button type="button" data-nbv="table" aria-pressed="'+(nbView==='table')+'">一覽表</button></div></div>'+
    '<div class="nb-pills"><button type="button" class="nb-pill" data-nbp="all" aria-pressed="'+(nbPick==='all')+'">全部<span class="n">'+all.length+'</span></button>'+
      order.map(function(k){return '<button type="button" class="nb-pill" data-nbp="'+esc(k)+'" aria-pressed="'+(nbPick===k)+'">'+nbTitle(k)+'<span class="n">'+counts[k]+'</span></button>'}).join('')+'</div>'+
    '<div class="nb-bar"><input class="nb-q" id="nbQ" type="search" value="'+esc(nbQ)+'" placeholder="搜尋品名、品牌或心得" aria-label="搜尋心得"><label class="nb-sort">排序 <select id="nbSort"><option value="new"'+(nbSort==='new'?' selected':'')+'>最近吃的</option><option value="rate"'+(nbSort==='rate'?' selected':'')+'>評分高到低</option></select></label></div>';
  h+='<div class="nb-body">';
  if(!list.length)return h+'<div class="card note">'+(all.length?'沒有符合的心得。':'還沒有吃掉的紀錄。從冷凍庫把貝果拖到 😋，就會出現在這裡。')+'</div></div></section>';
  if(nbView==='table')return h+'<div class="nb-tblwrap"><table class="nb-tbl"><thead><tr><th>品名</th><th>品牌</th><th>日期</th><th>評分</th><th>會回購</th><th>心得</th></tr></thead><tbody>'+
    list.map(function(x){var e=x.e;return '<tr data-review="'+x.i+'"><td><span class="nb-ti">'+catIco(cat(eCat(e)))+'</span>'+esc(e.n)+'</td><td>'+brandChip(e.b,1)+'</td><td>'+(/^\d/.test(e.d||'')?e.d:'—')+'</td><td>'+nbStars(e.r)+'</td><td>'+(e.rebuy||'—')+'</td><td class="nt">'+esc(e.note||'')+'</td></tr>'}).join('')+'</tbody></table></div></div></section>';
  var groups={},go=[];list.forEach(function(x){var k=nbKey(x.e);if(!groups[k]){groups[k]=[];go.push(k)}groups[k].push(x)});
  go.sort(function(a,b){return order.indexOf(a)-order.indexOf(b)});
  go.forEach(function(k){var g=groups[k],rated=g.filter(function(x){return +x.e.r>0}),avg=rated.length?rated.reduce(function(s,x){return s+(+x.e.r)},0)/rated.length:0;
    h+='<div class="nb-series"><div class="nb-sh"><div class="nb-st">'+nbTitle(k)+'</div><span class="nb-cnt">'+g.length+' 篇</span>'+(avg?'<p>平均 '+fmt(Math.round(avg*10)/10)+' ★</p>':'')+'</div>'+
      '<div class="nb-grid">'+g.map(nbCard).join('')+'</div></div>'});
  return h+'</div></section>';
}
document.addEventListener('change',function(e){var t=e.target,en;
  if(t.dataset&&t.dataset.osel!=null){oSel[t.dataset.osel]=t.checked;var b=document.querySelector('[data-osplit]'),box=t.closest('.oce'),n=Object.keys(oSel).filter(function(k){return oSel[k]}).length,all=box?box.querySelectorAll('[data-osel]').length:0;if(b)b.disabled=!(n&&n<all);return}
  if(t.dataset&&t.dataset.oq!=null){var it=byId(t.dataset.oq);if(it){snap('改數量 '+it.name);it.qty=Math.max(0,Math.round((+t.value||0)*10)/10);render()}return}
  if(t.dataset&&t.dataset.nbf!=null){en=eaten[+t.dataset.i];if(en){snap('心得 '+en.n);en[t.dataset.nbf]=t.value.trim()}return}
  if(t.id==='nbSort'){nbSort=t.value;render();return}
  if(t.dataset&&t.dataset.nbfile!=null&&t.files&&t.files[0]){en=eaten[+t.dataset.nbfile];var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);snap('照片 '+en.n);en.photo=fitJpg(c);render();toast('📷 照片加好了',true)};im.src=fr.result};fr.readAsDataURL(t.files[0])}
});
document.addEventListener('input',function(e){if(e.target.id==='nbQ'){nbQ=e.target.value;var pos=e.target.selectionStart;render();var q=document.getElementById('nbQ');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(_){}}}});
/* --- clicks for the new bits --- */
document.addEventListener('click',function(e){var t;
  if(t=e.target.closest('[data-nbg]')){nbGroup=t.dataset.nbg;nbPick='all';render();return}
  if(t=e.target.closest('[data-nbp]')){nbPick=t.dataset.nbp;render();return}
  if(t=e.target.closest('[data-nbv]')){nbView=t.dataset.nbv;render();return}
  if(t=e.target.closest('[data-nbrb]')){var en=eaten[+t.dataset.nbrb];snap('回購 '+en.n);en.rebuy=en.rebuy===t.dataset.v?'':t.dataset.v;render();return}
  if(t=e.target.closest('[data-fv]')){fView=t.dataset.fv;render();return}
  if(t=e.target.closest('[data-btab]')){bTab=t.dataset.btab;oedit=null;render();window.scrollTo(0,0);return}
  if(t=e.target.closest('[data-oedit]')){oedit=t.dataset.oedit;oSel={};render();var f=document.querySelector('.oce .oce-name');if(f)f.focus();return}
  if(e.target.closest('[data-oedone]')){oedit=null;oSel={};odelArm=null;render();return}
  if(t=e.target.closest('[data-osplit]')){var k0=t.dataset.osplit,o0=ORDERS[k0],ids=Object.keys(oSel).filter(function(x){return oSel[x]&&byId(x)});if(!o0||!ids.length)return;
    snap('拆單');var nid=addOrder({source:o0.source||'',platform:o0.platform||'',seller:'',date:o0.date||null,pickup:o0.pickup||'超商',plan:o0.plan||null,arrived:!!o0.arrived,arrivedOn:o0.arrivedOn||null});
    ids.forEach(function(x){byId(x).order=nid});oSel={};oedit=nid;render();toast('✂️ '+ids.length+' 項拆成新訂單，直接在卡片上改名稱和來源',true);return}
  if(t=e.target.closest('[data-oit]')){editId=t.dataset.oit;delArm=false;render();return}
  if(e.target.closest('.oce'))return;
  if((t=e.target.closest('[data-nbo]'))&&!e.target.closest('button,input,select,label,a,textarea')){var ni=t.dataset.nbo;if(nbOpen[ni])delete nbOpen[ni];else nbOpen[ni]=1;render();return}
  if((t=e.target.closest('.ocard'))&&!justDragged&&!e.target.closest('.om-det')){var ok=t.dataset.oc;if(oexp[ok])delete oexp[ok];else{oexp[ok]=1;folded[ok+t.dataset.ost]=false}render();return}
  if(t=e.target.closest('[data-bk]')){var us=bkBodies();if(!us.length){toast('冷凍庫是空的');return}
    if(t.dataset.bk==='shake'){us.forEach(function(b){Matter.Body.setVelocity(b,{x:(Math.random()-.5)*12,y:-8-Math.random()*8})});return}
    var pool=[];us.forEach(function(b){pool.push(b);if(bkOld(byId(b.iid))){pool.push(b);pool.push(b)}});var b=pool[Math.floor(Math.random()*pool.length)],it=byId(b.iid);
    Matter.Body.setVelocity(b,{x:(Math.random()-.5)*4,y:-14});b.glow=performance.now()+2600;toast('🎲 今天吃：'+it.name+'（'+it.brand+'）');return}
});
document.addEventListener('keydown',function(e){var c=e.target.closest&&e.target.closest('.ocard');if(c&&!e.target.closest('.om-det')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();oexp[c.dataset.oc]=1;folded[c.dataset.oc+c.dataset.ost]=false;render()}});
function fitScreen(){var el=document.querySelector('.board')||document.querySelector('.nb-fit');if(!el)return;var top=el.getBoundingClientRect().top+window.scrollY;
  var de=document.documentElement,h=Math.max(280,Math.round(window.innerHeight-top-16));de.style.setProperty('--fit-h',h+'px');
  var over=de.scrollHeight-window.innerHeight;if(over>0&&h-over>=280)de.style.setProperty('--fit-h',(h-over)+'px')}
var _render=render;render=function(){_render();if(current()==='bread'){fitScreen();bkAttach();requestAnimationFrame(fitScreen);setTimeout(fitScreen,400)}else BK.cv=null};
var bkRT;window.addEventListener('resize',function(){clearTimeout(bkRT);bkRT=setTimeout(function(){fitScreen();if(BK.cv)bkSize()},150)});

/* --- phone: tap a bagel -> action sheet (11/25) --- */
var bkSh=null,bkShAt=0;
function bkSheetClose(){if(bkSh){bkSh.remove();bkSh=null}}
function bkSheet(b){
  bkSheetClose();var it=byId(b.iid);if(!it)return;
  var grp=bkBodies().filter(function(x){var y=byId(x.iid);return y&&y.brand===it.brand}),c=cat(it.cat),other=HOMES[1-HOMES.indexOf(here)],all=false;
  var el=document.createElement('div');el.className='bk-sheet-wrap';
  function draw(){var n=all?grp.length:1;
    el.innerHTML='<div class="bk-scrim" data-bks="x"></div><div class="bk-sheet" role="dialog" aria-label="'+esc(it.name)+'"><div class="bk-grab"></div>'+
      '<div class="bk-sh-h"><img src="'+catImg(it.cat)+'" alt=""><div><b>'+esc(it.name)+'</b><small>'+esc(it.brand)+' · 剩 '+fmt(it.qty)+' '+iu(it)+'</small></div></div>'+
      (grp.length>1?'<div class="homeseg bk-sh-seg" role="group"><button type="button" data-bks="one" aria-pressed="'+!all+'">只這個</button><button type="button" data-bks="all" aria-pressed="'+all+'">整個 '+esc(it.brand)+'（'+grp.length+'）</button></div>':'')+
      '<div class="bk-sh-acts">'+(all?'':'<button type="button" class="eat" data-bks="eat"><span class="e">😋</span>吃掉</button>')+
      '<button type="button" data-bks="gift"><span class="e">🎁</span>送親友'+(n>1?' ×'+n:'')+'</button><button type="button" data-bks="move"><span class="e">🏠</span>移到'+other+(n>1?' ×'+n:'')+'</button></div>'+
      '<button type="button" class="bk-sh-edit" data-bks="edit">✎ 改品名、數量</button></div>'}
  draw();document.body.appendChild(el);bkSh=el;bkShAt=Date.now();
  el.addEventListener('click',function(e){var t=e.target.closest('[data-bks]');if(!t)return;var k=t.dataset.bks;
    if(k==='x'){if(Date.now()-bkShAt<450)return;bkSheetClose();return}
    if(k==='one'||k==='all'){all=k==='all';draw();return}
    if(k==='edit'){bkSheetClose();editId=it.id;delArm=false;render();return}
    var bs=all?grp:[b],r=BK.cv.getBoundingClientRect(),x=r.left+b.position.x,y=r.top+b.position.y;
    bkSheetClose();bs.forEach(function(x){Matter.Composite.remove(BK.eng.world,x)});bkDo(k,bs,x,y)});
}

/* phone mode = touch screen up to tablet size, or any narrow window (11/25) */
function isPhone(){return document.documentElement.classList.contains('phone')}
(function(){function f(){var w=window.innerWidth,c=window.matchMedia&&matchMedia('(pointer:coarse)').matches;document.documentElement.classList.toggle('phone',w<=720||(c&&w<=1100))}f();window.addEventListener('resize',f)})();
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omv]');if(!t)return;e.stopPropagation();var p=t.dataset.omv.split('|'),r=t.getBoundingClientRect();delete oexp[p[0]];oMove(p[0],p[1],p[2],r.left+r.width/2,r.top)},true);

/* --- sourdough eat panel (11/27): you say how much you ate and how much is left --- */
(function(){var st=document.createElement('style');st.textContent=
'.ep-wrap{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:16px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}'+
'.ep-scrim{position:absolute;inset:0;background:var(--scrim)}'+
'.ep{position:relative;background:var(--sheet);border:1px solid var(--line);border-radius:16px;padding:16px;width:min(380px,100%);display:flex;flex-direction:column;gap:12px}'+
'.ep h3{margin:0;font-size:16px;line-height:22px}.ep h3 small{display:block;font-size:12px;font-weight:400;color:var(--muted)}'+
'.ep-l{font-size:12px;line-height:1;color:var(--muted)}.ep-r{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'+
'.ep-c{height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);font:inherit;font-size:13px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'+
'.ep-c[aria-pressed="true"]{background:var(--em);border-color:var(--em);color:var(--em-ink);font-weight:700}'+
'.ep-st{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:10px;overflow:hidden}'+
'.ep-st button{width:36px;height:36px;border:0;background:var(--sheet);color:var(--ink);font-size:16px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}'+
'.ep-st input{width:56px;height:36px;border:0;border-left:1px solid var(--line);border-right:1px solid var(--line);background:var(--sheet);color:var(--ink);font:inherit;font-size:15px;font-weight:700;text-align:center}'+
'.useg{display:inline-flex;gap:2px;border:1px solid var(--line);border-radius:10px;padding:3px;background:var(--sheet)}'+
'.useg button{height:28px;min-width:40px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--muted);font:inherit;font-size:13px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}'+
'.useg button[aria-pressed="true"]{background:var(--em);color:var(--em-ink);font-weight:700}'+
'.drawer .useg{margin:0 0 8px}'+
'.ep-h{font-size:12px;line-height:18px;color:var(--muted)}.ep-b{display:flex;gap:8px;justify-content:flex-end}'+
'.uwrap .ub{pointer-events:auto;border:0;background:var(--nav-active);color:var(--ink);height:26px;padding:0 8px;border-radius:7px;font:inherit;font-size:12px;line-height:1;cursor:pointer;display:inline-flex;align-items:center}';
document.head.appendChild(st)})();
var EP_AMT=[['1','1 片'],['2','2 片'],['3','3 片'],['half','半顆'],['whole','整顆']];
function eatPanel(it){
  var old=document.querySelector('.ep-wrap');if(old)old.remove();
  var u=iu(it),amt='2',rem=u==='片'?Math.max(0,it.qty-2):it.qty,el=document.createElement('div');el.className='ep-wrap';
  function remFor(a){var n=+a;if(n&&u==='片')return Math.max(0,it.qty-n);if(a==='half'&&u==='顆')return Math.max(0,it.qty-.5);if(a==='whole'&&u==='顆')return Math.max(0,it.qty-1);return rem}
  function draw(){
    el.innerHTML='<div class="ep-scrim" data-ep="x"></div><div class="ep" role="dialog" aria-label="吃了多少"><h3>😋 '+esc(it.name)+'<small>'+esc(it.brand)+' · 現在記 '+fmt(it.qty)+' '+u+'</small></h3>'+
      '<div class="ep-l">這次吃了</div><div class="ep-r">'+EP_AMT.map(function(a){return '<button type="button" class="ep-c" data-epa="'+a[0]+'" aria-pressed="'+(amt===a[0])+'">'+a[1]+'</button>'}).join('')+'</div>'+
      '<div class="ep-l">剩下</div><div class="ep-r"><span class="ep-st"><button type="button" data-ep="-" aria-label="少一點">−</button><input type="number" min="0" step="'+(u==='片'?1:.5)+'" value="'+fmt(rem)+'" data-epv aria-label="剩下多少"><button type="button" data-ep="+" aria-label="多一點">＋</button></span>'+
      '<span class="useg" role="group" aria-label="單位"><button type="button" data-epu="顆" aria-pressed="'+(u==='顆')+'">顆</button><button type="button" data-epu="片" aria-pressed="'+(u==='片')+'">片</button></span></div>'+
      '<div class="ep-h">'+(u==='顆'?'還不知道切幾片就先不改；切開後把單位換成「片」，填剩下幾片。':'之後再吃就從這個數字往下扣。')+'</div>'+
      '<div class="ep-b"><button type="button" class="btn" data-ep="x">取消</button><button type="button" class="btn primary" data-ep="ok">記下來</button></div></div>'}
  draw();document.body.appendChild(el);
  el.addEventListener('input',function(e){if('epv' in e.target.dataset)rem=Math.max(0,+e.target.value||0)});
  el.addEventListener('click',function(e){var t=e.target.closest('[data-ep],[data-epa],[data-epu]');if(!t)return;
    if(t.dataset.epa){amt=t.dataset.epa;rem=remFor(amt);draw();return}
    if(t.dataset.epu){u=t.dataset.epu;draw();return}
    var k=t.dataset.ep;if(k==='x'){el.remove();return}
    if(k==='-'||k==='+'){var step=u==='片'?1:.5;rem=Math.max(0,Math.round((rem+(k==='+'?step:-step))*10)/10);draw();return}
    if(k==='ok'){var per=+amt||(amt==='half'?LOAF/2:LOAF);snap('吃掉 '+it.name);
      eaten.unshift({d:md(TODAY),n:it.name,b:it.brand,per:per,id:it.id});it.unit=u;it.qty=Math.round(rem*10)/10;if(it.qty<=0)it.status='done';
      el.remove();render();if(it.status==='done')afterEat(it);else{toast('😋 吃了 '+it.name+' '+EP_AMT.filter(function(a){return a[0]===amt})[0][1]+'，剩 '+fmt(it.qty)+' '+u,true);setTimeout(function(){reviewSheet(0)},700)}}
  });
}

/* --- 訂單信 (11/27): order mail from the chocolate871224 inbox, read by scanOrders in Code.gs --- */
var OM=window.OM||[];
var TRACK_URL='https://eservice.7-11.com.tw/e-tracking/search.aspx';
if(!(window.google&&google.script&&google.script.run))OM=[ /* preview only: the real 11/26 派不賴 mails */
  {id:'demo1',kind:'order',d:'2026-11-26',shop:'PIPELINE派不賴野生酵母酸種麵包',ono:'CM2611264919527',items:'[{"n":"紙箱 小紙箱1~2顆","p":16,"q":1},{"n":"11/27出貨口味 4_蘭姆無花果可可＊切片","p":340,"q":1},{"n":"11/27出貨口味 7_薰衣草桑椹魔杖","p":115,"q":1}]',fee:129,total:600,store:'保健門市',pay:'取貨付款',track:'',sent:'',link:'',url:'',st:'new'},
  {id:'demo2',kind:'ship',d:'2026-11-26',shop:'PIPELINE派不賴野生酵母酸種麵包',ono:'CM2611264919527',items:'',fee:0,total:0,store:'',pay:'',track:'J0265158',sent:'2026-11-26',link:'',url:'',st:'auto'}];
(function(){var st=document.createElement('style');st.textContent=
'.om-chip{flex:none;height:20px;padding:0 7px;border-radius:999px;font-size:11px;line-height:1;font-weight:700;display:inline-flex;align-items:center;background:color-mix(in srgb,var(--em) 12%,var(--sheet));color:var(--em);white-space:nowrap}'+
'.om-sug{background:var(--sheet);border:1.5px solid var(--em2);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 0 0 3px color-mix(in srgb,var(--em2) 30%,transparent)}'+
'.om-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;font-weight:700;line-height:20px}.om-h small{margin-left:auto;font-weight:400;color:var(--muted);font-size:12px}'+
'.om-sug p{margin:0;font-size:13px;line-height:20px;color:var(--muted)}.om-sug p b{color:var(--ink)}'+
'.om-b{display:flex;flex-wrap:wrap;gap:6px}.om-b .mini{height:30px}.om-b .mini.pri{background:var(--hl);border-color:var(--hl);color:var(--hl-ink)}'+
'.om-det{display:flex;flex-direction:column;gap:10px;padding:10px;border-top:1px solid var(--line);margin:0 -10px}'+
'.om-tr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.om-tr div{display:flex;flex-direction:column;gap:5px;min-width:0}'+
'.om-tr i{height:6px;border-radius:3px;background:var(--line)}.om-tr .on i{background:var(--em)}'+
'.om-tr .now i{background:repeating-linear-gradient(90deg,var(--em) 0 6px,transparent 6px 10px);outline:1px solid var(--em);outline-offset:-1px}'+
'.om-tr span{font-size:11px;line-height:15px;color:var(--muted)}.om-tr .on span,.om-tr .now span{color:var(--ink);font-weight:600}'+
'.om-kv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 12px;margin:0;font-size:13px;line-height:20px}.om-kv dt{color:var(--muted)}.om-kv dd{margin:0;min-width:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}'+
'.omq-no{margin:0;font-size:13px;line-height:20px;color:var(--muted)}'+
'@media(max-width:720px){.om-l a,.om-l button{height:36px!important}}'+
'.om-l a.omq-2{border-color:var(--line);color:var(--muted)}'+
'.om-l button{height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--em);background:none;color:var(--em);font:inherit;font-size:12px;line-height:1;font-weight:600;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer}'+
'.om-l{display:flex;flex-wrap:wrap;gap:6px}.om-l a{height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--em);color:var(--em);font-size:12px;line-height:1;font-weight:600;display:inline-flex;align-items:center;gap:4px;text-decoration:none;white-space:nowrap}';
document.head.appendChild(st)})();
function omItems(m){try{return JSON.parse(m.items||'[]')||[]}catch(e){return []}}
function omKnownBrands(){var b={};items.forEach(function(it){if(it.brand&&it.brand!=='未填')b[it.brand]=1});return Object.keys(b).filter(function(k){return k.length>=2})}
/* 12/15: 菓/果 and case/spaces don't break a match; a shop named like 「🥯貝果」 falls back to the brand found first in the item names */
function omNorm(x){return String(x||'').replace(/菓/g,'果').replace(/\s+/g,'').toLowerCase()}
function omBrand(m){var s=omNorm(m.shop),kb=omKnownBrands(),hit=kb.filter(function(b){return s.indexOf(omNorm(b))>=0}).sort(function(a,b){return b.length-a.length})[0];
  if(!hit){var t=omNorm(omItems(m).map(function(x){return x.n}).join(' '));hit=kb.filter(function(b){return t.indexOf(omNorm(b))>=0}).sort(function(a,b){return t.indexOf(omNorm(a))-t.indexOf(omNorm(b))})[0]}
  return hit||m.shop||''}
function orderBrand(o){if(o.seller)return o.seller;var b=items.filter(function(it){return it.order===o.id})[0];return b?b.brand:''}
/* existing orders that look like this mail: same brand, no mail linked yet, not finished */
function omMatches(m){var b=omNorm(omBrand(m));return Object.keys(ORDERS).map(function(k){return ORDERS[k]}).filter(function(o){return !o.ono&&omNorm(orderBrand(o))===b&&items.some(function(it){return it.order===o.id&&it.status!=='done'})})}
function omShipDate(m){var d='';omItems(m).some(function(x){var r=/(\d{1,2})\/(\d{1,2})出貨/.exec(x.n);if(r){d=TODAY.getFullYear()+'-'+pad(+r[1])+'-'+pad(+r[2]);return true}});return d}
function omCleanName(n){return n.replace(/^\d{1,2}\/\d{1,2}出貨\S*\s*/,'').replace(/^\d+[_．.、]\s*/,'').replace(/[＊*]\s*切片/,'（切片）').trim()}
function omIsBread(n){return !/紙箱|提袋|包裝|運費|保冷|袋子|加購/.test(n)}
/* shipping mails fill in 寄出日 and 交貨便單號 on the order they belong to */
var omDone=null;
/* shipping mails fill in 寄出日 / 交貨便單號; 已送達 mails move the order to 待取貨 with the pick-up deadline */
/* 12/15: a ship mail often carries only the store name; the order mail with the same number tells which brands are in it */
function omShopOrder(m){var sib=m.ono?OM.filter(function(x){return x!==m&&x.ono===m.ono&&x.kind==='order'}):[],all=[m].concat(sib);
  if(sib.some(function(x){return x.st==='ask'||x.st==='skip'}))return [];/* she undid / rejected its order mail: don't guess a card by name */
  var txt=omNorm(all.map(function(x){return (x.shop||'')+' '+(x.kind==='order'?omItems(x).map(function(y){return y.n}).join(' '):'')}).join(' '));if(!txt)return [];
  var keys=all.map(function(x){return omNorm(omBrand(x))}).filter(Boolean);
  function omDays(a,b){return Math.round((Date.parse(a)-Date.parse(b))/864e5)}
  /* one combined parcel (e.g. a group buyer's 「手夫+yolan」) reaches the oldest open card of each brand in it */
  var best={};Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if((o.arrived&&!items.some(function(x){return x.order===k&&x.status==='making'}))||(o.ono&&m.ono&&o.ono!==m.ono)||(o.date&&m.d&&omDays(m.d,o.date)<-14))return;
    var cb=[o.seller].concat(items.filter(function(it){return it.order===k}).map(function(it){return it.brand})).map(omNorm).filter(function(x,i,a){return x&&a.indexOf(x)===i});
    cb.forEach(function(b){if(keys.indexOf(b)<0&&!(b.length>=2&&txt.indexOf(b)>=0))return;if(!best[b]||(o.date||'')<(ORDERS[best[b]].date||''))best[b]=k})});
  var ex=Object.keys(best).filter(function(b){return keys.indexOf(b)>=0});if(ex.length)best=ex.reduce(function(r,b){r[b]=best[b];return r},{});
  return Object.keys(best).map(function(b){return best[b]}).filter(function(k,i,a){return a.indexOf(k)===i})}
function omApply(){if(omDone===OM)return;omDone=OM;OM.forEach(function(m){if(m.kind!=='ship'&&m.kind!=='arrive')return;
  var hit=m.ono?Object.keys(ORDERS).filter(function(k){return ORDERS[k].ono===m.ono}):[];if(!hit.length)hit=omShopOrder(m);else if(m.kind==='arrive'&&m.st!=='skip')omShopOrder(m).forEach(function(k){if(hit.indexOf(k)<0)hit.push(k)});/* 12/16: one parcel can hold several shops' cards (手夫+yolan) */
  var one=hit.length===1;hit.forEach(function(k){var o=ORDERS[k];
  if(m.ono&&!o.ono){o.ono=m.ono;var om=OM.filter(function(x){return x.ono===m.ono&&x.kind==='order'})[0];if(om){if(!o.mail)o.mail=om.link;if(!o.url)o.url=om.url;if(one&&!o.total)o.total=om.total;if(!o.store)o.store=om.store}}
  if(m.kind==='ship'&&!o.track)o.track=m.track;if(m.kind==='ship'&&!o.sentOn&&m.sent)o.sentOn=m.sent;if(m.kind==='ship'&&o.sentOn&&o.date!==o.sentOn)o.date=o.sentOn
  if(m.kind==='arrive'&&m.arr&&o.arrived&&o.arrivedOn!==m.arr&&!(o.date&&m.arr<o.date))o.arrivedOn=m.arr;/* 12/4: the arrival mail is the real 到店日, even if the card was moved by hand earlier */if(m.kind==='arrive'&&(m.code||m.arr)&&m.st!=='skip'&&!(o.date&&m.arr&&m.arr<o.date)){if(!o.code){o.code=m.code;o.due=m.due}var grp=omGroup(o.id),mv=items.filter(function(it){return grp.indexOf(it.order)>=0&&it.status==='making'});grp.forEach(function(g){var go=ORDERS[g];if(go&&!go.arrived){go.arrived=true;go.arrivedOn=m.arr||isoD(TODAY)}});mv.forEach(function(it){it.status='shipping'});/* 12/16: a merged card (併單) is one box - every order in it arrives together */if(mv.length)omArr.push({oid:o.id,mid:m.id,ids:mv.map(function(x){return x.id}),nm:mv.map(function(x){return x.brand}).filter(function(b,i,l){return b&&b!=='未填'&&l.indexOf(b)===i}).join('＋')})}})});
  /* 12/16: only a real arrival notice (到店日 or 取貨代碼) moves it; a planned ship date never does. Save so every device knows */
  if(omArr.length)setTimeout(scheduleSave,0)}
function omArrToast(){if(!omArr.length)return;var ar=omArr;omArr=[];omArrU=ar;
  toast('📦 '+ar.map(function(a){return a.nm||oname(ORDERS[a.oid]||{})||'這筆'}).join('、')+' 到店了，已移到待取貨',false,'<button type="button" data-omarr="1">復原</button>')}
var omArr=[],omArrU=[];
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omarr]');if(!t)return;e.stopPropagation();
  var ar=omArrU;omArrU=[];if(!ar.length)return;
  ar.forEach(function(a){var o=ORDERS[a.oid];if(!o)return;var grp=omGroup(a.oid);items.forEach(function(x){if(a.ids.indexOf(x.id)>=0&&grp.indexOf(x.order)>=0&&x.status==='shipping')x.status='making'});
    grp.forEach(function(g){var go=ORDERS[g];if(go){go.arrived=false;go.arrivedOn=null}});o.code='';o.due='';var m=OM.filter(function(y){return y.id===a.mid})[0];if(m)omSet(m,'skip')});/* the mail is set aside (saved), so it never moves it again */
  render();scheduleSave();if(toastEl)toastEl.hidden=true;toast('已移回製作中')},true);
function omSet(m,st){m.st=st;if(window.google&&google.script&&google.script.run)google.script.run.withFailureHandler(function(){toast('訂單信狀態沒存到，等一下再試')}).setOrderMail(m.id+'|'+st)}
function omLink(o,m){o.ono=m.ono;o.mail=m.link;o.url=m.url;o.total=m.total;o.store=m.store;if(!(+o.fee)&&m.fee)o.fee=m.fee;if(!o.source)o.source='shop';if(!o.seller)o.seller=omBrand(m);omDone=null;omApply()}
/* 12/15: order mails link themselves when exactly one open card of that brand fits; a second copy of a linked number just closes */
function omAuto(){OM.forEach(function(m){if(m.kind!=='order'||m.st!=='new')return;
  if(m.ono&&Object.keys(ORDERS).some(function(k){return ORDERS[k].ono===m.ono})){omSet(m,'linked');return}
  var kb=omKnownBrands(),it=omNorm(omItems(m).map(function(y){return y.n}).join(' '));if(kb.filter(function(b){return it.indexOf(omNorm(b))>=0}).length>1)return;/* a parcel of several brands: ask */
  var mt=omMatches(m).filter(function(o){return !meetup(o)&&!(o.date&&m.d&&Math.abs((Date.parse(m.d)-Date.parse(o.date))/864e5)>21)});if(mt.length!==1)return;
  var o=mt[0],b=omBrand(m);omUndo[m.id]={oid:o.id,prev:JSON.stringify(o),items:JSON.stringify(items.filter(function(x){return x.order===o.id}))};omLink(o,m);omSet(m,'linked');setTimeout(scheduleSave,0);
  toast('🔗 '+b+'的訂購信自動接上這筆訂單',false,'<button type="button" data-omauto="'+esc(m.id)+'">復原</button>')})}
var omUndo={};
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omauto]');if(!t)return;e.stopPropagation();
  var id=t.dataset.omauto,u=omUndo[id],m=OM.filter(function(x){return x.id===id})[0];if(!u)return;delete omUndo[id];
  ORDERS[u.oid]=JSON.parse(u.prev);var back={};JSON.parse(u.items).forEach(function(x){back[x.id]=x});items=items.map(function(x){return back[x.id]||x});
  if(m)omSet(m,'ask');omDone=null;render();scheduleSave();if(toastEl)toastEl.hidden=true;toast('已復原，這封信改成問你')},true);
function omStrip(){omAuto();omApply();
  var list=OM.filter(function(m){return (m.st==='new'||m.st==='ask')&&(m.kind==='order'||m.kind==='cancel')});if(!list.length)return '';
  return list.map(function(m){var b=omBrand(m);
    if(m.kind==='cancel')return '<div class="om-sug"><div class="om-h"><span class="e">📭</span>'+esc(b)+' 有一筆訂單取消了<small>'+esc(m.d)+'</small></div><p>取消單號 '+esc(m.ono)+'。如果貝果頁有這筆訂單，記得刪掉。</p><div class="om-b">'+(m.link?'<a class="mini" href="'+esc(m.link)+'" target="_blank" rel="noopener">✉ 看原信</a>':'')+'<button type="button" class="mini" data-oml="'+m.id+'|skip">知道了</button></div></div>';
    var its=omItems(m).filter(function(x){return omIsBread(x.n)}),mt=omMatches(m)[0];
    return '<div class="om-sug"><div class="om-h"><span class="e">📬</span>信箱找到 1 筆訂單<small>'+(/myship|sp88/.test(m.link+m.url)||m.ono?'賣貨便 · ':'')+esc(m.d)+'</small></div>'+
      '<p><b>'+esc(b)+'</b>'+(its.length?' · '+its.map(function(x){return esc(omCleanName(x.n))+' ×'+x.q+' $'+x.p}).join('、'):' · 品項要自己補')+(m.fee?' · 運費 $'+m.fee:'')+(m.store?' · 7-11 '+esc(m.store)+(m.pay?' · '+esc(m.pay):''):'')+'</p>'+
      (mt?'<p>看起來是你已經建好的「'+esc(orderBrand(mt))+(mt.date?' '+md(parseD(mt.date))+' 出貨':'')+'」那筆。</p>':'')+
      '<div class="om-b">'+(mt?'<button type="button" class="mini pri" data-oml="'+m.id+'|link|'+mt.id+'">🔗 接到這筆訂單</button>':'')+'<button type="button" class="mini'+(mt?'':' pri')+'" data-oml="'+m.id+'|new">＋ '+(mt?'另外建新訂單':'建成訂單')+'</button><button type="button" class="mini" data-oml="'+m.id+'|skip">不是貝果</button></div></div>'}).join('');
}
function omNew(m){var b=omBrand(m),d=omShipDate(m),oid=addOrder({source:'shop',platform:'',seller:b,date:d||null,pickup:'超商',plan:here,arrived:false});
  omItems(m).filter(function(x){return omIsBread(x.n)}).forEach(function(x){var nm=omCleanName(x.n),sl=/切片|酸種/.test(x.n),g=sl?{cat:'slice',guess:false}:guessCat(nm,'',null);
    items.push({id:nid('i'),name:nm,qty:x.q,cat:g.cat,unit:g.cat==='slice'?'顆':'',guess:g.guess,brand:b,status:'making',order:oid,home:null,price:x.p})});
  omLink(ORDERS[oid],m);return oid}
/* 12/15: a parcel order always gets a way to check it, even when no mail matched (or the mail was deleted) */
function omParcel(o){return !meetup(o)&&(o.source==='shop'||o.pickup==='超商')}
function omGmail(o){var s=(o.seller||orderBrand(o)||'').trim(),v=[s];if(/果/.test(s))v.push(s.replace(/果/g,'菓'));if(/菓/.test(s))v.push(s.replace(/菓/g,'果'));
  var q=o.ono?o.ono:v.filter(Boolean).map(function(x){return '"'+x+'"'}).join(' OR ');return q?'https://mail.google.com/mail/#search/'+encodeURIComponent(q):''}
function omDetail(o){if(!(o.ono||o.mail||o.url||o.track)){if(!omParcel(o))return '';
    return '<div class="om-det"><p class="omq-no">還沒對到這筆的信。</p><div class="om-l"><a href="'+TRACK_URL+'" target="_blank" rel="noopener">🔍 訂單查詢 ↗</a>'+(omGmail(o)?'<a class="omq-2" href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 在信箱找這筆 ↗</a>':'')+'</div></div>'}
  var src=OM.filter(function(m){return m.kind==='order'&&m.ono&&m.ono===o.ono})[0],od=src&&src.d,sent=o.sentOn,arr=o.arrived;
  function step(on,now,t){return '<div class="'+(on?'on':now?'now':'')+'"><i></i><span>'+t+'</span></div>'}
  var eta=sent?md(addDays(parseD(sent),2))+'–'+md(addDays(parseD(sent),4)):'寄出後 2–3 天';
  var tr=meetup(o)?'':'<div class="om-tr">'+step(!!od||!!o.ono,false,'訂單成立<br>'+(od?md(parseD(od)):'—'))+step(!!sent,!sent,'賣家寄出<br>'+(sent?md(parseD(sent)):'等寄出'))+step(!!arr,!!sent&&!arr,arr?'已到店<br>'+(o.arrivedOn?md(parseD(o.arrivedOn)):''):'預計到店<br>'+eta)+step(false,!!arr,'取件<br>到店 4 天內')+'</div>';
  var kv='<dl class="om-kv">'+(o.ono?'<dt>訂單編號</dt><dd>'+esc(o.ono)+'</dd>':'')+(o.track?'<dt>交貨便單號</dt><dd>'+esc(o.track)+'</dd>':'')+(o.due?'<dt>取件期限</dt><dd>'+md(parseD(o.due))+' 前</dd>':'')+(o.code?'<dt>取貨代碼</dt><dd>'+esc(o.code)+'</dd>':'')+(o.store?'<dt>取貨</dt><dd>7-11 '+esc(o.store)+'</dd>':'')+(+o.total?'<dt>'+(src&&/取貨付款/.test(src.pay)?'到店要付':'總額')+'</dt><dd>$'+o.total+'</dd>':'')+'</dl>';
  var no=o.track||o.ono||'';
  var ln='<div class="om-l"><a href="'+TRACK_URL+'" target="_blank" rel="noopener"'+(no?' data-cp="'+esc(no)+'"'+(o.track?'':' data-cpk="訂單編號"'):'')+'>🔍 訂單查詢 ↗</a>'+(o.mail?'<a class="omq-2" href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':omGmail(o)?'<a class="omq-2" href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 在信箱找這筆 ↗</a>':'')+'</div>';
  return '<div class="om-det">'+tr+kv+ln+'</div>'}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cp]');if(!t)return;var v=t.dataset.cp;if(t.tagName==='BUTTON')e.stopPropagation();
  var kd=t.dataset.cpk||'單號',nt=t.dataset.cpk?'（還沒出貨，查詢頁要等交貨便單號）':'，貼到查詢頁';
  try{navigator.clipboard.writeText(v).then(function(){toast('已複製'+kd+' '+v+nt)},function(){toast(kd+' '+v+'（自己複製一下）')})}catch(x){toast(kd+' '+v)}},true);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-oml]');if(!t)return;e.stopPropagation();
  var p=t.dataset.oml.split('|'),m=OM.filter(function(x){return x.id===p[0]})[0];if(!m)return;
  if(p[1]==='skip'){omSet(m,'skip');render();return}
  if(p[1]==='link'){var o=ORDERS[p[2]];if(!o)return;snap('連信 '+omBrand(m));omLink(o,m);omSet(m,'linked');render();toast('🔗 '+omBrand(m)+' 這筆訂單連上信件了');return}
  if(p[1]==='new'){snap('從信建訂單 '+omBrand(m));omNew(m);omSet(m,'linked');render();toast('📬 '+omBrand(m)+' 的訂單建好了');return}
},true);

/* 12/13 bind an order to its mail by hand: type the 賣貨便 order number, or pick one of the order mails nothing is linked to yet */
function omFree(){var used={};Object.keys(ORDERS).forEach(function(k){if(ORDERS[k].ono)used[ORDERS[k].ono]=1});
  return OM.filter(function(m){return m.kind==='order'&&m.ono&&!used[m.ono]&&m.st!=='skip'}).sort(function(a,b){return a.d<b.d?1:-1}).filter(function(m,i,a){return a.findIndex(function(x){return x.ono===m.ono})===i}).slice(0,6)}
function omBindHTML(o){var id=o.id,fr=omFree();
  return '<div class="oce-r sm om-bind"><span class="e" aria-hidden="true">🔗</span><input data-oid="'+id+'" data-ok="ono" value="'+esc(o.ono||'')+'" placeholder="訂單編號（CM 開頭）" aria-label="訂單編號" autocomplete="off" spellcheck="false">'+(o.ono?'<span class="om-chip">✉ 已連信</span>':'')+'</div>'+
    (o.ono||!fr.length?'':'<div class="om-pick"><span class="lb">或選這筆訂單的信</span>'+fr.map(function(m){var t=m.total?' · $'+m.total:'';return '<button type="button" class="om-pk" data-oml="'+m.id+'|link|'+id+'"><b>✉ '+esc(md(parseD(m.d)))+' '+esc(omBrand(m))+'</b><small>'+esc(m.ono)+t+'</small></button>'}).join('')+'</div>')}
/* typing the number: link the order mail with that number, and pick up its shipping / arrival mails */
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.dataset||t.dataset.ok!=='ono')return;var o=ORDERS[t.dataset.oid];if(!o)return;
  o.ono=(t.value||'').trim().toUpperCase();var m=o.ono&&OM.filter(function(x){return x.kind==='order'&&x.ono===o.ono})[0];
  if(m){omLink(o,m);omSet(m,'linked');toast('🔗 '+omBrand(m)+' 這筆訂單連上信件了')}else{omDone=null;omApply();if(o.ono)toast(OM.some(function(x){return x.ono===o.ono})?'🔗 用這個編號接上出貨／到店通知了':'編號存好了，之後同編號的信會自動接上')}
  render()});
(function(){var st=document.createElement('style');st.textContent=
'.om-bind input{flex:1 1 auto;min-width:0;font-variant-numeric:tabular-nums}'+
'.om-pick{display:flex;flex-direction:column;gap:6px;padding:2px 0 4px}.om-pick .lb{font-size:12px;color:var(--muted)}'+
'.om-pk{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:44px;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);text-align:left;cursor:pointer;font:inherit}'+
'.om-pk b{font-size:13px;font-weight:600;overflow-wrap:anywhere}.om-pk small{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}.om-pk:hover{border-color:var(--em)}';
document.head.appendChild(st)})();

/* 12/16: she moved it back to 製作中 by hand: its arrival mails never move it again */
function omBack(k){omGroup(k).forEach(function(g){var o=ORDERS[g];if(!o)return;o.arrived=false;o.arrivedOn=null;OM.forEach(function(m){if(m.kind==='arrive'&&m.st!=='skip'&&o.ono&&m.ono===o.ono)omSet(m,'skip')})})}

/* 12/16: the orders shown as one card (併單 root + every order joined to it) */
function omGroup(id){if(typeof mgRoot!=='function')return [id];var r=mgRoot(id);return Object.keys(ORDERS).filter(function(k){return k===r||mgRoot(k)===r})}

/* ===== v3: delete order, custom sources, priced receipt + image, brand logos, hover info ===== */
var odelArm=null, srcEdit=null, srcDelArm=null, showBrands=false, BRANDS={}, BLOGO={};
/* --- brand logos --- */
function igHandle(v){return (v||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').replace(/[\/?#].*$/,'')}
function brandLogoSrc(b){var x=BRANDS[b];if(!x)return '';if(x.logo)return x.logo;if(igHandle(x.ig))return 'https://unavatar.io/instagram/'+encodeURIComponent(igHandle(x.ig))+'?fallback=false';if(x.url){try{var u=new URL(/^https?:/.test(x.url)?x.url:'https://'+x.url);return 'https://www.google.com/s2/favicons?sz=128&domain_url='+encodeURIComponent(u.origin)}catch(_){}}return ''}
function brandImg(b){var s=brandLogoSrc(b);if(!s)return null;if(!BLOGO[b]||BLOGO[b].src!==s){var im=new Image();im.src=s;BLOGO[b]=im}return BLOGO[b]}
var _chip=brandChip;brandChip=function(b,sm){var s=brandLogoSrc(b);if(!s)return _chip(b,sm);return '<span class="bchip'+(sm?' sm':'')+'" style="--h:'+brandHue(b)+'"><img class="bav bimg" src="'+esc(s)+'" alt="" onerror="this.style.display=\'none\';this.nextSibling.style.display=\'\'"><span class="bav" style="display:none">'+esc(Array.from(b)[0])+'</span>'+esc(b)+'</span>'};
var BRAND_SEED={"林氏": {"ig": "lin.s_bakery", "logo": "data:image/jpeg;base64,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"}, "Yolan": {"logo": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAoKADAAQAAAABAAAAoAAAAAD/wAARCACgAKADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwABAQEBAQECAQECAwICAgMEAwMDAwQGBAQEBAQGBwYGBgYGBgcHBwcHBwcHCAgICAgICQkJCQkLCwsLCwsLCwsL/9sAQwECAgIDAwMFAwMFCwgGCAsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsL/90ABAAK/9oADAMBAAIRAxEAPwD+/iiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD/0P7+KKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/R/v4ooooAKKKKACivwr/4Kf8A/BeH4Bf8EqPjhoXwn+OPhi+12113Rl1WObQ7y2m1FXa4aAxfYJWibAAWQSNKocFggYo2Pyh03/g9g/YAm11rHWPhb4/tbEOVFwsenySbfVovta4+gY0Af2ZUV+Gf7HP/AAca/wDBJn9tLXYfBvgv4jp4R8QXGBDpni+H+x5JSf4Y5pGa1d/RFnLnsDX7kQzRXESzwMHjcBlZTkEHoQR1BoAkooooAKKKKACiiigAooooAKKKKACiiigD/9L+/iiikJAGT0FAC14p8av2ifg3+zzpFrq/xb1yLS/t7tHZ2wV57q6dBllhgiV5ZNowWKqQoOWIHNfxX/to/wDB2l8f9b/a/X9k7/gmb8ONI1ONdWXR4dZ8WR3Ej6lPv2GSG2glg8m2P3lkkZ2aP5yqdK+q9f1b4ofErxVL8TPjRraa34r1CJBfXcMbQ26lMbbe1hLMYbSM5KRbiWOXkZnZmPh53nUMBBaXm9l+r8vzPWyrK5Yybu7RW7/RH8Xv/BZTxV4z1b/gr/8AFT4s/EBDqNprury6po3/AAkAmiifSZo9tkuIXDhYIwqKqPw0eD3FfmJ4ol0Pwj4Vv/Cnh37LrCX96HGtrJ881sqqyxm2cs0LK4Lb/lfBZCSpxX9//wC0R+yZ8A/2rPDdt4b+OegRasLA7rO7jZre8tW4yYp4yHUEjJXJUnqDiv5s/wDgpv8Assf8E/P2FvDltp2h6VrPin4h+J0eexg1PVHe2tYFba1zOIlid8sCsabxuIJJwpB4sq4np4pxoyg/aPstPXfRev4nVj8hnQ5qkZrkXff02Pwn+EnjzWvhn8RtK8Z6BAt3cWspRrZkDrcwzqYpoSCG4lido8gbhuyuGAI/qj+O/wDwWe/4LU+EPjv4m+Ht3p8vibStE1Ke0s7SwjvIR9licrEPJ065RVbYBkeX8p4xxiv5yfht8ZvjbLqzW37PHhay0/WoI2lS58P6QLjU7ZFGDJDOyz3EBXP+tjZHX+8K+Z73TvEa649lqMFyNSeQlo5FbzzITk5BG7cT+Oa+kq04VFyS/O35HiU5zh70fyP7GPgX/wAHFMUvij/hB/2pIPF/wz1aBwj3MGq39xbxucf66EulxF1/uyY71/QJ8HP26Pil4u8M23jz4KfFe98QaTPgx3Ud6mqwE/3T9oE2CB1U4YV/ChpH/BPT9uv42fspWHinxF4Vu557LU1k0qbVphHfRaS8LeaNkh877OZBG0akYUh2UAMSfd/2Tv8Aglb/AMFRPh14htfGnwq8WWHw/tr5Udr+31hbiKeE9CYrUTJMMcgP8vvXyGYYbDRvPC432bXTnbXpu3+fofSYOtXlaNfC86fXlSf5W/I/v18F/wDBS/8AaV8MypF4qt9H8UW4OWEsL2FwR/11hLx/+QK+9fhJ/wAFLPgH48ni0f4g+d4G1GUhVOqFTYux7LeITEvt53lMewr+cj4S+EfGHgb4e6b4Z+IHia58Ya1bx/6Zq11DFbvcSnkkRQqqIg6KoycdSTk16G43RsuAwIIIPQg9RXgYbirG0J8s5KpFd9L+j0f3nrV8gwtWN4xcH5f5ar7j+v6CeC6gS5tnWSORQyOpyrKeQQRwQRUtfzR/siftnSfsieM9N8H/ABI1CRfhdr90lgyyK8y6HqF0wW3lhChmS0nkIimjA2RO6SjYvmk/0naZqem63p0GsaNcRXdpdRrLDPC4kjkjcZVlZSQykcgg4Ir9Ey3MKeNoKvS+a7PsfGY7BTwtV0p/J90XqKK8j+Mnx2+FHwB8Mp4q+K2sRaZDPJ5FpAFaa8vbg/dgtLaIPPczN/DFCjuewrvOM6X4j/ErwB8IPBV/8RvihrFpoOhaYgkur29kEUUYJCqMnqzMQqKMszEKoJIFcd8JP2gfhX8bptRsfAF7cNfaQttJe2F/ZXOm3tvFeKXt5HtruKGZY5lVjG5Ta21gDlWA/KD4y/s5/th/tlfEjwx+0Z8TdGt9M8F+F7u3vPDvw5u7gxalG/2u3RtTvZ4n8mPUhZvcy2qxyZsJYogru8s236C/ZG1xPjh+3d8f/wBpPwsxufCFjb+H/h3pV+n+ovrzw49/cam8J/jSC61D7KXGR5sMqg/KaAP1FooooA//0/7+KQgEYPINLRQB/JB+2/8A8EXv2L/2MPjz4Q/bk+A2jahp+r654nvrHU45rv7RY28mtW95KsqK6GRWe4KxKWlYKGRFAGK58AEEk4x0HrX9Hf7WkngDxF4UvfhP+0PpMq/DnxNapbz6/buQNMvll3RPcMBm2CuI5ILvmOOVf3hT5C/4bfHL9ln44/szSyT+PLV9f8NRk+T4n06EtAYs/Kb2FMtaSYxvbBtyeRIudg+E4uyqvVqRxVKPMkrNLdWu727an1vDuYUqcHh6js27rz8jwyvzZ/bl/wCCaPwt/bc1ay8W63qL6JrtpaNY/a1txch4QJPK+UvGQYmldxhtrEjcDtXH6PWl1aahax31hKk8EgykkTB0YezDII/GrKkAgkZHpXw+FxdbDVFVoytJf11PqcRh6deHs6quj5E/Y6/Yq+Cv7Evw/Pg34TWrSX12FbUtXuQDeX0i9N7AYVFydka4VfdssfqqXR9Gm1BdVms4Huk+7O0SmUfRiNw/OtCkBB6VFavUqzdSpJuT3ZVOlCEVCCskO3uX3HOeufevC/DyD4ffGG68EWvyaR4otZtYsYhwsF9bui3kaDssoljnCj+PzT/FXs91fW1m8aXDbTISB+AySfavGNTceMfjvo8Gk/Pb+DLe8m1CYfdW7v40jht8938ovLIo+6PLz98U6P2k9rP/AIH42QVOjW9/+H/A91j2KfnG4YPfHOOKbQFdnCqM/wA6+Tf2kv24P2X/ANk7TnuvjN4qtrS/2lo9LtT9p1GUjoFgjyy5/vSbE9TU0aNSrJQpRbfZajqVIU4803ZeZ5p/wUb/AGp9T/ZP/ZivvjN4NkgTxFpWs6S+i/aV3xPqNpew3SApkF1UQszAEcKaq/8ABKT/AIOmPB3xU+Kdl8FP28tPsPhI2sSlbPxh4Skez0ZLmQkhb/Trk3VvEJWPzXSAAMfnVVy4/kY/4KGft++Mv26PiXBqbWraJ4R0TzI9G0jfuKCQ/PPMRw08mBuI4UAKvcn89eK/W+HstlgsJyVPibu/LbT8D88znGxxOI5ofClZeZ/uMfEDxD4D8NaLa6v8Uv2hP7A0jVEWS1la90bTI7mNxkGOd7fcwYdGiceoNdJ8CfA/7H1rcXnxl+D+o6T4o1JIzHd+J5NUGuXqxkco1/NNPJHGQM+WrrGOy1/Pl/waXfsKaR8Jf+Cb1j+0l8TtLivfEXxL1O41TTW1C0jeex0q3P2WBYZHUyKk/ltNwwUqykDqT+8n7Wv/AATt/Zk/bH8LXGjfELTrrQNXlULF4i8M3LaRrUIByFF1AAZI/WKZZIieSmQDXuHknmPxT+M/xY/bGju/gd+xNdzaR4bu2ey8QfFAKBaWducrNDoO7i+vmGUW5UG0tWyxeWRfJP3N8GPg78Ov2ffhR4f+Cfwk02PSPDfhiyi0/T7SPJEcMQwCzHLO7HLO7Es7ksxJJNfzOfD7/gkno3/BNBtS+OH7YP7SHiH4hfD9dU8+e88Ta3c6Xe6Rptra3JgtrMpJPJd3VzcPFG0cD2rEKphG8BD+2n/BLrWf2jfEf7B3w88Q/tWi/Xxnf2dxcSrqyhdTWwluZW05b4AD/SxYmAXGQG83du+bNAH35RRRQB//1P7+KKKKAK15Z2mo2kun6hEk8E6NHJHIoZHRhgqwPBBHBB4Ir5Th+AXxA+EmX/Zk8Rx6dpSj5fDGupJe6TH0+W0kV1ubJewRWlgQcJAtfWtFAH5P+P8A4S/s+6nqc99+0f8ABK/8J6jcFml1zwik9/Zzv3ZpdJVLvJ/vXVmg9zXgNx+zv/wTv1iZk0X4x3nht8bhBq13a2xx0O1dQto5WKnhhuJU8HBr93q8H8ZSftIQ63JJ4K07wvqumB8xRahc3VnOFx3dILlc5z0TpXHXy7C1nerSi35pXOqljcRTVqdRperPzT0j/gmH4Z8Z6VF4i+HXxVTU9NuM+VcpYwXkTgHBxJBPGhwfSrc3/BJrXih8j4jwhu27RSRn8L0V9leLr7446r4Zu/A3if4RWd/o14NskWheI0jkPzBsgywWLIdwzlZA2ao+AfGHxM+DPhaPwpp3wX8RvpcBkli+xa5Y6vcAyMXbzHv76KUtkngPIB0BxiuJ8P5c/wDlyvx/zOlZzjV/y9f4HzN4S/4JL+GIroSfEzx3qWrW/e30y2j0xWHoZC1xMB7xyI3oRWt8T/2GP2KvhFFYafpHgXxTaWF4ZWY+FVv7+OOTILPNHC00geUsWLhCXIJY56/cHw3+OPiH4ka5Hpq/DzxRoNnhjNf61Fa2kUbKCQojF087kngFIinfdivoCumllODpw9nGjG3pf8zCpmOJnLnlUd/W35H89PxM/Zv/AOCavxH0ib4ba54c+KklzKTC6WH/AAkNjeMzjgcNFg9wuBnoQRxX4QfFz/g1Z/Y0+I3ie51z4L6h8btBW7kLtDquh2l8FLdcSXElk5HuzMfU1/cX4g/Z3+DPiHxfafECfw7YW2vWt7FfnUba1hiu5pYuAJZgnmOp7qW5wPSvaq66VCnSVqcUl5JI56lapUd5yb9Xc/ho+Ff/AAZRfsuavpFprvxF+LvjaLz13SWQ0+wsbmPkjDEPeoCcZ4ZuD68V9t+Av+DOb/gkn4PTz/Ft5458UsvJW91aKFDj/ZtLWFv/AB6v6mpvE1nb6tLo7292XiRZDIttK0RDZ4WQKVJGOQDkVwXir4z6N4UiaSTRPEF+V/hsdIupyfptjx+tamZ8B+HvBfgrwx4csvBXws0H4yXOjaLbRWVpBaXc+kwxW9uojjjijvbmyKoqqFUIoAA44rm9e8Lrqq/Z5vgj8avEr9kvvGcUEGfcP4kRP/HDX6KfCz4xap8UdQu4X8FeIvDdlbRq8d5rlvBapcMxIKRxCd5wVAyS8SLgjBJyB7XQB+KPhT4Z+KfAvjG1+InhD9i+KbX7F/MstU1nxNpN5qFs3Tck8813JE3qYnJ9zX1rYfFj/go14j/0W1+DPhLw6z9LjVfGctwsf1itdJcufYSKP9rvX3zRQBxPw7tfiLaeEbWL4r3unX+vHc1zLpVtJa2gLElVjjllnfCrhSzP8xG7audo7aiigD//1f7+KKKKACiiigDyzxJ8YvBPhH4reGPg5r8ktvq/jC31CfSmMZ8iZtMWN5ofM6Cby5DIiHlkjkYfcNZ/hX47/Dvxz8WPEPwb8H3Eupap4SihbWJoImazs57j5ktZJ/8AV/ajGRK0IJdI2VnCh03fL/8AwUN0zw/r/g/4ceE7yK8XWdb+IGh6fo99pl3JYahp80xl+1XNtPHlldNPF3kEFXQsrDBNeoeKrn4Pf8E/P2UdY13wRoLx6B4PsprqHTbVzJdX95M/yq00zM8tzd3DgNNM7M8km92JJNAH1nXkfwG+Mvhv9oX4QaD8avB0FzbaT4jt/tdol2qpKYSxCMQrMMOBuXBPykV+fXxO/bL/AGhfg74C8aeEv2mvCWj+HPFB8AeIPFvh268OapLqdlcNo8cST2kvn21rJHcRS3VvtKq8cysSCpUrX6Cfs/8Aw1g+DPwI8FfCG3A2eFtC07SRjv8AYrdIc/jtzQB67RX5r/ti/Hr48fsxXtz8X4/Gng6TwrpjW90fB13p8kOt6hp6uiXjQXzaiFM0as8sQWyKEqEfqXHpP7Qfx6+OHhf4/wDg34H/ALPOgaZ4l1S90jVfEOr2mpXradGLG0ktrSBRcrFcGIvPdGTIhkLLA6gDO4AH2/Xyl8Rv2s9B8B/ETV/hfovhDxN4u1XQLPTb/Uk0Czhufs1tqpulgcrJPE782cu5YldhleDnjoP2avj1f/Hfw3r3/CUaA3hfxL4R1u48Pa7pf2lb2KC9gjinBhuFWMTQywTwyo5jjbD4ZFYED5y+HuoeKY/2wf2lPEngmxTVNY07RPCtjp9pJIIUuLu3s726iiaQ8IHe5UFjwobNAH2l8I/iz4G+OPw90/4o/De6ku9I1PzRE80MltKklvI8M0UsMypJHJFLG8ciOoZXUgjIr0gnHJr8vP2Tr/xFF+wLoPh34KeJrDwf4l8Jmay8WXfi/THujYazC7zauLm3jvLQLI1zI8yyfaGiMbh1LoytXl/xB/ad+Kvjn9g/41aDea1pV/4y8PamvgO38R+HAYrG8fxAlillf28fnTmF0j1SLennSBZom2sVwAAfXPhT9uv4feP/ABBax/D7wl4w1/wteXw0+Dxdp+jvPoksxfy98bhvtMluHBU3cdu1rwW83YN1fbVfOHivU9Z/Zr+GPhrwX8Dvhtq3jTTtIt4NJttN0O50+2ays7SIRxFjqF3aIUCqEARmb1GOa/P74x/8FafB2kW3w/Pwibw7YzeM/DF34vl/4TzVG0KKC0tpo7ZbLzIYboC+mnaVAvKKLeQ5bigD9ZG8deEU8dJ8M2v4xr0lg2prZc+YbNJFiaXpjaJGC9c5NdZX5ifDH4qQfGH9tD4U/Fq10270aHxv8GtT1dLC/Ty7q233+jyiKVe0kYuNrD1r9O6ACiiigD//1v7+KKKKACiiigDwP4ifBD/hY3xt+HnxV1PU2jsPh++qXkOmCPK3Go39v9jiuGk3fL5FvJdIF2ncZs5G3B2/2gPgn4U/aN+DPiH4J+NZZ7fT/EFqYDc2jBLi2lUh4Z4WIIEsEqpLGSCA6jIIyK9hooA/M29/YF8efGh9dv8A9sX4jt4vvr3wzceE9Lm8P6Wugrp9neTQXFzdBHnvRJezy2tsWckQKsQRYQrPu9Mtf2ff2yPD+spf+H/2gbrVLUOpa18ReGdMulKA8gPp66Y4JHck4POO1fc1FAH5aftR/wDBNaT9pX4peK/GUnjK20nS/HWjWmiavHNoNrqOrW1taJOgXStQuGIsRL57NJm3mIfLxtG53D65+GP7P974O+Kd18bPG3iB/Efia+8LaL4ZnnNstrFjSpLqaWeONWcobqa5Lum4hdiAE4r6SooA+fPg/wDBK6+FfxN+KHjhdQS5s/iHr1rrsVsEKtayQ6ZZ6fIpbJDbzZiTIAxux2zXlnib9nr47eHvjV4k+K37OvjPQ/D9v44+yTa7aa5oc+rubuxgW1jmtpItQsvLUwRorROrruUuCCzCvtaigD89vEX7Aml61+zBq/wGHime71vxF4gt/Fes69qtnFfR6pq8N5BeN9rscxwvZyG3jgNojIq2yrGGBG6uE8B/8E2ptJ8EfEnwR4/8dPf23xOFhe3SaJpNtokGlaxprD7Pd6bFEZFiWNYbXEU3nlntw7yPvZa/USigD4ZT4df8FFbe1/seL4q+B54x8ov5/Bt39s2/3mRNbSAv7hFUn+EDivMvBn7CnxM/Z2t/DWufss+OLO313TPD8Ph3Wx4n0w39lrMMF1c3qTlLWe0ktbhbm8unBjdoysuxoztRl/TOigD5rsfgZrmrfGfwR+0N461WA+JfDPhnVvD97Bp9u0dldNq81hPJJGJJJJI1jexGxSzkhzk8c/SlFFABRRRQB//X/v4ooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA/9D+/iiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD/2Q=="}, "一碗": {"logo": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAoKADAAQAAAABAAAAoAAAAAD/wAARCACgAKADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwABAQEBAQECAQECAwICAgMEAwMDAwQGBAQEBAQGBwYGBgYGBgcHBwcHBwcHCAgICAgICQkJCQkLCwsLCwsLCwsL/9sAQwECAgIDAwMFAwMFCwgGCAsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsL/90ABAAK/9oADAMBAAIRAxEAPwD++jcVba1SIQeM1EG+bDdqkTBOAMAUASgANmp+ajVATzUtABRRRQAUUUUAFFFFABRRRQAUUUUAFJS0UAFFFFABRRRQB//Q/vow74bANTImH9qjUADLdaspjqaAHAYGBT6OlFABRRRQAUUgpaACiiigAooooAKKKKACiiigAooooAKKKKAP/9H++5VyATUydKIxwRUlACUtFFABRRRQAUnNLRQAUUUUAFFFFABRRXm/xf8AjB8L/gD8Mta+Mvxo1208NeFvDts15qOpX0gjgt4U7sT1JJCqoBZmIVQSQKAPSKK/Ir9ib/guF/wT5/4KA/GO8+Bv7OviHUbnWooPtNm+oabNZW+oRDzCTbySD7+2GRhFKI5WRHdUKqxH660AFFFFABRRRQB//9L+/RP51JSdOKWgBBQaWigAoor8m/8Agrh8Uf2o/hv8MPh5p37MkmoJ/wAJN4xg0rxCuhS2sGvT6T9iu7iWDSpb2OW3S9laBRDvUF2/do6O6sAD9E/il8cPgv8AA7Rx4g+NPi7RvCNi2dtxrN/BYxtjrhpnQE+wr4Buv+Cwf7KOqa4mh/CTRfH/AMSA8vlLe+EvBes6npz46tHerarbSoP70crD0JrA/YU+FX/BLH4lyTfE/wDZ5sNN8YeObHamsaj4raXVPGljcr8rR6gdWMmo2koYYMbiNQR8oxiv1tAAGBwBQB+c/wDw8M1W7aP+wv2f/i9fLKcI39gW9oCPUi7vYCg/3gD7Yqz/AMNs/Hu7fZo/7L/xLkwcsbi48OW48v1G7WuT/s9a/RCigD8/of25vHcUPm67+zx8VLDaSHH2LSbrGPT7NqspYem0Gpov+ClP7NOnTtb/ABGtvFvgcxgGWXxL4T1nTbSIEZJe7ls/siKOhYzBfevvuigD8tviX+1B4/8A2mPHuo/Bb9i7xVp3h/wr4aghufGvxOIhvbTTluYknhsdJ8wm1nv3gdZpppd9vZxOhZJJJFQePeN/+CQ/7Iv7UmgWM/xh8d/EbxRq+qWIuoLjVvFtxNMYQrqswsAx0792bhijLaFUdwVwcV4TrN58I9e+G3xf/wCCYviDVvDNt488fePdcbxZFrdxbQCLQPEdw97FqUFtM6fa5E05ra1gji3GK5CGQBEOfrPRP2k/+CdP/BMf4Kab+y18A5LnXY/BNhN9h8HeDkuPFGtRQgtPIZVjaZoFYl3Ml1LDEOfmCgAAH8cn7bX/AAQw+KP/AATa/wCCgvwib9iXxLqviTw9441ZNTtfCulvd2urpd6OhSSSI2smFCrPtW9kkiS1e4y2It2P9Dj4IWfxL074L+EdP+NE0Vz4wg0Wwj1yWAhopNSWBBcshAUFTLuIIUAjsOlfIn7C0vij4+6c/wC398RIo7S5+J+j6dJ4Z0mOUTjRvDLJ9otoXkACtdXTym4uynygmOEFxCHb9C6ACiiigAooooA//9P+/c57Uopg+Uc04HIzQAEnIFLRRQAV8I/8FFkt7H9n3S/GbL+/8NeN/BWpwP8A3Gj16xjc/QxSSKfUE193V8gf8FAvCN943/Yh+K2g6QnmagPC+pXdiMZ/0yzha4tyPcTRoR70AaHx8/Yd/ZX/AGmNctPGXxb8H2tx4m00KLHxDYSS6ZrloEOVEOo2bw3cag/wrKFPcEV5PH+yN+0h8No1b9n74+eIkijyU03xxaW3imyPoDMRaalj3N+x789K+0Phn450r4n/AA38P/ErQm3WPiHTbTU7dvWK7iWVD/3ywrt6APgGLx3/AMFLPBETQ+Jvh54G8eKvIutB1+60WZwOv+iXtncopPYfbSPU96vD9sD4z+H7M3HxG/Z58fWBU7S2lyaNrMZPqotdSMxU9iYQfUCvvCigD8/x/wAFBNHnt0/s/wCEPxVuLputt/wiV1Cy/WSYxwflKah8QftdfF3xb4T1TSfh38EviVp+sz2ssdpdXFlo0IgmdSEkAu9UjiYofmAYlTjkY4r9BqKAPx/0X4M/tPfEL4a2/wAKR8F/BOhaEXd7u++Jl+ninVbu4uNrXN3cWNjCbWaaZ8lz/aCgkAAKgVR5d+1N+wN4W8B/sZeLvCfjDX7nX49atl0HTfDejWVp4a8ODUtfmj0+2b+ztNSA3Gya4VlW8nuVBGcZANfujXwd+1dLL43+P/wJ+BVq2Y7vxJdeLtSTGc2Hhm1d4yfTGo3NgQfUUAfZ3g7wpo3gPwjpXgfw5H5OnaNZwWNrGTnbDboI0Ge+FUCujoooAKKKKACiiigD/9T+/bhuaX6UgxjFOFABSe1LSUAKKz9X0qw13SrrRNUjEtreRPBMh6NHICrD8QSKvgk0tAHwP/wS41vVNa/4J9fCmHWl2XWj6JHokiZ3FDo7vY7ScDLL5GGOBkg198V+OvwR/ao+Ff7DvxA8Z/stftXSXHw4sLnxdrmt+EvEWuotv4c1bT9du5NR8qDUQfs0M9vNcSRPb3LRS4CsgdTkfrf4d8SeHfF+iW3ibwlqFtqmm3iCS3u7SVZ4JUP8SSISrD3BNAG3RRQaACiikJA6mgBa/Pv4XNN8T/8Agop8T/H8jN9h+Gnh/SPBVmuDt+26mBrGoMD0OYX05eOQUOa+jf2hP2lvgv8Ast+Am+Inxp1lNMs5JFt7O3jRri+1C6k4jtrK1iDTXNxIeEihRnPXGATXlX7CPw/8beEvgT/wnHxY006R41+ImqXvjDxBZMS0lpdaq++G0cn+KztFt7Q9v3PFAH2ZRRRQAUUUUAFFFFAH/9X+/bGOlLxS0UAFNPIp1RkkDPSgBy5HWnUnHFAz3oAy9c0LQ/E+j3Ph7xLZwajp95GYri2uY1mhljbqrowKsp7ggivzz8Rf8EvfgBp3iWPxx+zPquv/AAK1lZzcTP8AD+8TTdPvHPX7VpUkc+mT5PJZrXef71fpDRQB+eLfCv8A4KZ+DVmg8H/F/wAG+LYPl8k+KfCU0N2AOu+bTNStoWJ65W1QZ7YqnPP/AMFb7O0H2W2+EWozglTvn1qyRh2cYiuSD6pz/v1+jVFAH5yTN/wVxnkzBH8IbVSpGGfWpyrYGGyFi3DOcrgf7xqhe/B3/gpv8UreXSfHvxZ8J/DuxkQxvN4I0CW71NwwwWS51a4mggYfwn7JKQec+n6VUUAfE/wN/wCCfn7N3wN8YW3xXjstQ8ZePbaAwL4u8X38+u62qsMP5Nxds4tVfndHarDGc4244r7YoooAKKKKACiiigAooooA/9b+/cZIpajDfLzTwe1AB2we9NPApwNJ0wOtACA559aXINLxXyR+0p+3L+y1+yXe6doPxt8VR2Wva0kkml6DYQT6nrV+sQJY22n2cc11KoxgssRUHqRQB9cUV4p+zp+0R8H/ANq/4LeH/wBoP4C6zFr3hXxNbC6sbuIFSRkqySIwDRyxuCkkbgMjqVYAg17XQAfWivgL9vP9qP4ufsaaB4c/aDsNCsNe+FOk3yw/EFsyrq+labdOkSana4Jikhs3YyXkTLvMOXRhsIPq3x4/bg/ZD/Zg8Q+G/Cf7QXxG0Lwlqfi+RY9HtdRu0jlut7rGHVckiLeyr5rYjDMAWyRQB9T0VwPxC+K3wv8AhHpEWv8AxX8SaV4YsJpRDHc6teQ2ULyEEhFeZkUsQCcA54rrtK1XS9d02DWdEuYryzukWWGeBxJFIjDIZWUkMCOhBwaANCiqpvrIXw0wzJ9pZDKItw3lAQC23rgEgZ6ZNcV4O+Kvw4+IOv8AiPwr4K1q11PUvCF8mma1bQSBpbG7khjuFimXqrNDLHIAeqsCKAO/r8r/ABnNb/Gk+IviV8SfE2mWugeGPFt1o1/pmqapc6fY6To+mSNFNK8VrLAZb+62+bC9w+yOKWNo14Jk7P8AZn+OXxS8MftafEb9hz9oG/bV9S0+EeNPBWtSIkcmp+F9QnaOS3lEaqhuNKu/9GdgAXgkt3Yb2Yn7I1X4E/BHXfHsfxU1vwdol54nh2CPV59Pgkvl8vGzE7IZBtwNvzcdsUAedfskWfjO0+DkR8W3ep3dtNqF9Lop1pnfU00d52Nkt08n715PJ2kGX98EKiUmQMT9NUUUAFFFFAH/1/78KUDJoBxTsg+1AB2we1OGG4HSo805SAOtAD8Y5Ffy0/sdftZfsr/8E/tL+J9p+1DZ3mt/tjXPiPVrTXbJLSa/8T+MpHnkl0g6SAjMNLuLZ4FtlTZbWxDLJtZHY/1K5/vVD9ktDdC/8pPP27PM2jftznGeuM84oA/F3/glB/wTAtv2DvhToXxK8aeIdc0fxnrWn3WqeNPD1trMsnhU6zqchuZ5hZyFolmt1K24miKKyRBipJzX0J8Qv+Cw/wDwS9+GHiSTwb4l+OPhS41iJ/Lew0q9GrXSv02mGxE77s8bdua/QfxX4V8MeO/DGo+CPG2nW2raPq9tLZ31jeRLNb3NvOpSSKWNwVdHUlWUggg4Nc38PPhD8JvhHo0Ph34U+F9J8MafbqEittJsobKFFHGFSFEUD2AoA4vxZpvgX9q/9mvV9B0x/tPh34h+Hbq0Rr60ljD2up27R5ltphFKAVf5o3CP2ODX8ff7MF78Cvjj/wAE5NP/AGR/gtfy/GP9qn9ozwxB4V8ba5dS/wBp3XhbRY2NpLNqM+Cmm2enQIWtLL5JJrjYdryM0lf2+VzXhzwZ4P8ABwul8I6TZ6UL6Zrm5+xwJB50znLSPsA3OxOSxyTQB+K//BXDwP8AA/wRN+y78U/2h9O0vV/h14D+IcWleIrnxLBDeadbabrOkX2nJcXv2lWiEYu3td0sgCoxDEjrWz/wSSm+FGrar+0N4D/ZXZbj9nu18XxJ4IutLkZNKWS60+A6zb6TIhH+hw34kaNrc+SssriJsLx+z2u6DoXijR7nw94msoNR0+8jMVxbXUazQyo3VXRwVZT3BBFO0XRNG8N6Tb6D4dtIbCxtEEUFtbRrFFEi9FRFAVQOwAAoA/jZ+HXhH/goZ4U/4KK/Ebxl8P7zWvGU/wCxTpNt4etre/nN3e+PPC/iW6k1VrGWaQbpNQtdMMIgkyTLc20Rf/WHH9AP/BLzwN44Hw/+Iv7TXxO0C+8L638cPHGpeME0nVYTb6jZaT5cGn6XDdxHmKf7DZwyyRHmNpCh5Br9LbfTtPtLqe+tYI4proq08iKFaQqAqliOWIUADPQDFXKAPyd/bH1fT/Cf/BS/9kHWbEqura5e+NfD0oRgJZNNm0Zr6UFfvNGtzZWzE/dVsZ5YV+sVc7qHhDwnq3iLTvF+q6XaXOraQsyWF7LAj3FqtyAswhkILxiQKocKRuAAOcCuioAKKKKACiiigD//0P78Md6KcBngUEAcUAMIzwah4DZqcjtULLg0AOSVAR3qdZVfpVQL3AqQRqBQBa3BulL16VEFOM0/JAoAfRSA5GaWgAooooAKKKKACiiigAooooAKKKKAP//Z"}, "來口": {"logo": "data:image/jpeg;base64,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"}, "好享": {"logo": "data:image/jpeg;base64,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"}, "派不賴": {"logo": "data:image/jpeg;base64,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"}, "甜麵匠": {"logo": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAoKADAAQAAAABAAAAoAAAAAD/wAARCACgAKADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwABAQEBAQECAQECAwICAgMEAwMDAwQGBAQEBAQGBwYGBgYGBgcHBwcHBwcHCAgICAgICQkJCQkLCwsLCwsLCwsL/9sAQwECAgIDAwMFAwMFCwgGCAsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsL/90ABAAK/9oADAMBAAIRAxEAPwD+/iiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD/0P7+KKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/R/v4ooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA/9L+/iiiigAoorE8S6y3hzw5qHiFLO41FrC2luBa2aCS4nMSlvLiUkBpHxtUEjLEDIoA26K/mr8Uf8FnP+CgPjP4+eF/2Z/gf+ynd+GvE/jiyv8AUdBX4iaymlSXFppw3TyyW8MbtFsBHytLuOeM1+kfxv8A27PGv7Ofxh/Zt+BXxM8PabJrnxnvbnTNfks75jBpF1aWIuGMG+MNNG05KKz7DsGevFYqvB3a6eTN5YapGye713XQ/TGivzm+J/7eJ+H/APwUT+F/7EttplldaV8QPDmta1PrLXe2S1m0woI4ljAKsJMkHLA5Ix0NfowTxkVqpJ3t0MpQcbN9RaK/lT/4KN/8Flf2vPCXw78QeB/hR8IfE3w48T+EPFHhu11bVZNQ0bURbwahdK0NtLFFPM0bajCpWIlejclRzX3R4e/4KB/ti/tV/D7xDr37PXhHw/8ABW48H6+2iahqHxRvbe+0+5u7fel1ZR/2Ve+ZDcwOEL+YGUgkDkEjFYmDbir39Dd4Saipu1vX+u5+4lFfzUfsI/8ABRP/AIKbftm27+NdM1r4HWXhq08VXXh9VupdUtr/AFW3spVjkurGLz3OyU7hAJACxHIxX9K9XTqKaujOtRdN8stwoorwj9qL42p+zX+zf47/AGg5NObV18E6Df62bFZPKNx9hheXy95Dbd23G7acdcGrbSV2ZpNuyPd6K/nn+GX/AAUs/wCCwvxi+Huh/FP4d/sbWV7oXiSwt9T066bxvYxia1ukWSJ9rxK67kYHDAEdwDVvwf8A8FHP+CwXxGi1GX4e/sneG9aXSbyXTb1rH4i6Zci2vIMeZBL5YbZKmRuRsMMjIrFYmD2T+5/5HQ8JNbtf+BL/ADP6DaK+bv2VPHf7SfxG+EkPib9qzwHZ/Djxa9zMj6NY6qmsRrbqR5UhuI0RdzjOUGduOvNfSNbJ3VznkrOwUUUUxH//0/7+KKKKACvIPj54M+KXxD+D+u+C/gp4vPgLxTqEAj0/XxZRaibGTcpL/ZpiI5MqGXDHjOeor1+vl/8AbeudYsv2L/i7e+HrmWyv4fBevSW1xA5jlilSxmKOjKQysrAEEEEHkVMtmVD4lY/lt+N37Ff7fdh/wVv+Bvwo8UftU6tqnjPWPCXiW907xavhyxhl0m2twomt47VXMUouMgMznK44ql/wUb/4JtfAj4cftR/sqS/tj+J5fiL4g+I/irUdL8e+MdVlOi/2pYWdqGtUkjgmWG2EClIw8RRnCjcxJrwr4RfsV/8ABLnxd/wTd0P9sD4pfG/V4/jJF8P7jVjayePVS8j1QWjyfZ44Gk89BJKoHkA5bODk16X8R/D3w7+KH7Kn/BMbTv2wLqHxD4Z128uj4hn8SXRaGaC6sRJ/pM8zg7VO0As/YDNeVZOLut7Pdvqtz3FJqUbPa6dopdJPS35HS6r/AME1v+CWn/D5j4GfAf4D6Np+veCNT8La7rmrWlnrtzqUTajprK9ozyi6kdNhGfLDhXH3gRX9onbiv5N/hH8Ev2GPgx/wX8+DugfsF6d4a0/w9L8OPEF5qQ8M3Md1bveF3jHmNHJIA4QDAyDg1/WRXbhYpc1klr09EedjZN8l23p19Wf56H7cP7Nn7W+u+O/jdpP7Kur+LPG2m6X4l0qb4o+IryxKw+IPFg1OM2Mek6ckUjxppKSokjxyFDHH8xC7A3s1v/wTk+NHwO1LwH+zL+3Fo1/qvhrxD8bNDguVk1JdQ8MeJ5dQs9UebU7eJsXlrdyfIl1ESsTHawG7OIP+C4ulftQeFf2mJv2y/wBsDR4/+EVubrVvBHgDwZpHiWWw1mK1toDLba0rWLFnjnuMvcR4LKhVH2nYw+2vAfhGHWP+CZX7PWmfsV+OYP2m/iD8MviFovjnWrCHxDCL6ZkW4N3bxC/lEsEURlWONHUNtBfZksK89U4upPR3X5X7ef8Aw+56bqSVKDurP87d/L/htj+eP4W/Abwt/wAKbk+Ifi34Z6d4a1PS/h3oGs+HNZtrsz3OpXI8Z29hJqrKpBt52jaS1MbZ+RA4+8K/1Eq/z0/gp/wSz/4KR+HbIeAdD/Z01fRZPFmk6bofiHVtS8SWUtss1t4jt9XN7HCZnMUS28CwGCLqwMgySVP+hZXTgIOKd1bbpbv6HHmc1Jqzvq+t+3mz8wPgb/wVT+DHx2/4KDfEP/gnZoHh7XbHxR8PLd7i41K5gT7BcCExCTaVdnQZmXy2kVRIMle2fZf+Cldn/aH/AATw+Odp/f8AAfiH9LGY19hW3h3w/Zazc+I7Oxt4tQvESO4ukiVZpUj+6ruBuYL2BPHavmT9vi2S8/YX+M9rJ91/AviIH/wAnrsalySUnfc4Yyj7SLirbH4Eftd/Fz4wfDT/AINsPhH4q+B2v32ganf+HvA+lTz6ZKLa8ms75ILeaCKcgmFpQwXzF5A9s1w37PX7Z37W/wDwTw1TwX/wTz+Cn7EMPhvWvFFpf6xpemt42tJ7rVTYopvLu4uvIKPOQAWMjgngINoAHkWuftGfskftLf8ABG39m79k+0+NvgLw5rWjXHgm48V2uta1Fa3Fnp+jssl0qxnJM6lFxGcZ55r7i/aR/bT/AGF/iB/wU8/Zv/ap8E/HHwDceGfAOn+LdP8AEM76/aRvbpqdoiWpWNpN0m+UFfkB29WwK4Oa7UoztpFdPnuenaycJQvrJ9e2mz7/APAP6IfhZ4i8aeLvhtoXij4j6AfCmv6hYwXGoaM1yl4bC5kQNJAZ4gEl8tiV3qMNjIrva8a+B37RPwI/aY8JTePf2e/F+k+NNFt7l7OW90e6ju4UuIwrNGzRkgOFZSVPOCD0Ney16ad1ozx5Jp2asFFFFMR//9T+/iiiigArL1vRNI8S6LeeHPEFtHeWGoQSW1zbzKHjlhlUq6Mp4KspIIPUGtSigD8u9J/4Io/8En9EYPY/ATwixHTzrLz/AP0YWr6X+K37C/7Hnxx+F3h/4KfFr4baBr3hPwmqJoulXNmhtrBY4/KUW6gDywE+XC4GKw/2mfiN8XtK8feCfhR8Eb+10/V/Ekt200t3CJo1gt492SCCRjnoMk4Fd98HPiR46vvEGrfCb4spaN4m0KCC6N1Ybltbu3uM7XVX5R1ZSrqeOhHB4+bpcQYOWYVMuVKScZKHNyrkc3BVORNO9+R31SXS9z3KmVYpYSGNdRO6cuW751FScOazVrcyto2+trHkH7P3/BMr9gf9lT4jD4t/s7fCzQ/CXiRbaWzW/sIWSVYJseYoyxA3bRkgA446V91V+cv7Kfxy+Nvxu8caj4k8TajbweHtJNzBqFmtvHHFBcbyIUilyZHxGNzsx284HavPf2g/2oPEHhL9pHU/BX/Cf/8ACI6Bp+l20yeXpyaiZ7qT59gGMruRgSS2MD3rw6niJldHKqWbezkqNSfJG/s4Xdm+a8pxio+6170k7pq19D1I8HY+rmFTL+dOrCPNK3PKyula0YuTeq2TVne9j2H4c/8ABNn9mnwB+1j4k/ba1OLU/FnxF8QSym31HxDetfro9vMMNbabEwCW0OMqAoLhSV3YJB8/+O//AARn/wCCZP7RniObxp8R/hFo8WuXB3SajpHm6RdO56sz2LwbmPdmBJr7n+Cni7xH47+Fmj+LvFMUMV9fQeY32dt0TqSdrrycb1w23J2k4ycZr8vNe/a/8b6d8WvGtm3j9NPGk6xJa6NosmmpcRXgjJTa9wAnlIWGCxbIznNdme8Y5ZleGwuIxMW4137vwR+zzXfPKK20sm5NtJJs58p4dx+Pr16VCdpUlr8T+1y2XJGXXrokrttIoaF/wQH/AOCdXh3XLDXtNsPFivp1xHcRRN4s1cxFomDKGX7TyuQOOK/aYDAxX5wftjfG/wCL+g6N4d8IfCu6TRfEV5Y3GsanteN/ItrWEuyBpAQdzBgpCjdtxxmqHxA/bUuPCv7P3w4+Jun3kUt3rl1ax6rtjWUhIUzdrtyNr56dMZHaubE+IGT4PE4vDVlKHsIxnKVkou/Kmo63bjzx5k0rc1jalwlmWLoYevTal7WTjFXbatfV6WSlyy5bN3sfpdVHVNL0zXNMudF1q2ivLO8ieCeCdBJFLFICrI6sCGVgSCCMEHBr83PHP7QX7Qlp8F9e/aTK2/hzRHtIk0LTJY0ubmVriVFjuZmztUFSSEGeDz2qLwR8bvind+APEfjV/il4f1+/0fRnvWsLeyUxW8mAQzyIVYkcqFHBYjPu34hZf9YWGVKpdw9om+SN4e9aVpzjLXkk0uXmtq0kyVwfjPYuu6kLKXJpzS9/3bq8YyjpzJN81r6JtntS/wDBOf8A4J/INq/BDwGAP+pesP8A4zUy/wDBO79gROV+CXgT/wAJ6w/+M18z+Af2mfjlqvh3UINA8R6d4x1u28OjXbiBLJYhYzo0bm1LxMFlLxF14AKOBz2r6B8B/Hvxj+0J8TtHk+DcgtfB+mWy3Os3U8QY3Es6ZW3jzyGQ53MCMEHrjBrL+O8rxnso0YS9pUaUY2i27tqVnGTj7iXNU973Fo/e90MZwtmGG53UmuWF7yvJJWV1o0pe/tDT3nqvd1Ppj4Y/CD4T/BTw8/hH4OeGNJ8J6VJM1w1no9nDYwNM4AZzHCqKWIABYjJAHpXotFFfdJHyjd9WFFFFAj//1f7+KKKKACiiigD4K/aX+Ff7Qeq/Gvwz8WfgQlpJc6bp1zYM12UC27TtzIA7DdlSRwDjHQ5rzTxP+zh8ffB3wr1jXodTm8V+MfFV5ajxA1pItvK2mx5EkFozbQpIwpOF+XhQO/6gUV8PjeAsBicRicTKrVUqt3ZT92EpQUHOEbW5nFWvJS0bSsmfU4bi3F0aNCgqcHGnZax1lFSc1GUt+VSd7K2tm7tH5Ia1+yP8SLv4g2mv/Djw7HoPgvWzaR654ek1AQ+dBCQ2JBECB7qrMSQQTgnL3+BX7UNr8bPHF94M8N6Cllr96i2msassc62lpbrsiEEPzEfIQMFCMr6V+tlFedLwvyvm5qdWpB8/P7rhGz5ZRajaHuxfPJ2ja0pOUbNu/ZHjvH8vLOnCS5eT3lJ3V4yTfve81yxV5Xukk7pI8U+B/wAKLv4M/DlfB7ak+p3JkluXlkG2MTTHcwRAcIm7J2jAyTgDOK/NX4T/ALNn7WM3h++8A6po+g6Ba6je3F1f63eRxXl/MtwfmWIfPtGOmQpGeoNfsrRXr5pwPgMasJBznCFCMoxjCVrxly3Um05fZWsZRlvrqefgOKcXhfrElGEpVWpNyjezjzWaSaj9p6NNbaaH5vfD79hmGb4g634i+M8v9uWdlBb6doCyyeYBaQx7QZVbJyDgKCT0JOcg1yvwK/ZZ1DxL4L+HsPitI4rLwbqWvJqVhdR/NcedI8SYGMNjH3s424K1+pdFclLw4yWnUhOFLRczd9XJyqU6q5pbtRlTikndcvu7G9TjTNJwlGVTV8qXaKUJ03ZbJtTbbX2tdz8tL/4JftBaZ8NdW/Z+0PQ7bXdF0TXrS60ObU7gJDNpu5pvJkAO5hE4VSOCQ3oK6XxR8E/2s/GvwX174f6zH4V0yPUVtkhsNGieAbVmRpN8h+XGxSNoU7s9R3/Sail/xDzA8sqbr1eRwdKykklTfMlHSKbUFJqPM3ole7G+McVzRmqVPmU1O/K23Nct5ayaTk43lZLVu1j85fA/gvXv2Vfijqvw/wBC0Rb3wl41aSTSbqCHc1nfFD/oty6jd5LHPlsxIXt1bHtv7Ffw71D4bfs9aPpOvae2mapdPPd3lu67XSSWRiqkHkYQKAD0Ar6tor0cp4Rw2X4qFejN8lNVFThZWhGq4Skk97Jw93tGXLslbjzDiKtjKEqVSK5puDnK7vNwUoptbXal73dq+7YUUUV9afPBRRRQB//W/v4ooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA/9f+/iiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD/0P7+KKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/Z"}, "辣三": {"logo": "data:image/jpeg;base64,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"}, "醜醜": {"logo": "data:image/jpeg;base64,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"}, "雙日": {"logo": "data:image/jpeg;base64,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"}};
function allBrands(){var m={};items.forEach(function(it){if(it.brand)m[it.brand]=(m[it.brand]||0)+1});eaten.forEach(function(e){if(e.b&&!(e.b in m))m[e.b]=0});Object.keys(BRANDS).forEach(function(b){if(!(b in m))m[b]=0});return Object.keys(m).sort(function(a,b){return m[b]-m[a]})}
function brandsHTML(){
  var h='<div class="drawer-scrim" data-act="brands"></div><aside class="drawer" aria-label="品牌設定"><div class="panel"><div class="drawer-h"><h2><span class="e" aria-hidden="true">🏷️</span> 品牌 logo</h2><button type="button" class="icon-x" data-act="brands" aria-label="關閉">✕</button></div>'+
    '<p class="note">填 IG 帳號會自動抓頭貼；抓不到時點「IG ↗」打開她的頁面，長按頭貼存下來再按「上傳」。都沒有就用彩色字母。</p><div class="brl">';
  allBrands().forEach(function(b){var x=BRANDS[b]||{},s=brandLogoSrc(b);
    h+='<div class="brr"><span class="br-av" style="--h:'+brandHue(b)+'">'+(s?'<img src="'+esc(s)+'" alt="" onerror="this.replaceWith(document.createTextNode(\''+esc(Array.from(b)[0])+'\'))">':esc(Array.from(b)[0]))+'</span><div class="br-m"><b>'+esc(b)+'</b>'+
      '<div class="br-in"><span class="at">@</span><input data-brig="'+esc(b)+'" value="'+esc(igHandle(x.ig))+'" placeholder="IG 帳號" autocapitalize="off" aria-label="'+esc(b)+' IG 帳號">'+(igHandle(x.ig)?'<a class="br-go" href="https://www.instagram.com/'+esc(igHandle(x.ig))+'/" target="_blank" rel="noopener">IG ↗</a>':'')+'</div>'+
      '<input data-brurl="'+esc(b)+'" value="'+esc(x.url||'')+'" placeholder="官網網址（選填）" inputmode="url" aria-label="'+esc(b)+' 官網網址"></div>'+
      '<label class="mini br-up">上傳<input type="file" accept="image/*" data-brfile="'+esc(b)+'" hidden></label>'+(s?'<button type="button" class="mini" data-brclr="'+esc(b)+'" aria-label="清除 '+esc(b)+' 的 logo">清除</button>':'')+'</div>'});
  return h+'</div></div></aside>'}
/* --- custom sources: rename / delete --- */
var BUILTIN_SRC={shop:1,resale:1,group:1};
srcButtons=function(attr,cur){return Object.keys(SOURCE).filter(function(k){return k}).map(function(k){
  var btn='<button type="button" '+attr+'="'+k+'" aria-pressed="'+(cur===k)+'"><span class="e" aria-hidden="true">'+SOURCE[k].emoji+'</span> '+esc(SOURCE[k].label)+'</button>';
  if(BUILTIN_SRC[k])return btn;
  if(srcEdit===k){var n=Object.keys(ORDERS).filter(function(o){return ORDERS[o].source===k}).length;
    return '<span class="src-ed"><input data-srcname="'+k+'" value="'+esc(SOURCE[k].label)+'" aria-label="來源名稱"><button type="button" class="mini'+(srcDelArm===k?' danger':'')+'" data-srcdel="'+k+'">'+(srcDelArm===k?(n?'確定刪？'+n+' 筆會變未填':'確定刪除'):'🗑 刪除')+'</button><button type="button" class="mini" data-srcok>完成</button></span>'}
  return '<span class="src-c">'+btn+'<button type="button" class="src-pen" data-srcedit="'+k+'" aria-label="修改或刪除「'+esc(SOURCE[k].label)+'」">✎</button></span>'}).join('')};
/* --- priced receipt that also becomes an image --- */
fsum=function(){var q=0,p=0,miss=0;form.rows.forEach(function(r){if(!r.name)return;q+=+r.qty||0;if(r.price!==''&&r.price!=null)p+=(+r.price||0)*(+r.qty||0);else miss++});var fee=+form.fee||0;
  return '<span>共 '+fmt(q)+' 顆</span><span class="fs-r">'+(fee?'<small>小計 '+money(p)+' ＋ 運費 '+money(fee)+'</small>':'')+'<b>'+(p||fee?money(p+fee):'NT$ —')+'</b>'+(miss&&p?'<small class="miss">'+miss+' 項沒填單價</small>':'')+'</span>'};
function rcptLines(rows,o){var L=[],sub=0,miss=0,q=0;rows.forEach(function(r){var pr=+r.price||0,amt=pr*(+r.qty||0);q+=+r.qty||0;if(pr)sub+=amt;else miss++;L.push({t:'item',a:(r.brand?r.brand+' ':'')+r.name,b:''});L.push({t:'sub',a:'  x'+fmt(+r.qty)+(pr?' @'+pr:''),b:pr?Math.round(amt).toLocaleString():'—'})});
  var fee=o&&+o.fee||0;sub=Math.round(sub);return {L:L,sub:sub,fee:fee,tot:sub+fee,miss:miss,q:Math.round(q*10)/10}}
var RC_BAGEL_D='M2 11a10 6.2 0 1 0 20 0a10 6.2 0 1 0 -20 0M2 11v2.4c0 3.5 4.5 6.3 10 6.3s10-2.8 10-6.3V11M8.4 10.8a3.6 1.8 0 1 0 7.2 0a3.6 1.8 0 1 0 -7.2 0M5 8.4c1.5-1.4 3.6-2.2 5.8-2.4M6.4 11.6l.8.4M17 11.3l.8-.5M14.6 6.9l.9.2';
var RC_BAGEL_SVG='<svg class="rc-bagel" viewBox="0 0 24 24" aria-hidden="true"><path d="'+RC_BAGEL_D+'"/></svg>';
var RC_TEX=new Image();RC_TEX.src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27400%27 height=%27900%27 viewBox=%270 0 400 900%27 preserveAspectRatio=%27none%27%3E%3Cdefs%3E%3Cfilter id=%27f%27 x=%270%27 y=%270%27 width=%27100%25%27 height=%27100%25%27 color-interpolation-filters=%27sRGB%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.006 0.011%27 numOctaves=%274%27 seed=%2723%27 result=%27n%27/%3E%3CfeDiffuseLighting in=%27n%27 surfaceScale=%272.4%27 lighting-color=%27%23fff%27 result=%27l%27%3E%3CfeDistantLight azimuth=%27230%27 elevation=%2764%27/%3E%3C/feDiffuseLighting%3E%3CfeComponentTransfer%3E%3CfeFuncR type=%27linear%27 slope=%270.36%27 intercept=%270.655%27/%3E%3CfeFuncG type=%27linear%27 slope=%270.36%27 intercept=%270.65%27/%3E%3CfeFuncB type=%27linear%27 slope=%270.36%27 intercept=%270.64%27/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3ClinearGradient id=%27g%27 x1=%270%27 y1=%270%27 x2=%270%27 y2=%271%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.42%27 stop-color=%27%23000%27 stop-opacity=%27.025%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.06%27/%3E%3Cstop offset=%27.53%27 stop-color=%27%23000%27 stop-opacity=%27.01%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3ClinearGradient id=%27h%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23fff%27 stop-opacity=%27.55%27/%3E%3Cstop offset=%27.35%27 stop-color=%27%23fff%27 stop-opacity=%271%27/%3E%3Cstop offset=%27.7%27 stop-color=%27%23fff%27 stop-opacity=%27.7%27/%3E%3Cstop offset=%271%27 stop-color=%27%23fff%27 stop-opacity=%27.95%27/%3E%3C/linearGradient%3E%3Cmask id=%27m%27%3E%3Crect width=%27400%27 height=%27900%27 fill=%27url%28%23h%29%27/%3E%3C/mask%3E%3ClinearGradient id=%27d%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.06%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3ClinearGradient id=%27v%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3Cstop offset=%27.45%27 stop-color=%27%23000%27 stop-opacity=%27.012%27/%3E%3Cstop offset=%27.5%27 stop-color=%27%23000%27 stop-opacity=%27.03%27/%3E%3Cstop offset=%27.54%27 stop-color=%27%23000%27 stop-opacity=%27.004%27/%3E%3Cstop offset=%271%27 stop-color=%27%23000%27 stop-opacity=%270%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%27400%27 height=%27900%27 filter=%27url%28%23f%29%27/%3E%3Cg mask=%27url%28%23m%29%27%3E%3Crect x=%27-30%27 y=%27306%27 width=%27460%27 height=%2736%27 fill=%27url%28%23g%29%27 transform=%27rotate%28-0.9 200 324%29%27/%3E%3Crect x=%27-30%27 y=%27602%27 width=%27460%27 height=%2740%27 fill=%27url%28%23g%29%27 transform=%27rotate%280.7 200 622%29%27/%3E%3Crect x=%27183%27 y=%27-20%27 width=%2734%27 height=%27940%27 fill=%27url%28%23v%29%27 transform=%27rotate%280.4 200 450%29%27/%3E%3C/g%3E%3Crect x=%27250%27 y=%27-40%27 width=%2716%27 height=%27300%27 fill=%27url%28%23d%29%27 transform=%27rotate%2838 258 110%29%27/%3E%3C/svg%3E";
function rcCrease(cv){if(!RC_TEX.complete||!RC_TEX.naturalWidth)return cv;var x=cv.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.drawImage(RC_TEX,0,0,cv.width,cv.height);x.globalCompositeOperation='destination-out';var z=cv.width/26,hz=z*.55;x.beginPath();for(var i=0;i<26;i++){x.moveTo(i*z,0);x.lineTo(i*z+z/2,hz);x.lineTo(i*z+z,0);x.moveTo(i*z,cv.height);x.lineTo(i*z+z/2,cv.height-hz);x.lineTo(i*z+z,cv.height)}x.fill();x.restore();return cv}
function rcBars(seed){var h=0,str=String(seed||'0');for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;var b=[[2,1],[1,1]],k=h||7;for(var j=0;j<34;j++){k=(k*1103515245+12345)>>>0;b.push([1+(k>>>8)%3,1+(k>>>16)%2])}b.push([1,1],[2,1]);return b}
function rcBarsHTML(no){var x=0,r='';rcBars(no).forEach(function(p){r+='<rect x="'+x+'" y="0" width="'+p[0]+'" height="30"/>';x+=p[0]+p[1]});return '<div class="rc-bars"><svg viewBox="0 0 '+x+' 30" preserveAspectRatio="none" aria-hidden="true">'+r+'</svg><span>No. '+no+'</span></div>'}
var RC_TAPE_HTML='<span class="rc-tape" aria-hidden="true">'+[0,1,2,3].map(function(){return '<svg viewBox="0 0 24 24"><path d="'+RC_BAGEL_D+'"/></svg>'}).join('')+'</span>';
function rcTapePNG(x,W,y0){x.save();x.translate(W/2,y0);x.rotate(-0.035);x.fillStyle='rgba(226,219,201,.9)';x.beginPath();var w=168,h=34;x.moveTo(-w/2,-h/2);for(var i=0;i<=6;i++)x.lineTo(w/2+(i%2?3:-2),-h/2+i*h/6);x.lineTo(-w/2,h/2);for(i=6;i>=0;i--)x.lineTo(-w/2+(i%2?-3:2),-h/2+i*h/6);x.closePath();x.fill();
  x.strokeStyle='rgba(40,34,28,.75)';x.lineWidth=1.3;x.lineCap='round';x.lineJoin='round';for(var k=0;k<4;k++){x.save();x.translate(-w/2+16+k*38,-13);x.scale(26/24,26/24);x.stroke(new Path2D(RC_BAGEL_D));x.restore()}x.restore()}
function rcBarsPNG(x,W,y,no){var B=rcBars(no),tw=0;B.forEach(function(p){tw+=p[0]+p[1]});var sc=170/tw,cx=W/2-85;x.save();x.fillStyle='#111';B.forEach(function(p){x.fillRect(cx,y,p[0]*sc,40);cx+=(p[0]+p[1])*sc});x.restore();x.font='12px ui-monospace,"SF Mono",Menlo,monospace';x.textAlign='center';x.fillStyle='#555';x.fillText('No. '+no,W/2,y+56);x.fillStyle='#111';return y+76}
function rcVis(el){if(!el)return null;var r=el.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(el).display!=='none'&&r.bottom>0&&r.top<innerHeight?r:null}
function rcFile(btn,p,st,done){if(btn.dataset.busy)return;btn.dataset.busy=1;btn.classList.add('rc-pop');btn.innerHTML='<span class="e" aria-hidden="true">🥯</span> 收好囉！';
  var br=btn.getBoundingClientRect(),E=['🥯','✨','🧾','✨','🥯','💛','✨'];E.forEach(function(e,i){var sp=document.createElement('span');sp.className='rc-spark';sp.textContent=e;var an=-Math.PI*(.1+.8*i/(E.length-1)),r=46+Math.random()*26;sp.style.left=(br.left+br.width/2)+'px';sp.style.top=(br.top+br.height/2)+'px';sp.style.setProperty('--dx',Math.cos(an)*r*1.4+'px');sp.style.setProperty('--dy',Math.sin(an)*r+'px');sp.style.setProperty('--r',(Math.random()*80-40)+'deg');document.body.appendChild(sp);setTimeout(function(){sp.remove()},700)});
  setTimeout(function(){var tg=rcVis(document.getElementById('ico-'+st))||rcVis(document.querySelector('[data-mtab="'+st+'"]'))||rcVis(document.querySelector('.col.st-'+st));
    p.querySelectorAll('.rc-save,.btn').forEach(function(x){x.style.transition='opacity .15s';x.style.opacity='0'});
    var a=p.getBoundingClientRect(),dx=tg?tg.left+tg.width/2-(a.left+a.width/2):0,dy=tg?tg.top+tg.height/2-(a.top+a.height/2):-innerHeight*.6;p.style.transition='none';
    var an=p.animate([{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},{transform:'translate(0,-10px) scale(.6,.2) rotate(-3deg)',opacity:1,offset:.28},{transform:'translate('+dx*.55+'px,'+(dy*.55-110)+'px) scale(.24,.1) rotate(10deg)',opacity:1,offset:.66},{transform:'translate('+dx+'px,'+dy+'px) scale(.05) rotate(22deg)',opacity:.3}],{duration:840,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
    an.onfinish=done},360)}
function rcLand(st){var ic=document.getElementById('ico-'+st),tb=document.querySelector('[data-mtab="'+st+'"]');[ic,tb].forEach(function(el){if(!el)return;el.classList.remove('rc-land');void el.offsetWidth;el.classList.add('rc-land');setTimeout(function(){el.classList.remove('rc-land')},800)});
  var at=rcVis(ic)||rcVis(tb);if(at){var pl=document.createElement('span');pl.className='rc-plus';pl.textContent='🧾 +1';pl.style.left=(at.left+at.width/2)+'px';pl.style.top=at.top+'px';document.body.appendChild(pl);setTimeout(function(){pl.remove()},1000)}
  var col=document.querySelector('.col.st-'+st);if(col){col.classList.add('rc-glow');setTimeout(function(){col.classList.remove('rc-glow')},900)}}
function rcptPNG(head,R,foot){var W=340,lh=26,n=head.length+R.L.length+foot.length+10,c=document.createElement('canvas'),s=2;c.width=W*s;c.height=(n*lh+220)*s;var x=c.getContext('2d');x.scale(s,s);
  x.fillStyle='#fff';x.fillRect(0,0,W,c.height/s);x.fillStyle='#111';var y=60,mono='15px ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  x.textAlign='center';x.font='800 28px -apple-system,"PingFang TC","Noto Sans TC",sans-serif';var _tw=x.measureText("Wen's Bagel").width,_l=W/2-(_tw+40)/2;x.save();x.translate(_l,y-27);x.scale(32/24,32/24);x.lineWidth=1.6;x.lineCap="round";x.lineJoin="round";x.strokeStyle="#111";x.stroke(new Path2D(RC_BAGEL_D));x.restore();x.textAlign="left";x.fillText("Wen's Bagel",_l+40,y);x.textAlign="center";y+=lh+4;x.font=mono;head.forEach(function(t){x.fillText(t,W/2,y);y+=lh});
  var hr=function(){x.save();x.setLineDash([4,4]);x.strokeStyle='#8b847a';x.beginPath();x.moveTo(24,y-lh/2+4);x.lineTo(W-24,y-lh/2+4);x.stroke();x.restore();y+=lh*.6};
  var ln=function(a,b,bold){x.font=(bold?'700 ':'')+mono;x.textAlign='left';x.fillText(a,24,y);x.textAlign='right';x.fillText(b,W-24,y);y+=lh};
  hr();R.L.forEach(function(l){ln(l.a,l.b)});hr();ln('BAGELS',String(R.q));if(R.sub||R.fee){ln('小計',R.sub?'NT$'+R.sub.toLocaleString():'—');if(R.fee)ln('運費','NT$'+R.fee.toLocaleString());hr();ln('總計','NT$'+R.tot.toLocaleString(),1)}
  hr();x.textAlign='center';x.font=mono;foot.forEach(function(t,fi){if(fi===1){var _no=(/No\. (\d+)/.exec(head[0])||[])[1]||'0';y=rcBarsPNG(x,W,y-8,_no)}x.fillText(t,W/2,y);y+=lh});
  var out=document.createElement('canvas');out.width=c.width;out.height=Math.ceil((y+20)*s);out.getContext('2d').drawImage(c,0,0);var pc=rcCrease(out),TP=20*s,fin=document.createElement('canvas');fin.width=pc.width;fin.height=pc.height+TP;var g2=fin.getContext('2d');g2.drawImage(pc,0,TP);g2.scale(s,s);rcTapePNG(g2,W,TP/s+4);return fin}
printReceipt=function(rows,o,status,opt){
  opt=opt||{};
  var R=rcptLines(rows,o),f=(o&&rows.length)?fitOf(o):null,st=status==='shipping'?'shipping':status==='fridge'?'fridge':'making';
  var src=o?(o.source?srcLabel(o.source):''):srcLabel(pasteSrc.source),seller=o?o.seller:pasteSrc.seller;
  var d=new Date(),tm=d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()+' · '+pad(d.getHours())+':'+pad(d.getMinutes());
  var m=o&&/^o(\d+)$/.exec(o.id||''),no=('000'+(m?m[1]:Object.keys(ORDERS).length)).slice(-4);
  var whoT=[src,seller].filter(Boolean).join(' · '),who=esc(whoT);
  var ln=function(a,b,cls){return '<div class="ln'+(cls?' '+cls:'')+'"><span>'+a+'</span><span>'+b+'</span></div>'};
  var body=rows.length?
    R.L.map(function(l){return l.t==='item'?'<div class="ln it"><span>'+esc(l.a)+'</span></div>':ln(esc(l.a),esc(l.b),'sub')}).join('')+
      '<hr>'+ln('BAGELS',R.q,'tot')+(R.sub||R.fee?ln('小計',R.sub?money(R.sub):'—')+(R.fee?ln('運費',money(R.fee)):'')+'<hr>'+ln('總計',money(R.tot),'grand')+(R.miss?'<div class="c miss">'+R.miss+' 項沒填單價，沒算進去</div>':''):'')+
      '':
    ln('訂單',esc(o?o.id:''))+ln('階段',stage(st).label)+'<hr><div class="c">還沒有品項<br>把卡片拖進來就會加入</div>';
  var fname=isoD(TODAY)+'_'+(seller||(rows[0]&&rows[0].brand)||src||'進貨單').replace(/[\\/:*?"<>| ]+/g,'')+(o&&o.id?'_'+o.id:'')+'.png';
  fxOpen('<div class="fx-scrim"></div><div class="printer"><div class="printer-slot"></div><div class="paper-clip"><div class="paper">'+RC_TAPE_HTML+'<div class="rbrand">'+RC_BAGEL_SVG+'Wen\'s Bagel</div><div class="c">bagel shop · No. '+no+'</div><div class="c">'+tm+'</div>'+(who?'<div class="c">'+who+'</div>':'')+'<hr>'+
    body+'<hr><div class="bye">好好吃，不要再買了 =^.^=</div>'+rcBarsHTML(no)+'<div class="c">wens.desk</div></div></div>'+
    (rows.length?'<div class="rc-save" role="status"><span class="rc-st">☁️ 正在存圖片…</span>'+(document.documentElement.classList.contains('phone')?'<button type="button" class="mini" data-fx="phone">📲 存到手機</button>':'<button type="button" class="mini" data-fx="phone">💾 下載圖片</button>')+'</div>':'')+
    '<button type="button" class="btn primary" data-fx="filed">收進'+stage(st).label+'</button></div>');
  if(rows.length){var cv=rcptPNG(['bagel shop · No. '+no,tm].concat(whoT?[whoT]:[]),R,['好好吃，不要再買了 =^.^=','wens.desk']);
    /* mockup: the live page sends this PNG to the Drive folder through Apps Script */
    var rcSt=function(h){var s=fx&&fx.querySelector('.rc-st');if(s)s.innerHTML=h};
    if(window.google&&google.script&&google.script.run)google.script.run.withSuccessHandler(function(){rcSt('☁️ 已存到雲端硬碟「Wen\'s 工作台 · 進貨單」<small>'+esc(fname)+'</small>')}).withFailureHandler(function(e){rcSt('⚠️ 雲端沒存成功，先按右邊存到手機<small>'+esc(String(e&&e.message||e))+'</small>')}).saveReceipt(cv.toDataURL('image/png'),fname);
    else rcSt('本機預覽不會存到雲端硬碟');
    fx.querySelector('[data-fx="phone"]').addEventListener('click',function(){cv.toBlob(function(bl){var file=new File([bl],fname,{type:'image/png'});
      var ph=document.documentElement.classList.contains('phone');
      if(ph&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:fname}).catch(function(){})}
      else{if(!ph){try{var u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}catch(e){}}
      var ov=document.createElement('div');ov.className='rc-ov';ov.innerHTML='<div class="rc-ov-b"><img src="'+cv.toDataURL('image/png')+'" alt="進貨單圖片" draggable="true"><p>'+(ph?'長按圖片把它存起來':'已下載到「下載」資料夾<br>沒看到的話：在圖片上按右鍵 →「另存圖片」，或直接把圖片拖到桌面')+'</p><button type="button" class="btn">關閉</button></div>';ov.addEventListener('click',function(ev){if(ev.target===ov||ev.target.closest('button'))ov.remove()});document.body.appendChild(ov)}},'image/png')})}
  fx.querySelector('[data-fx="filed"]').addEventListener('click',function(){
    rcFile(this,fx.querySelector('.printer'),st,function(){fxClose();mTab=st;render();rcLand(st);toast(opt.msg||'進貨單收好了',true);if(opt.after)opt.after()});
  });
};
/* --- hover info on bagels in the freezer (and a little wiggle) --- */
var tipEl=null,tipBody=null;
function bkTipHTML(it){var c=cat(it.cat),o=it.order&&ORDERS[it.order],days=it.added?Math.round((TODAY-parseD(it.added))/864e5):null;
  var last=eaten.filter(function(e){return e.n===it.name&&e.b===it.brand&&(e.r||e.note)})[0];
  var rows=[['剩下',fmt(it.qty)+' '+c.unit],['種類',c.label],['放在',(it.home||'—')+(days!=null?' · '+(days?'第 '+days+' 天':'今天放的'):'')]];
  if(o)rows.push(['來源',(srcLabel(o.source)||'—')+(o.seller?' · '+o.seller:'')]);
  if(+it.price)rows.push(['單價',money(+it.price)]);
  return '<div class="tp-h"><img src="'+catImg(it.cat)+'" alt=""><div><b>'+esc(it.name)+'</b>'+brandChip(it.brand,1)+'</div></div>'+
    rows.map(function(r){return '<div class="tp-r"><span>'+r[0]+'</span><span>'+esc(r[1])+'</span></div>'}).join('')+
    (bkOld(it)?'<div class="tp-warn">放超過 3 週了，早點吃 😬</div>':'')+
    (last?'<div class="tp-n">上次吃：'+(last.r?'★'+fmt(+last.r)+' ':'')+(last.note?'「'+esc(last.note)+'」':'')+'</div>':'')}
function tipHide(){if(tipEl){tipEl.remove();tipEl=null}tipBody=null}
document.addEventListener('pointermove',function(e){
  if(e.pointerType!=='mouse'||bp||bd||od||!BK.cv||e.target!==BK.cv){if(tipEl||tipBody)tipHide();return}
  var hit=Matter.Query.point(bkBodies(),bkPt(e))[0],it=hit&&byId(hit.iid);BK.cv.style.cursor=it?'grab':'default';if(!it){tipHide();return}
  var pp=bkPt(e);BK.mx=pp.x;BK.my=pp.y;if(hit!==tipBody){tipHide();tipBody=hit;hit.av=(hit.av||0)+.06;tipEl=document.createElement('div');tipEl.className='bk-tip';tipEl.innerHTML=bkTipHTML(it);document.body.appendChild(tipEl)}
  var w=tipEl.offsetWidth,h=tipEl.offsetHeight,x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-16;if(y+h>innerHeight-8)y=e.clientY-h-16;tipEl.style.transform='translate('+x+'px,'+y+'px)'});
document.addEventListener('pointerdown',tipHide,true);
document.addEventListener('mouseout',function(e){if(e.target===BK.cv)tipHide()});
/* --- clicks / inputs for v3 --- */
document.addEventListener('click',function(e){var t;
  if(t=e.target.closest('[data-act="brands"]')){e.stopPropagation();showBrands=!showBrands;render();return}
  if(t=e.target.closest('[data-brclr]')){var b=t.dataset.brclr;snap('清除 logo '+b);delete BRANDS[b];render();return}
  if(t=e.target.closest('[data-srcedit]')){e.preventDefault();e.stopPropagation();srcEdit=t.dataset.srcedit;srcDelArm=null;render();var i=document.querySelector('[data-srcname]');if(i){i.focus();i.select()}return}
  if(e.target.closest('[data-srcok]')){e.stopPropagation();srcEdit=null;srcDelArm=null;render();return}
  if(t=e.target.closest('[data-srcdel]')){e.stopPropagation();var k=t.dataset.srcdel;if(srcDelArm!==k){srcDelArm=k;render();return}
    snap('刪除來源 '+SOURCE[k].label);var nm=SOURCE[k].label;Object.keys(ORDERS).forEach(function(o){if(ORDERS[o].source===k)ORDERS[o].source=''});if(form.source===k)form.source='shop';if(pasteSrc.source===k)pasteSrc.source='shop';
    delete SOURCE[k];srcEdit=null;srcDelArm=null;render();toast('🗑 刪掉來源「'+nm+'」',true);return}
  if(t=e.target.closest('[data-odel]')){e.stopPropagation();var id=t.dataset.odel,its=items.filter(function(x){return x.order&&mgRoot(x.order)===id&&(x.status==='making'||x.status==='shipping')});
    if(its.length&&odelArm!==id){odelArm=id;render();return}
    snap('刪掉訂單 '+id);items=items.filter(function(x){return its.indexOf(x)<0});mgKids(id).forEach(function(c){delete ORDERS[c]});delete ORDERS[id];oedit=null;odelArm=null;oSel={};render();toast('🗑 刪掉這筆訂單'+(its.length?'（連同 '+its.length+' 項）':''),true);return}
},true);
document.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.f2==='fee'){form.fee=t.value;var s=document.getElementById('fsum');if(s)s.innerHTML=fsum()}});
document.addEventListener('change',function(e){var t=e.target;
  if(t.dataset&&t.dataset.srcname){var v=t.value.trim();if(v&&SOURCE[t.dataset.srcname]){snap('改來源名稱');SOURCE[t.dataset.srcname].label=v}return}
  if(t.dataset&&t.dataset.brig!=null){var bg=t.dataset.brig;snap('品牌 IG '+bg);BRANDS[bg]=Object.assign({},BRANDS[bg],{ig:igHandle(t.value)});render();return}
  if(t.dataset&&t.dataset.brurl!=null){var b=t.dataset.brurl;snap('品牌網址 '+b);BRANDS[b]=Object.assign({},BRANDS[b],{url:t.value.trim()});render();return}
  if(t.dataset&&t.dataset.brfile!=null&&t.files&&t.files[0]){var b2=t.dataset.brfile,fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var S=128,c=document.createElement('canvas');c.width=S;c.height=S;var x=c.getContext('2d'),m=Math.min(im.width,im.height);x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);snap('品牌 logo '+b2);BRANDS[b2]=Object.assign({},BRANDS[b2],{logo:c.toDataURL('image/jpeg',.88)});render();toast('🏷️ '+b2+' 的 logo 換好了',true)};im.src=fr.result};fr.readAsDataURL(t.files[0])}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.srcname){e.preventDefault();e.target.blur();srcEdit=null;render()}});
var _exp=exportState;exportState=function(){var s=_exp();s.brands=BRANDS;return s};
var _imp2=importState;importState=function(s){_imp2(s);BRANDS=(s&&s.brands)||{};Object.keys(BRAND_SEED).forEach(function(b){if(!BRANDS[b])BRANDS[b]=Object.assign({},BRAND_SEED[b])})};

/* --- notebook cards open the review sheet; the sheet's thumbnail is the photo --- */
nbCard=function(x){var e=x.e,i=x.i,c=cat(eCat(e));
  var tile=function(k,v,u){return '<div class="nb-tile"><span class="k">'+k+'</span><b>'+v+'</b>'+(u?'<span class="u">'+u+'</span>':'')+'</div>'};
  return '<article class="nb-card" data-review="'+i+'" tabindex="0" role="button" aria-label="'+esc(e.n)+'，打開評分">'+
    '<div class="nb-in"><div class="nb-tags">'+(nbGroup==='cat'?'':'<span class="nb-cat">'+esc(c.label)+'</span>')+(nbGroup==='brand'?'':brandChip(e.b,1))+(e.photo?'<span class="nb-hasph" title="有照片">📷</span>':'')+'</div>'+
    '<h3 class="nb-n">'+esc(e.n)+'</h3>'+
    '<div class="nb-rv"><div class="nb-rvh">'+nbStars(e.r)+'<span class="nb-meta">'+(/^\d/.test(e.d||'')?e.d+' · ':'')+'吃了 '+(e.per===.5?'半':fmt(e.per||1))+' '+c.unit+'</span></div>'+(e.note?'<p>'+esc(e.note)+'</p>':'<p class="empty">還沒寫筆記，點一下開始寫</p>')+'</div></div></article>'};
var _rs=reviewSheet;reviewSheet=function(i){_rs(i);var e=eaten[i];if(!e||!fx)return;var ico=fx.querySelector('.rv-ico');if(!ico)return;
  var paint=function(){ico.classList.toggle('has',!!e.photo);ico.innerHTML=(e.photo?'<img src="'+e.photo+'" alt="'+esc(e.n)+'的照片">':ico.dataset.orig)+'<span class="rv-cam">'+(e.photo?'換照片':'📷 加照片')+'</span><input type="file" accept="image/*" hidden>'};
  ico.dataset.orig=ico.innerHTML;var lab=document.createElement('label');lab.className=ico.className;lab.style.cssText=ico.getAttribute('style')||'';lab.dataset.orig=ico.innerHTML;ico.replaceWith(lab);ico=lab;paint();
  ico.addEventListener('change',function(ev){var f=ev.target.files&&ev.target.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);snap('照片 '+e.n);e.photo=fitJpg(c);paint();render()};im.src=fr.result};fr.readAsDataURL(f)})};
document.addEventListener('keydown',function(e){var c=e.target.closest&&e.target.closest('.nb-card[data-review]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();reviewSheet(+c.dataset.review)}});

/* ===== v4: glass segmented toggles with a sliding raised thumb ===== */
var SEGPOS={};
function segKey(c){var b=c.querySelector('button');return (c.getAttribute('aria-label')||c.className)+'|'+(b?Object.keys(b.dataset).join(','):'')}
function segGlass(){
  document.querySelectorAll('.homeseg,.btabs,.mtabs').forEach(function(c){
    if(!c.offsetParent)return;c.classList.add('glass');
    var a=c.querySelector('[aria-pressed="true"],[aria-selected="true"]'),th=c.querySelector(':scope>.seg-thumb');
    if(!th){th=document.createElement('span');th.className='seg-thumb';th.setAttribute('aria-hidden','true');c.insertBefore(th,c.firstChild)}
    if(!a){th.style.opacity='0';return}
    var to={l:a.offsetLeft,t:a.offsetTop,w:a.offsetWidth,h:a.offsetHeight},k=segKey(c),from=SEGPOS[k];SEGPOS[k]=to;
    var put=function(p){th.style.transform='translate('+p.l+'px,'+p.t+'px)';th.style.width=p.w+'px';th.style.height=p.h+'px'};
    th.style.opacity='1';
    if(from&&!reduceMotion&&(from.l!==to.l||from.w!==to.w)){th.style.transition='none';put(from);void th.offsetWidth;th.style.transition='';put(to)}
    else{th.style.transition='none';put(to);void th.offsetWidth;th.style.transition=''}
  })}
var _r4=render;render=function(){_r4();segGlass()};
window.addEventListener('resize',function(){clearTimeout(segGlass.t);segGlass.t=setTimeout(segGlass,120)});

function fitJpg(c){var q=.8,u=c.toDataURL('image/jpeg',q);while(u.length>45000){if(q>.5)q-=.1;else{var d=document.createElement('canvas');d.width=Math.round(c.width*.8);d.height=Math.round(c.height*.8);d.getContext('2d').drawImage(c,0,0,d.width,d.height);c=d}u=c.toDataURL('image/jpeg',q)}return u}

var _impY=importState;importState=function(s){_impY(s);var f=function(b){return /^\s*yolon\s*$/i.test(b||'')?'Yolan':b};items.forEach(function(it){it.brand=f(it.brand)});eaten.forEach(function(e){e.b=f(e.b)});for(var k in ORDERS)ORDERS[k].seller=f(ORDERS[k].seller);if(BRANDS&&BRANDS.YOLON){BRANDS.Yolan=BRANDS.Yolan||BRANDS.YOLON;delete BRANDS.YOLON}};

try{here=localStorage.getItem('wens-here')||here}catch(_){}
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
/* ---------- 12/5 Animated Checkbox (her spec) — used by 今天優先 ----------
   A real button (aria-pressed) with its own box and an SVG tick. Checking: the box dips then pops a little bigger (~0.4s) and fills,
   the tick draws from bottom-left to top-right (stroke-dashoffset full → 0), the text fades and gets a line through.
   Unchecking plays it back. Keyboard focus keeps a visible outline. */
function ckBox(on, attrs, label) {
  return '<button type="button" class="ck" ' + attrs + ' aria-pressed="' + !!on + '" aria-label="' + label + '">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5.5 12.5l4.2 4.2L18.5 7.5"/></svg></button>';
}
function ckSet(btn, on) {
  btn.setAttribute('aria-pressed', String(on));
  var row = btn.closest('.hm-todo'); if (row) row.classList.toggle('ck-on', on);
  btn.classList.remove('ck-pop', 'ck-unpop'); void btn.offsetWidth; btn.classList.add(on ? 'ck-pop' : 'ck-unpop');
}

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

/* ---------- 12/2 心得筆記本: real categories, right units, a place to set 會回購 ---------- */
// 1. A note that isn't linked to a freezer bagel and has no category goes to 「還沒分類」 instead of being quietly put in 其他
var NB_NONE={id:'none',label:'還沒分類',emoji:'❓',color:'#9aa0a6',per:1,unit:'顆'};
var _catNb=cat;cat=function(id){return id==='none'?NB_NONE:_catNb(id)};
eCat=function(e){var it=e.id&&byId(e.id);if(e.cat)return e.cat;if(it&&it.cat)return it.cat;if(/[（(]\s*\d+(\.\d+)?\s*片\s*[）)]|酸種.*片/.test(e.n||''))return 'slice';return 'none'};
var _nbTitle=nbTitle;nbTitle=function(k){return nbGroup==='cat'&&k==='none'?'<span class="nb-gi">❓</span>還沒分類':_nbTitle(k)};
// 2. The amount is shown once, in the category's unit: 「吃了 半顆」「吃了 1 片」; the name loses its own 「（半顆）」
function nbName(n){return String(n||'').replace(/\s*[（(]\s*(半[顆個片]|\d+(\.\d+)?\s*[顆個片])\s*[）)]\s*/g,'').trim()||n}
function nbAmt(e){var u=cat(eCat(e)).unit;return e.per===.5?'半'+u:fmt(e.per||1)+' '+u}
var _nbCard=nbCard;nbCard=function(x){var e=x.e,i=x.i,h=_nbCard(x);
  h=h.replace(/吃了 [^<]*<\/span>/,'吃了 '+nbAmt(e)+'</span>');
  if(e.rebuy)h=h.replace('<div class="nb-tags">','<div class="nb-tags"><span class="nb-rb rb-'+(e.rebuy==='會'?'y':e.rebuy==='不會'?'n':'m')+'">'+(e.rebuy==='會'?'會回購':e.rebuy==='不會'?'不回購':'再想想')+'</span>');
  if(eCat(e)==='none')h=h.replace('</article>','<div class="nb-pick"><span>這篇是哪一種？</span>'+CATS.map(function(c){return '<button type="button" data-nbcat="'+i+'" data-v="'+c.id+'"><span class="nb-pi">'+catIco(c)+'</span>'+esc(c.label)+'</button>'}).join('')+'</div></article>');
  return h};
var _nbHTML=notebookHTML;notebookHTML=function(){var h=_nbHTML();eaten.forEach(function(e){var a=esc(e.n),b=esc(nbName(e.n));if(a!==b)h=h.split('>'+a+'<').join('>'+b+'<')});return h};
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-nbcat]');if(!b)return;ev.stopPropagation();var e=eaten[+b.dataset.nbcat];if(!e)return;
  snap('種類 '+e.n);e.cat=b.dataset.v;render();toast('「'+nbName(e.n)+'」放進'+cat(e.cat).label,true)},true);
// 3. 會回購嗎 in the review sheet (the 一覽表 column finally gets filled)
var _rsNb=reviewSheet;reviewSheet=function(i){_rsNb(i);var e=eaten[i];if(!e||!fx)return;
  // the picture always follows the category actually saved (it used to guess from the name)
  var ico=fx.querySelector('.rv-ico'),c0=cat(eCat(e));if(ico&&!e.photo){ico.style.background=c0.color+'26';var f0=ico.firstElementChild;if(f0&&!f0.classList.contains('rv-cam')){var tw=document.createElement('div');tw.innerHTML=c0.id==='none'?'<span class="e">❓</span>':catIco(c0);if(tw.firstElementChild)f0.replaceWith(tw.firstElementChild)}}
  // 種類 buttons use the same bagel pictures as the cards (they used plain emoji)
  var deco=function(){if(!fx)return;fx.querySelectorAll('[data-rvcat]').forEach(function(b){if(b.querySelector('.nb-pi'))return;var c=cat(b.dataset.rvcat);b.innerHTML='<span class="nb-pi">'+catIco(c)+'</span>'+esc(c.label)})};
  deco();fx.addEventListener('click',function(){setTimeout(deco,0)});
  var stars=fx.querySelector('.big-stars');var host=stars&&stars.parentNode;if(!host)return;
  var row=document.createElement('div');row.className='rv-cat rv-rb';
  var draw=function(){row.innerHTML='<h3>回購</h3><div class="rv-cats rv-rb4" role="group" aria-label="回購">'+NL_RB.map(function(v){return '<button type="button" data-rvrb="'+v+'" aria-pressed="'+(e.rebuy===v)+'">'+v+'</button>'}).join('')+'</div>'};
  draw();host.parentNode.insertBefore(row,host.nextSibling);
  row.addEventListener('click',function(ev){var b=ev.target.closest('[data-rvrb]');if(!b)return;snap('回購 '+e.n);var v=b.dataset.rvrb;e.rebuy=e.rebuy===v?'':v;draw();render()})};
/* 12/2 a note keeps its own category, so it never depends on the bread still being in the list.
   Notes moved over from the old sheet (11/24) had no linked bread -> guess from the same shop's bread with a similar name. */
function nbCommon(a,b){var best=0;for(var i=0;i<a.length;i++)for(var j=i+best+1;j<=a.length;j++){if(b.indexOf(a.slice(i,j))>=0)best=j-i;else break}return best}
function nbGuessCat(e){var n=nbName(e.n||''),hit=null,top=1;
  items.forEach(function(it){if(!it.cat||it.brand!==e.b)return;var s=nbCommon(n,nbName(it.name||''));
    if(s>top){top=s;hit=it.cat}else if(s===top&&hit&&hit!==it.cat)hit='?'});
  return hit&&hit!=='?'?hit:null}
var _nzCat=normalize;normalize=function(){_nzCat();(eaten||[]).forEach(function(e){if(e.cat)return;
  var it=e.id&&byId(e.id);if(it&&it.cat){e.cat=it.cat;return}
  if(/[（(]\s*\d+(\.\d+)?\s*片\s*[）)]|酸種.*片/.test(e.n||'')){e.cat='slice';return}
  var g=nbGuessCat(e);if(g)e.cat=g})};

/* ---------- 12/2 心得筆記本 on the phone: fewer rows above the notes, notes as a compact list ---------- */
// the freezer tools (資料庫／貼上清單／進貨單) have nothing to do with notes: not shown on the 心得 tab
var _bpNb=breadPage;breadPage=function(){var h=_bpNb();if(bTab==='nb')h=h.replace(/<div class="hbtns">[\s\S]*?<\/div>/,'');return h};PAGES.bread=breadPage;
// a phone can't show a 6-column table: the phone always uses the list
function nbPhone(){return matchMedia('(max-width:720px)').matches}
var _nbHTMLp=notebookHTML;notebookHTML=function(){var v=nbView;if(nbPhone())nbView='card';var h=_nbHTMLp();nbView=v;
  // the browser's own <select> looked out of place: sorting is a two-way switch
  h=h.replace(/<label class="nb-sort">[\s\S]*?<\/label>/,'<div class="homeseg nb-sortsw" role="group" aria-label="排序">'+[['new','最近吃的'],['rate','評分高']].map(function(o){return '<button type="button" data-nbsort="'+o[0]+'" aria-pressed="'+(nbSort===o[0])+'">'+o[1]+'</button>'}).join('')+'</div>');
  return h};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-nbsort]');if(!b)return;nbSort=b.dataset.nbsort;render()});

/* ---------- 12/2 brand picker: our own list instead of the browser's white datalist ---------- */
function bpClean(n){return String(n||'').replace(/\s*<?https?:\/\/\S*>?/g,'').trim()}
function bpBrands(){var c={};items.forEach(function(it){if(it.brand)c[it.brand]=(c[it.brand]||0)+1});
  Object.keys(ORDERS).forEach(function(k){var b=ORDERS[k].seller||ORDERS[k].brand;if(b&&c[b]==null)c[b]=0});
  return Object.keys(c).filter(function(b){return bpClean(b)}).sort(function(a,b){return c[b]-c[a]})}
var bpEl=null,bpIn=null,bpTyped=false;
function bpClose(){if(bpEl){bpEl.remove();bpEl=null}bpIn=null}
function bpDraw(){if(!bpIn)return;var q=bpTyped?bpIn.value.trim().toLowerCase():'',all=bpBrands(),seen={},list=[];
  all.forEach(function(b){var n=bpClean(b);if(seen[n])return;seen[n]=1;if(!q||n.toLowerCase().indexOf(q)>=0)list.push(n)});
  var exact=list.some(function(n){return n.toLowerCase()===q});
  var h=list.slice(0,30).map(function(n){return '<button type="button" class="bp-row" data-bp="'+esc(n)+'"'+(n===bpIn.value.trim()?' aria-pressed="true"':'')+'>'+brandChip(n,1)+'</button>'}).join('');
  if(q&&!exact)h+='<button type="button" class="bp-row bp-new" data-bp="'+esc(bpIn.value.trim())+'">＋ 新品牌「'+esc(bpIn.value.trim())+'」</button>';
  if(!h)h='<div class="bp-empty">打字就能新增品牌</div>';
  if(!bpEl){bpEl=document.createElement('div');bpEl.className='bp';bpEl.setAttribute('role','listbox');document.body.appendChild(bpEl)}
  bpEl.innerHTML=h;var r=bpIn.getBoundingClientRect(),below=innerHeight-r.bottom;
  bpEl.style.left=r.left+'px';bpEl.style.width=r.width+'px';
  if(below<220&&r.top>below){bpEl.style.top='';bpEl.style.bottom=(innerHeight-r.top+6)+'px';bpEl.style.maxHeight=Math.min(280,r.top-16)+'px'}
  else{bpEl.style.bottom='';bpEl.style.top=(r.bottom+6)+'px';bpEl.style.maxHeight=Math.min(280,below-16)+'px'}}
document.addEventListener('focusin',function(e){var t=e.target;if(!(t.matches&&t.matches('input[data-ef="brand"],input[list="brandList"],input[list="brandList2"]')))return;
  t.removeAttribute('list');t.setAttribute('autocomplete','off');bpIn=t;bpTyped=false;bpDraw()});
document.addEventListener('input',function(e){if(e.target===bpIn){bpTyped=true;bpDraw()}});
document.addEventListener('mousedown',function(e){if(bpEl&&bpEl.contains(e.target))e.preventDefault()},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bp]');
  if(b&&bpIn){var inp=bpIn;inp.value=b.dataset.bp;bpClose();inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));inp.blur();return}
  if(bpEl&&e.target!==bpIn)bpClose()});
document.addEventListener('focusout',function(e){if(e.target===bpIn)setTimeout(function(){if(document.activeElement!==bpIn)bpClose()},120)});
document.addEventListener('scroll',function(e){if(bpEl&&!bpEl.contains(e.target))bpDraw()},true);
/* 12/2 guard: a shop name never carries a URL. Clean it where it enters (pasted order) and on every load (old data) */
var _omBrand0=omBrand;omBrand=function(m){return bpClean(_omBrand0(m))};
var _normalize0=normalize;normalize=function(){_normalize0();
  items.forEach(function(it){if(it.brand)it.brand=bpClean(it.brand)});
  Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(o.seller)o.seller=bpClean(o.seller);if(o.brand)o.brand=bpClean(o.brand)});
  (eaten||[]).forEach(function(e){if(e.brand)e.brand=bpClean(e.brand)})};

/* ---------- 12/3 心得筆記本: one list for phone and desktop (mockup 心得筆記本改版, approved 12/3) ----------
   - no card frames: one row per note, thin line between rows; desktop shows two columns of the same rows
   - row = brand logo | name + 「店家 · 日期 · 吃了 X」 | stars + 會回購/再想想/不回購, note clamped to 2 lines, photo as a thumbnail
   - the three switches (group / sort / card-table) become one 「排序」 button next to search; no table view any more
   - group titles are a coloured bar in the category colour that sticks to the top while scrolling; no average score
   - tapping a row opens the existing review sheet (unchanged); tapping the thumbnail shows the photo large */
var nlMenu=false,nlBox=null;
var NL_GROUP=[['cat','依種類'],['date','依日期'],['brand','依品牌']],NL_SORT=[['new','最近吃的'],['rate','評分高']];
var NL_PAL=['#8a6d4b','#5b7f9e','#7a5c9e','#4e8a6a','#a0574f','#6b7280','#8f7a2e','#3f7d8c'];
function nlHue(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return NL_PAL[h%NL_PAL.length]}
function nlShop(b){return typeof bpClean==='function'?bpClean(b):String(b||'').trim()}
function nlLogo(b){var n=nlShop(b),s=n&&typeof brandLogoSrc==='function'?brandLogoSrc(b):'',ch=esc((n||'?').charAt(0));
  var fb='<span class="nl-logo nl-lt" style="background:'+nlHue(n)+'" aria-hidden="true">'+ch+'</span>';
  return s?'<span class="nl-logo nl-li" aria-hidden="true" data-ch="'+ch+'" data-c="'+nlHue(n)+'"><img src="'+esc(s)+'" alt="" loading="lazy" referrerpolicy="no-referrer"></span>':fb}
// a logo that fails to load falls back to the coloured letter
document.addEventListener('error',function(e){var im=e.target;if(!im||im.tagName!=='IMG')return;var w=im.parentNode;if(!w||!w.classList||!w.classList.contains('nl-li'))return;
  w.classList.remove('nl-li');w.classList.add('nl-lt');w.style.background=w.dataset.c;w.textContent=w.dataset.ch},true);
/* 12/3 回購 has four answers (her words); old 會／再想想／不會 are moved over once on load and saved back */
/* 12/7 her six answers, best first: her five new ones (湊單可買 is the one she added) + 沒記憶點 kept. The 12/3 four (and the very
   old three) are moved over on load: 會想補貨→看到就補, 吃過就好→吃一次, 難吃→狗都不吃; 沒記憶點 keeps its name */
var NL_RB=['看到就補','湊單可買','不吃小可','沒記憶點','吃一次','狗都不吃'],NL_RB_OLD={'會':'看到就補','再想想':'吃一次','不會':'沒記憶點','會想補貨':'看到就補','吃過就好':'吃一次','難吃':'狗都不吃'},NL_RB_CLS=['y','b','m','n','o','x'];
var _nzRb=normalize;normalize=function(){_nzRb();(eaten||[]).forEach(function(e){if(e.rebuy&&NL_RB_OLD[e.rebuy])e.rebuy=NL_RB_OLD[e.rebuy]})};
function nlRb(v){var i=NL_RB.indexOf(v);return i<0?'':'<span class="nl-tag '+NL_RB_CLS[i]+'">'+v+'</span>'}
function nlRow(x){var e=x.e,i=x.i,shop=nlShop(e.b),d=/^\d/.test(e.d||'')?e.d:'',meta=[shop,d,'吃了 '+nbAmt(e)].filter(String).join(' · ');
  var h='<article class="nl-e'+(e.photo?' ph':'')+'" data-review="'+i+'" role="button" tabindex="0" aria-label="'+esc(nbName(e.n))+'，打開心得">'+nlLogo(e.b)+
    '<div class="nl-t"><b>'+esc(nbName(e.n))+'</b><span class="nl-meta">'+esc(meta)+'</span></div>'+
    '<div class="nl-r">'+nbStars(e.r)+nlRb(e.rebuy)+'</div>'+
    (e.note?'<p class="nl-note">'+esc(e.note)+'</p>':'<p class="nl-note nl-empty">✎ 寫幾句心得</p>')+
    (e.photo?'<button type="button" class="nl-thumb" data-nlph="'+i+'" aria-label="看'+esc(nbName(e.n))+'的照片"><img src="'+e.photo+'" alt=""></button>':'');
  if(eCat(e)==='none')h+='<div class="nb-pick nl-pick"><span>這篇是哪一種？</span>'+CATS.map(function(c){return '<button type="button" data-nbcat="'+i+'" data-v="'+c.id+'"><span class="nb-pi">'+catIco(c)+'</span>'+esc(c.label)+'</button>'}).join('')+'</div>';
  return h+'</article>'}
function nlSortLabel(){var g=NL_GROUP.filter(function(t){return t[0]===nbGroup})[0],s=NL_SORT.filter(function(t){return t[0]===nbSort})[0];return (g?g[1]:'依種類')+' · '+(s?s[1].replace('吃的',''):'最近')}
function nlMenuHTML(){if(!nlMenu)return '';var opt=function(k,list,cur){return list.map(function(t){return '<button type="button" role="menuitemradio" class="nl-opt" data-nl'+k+'="'+t[0]+'" aria-checked="'+(cur===t[0])+'">'+t[1]+'</button>'}).join('')};
  return '<div class="nl-menu" role="menu" aria-label="排序"><div class="nl-mh">分組</div>'+opt('g',NL_GROUP,nbGroup)+'<div class="nl-mh">排序</div>'+opt('s',NL_SORT,nbSort)+'</div>'}
notebookHTML=function(){
  var all=[];eaten.forEach(function(e,i){if(!e.gift)all.push({e:e,i:i})});
  var counts={},order=[];all.forEach(function(x){var k=nbKey(x.e);if(!(k in counts)){counts[k]=0;order.push(k)}counts[k]++});
  if(nbGroup==='cat')order.sort(function(a,b){var ia=CATS.findIndex(function(c){return c.id===a}),ib=CATS.findIndex(function(c){return c.id===b});return (ia<0?99:ia)-(ib<0?99:ib)});
  else if(nbGroup==='brand')order.sort(function(a,b){return counts[b]-counts[a]});else order.sort(function(a,b){return (+b)-(+a)});
  if(nbPick!=='all'&&!(nbPick in counts))nbPick='all';
  var q=nbQ.trim().toLowerCase(),list=all.filter(function(x){return (nbPick==='all'||nbKey(x.e)===nbPick)&&(!q||(x.e.n+x.e.b+(x.e.note||'')).toLowerCase().indexOf(q)>=0)});
  list.sort(nbSort==='rate'?function(a,b){return (+b.e.r||0)-(+a.e.r||0)||eKey(b.e)-eKey(a.e)}:function(a,b){return eKey(b.e)-eKey(a.e)});
  var h='<section class="sec nb nl"><div class="nl-bar"><div class="nl-cats" role="group" aria-label="只看">'+
    '<button type="button" class="nl-cat" data-nbp="all" aria-pressed="'+(nbPick==='all')+'">全部<i>'+all.length+'</i></button>'+
    order.map(function(k){return '<button type="button" class="nl-cat" data-nbp="'+esc(k)+'" aria-pressed="'+(nbPick===k)+'">'+nbTitle(k)+'<i>'+counts[k]+'</i></button>'}).join('')+'</div>'+
    '<div class="nl-row2"><input class="nl-q" id="nbQ" type="search" value="'+esc(nbQ)+'" placeholder="🔍 搜尋品名、品牌或心得" aria-label="搜尋心得" enterkeyhint="search">'+
    '<div class="nl-sortw"><button type="button" class="nl-sortb" data-nlmenu aria-haspopup="menu" aria-expanded="'+nlMenu+'">'+nlSortLabel()+' <span aria-hidden="true">▾</span></button>'+nlMenuHTML()+'</div></div></div>';
  if(!list.length)return h+'<div class="card note">'+(all.length?'沒有符合的心得。':'還沒有吃掉的紀錄。從冷凍庫把貝果拖到 😋，就會出現在這裡。')+'</div></section>';
  var groups={},go=[];list.forEach(function(x){var k=nbKey(x.e);if(!groups[k]){groups[k]=[];go.push(k)}groups[k].push(x)});
  go.sort(function(a,b){return order.indexOf(a)-order.indexOf(b)});
  go.forEach(function(k){var c=nbGroup==='cat'?cat(k).color:'var(--em)';
    h+='<div class="nl-grp"><div class="nl-sec" style="--c:'+c+'"><span class="nl-st">'+nbTitle(k)+'</span><small>'+groups[k].length+' 篇</small></div><div class="nl-list">'+groups[k].map(nlRow).join('')+'</div></div>'});
  setTimeout(nlTop,0);return h+'</section>'};
// the group bar sticks just under the page's own sticky top bar (header.top), whatever its height on this device
function nlTop(){var t=document.querySelector('header.top');document.documentElement.style.setProperty('--nl-top',(t?Math.round(t.getBoundingClientRect().height):0)+'px')}
addEventListener('resize',nlTop);
// the old phone switch wrapper and card/table toggles are gone; keep sort + group state
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-nlmenu],[data-nlg],[data-nls],[data-nlph]');
  if(t&&t.dataset.nlph!=null){e.stopPropagation();var en=eaten[+t.dataset.nlph];if(en&&en.photo)nlShow(en);return}
  if(t&&t.hasAttribute('data-nlmenu')){e.stopPropagation();nlMenu=!nlMenu;render();var m=document.querySelector('.nl-menu [aria-checked="true"]');if(m)m.focus();return}
  if(t&&t.dataset.nlg){e.stopPropagation();nbGroup=t.dataset.nlg;nbPick='all';nlMenu=false;render();return}
  if(t&&t.dataset.nls){e.stopPropagation();nbSort=t.dataset.nls;nlMenu=false;render();return}
  // a tap outside the open menu only closes it (it does not also open a note underneath)
  if(nlMenu&&!(e.target.closest&&e.target.closest('.nl-menu'))){e.stopPropagation();e.preventDefault();nlMenu=false;render()}},true);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&nlBox){nlClose();return}
  if(e.key==='Escape'&&nlMenu){nlMenu=false;render();var b=document.querySelector('[data-nlmenu]');if(b)b.focus();return}
  var c=e.target.closest&&e.target.closest('.nl-e[data-review]');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();reviewSheet(+c.dataset.review)}});
function nlClose(){if(nlBox){nlBox.remove();nlBox=null}}
function nlShow(en){nlClose();nlBox=document.createElement('div');nlBox.className='nl-lb';nlBox.setAttribute('role','dialog');nlBox.setAttribute('aria-label',nbName(en.n)+'的照片');
  nlBox.innerHTML='<img src="'+en.photo+'" alt="'+esc(nbName(en.n))+'的照片"><button type="button" class="nl-lbx" aria-label="關閉">✕</button>';
  nlBox.addEventListener('click',nlClose);document.body.appendChild(nlBox);nlBox.querySelector('.nl-lbx').focus()}

/* 12/3 she couldn't enlarge her photo: in the open review the photo only opened 換照片.
   Tapping the photo now shows it large (same viewer as the list thumbnail); the 換照片 strip still changes it. */
var nlRvI=-1,_nlRs=reviewSheet;reviewSheet=function(i){nlRvI=i;return _nlRs.apply(this,arguments)};
document.addEventListener('click',function(ev){var im=ev.target.closest&&ev.target.closest('.rv-ico.has>img');if(!im)return;
  var en=eaten[nlRvI];if(!en||!en.photo)return;ev.preventDefault();ev.stopPropagation();nlShow(en)},true);

/* ---------- 12/6 心得合併回購 (her ask: 「有些是我吃過的品項我再回購，心得呈現想要合併一起，並標注日期」) ----------
   In the 心得 notebook, every time she ate the same thing (same name + same shop) becomes ONE row instead of one row per time.
   The row keeps the look of a normal row (logo, name, shop, stars, 會想補貨…) using the newest time; under it each time is a
   dated line, newest first: 「12/6 · 半顆 ★4」 + that time's note (or ✎ 寫幾句心得). Tapping a line opens that time's review
   sheet (the page's own [data-review] handler); tapping the row itself opens the newest. Things eaten once look exactly as before.
   Search / 只看 filters still apply: a product shows when any of its times match, and only the matching times are listed. */
function nmKey(e) { return nbName(e.n).replace(/\s+/g, '') + '|' + nlShop(e.b) }
var NM_GRP = null; // product key → visible entries (newest first) for the render in progress
var _nmHTML = notebookHTML;
notebookHTML = function () {
  var q = nbQ.trim().toLowerCase(); NM_GRP = {};
  eaten.forEach(function (e, i) {
    if (e.gift) return;
    if (nbPick !== 'all' && nbKey(e) !== nbPick) return;
    if (q && (e.n + e.b + (e.note || '')).toLowerCase().indexOf(q) < 0) return;
    var k = nmKey(e); (NM_GRP[k] = NM_GRP[k] || []).push({e: e, i: i});
  });
  Object.keys(NM_GRP).forEach(function (k) { NM_GRP[k].sort(function (a, b) { return eKey(b.e) - eKey(a.e) || a.i - b.i }) });
  try { return _nmHTML.apply(this, arguments) } finally { NM_GRP = null }
};
function nmStars(r) { r = +r || 0; return r ? '<span class="nm-st" aria-label="' + fmt(r) + ' 顆星">★' + fmt(r) + '</span>' : '' }
var _nmRow = nlRow;
nlRow = function (x) {
  var g = NM_GRP && NM_GRP[nmKey(x.e)];
  if (!g || g.length < 2) return _nmRow(x);
  if (g[0].i !== x.i) return ''; // the newest time draws the whole product; the other times are lines inside it
  var h = _nmRow(x);
  // the row's meta: shop · 吃了 N 次 (instead of one date and one amount)
  var shop = nlShop(x.e.b), meta = [shop, '吃了 ' + g.length + ' 次'].filter(String).join(' · ');
  h = h.replace(/<span class="nl-meta">[^<]*<\/span>/, '<span class="nl-meta">' + esc(meta) + '</span>');
  // replace the single note with the dated lines
  var lines = '<ol class="nm-list" aria-label="每次吃的心得">' + g.map(function (y) {
    var e = y.e, d = /^\d/.test(e.d || '') ? e.d : '';
    return '<li class="nm-li" data-review="' + y.i + '" role="button" tabindex="0" aria-label="' + esc(d + ' 的心得') + '">' +
      '<span class="nm-h"><b>' + esc(d || '沒寫日期') + '</b><span>' + esc(nbAmt(e)) + '</span>' + nmStars(e.r) + '</span>' +
      (e.note ? '<span class="nm-n">' + esc(e.note) + '</span>' : '<span class="nm-n nl-empty">✎ 寫幾句心得</span>') + '</li>';
  }).join('') + '</ol>';
  h = h.replace(/<p class="nl-note[^"]*">[\s\S]*?<\/p>/, lines);
  return h.replace('class="nl-e', 'class="nl-e nm-e');
};
// keyboard: Enter / Space on a dated line opens that time
document.addEventListener('keydown', function (e) {
  var li = e.target.closest && e.target.closest('.nm-li[data-review]');
  if (li && e.target === li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); reviewSheet(+li.dataset.review) }
}, true);

/* ---------- 12/4 心得: open to READ first, ✎ to edit (approved 12/4, mockup P4RyhaPmBmSoExsn6nKuvN) ----------
   A note that has anything filled in opens as a read view:
     photos (a strip of small pictures, swipe for more) → 店家 · 日期 · 吃了多少 with small ✎ ✕ on the right
     → name with the 回購 tag on its right → small stars → 加熱方式 (subheading) → 心得 (subheading, full text).
   ✎ opens the existing editor, which now also has 加熱方式 (free text), several photos (add many at once, ✕ each)
   and a note box that grows with the text. An empty note still opens straight into the editor.
   Photos live in the 照片, 照片2 … 照片6 columns (each one small enough for one sheet cell), so no Drive files.
   The backend says it has those columns with s.cols='v17'; before Code.gs is pasted the extra fields are shown but
   locked with a line saying so, so nothing she types is silently dropped. */
var NR_MAX = 6, NR_OK = !(window.google && google.script && google.script.run);
var _nrImp = importState; importState = function (s) { if (s && (s.cols || (s.eaten || []).some(function (e) { return e && 'heat' in e }))) NR_OK = true; return _nrImp.apply(this, arguments) };
function nrPhotos(e) { if (!e) return []; var a = [e.photo]; for (var k = 2; k <= NR_MAX; k++) a.push(e['photo' + k]); return a.filter(Boolean) }
function nrSetPhotos(e, a) { a = a.slice(0, NR_MAX); e.photo = a[0] || ''; for (var k = 2; k <= NR_MAX; k++) e['photo' + k] = a[k - 1] || '' }
function nrFilled(e) { return !!(e && (e.note || +e.r || e.rebuy || e.heat || nrPhotos(e).length)) }
function nrDate(e) { var d = /^\d/.test(e.d || '') ? e.d : ''; return d }

/* read view */
function nrRead(i) {
  var e = eaten[i]; if (!e) return; nlRvI = i;
  var ph = nrPhotos(e), meta = [nlShop(e.b), nrDate(e), '吃了 ' + nbAmt(e)].filter(String).join(' · ');
  var strip = ph.length ? '<div class="nr-sw"><div class="nr-strip' + (ph.length === 1 ? ' one' : '') + '" aria-label="' + ph.length + ' 張照片">' +
    ph.map(function (u, k) { return '<button type="button" class="nr-pi" data-nrph="' + k + '" aria-label="看第 ' + (k + 1) + ' 張照片"><img src="' + u + '" alt=""></button>' }).join('') +
    '</div>' + (ph.length > 1 ? '<span class="nr-cnt" aria-hidden="true">' + ph.length + ' 張</span>' : '') + '</div>' : '';
  var rb = nlRb(e.rebuy), r = +e.r || 0;
  var h = '<div class="fx-scrim" data-fx="close"></div><div class="rv nr" role="dialog" aria-label="' + esc(nbName(e.n)) + ' 的心得">' + strip +
    '<div class="nr-top"><span class="nr-meta">' + esc(meta) + '</span>' +
    '<button type="button" class="nr-ic" data-nr="edit" aria-label="修改這篇心得" title="修改">✎</button>' +
    '<button type="button" class="nr-ic" data-fx="close" aria-label="關閉" title="關閉">✕</button></div>' +
    '<div class="nr-ttl"><h2>' + esc(nbName(e.n)) + '</h2>' + rb + '</div>' +
    (r ? '<div class="nr-rate">' + nbStars(r) + '<span class="nr-num">' + fmt(r) + '</span></div>' : '<div class="nr-rate"><span class="nb-unr">還沒評分</span></div>') +
    (e.heat ? '<section class="nr-blk"><h3>加熱方式</h3><p>' + esc(e.heat) + '</p></section>' : '') +
    (e.note ? '<section class="nr-blk"><h3>心得</h3><p>' + esc(e.note) + '</p></section>' : '') +
    '</div>';
  fxOpen(h);
  fx.addEventListener('click', function (ev) {
    var p = ev.target.closest('[data-nrph]'); if (p) { nrView(nrPhotos(e), +p.dataset.nrph, nbName(e.n)); return }
    var a = ev.target.closest('[data-nr],[data-fx]'); if (!a) return;
    if (a.dataset.nr === 'edit') { reviewSheet(i, true); return }
    if (a.dataset.fx === 'close') fxClose();
  });
  var x = fx.querySelector('[data-fx="close"].nr-ic'); if (x) x.focus();
}

/* editor additions */
var _nrRs = reviewSheet; reviewSheet = function (i, edit) {
  var e = eaten[i]; if (!edit && nrFilled(e)) { nrRead(i); return }
  _nrRs(i); if (!fx || !e) return;
  var rv = fx.querySelector('.rv'); if (!rv) return; rv.classList.add('nr-edit');
  var pend = nrPhotos(e), heat = e.heat || '';
  var nt = fx.querySelector('#rvNote'), noteBox = nt && nt.parentNode;
  // the note box grows with the text
  if (nt) { var grow = function () { nt.style.height = 'auto'; nt.style.height = Math.max(96, nt.scrollHeight + 2) + 'px' }; nt.addEventListener('input', grow); setTimeout(grow, 0) }
  var lock = NR_OK ? '' : ' disabled';
  var hb = document.createElement('div'); hb.className = 'nr-heat';
  hb.innerHTML = '<h3>加熱方式</h3><input id="rvHeat" type="text" maxlength="200" placeholder="例如:噴水後氣炸鍋 160 度 4 分鐘" value="' + esc(heat) + '">';
  var pb = document.createElement('div'); pb.className = 'nr-phs';
  function drawPh() {
    pb.innerHTML = '<h3>照片 <small>' + pend.length + ' / ' + NR_MAX + '</small></h3><div class="nr-grid">' +
      pend.map(function (u, k) { return '<span class="nr-et"><img src="' + u + '" alt="第 ' + (k + 1) + ' 張照片"><button type="button" data-nrdel="' + k + '" aria-label="拿掉第 ' + (k + 1) + ' 張"' + (NR_OK || k === 0 ? '' : ' disabled') + '>✕</button></span>' }).join('') +
      (pend.length < NR_MAX ? '<label class="nr-add' + (NR_OK || !pend.length ? '' : ' off') + '"><span aria-hidden="true">+</span><small>加照片</small><input type="file" accept="image/*" multiple hidden' + (NR_OK || !pend.length ? '' : ' disabled') + '></label>' : '') + '</div>' +
      (NR_OK ? '' : '<p class="nr-lock">第 2 張以後的照片，要等新的 Code.gs 貼好、部署後才存得進去。</p>')
  }
  drawPh();
  if (noteBox) { noteBox.parentNode.insertBefore(hb, noteBox); noteBox.parentNode.insertBefore(pb, noteBox.nextSibling) }
  pb.addEventListener('click', function (ev) { var b = ev.target.closest('[data-nrdel]'); if (!b) return; pend.splice(+b.dataset.nrdel, 1); drawPh() });
  pb.addEventListener('change', function (ev) {
    var t = ev.target; if (t.type !== 'file' || !t.files) return;
    var fs = [].slice.call(t.files, 0, NR_MAX - pend.length); if (!NR_OK) fs = pend.length ? [] : fs.slice(0, 1); t.value = '';
    fs.forEach(function (f) { var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () {
      var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); if (pend.length < NR_MAX) pend.push(fitJpg(c)); drawPh() }; im.src = fr.result }; fr.readAsDataURL(f) });
  });
  // the old 換照片 strip on the picture is replaced by the photo row above
  var cam = fx.querySelector('.rv-ico .rv-cam'); if (cam) cam.remove();
  var ci = fx.querySelector('.rv-ico input[type=file]'); if (ci) ci.remove();
  // save: put 加熱方式 and the photos on the note first, then the usual save runs
  fx.addEventListener('click', function (ev) {
    var s = ev.target.closest('[data-fx="save"]'); if (!s) return;
    var hv = fx.querySelector('#rvHeat'); if (hv) e.heat = hv.value.trim();
    nrSetPhotos(e, NR_OK ? pend : pend.slice(0, 1));
  }, true);
};

/* full-screen photo viewer: swipe or ‹ › / arrow keys, ✕ or the dark background closes */
var nrBox = null;
function nrViewClose() { if (nrBox) { nrBox.remove(); nrBox = null; document.removeEventListener('keydown', nrKey, true) } }
function nrKey(ev) { if (!nrBox) return; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); nrViewClose() } else if (ev.key === 'ArrowLeft') nrBox._go(-1); else if (ev.key === 'ArrowRight') nrBox._go(1) }
function nrView(list, k, name) {
  nrViewClose(); if (!list.length) return; k = Math.max(0, Math.min(list.length - 1, k || 0));
  nrBox = document.createElement('div'); nrBox.className = 'nr-vw'; nrBox.setAttribute('role', 'dialog'); nrBox.setAttribute('aria-label', (name || '') + ' 的照片');
  var many = list.length > 1;
  nrBox.innerHTML = '<div class="nr-track">' + list.map(function (u, j) { return '<div class="nr-slide"><img src="' + u + '" alt="第 ' + (j + 1) + ' 張照片"></div>' }).join('') + '</div>' +
    '<button type="button" class="nr-vx" aria-label="關閉">✕</button>' +
    (many ? '<button type="button" class="nr-va l" aria-label="上一張">‹</button><button type="button" class="nr-va r" aria-label="下一張">›</button><div class="nr-dots">' + list.map(function () { return '<i></i>' }).join('') + '</div>' : '');
  document.body.appendChild(nrBox);
  var tr = nrBox.querySelector('.nr-track'), dots = nrBox.querySelectorAll('.nr-dots i');
  function show(n, anim) { k = Math.max(0, Math.min(list.length - 1, n)); tr.style.transition = anim === false ? 'none' : ''; tr.style.transform = 'translateX(' + (-100 * k) + '%)';
    [].forEach.call(dots, function (d, j) { d.classList.toggle('on', j === k) });
    var l = nrBox.querySelector('.nr-va.l'), r = nrBox.querySelector('.nr-va.r'); if (l) l.disabled = k === 0; if (r) r.disabled = k === list.length - 1 }
  nrBox._go = function (d) { show(k + d) };
  show(k, false);
  nrBox.addEventListener('click', function (ev) {
    if (ev.target.closest('.nr-va')) { ev.stopPropagation(); show(k + (ev.target.closest('.nr-va').classList.contains('l') ? -1 : 1)); return }
    if (ev.target.closest('.nr-vx') || !ev.target.closest('img')) nrViewClose();
  });
  var x0 = null, y0 = 0, dx = 0;
  nrBox.addEventListener('touchstart', function (ev) { if (ev.touches.length !== 1) return; x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; dx = 0; tr.style.transition = 'none' }, {passive: true});
  nrBox.addEventListener('touchmove', function (ev) { if (x0 === null) return; dx = ev.touches[0].clientX - x0; if (Math.abs(dx) > Math.abs(ev.touches[0].clientY - y0)) tr.style.transform = 'translateX(calc(' + (-100 * k) + '% + ' + dx + 'px))' }, {passive: true});
  nrBox.addEventListener('touchend', function () { if (x0 === null) return; var w = nrBox.clientWidth || 1; x0 = null; if (Math.abs(dx) > w * 0.18) show(k + (dx < 0 ? 1 : -1)); else show(k); if (Math.abs(dx) > 8) nrBox._swiped = Date.now() });
  nrBox.addEventListener('click', function (ev) { if (nrBox && nrBox._swiped && Date.now() - nrBox._swiped < 400) { ev.stopPropagation(); ev.preventDefault() } }, true);
  document.addEventListener('keydown', nrKey, true);
  var b = nrBox.querySelector('.nr-vx'); if (b) b.focus();
}
// the list thumbnail and the editor picture open the same viewer, with every photo
nlShow = function (en) { nrView(nrPhotos(en), 0, nbName(en.n)) };

/* 12/4: 加熱方式 works before Code.gs v17+ is pasted — the old backend has no 加熱方式 column, so it rides as the first line
   of 心得 (〔加熱〕…) and is taken back out on load. With the new backend it is saved in its own column and the note stays clean. */
var NR_HEAT = /^〔加熱〕([^\n]*)\n?/;
var _nrImp2 = importState; importState = function (s) {
  if (s && s.eaten) s.eaten.forEach(function (e) { var m = NR_HEAT.exec(e.note || ''); if (m) { if (!e.heat) e.heat = m[1].trim(); e.note = (e.note || '').slice(m[0].length) } });
  return _nrImp2.apply(this, arguments);
};
var _nrExp = exportState; exportState = function () {
  var s = _nrExp.apply(this, arguments); if (NR_OK || !s || !s.eaten) return s;
  s.eaten = s.eaten.map(function (e) { if (!e.heat) return e; var c = Object.assign({}, e); c.note = '〔加熱〕' + e.heat + '\n' + (e.note || ''); delete c.heat; return c });
  return s;
};

/* ---------- 12/7 回購的品項，點開看得到每一次 (her ask: 「我點開只能看到最新的心得，看不到舊的，你應該要讓我點開這個品項，
   可以看第一次和第二次啊，而且第一次吃你也要出現回購心得」) ----------
   Something eaten more than once (same name + same shop, the same key the merged list row uses) opens as ONE card:
     shop · 吃了 N 次 + ✕ → name → one block per time, first time on top:
     「第 1 次 · 11/30 · 吃了 1 顆 ✎」 → stars + that time's 回購 tag → photos → 加熱方式 → 心得
   Every time shows its own 回購 tag and note, the first time included. ✎ on a block edits that time only.
   Tapping the row or any of its dated lines opens this card from the first time. Things eaten once open exactly as before. */
function nhGroup(i) {
  var e = eaten[i]; if (!e || e.gift) return null;
  var k = nmKey(e), g = [];
  eaten.forEach(function (x, j) { if (x && !x.gift && nmKey(x) === k) g.push(j) });
  if (g.length < 2) return null;
  return g.sort(function (a, b) { return eKey(eaten[a]) - eKey(eaten[b]) || a - b });
}
function nhTime(j, n) {
  var e = eaten[j], d = nrDate(e), ph = nrPhotos(e), r = +e.r || 0;
  var strip = ph.length ? '<div class="nr-sw"><div class="nr-strip' + (ph.length === 1 ? ' one' : '') + '" aria-label="' + ph.length + ' 張照片">' +
    ph.map(function (u, k) { return '<button type="button" class="nr-pi" data-nhph="' + j + '|' + k + '" aria-label="看第 ' + (n + 1) + ' 次的第 ' + (k + 1) + ' 張照片"><img src="' + u + '" alt=""></button>' }).join('') +
    '</div>' + (ph.length > 1 ? '<span class="nr-cnt" aria-hidden="true">' + ph.length + ' 張</span>' : '') + '</div>' : '';
  return '<section class="nh-t" data-nht="' + j + '" aria-label="第 ' + (n + 1) + ' 次">' +
    '<div class="nh-h"><b>第 ' + (n + 1) + ' 次</b><span class="nh-m">' + esc([d || '沒寫日期', '吃了 ' + nbAmt(e)].join(' · ')) + '</span>' +
    '<button type="button" class="nr-ic" data-nhed="' + j + '" aria-label="修改第 ' + (n + 1) + ' 次的心得" title="修改">✎</button></div>' +
    '<div class="nr-rate nh-rate">' + (r ? nbStars(r) + '<span class="nr-num">' + fmt(r) + '</span>' : '<span class="nb-unr">還沒評分</span>') + nlRb(e.rebuy) + '</div>' +
    strip +
    (e.heat ? '<div class="nh-b"><h3>加熱方式</h3><p>' + esc(e.heat) + '</p></div>' : '') +
    (e.note ? '<div class="nh-b"><h3>心得</h3><p>' + esc(e.note) + '</p></div>' : '<button type="button" class="nh-empty" data-nhed="' + j + '">✎ 寫幾句心得</button>') +
    '</section>';
}
var _nhRead = nrRead;
nrRead = function (i) {
  var g = nhGroup(i); if (!g) return _nhRead.apply(this, arguments);
  var top = eaten[g[g.length - 1]]; nlRvI = i;
  var meta = [nlShop(top.b), '吃了 ' + g.length + ' 次'].filter(String).join(' · ');
  var h = '<div class="fx-scrim" data-fx="close"></div><div class="rv nr nh" role="dialog" aria-label="' + esc(nbName(top.n)) + ' 的心得，吃了 ' + g.length + ' 次">' +
    '<div class="nr-top"><span class="nr-meta">' + esc(meta) + '</span>' +
    '<button type="button" class="nr-ic" data-fx="close" aria-label="關閉" title="關閉">✕</button></div>' +
    '<div class="nr-ttl"><h2>' + esc(nbName(top.n)) + '</h2></div>' +
    g.map(nhTime).join('') + '</div>';
  fxOpen(h);
  fx.addEventListener('click', function (ev) {
    var p = ev.target.closest('[data-nhph]');
    if (p) { var a = p.dataset.nhph.split('|'), en = eaten[+a[0]]; nrView(nrPhotos(en), +a[1], nbName(en.n)); return }
    var ed = ev.target.closest('[data-nhed]'); if (ed) { reviewSheet(+ed.dataset.nhed, true); return }
    var c = ev.target.closest('[data-fx]'); if (c && c.dataset.fx === 'close') fxClose();
  });
  var x = fx.querySelector('[data-fx="close"].nr-ic'); if (x) x.focus({preventScroll: true});
};
// a time with nothing written yet still opens the whole product (not the empty editor) when it is part of a group
var _nhRs = reviewSheet;
reviewSheet = function (i, edit) {
  if (!edit && nhGroup(i)) { nrRead(i); return }
  return _nhRs.apply(this, arguments);
};

/* ---------- 12/3 併單 (approved 12/3, mockup V8DhR1yJvxxHnLJ2Kw8C9N) ----------
   Two orders that come together (same shop ordered twice, shipped in one box) show as one card.
   Nothing is moved: the joined order keeps its own items, 訂單編號, 交貨便單號, 原信 — it only gets a mark in its 平台 cell,
   「併:<main id>|<its 運費>|<its old 平台>」, so the sheet needs no new column. Cards group items under the main order,
   到店了／放進冷凍庫／整筆刪除 act on the whole card, 運費 counts once (the joined order's 運費 is parked in the mark),
   and 拆回兩筆 clears the mark and puts 運費／平台 back. */
function mgOf(o){var p=o&&o.platform;return typeof p==='string'&&p.indexOf('併:')===0?p.slice(2).split('|')[0]:''}
function mgRoot(id){var o=ORDERS[id],d=mgOf(o);return d&&ORDERS[d]?d:id}
function mgKids(id){return Object.keys(ORDERS).filter(function(k){return k!==id&&mgOf(ORDERS[k])===id})}
function mgPlain(o){if(!mgOf(o))return o;var c={};for(var k in o)c[k]=o[k];c.platform=o.platform.split('|').slice(2).join('|');return c}
function mgUnmark(o){var p=o.platform.split('|');o.fee=Number(p[1])||0;o.platform=p.slice(2).join('|')}
var _mgWho=whoTxt;whoTxt=function(o){return _mgWho(mgPlain(o))};
var _mgWhoH=whoHTML;whoHTML=function(o){return _mgWhoH(mgPlain(o))};
// 到店了 on the card marks the joined orders as arrived too
var _mgMove=oMove;oMove=function(k,from,to,cx,cy){var r=_mgMove.apply(this,arguments);
  if(to==='shipping'){var a=ORDERS[k];mgKids(k).forEach(function(c){var o=ORDERS[c];if(o&&a&&a.arrived){o.arrived=true;o.arrivedOn=a.arrivedOn}})}return r};

function mgLive(k,stage){return items.filter(function(x){return x.order&&mgRoot(x.order)===k&&(stage?x.status===stage:(x.status==='making'||x.status==='shipping'))})}
function mgName(o){return o.seller||orderLabel(o)||'未命名訂單'}
/* 12/3 (later) after merging she lost each parcel's tracking: the card only drew the main order's 貨態.
   A merged card now shows one block per parcel (第 1 筆／第 2 筆): its own 貨態 steps, 單號, 取件期限, 查貨態 link and its own items.
   Folded, the card shows the most urgent parcel: earliest 取件期限 first, then a parcel already sent. */
function mgItemRow(it){return '<button type="button" class="oc-it" data-oit="'+it.id+'"><img src="'+catImg(it.cat)+'" alt=""><span class="nm">'+esc(it.name)+'</span><span class="q">'+fmt(it.qty)+' '+iu(it)+'</span></button>'}
function mgMeta(all,st){var due=all.filter(function(x){return x.due&&x.arrived}).sort(function(a,b){return a.due<b.due?-1:1})[0];
  if(due)return '<span class="oc-meta go">⏰ '+md(parseD(due.due))+' 前取件</span>';
  if(st.id==='making'){var s=all.filter(function(x){return x.sentOn&&!meetup(x)}).sort(function(a,b){return a.sentOn<b.sentOn?1:-1})[0];
    if(s)return '<span class="oc-meta go">🚚 '+md(parseD(s.sentOn))+' 已寄出</span>'}
  return ''}
var _mgCard=ocardHTML;ocardHTML=function(o,list,st){var h=_mgCard(o,list,st);if(!o||o.id==='none'||oedit===o.id)return h;
  var kids=mgKids(o.id);
  if(!kids.length){if(!oexp[o.id])return h;return h.slice(0,-6)+'<div class="mg-row"><button type="button" class="mini mg-btn" data-mgopen="'+o.id+'|'+st.id+'"><span class="e" aria-hidden="true">🔗</span> 併單</button></div></div>'}
  var all=[o].concat(kids.map(function(k){return ORDERS[k]})),here=all.filter(function(x){return list.some(function(it){return it.order===x.id})||!items.some(function(it){return it.order===x.id})});
  h=h.replace('<span class="oc-tag','<span class="mg-tag">併 '+all.length+' 筆</span><span class="oc-tag');
  if(!/om-chip/.test(h)&&all.some(function(x){return x.ono||x.mail}))h=h.replace('<span class="mg-tag">','<span class="om-chip">✉ 已連信</span><span class="mg-tag">');
  var mm=mgMeta(here.length?here:all,st);if(mm)h=h.replace(/<span class="oc-meta[^"]*">[\s\S]*?<\/span>/,mm);
  if(!oexp[o.id])return h;
  // swap the single 貨態 + item list for one block per parcel
  var old=omDetail(o)+'<div class="oc-items">'+list.map(mgItemRow).join('')+'</div>';
  // 12/3 she wants one item list, not split per parcel: each parcel's 貨態 stacked on top, then all items together
  /* 12/16: orders in one parcel (same order no. / tracking no.) show their 貨態 once, the fullest one */
  var seen={},pk=[];here.forEach(function(x){var d=omDetail(x);if(!d)return;var k=x.ono||x.track||x.id;if(seen[k]===undefined){seen[k]=pk.length;pk.push(d)}else if(d.length>pk[seen[k]].length)pk[seen[k]]=d});
  var blocks=pk.map(function(d){return '<section class="mg-par">'+d+'</section>'}).join('')+
    '<div class="oc-items">'+list.map(mgItemRow).join('')+'</div>';
  if(h.indexOf(old)>=0)h=h.replace(old,blocks);else h=h.slice(0,-6)+blocks+'</div>';
  var row='<div class="mg-row"><div class="mg-info">運費只算一次</div><button type="button" class="mini mg-btn" data-mgopen="'+o.id+'|'+st.id+'"><span class="e" aria-hidden="true">🔗</span> 併單</button>'+
    '<button type="button" class="mini mg-btn" data-mgsplit="'+o.id+'"><span class="e" aria-hidden="true">✂️</span> 拆回 '+all.length+' 筆</button></div>';
  return h.slice(0,-6)+row+'</div>'};

/* picker: bottom sheet on the phone, centred panel on a computer */
var mgSel=null,mgBox=null;
function mgClose(){if(mgBox){mgBox.remove();mgBox=null}mgSel=null}
function mgPick(k,stage){mgClose();var me=ORDERS[k];if(!me)return;var mb=orderBrand(me);
  var cand=Object.keys(ORDERS).filter(function(c){return c!==k&&!mgOf(ORDERS[c])&&mgLive(c,stage).length})
    .sort(function(a,b){return (orderBrand(ORDERS[b])===mb)-(orderBrand(ORDERS[a])===mb)});
  mgBox=document.createElement('div');mgBox.className='mg-wrap';
  var rows=cand.map(function(c){var o=ORDERS[c],its=mgLive(c,stage),same=orderBrand(o)===mb;
    return '<button type="button" class="mg-pick" data-mgpick="'+c+'" aria-pressed="false"><span class="mg-tx">'+(same?'<span class="mg-same">同一家</span>':'')+
      '<b>'+esc(mgName(o))+'</b><small>'+esc(its.slice(0,3).map(function(x){return x.name+' ×'+fmt(x.qty)}).join('、')+(its.length>3?'…':''))+(o.date?' · '+md(parseD(o.date))+' 出貨':'')+'</small></span><span class="mg-ck" aria-hidden="true"></span></button>'}).join('');
  mgBox.innerHTML='<div class="mg-scrim" data-mgclose></div><div class="mg-sh" role="dialog" aria-modal="true" aria-label="併單"><div class="mg-hd"><h3>要把哪一筆併進「'+esc(mgName(me))+'」？</h3><button type="button" class="mg-x" data-mgclose aria-label="關閉">✕</button></div>'+
    (rows?'<div class="mg-list">'+rows+'</div><button type="button" class="btn primary mg-go" data-mggo="'+k+'" disabled>併成一筆</button><p class="mg-note">只列同一欄（'+(stage==='making'?'製作中':'待取貨')+'）的訂單。</p>'
      :'<p class="mg-note">同一欄沒有別的訂單可以併。</p>')+'</div>';
  document.body.appendChild(mgBox);var f=mgBox.querySelector('.mg-pick')||mgBox.querySelector('.mg-x');if(f)f.focus()}
function mgDo(dst,src){var a=ORDERS[dst],b=ORDERS[src];if(!a||!b||dst===src)return;snap('併單 '+mgName(a));
  var mark=function(o){o.platform='併:'+dst+'|'+(Number(o.fee)||0)+'|'+(o.platform||'');o.fee=0};
  mgKids(src).forEach(function(c){var o=ORDERS[c];mgUnmark(o);mark(o)});mark(b);
  oexp[dst]=1;mgClose();render();scheduleSave();toast('🔗 併成一筆：'+mgName(a),true)}
function mgSplit(dst){var kids=mgKids(dst);if(!kids.length)return;snap('拆回 '+mgName(ORDERS[dst]));
  kids.forEach(function(c){mgUnmark(ORDERS[c])});render();scheduleSave();toast('✂️ 拆回 '+(kids.length+1)+' 筆',true)}
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-mgopen],[data-mgsplit],[data-mgpick],[data-mggo],[data-mgclose]');if(!t)return;
  e.preventDefault();e.stopPropagation();var d=t.dataset;
  if(d.mgopen){var p=d.mgopen.split('|');mgPick(p[0],p[1]);return}
  if(d.mgsplit){mgSplit(d.mgsplit);return}
  if(d.mgpick){mgSel=d.mgpick;[].forEach.call(mgBox.querySelectorAll('[data-mgpick]'),function(b){b.setAttribute('aria-pressed',String(b===t))});mgBox.querySelector('[data-mggo]').disabled=false;return}
  if(d.mggo){if(mgSel)mgDo(d.mggo,mgSel);return}
  if(d.mgclose!==undefined)mgClose()},true);
document.addEventListener('keydown',function(e){if(mgBox&&e.key==='Escape'){e.preventDefault();mgClose()}});

/* 12/3 「併單後的品項沒有辦法刪掉」: the ✎ edit form only let her change 數量, with no way to drop one item (only 整筆刪).
   Each row now ends with 🗑: first tap arms it (「刪？」), second tap removes that item, with 復原 on the toast. Works for any order,
   merged or not; a merged card's form lists both orders' items, so this deletes from whichever order the item belongs to. */
var oeDelArm=null;
var _oeHTML=oeditHTML;oeditHTML=function(o,list,st){var h=_oeHTML(o,list,st);
  list.forEach(function(it){var a=oeDelArm===it.id;
    h=h.replace(new RegExp('(data-oq="'+it.id+'"[^>]*><span class="u">[^<]*</span>)</div>'),'$1<button type="button" class="oe-del'+(a?' on':'')+'" data-oidel="'+it.id+'" aria-label="'+(a?'確定刪掉 ':'刪掉 ')+esc(it.name)+'">'+(a?'刪？':'🗑')+'</button></div>')});
  return h};
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-oidel]');if(!t)return;e.preventDefault();e.stopPropagation();
  var id=t.dataset.oidel,it=byId(id);if(!it)return;
  if(oeDelArm!==id){oeDelArm=id;render();return}
  oeDelArm=null;snap('刪除 '+it.name);items.splice(items.indexOf(it),1);delete oSel[id];render();scheduleSave();toast('已刪除：'+it.name,true)},true);

/* ---------- 12/3 全家 tracking ----------
   Some sellers ship by 全家 店到店, not 7-11 交貨便. An order whose 取貨 cell starts with 全家 shows 取貨「全家 …」 (no 7-11 prefix)
   and its 查貨態 opens the FamiPort query page (copying the number). A 交貨便／物流單號 alone is now enough to show the 貨態 block.
   One-off: she sent 三明治自己來's 物流編號 16356186259 (全家) on 12/3; put it on that open order until it arrives; a number means it was sent, so 寄出 = the order's 出貨日 if none. Idempotent, so a page
   left open elsewhere that saves the old row only delays it to the next load; no localStorage needed.
   12/4: she had already moved it to 待取貨 (arrived) on 12/2, so the number never attached; now also fills orders waiting at the store.
   12/4: its ✉ link pointed at the shop's 訂單查詢驗證碼 mail (no order number in it) — unlink that one mail.
   12/4: its 到店日 said 12/2 (= 出貨日, from moving the card by hand); she says the 全家 到店 notice came 12/4 → 12/4. */
var FAMI_URL='https://fmec.famiport.com.tw/FP_Entrance/QueryBox';
function omFami(o){return /^全家/.test(String(o&&o.store||''))}
var _omDetF=omDetail;omDetail=function(o){var h=_omDetF(o);if(!h||!omFami(o))return h;
  return h.replace('<dt>取貨</dt><dd>7-11 ','<dt>取貨</dt><dd>').replace('href="'+TRACK_URL+'"','href="'+FAMI_URL+'"').replace('🔍 訂單查詢 ↗','🔍 全家訂單查詢 ↗').replace('<dt>交貨便單號</dt>','<dt>物流編號</dt>')};
function famiFill(){if(isoD(TODAY)>'2026-12-20')return 0;var n=0;
  Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(!o)return;if(/三明治自己來|辣三/.test(o.seller||'')&&o.arrived&&o.arrivedOn==='2026-12-02'&&o.date==='2026-12-02'){o.arrivedOn='2026-12-04';n++}if(/三明治自己來|辣三/.test(o.seller||'')&&/ACUX6DP9zmCVEC7APEKFNibPmE2d9CIjxPFObmQ/.test(o.mail||'')){o.mail='';n++}if(o.track)return;
    if(!/三明治自己來|辣三/.test(o.seller||''))return;
    if(!items.some(function(x){return x.order===k&&(x.status==='making'||x.status==='shipping')}))return;
    o.track='16356186259';if(!o.store)o.store='全家';if(!o.sentOn&&o.date&&o.date<=isoD(TODAY))o.sentOn=o.date;n++});
  return n}
var _famiImp=importState;importState=function(s){var r=_famiImp.apply(this,arguments);if(famiFill()){try{scheduleSave()}catch(_){}}return r};

/* ===== 12/4 進貨流程 (in-): four scenarios, shop / netizen lists, shipping per scenario, 合購 fee split =====
   Approved mockup https://claude.ai/artifact/NswhbC9gC1pRDz52zCSMV8 (v7). The three board columns stay as they are.
   - 情境: shop 自己跟店家 / group 團主開團 / coop 合購 (new, berry pink 🧺) / resale 收購
   - 對方是誰: shop + group pick a 店家 (group also picks IG/Threads/LINE); coop + resale pick a 網友 + platform
   - 品項: shop + group take the shop automatically; coop + resale pick a 店家 per item
   - 怎麼寄: shop 賣貨便 / 官網 (7-11 / 全家 / 宅配); group 賣貨便; coop + resale 面交 / 賣貨便
   - 運費: coop = total ÷ people (my share is saved)
   - 店家 and 網友 are two lists (BRANDS[n].kind; defaults Yolan riaat Lexi + sellers of 收購/合購 orders)
   - the 品牌 panel becomes 店家與網友: tabs, rename everywhere (orders, items, notes), move between lists, netizen platform */
SOURCE.coop = SOURCE.coop || {label: '網友合購', emoji: '🧺'};
SRCS.coop = '合購'; SRC_COL.coop = '#c0567a'; BUILTIN_SRC.coop = 1;
var IN_SC = [['shop', '🏬', '自己跟店家買', '我直接下單給店家'], ['group', '📣', '網友團主開團', '我跟團，一團一家店'],
  ['coop', '🧺', '跟網友合購', '一起下單、平分運費'], ['resale', '👥', '跟網友收購', '別人下好單，我買過來']];
var IN_NET0 = [], IN_PL = ['IG', 'Threads', 'LINE'];
function inNetMap() {
  var m = {};
  IN_NET0.forEach(function (n) { m[n] = 1 });
  Object.keys(ORDERS).forEach(function (k) { var o = ORDERS[k]; if ((o.source === 'resale' || o.source === 'coop') && o.seller) m[o.seller] = 1 });
  Object.keys(BRANDS).forEach(function (b) { var x = BRANDS[b] || {}; if (x.kind === '網友') m[b] = 1; else if (x.kind === '店家') delete m[b] });
  return m;
}
function inIsNet(n) { return !!inNetMap()[n] }
function inNets() { var m = inNetMap(); return Object.keys(m).filter(function (b) { return !(BRANDS[b] && BRANDS[b].kind === '店家') }) }
function inShops() { var m = inNetMap(); return allBrands().filter(function (b) { return !m[b] }) }
function inNetSc(k) { return k === 'coop' || k === 'resale' }
function inShipOpts(k) { return k === 'shop' ? [['myship', '🏪', '賣貨便'], ['web', '🌐', '官網出貨']] : k === 'group' ? [['myship', '🏪', '賣貨便']] : [['meet', '🤝', '面交'], ['myship', '🏪', '賣貨便']] }
var IN_VIA = [['7-11', '🏪'], ['全家', '🏪'], ['宅配', '🏠']];
function inFix(f) {
  if (!IN_SC.some(function (s) { return s[0] === f.source })) f.source = 'shop';
  var op = inShipOpts(f.source).map(function (x) { return x[0] });
  if (op.indexOf(f.ship) < 0) f.ship = op[0];
  if (f.ship === 'web' && !f.via) f.via = '7-11';
  f.pickup = f.ship === 'meet' ? '面交' : f.ship === 'web' ? (f.via === '宅配' ? '宅配' : '超商') : (f.source === 'shop' ? '超商' : '寄貨便');
  if (f.source === 'shop') f.platform = '';
  else if (IN_PL.indexOf(f.platform) < 0) f.platform = '';
}
function inSplit(f) { var t = +f.feeTotal || 0, n = Math.max(1, Math.round(+f.feeN || 0)); return t && (+f.feeN || 0) >= 1 ? Math.round(t / n) : 0 }
function inPlatBtns(cur) {
  return '<div class="in-pl" role="group" aria-label="平台">' + IN_PL.map(function (k) {
    return '<button type="button" data-inplat="' + k + '" aria-pressed="' + (cur === k) + '">' + platIco(k) + PLAT[k].label + '</button>' }).join('') + '</div>';
}
function inPick(kind, attrs, val, ph) {
  return '<input ' + attrs + ' list="brandList" data-inkind="' + kind + '" autocomplete="off" value="' + esc(val || '') + '" placeholder="' + ph + '">';
}
formHTML = function () {
  inFix(form);
  var sc = form.source, net = inNetSc(sc), meet = form.pickup === '面交';
  if (meet && form.status === 'making') form.status = 'shipping';
  var h = '<form class="panel in-form" id="inForm" novalidate><div class="drawer-h"><h2><span class="e" aria-hidden="true">' + catIco(CATS[0]) + '</span> 進貨單 · 專業版</h2><button type="button" class="icon-x" data-act="form" aria-label="關閉">✕</button></div>';
  // 1. 選情境
  h += '<span class="flabel">這單是誰開的</span><div class="in-sc" role="group" aria-label="情境">' + IN_SC.map(function (s) {
    return '<button type="button" data-srcf="' + s[0] + '" aria-pressed="' + (sc === s[0]) + '" style="--sc:' + srcColor(s[0]) + '"><span class="e" aria-hidden="true">' + s[1] + '</span><b>' + s[2] + '</b><small>' + s[3] + '</small></button>' }).join('') + '</div>';
  // 2. 對方是誰
  if (!net) {
    h += '<label><span class="flabel">店家</span>' + inPick('shop', 'data-f2="seller"', form.seller, '哪一家店，打字可以新增') + '</label>';
    if (sc === 'group') h += '<div><span class="flabel">在哪裡開團</span>' + inPlatBtns(form.platform) + '</div>';
  } else {
    h += '<label><span class="flabel">' + (sc === 'coop' ? '跟誰合購' : '跟誰收購') + '</span>' + '<input data-f2="seller" autocomplete="off" value="' + esc(form.seller || '') + '" placeholder="網友名字">' + '</label>';
    h += '<div><span class="flabel">在哪個平台</span>' + inPlatBtns(form.platform) + '</div>';
  }
  // 3. 品項
  h += '<span class="flabel in-h">品項' + (net ? '<small>每項選店家，可以好幾家</small>' : (form.seller ? '<small>店家都是「' + esc(form.seller) + '」</small>' : '')) + '</span>';
  h += '<div class="fpaste"><span class="flabel">貼上清單，自動拆品項</span><textarea data-f2="pasteTxt" rows="4" aria-label="貼上清單" placeholder="把 LINE／IG 的文字直接貼進來，例如：\n3️⃣瓜瓜\n桂花貝體/藍莓乳酪$135\n黑莓球夾心貝果（檸檬乳酪）$80 x2">' + esc(form.pasteTxt || '') + '</textarea><button type="button" class="btn fsplit" data-act="fsplit"><span class="e" aria-hidden="true">✂️</span> 拆解，填進下面</button>' + (form.splitMsg ? '<p class="fsplit-msg" role="status">' + form.splitMsg + '</p>' : '') + '</div>';
  form.rows.forEach(function (r, i) {
    h += '<div class="frow">' + (net ? inPick('shop', 'class="full" data-r="' + i + '" data-rk="brand" aria-label="店家"', r.brand, '這項是哪一家店') : '') +
      '<input class="full" data-r="' + i + '" data-rk="name" placeholder="品名，例如：伯爵藍莓乳酪" value="' + esc(r.name) + '" aria-label="品名">' +
      '<label><span class="flabel">數量</span><span class="uwrap"><input type="number" step="0.5" min="0.5" data-r="' + i + '" data-rk="qty" value="' + r.qty + '" placeholder="' + (r.cat === 'slice' ? '幾' + (r.unit || '顆') : '幾顆，半顆填 0.5') + '">' + (r.cat === 'slice' ? '<button type="button" class="u ub" data-runit="' + i + '" title="換單位">' + (r.unit || '顆') + ' ⇄</button>' : '<span class="u">' + cat(r.cat).unit + '</span>') + '</span></label>' +
      '<label><span class="flabel">單價</span><input type="number" min="0" data-r="' + i + '" data-rk="price" placeholder="一顆多少錢" value="' + r.price + '"></label>' +
      '<div class="full"><span class="flabel">分類</span><div class="catseg" role="group" aria-label="分類">' + CATS.map(function (c) { return '<button type="button" data-rcat="' + i + ':' + c.id + '" aria-pressed="' + (c.id === r.cat) + '"><span class="e" aria-hidden="true">' + catIco(c) + '</span>' + esc(c.label) + '</button>' }).join('') + '</div></div>' +
      (form.rows.length > 1 ? '<button type="button" class="linkbtn drop" data-dropr="' + i + '">移除這項</button>' : '') + '</div>';
  });
  h += '<button type="button" class="linkbtn" data-act="addrow">＋ 再加一顆</button>';
  // 4. 怎麼寄
  var so = inShipOpts(sc);
  h += '<span class="flabel">怎麼寄</span><div class="seg2 pk in-ship" role="group" aria-label="怎麼寄">' + so.map(function (x) {
    return '<button type="button" data-inship="' + x[0] + '" aria-pressed="' + (form.ship === x[0]) + '"><span class="e" aria-hidden="true">' + x[1] + '</span> ' + x[2] + '</button>' }).join('') + '</div>';
  if (form.ship === 'web') h += '<div class="seg2 pk in-via" role="group" aria-label="官網寄到哪">' + IN_VIA.map(function (x) {
    return '<button type="button" data-invia="' + x[0] + '" aria-pressed="' + (form.via === x[0]) + '"><span class="e" aria-hidden="true">' + x[1] + '</span> ' + x[0] + '</button>' }).join('') + '</div>';
  if (meet) h += '<p class="pk-note">面交不用等出貨，直接放進「待取貨」</p>';
  // 現在在哪一站
  h += '<span class="flabel">現在在哪一站</span><div class="seg4" role="group" aria-label="階段">' + STAGES.map(function (st) { var off = meet && st.id === 'making'; return '<button type="button" data-st="' + st.id + '" aria-pressed="' + (form.status === st.id) + '"' + (off ? ' disabled' : '') + '><span class="e" aria-hidden="true">' + stIcon(st) + '</span>' + st.label + (off ? '<span class="sub">面交不用</span>' : '') + '</button>' }).join('') + '</div>';
  if (form.status === 'making') h += '<label><span class="flabel">出貨日</span>' + dateBox('data-f2="date"', form.date, '店家說哪天寄出') + '</label>';
  if (form.status === 'shipping' && meet) h += '<label><span class="flabel">面交日期</span>' + dateBox('data-f2="date"', form.date, '約好哪天面交') + '</label>';
  if (form.status === 'fridge') h += '<label><span class="flabel">放哪個家</span><select data-f2="home">' + HOMES.map(function (k) { return '<option' + (form.home === k ? ' selected' : '') + '>' + k + '</option>' }).join('') + '</select></label>';
  // 5. 運費
  if (sc === 'coop') {
    var my = inSplit(form);
    h += '<span class="flabel">運費</span><div class="in-fee"><label><span class="flabel">總運費</span><input type="number" min="0" data-f2="feeTotal" value="' + (form.feeTotal || '') + '" placeholder="整單運費"></label><span class="in-div" aria-hidden="true">÷</span><label><span class="flabel">幾個人分</span><input type="number" min="1" step="1" data-f2="feeN" value="' + (form.feeN || '') + '" placeholder="人數"></label></div>' +
      '<p class="in-my" id="inMy">' + (my ? '我的那份 ' + money(my) : '填好就會算出我的那份') + '</p>';
  } else h += '<label><span class="flabel">運費／其他費用（選填）</span><input type="number" min="0" data-f2="fee" value="' + (form.fee || '') + '" placeholder="' + (sc === 'group' ? '團主開的運費' : sc === 'resale' ? '對方說的運費' : '運費多少，沒有就空著') + '"></label>';
  h += '<div class="fsum" id="fsum">' + fsum() + '</div>';
  h += '<button type="submit" class="btn primary big freeze"><span class="e" aria-hidden="true">🧾</span> 送出，印出進貨單</button>';
  h += '<div class="fmsg" id="fmsg" role="status">' + flash + '</div></form>';
  return h;
};
/* the total uses my share of the 合購 fee */
var _inFsum = fsum; fsum = function () { if (form.source !== 'coop') return _inFsum(); var f = form.fee; form.fee = inSplit(form); var h = _inFsum(); form.fee = f; return h };
/* submit: fill each item's shop, map 怎麼寄 to pickup / store, register new names in the right list */
var _inSubmit = submitForm; submitForm = function () {
  inFix(form);
  var sc = form.source, net = inNetSc(sc), seller = (form.seller || '').trim(), rows = form.rows.filter(function (r) { return r.name.trim() && +r.qty > 0 });
  if (!net && !seller) { var bs = {}; rows.forEach(function (r) { if (r.brand.trim()) bs[r.brand.trim()] = 1 }); var k = Object.keys(bs); if (k.length === 1) seller = form.seller = k[0] }
  if (rows.length && !seller) { flash = '<span class="err">' + (net ? '要填是跟哪位網友。' : '要填是哪一家店。') + '</span>'; render(); return }
  if (rows.length && net && rows.some(function (r) { return !r.brand.trim() })) { flash = '<span class="err">每個品項要選是哪一家店。</span>'; render(); return }
  if (!net) form.rows.forEach(function (r) { r.brand = seller });
  if (sc === 'coop') form.fee = inSplit(form);
  var ship = form.ship, via = form.via, plat = form.platform, made = null, _add = addOrder;
  addOrder = function (o) { var id = _add(o); made = id; return id };
  try { _inSubmit() } finally { addOrder = _add }
  if (!made || !ORDERS[made]) return;
  var o = ORDERS[made];
  if (ship === 'web' && via !== '宅配') o.store = via;
  inKind(seller, net ? '網友' : '店家');
  rows.forEach(function (r) { if (r.brand.trim()) inKind(r.brand.trim(), '店家') });
  if (net && plat) { BRANDS[seller] = BRANDS[seller] || {}; if (!BRANDS[seller].plat) BRANDS[seller].plat = plat }
  scheduleSave();
};
/* a name typed for the first time lands in the list it was typed into; known names keep their list */
function inKind(n, kind) {
  if (!n) return;
  var known = !!BRANDS[n] || allBrands().indexOf(n) >= 0 || IN_NET0.indexOf(n) >= 0;
  if (!BRANDS[n]) BRANDS[n] = {};
  if (!known || (kind === '網友') !== inIsNet(n) && !BRANDS[n].kind) BRANDS[n].kind = kind;
}
/* the shared brand dropdown (nb_brand.js) shows only the list that fits the box */
var _inBpB = bpBrands; bpBrands = function () { var k = bpIn && bpIn.getAttribute('data-inkind'); if (k === 'net') return inNets(); return _inBpB().filter(function (b) { return !inIsNet(b) }) };
var _inBpD = bpDraw; bpDraw = function () {
  _inBpD(); if (!bpEl || !bpIn) return;
  var k = bpIn.getAttribute('data-inkind'), nw = bpEl.querySelector('.bp-new');
  if (nw) nw.textContent = '＋ 新增' + (k === 'net' ? '網友' : '店家') + '「' + nw.getAttribute('data-bp') + '」';
  var em = bpEl.querySelector('.bp-empty'); if (em && k) em.textContent = k === 'net' ? '打字就能新增網友' : '打字就能新增店家';
};
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-bp]');
  if (t && bpIn && bpIn.getAttribute('data-inkind')) { var n = t.getAttribute('data-bp').trim(); if (n) { inKind(n, bpIn.getAttribute('data-inkind') === 'net' ? '網友' : '店家') } }
  if (!showForm) return;
  if (t = e.target.closest('[data-srcf]')) { var was = inNetSc(form.source), now = inNetSc(t.dataset.srcf); if (was !== now) { form.seller = ''; form.platform = '' } if (!now) form.rows.forEach(function (r) { if (inIsNet(r.brand)) r.brand = '' }); return }
  if (t = e.target.closest('[data-inship]')) { e.stopPropagation(); form.ship = t.dataset.inship; inFix(form); if (form.pickup === '面交' && form.status === 'making') form.status = 'shipping'; render(); return }
  if (t = e.target.closest('[data-invia]')) { e.stopPropagation(); form.via = t.dataset.invia; render(); return }
  if (t = e.target.closest('[data-inplat]')) { e.stopPropagation(); form.platform = form.platform === t.dataset.inplat ? '' : t.dataset.inplat; render(); return }
}, true);
document.addEventListener('input', function (e) {
  var t = e.target; if (!showForm || !t.matches || !t.matches('[data-f2="feeTotal"],[data-f2="feeN"]')) return;
  form[t.dataset.f2] = t.value; var my = inSplit(form), p = document.getElementById('inMy'), s = document.getElementById('fsum');
  if (p) p.textContent = my ? '我的那份 ' + money(my) : '填好就會算出我的那份'; if (s) s.innerHTML = fsum();
});
/* ---------- cards: 團購 shows the shop (logo + name) with 「團購 · IG」; 合購 gets its own colour ---------- */
function inGroupShop(o, list) {
  var b = {}; list.forEach(function (it) { if (it.brand && it.brand !== '未填' && !inIsNet(it.brand)) b[it.brand] = (b[it.brand] || 0) + 1 }); var k = Object.keys(b);
  if (k.length === 1) return k[0];
  if (o.seller && !inIsNet(o.seller)) return o.seller;
  return k.sort(function (x, y) { return b[y] - b[x] })[0] || '';
}
var _inCard = ocardHTML; ocardHTML = function (o, list, st) {
  var h = _inCard(o, list, st);
  if (!o || oedit === o.id || o.source !== 'group') return h;
  var shop = inGroupShop(o, list);
  if (shop) {
    var src = brandLogoSrc(shop);
    h = h.replace(/<span class="oc-logo[^"]*"[^>]*>[\s\S]*?<\/span>/, src ? '<span class="oc-logo"><img class="oc-blogo" src="' + esc(src) + '" alt=""></span>' : '<span class="oc-logo in-av" style="--h:' + brandHue(shop) + '">' + esc(Array.from(shop)[0]) + '</span>');
    h = h.replace(/<span class="oc-name">[\s\S]*?<\/span>/, '<span class="oc-name">' + esc(shop) + '</span>');
  }
  if (o.platform && PLAT[o.platform]) h = h.replace(/(<span class="oc-tag"[^>]*><span class="l">)[^<]*(<\/span><span class="s">)[^<]*/, '$1團購 · ' + esc(o.platform) + '$2團購 · ' + esc(o.platform));
  return h;
};
/* ---------- 店家與網友 panel ---------- */
var inBrTab = 'shop', inRen = null, inMvArm = null;
brandsHTML = function () {
  inBrTab = 'shop';
  var shops = inShops(), nets = inNets(), list = inBrTab === 'net' ? nets : shops;
  var h = '<div class="drawer-scrim" data-act="brands"></div><aside class="drawer" aria-label="店家"><div class="panel"><div class="drawer-h"><h2><span class="e" aria-hidden="true">🏷️</span> 店家</h2><button type="button" class="icon-x" data-act="brands" aria-label="關閉">✕</button></div>' +
        '<p class="note">' + (inBrTab === 'shop' ? '點「上傳」選圖片，或填 IG 帳號自動抓頭貼。點 ✎ 改名字，用到這個名字的訂單、品項、心得會一起改。不是店家的名字按「不是店家」就不會再出現在這裡和店家選單。' : '點平台換圖示，點 ✎ 改名字。分錯的可以「移到店家」。') + '</p><div class="brl">';
  list.forEach(function (b) {
    var x = BRANDS[b] || {}, s = inBrTab === 'shop' ? brandLogoSrc(b) : '', av = '<span class="br-av" style="--h:' + brandHue(b) + '">' + (s ? '<img src="' + esc(s) + '" alt="" onerror="this.replaceWith(document.createTextNode(\'' + esc(Array.from(b)[0]) + '\'))">' : inBrTab === 'net' && x.plat && PLAT[x.plat] ? PLAT[x.plat].svg : esc(Array.from(b)[0])) + '</span>';
    var name = inRen === b ? '<span class="in-ren"><input data-inrenv="' + esc(b) + '" value="' + esc(b) + '" aria-label="新名字"><button type="button" class="mini primary" data-inrenok="' + esc(b) + '">存</button></span>' : '<span class="in-nm"><b>' + esc(b) + '</b><button type="button" class="in-pen" data-inren="' + esc(b) + '" aria-label="改 ' + esc(b) + ' 的名字">✎</button></span>';
    var mv = '<button type="button" class="mini in-mv' + (inMvArm === b ? ' danger' : '') + '" data-inmv="' + esc(b) + '">' + (inMvArm === b ? '確定？' : '不是店家') + '</button>';
    if (inBrTab === 'shop') h += '<div class="brr">' + av + '<div class="br-m">' + name +
      '<div class="br-in"><span class="at">@</span><input data-brig="' + esc(b) + '" value="' + esc(igHandle(x.ig)) + '" placeholder="IG 帳號" autocapitalize="off" aria-label="' + esc(b) + ' IG 帳號">' + (igHandle(x.ig) ? '<a class="br-go" href="https://www.instagram.com/' + esc(igHandle(x.ig)) + '/" target="_blank" rel="noopener">IG ↗</a>' : '') + '</div>' +
      '<input data-brurl="' + esc(b) + '" value="' + esc(x.url || '') + '" placeholder="官網網址（選填）" inputmode="url" aria-label="' + esc(b) + ' 官網網址"></div>' +
      '<div class="in-acts"><label class="mini br-up">' + (s ? '換 logo' : '上傳') + '<input type="file" accept="image/*" data-brfile="' + esc(b) + '" hidden></label>' + (s ? '<button type="button" class="mini" data-brclr="' + esc(b) + '" aria-label="清除 ' + esc(b) + ' 的 logo">清除</button>' : '') + mv + '</div></div>';
    else h += '<div class="brr">' + av + '<div class="br-m">' + name + inNetPlat(b, x.plat) + '</div><div class="in-acts">' + mv + '</div></div>';
  });
  if (!list.length) h += '<p class="note">還沒有' + (inBrTab === 'shop' ? '店家' : '網友') + '。</p>';
  return h + '</div></div></aside>';
};
function inNetPlat(b, cur) { return '<div class="in-pl sm" role="group" aria-label="' + esc(b) + ' 的平台">' + IN_PL.map(function (k) { return '<button type="button" data-innp="' + esc(b) + '|' + k + '" aria-pressed="' + (cur === k) + '">' + platIco(k) + PLAT[k].label + '</button>' }).join('') + '</div>' }
function inRename(a, b) {
  b = bpClean(b); if (!b || a === b) return false;
  snap('改名 ' + a + ' → ' + b);
  Object.keys(ORDERS).forEach(function (k) { if (ORDERS[k].seller === a) ORDERS[k].seller = b });
  items.forEach(function (it) { if (it.brand === a) it.brand = b });
  (eaten || []).forEach(function (e) { if (e.b === a) e.b = b; if (e.brand === a) e.brand = b });
  var wasNet = inIsNet(a), x = Object.assign({}, BRANDS[a] || {}, BRANDS[b] || {}); delete BRANDS[a];
  if (wasNet) x.kind = '網友'; BRANDS[b] = x;
  return true;
}
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-inbt],[data-inren],[data-inrenok],[data-inmv],[data-innp]'); if (!t) return;
  e.stopPropagation();
  if (t.dataset.inbt) { inBrTab = t.dataset.inbt; inRen = null; inMvArm = null; render(); return }
  if (t.dataset.inren) { inRen = t.dataset.inren; inMvArm = null; render(); var i = document.querySelector('[data-inrenv]'); if (i) { i.focus(); i.select() } return }
  if (t.dataset.inrenok) { var a = t.dataset.inrenok, inp = document.querySelector('[data-inrenv]'), v = inp ? inp.value.trim() : ''; inRen = null; if (inRename(a, v)) { render(); scheduleSave(); toast('已改名：' + a + ' → ' + v, true) } else render(); return }
  if (t.dataset.inmv) { var n = t.dataset.inmv; if (inMvArm !== n) { inMvArm = n; render(); return } inMvArm = null; snap('移動 ' + n); BRANDS[n] = BRANDS[n] || {}; BRANDS[n].kind = inIsNet(n) ? '店家' : '網友'; render(); scheduleSave(); toast(n + ' 不會再出現在店家清單', true); return }
  if (t.dataset.innp) { var p = t.dataset.innp.split('|'), x = BRANDS[p[0]] = BRANDS[p[0]] || {}; snap('平台 ' + p[0]); x.plat = x.plat === p[1] ? '' : p[1]; if (!x.kind) x.kind = '網友'; render(); scheduleSave(); return }
}, true);
document.addEventListener('keydown', function (e) {
  var t = e.target; if (!t.matches || !t.matches('[data-inrenv]')) return;
  if (e.key === 'Enter') { e.preventDefault(); var ok = document.querySelector('[data-inrenok]'); if (ok) ok.click() }
  if (e.key === 'Escape') { inRen = null; render() }
});
/* the sheet's 來源 list may come back without 合購 */
var _inImp = importState; importState = function (s) { var r = _inImp.apply(this, arguments); if (!SOURCE.coop) SOURCE.coop = {label: '網友合購', emoji: '🧺'}; return r };
/* the same four scenarios (same order, same words) in the 簡易版 and wherever the source buttons appear; no free-text 新增來源 */
var IN_SHORT = {shop: '自己跟店家', group: '團主開團', coop: '合購', resale: '收購'};
var _inSrcB = srcButtons; srcButtons = function (attr, cur) {
  var h = IN_SC.map(function (s) { return '<button type="button" ' + attr + '="' + s[0] + '" aria-pressed="' + (cur === s[0]) + '"><span class="e" aria-hidden="true">' + s[1] + '</span> ' + IN_SHORT[s[0]] + '</button>' }).join('');
  var rest = _inSrcB(attr, cur).replace(new RegExp('<button type="button" ' + attr + '="(shop|group|coop|resale)"[^>]*>[\\s\\S]*?</button>', 'g'), '');
  return h + rest;
};
ADDSRC = '';
/* toolbar: 🏷️ 品牌 → 🏷️ 店家與網友 */
var _inRender = render; render = function () { var r = _inRender.apply(this, arguments); var b = document.querySelector('.btn[data-act="brands"]'); if (b && !b.dataset.inl) { b.dataset.inl = 1; b.innerHTML = '<span class="e" aria-hidden="true">🏷️</span> 店家' } return r };
/* test hook (local preview only, never inside Apps Script) */
if (!(window.google && google.script)) window.__inT = function () { return {form: form, ORDERS: ORDERS, items: items, BRANDS: BRANDS, inIsNet: inIsNet, showForm: showForm, setNR: function (v) { NR_OK = v }} };

/* 12/4 obvious junk, fixed where it is shown (and saved back):
   - a seller that is just a 來源 name (「網友合購」) is not a person → empty
   - an order linked to a 賣貨便 email (訂單編號／交貨便單號) is not 面交 → 寄貨便, so its 貨態 shows */
function inTidy() {
  var labels = {}, ch = false; Object.keys(SOURCE).forEach(function (k) { if (SOURCE[k] && SOURCE[k].label) labels[SOURCE[k].label] = 1 });
  Object.keys(ORDERS).forEach(function (k) { var o = ORDERS[k];
    if (o.seller && labels[o.seller]) { o.seller = ''; ch = true }
    if ((o.ono || o.track) && o.pickup === '面交') { o.pickup = o.source === 'shop' ? '超商' : '寄貨便'; ch = true } });
  return ch;
}
var _inRender2 = render; render = function () { var ch = inTidy(); var r = _inRender2.apply(this, arguments); if (ch && mode !== 'loading') scheduleSave(); return r };

/* ---------- 12/4 心得 prev / next (approved 12/4, mockup JXvrBpZuvXKU7bG6pMyjn6 v2) ----------
   Reading a note, she can move to the previous / next note without closing it.
   Order = the note rows visible in the list behind (current grouping and sort); only notes that open as a
   read view (nrFilled) take part, so moving never drops her into an empty editor.
   Desktop: quiet glass ‹ › buttons outside the card, white with the note's name on hover; ← → keys too
   (the photo viewer keeps ← → while it is open).
   Phone (≤720px): the card sits centred and narrower with a deeper shadow, two card edges peek below it,
   and a horizontal swipe on the card flings it away tilted while the next one rises from the stack.
   A swipe that starts on the photo strip still scrolls the photos; a short swipe springs back. */
var NV_PHONE = window.matchMedia ? matchMedia('(max-width:720px)') : {matches: false};
var NV_SVG = {'-1': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', '1': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'};
function nvOrder() {
  var out = [];
  [].forEach.call(document.querySelectorAll('.nl-e[data-review]'), function (r) {
    if (!r.offsetHeight) return; var j = +r.dataset.review;
    if (eaten[j] && nrFilled(eaten[j]) && out.indexOf(j) < 0) out.push(j);
  });
  return out;
}
/* the read-view markup of note j, without opening it (nrRead writes into fx; give it a throwaway box) */
function nvCardHTML(j) {
  var o = fxOpen, keep = fx, keepI = nlRvI, cap = '';
  fxOpen = function (h) { cap = h; fx = document.createElement('div'); return fx };
  try { _nvRead(j) } finally { fxOpen = o; fx = keep; nlRvI = keepI }
  var d = document.createElement('div'); d.innerHTML = cap; var rv = d.querySelector('.rv.nr');
  return rv ? rv.innerHTML : '';
}
function nvOpen(j, from) { nvFrom = from || 0; nrRead(j) }
var nvFrom = 0;
var _nvRead = nrRead; nrRead = function (i) {
  _nvRead.apply(this, arguments);
  if (!fx) return;
  var card = fx.querySelector('.rv.nr'); if (!card) return;
  var ord = nvOrder(), at = ord.indexOf(i);
  if (at < 0) { /* 12/7 opened from an older dated line of a merged row: use that row's place */
    var li = document.querySelector('.nl-e [data-review="' + i + '"]'), row = li && li.closest('.nl-e[data-review]');
    if (row) at = ord.indexOf(+row.dataset.review);
  }
  if (at < 0) return;
  var nb = {'-1': ord[at - 1], '1': ord[at + 1]};
  fx.classList.add('nv-on');
  if (nvFrom) { card.classList.add(nvFrom === 'q' ? 'nv-quiet' : nvFrom > 0 ? 'nv-in-r' : 'nv-in-l'); nvFrom = 0 }
  /* phone: the next / previous card waits beside this one (12/7: was two card edges peeking below) */
  [1].forEach(function (k) { var b = document.createElement('div'); b.className = 'nv-back nv-b' + k; b.setAttribute('aria-hidden', 'true'); fx.insertBefore(b, card) });
  /* desktop: ‹ › beside the card */
  ['-1', '1'].forEach(function (d) {
    var j = nb[d]; if (j == null) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nv-btn ' + (d < 0 ? 'nv-l' : 'nv-r'); b.dataset.nv = d;
    var nm = nbName(eaten[j].n); b.setAttribute('aria-label', (d < 0 ? '上一篇：' : '下一篇：') + nm);
    b.innerHTML = NV_SVG[d] + '<span class="nv-tip">' + (d < 0 ? '上一篇 · ' : '下一篇 · ') + esc(nm) + '</span>';
    fx.appendChild(b);
  });
  var box = fx;
  function place() {
    if (!box.isConnected) { removeEventListener('resize', place); return }
    var q = card.getBoundingClientRect();
    [].forEach.call(box.querySelectorAll('.nv-btn'), function (b) {
      if (NV_PHONE.matches) { b.style.left = (q.left + q.width / 2 + (b.dataset.nv < 0 ? -64 : 16)) + 'px'; b.style.top = (q.bottom + 16) + 'px' }
      else { b.style.left = (b.dataset.nv < 0 ? q.left - 24 - 48 : q.right + 24) + 'px'; b.style.top = '' }
    });
    [].forEach.call(box.querySelectorAll('.nv-back'), function (b) { b.style.height = card.offsetHeight + 'px' });
  }
  place(); addEventListener('resize', place);
  box.addEventListener('click', function (ev) { var b = ev.target.closest('[data-nv]'); if (!b) return; if (NV_PHONE.matches) slide(b.dataset.nv); else nvOpen(nb[b.dataset.nv], +b.dataset.nv) });
  /* keys */
  function key(ev) {
    if (!box.isConnected) { document.removeEventListener('keydown', key); return }
    if (nrBox || ev.defaultPrevented || ev.altKey || ev.metaKey || ev.ctrlKey) return;
    var t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var d = ev.key === 'ArrowLeft' ? '-1' : ev.key === 'ArrowRight' ? '1' : ''; if (!d || nb[d] == null) return;
    ev.preventDefault(); document.removeEventListener('keydown', key); nvOpen(nb[d], +d);
  }
  document.addEventListener('keydown', key);
  /* phone swipe — 12/7 her ask: 「滑動很怪，滑掉就沒了，我要可以左右滑動的」. The card no longer flies off tilted: it moves
     sideways with the finger and the neighbour slides in beside it, like turning a page; let go early and both slide back. */
  var x0 = null, y0 = 0, dx = 0, lock = '', t0 = 0, b1 = box.querySelector('.nv-b1'), shown = '', busy = false, GAP = 16;
  function setT(el, v) { el.style.setProperty('transform', v, 'important') }
  function side(d) { if (nb[d] == null) return; if (shown !== d) { b1.innerHTML = nvCardHTML(nb[d]); b1.classList.add('nv-show'); shown = d } }
  function put(x, anim) {
    var w = card.offsetWidth || 1, tr = anim ? 'transform .3s cubic-bezier(.2,.8,.2,1)' : 'none';
    card.style.transition = b1.style.transition = tr;
    setT(card, 'translate(-50%,-50%) translateX(' + x + 'px)');
    if (shown) setT(b1, 'translate(-50%,-50%) translateX(' + (x + (shown === '1' ? 1 : -1) * (w + GAP)) + 'px)');
  }
  function slide(d) {
    if (busy || nb[d] == null) return; busy = true; side(d);
    if (dx === 0) put(0, false);
    void card.offsetWidth; put((d === '1' ? -1 : 1) * ((card.offsetWidth || 1) + GAP), true);
    setTimeout(function () { busy = false; if (box.isConnected) nvOpen(nb[d], 'q') }, 300);
  }
  card.addEventListener('touchstart', function (ev) {
    if (busy || !NV_PHONE.matches || ev.touches.length !== 1 || ev.target.closest('.nr-strip,button')) { x0 = null; return }
    x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; dx = 0; lock = ''; t0 = Date.now();
  }, {passive: true});
  card.addEventListener('touchmove', function (ev) {
    if (x0 === null) return; var mx = ev.touches[0].clientX - x0, my = ev.touches[0].clientY - y0;
    if (!lock) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; lock = Math.abs(mx) > Math.abs(my) ? 'x' : 'y' }
    if (lock !== 'x') return;
    if (ev.cancelable) ev.preventDefault();
    var d = mx < 0 ? '1' : '-1'; dx = nb[d] == null ? mx * 0.25 : mx;   // end of the list: a small rubber band
    side(d); put(dx, false);
  }, {passive: false});
  card.addEventListener('touchend', function () {
    if (x0 === null) return; x0 = null; if (lock !== 'x') return;
    var w = card.offsetWidth || 1, d = dx < 0 ? '1' : '-1', fast = Math.abs(dx) > 40 && Date.now() - t0 < 250;
    box._swiped = Date.now();
    if (nb[d] != null && (Math.abs(dx) > w * 0.28 || fast)) slide(d);
    else { put(0, true); dx = 0; setTimeout(function () { if (!busy) { b1.classList.remove('nv-show'); shown = '' } }, 300) }
  });
  box.addEventListener('click', function (ev) { if (box._swiped && Date.now() - box._swiped < 400) { ev.stopPropagation(); ev.preventDefault() } }, true);
};
if (!(window.google && google.script)) window.__nvT = function () { return nvOrder().map(function (j) { return nbName(eaten[j].n) }) };

/* ---------- 12/4 冷凍庫「＋加入」 (approved 12/4, mockup RafRNLW5xbBVLZdrd1uLyp; v2 same day after her notes) ----------
   Bagels someone gave her go straight into the freezer, no order.
   v2: the button is the same component as 「＋訂單」 (same class, same text pattern, same size; only an invisible bigger
   tap area on the phone), and the form pops up in the middle like the 心得 card (same .rv card, outline, shadow,
   centred on the phone) instead of the side drawer; 分類 uses the same picture buttons as the 心得 editor.
   Fields: 品名 (required) · 店家 (optional, shop picker) · 分類 (guessed while typing; default = most common in the
   freezer) · 幾顆 (0.5 steps) · 放哪 (default = the freezer on screen) · 「＋ 再加一樣」.
   Saved like pasted freezer rows: order none, added = today. */
var fz = null;
function fzClean(s) { return String(s || '').replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim() }
function fzTopCat() {
  var n = {}; items.forEach(function (it) { if (it.status === 'fridge') n[it.cat] = (n[it.cat] || 0) + (+it.qty || 0) });
  var best = (CATS[0] || {}).id; Object.keys(n).forEach(function (k) { if (cat(k).id === k && (n[best] == null || n[k] > n[best])) best = k });
  return best;
}
function fzRow() { return {name: '', brand: '', cat: fzTopCat(), qty: 1, set: false} }
function fzSync() {
  if (!fz || !fx) return;
  [].forEach.call(fx.querySelectorAll('[data-fzk]'), function (el) { var r = fz.rows[+el.dataset.fzr]; if (r) r[el.dataset.fzk] = el.value });
}
function fzCard() {
  var brands = {}; items.forEach(function (it) { if (it.brand && it.brand !== '未填') brands[it.brand] = 1 });
  var h = '<div class="nr-top"><span class="fz-ttl"><span aria-hidden="true">🎁</span> 加進冷凍庫</span>' +
    '<button type="button" class="nr-ic" data-fzx aria-label="關閉" title="關閉">✕</button></div>' +
    '<p class="fz-sub">別人送的，直接放進冷凍庫，不用建訂單。</p>' +
    '<datalist id="brandList">' + Object.keys(brands).map(function (b) { return '<option value="' + esc(b) + '">' }).join('') + '</datalist>';
  fz.rows.forEach(function (r, i) {
    h += '<section class="fz-row' + (i ? ' nr-blk' : '') + '">' +
      (fz.rows.length > 1 ? '<div class="fz-rh"><h3>第 ' + (i + 1) + ' 樣</h3><button type="button" class="fz-drop" data-fzdrop="' + i + '">移除</button></div>' : '') +
      '<label class="fz-f"><h3>品名</h3><input data-fzr="' + i + '" data-fzk="name" value="' + esc(r.name) + '" placeholder="必填" autocomplete="off"></label>' +
      '<label class="fz-f"><h3>店家</h3>' + inPick('shop', 'data-fzr="' + i + '" data-fzk="brand"', r.brand, '不知道可以空著') + '</label>' +
      '<div class="rv-cat fz-f"><h3>分類</h3><div class="rv-cats fz-cats" role="group" aria-label="分類">' + CATS.map(function (c) {
        return '<button type="button" data-fzcat="' + i + '|' + c.id + '" aria-pressed="' + (r.cat === c.id) + '"><span class="nb-pi">' + catIco(c) + '</span>' + esc(c.label) + '</button>' }).join('') + '</div></div>' +
      '<div class="fz-f"><h3>幾顆</h3><div class="fz-step"><button type="button" data-fzstep="' + i + '|-1" aria-label="少一顆">－</button><input type="number" inputmode="decimal" step="0.5" min="0.5" data-fzr="' + i + '" data-fzk="qty" value="' + esc(String(r.qty)) + '" aria-label="幾顆"><button type="button" data-fzstep="' + i + '|1" aria-label="多一顆">＋</button></div></div>' +
      '</section>';
  });
  h += '<button type="button" class="fz-more" data-fzmore>＋ 再加一樣</button>';
  h += '<div class="rv-cat fz-f"><h3>放哪個冷凍庫</h3><div class="rv-cats fz-home" role="group" aria-label="放哪個冷凍庫">' + HOMES.map(function (k) {
    return '<button type="button" data-fzhome="' + k + '" aria-pressed="' + (fz.home === k) + '">' + k + '</button>' }).join('') + '</div></div>';
  if (fz.err) h += '<p class="fz-err" role="alert">' + esc(fz.err) + '</p>';
  return h + '<div class="rv-foot"><button type="button" class="pill" data-fzx>取消</button><button type="button" class="pill save" data-fzsave>放進冷凍庫</button></div>';
}
function fzDraw(focus) {
  var card = fx && fx.querySelector('.rv.fz-rv'); if (!card) return;
  var top = card.scrollTop; card.innerHTML = fzCard(); card.scrollTop = top;
  if (focus) { var el = card.querySelector(focus); if (el) el.focus() }
}
function fzStart() {
  fz = {home: here, rows: [fzRow()], err: ''};
  fxOpen('<div class="fx-scrim" data-fzx></div><div class="rv fz-rv" role="dialog" aria-label="加進冷凍庫"></div>');
  fzDraw('[data-fzk="name"]');
  var box = fx;
  box.addEventListener('click', function (e) {
    var t = e.target.closest('[data-fzx],[data-fzcat],[data-fzhome],[data-fzmore],[data-fzdrop],[data-fzsave],[data-fzstep]'); if (!t) return;
    e.preventDefault(); fzSync();
    if (t.hasAttribute('data-fzx')) { fz = null; fxClose(); return }
    if (t.dataset.fzcat) { var p = t.dataset.fzcat.split('|'), r = fz.rows[+p[0]]; r.cat = p[1]; r.set = true;
      [].forEach.call(t.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === t)) }); return }
    if (t.dataset.fzhome) { fz.home = t.dataset.fzhome; [].forEach.call(t.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === t)) }); return }
    if (t.hasAttribute('data-fzmore')) { var last = fz.rows[fz.rows.length - 1], nr = fzRow(); nr.brand = last.brand; fz.rows.push(nr); fz.err = '';
      fzDraw('[data-fzr="' + (fz.rows.length - 1) + '"][data-fzk="name"]'); var c = box.querySelector('.rv.fz-rv'), s = c && c.querySelectorAll('.fz-row'); if (s && s.length) s[s.length - 1].scrollIntoView({block: 'nearest'}); return }
    /* 12/9 (approved): 幾顆 as － n ＋, one tap a bagel, never below half */
    if (t.dataset.fzstep) { var q = t.dataset.fzstep.split('|'), rq = fz.rows[+q[0]]; rq.qty = Math.max(0.5, (+rq.qty || 0) + (+q[1])); t.parentNode.querySelector('input').value = rq.qty; return }
    if (t.dataset.fzdrop) { fz.rows.splice(+t.dataset.fzdrop, 1); fzDraw(); return }
    if (t.hasAttribute('data-fzsave')) fzSave();
  });
  /* guess the 分類 from the name while she types, until she picks one herself */
  box.addEventListener('input', function (e) {
    var el = e.target; if (!fz || !el.matches('[data-fzk="name"]')) return;
    var r = fz.rows[+el.dataset.fzr]; if (!r) return; r.name = el.value; if (r.set || !el.value.trim()) return;
    var nm = norm(el.value), prev = items.filter(function (it) { return norm(it.name) === nm })[0];
    var g = guessCat(el.value, '', prev || null); if (!g || !g.cat || (g.guess && !prev)) return; r.cat = g.cat;
    var row = el.closest('.fz-row'), bx = row && row.querySelector('.fz-cats');
    if (bx) [].forEach.call(bx.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.fzcat === el.dataset.fzr + '|' + g.cat)) });
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !bpEl) { fz = null; fxClose(); return }
    if (e.key === 'Enter' && e.target.matches('input') && !bpEl) { e.preventDefault(); fzSave() }
  });
}
function fzSave() {
  fzSync();
  var rows = fz.rows.filter(function (r) { return r.name.trim() });
  if (!rows.length) { fz.err = '至少填一個品名。'; fzDraw('[data-fzk="name"]'); return }
  if (rows.some(function (r) { return !(+r.qty > 0) })) { fz.err = '幾顆要大於 0。'; fzDraw(); return }
  snap('加進冷凍庫 ' + rows.length + ' 樣');
  var day = isoD(TODAY), home = fz.home;
  rows.forEach(function (r) {
    var c = r.cat || fzTopCat(), b = fzClean(r.brand);
    items.push({id: nid('i'), name: r.name.trim(), qty: +r.qty, cat: c, unit: c === 'slice' ? '顆' : '', guess: false, brand: b || '未填', status: 'fridge', order: null, home: home, price: 0, added: day});
  });
  fz = null; fxClose();
  if (here !== home) here = home;
  render(); toast('🧊 ' + rows.map(function (r) { return r.name.trim() }).join('、') + ' 放進' + home + '冷凍庫了', true);
}
document.addEventListener('click', function (e) { if (e.target.closest('[data-fzadd]')) { e.preventDefault(); fzStart() } });
/* the button on the freezer column: same component as 「＋訂單」 */
var _fzRender = render; render = function () {
  var r = _fzRender.apply(this, arguments);
  var h = document.querySelector('.col.st-fridge .col-h');
  if (h && !h.querySelector('[data-fzadd]')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mini addord fz-add'; b.setAttribute('data-fzadd', ''); b.setAttribute('aria-label', '加進冷凍庫'); b.textContent = '＋加入'; h.insertBefore(b, h.querySelector('.cnt')) }
  return r;
};

/* ---------- 12/5 冷凍庫清單「拖曳排序」 (her spec: Drag to Reorder) ----------
   Each row: ⠿ handle on the left (already there), order number on the right (new, dr-n).
   Press a row (mouse: anywhere on it; finger: on ⠿) → it lifts (a little bigger, deeper shadow, accent outline) and moves up/down only.
   Target index from where its middle is (rows are about one row-height apart); the rows it passes glide up or down to make room.
   Let go → it springs into its new slot (back-out), then the order is saved and every number follows the new order.
   No extra library: transforms + Web Animations, same easing idea as GSAP back.out. Replaces the old ghost-clone drag for this list only;
   cards coming in from 待取貨 still use the old drag (that's how you put them away). */
var dr = null, drSkip = 0;
function drList() { return document.querySelector('.col.st-fridge .grp') }
function drRows(g) { return [].slice.call(g.querySelectorAll(':scope > .bcard')).filter(function (c) { return c.offsetHeight }) }
function drNum() {
  var g = drList(); if (!g) return;
  drRows(g).forEach(function (c, i) {
    var n = c.querySelector('.dr-n'); if (!n) { n = document.createElement('span'); n.className = 'dr-n'; n.setAttribute('aria-hidden', 'true'); c.appendChild(n) }
    n.textContent = i + 1; c.classList.add('dr-row');
  });
}
var _drRender = render; render = function () { var r = _drRender.apply(this, arguments); try { drNum() } catch (_) {} return r };
function drScroller(g) { var b = g.closest('.col-body'); return b && b.scrollHeight > b.clientHeight + 2 && getComputedStyle(b).overflowY !== 'visible' ? b : null }
function drScrollY() { return (dr.sc ? dr.sc.scrollTop : 0) + window.scrollY }
document.addEventListener('pointerdown', function (e) {
  var c = e.target.closest('.bcard'), g = drList();
  if (!c || !g || c.parentNode !== g || c.classList.contains('picking') || e.button > 0 || e.target.closest('button,a,input')) return;
  if (e.pointerType !== 'mouse' && !e.target.closest('.grip')) return;
  e.stopPropagation();                       // the old drag (page listener) stays out of this list
  if (e.pointerType !== 'mouse') e.preventDefault();
  dr = {el: c, g: g, id: c.dataset.id, x: e.clientX, y: e.clientY, py: e.clientY, on: false, pid: e.pointerId, touch: e.pointerType !== 'mouse'};
  if (dr.touch) drStart();
}, true);
function drStart() {
  var rows = drRows(dr.g), from = rows.indexOf(dr.el);
  dr.rows = rows; dr.from = dr.to = from; dr.sc = drScroller(dr.g); dr.sy0 = drScrollY();
  dr.top = rows.map(function (r) { return r.offsetTop }); dr.h = rows.map(function (r) { return r.offsetHeight });
  var gap = rows.length > 1 ? dr.top[1] - dr.top[0] - dr.h[0] : 8; dr.gap = gap; dr.pitch = dr.h[from] + gap;
  dr.on = true; dr.dy = 0;
  rows.forEach(function (r) { if (r !== dr.el) r.classList.add('dr-shift') });
  dr.el.classList.add('dr-lift'); document.body.classList.add('dr-busy');
  try { dr.el.setPointerCapture(dr.pid) } catch (_) {}
  if (navigator.vibrate && dr.touch) try { navigator.vibrate(8) } catch (_) {}
  drFrame();
}
function drPos() {
  var n = dr.rows.length, mid = dr.top[dr.from] + dr.dy + dr.h[dr.from] / 2, to = 0;
  for (var i = 0; i < n; i++) if (i !== dr.from && mid > dr.top[i] + dr.h[i] / 2) to++;   // ≈ (y ÷ row height), robust to uneven rows
  return Math.max(0, Math.min(n - 1, to));
}
function drLay() {
  dr.rows.forEach(function (r, i) {
    if (r === dr.el) return; var s = 0;
    if (dr.from < dr.to && i > dr.from && i <= dr.to) s = -dr.pitch;
    else if (dr.to < dr.from && i >= dr.to && i < dr.from) s = dr.pitch;
    r.style.transform = s ? 'translateY(' + s + 'px)' : '';
    var k = i; if (s < 0) k = i - 1; else if (s > 0) k = i + 1; if (i === dr.from) k = dr.to;
    var nn = r.querySelector('.dr-n'); if (nn) nn.textContent = k + 1;
  });
  var m = dr.el.querySelector('.dr-n'); if (m) m.textContent = dr.to + 1;
}
function drFrame() {
  if (!dr || !dr.on) return;
  dr.dy = dr.py - dr.y + drScrollY() - dr.sy0;
  var lo = -dr.top[dr.from], hi = dr.top[dr.rows.length - 1] + dr.h[dr.rows.length - 1] - dr.top[dr.from] - dr.h[dr.from];
  dr.dy = Math.max(lo - 12, Math.min(hi + 12, dr.dy));
  dr.el.style.transform = 'translateY(' + dr.dy + 'px) scale(1.03)';
  var to = drPos(); if (to !== dr.to) { dr.to = to; drLay() }
  // edge auto-scroll (page on the phone, the column on a desktop)
  var v = 0, top = dr.sc ? dr.sc.getBoundingClientRect().top : 70, bot = dr.sc ? dr.sc.getBoundingClientRect().bottom : innerHeight - 110;
  if (dr.py < top + 48) v = -Math.ceil((top + 48 - dr.py) / 6); else if (dr.py > bot - 48) v = Math.ceil((dr.py - bot + 48) / 6);
  if (v) { if (dr.sc) dr.sc.scrollTop += v; else window.scrollBy(0, v) }
  dr.raf = v ? requestAnimationFrame(drFrame) : 0;
}
document.addEventListener('pointermove', function (e) {
  if (!dr || e.pointerId !== dr.pid) return;
  if (!dr.on) { if (Math.abs(e.clientY - dr.y) + Math.abs(e.clientX - dr.x) < 6) return; drStart() }
  e.preventDefault(); dr.py = e.clientY; if (!dr.raf) drFrame();
}, {passive: false});
function drEnd(e, cancel) {
  if (!dr || (e && e.pointerId !== dr.pid)) return; var d = dr; dr = null;
  if (d.raf) cancelAnimationFrame(d.raf);
  if (!d.on) return;
  drSkip = Date.now(); document.body.classList.remove('dr-busy');
  var to = cancel ? d.from : d.to, y = 0;
  if (to > d.from) for (var i = d.from + 1; i <= to; i++) y += d.h[i] + d.gap;
  else for (var j = to; j < d.from; j++) y -= d.h[j] + d.gap;
  var fin = function () {
    d.rows.forEach(function (r) { r.style.transform = ''; r.classList.remove('dr-shift', 'dr-lift', 'dr-drop') });
    if (to === d.from) { drNum(); return }
    var it = byId(d.id), ids = d.rows.map(function (r) { return r.dataset.id }); ids.splice(d.from, 1); ids.splice(to, 0, d.id);
    if (!it) { render(); return }
    snap('排順序 ' + it.name);
    if (to < ids.length - 1) place(it, ids[to + 1], true); else place(it, ids[to - 1], false);
    render();
  };
  d.el.classList.add('dr-drop');
  if (reduceMotion || !d.el.animate) { fin(); return }
  var a = d.el.animate([{transform: 'translateY(' + d.dy + 'px) scale(1.03)'}, {transform: 'translateY(' + y + 'px) scale(1)'}],
    {duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards'});  // back.out
  d.el.style.transform = 'translateY(' + y + 'px)';
  a.onfinish = function () { fin(); try { a.cancel() } catch (_) {} };
}
document.addEventListener('pointerup', function (e) { drEnd(e, false) }, true);
document.addEventListener('pointercancel', function (e) { drEnd(e, true) }, true);
// a drag isn't a tap: don't open the row that was dragged
addEventListener('click', function (e) { if (Date.now() - drSkip < 400 && e.target.closest('.bcard')) { e.preventDefault(); e.stopPropagation() } }, true);

/* ---------- 12/5 吃了幾顆 (her ask: 「庫存清單我想要可以寫我吃了幾顆，像是一顆只吃 0.5 顆，就可以記錄心得，庫存也說還有半顆」) ----------
   In the freezer list, 吃掉 on a bagel / other item no longer takes a fixed amount: it opens the same 「吃了多少」 sheet the
   sourdough slices already use (.ep classes, unchanged look). Pick 半顆 / 1 顆 / 1 顆半 / 2 顆 / 全部; the sheet shows what is
   left. 記下來 → stock goes down by that much, the entry keeps the real amount, and the review sheet opens (or, if it was the
   last of it, the usual finish moment + rating). Stock reads 「半顆」「1 顆半」 instead of 0.5 / 1.5.
   12/6: basket mode too (she tapped a bagel → 吃掉 and it went straight to the review): it asks the same way, with the piece
   she picked (whole or ½) preselected. */
function eaAmt(n, u) {
  n = Math.round(n * 10) / 10; var w = Math.floor(n + 1e-9), r = Math.round((n - w) * 10) / 10;
  if (r === .5) return w ? w + ' ' + u + '半' : '半' + u;
  return fmt(n) + ' ' + u;
}
qtyTxt = function (it) { return eaAmt(+it.qty || 0, iu(it)) };
function eaPanel(it, pre) {
  var old = document.querySelector('.ep-wrap'); if (old) old.remove();
  var u = iu(it), q0 = Math.round((+it.qty || 0) * 10) / 10, c = cat(it.cat);
  var opts = [.5, 1, 1.5, 2].filter(function (a) { return a <= q0 + 1e-9 });
  if (q0 > 0 && opts.indexOf(q0) < 0) opts.push(q0);
  var amt = Math.min(pre > 0 ? pre : (c.per || 1), q0); if (opts.indexOf(amt) < 0) amt = opts[0] || q0;
  var el = document.createElement('div'); el.className = 'ep-wrap';
  function lab(a) { return a === q0 && a > 2 ? '全部 ' + eaAmt(a, u) : eaAmt(a, u) }
  function draw() {
    var left = Math.max(0, Math.round((q0 - amt) * 10) / 10);
    el.innerHTML = '<div class="ep-scrim" data-ea="x"></div><div class="ep" role="dialog" aria-label="吃了多少"><h3>😋 ' + esc(it.name) + '<small>' + esc(it.brand) + ' · 冰箱有 ' + eaAmt(q0, u) + '</small></h3>' +
      '<div class="ep-l">這次吃了</div><div class="ep-r">' + opts.map(function (a) { return '<button type="button" class="ep-c" data-eaa="' + a + '" aria-pressed="' + (a === amt) + '">' + lab(a) + '</button>' }).join('') + '</div>' +
      '<div class="ep-h ea-left">' + (left > 0 ? '吃完還剩 <b>' + eaAmt(left, u) + '</b>' : '吃完就沒有了') + '</div>' +
      '<div class="ep-b"><button type="button" class="btn" data-ea="x">取消</button><button type="button" class="btn primary" data-ea="ok">記下來，寫心得</button></div></div>';
  }
  draw(); document.body.appendChild(el);
  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ea],[data-eaa]'); if (!t) return;
    if (t.dataset.eaa) { amt = +t.dataset.eaa; draw(); return }
    if (t.dataset.ea === 'x') { el.remove(); return }
    if (t.dataset.ea === 'ok') {
      snap('吃掉 ' + it.name);
      it.qty = Math.max(0, Math.round((q0 - amt) * 10) / 10);
      eaten.unshift({d: md(TODAY), n: it.name, b: it.brand, per: amt, id: it.id});
      if (it.qty <= 0) it.status = 'done';
      el.remove(); render();
      if (it.status === 'done') { afterEat(it); return }
      toast('😋 吃了 ' + it.name + ' ' + eaAmt(amt, u) + '，還剩 ' + eaAmt(it.qty, u), true);
      setTimeout(function () { reviewSheet(0) }, 500);
    }
  });
}
// the list's 吃掉 button: slices keep their own sheet, everything else gets this one (capture, so the old one-tap eat never runs)
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-eat]'); if (!b) return;
  var it = byId(b.dataset.eat); if (!it || it.cat === 'slice' || it.status !== 'fridge') return;
  e.preventDefault(); e.stopImmediatePropagation(); eaPanel(it);
}, true);

/* ---------- 12/6 「製作中、已抵達的訂單，我寫了金額就要呈現出來」 ----------
   The order cards never showed money: 單價 (item.price, per piece) and 運費 (order.fee) were saved but only printed on the receipt.
   Folded card: the total sits at the end of the bottom row. Open card: each item row ends with its amount (單價 × 數量),
   then one line 小計 ＋ 運費 ＝ 共. Nothing filled → nothing shown. A shop order linked to its mail and no item prices uses the mail's 總額.
   The amount counts the items on this card (what she sees when it opens) plus 運費 once (a merged card already parks the joined fee). */
function oaSum(o, list) {
  var sub = 0, miss = 0, any = 0;
  list.forEach(function (it) { var p = +it.price || 0; if (p) { sub += p * (+it.qty || 0); any++ } else miss++ });
  var fee = +o.fee || 0;
  if (!any && +o.total) return {sub: 0, fee: 0, tot: +o.total, miss: 0, mail: true};
  if (!any && !fee) return null;
  return {sub: Math.round(sub), fee: fee, tot: Math.round(sub) + fee, miss: any ? miss : 0, mail: false};
}
function oaMoney(n) { return '$' + Math.round(n).toLocaleString() }
var _oaCard = ocardHTML; ocardHTML = function (o, list, st) {
  var h = _oaCard(o, list, st); if (!o || o.id === 'none' || oedit === o.id) return h;
  var s = oaSum(o, list); if (!s) return h;
  /* 12/16: the same amount only once on a card - when the open card already shows it as 到店要付／總額 in the 貨態 block, skip the bottom-row total and the 共 line */
  if (oexp[o.id] && (h.indexOf('<dd>$' + s.tot + '</dd>') >= 0 || h.indexOf('<dd>' + oaMoney(s.tot) + '</dd>') >= 0)) return h;
  // folded and open: the total at the end of the bottom row
  h = h.replace(/(<div class="oc-bot">[\s\S]*?)(<\/div>)/, function (m, a, b) { return a + '<span class="oa-tot" aria-label="金額 ' + s.tot + ' 元">' + oaMoney(s.tot) + '</span>' + b });
  if (!oexp[o.id]) return h;
  // open: each priced row ends with its amount
  list.forEach(function (it) { var p = +it.price || 0; if (!p) return;
    var k = 'data-oit="' + it.id + '"', i = h.indexOf(k); if (i < 0) return; var j = h.indexOf('</button>', i); if (j < 0) return;
    h = h.slice(0, j) + '<span class="oa-p">' + oaMoney(p * (+it.qty || 0)) + '</span>' + h.slice(j) });
  var line = '<div class="oa-sum">' + (s.mail ? '<span>信上的總額</span>' : (s.fee ? '<span>小計 ' + oaMoney(s.sub) + ' ＋ 運費 ' + oaMoney(s.fee) + '</span>' : '<span>小計</span>')) +
    (s.miss ? '<small>' + s.miss + ' 項沒填單價</small>' : '') + '<b>共 ' + oaMoney(s.tot) + '</b></div>';
  var a = h.lastIndexOf('<div class="oc-acts">');
  if (a < 0) { var it2 = h.lastIndexOf('<div class="oc-items">'); a = it2 < 0 ? -1 : h.indexOf('</div>', it2) + 6 }
  return a < 0 ? h : h.slice(0, a) + line + h.slice(a);
};

/* ---------- 12/6 「建立訂單時會跑出收據，但我沒存到的話，可以再設一個按鈕依照更新內容再印一次嗎」 ----------
   An open card gets 🧾 發票列印 next to 🔗 併單 (her name for it, 12/6). It prints the same receipt as when the order was made, from what the card holds now:
   its items with their current 數量／單價, this order's 運費, its stage. Merged cards print every item on the card. */
var _oaCard2 = ocardHTML; ocardHTML = function (o, list, st) {
  var h = _oaCard2(o, list, st); if (!o || o.id === 'none' || oedit === o.id || !oexp[o.id] || !list.length) return h;
  var a = '<span class="e" aria-hidden="true">🔗</span> 併單</button>', i = h.indexOf(a);
  var b = '<button type="button" class="mini mg-btn oa-rc" data-oarc="' + o.id + '|' + st.id + '"><span class="e" aria-hidden="true">🧾</span> Print</button>';
  return i < 0 ? h : h.slice(0, i + a.length) + b + h.slice(i + a.length);
};
addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-oarc]'); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  var p = t.dataset.oarc.split('|'), o = ORDERS[p[0]]; if (!o) return;
  var list = items.filter(function (x) { return x.order && mgRoot(x.order) === o.id && x.status === p[1] });
  printReceipt(list.map(function (x) { return {brand: x.brand || '', name: x.name, qty: x.qty, price: +x.price || 0} }), o, p[1], {msg: '🧾 發票印好了'});
  // a reprint files nothing new: the bottom button just puts the receipt away
  var f = typeof fx !== 'undefined' && fx && fx.querySelector('[data-fx="filed"]'); if (f) f.textContent = '收好了';
}, true);

/* ---------- 12/6 data-loss fix: 「🔄 用這份清單更新全部狀態」 ----------
   She pasted one new order (藍莓乳酪貝果 85 / 焙茶牛奶 85) and tapped 更新全部狀態. Its note says only freezer items missing from the
   list are marked eaten, but the code kept nothing but eaten items: 34 bagels in 冷凍庫／待取貨／製作中 vanished (the freezer ones
   were also logged as eaten), and the undo lives only in that open page.
   Now: 1) 更新全部狀態 only touches the freezer, as its note says; 待取貨 and 製作中 stay.
        2) It asks first: the first tap turns the button into 「確定？N 顆會記成吃掉」, the second tap does it.
        3) 「品名<Tab>85」 / 「品名 85」 (copied from a sheet or a chat) reads 85 as the price, not part of the name or a brand. */
/* 12/6 later: she called the replace-all button useless after it wiped her data. The button and its handler are gone from
   base.html, so applyParsed(true) can no longer be reached. Only the price reading below stays. */
var _pqParse = parseList;
parseList = function (txt) {
  var fixed = String(txt || '').split(/\r?\n/).map(function (l) {
    // a bare number at the end after a tab or space: 10 or more is the price, a small one after a tab is how many
    return l.replace(/[\t ]+(\d{2,5})\s*$/, function (m, d) { return +d >= 10 ? ' $' + d : m })
            .replace(/\t+(\d(?:\.\d)?)\s*$/, ' ×$1')
            .replace(/\t+/g, ' ');
  }).join('\n');
  return _pqParse(fixed);
};

/* ===== 12/2 (approved): 待辦細節、待閱讀自動標題、工作日誌只記工作、寄出信件的追蹤 ===== */
/* ---------- saving: tell the backend which to-dos this page has seen, so a to-do added by the 30-minute mail check survives ---------- */
var TD_SEEN={};
function dxSeen(){TD.forEach(function(t){TD_SEEN[t.id]=1})}
var _dxGot=deskGot;deskGot=function(r){_dxGot(r);dxSeen();if(dxOpen&&!tFind(dxOpen))dxClose();else dxDraw()};
deskSave=function(){if(deskSt!=='ok')return;clearTimeout(deskT);dxSeen();deskT=setTimeout(function(){var o={todos:TD,worklog:wlFlat(),seen:Object.keys(TD_SEEN)};if(!rdOld)o.reads=RD;deskCall('saveDesk',JSON.stringify(o))},500)};
function dxNew(){return !!(deskSt==='local'||deskMeta.v16)}

/* ---------- to-do details ---------- */
function dxParse(s){try{var o=JSON.parse(s||'');return o&&typeof o==='object'?o:null}catch(_){return null}}
function tHasDet(t){var o=dxParse(t.sub);return !!(o&&(o.info||o.secs||o.note))}
function tSub(t){var o=dxParse(t.sub);if(o&&!(o.info||o.secs||o.note))o=null;if(o){o.info=o.info||[];o.secs=o.secs||[];o.note=o.note||'';return o}
  var m=t.mail&&mFind(t.mail),d=m&&dxParse(m.det);return {info:d?d.info||[]:[],secs:d?JSON.parse(JSON.stringify(d.secs||[])):[],note:''}}
function tSubSet(t,o){var by=tBy(t);delete o.by;if(by)o.by=1;t.sub=(o.info.length||o.secs.some(function(s){return s.items.length})||o.note)?JSON.stringify(o):by?'{"by":1}':''}
function tProg(t){var o=tSub(t),n=0,k=0;o.secs.forEach(function(s){s.items.forEach(function(i){n++;if(i.done)k++})});return n?{k:k,n:n}:null}
var _dxRow=todoRow;todoRow=function(t){var h=_dxRow(t);if(tEdit===t.id)return h;
  var p=tProg(t),o=tSub(t),more=p||o.note||o.info.length;
  h=h.replace('<div class="tmain">','<div class="tmain" data-topen="'+t.id+'" role="button" tabindex="0" aria-label="看細節：'+esc(t.t)+'">');
  if(p)h=h.replace('<div class="tmeta">','<div class="tmeta"><span class="dx-prog'+(p.k===p.n?' all':'')+'" title="小項目做了 '+p.k+'／'+p.n+'">準備 '+p.k+'/'+p.n+'<i><b style="width:'+Math.round(p.k/p.n*100)+'%"></b></i></span>');
  else if(more)h=h.replace('<div class="tmeta">','<div class="tmeta"><span class="dx-has" title="有備註">📝</span>');
  return h};
var dxOpen=null,dxEl=null,dxPage='',dxEd=null;
function dxClose(){dxOpen=null;if(dxEl){dxEl.hidden=true;dxEl.innerHTML=''}document.documentElement.classList.remove('dx-lock')}
function dxDraw(){if(!dxOpen)return;var t=tFind(dxOpen);if(!t){dxClose();return}
  if(!dxEl){dxEl=document.createElement('div');dxEl.className='dx-wrap';document.body.appendChild(dxEl)}
  var keep=dxEl.querySelector('.dx-b'),st=keep?keep.scrollTop:0,o=tSub(t),p=tProg(t),m=t.mail&&mFind(t.mail),s=SRCI[t.src]||SRCI.me;
  var h='<div class="dx-scrim" data-dxclose></div><section class="dx-sh" tabindex="-1" role="dialog" aria-modal="true" aria-label="'+esc(t.t)+'">'+
    '<div class="dx-grab" aria-hidden="true"></div><header class="dx-h">'+(dxEd==='title'?'<input class="dx-ed dx-ted" data-dxsave="title" value="'+esc(t.t)+'" aria-label="待辦標題" enterkeyhint="done">':'<button type="button" class="dx-t" data-dxedit="title" aria-label="改標題：'+esc(t.t)+'">'+esc(t.t)+'<span class="dx-pen" aria-hidden="true">✎</span></button>')+'<div class="tmeta">'+catTag(t.cat)+
    (p?'<span class="dx-prog'+(p.k===p.n?' all':'')+'">準備 '+p.k+'/'+p.n+'<i><b style="width:'+Math.round(p.k/p.n*100)+'%"></b></i></span>':'')+
    '<span class="tsrc">'+s[0]+'<span>'+(m?esc(m.from):s[1])+'</span></span>'+(t.due?'<span class="dx-due">'+(tBy(t)?md(parseD(t.due))+'（'+wd(t.due)+'）前完成':'哪天做 '+md(parseD(t.due))+'（'+wd(t.due)+'）')+'</span>':'')+'</div>'+
    '<button type="button" class="dx-x" data-dxclose aria-label="關閉">✕</button></header><div class="dx-b">';
  if(!dxNew())h+='<div class="dx-old">後台還是舊版：細節先記在這台裝置，貼上新的 Code.gs 後才會存到試算表。</div>';
  if(o.info.length)h+='<div class="dx-info">'+o.info.map(function(x,i){return i?'<span>'+esc(x)+'</span>':'<b>'+esc(x)+'</b>'}).join('')+'</div>';
  o.secs.forEach(function(sc,si){if(!sc.items.length)return;
    h+='<div class="dx-sec"><h3>'+esc(sc.h)+'</h3>'+sc.items.map(function(it,ii){var k=si+'-'+ii;
      return '<div class="dx-ck'+(it.done?' on':'')+'"><button type="button" class="box'+(it.done?' on':'')+'" data-dxck="'+k+'" aria-label="'+(it.done?'改回沒做：':'做好了：')+esc(it.t)+'"></button>'+
        (dxEd===k?'<span class="dx-it"><input class="dx-ed" data-dxsave="'+k+'" value="'+esc(it.t)+'" aria-label="改這項" enterkeyhint="done"><input class="dx-ed dx-sm" data-dxsavesm="'+k+'" value="'+esc(it.sm||'')+'" placeholder="補充（可空白）" aria-label="補充說明" enterkeyhint="done"></span>':'<button type="button" class="dx-it" data-dxedit="'+k+'" aria-label="改這項：'+esc(it.t)+'"><span class="dx-itt">'+esc(it.t)+'<span class="dx-pen" aria-hidden="true">✎</span></span>'+(it.sm?'<small>'+esc(it.sm)+'</small>':'')+'</button>')+'<button type="button" class="dx-del" data-dxdel="'+k+'" aria-label="刪掉這項：'+esc(it.t)+'">✕</button></div>'}).join('')+'</div>'});
  h+='<label class="dx-lbl" for="dx-add">'+(o.secs.length?'再加一項':'小項目')+'</label><div class="dx-addrow"><input id="dx-add" data-dxadd placeholder="＋ 加一項，按 Enter" enterkeyhint="done" autocomplete="off"><button type="button" class="mini" data-dxaddbtn>加</button></div>'+
    '<label class="dx-lbl" for="dx-note">備註</label><textarea id="dx-note" data-dxnote rows="3" placeholder="想到什麼寫在這裡">'+esc(o.note)+'</textarea></div>'+
    '<footer class="dx-f">'+(m&&m.url?'<a class="btn" href="'+esc(m.url)+'" target="_blank" rel="noopener">在 Gmail 開啟</a>':'<button type="button" class="btn dx-danger" data-dxtdel>刪除</button>')+
    '<span class="sp"></span><button type="button" class="btn primary" data-dxclose>完成</button></footer></section>';
  dxEl.innerHTML=h;dxEl.hidden=false;document.documentElement.classList.add('dx-lock');var b=dxEl.querySelector('.dx-b');if(b)b.scrollTop=st}
function dxSave(t,o){tSubSet(t,o);demoSaved('待辦');render();dxDraw()}
function dxAdd(){var t=tFind(dxOpen),inp=dxEl&&dxEl.querySelector('[data-dxadd]');if(!t||!inp)return;var v=inp.value.trim();if(!v){inp.focus();return}
  var o=tSub(t),sc=o.secs.filter(function(s){return s.h==='小項目'})[0];if(!sc){sc={h:'小項目',items:[]};o.secs.push(sc)}sc.items.push({t:v,sm:''});dxSave(t,o);
  var n=dxEl.querySelector('[data-dxadd]');if(n)n.focus()}
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-topen],[data-dxclose],[data-dxck],[data-dxdel],[data-dxaddbtn],[data-dxtdel]');if(!x)return;var d=x.dataset;
  if(d.topen){var inner=e.target.closest('a,button');if(inner&&inner!==x)return;e.preventDefault();e.stopPropagation();dxOpen=d.topen;dxPage=current();dxDraw();var c=dxEl.querySelector('.dx-sh');if(c)c.focus({preventScroll:true});return}
  e.preventDefault();var t=tFind(dxOpen);
  if(d.dxclose!==undefined){dxClose();return}
  if(!t)return;
  if(d.dxck){var q=d.dxck.split('-'),o=tSub(t),it=o.secs[+q[0]].items[+q[1]];it.done=it.done?0:1;dxSave(t,o);return}
  if(d.dxdel){var q2=d.dxdel.split('-'),o2=tSub(t),gone=o2.secs[+q2[0]].items.splice(+q2[1],1)[0];o2.secs=o2.secs.filter(function(s){return s.items.length});dxSave(t,o2);toast('刪掉：'+gone.t,false);return}
  if(d.dxaddbtn!==undefined){dxAdd();return}
  if(d.dxtdel!==undefined){TD.splice(TD.indexOf(t),1);dxClose();demoSaved('待辦');render();toast('🗑 已刪除：'+t.t,false)}},true);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&dxOpen){if(dxEd){dxEd=null;dxDraw();return}dxClose();return}
  if(e.key!=='Enter'||e.isComposing)return;var t=e.target;
  if(t.matches&&t.matches('[data-dxadd]')){e.preventDefault();dxAdd()}
  else if(t.matches&&t.matches('[data-topen]')){e.preventDefault();dxOpen=t.dataset.topen;dxPage=current();dxDraw()}},true);
document.addEventListener('change',function(e){var t=e.target;if(!t.matches||!t.matches('[data-dxnote]'))return;var td=tFind(dxOpen);if(!td)return;var o=tSub(td);o.note=t.value.trim();tSubSet(td,o);demoSaved('待辦');render()},true);
/* page change closes the panel */
var _dxRender=render;render=function(){_dxRender.apply(this,arguments);if(dxOpen&&current()!==dxPage)dxClose()};

/* mail suggestion: show what the mail lists; adding it copies the list into the to-do */
var _dxCard=mailCard;mailCard=function(m){var h=_dxCard(m),d=dxParse(m.det);if(!d||m.st!=='new')return h;
  var all=[];d.secs.forEach(function(s){s.items.forEach(function(i){all.push(i.t)})});if(!all.length)return h;
  return h.replace('</p>','</p><div class="mdet">📋 信裡列了 '+all.length+' 項要準備：'+esc(all.slice(0,3).join('、'))+(all.length>3?'…':'')+'</div>')};
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-madd]');if(!x)return;var m=mFind(x.dataset.madd);if(!m||!m.det)return;
  var t=TD.filter(function(y){return y.mail===m.id&&!tHasDet(y)}).pop();if(!t)return;var d=dxParse(m.det);if(d){t.sub=JSON.stringify(tBy(t)?{info:d.info||[],secs:d.secs||[],note:'',by:1}:{info:d.info||[],secs:d.secs||[],note:''});render()}},true);

/* ---------- 待閱讀：title + description from the page itself ---------- */
var RD_WALLED=/(^|\.)(instagram\.com|threads\.net|threads\.com|facebook\.com|fb\.watch)$/i,dxPeeked={},dxAsk={};
var DX_PEEK_LOCAL={'github.com':{t:'Skel Sans Version 1.001',desc:'Restored Chinese font metadata. Glyphs unchanged.',walled:false},'instagram.com':{t:'@haileys.murmur 的 IG 影片',desc:'',walled:true}};
function rLong(s){s=String(s||'');return s.length>24||/\n/.test(s)||(s.length>12&&/[，。！？!?～]/.test(s))}
function rPlaceholder(r){return !r.t||/ 的連結$/.test(r.t)||r.t===r.site}
function rPeek(r){if(dxPeeked[r.id]||!dxNew())return;dxPeeked[r.id]=1;r.peeking=1;
  var done=function(p){delete r.peeking;p=p||{};if(p.t&&(rPlaceholder(r)||r.t===r._g))r.t=p.t;delete r._g;
    if(p.desc)r.desc=p.desc;deskSave();if(current()==='reading')render()};
  if(deskSt==='local'){setTimeout(function(){done(DX_PEEK_LOCAL[r.site]||{t:'',desc:''})},900);return}
  google.script.run.withSuccessHandler(done).withFailureHandler(function(){delete r.peeking;if(current()==='reading')render()}).peekLink(r.url)}
/* her two existing links: a long pasted caption moves to 備註, then read the real title */
function rBackfill(){RD.forEach(function(r){if(r.read)return;if((r.t.length>40||/\n/.test(r.t))&&!r.note){r.note=r.t;r.t=r._g=rGuessTitle(r.url)}if(!r.desc&&rPlaceholder(r))rPeek(r)})}
rAdd=function(){var inp=page.querySelector('[data-rin]');if(!inp)return;var raw=inp.value,p=rParse(raw);
  if(!p){toast('要貼上一個連結（http 開頭）',false);return}
  if(RD.some(function(r){return r.url===p.url&&!r.read})){toast('這個連結已經在清單裡了',false);inp.value='';return}
  var note='',t=p.t,g=rGuessTitle(p.url);if(rLong(t)){note=t;t=g}
  var r={id:'r'+Date.now().toString(36),t:t,url:p.url,site:p.site,cat:rNewCat,note:note,added:isoD(TODAY),read:'',desc:'',_g:g};
  RD.unshift(r);inp.value='';rPeek(r);deskSave();render();toast('🔖 存好了，正在讀這個網頁…',false)};
function rIco(site){var c=/github/.test(site)?'#24292f':/instagram/.test(site)?'#d62976':/threads/.test(site)?'#101010':/facebook|fb\./.test(site)?'#1877f2':/youtube|youtu\.be/.test(site)?'#e62117':'#7d8590';
  return '<span class="rd-ico" style="background:'+c+'" aria-hidden="true">'+esc((site||'?').charAt(0).toUpperCase())+'</span>'}
readPage=function(){deskInit();
  if(deskSt==='loading'||deskSt==='err')return deskWait('待閱讀','🔖','Read later');
  var h='<header class="ph"><div class="eyebrow">Read later</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">🔖</span>待閱讀</h1><p class="lede">看到想讀的連結先丟進來，有空再讀。'+(deskSt==='local'?' <span class="sample">本機預覽 · 範例</span>':'')+'</p></div></div></header>';
  if(rdOld)return h+'<div class="card note">後台還是舊版，存不了待閱讀。照步驟頁貼上新的 Code.gs、部署新版本後重新整理就能用。</div>';
  if(deskSt==='ok'||deskSt==='local')rBackfill();
  var open=RD.filter(function(r){return !r.read}),done=RD.filter(function(r){return r.read}).sort(function(a,b){return a.read<b.read?1:-1}),cats=rCats();
  h+='<div class="input-row rd-in"><input data-rin placeholder="貼上連結，或「一段文字＋連結」" aria-label="連結" inputmode="url" enterkeyhint="done"><select data-rnewcat aria-label="分類">'+cats.map(function(c){return '<option'+(c===rNewCat?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><button class="btn primary" type="button" data-radd>加入</button></div>';
  var used=cats.filter(function(c){return open.some(function(r){return r.cat===c})});
  if(rCat!=='全部'&&used.indexOf(rCat)<0)rCat='全部';
  if(used.length>1)h+='<div class="chips">'+['全部'].concat(used).map(function(c){var n=c==='全部'?open.length:open.filter(function(r){return r.cat===c}).length;return '<button class="chip" type="button" data-rcatf="'+esc(c)+'" aria-pressed="'+(rCat===c)+'">'+esc(c)+' <span class="n">'+n+'</span></button>'}).join('')+'</div>';
  var list=open.filter(function(r){return rCat==='全部'||r.cat===rCat}).sort(function(a,b){return a.added<b.added?1:-1});
  function row(r){var p=(r.read||r.added||'').split('-'),d=p.length===3?(+p[1])+'/'+(+p[2]):'',site=r.site||rSite(r.url),walled=RD_WALLED.test(site),line=r.desc||(walled?r.note:'');
    if(rEdit===r.id)return '<div class="row rd-row"><button type="button" class="box'+(r.read?' on':'')+'" data-rdone="'+r.id+'" aria-label="'+(r.read?'改回沒讀':'讀完了')+'"></button><div class="grow"><input class="rd-ed" data-rtitle="'+r.id+'" value="'+esc(r.t)+'" aria-label="標題" placeholder="標題" enterkeyhint="done"><input class="rd-ed rd-ed2" data-rdesc="'+r.id+'" value="'+esc(r.desc||r.note||'')+'" aria-label="說明" placeholder="說明（可空白）" enterkeyhint="done"><div class="rd-edfoot"><a class="mini rd-open" href="'+esc(r.url)+'" target="_blank" rel="noopener">打開連結 ↗</a><span class="sub">按 Enter 或 ✓ 存好</span></div></div>'+
      '<select class="rd-cat" data-rcatset="'+r.id+'" aria-label="分類">'+rCats().map(function(c){return '<option'+(c===r.cat?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><button type="button" class="rd-del" data-rok aria-label="完成">✓</button></div>';
    var ask=walled&&!r.desc&&!r.note&&!r.read&&!r.peeking&&!rPlaceholder(r);
    return '<div class="row rd-row'+(r.read?' done':'')+'"><button type="button" class="box'+(r.read?' on':'')+'" data-rdone="'+r.id+'" aria-label="'+(r.read?'改回沒讀':'讀完了')+'"></button>'+
      '<div class="grow rd-m"><a class="rd-link" href="'+esc(r.url)+'" target="_blank" rel="noopener"><div class="rd-t">'+(r.peeking?'<span class="rd-load"><i></i>正在讀這個網頁…</span>':esc(r.t))+'</div>'+
      (line&&!r.peeking?'<div class="rd-d">'+esc(line)+'</div>':'')+'<div class="sub">'+rIco(site)+esc(site)+(d?' · '+(r.read?d+' 讀完':d+' 加入'):'')+'<span class="rd-cat2">'+esc(r.cat||'其他')+'</span></div></a>'+
      (ask?'<div class="rd-ask"><label for="rq-'+r.id+'">補一句這是什麼？</label><div class="rd-askrow"><input id="rq-'+r.id+'" data-rask="'+r.id+'" placeholder="例如：大衣穿搭" enterkeyhint="done"><button type="button" class="mini primary" data-rasksave="'+r.id+'">存</button></div></div>':'')+'</div>'+
      '<span class="tag t-plain">'+esc(r.cat||'其他')+'</span><button type="button" class="rd-del" data-redit="'+r.id+'" aria-label="改標題、說明和分類">✎</button><button type="button" class="rd-del" data-rdel="'+r.id+'" aria-label="刪除">×</button></div>'}
  h+=list.length?'<div class="rows">'+list.map(row).join('')+'</div>':'<div class="card note">'+(open.length?'這個分類沒有要讀的。':'清單是空的。看到想讀的文章、影片，把連結貼到上面就好。')+'</div>';
  if(done.length)h+='<button type="button" class="btn sm rd-donebtn" data-rshowdone aria-expanded="'+rShowDone+'">'+(rShowDone?'收起':'看')+'已讀的 '+done.length+' 篇</button>'+(rShowDone?'<div class="rows">'+done.map(row).join('')+'</div>':'');
  return h+'<p class="note">標題和說明是那個網站自己寫的。IG、Threads、FB 不給沒登入的人看，只抓得到帳號。點一下可以改標題、說明和分類，裡面有「打開連結」。</p>'};
PAGES.reading=readPage;
function rAskSave(id){var r=RD.filter(function(x){return x.id===id})[0],inp=page.querySelector('[data-rask="'+id+'"]');if(!r||!inp)return;var v=inp.value.trim();if(!v){inp.focus();return}r.note=v;deskSave();render();toast('存好了',false)}
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-rasksave]');if(x){e.preventDefault();rAskSave(x.dataset.rasksave)}});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&e.target.dataset&&e.target.dataset.rask){e.preventDefault();rAskSave(e.target.dataset.rask)}});

/* ---------- 工作日誌：只記工作，勾掉的待辦自動進來 ---------- */
var WL_LIFE=/貝果|🥯|麵包|面交|取貨|自取|出貨|寄貨|團購|賣貨便|蝦皮|外送|^\s*w\/|w\/\s*\S|聚會|生日|看診|牙醫|剪髮|美甲|按摩|家聚/i;
var WL_WORKCAT={'求職':1,'專案':1,'工作':1};
function wlNorm(t){return String(t||'').replace(/[\u{1F300}-\u{1FAFF}☀-➿️]/gu,'').split(/[｜|]/)[0].replace(/[\s,，、.。!！?？:：()（）\[\]【】$＄\d]/g,'')}
function wlMail(t){var m=/^寄信給\s*(.+?)：(.*)$/.exec(t||'');if(!m)return t;var who=m[1].replace(/\s*[（(].*$/,'').trim(),s=m[2].replace(/…$/,'');
  var b=/【([^】]+)】/.exec(s);if(b)s=b[1];s=s.replace(/^(re|fwd?|回覆|轉寄)\s*[:：]\s*/i,'').replace(/^應徵\s*/,'').replace(/\s*[—–]\s.*$/,'').replace(/(股份)?有限公司/g,'').replace(/\s+[A-Za-z][A-Za-z0-9 &.'-]*$/,'').trim();
  return '寄給 '+who+'：'+(s||m[2])}
function wlDays(){var by={},order=[];
  function day(d){if(!by[d]){by[d]={d:d,rv:null,items:[]};order.push(d)}return by[d]}
  WL.forEach(function(dd,di){dd.items.forEach(function(x,ii){if(x.hide||(!x.t&&!x.key&&wEdit!==di+'-'+ii))return;var k=di+'-'+ii,D=day(dd.d);
    if(x.s==='復盤'){if(!D.rv)D.rv={x:x,k:k};return}
    if(x.s==='感恩'){(D.gr=D.gr||[]).push({x:x,k:k});return}
    if(x.src!=='me'&&WL_LIFE.test(x.t||''))return;
    var t=x.src==='mail'?wlMail(x.t):x.t,n=wlNorm(t);
    if(x.src==='cal'&&n&&D.items.some(function(y){return y.src==='cal'&&y.n&&(y.n.indexOf(n)>=0||n.indexOf(y.n)>=0)}))return;
    D.items.push({x:x,k:k,t:t,n:n,src:x.src})})});
  TD.forEach(function(t){if(!t.done||!WL_WORKCAT[t.cat])return;var D=day(t.done);D.items.unshift({todo:t,t:t.t,src:'todo'})});
  order.sort(function(a,b){return a<b?1:a>b?-1:0});return order.map(function(d){return by[d]}).filter(function(D){return D.rv||D.gr||D.items.length||D.edit})}
var WL_ICO={todo:['✅','勾掉的待辦'],cal:['📅','行事曆'],mail:['✉️','寄出的信'],me:['✍️','手動'],desk:['💻','工作台']};
wlPage=function(){
  deskInit();if(deskSt==='loading'||deskSt==='err')return deskWait('工作日誌','📝','Work log');
  var h='<header class="ph"><div class="eyebrow">Work log</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">📝</span>工作日誌</h1>'+
    '<p class="lede">勾掉的待辦、寄出的信、工作行程會自己進來；生活雜事不會。點任一行就能改。</p></div><div class="wl-btns"><button type="button" class="btn" data-wsync>🔄 重新彙整</button><button type="button" class="btn primary" data-wday>＋ 新增一天</button></div></div></header>';
  var days=wlDays(),lastW='',thisW=wlWeekKey(isoD(TODAY)),wkI=0;
  if(!days.length)return h+'<div class="card note">還沒有紀錄。勾掉一件工作待辦，或按「＋ 新增一天」。</div>';
  days.forEach(function(D){var wk=wlWeekKey(D.d);
    if(wk!==lastW){lastW=wk;var e=addDays(parseD(wk),6),inW=days.filter(function(x){return wlWeekKey(x.d)===wk});
      var nt=0,nm=0,nr=0,nc=0;inW.forEach(function(x){if(x.rv)nr++;x.items.forEach(function(y){if(y.src==='todo')nt++;else if(y.src==='mail')nm++;else nc++})});
      var sum=[nt?'完成 '+nt+' 件':'',nm?'寄 '+nm+' 封信':'',nc?'其他 '+nc+' 筆':'',nr?'復盤 '+nr+' 天':''].filter(Boolean).join('・');
      if(h.indexOf('data-wkb=')>=0)h+='</div></div></div>';var op=wkIsOpen(wk,days);wkI=0;
      h+='<div class="wkf'+(op?' open':'')+'" data-wkb="'+wk+'"><button type="button" class="wweek wkf-btn" data-wkt="'+wk+'" aria-expanded="'+op+'"><b>'+(wk===thisW?'這週 ':wk===isoD(addDays(parseD(thisW),-7))?'上週 ':'')+md(parseD(wk))+'–'+md(e)+'</b><span>'+sum+'</span>'+
        '<svg class="wkf-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg></button><div class="wkf-panel"><div class="wkf-in">'}
    var di=-1;WL.some(function(x,i){if(x.d===D.d){di=i;return true}});
    h+='<section class="wday" style="--i:'+(wkI++)+'"><div class="wdh"><b>'+md(parseD(D.d))+'</b><span>週'+wd(D.d)+'</span></div><div class="wlist">';
    if(D.rv){var rk=D.rv.k;h+=wEdit===rk?wlEditRow(D.rv.x,rk):'<button type="button" class="wmood" data-wedit="'+rk+'"><span class="wt">'+esc(D.rv.x.t)+'</span><span class="wpen" aria-hidden="true">✎</span></button>'}
    (D.gr||[]).forEach(function(g){h+=wEdit===g.k?wlEditRow(g.x,g.k):'<button type="button" class="wrow wgr" data-wedit="'+g.k+'"><span class="wico" title="感恩">🙏</span><span class="wt">'+esc(g.x.t)+'</span><span class="wpen" aria-hidden="true">✎</span></button>'});
    D.items.forEach(function(y){var ic=WL_ICO[y.src]||WL_ICO.me;
      if(y.todo){h+='<button type="button" class="wrow" data-topen="'+y.todo.id+'"><span class="wico" title="'+ic[1]+'">'+ic[0]+'</span><span class="wt">'+esc(y.t)+'</span></button>';return}
      if(wEdit===y.k){h+=wlEditRow(y.x,y.k);return}
      h+='<button type="button" class="wrow" data-wedit="'+y.k+'"><span class="wico" title="'+ic[1]+'">'+ic[0]+'</span><span class="wt">'+esc(y.t)+'</span>'+(y.x.s&&y.x.s!=='完成'?'<span class="wst '+(y.x.s==='延後'?'late':'run')+'">'+esc(y.x.s)+'</span>':'')+'<span class="wpen" aria-hidden="true">✎</span></button>'});
    h+=(di>=0?'<button type="button" class="wadd" data-wadd="'+di+'">＋ 加一筆</button>':'')+'</div></section>'});
  if(lastW)h+='</div></div></div>';
  return h+'<p class="note">✅ 勾掉的工作待辦　📅 工作行程　✉️ 寄出的信　✍️ 手動。貝果、取貨、聚餐這些生活的事不會列進來；你改過的那一行，重新彙整時不會被蓋掉。</p>'};
function wlEditRow(x,k){return '<div class="wrow edit"><select data-we="s" aria-label="狀態">'+['完成','進行中','延後','復盤','感恩'].map(function(s){return '<option'+(s===x.s?' selected':'')+'>'+s+'</option>'}).join('')+'</select><input data-we="t" value="'+esc(x.t)+'" aria-label="內容"><button type="button" class="mini danger" data-wdel="'+k+'">刪除</button><button type="button" class="mini primary" data-wok>存</button></div>'}
PAGES.worklog=wlPage;

/* edit a listed item or the title in place (12/2: she could only tick or delete what the mail listed) */
function dxEdSave(){if(!dxEd||!dxEl)return;var t=tFind(dxOpen),k=dxEd;dxEd=null;if(!t){dxDraw();return}
  if(k==='title'){var ti=dxEl.querySelector('[data-dxsave="title"]');if(ti&&ti.value.trim()){t.t=ti.value.trim();demoSaved('待辦');render()}dxDraw();return}
  var inp=dxEl.querySelector('[data-dxsave="'+k+'"]'),sm=dxEl.querySelector('[data-dxsavesm="'+k+'"]'),q=k.split('-'),o=tSub(t),it=o.secs[+q[0]]&&o.secs[+q[0]].items[+q[1]];
  if(it&&inp){var v=inp.value.trim();if(v){it.t=v;it.sm=sm?sm.value.trim():it.sm;dxSave(t,o);return}}dxDraw()}
document.addEventListener('click',function(e){if(!dxEl||!dxOpen)return;var x=e.target.closest&&e.target.closest('[data-dxedit]');
  if(x){e.preventDefault();if(dxEd)dxEdSave();dxEd=x.dataset.dxedit;dxDraw();var f=dxEl.querySelector('[data-dxsave]');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}return}
  if(dxEd&&!(e.target.closest&&e.target.closest('.dx-ed')))dxEdSave()},true);
document.addEventListener('keydown',function(e){if(!dxEd||e.isComposing)return;var t=e.target;if(!t.classList||!t.classList.contains('dx-ed'))return;
  if(e.key==='Enter'){e.preventDefault();e.stopPropagation();dxEdSave()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dxEd=null;dxDraw()}},true);
var _dxClose0=dxClose;dxClose=function(){if(dxEd)dxEdSave();dxEd=null;_dxClose0()};

// reading edit also saves the description line
rSaveEdit=function(){var ed=page.querySelector('[data-rtitle]'),de=page.querySelector('[data-rdesc]');if(ed){var r=RD.filter(function(x){return x.id===ed.dataset.rtitle})[0];if(r){if(ed.value.trim())r.t=ed.value.trim();if(de){var v=de.value.trim();r.desc=v;if(r.note&&!v)r.note=''}}}rEdit=null;deskSave();render()};
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing||!e.target.dataset||!e.target.dataset.rdesc)return;e.preventDefault();rSaveEdit()});
// she renamed the seller 辣三 to 三明治自己來: carry the brand logo and old rows over, then write it back once
var _impL3=importState;importState=function(s){_impL3(s);var o='辣三',n='三明治自己來',hit=0,f=function(b){if((b||'').trim()===o){hit=1;return n}return b};
  items.forEach(function(it){it.brand=f(it.brand)});eaten.forEach(function(e){e.b=f(e.b)});for(var k in ORDERS)ORDERS[k].seller=f(ORDERS[k].seller);
  if(typeof BRANDS!=='undefined'&&BRANDS&&BRANDS[o]){BRANDS[n]=BRANDS[n]||BRANDS[o];delete BRANDS[o];hit=1}
  if(hit&&!window.__l3){window.__l3=1;setTimeout(function(){try{scheduleSave()}catch(_){}},800)}};

// tapping a reading row opens its edit form (with an 打開連結 button) instead of jumping straight to the link
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.rd-link');if(!a||current()!=='reading')return;
  var row=a.closest('.rd-row'),b=row&&row.querySelector('[data-redit]');if(!b)return;e.preventDefault();e.stopPropagation();
  rEdit=b.dataset.redit;render();var ed=page.querySelector('[data-rtitle]');if(ed)ed.focus()},true);

// 12/2 her 三創 to-do was missing items from the offer mail (生活照與自我介紹, 體檢 to do first, 台新 account, 離職/薪資證明 details,
// staff entrance + phone, two-week deadline). Replace its details once with the full list from the real mail; ticks carry over.
var DX_SYN={v:'syn-full-1',info:['報到：12/7（一）09:30，三創生活園區（市民大道三段 2 號）','到了走一樓星巴克旁的「三創員工出入口」，打 02 7736-6600：Noah #66925／Chainey #66915','資料要在報到後兩週內繳齊，不然會影響錄用','附件（體檢項目、自我介紹、服裝規範）在錄取信的雲端連結'],
 secs:[{h:'回覆',items:[{t:'回覆報到意願',sm:'2 日內，11/29 已回'}]},
  {h:'報到前先辦',items:[{t:'去認可醫院做勞工體檢',sm:'項目看附件 01；報告沒拿到可先帶收據'},{t:'跟前公司要離職證明',sm:'要公司用印的正本'},{t:'準備台新銀行臺幣活儲帳戶',sm:'沒有的話要先開戶'},{t:'整理最後 3 個月薪資單',sm:'紙本、電子或網銀轉帳明細都可以'}]},
  {h:'報到前 Email（寄 Noah＋Chainey 兩個信箱）',items:[{t:'半身照電子檔',sm:'白底，做識別證用'},{t:'生活照電子檔與自我介紹',sm:'格式看附件 02'}]},
  {h:'報到當天帶',items:[{t:'身分證正反面影本',sm:'帶正本給他們看'},{t:'最高學歷影本',sm:'帶正本給他們看'},{t:'離職證明',sm:'前公司用印正本'},{t:'薪資證明',sm:'前一份工作最後 3 個月'},{t:'台新銀行臺幣活儲帳戶影本',sm:'帶存摺正本'},{t:'體檢表正本',sm:'6 個月內；沒拿到先帶收據'},{t:'相關證照影本',sm:'帶正本給他們看'},{t:'特殊身分證明',sm:'有才需要'}]},
  {h:'報到當天填寫',items:[{t:'健保及勞退意願徵詢表',sm:''},{t:'勞工退休金自願提繳申請表',sm:''},{t:'薪資所得受領免稅額申請表',sm:''},{t:'其他公司表單',sm:''}]},
  {h:'服裝',items:[{t:'看員工服勤服裝規範',sm:'附件 03'}]}]};
function dxSynKey(x){return String(x||'').replace(/[\s（(].*$/,'').replace(/一份|電子檔|影本|正本/g,'').slice(0,4)}
function dxFillFix(){var hit=0;(TD||[]).forEach(function(t){var o=tSub(t);if(!/三創/.test(t.t+' '+JSON.stringify(o)))return;
  if(!o.secs||o.v===DX_SYN.v||!o.secs.some(function(s){return /報到當天/.test(s.h)}))return;
  var done={};o.secs.forEach(function(s){s.items.forEach(function(it){if(it.done)done[dxSynKey(it.t)]=1})});
  var n=JSON.parse(JSON.stringify(DX_SYN));n.secs.forEach(function(s){s.items.forEach(function(it){if(done[dxSynKey(it.t)]||/^回覆/.test(it.t))it.done=1})});
  if(o.note)n.note=o.note;if(o.by)n.by=1;t.sub=JSON.stringify(n);hit=1});if(hit){try{deskSave()}catch(_){}}return hit}
var _dxGotF=deskGot;deskGot=function(){var r=_dxGotF.apply(this,arguments);if(dxFillFix())render();return r};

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

/* 12/3 she deleted 三創數位報到準備 by mistake and had no undo: put it back once, with the full checklist (DX_SYN).
   Only 回覆報到意願 is ticked: her sent mail (checked 12/3) has only the 11/29 reply, no photo / self-intro mail yet.
   Runs only on 12/3–12/4 and only while no 三創 to-do exists; a device marks itself done, so a later deliberate delete stays deleted. */
/* 12/3 second try: the first put-back used the old id 'tx', and a page left open on another device still remembered 'tx' as deleted,
   so its next save removed it again. A new id ('tx3c') is one no open page has seen, so nothing can drop it. Due 12/7 as 幾號前. */
function dxRestoreSyn(){if(typeof deskSt==='undefined'||deskSt!=='ok'||isoD(TODAY)>'2026-12-07')return 0;
  try{if(localStorage.getItem('wd_restore_syn2'))return 0}catch(_){}
  var mark=function(){try{localStorage.setItem('wd_restore_syn2','1')}catch(_){}};
  if((TD||[]).some(function(t){return /三創數位報到/.test(t.t)})){mark();return 0}
  var n=JSON.parse(JSON.stringify(DX_SYN));n.secs[0].items[0].done=1;n.by=1;
  TD.push({id:'tx3c',t:'三創數位報到準備',due:'2026-12-07',cat:'求職',src:'mail',mail:'1a21c63905044b0a',done:'',sub:JSON.stringify(n)});
  mark();try{deskSave()}catch(_){}try{toast('🔁 三創報到準備放回來了',false)}catch(_){}return 1}
var _dxGotR=deskGot;deskGot=function(){var r=_dxGotR.apply(this,arguments);if(dxRestoreSyn())render();return r};

/* ---------- 12/3 待辦：時間三選一＋自己加分類 (approved 12/3, mockup MqKdSxVitSYAkRYek6ckbA) ----------
   不排時間 / 哪天做 / 幾號前 switch in place (no re-render, so a half-typed to-do stays); the date box shows only
   when a time is chosen and is pre-filled (哪天做 = today, 幾號前 = a week from now) so one tap is enough.
   「＋ 新分類…」 turns the category menu into a small text box; Enter or leaving it adds the name. */
addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tdm]');if(!b)return;
  var seg=b.closest('.tdm'),k=seg.dataset.tdmk,m=b.dataset.tdm,box=seg.closest('.tadd,.trow');if(!box)return;
  e.preventDefault();e.stopPropagation();
  [].forEach.call(seg.querySelectorAll('[data-tdm]'),function(x){x.setAttribute('aria-pressed',String(x===b))});
  var di=box.querySelector(k==='new'?'[data-tnewdue]':'[data-te="due"]');
  if(m!=='none'&&di&&!di.value)di.value=isoD(m==='by'?addDays(TODAY,7):TODAY);
  if(di)di.hidden=m==='none';
  if(k==='new'){tNewMode=m;return}
  var x=tFind(k);if(!x)return;x.due=m==='none'?'':(di&&di.value)||'';tBySet(x,m==='by'&&!!x.due)},true);

function tcNewBox(sel){var prev=sel.dataset.prev||'';var inp=document.createElement('input');inp.className='tc-new';inp.placeholder='新分類名稱';
  inp.setAttribute('aria-label','新分類名稱');inp.setAttribute('enterkeyhint','done');inp.maxLength=12;sel.hidden=true;sel.after(inp);inp.focus();
  var done=false,fin=function(keep){if(done)return;done=true;var v=keep?inp.value.replace(/\s+/g,' ').trim():'';
    if(v&&v!=='__new'){if(![].some.call(sel.options,function(o){return o.value===v})){var o=document.createElement('option');o.textContent=v;sel.insertBefore(o,sel.querySelector('[value="__new"]'))}sel.value=v}
    else sel.value=prev&&prev!=='__new'?prev:sel.options[0].value;
    inp.remove();sel.hidden=false;sel.dataset.prev=sel.value;sel.dispatchEvent(new Event('change',{bubbles:true}));
    if(v)toast('加好分類「'+v+'」',false)};
  inp._fin=fin;
  inp.addEventListener('blur',function(){fin(true)})}
// remember what was picked before, so backing out of 新分類 goes back to it
addEventListener('focusin',function(e){var s=e.target;if(s&&s.tagName==='SELECT'&&s.querySelector('option[value="__new"]'))s.dataset.prev=s.value},true);
addEventListener('change',function(e){var s=e.target;if(!s||s.tagName!=='SELECT'||s.value!=='__new')return;
  e.stopPropagation();e.stopImmediatePropagation();tcNewBox(s)},true);
// Enter / Esc in the name box: handled here first, so Enter doesn't also add or save the to-do
addEventListener('keydown',function(e){var i=e.target;if(!i||!i._fin||e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();e.stopPropagation();i._fin(true)}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();i._fin(false)}},true);

/* ---------- 12/3 待閱讀 by topic (mockup 待閱讀主題示意, approved 12/3) ----------
   - links are grouped into topic cards (the old 分類 is the topic, so nothing moves); each card shows 讀了 k/n
   - 「＋ 貼上連結」 at the bottom of a card puts the link in that topic; the top box makes a new topic
   - tapping a link opens 補充資訊 (title, 已讀完, open link, 筆記, change topic): bottom sheet on the phone, right panel on desktop
   - an empty topic is kept as one row with no link and read='主題' (so it syncs to the other device and is never counted as unread) */
var RT_MARK='主題',rtOpen=null,rtEl=null,rtShowDone={},rtDelArm=null,rtRen=null,rtNewOpen=false;
function rtIsTopic(r){return !r.url&&r.read===RT_MARK}
function rtLinks(){return RD.filter(function(r){return r.url})}
function rtOf(r){return r.cat||'其他'}
function rtFind(id){return RD.filter(function(r){return r.id===id})[0]}
// newest topic first (by the newest link added; ticking 讀完 never moves a card)
function rtTopics(){var m={};RD.forEach(function(r){var k=rtOf(r),a=r.added||'';if(!(k in m)||a>m[k])m[k]=a});
  return Object.keys(m).sort(function(a,b){return m[a]<m[b]?1:m[a]>m[b]?-1:a<b?-1:1})}
function rtD(x){var p=String(x||'').split('-');return p.length===3?(+p[1])+'/'+(+p[2]):''}
function rtMakeTopic(name){name=String(name||'').trim().slice(0,20);if(!name)return '';
  if(rtTopics().indexOf(name)<0)RD.push({id:'rt'+Date.now().toString(36),t:'',url:'',site:'',cat:name,note:'',added:isoD(TODAY),read:RT_MARK,desc:''});
  return name}
// the topic row is not needed once the topic has a link (and is made again if all links leave)
function rtTidy(){var has={};RD.forEach(function(r){if(r.url)has[rtOf(r)]=1});
  for(var i=RD.length-1;i>=0;i--)if(rtIsTopic(RD[i])&&has[rtOf(RD[i])])RD.splice(i,1)}
function rtKeepTopic(name){if(!RD.some(function(r){return rtOf(r)===name}))RD.push({id:'rt'+Date.now().toString(36),t:'',url:'',site:'',cat:name,note:'',added:isoD(TODAY),read:RT_MARK,desc:''})}
/* never peek a topic row (it has no link) */
rBackfill=function(){RD.forEach(function(r){if(r.read||!r.url)return;if((r.t.length>40||/\n/.test(r.t))&&!r.note){r.note=r.t;r.t=r._g=rGuessTitle(r.url)}if(!r.desc&&rPlaceholder(r))rPeek(r)})};
function rtAdd(topic,inp){if(!inp)return;var raw=inp.value,p=rParse(raw);
  if(!p){toast('要貼上一個連結（http 開頭）',false);inp.focus();return}
  if(RD.some(function(r){return r.url===p.url&&!r.read})){toast('這個連結已經在清單裡了',false);inp.value='';return}
  var note='',t=p.t,g=rGuessTitle(p.url);if(rLong(t)){note=t;t=g}
  var r={id:'r'+Date.now().toString(36),t:t,url:p.url,site:p.site,cat:topic,note:note,added:isoD(TODAY),read:'',desc:'',_g:g};
  RD.unshift(r);rtTidy();rNewCat=topic;rPeek(r);deskSave();render();toast('🔖 放進「'+topic+'」，正在讀這個網頁…',false);
  var n=page.querySelector('[data-rtin="'+CSS.escape(topic)+'"]');if(n)n.focus()}
function rtRow(r){var site=r.site||rSite(r.url),walled=RD_WALLED.test(site),d=rtD(r.read||r.added),sub=[];
  if(r.desc)sub.push('<span class="rt-desc">'+esc(r.desc)+'</span>');
  return '<div class="rt-it'+(r.read?' done':'')+(rtOpen===r.id?' sel':'')+'"><button type="button" class="box'+(r.read?' on':'')+'" data-rdone="'+r.id+'" aria-label="'+(r.read?'改回沒讀：':'讀完了：')+esc(r.t)+'"></button>'+
    '<button type="button" class="rt-m" data-rtopen="'+r.id+'" aria-label="打開補充資訊：'+esc(r.t)+'"><span class="rt-t">'+(r.peeking?'<span class="rd-load"><i></i>正在讀這個網頁…</span>':esc(r.t))+'</span>'+sub.join('')+
    '<span class="rt-s">'+rIco(site)+'<span>'+esc(site)+'</span>'+(d?'<span>· '+(r.read?d+' 讀完':d)+'</span>':'')+(r.note?'<span class="rt-has">📝 有筆記</span>':walled&&!r.desc&&!r.read?'<span class="rt-ask">點進去補一句</span>':'')+'</span></button></div>'}
function rtCard(k){var all=RD.filter(function(r){return r.url&&rtOf(r)===k}),open=all.filter(function(r){return !r.read}).sort(function(a,b){return a.added<b.added?1:-1}),
    done=all.filter(function(r){return r.read}).sort(function(a,b){return a.read<b.read?1:-1}),arm=rtDelArm===k;
  var h='<section class="rt-card" aria-label="'+esc(k)+'"><div class="rt-ch">'+
    (rtRen===k?'<input class="rt-ren" data-rtren="'+esc(k)+'" value="'+esc(k)+'" aria-label="改主題名稱" enterkeyhint="done" maxlength="20">':'<button type="button" class="rt-name" data-rtrenb="'+esc(k)+'" aria-label="改主題名稱：'+esc(k)+'">'+esc(k)+'</button>')+
    (all.length?'<span class="rt-prog" aria-label="讀了 '+done.length+' 篇，共 '+all.length+' 篇">✓ '+done.length+'/'+all.length+'</span>':'')+'<span class="rt-sp"></span>'+
    (arm?'<button type="button" class="rt-delc" data-rtdel="'+esc(k)+'">刪掉主題'+(all.length?'和 '+all.length+' 篇':'')+'</button><button type="button" class="rt-x" data-rtdelno aria-label="不刪">取消</button>':
      '<button type="button" class="rt-x" data-rtdela="'+esc(k)+'" aria-label="刪除主題：'+esc(k)+'">✕</button>')+'</div>';
  h+=open.map(rtRow).join('');
  if(!all.length)h+='<p class="rt-empty">還沒有連結，貼到下面就好。</p>';
  else if(!open.length)h+='<p class="rt-empty">都讀完了 🎉</p>';
  if(done.length)h+='<button type="button" class="rt-donebtn" data-rtdone="'+esc(k)+'" aria-expanded="'+!!rtShowDone[k]+'">已讀 '+done.length+' 篇 '+(rtShowDone[k]?'▴':'▾')+'</button>'+(rtShowDone[k]?done.map(rtRow).join(''):'');
  return h+'<div class="rt-add"><input data-rtin="'+esc(k)+'" placeholder="＋ 貼上連結" aria-label="貼上連結到「'+esc(k)+'」" inputmode="url" enterkeyhint="done" autocomplete="off"><button type="button" class="btn primary rt-plus" data-rtadd="'+esc(k)+'" aria-label="加到「'+esc(k)+'」">＋</button></div></section>'}
readPage=function(){deskInit();
  if(deskSt==='loading'||deskSt==='err')return deskWait('待閱讀','🔖','Read later');
  var h='<header class="ph"><div class="eyebrow">Read later</div><div class="head"><div><h1 class="title"><span class="emo" aria-hidden="true">🔖</span>待閱讀</h1><p class="lede">看到想讀的連結先丟進對的主題，有空再讀。'+(deskSt==='local'?' <span class="sample">本機預覽 · 範例</span>':'')+'</p></div></div></header>';
  if(rdOld)return h+'<div class="card note">後台還是舊版，存不了待閱讀。照步驟頁貼上新的 Code.gs、部署新版本後重新整理就能用。</div>';
  if(deskSt==='ok'||deskSt==='local')rBackfill();
  var tops=rtTopics();
  h+='<div class="rt-new"><input data-rtnew placeholder="新增一個主題，例如：穿搭" aria-label="新增主題" enterkeyhint="done" maxlength="20" autocomplete="off"><button type="button" class="btn primary" data-rtnewb>新增</button></div>';
  h+=tops.length?'<div class="rt-cards">'+tops.map(rtCard).join('')+'</div>':'<div class="card note">還沒有主題。先在上面新增一個（例如「穿搭」「求職」），再把連結貼進去。</div>';
  return h+'<p class="note rt-hint">點框框＝讀完 · 點一篇看補充資訊、寫筆記 · 點主題名稱可以改名</p>'};
PAGES.reading=readPage;
/* ---- 補充資訊 panel (same sheet as 待辦細節: bottom on the phone, right on desktop) ---- */
function rtClose(){var was=rtOpen;rtOpen=null;rtNewOpen=false;if(rtEl){rtEl.hidden=true;rtEl.innerHTML=''}document.documentElement.classList.remove('dx-lock');
  deskSave();if(current()==='reading')render();var b=was&&page.querySelector('[data-rtopen="'+was+'"]');if(b)b.focus()}
function rtDraw(){var r=rtOpen&&rtFind(rtOpen);if(!r){if(rtEl&&!rtEl.hidden)rtClose();return}
  if(!rtEl){rtEl=document.createElement('div');rtEl.className='dx-wrap rt-wrap';document.body.appendChild(rtEl)}
  var keep=rtEl.querySelector('.dx-b'),st=keep?keep.scrollTop:0,site=r.site||rSite(r.url),k=rtOf(r);
  var h='<div class="dx-scrim" data-rtclose></div><section class="dx-sh rt-sh" tabindex="-1" role="dialog" aria-modal="true" aria-label="補充資訊：'+esc(r.t)+'">'+
    '<div class="dx-grab" aria-hidden="true"></div><header class="dx-h rt-h"><span class="rt-eb">'+esc(k)+'</span><span class="rt-ht">'+esc(r.t)+'</span>'+
    '<button type="button" class="dx-x" data-rtclose aria-label="關閉">✕</button></header><div class="dx-b">'+
    '<label class="dx-lbl" for="rt-title">標題</label><input id="rt-title" class="rt-in" data-rtf="t" value="'+esc(r.t)+'" enterkeyhint="done" autocomplete="off">'+
    '<button type="button" class="rt-ck'+(r.read?' on':'')+'" data-rtread aria-pressed="'+!!r.read+'"><span class="box'+(r.read?' on':'')+'" aria-hidden="true"></span>已讀完'+(r.read?'<small>'+rtD(r.read)+'</small>':'')+'</button>'+
    '<div class="dx-lbl">連結</div><div class="rt-link">'+rIco(site)+'<input class="rt-url rt-urlin" data-rtu type="url" inputmode="url" value="'+esc(r.url)+'" aria-label="連結" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false"><a class="mini rt-go" href="'+esc(r.url)+'" target="_blank" rel="noopener">打開 ↗</a></div>'+
    (r.desc?'<div class="dx-lbl">網站寫的說明</div><p class="rt-sdesc">'+esc(r.desc)+'</p>':'')+
    '<label class="dx-lbl" for="rt-note">筆記</label><textarea id="rt-note" data-rtf="note" rows="5" placeholder="寫下為什麼想讀、重點，或補一句這是什麼（IG、Threads 只抓得到帳號）">'+esc(r.note||'')+'</textarea>'+
    '<div class="dx-lbl">主題</div><div class="rt-chips" role="group" aria-label="換主題">'+rtTopics().map(function(t){return '<button type="button" class="rt-chip" data-rtmove="'+esc(t)+'" aria-pressed="'+(t===k)+'">'+esc(t)+'</button>'}).join('')+
      (rtNewOpen?'<span class="rt-newchip"><input data-rtnewin placeholder="新主題名稱" aria-label="新主題名稱" enterkeyhint="done" maxlength="20"><button type="button" class="mini primary" data-rtnewok>好</button></span>':'<button type="button" class="rt-chip rt-plusc" data-rtnewc>＋ 新主題</button>')+'</div>'+
    '</div><footer class="dx-f"><button type="button" class="btn rt-del" data-rtdelit>刪除這篇</button><span class="sp"></span><button type="button" class="btn primary" data-rtclose>完成</button></footer></section>';
  rtEl.innerHTML=h;rtEl.hidden=false;document.documentElement.classList.add('dx-lock');var b=rtEl.querySelector('.dx-b');if(b)b.scrollTop=st}
function rtShow(id){rtOpen=id;rtNewOpen=false;rtDraw();var s=rtEl&&rtEl.querySelector('.rt-sh');if(s)s.focus()}
function rtMove(r,to){if(!to||rtOf(r)===to)return;var from=rtOf(r);r.cat=to;rtTidy();rtKeepTopic(from);rNewCat=to;deskSave();rtDraw();render();toast('移到「'+to+'」',false)}
/* page clicks */
document.addEventListener('click',function(e){if(current()!=='reading'||(rtEl&&rtEl.contains(e.target)))return;
  var t=e.target.closest&&e.target.closest('[data-rtopen],[data-rtadd],[data-rtnewb],[data-rtdone],[data-rtdela],[data-rtdel],[data-rtdelno],[data-rtrenb]');if(!t)return;var d=t.dataset;
  if(d.rtopen){rtShow(d.rtopen);return}
  if(d.rtadd){rtAdd(d.rtadd,page.querySelector('[data-rtin="'+CSS.escape(d.rtadd)+'"]'));return}
  if(d.rtnewb!==undefined){rtNewTopic();return}
  if(d.rtdone){rtShowDone[d.rtdone]=!rtShowDone[d.rtdone];render();return}
  if(d.rtdela){rtDelArm=d.rtdela;render();return}
  if(d.rtdelno!==undefined){rtDelArm=null;render();return}
  if(d.rtdel){var k=d.rtdel,n=0;for(var i=RD.length-1;i>=0;i--)if(rtOf(RD[i])===k){RD.splice(i,1);n++}rtDelArm=null;deskSave();render();toast('已刪除主題「'+k+'」'+(n>1?'和裡面的連結':''),false);return}
  if(d.rtrenb){rtRen=d.rtrenb;render();var inp=page.querySelector('[data-rtren]');if(inp){inp.focus();inp.select()}return}});
function rtNewTopic(){var inp=page.querySelector('[data-rtnew]');if(!inp)return;var v=inp.value.trim();if(!v){inp.focus();toast('先打主題名稱',false);return}
  if(rtTopics().indexOf(v)>=0){inp.value='';toast('「'+v+'」已經有了',false);var c=page.querySelector('[data-rtin="'+CSS.escape(v)+'"]');if(c)c.focus();return}
  rtMakeTopic(v);rNewCat=v;deskSave();render();toast('新增主題「'+v+'」',false);var n=page.querySelector('[data-rtin="'+CSS.escape(v)+'"]');if(n)n.focus()}
function rtRename(inp){var from=inp.dataset.rtren,to=inp.value.trim().slice(0,20);rtRen=null;
  if(to&&to!==from){RD.forEach(function(r){if(rtOf(r)===from)r.cat=to});rtTidy();if(rNewCat===from)rNewCat=to;rtShowDone[to]=rtShowDone[from];deskSave();toast('主題改名「'+to+'」',false)}render()}
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&rtOpen){e.preventDefault();if(rtNewOpen){rtNewOpen=false;rtDraw();return}rtClose();return}
  var d=e.target.dataset;if(!d)return;
  if(e.key==='Escape'&&d.rtren!==undefined){rtRen=null;render();return}
  if(e.key!=='Enter'||e.isComposing)return;
  if(d.rtin!==undefined){e.preventDefault();rtAdd(d.rtin,e.target)}
  else if(d.rtnew!==undefined){e.preventDefault();rtNewTopic()}
  else if(d.rtren!==undefined){e.preventDefault();rtRename(e.target)}
  else if(d.rtnewin!==undefined){e.preventDefault();rtPanelNew()}
  else if(d.rtf==='t'){e.preventDefault();e.target.blur()}});
document.addEventListener('focusout',function(e){var d=e.target.dataset;if(d&&d.rtren!==undefined&&rtRen)setTimeout(function(){if(rtRen&&document.activeElement!==e.target)rtRename(e.target)},0)});
/* panel */
function rtPanelNew(){var r=rtFind(rtOpen),inp=rtEl&&rtEl.querySelector('[data-rtnewin]');if(!r||!inp)return;var v=inp.value.trim();if(!v){inp.focus();return}rtNewOpen=false;rtMove(r,rtMakeTopic(v)||v)}
document.addEventListener('input',function(e){if(!rtEl||!rtEl.contains(e.target))return;var f=e.target.dataset.rtf,r=rtFind(rtOpen);if(!f||!r)return;
  if(f==='t'){var v=e.target.value.trim();if(v)r.t=v;var ht=rtEl.querySelector('.rt-ht');if(ht)ht.textContent=r.t}else r.note=e.target.value;deskSave()});
document.addEventListener('click',function(e){if(!rtEl||!rtEl.contains(e.target))return;var t=e.target.closest('[data-rtclose],[data-rtread],[data-rtmove],[data-rtnewc],[data-rtnewok],[data-rtdelit]');if(!t)return;
  var r=rtFind(rtOpen),d=t.dataset;if(d.rtclose!==undefined||!r){rtClose();return}
  if(d.rtread!==undefined){r.read=r.read?'':isoD(TODAY);deskSave();rtDraw();render();if(r.read)toast('✓ 讀完：'+r.t,false);return}
  if(d.rtmove){rtMove(r,d.rtmove);return}
  if(d.rtnewc!==undefined){rtNewOpen=true;rtDraw();var n=rtEl.querySelector('[data-rtnewin]');if(n)n.focus();return}
  if(d.rtnewok!==undefined){rtPanelNew();return}
  if(d.rtdelit!==undefined){var i=RD.indexOf(r),k=rtOf(r);if(i>=0)RD.splice(i,1);rtKeepTopic(k);rtOpen=null;rtClose();toast('已刪除：'+r.t,false)}});

/* 12/9 her bug 「待閱讀我的連結不能改」: the link in the 補充資訊 panel is an input now. Saved when she leaves it or presses Enter.
   https:// is added if missing; a broken link or one already on the list is refused and the old one comes back. */
function rtUrlSave(inp){var r=rtFind(rtOpen);if(!r||!inp)return;var u=inp.value.trim();if(u&&!/^https?:\/\//i.test(u))u='https://'+u;
  if(!u||u===r.url){inp.value=r.url;return}
  if(!/^https?:\/\/[^\s\/.]+\.[^\s]+$/i.test(u)){inp.value=r.url;toast('連結看起來不對，沒有改',false);return}
  if(RD.some(function(x){return x!==r&&x.url===u&&!x.read})){inp.value=r.url;toast('這個連結已經在清單裡了',false);return}
  r.url=u;r.site=rSite(u);deskSave();inp.value=u;var go=rtEl&&rtEl.querySelector('.rt-go');if(go)go.href=u;render();toast('連結改好了',false)}
document.addEventListener('focusout',function(e){if(e.target&&e.target.dataset&&e.target.dataset.rtu!==undefined)rtUrlSave(e.target)});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&e.target&&e.target.dataset&&e.target.dataset.rtu!==undefined){e.preventDefault();e.target.blur()}});

/* ---------- 12/4 待閱讀「＋ 貼上訊息」 (mockup 5sdtSuxB7ZmrW8o6GunTzc, approved 12/4: 「好 我覺得你示意呈現設計的很好看」) ----------
   She saves messages, not bare links: a few lines of text + one or more links (+ a signature, + 「連結一週後失效」).
   - pasting a message (or tapping ＋ with nothing typed) opens a sheet: the message, every link found (title taken from the
     line before it, editable, untick to skip), 誰給的 (the signature), 期限 (from 「一週後失效」 etc.), 主題; 「放進 N 篇」
   - a bare link still goes in straight away, as before
   - the whole message is kept as each link's 筆記; 誰給的／期限 ride on the first lines of the 筆記 (〔誰給的〕…／〔期限〕yyyy-mm-dd)
     because the 待閱讀 tab has no columns for them (no Code.gs paste needed); the page hides those lines and shows tags
   - list rows show 「心如」 and 「⏰ 12/11 前・還有 7 天」; the 今天 page lists links that expire within 3 days first */
var RP_URL=/https?:\/\/[^\s<>"'）)」』\]]+/g,rpEl=null,rp=null;
function rpUrls(s){var m=String(s||'').match(RP_URL)||[],seen={},out=[];m.forEach(function(u){u=u.replace(/[.,，。、!！?？:：;；~～]+$/,'');if(!seen[u]){seen[u]=1;out.push(u)}});return out}
/* 〔誰給的〕／〔期限〕 lines at the top of the 筆記 */
function rtMeta(r){var from='',due='',lines=String(r&&r.note||'').split('\n'),i=0;
  for(;i<lines.length&&i<3;i++){var m=/^〔(誰給的|期限)〕(.*)$/.exec(lines[i]);if(!m)break;if(m[1]==='誰給的')from=m[2].trim();else if(/^\d{4}-\d{2}-\d{2}$/.test(m[2].trim()))due=m[2].trim()}
  return {from:from,due:due,body:lines.slice(i).join('\n').replace(/^\n+/,'')}}
function rtNote(from,due,body){var h=[];if(from)h.push('〔誰給的〕'+from);if(due)h.push('〔期限〕'+due);body=String(body||'').trim();return h.join('\n')+(h.length&&body?'\n':'')+body}
function rpDays(iso){var p=String(iso||'').split('-');if(p.length!==3)return null;var d=new Date(+p[0],+p[1]-1,+p[2]),t=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate());return Math.round((d-t)/864e5)}
function rpAdd(n){var t=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+n);return isoD(t)}
function rpDueTxt(due){var n=rpDays(due);if(n==null)return '';return n<0?'⏰ 已過期（'+rtD(due)+'）':n===0?'⏰ 今天到期':'⏰ '+rtD(due)+' 前・還有 '+n+' 天'}
/* a link's title: the text right before it, or the closest line above that says 在這／這裡／如下／打包 */
var RP_NUMS={'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10};
function rpTitle(s){s=String(s||'').replace(RP_URL,'').trim();
  s=s.replace(/^\s*(\d{1,2}|[①-⑳])[.、)）]\s*/,'');
  for(var k=0;k<2;k++)s=s.replace(/^(嗨+|哈囉|哈摟|你好|您好|hi|hello|hey)[\s～~！!，,。.]*/i,'');
  s=s.split(/[，,。！!？?：:（(～~]/)[0].trim();
  var c=/(檔案|如果|的話|可以到|可以)/.exec(s);if(c&&c.index>=4)s=s.slice(0,c.index);
  s=s.replace(/(都)?(在這邊|在這裡|在這兒|在這|如下|在下面)$/,'').replace(/[的\s]+$/,'').trim();
  return s.length>=2?s.slice(0,30):''}
function rpGuess(lines,li,url){var line=lines[li]||'',at=line.indexOf(url),pre=line.slice(0,at),pu=pre.match(RP_URL);if(pu){var lu=pu[pu.length-1];pre=pre.slice(pre.lastIndexOf(lu)+lu.length)}var t=rpTitle(pre);if(t||(pu&&pre.trim()))return t||rGuessTitle(url);
  var near='';for(var j=li-1;j>=0;j--){var L=lines[j].trim();if(!L)continue;if(rpUrls(L).length)break;
    if(!near)near=L;if(/在這|這邊|這裡|如下|打包/.test(L)){t=rpTitle(L);if(t)return t}}
  return rpTitle(near)||rGuessTitle(url)}
function rpFrom(lines,last){var out=[];for(var j=lines.length-1;j>last&&out.length<2;j--){var L=lines[j].trim();if(!L)continue;
    if(L.length>30||/[。！!？?～~，,]/.test(L)||/^(謝謝|感謝|掰掰|拜拜|bye|thanks?|thx|祝|加油)/i.test(L)||rpUrls(L).length)break;out.unshift(L)}
  return out.join(' · ')}
function rpDue(text){var s=String(text||''),m=/(\d{1,3}|[一二兩三四五六七八九十]{1,2})\s*(天|日|週|周|星期|禮拜|個月|月)\s*(?:後|內|之後|之內)?\s*(?:就|會)?\s*(?:失效|過期|到期|刪除|移除|關閉|下架|有效)/.exec(s);
  if(m){var n=/^\d+$/.test(m[1])?+m[1]:(m[1]==='十'?10:m[1].length===2&&m[1][0]==='十'?10+RP_NUMS[m[1][1]]:RP_NUMS[m[1]]||1),u=m[2];
    return rpAdd(n*(/週|周|星期|禮拜/.test(u)?7:/月/.test(u)?30:1))}
  m=/(\d{1,2})\s*[\/月]\s*(\d{1,2})\s*日?\s*(?:前|之前|以前)?.{0,6}(?:失效|過期|到期|下載|有效)/.exec(s);
  if(m){var d=new Date(TODAY.getFullYear(),+m[1]-1,+m[2]);if(d<new Date(TODAY.getTime()-60*864e5))d.setFullYear(d.getFullYear()+1);return isoD(d)}
  return ''}
function rpParse(raw){var text=String(raw||'').replace(/\r/g,''),lines=text.split('\n'),urls=rpUrls(text),last=-1,links=[];
  urls.forEach(function(u){for(var i=0;i<lines.length;i++)if(lines[i].indexOf(u)>=0){if(i>last)last=i;var ex=RD.filter(function(r){return r.url===u&&!r.read})[0],fix=!!ex&&rPlaceholder(ex);links.push({url:u,t:rpGuess(lines,i,u),on:!ex||fix,dup:!!ex&&!fix,fix:fix});return}});
  return {links:links,from:last>=0?rpFrom(lines,last):'',due:rpDue(text)}}
/* ---- the sheet ---- */
function rpOpen(topic,raw){rp={topic:topic||rNewCat||rtTopics()[0]||'其他',raw:raw||'',links:[],from:'',due:'',dueOn:true,dueEdit:false};rpRead();rpDraw();
  var s=rpEl&&rpEl.querySelector(raw?'.rt-sh':'[data-rpraw]');if(s)s.focus()}
function rpRead(){var p=rpParse(rp.raw);rp.links=p.links;rp.from=p.from;rp.due=p.due;rp.dueOn=!!p.due;rp.dueEdit=false}
function rpClose(){rp=null;if(rpEl){rpEl.hidden=true;rpEl.innerHTML=''}document.documentElement.classList.remove('dx-lock')}
function rpOn(){return rp?rp.links.filter(function(l){return l.on}):[]}
function rpDraw(){if(!rp)return;if(!rpEl){rpEl=document.createElement('div');rpEl.className='dx-wrap rt-wrap rp-wrap';document.body.appendChild(rpEl)}
  var keep=rpEl.querySelector('.dx-b'),st=keep?keep.scrollTop:0,n=rpOn().length,h='';
  h+='<div class="dx-scrim" data-rpx></div><section class="dx-sh rt-sh rp-sh" tabindex="-1" role="dialog" aria-modal="true" aria-label="貼上訊息">'+
    '<div class="dx-grab" aria-hidden="true"></div><header class="dx-h rt-h"><span class="rt-eb">'+esc(rp.topic)+'</span><span class="rt-ht">貼上訊息</span>'+
    '<button type="button" class="dx-x" data-rpx aria-label="關閉">✕</button></header><div class="dx-b">';
  h+='<label class="dx-lbl" for="rp-raw">'+(rp.raw?'妳貼的訊息':'把整段訊息貼在這裡')+'</label><textarea id="rp-raw" class="rp-raw" data-rpraw rows="'+(rp.raw?4:6)+'" placeholder="文字和網址一起貼進來就好，網址幾個都可以">'+esc(rp.raw)+'</textarea>';
  if(rp.raw){
    h+='<div class="rp-found">找到的連結 <span class="rp-n">'+(rp.links.length?rp.links.length+' 個'+(rp.links.length>1?' → '+n+' 篇':''):'0 個')+'</span></div>';
    if(!rp.links.length)h+='<p class="rp-none">這段訊息裡沒有網址（要 http 開頭）。</p>';
    h+=rp.links.map(function(l,i){var site=rSite(l.url);return '<div class="rp-lk'+(l.on?'':' off')+'"><button type="button" class="box'+(l.on?' on':'')+'" data-rpon="'+i+'" aria-pressed="'+l.on+'" aria-label="'+(l.on?'不要這個連結':'要這個連結')+'"></button>'+
      '<input id="rp-t'+i+'" class="rp-ti" data-rpt="'+i+'" value="'+esc(l.t)+'" aria-label="第 '+(i+1)+' 個連結的標題" enterkeyhint="done" autocomplete="off">'+
      '<span class="rp-site">'+rIco(site)+'<span>'+esc(l.url.replace(/^https?:\/\/(www\.)?/i,''))+'</span>'+(l.dup?'<b class="rp-dup">已經在清單裡</b>':l.fix?'<b class="rp-fix">已在清單裡・補上標題</b>':'')+'</span></div>'}).join('');
    h+='<label class="dx-lbl" for="rp-from">誰給的</label><input id="rp-from" class="rt-in" data-rpfrom value="'+esc(rp.from)+'" placeholder="例如：心如（可以空著）" autocomplete="off" enterkeyhint="done">';
    h+='<div class="dx-lbl">期限</div><div class="rt-chips rp-due">'+
      (rp.dueOn&&rp.due?'<span class="rt-chip rp-warn">'+esc(rpDueTxt(rp.due))+'</span>':'')+
      (rp.dueEdit||(!rp.due&&rp.dueOn)?'<input id="rp-date" type="date" class="rp-date" data-rpdate value="'+esc(rp.due)+'" aria-label="期限日期">':'<button type="button" class="rt-chip" data-rpdedit>'+(rp.due&&rp.dueOn?'改日期':'＋ 設期限')+'</button>')+
      (rp.due&&rp.dueOn?'<button type="button" class="rt-chip" data-rpdoff>不用期限</button>':'')+'</div>';
    h+='<div class="dx-lbl">放進主題</div><div class="rt-chips" role="group" aria-label="放進主題">'+rtTopics().map(function(t){return '<button type="button" class="rt-chip" data-rptopic="'+esc(t)+'" aria-pressed="'+(t===rp.topic)+'">'+esc(t)+'</button>'}).join('')+'</div>';
  }
  h+='</div><footer class="dx-f"><button type="button" class="btn" data-rpx>取消</button><span class="sp"></span><button type="button" class="btn primary" data-rpsave'+(n?'':' disabled')+'>'+(n>1?'放進 '+n+' 篇':'放進待閱讀')+'</button></footer></section>';
  rpEl.innerHTML=h;rpEl.hidden=false;document.documentElement.classList.add('dx-lock');var b=rpEl.querySelector('.dx-b');if(b)b.scrollTop=st}
function rpSave(){var on=rpOn();if(!on.length)return;var day=isoD(TODAY),k=rp.topic,due=rp.dueOn?rp.due:'',from=rp.from.trim(),note=rtNote(from,due,rp.raw),made=[];
  var fixed=0;on.forEach(function(l,i){var ex=RD.filter(function(r){return r.url===l.url&&!r.read})[0];
    if(ex){if(!rPlaceholder(ex))return;var m0=rtMeta(ex);ex.t=(l.t||'').trim()||ex.t;ex.note=rtNote(from||m0.from,due||m0.due,m0.body||rp.raw);fixed++;return}var g=rGuessTitle(l.url);
    var r={id:'r'+Date.now().toString(36)+i,t:(l.t||'').trim()||g,url:l.url,site:rSite(l.url),cat:k,note:note,added:day,read:'',desc:'',_g:g};RD.unshift(r);made.push(r)});
  rpClose();if(!made.length&&!fixed){toast('這些連結都已經在清單裡了',false);return}
  rtTidy();if(made.length)rNewCat=k;made.forEach(rPeek);deskSave();render();
  toast('🔖 '+(made.length?made.length+' 篇放進「'+k+'」':'')+(made.length&&fixed?'，':'')+(fixed?fixed+' 篇補上標題':'')+(due?'，'+rtD(due)+' 前要看':''),false)}
document.addEventListener('click',function(e){if(!rpEl||!rpEl.contains(e.target)||!rp)return;
  var t=e.target.closest('[data-rpx],[data-rpon],[data-rptopic],[data-rpdedit],[data-rpdoff],[data-rpsave]');if(!t)return;var d=t.dataset;
  if(d.rpx!==undefined){rpClose();return}
  if(d.rpon){var l=rp.links[+d.rpon];l.on=!l.on;rpDraw();return}
  if(d.rptopic){rp.topic=d.rptopic;rpDraw();return}
  if(d.rpdedit!==undefined){rp.dueEdit=true;rp.dueOn=true;rpDraw();var i=rpEl.querySelector('[data-rpdate]');if(i)i.focus();return}
  if(d.rpdoff!==undefined){rp.dueOn=false;rp.dueEdit=false;rpDraw();return}
  if(d.rpsave!==undefined)rpSave()});
document.addEventListener('input',function(e){if(!rpEl||!rpEl.contains(e.target)||!rp)return;var d=e.target.dataset;
  if(d.rpraw!==undefined){if(e.isComposing)return;var was=!!rp.raw,key=rpKey();rp.raw=e.target.value;rpRead();if(!was||!rp.raw){rpDraw();var a=rpEl.querySelector('[data-rpraw]');if(a){a.focus();a.selectionStart=a.selectionEnd=a.value.length}}else if(rpKey()!==key)rpDrawKeep(e.target);return}
  if(d.rpt){rp.links[+d.rpt].t=e.target.value;return}
  if(d.rpfrom!==undefined){rp.from=e.target.value;return}
  if(d.rpdate!==undefined){rp.due=e.target.value;rp.dueOn=!!e.target.value}});
document.addEventListener('change',function(e){if(rpEl&&rpEl.contains(e.target)&&rp&&e.target.dataset.rpdate!==undefined){rp.due=e.target.value;rp.dueOn=!!rp.due;rp.dueEdit=false;rpDraw()}});
/* re-parse while she edits the message; redraw only when the links / 誰給的 / 期限 found change, keeping the cursor in the box */
function rpKey(){return rp?rp.links.map(function(l){return l.url}).join(" ")+"|"+rp.from+"|"+rp.due:""}
function rpDrawKeep(el){var a=el.selectionStart,b=el.selectionEnd;rpDraw();var t=rpEl.querySelector('[data-rpraw]');if(t){t.focus();try{t.setSelectionRange(a,b)}catch(_){}}}
document.addEventListener('keydown',function(e){if(!rp||!rpEl||rpEl.hidden)return;
  if(e.key==='Escape'){e.preventDefault();rpClose();return}
  if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input')&&!e.target.matches('[data-rpdate]')){e.preventDefault();e.target.blur()}},true);
/* the box at the bottom of each topic: a message (several lines, several links or text around the link) opens the sheet */
function rpIsMsg(s){s=String(s||'');var u=rpUrls(s),rest=s.replace(RP_URL,'').trim();return u.length!==1||/\n/.test(s.trim())||rLong(rest)||!!rpDue(rest)}  /* one link with a short label on one line still goes straight in */
document.addEventListener('paste',function(e){var t=e.target;if(!t||!t.dataset||t.dataset.rtin===undefined)return;
  var s=(e.clipboardData||window.clipboardData);s=s&&s.getData('text');if(!s||!rpIsMsg(s))return;
  e.preventDefault();t.value='';rpOpen(t.dataset.rtin,s)});
var _rpAdd=rtAdd;rtAdd=function(topic,inp){if(!inp)return;var raw=inp.value;
  if(!raw.trim()){rpOpen(topic,'');return}
  if(rpIsMsg(raw)){inp.value='';rpOpen(topic,raw);return}
  return _rpAdd(topic,inp)};
var _rpCard=rtCard;rtCard=function(k){return _rpCard(k).replace('placeholder="＋ 貼上連結" aria-label="貼上連結到','placeholder="＋ 貼上訊息" aria-label="貼上訊息或連結到').replace(' inputmode="url"','')};
/* list rows: 誰給的 + 期限 tags; 📝 only when there is a note of her own */
var _rpRow=rtRow;rtRow=function(r){var h=_rpRow(r),m=rtMeta(r);if(!m.from&&!m.due)return h;
  var dl=m.due&&!r.read?'<span class="rp-dl"><span class="rp-tag rp-tw'+(rpDays(m.due)<=2?' soon':'')+'">'+esc(rpDueTxt(m.due))+'</span></span>':'',tags=m.from?'<span class="rp-tag rp-tf">'+esc(m.from.split(' · ')[0])+'</span>':'';
  return h.replace('<span class="rt-s">',dl+'<span class="rt-s">'+tags).replace('<span class="rt-has">📝 有筆記</span>','')};
/* 補充資訊 panel: 誰給的 + 期限 fields, the 筆記 box shows only her text */
var _rpDraw=rtDraw;rtDraw=function(){_rpDraw.apply(this,arguments);var r=rtOpen&&rtFind(rtOpen);if(!r||!rtEl||rtEl.hidden)return;
  var m=rtMeta(r),ta=rtEl.querySelector('[data-rtf="note"]');if(!ta)return;ta.value=m.body;r._rpF=m.from;r._rpD=m.due;
  var lb=rtEl.querySelector('label[for="rt-note"]'),box=document.createElement('div');box.className='rp-meta';
  box.innerHTML='<label class="dx-lbl" for="rt-from">誰給的</label><input id="rt-from" class="rt-in" data-rpmf value="'+esc(m.from)+'" placeholder="可以空著" autocomplete="off" enterkeyhint="done">'+
    '<label class="dx-lbl" for="rt-due">期限</label><div class="rp-drow"><input id="rt-due" type="date" class="rp-date" data-rpmd value="'+esc(m.due)+'">'+(m.due?'<button type="button" class="rt-chip" data-rpmdx>不用期限</button>':'')+'</div>';
  if(lb)lb.parentNode.insertBefore(box,lb)};
function rpMetaSave(r,redraw){var ta=rtEl.querySelector('[data-rtf="note"]');r.note=rtNote(r._rpF,r._rpD,ta?ta.value:rtMeta(r).body);deskSave();if(redraw){rtDraw();render()}}
document.addEventListener('input',function(e){if(!rtEl||!rtEl.contains(e.target))return;var r=rtFind(rtOpen);if(!r)return;var d=e.target.dataset;
  if(d.rtf==='note'||d.rpmf!==undefined){if(d.rpmf!==undefined)r._rpF=e.target.value.trim();rpMetaSave(r,false)}});
document.addEventListener('change',function(e){if(!rtEl||!rtEl.contains(e.target)||e.target.dataset.rpmd===undefined)return;var r=rtFind(rtOpen);if(!r)return;r._rpD=e.target.value;rpMetaSave(r,true)});
document.addEventListener('click',function(e){if(!rtEl||!rtEl.contains(e.target)||!e.target.closest('[data-rpmdx]'))return;var r=rtFind(rtOpen);if(!r)return;r._rpD='';rpMetaSave(r,true)});

/* ---------- 12/3 復原 for every desk delete (she deleted 三創報到準備 by mistake and had no way back) ----------
   Same toast + 復原 button the bagel page already has. Just before any delete click runs, the to-do / reading / work-log
   lists are copied; the delete's own toast then shows 復原, and 復原 puts the copies back and saves.
   window capture runs before every document handler, so the copy is always taken before the delete happens. */
var DK_SEL='[data-tdel],[data-dxtdel],[data-dxdel],[data-wdel],[data-rdel],[data-rtdel],[data-rtdelit],[data-hmmove$="|x"]';
var dkArm=null,dkHit=false,dkU=null;
function dkCopy(){return {td:JSON.stringify(TD||[]),rd:JSON.stringify(RD||[]),wl:JSON.stringify(WL||[])}}
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest(DK_SEL);if(!t||typeof TD==='undefined')return;
  dkArm=dkCopy();dkHit=false;setTimeout(function(){dkArm=null;dkHit=false},0)},true);
// the delete's own toast gets 復原; a second message in the same tap (e.g. 「本機預覽」) must not push it away
var _dkToast=toast;toast=function(msg,canUndo,extra){
  if(dkArm&&!dkHit&&/刪|收掉/.test(String(msg))){dkU=dkArm;dkHit=true;return _dkToast(msg,true,extra)}
  if(dkHit)return;
  dkU=null;return _dkToast(msg,canUndo,extra)};
var _dkUndo=undo;undo=function(){if(!dkU){_dkUndo();return}var c=dkU;dkU=null;
  var td=JSON.parse(c.td),rd=JSON.parse(c.rd),wl=JSON.parse(c.wl);
  TD.length=0;Array.prototype.push.apply(TD,td);RD.length=0;Array.prototype.push.apply(RD,rd);WL.length=0;Array.prototype.push.apply(WL,wl);
  try{deskSave()}catch(_){}render();try{if(typeof dxOpen!=='undefined'&&dxOpen)dxDraw()}catch(_){}
  toast('↩️ 復原了',false)};

/* ---------- 12/5 Sliding Nav Highlight (her spec): the dark capsule slides to the item under the mouse / finger and fits its width,
   that item's icon flips to the contrast colour, and when the pointer leaves the bar the capsule goes back to the current page.
   0.4s cubic-bezier(.2,.9,.3,1.1) (a touch of overshoot), driven by CSS transitions — no per-frame JS (the old rAF spring felt laggy).
   Positions are read from offsetLeft / offsetWidth, never hard-coded. Phone: press and slide, letting go opens the page under the finger;
   a plain tap works as before. The name still shows above the item while sliding (12/3, approved). ---------- */
(function(){var nav=document.querySelector('.tabbar');if(!nav)return;
  var as=[].slice.call(nav.querySelectorAll('a[data-p]')),th=nav.querySelector('.thumb');if(!th||!as.length)return;
  var tip=document.createElement('span');tip.className='dk-tip';tip.setAttribute('aria-hidden','true');nav.appendChild(tip);
  var hot=null,down=false,moved=false,sx=0,rects=null,skipClick=0;
  function place(a){if(!a){th.style.opacity='0';return}th.style.opacity='1';
    th.style.transform='translateX('+(a.offsetLeft-th.offsetLeft)+'px)';th.style.width=a.offsetWidth+'px'}
  function cur(){return nav.querySelector('a[aria-current="page"]')}
  function showTip(a){if(!a){tip.classList.remove('show');return}tip.textContent=a.getAttribute('aria-label')||'';
    tip.style.left=(a.offsetLeft+a.offsetWidth/2)+'px';tip.classList.add('show')}
  function setHot(a){if(a===hot)return;if(hot)hot.classList.remove('ns-hot');hot=a;
    if(a){a.classList.add('ns-hot');nav.classList.add('ns-on');place(a)}else{nav.classList.remove('ns-on');place(cur())}showTip(a)}
  function nearest(x){if(!rects)rects=as.map(function(a){var r=a.getBoundingClientRect();return r.left+r.width/2});
    var best=1e9,k=-1;rects.forEach(function(c,i){var d=Math.abs(x-c);if(d<best){best=d;k=i}});return as[k]}
  // mouse: follow the item the pointer enters, go back when it leaves the whole bar
  as.forEach(function(a){a.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!down)setHot(a)})});
  nav.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!down)setHot(null)});
  // finger: press, slide, let go
  nav.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;down=true;moved=false;sx=e.clientX;rects=null;setHot(nearest(e.clientX))});
  nav.addEventListener('pointermove',function(e){if(!down)return;if(!moved&&Math.abs(e.clientX-sx)>8){moved=true;try{nav.setPointerCapture(e.pointerId)}catch(_){}}
    if(moved)setHot(nearest(e.clientX))});
  function end(cancel){if(!down)return;down=false;var to=hot;
    if(!cancel&&moved&&to){skipClick=Date.now();var p=to.dataset.p;if(p!==current())go(p)}
    setHot(null)}
  nav.addEventListener('pointerup',function(){end(false)});
  nav.addEventListener('pointercancel',function(){end(true)});
  // a slide already opened the page; don't let the click that follows open the page where the finger started
  addEventListener('click',function(e){if(Date.now()-skipClick<500&&nav.contains(e.target)){e.preventDefault();e.stopPropagation()}},true);
  addEventListener('resize',function(){rects=null;if(!hot)place(cur())});
})();

/* ---------- 12/5 Collapsible Sidebar (her spec), desktop only ----------
   A fold button at the top of the side panel. Folding: the panel narrows to just the icons (~0.45s, cubic-bezier(.6,0,.2,1)),
   every label fades out to the left, the page beside it widens at the same time. Again → it opens and the labels fade back.
   Folded or not is this device's preference (localStorage). The current page keeps its highlighted pill. */
(function () {
  var app = document.getElementById('app'), side = app && app.querySelector('.side'); if (!side) return;
  var b = document.createElement('button'); b.type = 'button'; b.className = 'sf-btn';
  b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3.5" width="14" height="13" rx="3"/><path d="M8 3.5v13"/><path class="sf-ar" d="m13.2 8-2 2 2 2"/></svg>';
  side.insertBefore(b, side.firstChild);
  function set(mini, quiet) {
    app.classList.toggle('sf-mini', mini);
    b.setAttribute('aria-label', mini ? '展開側欄' : '收合側欄'); b.title = mini ? '展開側欄' : '收合側欄'; b.setAttribute('aria-expanded', String(!mini));
    side.querySelectorAll('.nav-item').forEach(function (a) { var t = a.querySelector('.nav-t'); if (mini && t) a.title = t.textContent; else a.removeAttribute('title') });
    if (!quiet) try { localStorage.setItem('wd_side_mini', mini ? '1' : '') } catch (_) {}
  }
  var m = false; try { m = localStorage.getItem('wd_side_mini') === '1' } catch (_) {}
  app.classList.add('sf-still'); set(m, true); requestAnimationFrame(function () { requestAnimationFrame(function () { app.classList.remove('sf-still') }) });
  b.addEventListener('click', function () { set(!app.classList.contains('sf-mini')) });
  var _r = render; render = function () { var r = _r.apply(this, arguments); if (app.classList.contains('sf-mini')) set(true, true); return r };
})();

/* ---------- 12/5 工作日誌: each week is a dropdown (her spec: Dropdown Reveal) ----------
   Tap the week bar → the arrow flips 180°, the panel opens from its top edge with a little bounce (scaleY .6 → 1, fade in),
   and the days slide down one after another (0.05s apart). Tap again → it folds away. This week (or the newest week) starts open;
   what she opens/closes is remembered while the page is open. */
var WK_OPEN = {};
function wkIsOpen(wk, days) {
  if (WK_OPEN[wk] != null) return WK_OPEN[wk];
  var thisW = wlWeekKey(isoD(TODAY)), has = days.some(function (x) { return wlWeekKey(x.d) === thisW });
  return has ? wk === thisW : days.length && wk === wlWeekKey(days[0].d);
}
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-wkt]'); if (!b) return;
  var box = b.closest('.wkf'), wk = b.dataset.wkt, open = !box.classList.contains('open');
  WK_OPEN[wk] = open; b.setAttribute('aria-expanded', String(open));
  box.classList.remove('wkf-closing');
  if (open) { box.classList.add('open', 'wkf-opening'); var op = box.querySelector('.wkf-panel'), fin = function (ev) { if (ev && ev.target !== op) return; box.classList.remove('wkf-opening'); op.removeEventListener('animationend', fin) }; op.addEventListener('animationend', fin); setTimeout(function () { fin() }, 900); return }
  if (reduceMotion) { box.classList.remove('open'); return }
  box.classList.add('wkf-closing');
  var p = box.querySelector('.wkf-panel'), done = function () { box.classList.remove('open', 'wkf-closing'); p.removeEventListener('animationend', done) };
  p.addEventListener('animationend', done); setTimeout(done, 400);
});

/* ---------- 12/5 信件追蹤 inside the 待辦 tab (approved 12/5, mockup 9G7U1YbNdJ8gyWSyJj4YG2; she: 放到「待辦」中顯示) ----------
   For every mail thread behind an open to-do (or one finished in the last 3 days): who is waiting for whom, a 4-step progress bar,
   and each message with its time and gist; how long she took to reply (green within a day, orange after).
   The backend's mail check stores the thread as JSON in the mails row (`tl`: [{m:1 if hers, w:sender, at:'yyyy-MM-dd HH:mm', k:gist}]).
   Rows without `tl` (before the new Code.gs is pasted) simply don't show here. */
var MT_OPEN = {};
function mtTl(m) { try { var a = JSON.parse(m.tl || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && x.at }) : [] } catch (_) { return [] } }
function mtThread(m) { var id = String(m.id || ''); return id.indexOf('f:') === 0 ? id.split(':')[1] : id }
function mtDate(s) { var p = String(s).split(/[- :]/); return new Date(+p[0], +p[1] - 1, +p[2], +(p[3] || 0), +(p[4] || 0)) }
function mtWhen(s, prev) { var d = mtDate(s), same = prev && String(prev).slice(0, 10) === String(s).slice(0, 10);
  return (d.getMonth() + 1) + '/' + d.getDate() + (same ? '' : '（' + '日一二三四五六'.charAt(d.getDay()) + '）') + ' ' + String(s).slice(11, 16) }
function mtGap(a, b) { var n = Math.round((mtDate(b) - mtDate(a)) / 60000); if (n < 0) return null;
  var t = n < 60 ? n + ' 分鐘' : n < 1440 ? Math.floor(n / 60) + ' 小時' + (n % 60 ? ' ' + (n % 60) + ' 分' : '') : Math.floor(n / 1440) + ' 天' + (Math.floor(n % 1440 / 60) ? ' ' + Math.floor(n % 1440 / 60) + ' 小時' : '');
  return {t: t + '後回', slow: n > 1440, min: n} }
function mtMD(s) { var m = /(\d{1,2})\s*[\/月]\s*(\d{1,2})/.exec(s || ''); return m ? {m: +m[1], d: +m[2]} : null }
function mtPast(md) { if (!md) return false; var y = TODAY.getFullYear(), d = new Date(y, md.m - 1, md.d); if (d - TODAY > 200 * 864e5) d.setFullYear(y - 1); return d < TODAY }
function mtSteps(m, t, tl) {
  var mine = tl.filter(function (x) { return +x.m }), theirs = tl.filter(function (x) { return !+x.m }), L, done;
  if (m.kind === 'offer') {
    var det = {}; try { det = JSON.parse(m.det || '{}') } catch (_) {}
    var rep = mtMD(((det.info || []).join(' ').match(/報到時間[：:]\s*\S+/) || [''])[0].replace(/^\D*\d{4}\s*[\/-]/, '')) || (t && t.due ? {m: +t.due.slice(5, 7), d: +t.due.slice(8, 10)} : null);
    var em = (det.secs || []).filter(function (s) { return /Email|寄/.test(s.h) })[0];
    var sent = em ? em.items.every(function (i) { return i.done }) : false;
    var firstT = theirs[0] ? theirs[0].at : '', repl = mine.filter(function (x) { return x.at > firstT });
    if (repl.length >= 2) sent = true;
    L = ['錄取', '回覆意願', '寄資料', rep ? rep.m + '/' + rep.d + ' 報到' : '報到'];
    done = [true, repl.length >= 1, sent, mtPast(rep)];
    return {L: L, done: done, rep: rep};
  }
  if (m.cat === '求職') {
    var iv = mtMD(m.cal) || mtMD((theirs.filter(function (x) { return /面試|聊|meet|會議/i.test(x.k) })[0] || {}).k);
    var asked = !!m.cal || theirs.some(function (x) { return /面試|聊|時間|邀請|日曆|meet|會議/i.test(x.k) });
    L = ['應徵', '約面試', iv ? '面試 ' + iv.m + '/' + iv.d : '面試', '等結果'];
    done = [true, asked, asked && mtPast(iv), false];
    return {L: L, done: done};
  }
  L = ['寄出', '對方回覆', '處理中', '完成'];
  done = [tl.length > 0, theirs.length > 0 && mine.length > 0, !!(t && t.done), !!(t && t.done)];
  return {L: L, done: done};
}
function mtCards() {
  var tk = isoD(TODAY), seen = {}, out = [];
  MAILS.forEach(function (m) {
    var tl = mtTl(m); if (!tl.length) return;
    var t = TD.filter(function (q) { return q.mail === m.id })[0]; if (!t) return;
    if (t.done && Math.round((TODAY - parseD(t.done)) / 864e5) > 3) return;
    if (tCat !== '全部' && t.cat !== tCat) return;
    var th = mtThread(m); if (seen[th]) { var o = seen[th]; if (o.t.done && !t.done) { o.m = m; o.t = t } if (tl.length > o.tl.length) o.tl = tl; return }
    seen[th] = {m: m, t: t, tl: tl, th: th}; out.push(seen[th]);
  });
  return out.sort(function (a, b) { var x = a.tl[a.tl.length - 1].at, y = b.tl[b.tl.length - 1].at; return x < y ? 1 : -1 });
}
function mtCard(c) {
  var m = c.m, t = c.t, tl = c.tl, last = tl[tl.length - 1], st = mtSteps(m, t, tl), open = !!MT_OPEN[c.th];
  var pill = t.done ? ['ok', '處理完了'] : st.rep && !mtPast(st.rep) && st.done[2] ? ['you', st.L[3]] : m.kind !== 'offer' && m.cat === '求職' && st.done[2] ? ['wait', '等結果'] : +last.m ? ['wait', '等對方回'] : ['you', '等妳回'];
  var now = st.done.indexOf(false), who = (tl.filter(function (x) { return !+x.m })[0] || {}).w || m.from;
  var subj = String(m.subj || '').replace(/^【([^】]+)】.*$/, '$1').replace(/^應徵\s*/, '').replace(/\s*[—–]\s.*$/, '').replace(/(股份)?有限公司/g, '').trim();
  var show = open ? tl : tl.slice(-3), hid = tl.length - show.length;
  var h = '<article class="mt-card" data-mtc="' + esc(c.th) + '"><div class="mt-h"><div class="mt-ti"><b>' + esc(subj || m.subj) + '</b><small>' + esc(who) + ' · ' + tl.length + ' 封</small></div><span class="mt-pill ' + pill[0] + '">' + esc(pill[1]) + '</span></div>' +
    '<div class="mt-steps" role="img" aria-label="進度：' + esc(st.L.map(function (l, i) { return l + (st.done[i] ? ' ✓' : '') }).join('、')) + '">' + st.L.map(function (l, i) { return '<i class="' + (st.done[i] ? 'done' : i === now ? 'now' : '') + '"></i>' }).join('') + '</div>' +
    '<div class="mt-sl" aria-hidden="true">' + st.L.map(function (l, i) { return '<span' + (i === now ? ' class="now"' : '') + '>' + esc(l) + '</span>' }).join('') + '</div>';
  if (hid) h += '<button type="button" class="mt-more" data-mtx="' + esc(c.th) + '">↑ 前面還有 ' + hid + ' 封</button>';
  h += '<div class="mt-tl">';
  show.forEach(function (x, i) {
    var gi = tl.indexOf(x), prev = gi > 0 ? tl[gi - 1] : null, gap = +x.m && prev && !+prev.m ? mtGap(prev.at, x.at) : null;
    var inTime = gap && prev && /(2|兩|二)\s*(日|天)內/.test(prev.k) && gap.min <= 2880;
    h += '<div class="mt-m' + (+x.m ? ' mine' : '') + '"><div class="mt-w"><b>' + (+x.m ? '妳' : esc(x.w || who)) + '</b>' + mtWhen(x.at, prev && prev.at) +
      (gap ? '<span class="mt-gap' + (gap.slow ? ' slow' : '') + '">' + gap.t + '</span>' : '') + (inTime ? '<span class="mt-pill ok sm">在期限內</span>' : '') + '</div>' +
      '<div class="mt-k">' + esc(x.k || '（沒有內文）') + '</div></div>';
  });
  h += '</div>' + (open && tl.length > 3 ? '<button type="button" class="mt-more" data-mtx="' + esc(c.th) + '">收起</button>' : '') +
    '<div class="mt-f"><button type="button" class="mt-todo" data-topen="' + t.id + '">' + (t.done ? '✓ ' : '') + esc(t.t) + '</button>' + (m.url ? '<a class="mt-open" href="' + esc(m.url) + '" target="_blank" rel="noopener">開信 ›</a>' : '') + '</div></article>';
  return h;
}
var _mtTodoView = todoView; todoView = function () {
  var h = _mtTodoView.apply(this, arguments), cs = mtCards(); if (!cs.length) return h;
  var sec = '<section class="mt-sec" aria-label="信件追蹤"><div class="mt-sh"><b>📬 信件追蹤</b><small>' + cs.length + ' 件往來</small></div>' + cs.map(mtCard).join('') + '</section>';
  var k = h.indexOf('<button type="button" class="tdone-tg"'); return k < 0 ? h + sec : h.slice(0, k) + sec + h.slice(k);
};
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-mtx]'); if (!b) return; MT_OPEN[b.dataset.mtx] = !MT_OPEN[b.dataset.mtx]; render() });

/* 12/4 she writes the evening 復盤 after midnight, so every review saved before today's fix carries the next day's date
   (e.g. 12/3's 勞保 news saved as 12/4). Move each of those back one day, once: reviews saved by the fixed page carry
   edited=true, and a moved one gets edited=true too, so nothing moves twice. Saved to the sheet so every device agrees. */
function rvShift(rows) {
  var n = 0;
  (rows || []).forEach(function (r) {
    if (r.s !== '復盤' || (r.src && r.src !== 'me') || r.key || r.edited || !/^\d{4}-\d\d-\d\d$/.test(r.d || '')) return;
    r.d = isoD(addDays(parseD(r.d), -1)); r.edited = true; n++;
  });
  return n;
}
var _rvGot = deskGot; deskGot = function (r) {
  var n = r ? rvShift(r.worklog) : 0;
  var out = _rvGot.apply(this, arguments);
  if (n && deskSt === 'ok') deskSave();
  return out;
};

/* ---------- 12/6 Daily log（每日紀錄）: replaces 工作日誌 ----------
   Her spec (mockup round 7, approved 12/6):
   - each day folds; folded = date + weekday + mood icon only; every day starts folded
   - an open day has four parts in this order: 時間軸 (automatic, she never types times) → 💼 工作日誌 → 🌙 復盤 → 🙏 感恩日記 (three)
   - the timeline fills itself: calendar (start time), sent mail (sent time), ticked to-dos (tick time), parcels (arrival day),
     reading links added (time added); eaten bagels are left out; rows without a time sit under 整天
   - 復盤 shows her own words as written: no first sentence turned into a title
   - moods: 🧡 🫶🏻 🙂‍↔️ 🫩 🤬; small on the phone
   - one button 🌙 寫今天 (mood → 復盤, may be empty → three thanks); a bottom sheet on the phone, inline in the day on a computer
   - ＋ 補一筆 stays: type only, the time is "now"
   - no reminder card; the timeline refreshes by itself when the page opens */
var DL_MOODS = ['🧡', '🫶🏻', '🙂‍↔️', '🫩', '🤬'];
var DL_OPEN = {}, DL_W = null, DL_ADD = null, DL_SYNC = 0;
var DL_SLOTS = [['整天', -1], ['早上', 0], ['中午', 11], ['下午', 14], ['晚上', 18]];
var DL_SRC = {cal: ['📅', '行事曆'], mail: ['✉️', '寄出的信'], me: ['✍️', '我記的'], desk: ['💻', '工作台'], todo: ['☑️', '待辦打勾'], pkg: ['📦', '包裹'], read: ['🔖', '待閱讀']};
function dlNow() { var n = new Date(); return ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2); }
function dlMood(t) { var m = /^((?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|‍|️)+)\s*/u.exec(String(t || '')); return m ? {m: m[1], rest: String(t).slice(m[0].length)} : {m: '', rest: String(t || '')}; }
function dlPhone() { return document.documentElement.classList.contains('phone') || innerWidth < 721; }

/* the work log rows now carry tm (HH:mm); keep it through load and save */
wlGroup = function (rows) {
  var by = {}, order = [];
  rows.forEach(function (r) { if (!by[r.d]) { by[r.d] = {d: r.d, items: []}; order.push(r.d); } by[r.d].items.push({s: r.s, t: r.t, src: r.src || 'me', key: r.key || '', edited: !!r.edited, hide: !!r.hide, tm: r.tm || ''}); });
  order.sort(function (a, b) { return a < b ? 1 : a > b ? -1 : 0; });
  return order.map(function (d) { return by[d]; });
};
wlFlat = function () {
  var out = [];
  WL.forEach(function (day) { day.items.forEach(function (x) { if (!x.t && !x.key) return; out.push({d: day.d, s: x.s, t: x.t, src: x.src, key: x.key || '', edited: !!x.edited, hide: !!x.hide, tm: x.tm || ''}); }); });
  return out;
};

/* stamp the moment a to-do is ticked and a reading link is added (only what changes while the page is open) */
var DL_SNAP = null;
function dlStamp() {
  if (typeof TD === 'undefined') return;
  var tk = isoD(TODAY), now = dlNow();
  if (DL_SNAP) {
    TD.forEach(function (t) { var was = DL_SNAP.td[t.id];
      if (t.done && !t.at && was !== undefined && !was && t.done === tk) t.at = now;
      if (!t.done && t.at) t.at = ''; });
    (RD || []).forEach(function (r) { if (!r.at && !DL_SNAP.rd[r.id] && r.added === tk) r.at = now; });
  }
  DL_SNAP = {td: {}, rd: {}};
  TD.forEach(function (t) { DL_SNAP.td[t.id] = !!t.done; });
  (RD || []).forEach(function (r) { DL_SNAP.rd[r.id] = 1; });
}
var _dlSave = deskSave; deskSave = function () { dlStamp(); return _dlSave.apply(this, arguments); };
var _dlGot = deskGot; deskGot = function () { DL_SNAP = null; var o = _dlGot.apply(this, arguments); dlStamp(); return o; };

/* one day's pieces */
function dlCalEvents(iso) {
  if (typeof calCache === 'undefined') return [];
  var p = iso.split('-'), d = calCache[(+p[0]) + '-' + (+p[1])]; if (!d) return [];
  var byK = {}, out = [], seen = {}, now = new Date();
  (d.cals || []).forEach(function (c) { byK[c.k] = c; });
  (d.events || []).forEach(function (e) {
    var c = byK[e.k]; if (!e.s || e.s.slice(0, 10) !== iso) return;
    if (c && (liveOf(c) || calOff[c.id] || c.k === 'holiday')) return;
    if (!e.all && new Date(e.s.replace(' ', 'T')) > now) return; // only what has started
    var k = e.t + '|' + e.s; if (seen[k]) return; seen[k] = 1;
    out.push({t: e.t, tm: e.all ? '' : e.s.slice(11, 16), src: 'cal'});
  });
  return out;
}
function dlDay(iso) {
  var D = {d: iso, rv: null, gr: [], tl: [], work: []}, di = -1;
  WL.some(function (x, i) { if (x.d === iso) { di = i; return true; } });
  var wl = di >= 0 ? WL[di] : null, calN = [];
  if (wl) wl.items.forEach(function (x, ii) {
    if (x.hide || (!x.t && !x.key && wEdit !== di + '-' + ii)) return;
    var k = di + '-' + ii;
    if (x.s === '復盤') { if (!D.rv) D.rv = {x: x, k: k}; return; }
    if (x.s === '感恩') { D.gr.push({x: x, k: k}); return; }
    var t = x.src === 'mail' ? wlMail(x.t) : x.t, n = wlNorm(t);
    if (x.src === 'cal') { if (n && calN.some(function (y) { return y.indexOf(n) >= 0 || n.indexOf(y) >= 0; })) return; calN.push(n); }
    D.tl.push({t: t, tm: x.tm || '', src: x.src || 'me', k: k, note: x.s === '紀錄'});
    // 12/6 ＋補一筆 rows (s 紀錄) are for the timeline only; the work part keeps work
    if (x.s !== '紀錄' && (x.src === 'me' || !WL_LIFE.test(x.t || ''))) D.work.push({x: x, k: k, t: t, src: x.src || 'me'});
  });
  dlCalEvents(iso).forEach(function (e) { var n = wlNorm(e.t); if (n && calN.some(function (y) { return y.indexOf(n) >= 0 || n.indexOf(y) >= 0; })) return; calN.push(n); D.tl.push(e); });
  TD.forEach(function (t) { if (t.done !== iso) return; D.tl.push({t: t.t, tm: t.at || '', src: 'todo', todo: t});
    if (WL_WORKCAT[t.cat]) D.work.unshift({todo: t, t: t.t, src: 'todo'}); });
  var pk = {};
  (typeof OM !== 'undefined' && OM || []).forEach(function (o) { var dd = o && (o.kind === 'arrive' ? o.d : o.arr); if (dd !== iso) return; var nm = (o.shop || '包裹') + ' 到店'; if (pk[nm]) return; pk[nm] = 1; D.tl.push({t: nm, tm: '', src: 'pkg'}); });
  (RD || []).forEach(function (r) { if (r.added === iso && r.t) D.tl.push({t: '加入待閱讀：' + r.t, tm: r.at || '', src: 'read'}); });
  D.di = di;
  return D;
}
function dlDates() {
  // 12/7 her rule: only the days she wrote a 復盤 for are listed (days without one were just empty dates)
  var set = {}, tk = isoD(TODAY);
  WL.forEach(function (x) { if (x.items.some(function (i) { return !i.hide && i.s === '復盤'; })) set[x.d] = 1; });
  if (DL_W) set[DL_W.d] = 1; // the day she is writing right now (on a computer the writer opens inside that day)
  return Object.keys(set).filter(function (d) { return d <= tk; }).sort(function (a, b) { return a < b ? 1 : -1; });
}

/* render pieces */
function dlHead(t, n) { return '<div class="dl-sh">' + t + (n ? '<span class="dl-shn">' + n + '</span>' : '') + '</div>'; }
function dlTimeline(D) {
  var add = DL_ADD === D.d, h = dlHead('🕒 時間軸', '自動');
  if (!D.tl.length) h += '<div class="dl-empty">這天沒有自動抓到的事</div>';
  else DL_SLOTS.forEach(function (s, i) {
    var lo = s[1], hi = i + 1 < DL_SLOTS.length ? DL_SLOTS[i + 1][1] : 99;
    var it = D.tl.filter(function (e) { if (lo < 0) return !e.tm; if (!e.tm) return false; var hr = +e.tm.slice(0, 2); return hr >= lo && hr < hi; })
      .sort(function (a, b) { return (a.tm || '') < (b.tm || '') ? -1 : 1; });
    if (!it.length) return;
    h += '<div class="dl-slot"><div class="dl-sl">' + s[0] + '</div><div class="dl-lane">' + it.map(function (e) {
      var ic = DL_SRC[e.src] || DL_SRC.me, life = e.note || e.src === 'pkg' || (e.src !== 'todo' && WL_LIFE.test(e.t || ''));
      return '<div class="dl-ev ' + (e.src === 'mail' ? 'mail' : life ? 'life' : 'work') + '">' + (e.tm ? '<time>' + e.tm + '</time>' : '') + '<span class="dl-et">' + ic[0] + ' ' + esc(e.t) + '</span><small>來自 ' + ic[1] + '</small></div>';
    }).join('') + '</div></div>';
  });
  if (add) h += '<div class="dl-add"><input id="dlAddIn" placeholder="做了什麼？" enterkeyhint="done" aria-label="補一筆"><button type="button" class="mini" data-dladdx>取消</button><button type="button" class="mini primary" data-dladdok>存</button></div>';
  else h += '<button type="button" class="dl-plus" data-dladd="' + D.d + '">＋ 補一筆</button>';
  return h;
}
function dlWork(D) {
  var n = D.work.filter(function (w) { return w.todo || w.x.s === '完成'; }).length;
  var h = dlHead('💼 工作日誌', D.work.length ? '完成 ' + n + ' 件' : '');
  if (!D.work.length) return h + '<div class="dl-empty">這天沒有工作紀錄</div>';
  return h + '<div class="dl-wl">' + D.work.map(function (w) {
    var ic = DL_SRC[w.src] || DL_SRC.me;
    if (w.todo) return '<button type="button" class="dl-wr" data-topen="' + w.todo.id + '"><span class="dl-st done">✓ 完成</span><span class="dl-wt">' + esc(w.t) + '<small>來自 ' + ic[1] + '</small></span></button>';
    if (wEdit === w.k) return wlEditRow(w.x, w.k);
    var s = w.x.s || '完成', c = s === '延後' ? 'later' : s === '進行中' ? 'doing' : 'done';
    return '<button type="button" class="dl-wr" data-wedit="' + w.k + '"><span class="dl-st ' + c + '">' + (c === 'done' ? '✓ ' : c === 'later' ? '→ ' : '● ') + esc(s) + '</span><span class="dl-wt">' + esc(w.t) + '<small>來自 ' + ic[1] + '</small></span><span class="dl-pen" aria-hidden="true">✎</span></button>';
  }).join('') + '</div>';
}
function dlReview(D) {
  var h = dlHead('🌙 復盤');
  if (!D.rv) return h + '<button type="button" class="dl-empty dl-dash" data-dlw="' + D.d + '">' + (D.d === isoD(hmRvDay()) ? '睡前花一分鐘　<b>🌙 寫今天</b>' : '這天沒寫　<b>✎ 補寫</b>') + '</button>';
  var p = dlMood(D.rv.x.t), txt = p.rest.trim() === '收工 ✓' ? '' : p.rest;
  return h + '<div class="dl-rv"><div class="dl-rvm">' + (p.m ? '<span class="dl-big">' + p.m + '</span><span class="dl-ml">' + (D.d === isoD(TODAY) ? '今天' : '那天') + '的心情</span>' : '<span class="dl-ml">沒選心情</span>') +
    '<button type="button" class="dl-edit" data-dlw="' + D.d + '">✎ 改</button></div>' +
    (txt ? txt.split(/\n+/).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') : '<p class="dl-mute">只記了心情</p>') + '</div>';
}
function dlThanks(D) {
  var g = D.gr, n = Math.max(3, g.length);
  var h = dlHead('🙏 感恩日記', g.length + ' / 3') + '<div class="dl-gr"><ol>';
  for (var i = 0; i < n; i++) h += g[i] ? '<li>' + esc(g[i].x.t) + '</li>' : '<li class="dl-g0">還沒寫</li>';
  return h + '</ol>' + (g.length < 3 ? '<button type="button" class="dl-gadd" data-dlw="' + D.d + '">＋ 寫感恩</button>' : '') + '</div>';
}
function dlWriter(inline) {
  var w = DL_W;
  return '<div class="dl-wf' + (inline ? ' inline' : '') + '"><div class="dl-wh"><b>🌙 ' + (w.d === isoD(hmRvDay()) ? '寫今天' : '補寫 ' + md(parseD(w.d))) + '</b><span>' + md(parseD(w.d)) + ' 週' + wd(w.d) + '</span>' +
    '<button type="button" class="mini" data-dlwx>晚點</button><button type="button" class="mini primary" data-dlwok>存</button></div>' +
    '<div class="dl-lb">1　心情</div><div class="dl-moods" role="group" aria-label="心情">' + DL_MOODS.map(function (m) { return '<button type="button" data-dlfeel="' + m + '" aria-pressed="' + (w.feel === m) + '">' + m + '</button>'; }).join('') + '</div>' +
    '<div class="dl-lb">2　想說什麼（可以不寫）</div><textarea id="dlNote" rows="4" placeholder="寫幾句，或留空">' + esc(w.note) + '</textarea>' +
    '<div class="dl-lb">3　三件感恩</div>' + [0, 1, 2].map(function (i) { return '<label class="dl-gi"><span>' + (i + 1) + '</span><input data-dlgr="' + i + '" value="' + esc(w.gr[i] || '') + '" placeholder="第 ' + (i + 1) + ' 件" enterkeyhint="next"></label>'; }).join('') + '</div>';
}
function dlDayHTML(iso, i) {
  var D = dlDay(iso), open = !!(DL_OPEN[iso] || (DL_W && DL_W.d === iso && !dlPhone())), p = D.rv ? dlMood(D.rv.x.t) : {m: ''};
  var h = '<section class="dl-day' + (open ? ' open' : '') + '" style="--i:' + i + '"><button type="button" class="dl-dbtn" data-dlday="' + iso + '" aria-expanded="' + open + '">' +
    '<b>' + md(parseD(iso)) + '</b><span class="dl-wd">週' + wd(iso) + (iso === isoD(TODAY) ? '・今天' : '') + '</span>' +
    '<span class="dl-mood">' + (p.m ? p.m : '<i class="dl-nomood" title="還沒寫心情"></i>') + '</span>' +
    '<svg class="dl-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg></button>';
  if (!open) return h + '</section>';
  var inl = DL_W && DL_W.d === iso && !dlPhone();
  return h + '<div class="dl-body"><div class="dl-grid"><div class="dl-blk">' + dlTimeline(D) + '</div><div class="dl-blk">' + dlWork(D) + '</div>' +
    (inl ? '<div class="dl-blk dl-wide">' + dlWriter(true) + '</div>' : (D.rv ? '<div class="dl-blk">' + dlReview(D) + '</div>' : '') + '<div class="dl-blk">' + dlThanks(D) + '</div>') + '</div></div></section>';
}
function dlPage() {
  deskInit(); if (deskSt === 'loading' || deskSt === 'err') return deskWait('Daily log', '📝', 'Daily log');
  dlAutoSync();
  var h = '<header class="ph dl-ph"><div class="head"><h1 class="title"><span class="emo" aria-hidden="true">📝</span><span class="dl-tt">Daily log<small>每日紀錄</small></span></h1>' +
    '<div class="wl-btns"><button type="button" class="btn primary" data-dlw="' + isoD(hmRvDay()) + '">🌙 寫今天</button></div></div></header>';
  var dates = dlDates(), lastW = '', thisW = wlWeekKey(isoD(TODAY)), n = 0, fake = dates.map(function (d) { return {d: d}; });
  dates.forEach(function (iso) {
    var wk = wlWeekKey(iso);
    if (wk !== lastW) {
      if (lastW) h += '</div></div></div>';
      lastW = wk; n = 0;
      var e = addDays(parseD(wk), 6), inW = dates.filter(function (x) { return wlWeekKey(x) === wk; }),
        nr = inW.filter(function (x) { var w = WL.filter(function (y) { return y.d === x; })[0]; return w && w.items.some(function (i) { return i.s === '復盤' && !i.hide; }); }).length;
      var op = wkIsOpen(wk, fake);
      h += '<div class="wkf' + (op ? ' open' : '') + '" data-wkb="' + wk + '"><button type="button" class="wweek wkf-btn" data-wkt="' + wk + '" aria-expanded="' + op + '"><b>' +
        (wk === thisW ? '這週 ' : wk === isoD(addDays(parseD(thisW), -7)) ? '上週 ' : '') + md(parseD(wk)) + '–' + md(e) + '</b><span>' + (nr ? '寫了 ' + nr + ' 天' : '') + '</span>' +
        '<svg class="wkf-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg></button><div class="wkf-panel"><div class="wkf-in">';
    }
    h += dlDayHTML(iso, n++);
  });
  if (lastW) h += '</div></div></div>';
  if (!dates.length) h += '<p class="note">還沒有寫過復盤。按右上的「🌙 寫今天」，寫好那天就會出現在這裡。</p>';
  return h + '<p class="note">時間軸自己來：📅 行事曆　✉️ 寄出的信　☑️ 待辦打勾　📦 包裹　🔖 待閱讀。以前沒有時間的放在「整天」。工作日誌的那一行點一下可以改。</p>';
}
PAGES.worklog = dlPage;

/* refresh the timeline from calendar and sent mail when the page opens (at most every 10 minutes) */
function dlAutoSync() {
  if (deskSt !== 'ok' || Date.now() - DL_SYNC < 6e5) return;
  DL_SYNC = Date.now();
  var y = TODAY.getFullYear(), m = TODAY.getMonth() + 1;
  if (typeof calCache !== 'undefined' && hasGas() && !calCache[y + '-' + m]) calLoadYM(y, m);
  var before = wlFlat().length;
  setTimeout(function () { deskCall('compileWorklog', 3, function () { var k = wlFlat().length - before; if (k > 0) toast('🕒 時間軸多了 ' + k + ' 筆', false); }); }, 50);
}

/* the writer: one sheet on the phone, inside the day on a computer */
function dlOpenW(iso) {
  var w = WL.filter(function (x) { return x.d === iso; })[0], rv = null, gr = [];
  if (w) w.items.forEach(function (x) { if (x.hide) return; if (x.s === '復盤' && !rv) rv = x; if (x.s === '感恩') gr.push(x.t); });
  var p = rv ? dlMood(rv.t) : {m: '', rest: ''};
  DL_W = {d: iso, feel: DL_MOODS.indexOf(p.m) >= 0 ? p.m : (p.m || ''), note: p.rest.trim() === '收工 ✓' ? '' : p.rest, gr: [gr[0] || '', gr[1] || '', gr[2] || '']};
  DL_OPEN[iso] = true;
  render();
  setTimeout(function () { var f = document.querySelector('.dl-wf textarea'); if (f && !dlPhone()) { f.closest('.dl-day').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'start'}); } }, 30);
}
function dlSaveW() {
  var w = DL_W; if (!w) return;
  var note = String(w.note || '').trim(), gr = w.gr.map(function (g) { return String(g || '').trim(); }).filter(Boolean);
  var day = hmDay(w.d), rv = day.items.filter(function (x) { return x.s === '復盤' && !x.hide; })[0];
  var txt = ((w.feel ? w.feel + ' ' : '') + note).trim();
  if (rv) { if (txt) { rv.t = txt; rv.edited = true; } else if (!gr.length) { if (rv.key) rv.hide = true; else day.items.splice(day.items.indexOf(rv), 1); } }
  else if (txt || gr.length) day.items.push({s: '復盤', t: txt || '收工 ✓', src: 'me', key: '', edited: true, hide: false, tm: ''});
  var old = day.items.filter(function (x) { return x.s === '感恩' && !x.hide; });
  gr.forEach(function (g, i) { if (old[i]) { old[i].t = g; old[i].edited = true; } else day.items.push({s: '感恩', t: g, src: 'me', key: '', edited: true, hide: false, tm: ''}); });
  old.slice(gr.length).forEach(function (x) { if (x.key) x.hide = true; else day.items.splice(day.items.indexOf(x), 1); });
  DL_W = null; deskSave(); toast('🌙 記好了', false); render();
}
function dlSheetSync() {
  var el = document.getElementById('dlSheet');
  var want = DL_W && dlPhone() && curPage === 'worklog';
  if (!want) { if (el) el.remove(); document.documentElement.classList.remove('dl-lock'); return; }
  if (!el) { el = document.createElement('div'); el.id = 'dlSheet'; el.className = 'dl-sheetwrap'; document.body.appendChild(el); }
  var keep = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id || document.activeElement.dataset.dlgr : null;
  el.innerHTML = '<div class="dl-scrim" data-dlwx></div><div class="dl-sheet" role="dialog" aria-modal="true" aria-label="寫今天">' + dlWriter(false) + '</div>';
  document.documentElement.classList.add('dl-lock');
  if (keep != null) { var f = el.querySelector('#' + keep) || el.querySelector('[data-dlgr="' + keep + '"]'); if (f) f.focus(); }
}
var _dlRender = render; render = function () { dlStamp(); var o = _dlRender.apply(this, arguments); dlSheetSync(); return o; };

document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-dlday],[data-dlw],[data-dlwx],[data-dlwok],[data-dlfeel],[data-dladd],[data-dladdx],[data-dladdok]'); if (!t) return;
  var d = t.dataset;
  if (d.dlday) {
    var hadW = DL_W && DL_W.d === d.dlday;
    DL_OPEN[d.dlday] = !DL_OPEN[d.dlday]; if (!DL_OPEN[d.dlday] && hadW) DL_W = null;
    // 12/7 swap only this day: a full render() rebuilt the page and replayed the week's open animation (the whole page jumped)
    var sec = t.closest('.dl-day');
    if (sec && !hadW) { var tmp = document.createElement('div'); tmp.innerHTML = dlDayHTML(d.dlday, +sec.style.getPropertyValue('--i') || 0); var nw = tmp.firstChild; sec.replaceWith(nw); var nb = nw.querySelector('[data-dlday]'); if (nb) nb.focus({preventScroll: true}); }
    else render();
    return;
  }
  if (d.dlw) { dlOpenW(d.dlw); return; }
  if (d.dlwx != null) { DL_W = null; render(); return; }
  if (d.dlwok != null) { dlSaveW(); return; }
  if (d.dlfeel) { DL_W.feel = DL_W.feel === d.dlfeel ? '' : d.dlfeel; document.querySelectorAll('[data-dlfeel]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dlfeel === DL_W.feel)); }); return; }
  if (d.dladd) { DL_ADD = d.dladd; render(); var f = document.getElementById('dlAddIn'); if (f) f.focus(); return; }
  if (d.dladdx != null) { DL_ADD = null; render(); return; }
  if (d.dladdok != null) { dlAddSave(); return; }
});
function dlAddSave() {
  var f = document.getElementById('dlAddIn'), v = f ? f.value.trim() : '';
  if (!v) { if (f) f.focus(); return; }
  var iso = DL_ADD, day = hmDay(iso);
  day.items.push({s: '紀錄', t: v, src: 'me', key: '', edited: true, hide: false, tm: iso === isoD(TODAY) ? dlNow() : ''});
  DL_ADD = null; deskSave(); toast('記好了' + (iso === isoD(TODAY) ? '：' + dlNow() : ''), false); render();
}
document.addEventListener('input', function (e) {
  if (!DL_W) return;
  if (e.target.id === 'dlNote') DL_W.note = e.target.value;
  else if (e.target.dataset && e.target.dataset.dlgr != null) DL_W.gr[+e.target.dataset.dlgr] = e.target.value;
});
document.addEventListener('keydown', function (e) {
  if (e.isComposing) return;
  if (e.key === 'Enter' && e.target.id === 'dlAddIn') { e.preventDefault(); dlAddSave(); }
  else if (e.key === 'Escape' && DL_W) { DL_W = null; render(); }
});

/* the page is called Daily log everywhere it is named */
(function () {
  NAV1.forEach(function (n) { if (n[0] === 'worklog') n[1] = 'Daily log'; });
  document.querySelectorAll('.tabbar a[data-p="worklog"]').forEach(function (a) { a.setAttribute('aria-label', 'Daily log'); });
  document.querySelectorAll('.nav-item[data-p="worklog"] .nav-t').forEach(function (s) { s.innerHTML = 'Daily log <small class="dl-navs">每日紀錄</small>'; });
})();

/* ---------- 12/10 Daily log: the writer can change its day (she forgot yesterday and 寫今天 only gave Thursday) ----------
   - the writer's title is the date 「🌙 12/10 週四 ▾」: tap = the phone's own calendar picker (her ask 18:41: 「為什麼不用這樣可以選的」); no 寫今天／補寫 wording; never after today
   - switching to a day that already has a 復盤／感恩 loads what she wrote that day; switching to an empty day keeps what she has typed */
var _dlWriter0 = dlWriter;
dlWriter = function (inline) {
  var w = DL_W, h = _dlWriter0(inline), tk = isoD(TODAY);
  var lb = '<label class="dl-wdc dl-wdo">🌙 ' + md(parseD(w.d)) + ' 週' + wd(w.d) + '<span class="dl-wdv" aria-hidden="true">▾</span>' +
    '<input type="date" data-dlwdi value="' + w.d + '" max="' + tk + '" aria-label="寫哪一天（點一下選日期）"></label>';
  /* the date itself is the title: no 寫今天／補寫 wording (her ask: 「為什麼要寫補寫 直接選日期不行嗎」) */
  return h.replace(/(<div class="dl-wh">)<b>[^<]*<\/b><span>[^<]*<\/span>/, '$1' + lb + '<span class="dl-wsp"></span>');
};
function dlWHas(iso) { var w = WL.filter(function (x) { return x.d === iso; })[0]; return !!(w && w.items.some(function (x) { return !x.hide && (x.s === '復盤' || x.s === '感恩'); })); }
function dlWTo(iso) {
  var tk = isoD(TODAY); if (!iso || !DL_W || iso > tk || iso === DL_W.d) return;
  var was = DL_W, from = was.d, typed = {feel: was.feel, note: (document.getElementById('dlNote') || {}).value || was.note, gr: was.gr.slice()};
  if (!dlPhone()) DL_OPEN[from] = false;
  if (dlWHas(iso)) { var back = {d: from, feel: typed.feel, note: typed.note, gr: typed.gr, src: was.src || ''}, hadText = !!(typed.feel || String(typed.note).trim() || typed.gr.some(function (g) { return String(g || '').trim(); }));
    dlOpenW(iso); if (hadText) dlWToast(md(parseD(iso)) + ' 寫過了，帶出那天的內容', back); return; }
  DL_W = {d: iso, feel: typed.feel, note: typed.note, gr: typed.gr, src: was.src || ''}; DL_OPEN[iso] = true; render();
  setTimeout(function () { var f = document.querySelector('.dl-wf'); if (f && !dlPhone()) f.closest('.dl-day').scrollIntoView({behavior: 'auto', block: 'start'}); }, 30);
}
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-dlwset],.dl-wdo'); if (!b || !DL_W) return;
  if (b.classList.contains('dl-wdo')) { var i = b.querySelector('input'); if (i && i.showPicker && e.target !== i) { try { i.showPicker(); e.preventDefault(); } catch (x) {} } return; }
  dlWTo(b.dataset.dlwset);
});
document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-dlwdi]')) dlWTo(e.target.value); });
/* undo for 'that day was already written': puts back the day and what she had typed */
var dlWBack = null;
function dlWToast(msg, back) { dlWBack = back; toast(msg, false, '<button type="button" data-dlwback>復原</button>'); }
document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('[data-dlwback]')) || !dlWBack) return;
  var b = dlWBack; dlWBack = null; if (typeof toastEl !== 'undefined' && toastEl) toastEl.hidden = true;
  if (DL_W && !dlPhone()) DL_OPEN[DL_W.d] = false; DL_W = b; DL_OPEN[b.d] = true; render(); });

/* 12/11 bug she hit: a Wednesday entry saved on Thursday, she opened Thursday, picked Wednesday, saved, and Thursday still had it.
   The writer now remembers the day its text came from (src). Saving on another day MOVES it: the old day's 復盤／感恩 are removed,
   toast says 從 M/D 移到 M/D with 復原. The writer also gets 🗑 (empty this day, with 復原); 「✎ 改」 on a day is just ✎. */
function dlDayIt(iso) { var w = WL.filter(function (x) { return x.d === iso; })[0]; return w ? w.items : null; }
function dlClearDay(iso) { var it = dlDayIt(iso); if (!it) return; for (var i = it.length - 1; i >= 0; i--) { var x = it[i]; if (x.hide || (x.s !== '復盤' && x.s !== '感恩')) continue; if (x.key) x.hide = true; else it.splice(i, 1); } }
function dlMD(iso) { return md(parseD(iso)) + ' 週' + wd(iso); }
var dlUndoSnap = null;
function dlUndoToast(msg, snap) { dlUndoSnap = snap; toast(msg, false, '<button type="button" data-dlundo>復原</button>'); }
document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('[data-dlundo]')) || !dlUndoSnap) return;
  WL = JSON.parse(dlUndoSnap); dlUndoSnap = null; if (typeof toastEl !== 'undefined' && toastEl) toastEl.hidden = true; DL_W = null; deskSave(); render(); toast('已復原', false); });
var _dlOpenW1 = dlOpenW;
dlOpenW = function (iso) { _dlOpenW1(iso); if (DL_W) { DL_W.src = dlWHas(iso) ? iso : ''; if (DL_W.src) render(); } };
var _dlSaveW1 = dlSaveW;
dlSaveW = function () {
  var w = DL_W; if (!w) return;
  var to = w.d, from = w.src && w.src !== to ? w.src : '', snap = JSON.stringify(WL);
  _dlSaveW1();
  if (from) { dlClearDay(from); deskSave(); render(); dlUndoToast('🌙 從 ' + dlMD(from) + ' 移到 ' + dlMD(to), snap); }
  else toast('🌙 記在 ' + dlMD(to), false);
};
var _dlWriter1 = dlWriter;
dlWriter = function (inline) {
  var h = _dlWriter1(inline), w = DL_W;
  if (!w || !w.src) return h;
  return h.replace('<span class="dl-wsp"></span>', '<span class="dl-wsp"></span><button type="button" class="dl-wdel" data-dlwdel aria-label="刪掉 ' + dlMD(w.src) + ' 的復盤和感恩" title="刪掉這天">🗑</button>');
};
document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('[data-dlwdel]')) || !DL_W || !DL_W.src) return;
  e.stopPropagation(); var iso = DL_W.src, snap = JSON.stringify(WL); dlClearDay(iso); DL_W = null; deskSave(); render(); dlUndoToast('🗑 刪掉了 ' + dlMD(iso) + ' 的日記', snap); }, true);
var _dlReview1 = dlReview;
dlReview = function (D) { return _dlReview1(D).replace('>✎ 改</button>', ' aria-label="改 ' + md(parseD(D.d)) + ' 的日記" title="改">✎</button>'); };

/* 12/11 data safety: a page that was opened earlier (other device / old tab) must never overwrite newer data.
   Every save: read the sheet first, merge only what THIS page changed since it loaded (3-way: base / mine / sheet),
   then save the merged rows. The page also reloads the sheet when it comes back to the front. */
var dsBase = null, dsBusy = 0, dsAgain = 0;
function dsCopy(x) { return JSON.parse(JSON.stringify(x)) }
function dsWlRows(rows) { /* same shape as wlFlat(), so base / mine / sheet compare equal when unchanged */
  var out = []; wlGroup(dsCopy(rows || [])).forEach(function (day) { day.items.forEach(function (x) { if (!x.t && !x.key) return;
    out.push({d: day.d, s: x.s, t: x.t, src: x.src, key: x.key || '', edited: !!x.edited, hide: !!x.hide}) }) }); return out }
function dsDays(rows) { var by = {}, order = []; rows.forEach(function (r) { if (!by[r.d]) { by[r.d] = {d: r.d, rows: []}; order.push(r.d) } by[r.d].rows.push(r) });
  return order.map(function (d) { return by[d] }) }
/* compare a row only on the columns the sheet has, so fields the page adds on screen do not count as an edit */
function dsSame(a, b) { if (!a || !b) return false; var ks = Object.keys(b); for (var i = 0; i < ks.length; i++) { var k = ks[i];
  if (JSON.stringify(a[k] === undefined ? '' : a[k]) !== JSON.stringify(b[k] === undefined ? '' : b[k])) return false } return true }
function dsMerge(base, mine, srv, key) {
  var B = {}, M = {}, out = [], done = {};
  (base || []).forEach(function (x) { B[key(x)] = x }); mine.forEach(function (x) { M[key(x)] = x });
  srv.forEach(function (x) { var k = key(x); done[k] = 1;
    if (k in M) out.push(B[k] && dsSame(M[k], B[k]) ? x : M[k]);       /* I did not touch it → sheet's copy; I edited it → mine */
    else if (B[k]) { if (!dsSame(x, B[k])) out.push(x) }                /* I deleted it; keep only if someone else changed it since */
    else out.push(x) });                                                /* new from another device / the mail scan */
  mine.forEach(function (x) { var k = key(x); if (done[k]) return;
    if (!B[k] || !dsSame(x, B[k])) out.push(x) });                       /* new here, or edited here after another device deleted it */
  return out }
/* projects ride in the reads table as「_pj:」rows (see pj.js): split them off so 待閱讀 never shows them */
/* 12/11 deleted to-dos kept coming back (an older open page / the mail scan writes its copy back): every delete leaves a
   「_del:<id>」row (date in 備註) in the same reads table; every page drops those to-dos on load and on save, for 30 days.
   Putting a to-do back (復原) on this page removes its record. */
function dsIsDel(x) { return x && String(x.id).indexOf('_del:') === 0 }
function dsSplit(reads) { var rd = [], pj = [], del = []; (reads || []).forEach(function (x) { (dsIsDel(x) ? del : typeof pjIsRow === 'function' && pjIsRow(x) ? pj : rd).push(x) }); return {rd: rd, pj: pj, del: del} }
function dsDelIds(rows) { var o = {}; rows.forEach(function (x) { o[String(x.id).slice(5)] = 1 }); return o }
function dsNoDel(todos, del) { var g = dsDelIds(del); return (todos || []).filter(function (t) { return !g[t.id] }) }
function dsSnapBase(r) { var sp = dsSplit(r.reads); dsBase = {todos: dsCopy(dsNoDel(r.todos, sp.del)), wl: dsWlRows(r.worklog), reads: r.reads ? dsCopy(sp.rd) : null, pj: dsCopy(sp.pj), del: dsCopy(sp.del)} }
var _dsGot = deskGot; deskGot = function (r) { dsSnapBase(r); var sp = dsSplit(r.reads), r2 = {};
  for (var k in r) r2[k] = r[k]; if (r.reads) r2.reads = sp.rd; r2.todos = dsNoDel(r.todos, sp.del); _dsGot(r2);
  if (r2.todos.length !== (r.todos || []).length) deskSave();   /* something wrote a deleted to-do back: clean the sheet again */
  if (typeof pjFromDesk !== 'function') return;
  if (r.reads) pjFromDesk(sp.pj); else if (pjSt === 'desk') { pjSt = 'local'; pjErr = 'OLD'; if (current() === 'projects') pjRender() } };
function dsTyping() { var a = document.activeElement; return !!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) }
function dsRun() {
  if (dsBusy) { dsAgain = 1; return } dsBusy = 1; var pjr = typeof pjRev !== 'undefined' ? pjRev : 0;
  var fail = function (e) { dsBusy = 0; var m = String(e && e.message || e), w = m.indexOf('⚠'); toast(w >= 0 ? m.slice(w) : '沒存到試算表：' + m) };
  google.script.run.withSuccessHandler(function (r) {
    if (!r || !Array.isArray(r.todos) || !Array.isArray(r.worklog)) { fail('⚠ 讀不到試算表，這次沒有存，請重新整理再試'); return }
    var b = dsBase || {todos: [], wl: [], reads: null};
    var sv = dsSplit(r.reads), canDel = !rdOld && !!r.reads, bIds = {}, tIds = {}, D = [], today = new Date().toISOString().slice(0, 10), old = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    b.todos.forEach(function (x) { bIds[x.id] = 1 }); TD.forEach(function (x) { tIds[x.id] = 1 });
    if (canDel) { var dh = {};
      sv.del.forEach(function (x) { var id = String(x.id).slice(5); if (tIds[id] && !bIds[id]) return; if (String(x.note || '') < old) return; dh[id] = 1; D.push(x) });   /* re-added here → drop the record */
      b.todos.forEach(function (x) { if (!tIds[x.id] && !dh[x.id]) { dh[x.id] = 1; D.push({id: '_del:' + x.id, t: '🗑 ' + String(x.t || '').slice(0, 40) + '（工作台的刪除紀錄，請勿刪改）', url: '', site: '', cat: '', note: today, added: '', read: '', desc: '', at: ''}) } }) }
    var T = dsMerge(b.todos, TD, dsNoDel(r.todos || [], D), function (x) { return x.id }); T = dsNoDel(T, D);
    var mineW = dsDays(wlFlat()), srvW = dsDays(dsWlRows(r.worklog)), baseW = dsDays(b.wl);
    var W = []; dsMerge(baseW, mineW, srvW, function (x) { return x.d }).forEach(function (day) { W = W.concat(day.rows) });
    var R = !rdOld && r.reads ? dsMerge(b.reads || [], RD, sv.rd, function (x) { return x.id }) : null;
    var pjOn = typeof pjSt !== 'undefined' && pjSt === 'desk', P = R ? (pjOn ? dsMerge(b.pj || [], pjDeskMine(), sv.pj, function (x) { return x.id }) : sv.pj) : null;
    var seen = {}; [b.todos, TD, r.todos || [], T].forEach(function (a) { a.forEach(function (x) { seen[x.id] = 1 }) });
    var o = {todos: T, worklog: W, seen: Object.keys(seen)}; if (R) o.reads = R.concat(P, D);
    google.script.run.withSuccessHandler(function () {
      dsBusy = 0; var nr = {todos: T, mails: r.mails, worklog: W, reads: R || RD, meta: r.meta};
      if (P) { if (pjOn && pjRev === pjr) { pjDirty = 0; pjFromDesk(P, true) } dsSnapBase({todos: T, worklog: W, reads: R.concat(P, D)}) }
      var changed = JSON.stringify(T) !== JSON.stringify(TD) || JSON.stringify(W) !== JSON.stringify(wlFlat()) || (R && JSON.stringify(R) !== JSON.stringify(RD));
      if (!P) dsSnapBase(nr);
      if (changed && !dsTyping()) { TD = T; WL = wlGroup(W); if (R) RD = R; MAILS = r.mails || MAILS; try { localStorage.setItem('wd_desk', JSON.stringify(nr)) } catch (e) {} render() }
      if (dsAgain) { dsAgain = 0; dsRun() }
    }).withFailureHandler(fail).saveDesk(JSON.stringify(o));
  }).withFailureHandler(fail).getDesk();
}
deskSave = function () { if (deskSt !== 'ok') return; clearTimeout(deskT); if (typeof dxSeen === 'function') dxSeen(); deskT = setTimeout(dsRun, 500) };
/* coming back to the page (switching app / tab / device wake) → read the sheet again */
function dsReload() { if (deskSt !== 'ok' || dsBusy || dsTyping() || document.visibilityState !== 'visible') return;
  google.script.run.withSuccessHandler(function (r) { if (r && Array.isArray(r.todos) && Array.isArray(r.worklog) && !dsBusy && !dsTyping()) deskGot(r) }).getDesk() }
document.addEventListener('visibilitychange', dsReload); window.addEventListener('focus', dsReload);
setInterval(dsReload, 120000);

/* ---------- 12/8 信件建議 🗑 刪除 ----------
   Her: 「待辦清單頁面的「信件建議」我看過覺得很不重要的也可以刪掉不要再顯示了，我想要有可以刪除的按鈕」
   Every mail card (new or handled) gets a 🗑 at the top right. Deleting stores state 'del' in the 信件建議 sheet
   (setMailState writes any state; the 30-minute mail check keeps a thread's stored state, so it never comes back).
   'del' cards are not drawn anywhere. The toast has 復原, which puts the card back in its old state. */
var mdU = null;
var _mdCard = mailCard;
mailCard = function (m) {
  var h = _mdCard.apply(this, arguments);
  return h.replace('<div class="mtop">', '<div class="mtop"><button type="button" class="mdel" data-mdel="' + esc(m.id) + '" aria-label="刪除這封建議" title="刪除，不再顯示">🗑</button>');
};
var _mdView = mailView;
mailView = function () {
  var all = MAILS;
  MAILS = all.filter(function (m) { return m.st !== 'del' });
  try { return _mdView.apply(this, arguments) } finally { MAILS = all }
};
var _mdToast = toast;
toast = function (msg, canUndo, extra) { if (!/^🗑 刪掉了/.test(String(msg))) mdU = null; return _mdToast(msg, canUndo, extra) };
var _mdUndo = undo;
undo = function () {
  if (!mdU) { _mdUndo(); return }
  var u = mdU; mdU = null;
  var m = MAILS.filter(function (x) { return x.id === u.id })[0];
  if (m) { m.st = u.st; if (deskSt === 'ok') deskCall('setMailState', m.id + '|' + u.st) }
  render(); toast('↩️ 復原了', false);
};
addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-mdel]'); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  var m = MAILS.filter(function (x) { return x.id === t.dataset.mdel })[0]; if (!m) return;
  var was = m.st; m.st = 'del'; if (mOpen === m.id) mOpen = null;
  if (deskSt === 'ok') deskCall('setMailState', m.id + '|del');
  render(); toast('🗑 刪掉了，這封不會再出現', true); mdU = {id: m.id, st: was};
}, true);

/* 12/9 (approved, mockup 7kJXAMXMJSh91BALuuYBMY): the 待辦 分類 menu and the 新增行程 日曆 menu become a row of buttons.
   The real <select> stays (hidden) so saving and 「＋ 新分類…」 (tcat.js) work as before; the buttons just set it. */
var SG_SEL = 'select[data-tnewcat],select[data-cf="cal"]';
function sgBuild(sel) {
  var row = sel._sgRow;
  if (!row) { row = document.createElement('div'); row.className = 'sg-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', sel.getAttribute('aria-label') || '選擇'); sel.classList.add('sg-src'); sel.after(row); sel._sgRow = row; sel.addEventListener('change', function () { sgBuild(sel) }) }
  row.innerHTML = [].map.call(sel.options, function (o) {
    var add = o.value === '__new';
    return '<button type="button" data-sgv="' + esc(o.value) + '"' + (add ? ' class="sg-add"' : ' aria-pressed="' + (o.value === sel.value) + '"') + '>' + esc(add ? '＋ 新分類' : o.textContent) + '</button>';
  }).join('');
}
function sgScan() { [].forEach.call(document.querySelectorAll(SG_SEL), function (s) { if (!s._sgRow || !s._sgRow.isConnected) { s._sgRow = null; sgBuild(s) } }) }
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-sgv]'); if (!b) return;
  var row = b.closest('.sg-row'), sel = row && row.previousElementSibling; if (!sel || !sel.matches(SG_SEL)) return;
  e.preventDefault(); e.stopPropagation();
  sel.dataset.prev = sel.value; sel.value = b.dataset.sgv;
  sel.dispatchEvent(new Event('input', {bubbles: true})); sel.dispatchEvent(new Event('change', {bubbles: true}));
}, true);
new MutationObserver(sgScan).observe(document.body, {childList: true, subtree: true});
sgScan();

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
  var L=pjLS(),add=[];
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
    sec('✅','待辦',tds.length?(tds.filter(function(t){return !t.done}).length+' / '+tds.length):'','<ul class="pj-ul">'+tds.map(function(t){return '<li class="'+(t.done?'done':'')+'"><button type="button" class="pj-box'+(t.done?' on':'')+'" data-pjtd="'+esc(t.id)+'" aria-label="'+(t.done?'改回沒做':'完成')+'：'+esc(t.t)+'"></button><span class="pj-tt">'+esc(t.t)+'</span></li>'}).join('')+'</ul>'+
      '<div class="pj-in"><input data-pjtdin placeholder="新增待辦（也會出現在待辦清單）"><button type="button" class="pj-btn" data-pjtdadd>加入</button></div>')+
    sec('🔗','連結',p.links.length||'','<ul class="pj-ul pj-files">'+p.links.map(function(l,i){return '<li><span class="pj-fi">🔗</span><a class="pj-fn" href="'+esc(l.u)+'" target="_blank" rel="noopener"><b>'+esc(l.n)+'</b><small>'+esc(pjHost(l.u))+'</small></a><button type="button" class="pj-del" data-pjldel="'+i+'" aria-label="刪除連結">✕</button></li>'}).join('')+'</ul>'+
      '<div class="pj-in pj-in2"><input data-pjln placeholder="名稱"><input data-pjlu placeholder="貼上網址" inputmode="url"><button type="button" class="pj-btn" data-pjladd>加入</button></div>')+
    sec('📁','檔案',p.files.length||'','<ul class="pj-ul pj-files">'+p.files.map(function(f,i){var ext=(String(f.n).split('.').pop()||'').toUpperCase().slice(0,4);return '<li><span class="pj-fi pj-ft">'+esc(ext||'檔')+'</span><a class="pj-fn" href="'+esc(f.u)+'" target="_blank" rel="noopener"><b>'+esc(f.n)+'</b><small>'+pjMD(f.at)+(f.sz?' · '+(f.sz>1048576?(f.sz/1048576).toFixed(1)+' MB':Math.max(1,Math.round(f.sz/1024))+' KB'):'')+'</small></a><button type="button" class="pj-del" data-pjfldel="'+i+'" aria-label="從專案移除（雲端硬碟的檔案保留）">✕</button></li>'}).join('')+'</ul>'+
      '<button type="button" class="pj-up" data-pjup'+(pjUp[id]?' disabled':'')+'>'+(pjUp[id]?'上傳中：'+esc(pjUp[id])+'…':'＋ 上傳檔案（PDF／PPT／圖片）')+'</button><p class="pj-upn">存到你的 Google 雲端硬碟「Wen\'s 工作台 · 專案檔案」，手機、電腦都打得開</p>')+
    sec('💬','訊息',p.msg.length||'','<div class="pj-in"><input data-pjmin placeholder="記一則訊息（自動記下日期時間）"><button type="button" class="pj-btn" data-pjmadd>記下</button></div><ul class="pj-msg">'+
      p.msg.map(function(m,i){return '<li><small>'+pjStamp(m.at)+'</small><button type="button" class="pj-del" data-pjmdel="'+i+'" aria-label="刪除訊息">✕</button><p>'+esc(m.t)+'</p></li>'}).join('')+'</ul>')+
    '<div class="pj-end"><button type="button" class="btn" data-pjdone>'+(p.done?'移回進行中':'✓ 標記完成')+'</button><button type="button" class="btn pj-rm" data-pjdel>刪除專案</button></div></div>'}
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

/* 12/9 (approved): remember whether she is using a keyboard, so focus rings only show for keyboard use (nb9.css) */
addEventListener('keydown', function (e) { if (e.key === 'Tab') document.documentElement.classList.add('kbd') }, true);
addEventListener('pointerdown', function () { document.documentElement.classList.remove('kbd') }, true);
/* 12/10 (approved, mockup 12/10 item 4): 心得 Board｜List switch. Board = a wall of equal square photo tiles
   (her first photo, or a faded category picture when there is none), logo + name on one row, stars below; no group
   headings (the category chips filter instead). List = the existing rows. The choice is this device's preference. */
var nlView = (function () { try { return localStorage.getItem('nlView') || 'board' } catch (e) { return 'board' } })();
var _nlHtml = notebookHTML;
notebookHTML = function () {
  var h = _nlHtml.apply(this, arguments), t = document.createElement('template'); t.innerHTML = h;
  var row = t.content.querySelector('.nl-row2'), sw = t.content.querySelector('.nl-sortw');
  if (row && sw) {
    var seg = document.createElement('div'); seg.className = 'homeseg nl-vw'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '顯示方式');
    seg.innerHTML = '<button type="button" data-nlview="board" aria-pressed="' + (nlView === 'board') + '"><span aria-hidden="true">▦</span> Board</button>' +
      '<button type="button" data-nlview="list" aria-pressed="' + (nlView === 'list') + '"><span aria-hidden="true">☰</span> List</button>';
    var vr = document.createElement('div'); vr.className = 'nl-vrow'; vr.appendChild(seg); vr.appendChild(sw); row.after(vr);
  }
  var sec = t.content.querySelector('section.nl');
  if (nlView === 'board' && sec) {
    sec.classList.add('nl-bd');
    var L = t.content.querySelectorAll('.nl-list');
    for (var k = 1; k < L.length; k++) { while (L[k].firstChild) L[0].appendChild(L[k].firstChild); L[k].parentNode.remove() }
    t.content.querySelectorAll('.nl-sec').forEach(function (x) { x.remove() });
    t.content.querySelectorAll('.nl-list>.nl-e').forEach(function (a) {
      var e = eaten[+a.dataset.review], th = a.querySelector('.nl-thumb');
      var mt = a.querySelector('.nl-meta'); if (mt && e && !a.classList.contains('nm-e')) mt.textContent = nlShop(e.b) || '';
      if (th) { th.removeAttribute('data-nlph'); th.setAttribute('tabindex', '-1'); th.setAttribute('aria-hidden', 'true') }
      else if (e) { var d = document.createElement('div'); d.className = 'nl-thumb nl-ph0'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = catIco(cat(eCat(e))); a.appendChild(d) }
    });
  }
  return t.innerHTML;
};
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-nlview]'); if (!b) return;
  e.stopPropagation(); nlView = b.dataset.nlview; try { localStorage.setItem('nlView', nlView) } catch (x) {} render();
  if (document.documentElement.classList.contains('kbd')) { var f = document.querySelector('[data-nlview="' + nlView + '"]'); if (f) f.focus() }
}, true);

/* ---------- 12/7 白天／夜晚 switch: not instant. The new colours grow out from the middle of the screen as a circle
   (about 0.5 s, gentle in/out) while the old page stays underneath.
   v2 (12/7 her: 「筆電上的黑白瀏覽模式，你也沒有從中間開始換」): the same on phone AND laptop, whatever the device says:
   - she asked for this motion herself, so the system's 「減少動態效果」 no longer turns it off;
   - a browser without View Transitions gets the same circle drawn by a plain overlay in the new page colour. ---------- */
(function () {
  if (typeof themeSet !== 'function') return;
  var _thSet = themeSet, DUR = 520, EASE = 'cubic-bezier(.45,0,.25,1)';
  function geom() { var x = innerWidth / 2, y = innerHeight / 2; return {x: x, y: y, r: Math.hypot(x, y) + 20} }
  function circ(g, r) { return 'circle(' + r + 'px at ' + g.x + 'px ' + g.y + 'px)' }
  /* no View Transitions: a full-screen layer in the new background colour grows from the middle, then the page switches under it and the layer fades */
  function overlay(t) {
    var g = geom();
    var cur = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', t);
    var bg = getComputedStyle(document.body).backgroundColor;
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.documentElement).backgroundColor;
    if (cur) document.documentElement.setAttribute('data-theme', cur); else document.documentElement.removeAttribute('data-theme');
    var o = document.createElement('div');
    o.className = 'th-ov'; o.style.background = bg; o.style.clipPath = circ(g, 0);
    document.body.appendChild(o);
    var a = o.animate ? o.animate({clipPath: [circ(g, 0), circ(g, g.r)]}, {duration: DUR, easing: EASE, fill: 'forwards'}) : null;
    function done() {
      _thSet(t);
      var f = o.animate ? o.animate({opacity: [1, 0]}, {duration: 160, fill: 'forwards'}) : null;
      if (f) f.onfinish = function () { o.remove() }; else o.remove();
    }
    if (a) a.onfinish = done; else done();
  }
  themeSet = function (t) {
    var now = typeof themeNow === 'function' ? themeNow() : document.documentElement.getAttribute('data-theme');
    if (t === now) return _thSet(t);
    if (!document.startViewTransition) return overlay(t);
    var tr = document.startViewTransition(function () { _thSet(t) });
    tr.ready.then(function () {
      var g = geom();
      document.documentElement.animate({clipPath: [circ(g, 0), circ(g, g.r)], opacity: [.55, 1]}, {duration: DUR, easing: EASE, pseudoElement: '::view-transition-new(root)'});
    }).catch(function () {});
  };
  try { window.themeSet = themeSet } catch (_) {}
  if (!(window.google && google.script)) window.__thOverlay = overlay;
})();

/* ---------- 12/7 冷凍庫：兩層合成一排 (her: 「這樣分兩層呈現的意義是什麼？」→「先以庫存和清單優先 再分地點」) ----------
   The 🥯 貝果／📋 清單 switch used to sit on its own row inside the freezer, under 台北／高雄 + ＋加入.
   Now one row, phone and laptop alike: 🥯｜📋 first, then 台北｜高雄, then ＋加入 on the right.
   The switch is moved into the column header after every render (its buttons keep their own data-fv handlers),
   shown as icons with the words kept for screen readers and as a tooltip. */
function crMove() {
  [].forEach.call(document.querySelectorAll('.board .col.st-fridge'), function (col) {
    var h = col.querySelector(':scope>.col-h'), sw = col.querySelector(':scope>.col-body>.fv-seg');
    if (!h || !sw) return;
    sw.classList.add('cr-fv');
    [].forEach.call(sw.querySelectorAll('button[data-fv]'), function (b) {
      if (b.dataset.crw) return;
      var t = b.textContent.trim(), m = /^(\S+)\s+(.+)$/.exec(t);
      if (!m) return;
      b.dataset.crw = m[2]; b.setAttribute('aria-label', m[2]); b.title = m[2];
      b.innerHTML = '<span class="e" aria-hidden="true">' + m[1] + '</span>';
    });
    var home = h.querySelector('.col-home');
    h.insertBefore(sw, home || h.querySelector('.fz-add') || null);
    // laptop: the column is narrow, so the three controls get their own line under 「🧊 冷凍庫 25」 (a zero-height break; hidden on the phone)
    if (!h.querySelector(':scope>.cr-br')) { var br = document.createElement('span'); br.className = 'cr-br'; br.setAttribute('aria-hidden', 'true'); h.insertBefore(br, sw) }
  });
}
var _crRender = render;
render = function () {
  _crRender.apply(this, arguments);
  if (current() === 'bread') { crMove(); if (typeof segGlass === 'function') segGlass() }
};

localMode();
render();
})();
