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
