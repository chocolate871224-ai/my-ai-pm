# 12/1: 演出售票 becomes its own page (not tied to the calendar's ticks); 貝果到貨 leaves the calendar
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]; s = s.replace(a, b)

# --- calendar: no 貝果到貨, no 演出售票 view
rep("+\n    ckBtn('var(--hl);--tick:var(--hl-ink)','🥯 貝果到貨',!calOff.bread,'data-calck=\"bread\"');", ";")
rep("  if(!calOff.bread)Object.keys(ORDERS).forEach(function(ok){var o=ORDERS[ok];if(!liveItems(ok).length)return;put(isoD(arrivalOf(o)),{t:'🥯 '+oname(o)+' 到貨',k:'bread',all:true})});\n", "")
rep("[['week','本週'],['month','本月'],['live','🎤🎫 演出售票']]", "[['week','本週'],['month','本月']]")
rep("if(!/^(week|month|live)$/.test(calView))calView='week';", "if(!/^(week|month)$/.test(calView))calView='week';")

# --- nav + icon
rep("var NAV1=[['today','今天','i-home'],['todo','待辦清單','i-todo'],['calendar','行程日曆','i-cal'],", "var NAV1=[['today','今天','i-home'],['todo','待辦清單','i-todo'],['calendar','行程日曆','i-cal'],['live','演出售票','i-tix'],")
rep('  <symbol id="i-cal" viewBox="0 0 20 20">',
    '  <symbol id="i-tix" viewBox="0 0 20 20"><path d="M3.5 6.5h13v2.2a1.8 1.8 0 0 0 0 3.6v2.2h-13v-2.2a1.8 1.8 0 0 0 0-3.6z"/><path d="M12 6.5v8" stroke-dasharray="1.6 1.6"/></symbol>\n  <symbol id="i-cal" viewBox="0 0 20 20">')
rep("calCache[k]=r;if(current()==='calendar'||current()==='today')render()})",
    "calCache[k]=r;if(current()==='calendar'||current()==='today'||current()==='live')render()})")

# --- the page
rep("function calSave(){", r"""/* ---------- 🎤🎫 演出售票: its own page. Shows every LIVE王 event whatever is ticked in 行程日曆. ---------- */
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
function calSave(){""")
rep(" calendar:calPage,", " calendar:calPage,\n live:livePage,")

# CSS: live items in the week layout
rep(".lvlegend{display:flex;", """.wev.lvw{display:block;text-decoration:none;color:var(--ink);border-left:3px solid var(--lc)}
.wev.lvw.tix{--lc:#3f9e5e;background:color-mix(in srgb,#3f9e5e 14%,var(--sheet))}
.wev.lvw.show{--lc:#4f7fe0;background:color-mix(in srgb,#4f7fe0 14%,var(--sheet))}
a.wev.lvw:hover{filter:brightness(.97)}
.wkd.lvd{cursor:default}.wkd.lvd:hover{background:transparent}
.lvlegend{display:flex;""")
open(p, 'w', encoding='utf-8').write(s)
print('patched')
