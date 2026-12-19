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
  h+=tops.length?'<div class="rt-cards">'+tops.map(rtCard).join('')+'</div>':'<div class="card note">還沒有主題。先按右上角的 ＋ 新增一個（例如「穿搭」「求職」），再把連結貼進去。</div>';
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
