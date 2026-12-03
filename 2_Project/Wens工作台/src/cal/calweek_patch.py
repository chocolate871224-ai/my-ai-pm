# 12/1: 行程日曆 本週／本月／演出售票, right column = one week, sticky with fixed header
import sys
p=sys.argv[1];s=open(p,encoding='utf-8').read()
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70];s=s.replace(a,b)

rep("var calOff={},gigTab='tix',gigPick='',gigData=null,gigBusy=false,gigErr='';",
"var calOff={},gigTab='tix',gigPick='',gigData=null,gigBusy=false,gigErr='',calView='week';\n"
"function wkStart(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return addDays(x,-x.getDay())}\n"
"var calWk=wkStart(TODAY);")
rep("gigTab=localStorage.getItem('wens.gigTab')||'tix'}catch(_){}",
"gigTab=localStorage.getItem('wens.gigTab')||'tix';calView=localStorage.getItem('wens.calView')||'week'}catch(_){}\nif(!/^(week|month|live)$/.test(calView))calView='week';")
rep("localStorage.setItem('wens.gigTab',gigTab)}catch(_){}}",
"localStorage.setItem('wens.gigTab',gigTab);localStorage.setItem('wens.calView',calView)}catch(_){}}")

# loader for any month
rep("function calLoad(force){var k=calKey();",
"function calLoadYM(y,m){var k=y+'-'+m;if(!hasGas()||calBusy[k]||calCache[k])return;calBusy[k]=1;\n"
"  google.script.run.withSuccessHandler(function(r){calBusy[k]=0;calCache[k]=r;if(current()==='calendar')render()})\n"
"    .withFailureHandler(function(){calBusy[k]=0}).getEvents(y,m)}\n"
"function calLoad(force){var k=calKey();")

cut("function gigPanel(cals){","function hasGas(){",r"""/* right column: one week of 演出／售票 (the week you are looking at; in 本月／演出售票 the real this week).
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
  if(tabCal&&calOff[tabCal.id])return h+'<div class="gempty">'+(gigTab==='tix'?'🎫 售票':'🎤 演出')+'目前關著，在圖例勾起來就會出現。</div></div></aside>';
  var seen={},list=(src.events||[]).filter(function(e){var c=byK[e.k],d=e.s.slice(0,10),k=e.t+'|'+e.s;if(!c||liveOf(c)!==gigTab||calOff[c.id]||seen[k])return false;
    var ok=gigPick?d===gigPick:(d>=from&&d<to);if(ok)seen[k]=1;return ok}).sort(function(a,b){return a.s<b.s?-1:1});
  if(!list.length)return h+'<div class="gempty">'+(gigPick?'這天沒有':thisWk?'這週接下來沒有':'這週沒有')+(gigTab==='tix'?'開賣':'演出')+'</div></div></aside>';
  var goSvg='<svg viewBox="0 0 12 12"><path d="M4 2h6v6M10 2L3 9"/></svg>';
  list.forEach(function(e){var d=parseD(e.s.slice(0,10)),n=Math.round((d-parseD(tk))/864e5),cls=n<=1?'hot':n<=3?'soon':'far';
    var when=n<0?'已過':n===0?'今天':n===1?'明天':n+' 天後',v=(e.all?'':e.s.slice(11,16))+(e.loc&&!/^https?:/i.test(e.loc)?(e.all?'':' · ')+e.loc:'');
    var inner='<div class="gdt"><b>'+d.getDate()+'</b><small>週'+'日一二三四五六'[d.getDay()]+'</small></div><div style="min-width:0"><div class="gnm" title="'+esc(e.t)+'">'+esc(e.t)+'</div><div class="gsub"><span class="gcd '+cls+'">'+when+(gigTab==='tix'&&n>=0?'開賣':'')+'</span>'+(v?'<span class="gv">'+esc(v)+'</span>':'')+'</div></div>';
    h+=e.url?'<a class="grow2" href="'+esc(e.url)+'" target="_blank" rel="noopener">'+inner+'<span class="ggo">'+(gigTab==='tix'?'購票':'詳情')+goSvg+'</span></a>':'<div class="grow2">'+inner+'<span></span></div>'});
  return h+'</div></aside>'}
""")

# calPage: header + view switch + week / live views
rep("""function calPage(){
  var gas=hasGas(),k=calKey(),data=gas?calCache[k]:calSample();""",
"""function calPage(){
  if(calView==='week'){calY=calWk.getFullYear();calM=calWk.getMonth()+1}
  var gas=hasGas(),k=calKey(),data=gas?calCache[k]:calSample();""")
a=s.index("  h+='<div class=\"sec-head\"><h2>'+calY+' 年 '+calM+' 月</h2>")
b=s.index("\n",a)
s=s[:a]+r"""  var wkE=addDays(calWk,6),thisY=TODAY.getFullYear(),
    ttl=calView==='week'?(calWk.getFullYear()!==thisY?calWk.getFullYear()+' 年 ':'')+(calWk.getMonth()+1)+'/'+calWk.getDate()+' – '+(wkE.getMonth()+1)+'/'+wkE.getDate():calY+' 年 '+calM+' 月',
    unit=calView==='week'?'週':'個月';
  h+='<div class="sec-head calhead"><h2>'+ttl+'</h2><div class="calv" role="group" aria-label="看哪種">'+[['week','本週'],['month','本月'],['live','🎤🎫 演出售票']].map(function(v){return '<button type="button" data-calview="'+v[0]+'" aria-pressed="'+(calView===v[0])+'">'+v[1]+'</button>'}).join('')+'</div>'+
    '<div style="display:flex;gap:6px"><button class="btn sm" type="button" data-calnav="-1" aria-label="上一'+unit+'">‹</button><button class="btn sm" type="button" data-calnav="0">今天</button><button class="btn sm" type="button" data-calnav="1" aria-label="下一'+unit+'">›</button></div></div>';"""+s[b:]
rep("  h+=calLegend(cals);\n","  if(calView!=='live')h+=calLegend(cals);\n")
# collect live events per day too
rep("    if(c&&liveOf(c)){var L=liveOf(c);(liveDay[sd]=liveDay[sd]||{})[L]=1;return}",
    "    if(c&&liveOf(c)){var L=liveOf(c);(liveDay[sd]=liveDay[sd]||{})[L]=1;(liveEv[sd]=liveEv[sd]||[]).push({e:e,L:L});return}")
rep("  var liveDay={};\n","  var liveDay={},liveEv={};\n")
# week + live renderers before the month grid
rep("  var first=new Date(calY,calM-1,1),start=addDays(first,-first.getDay())",
r"""  var tail='<p class="note">點任一天可以直接在那天新增行程。</p></div>'+gigPanel(cals)+'</div></div>';
  function evSort(a,b){return (b.all?1:0)-(a.all?1:0)||(a.s<b.s?-1:1)}
  function cleanLoc(l){return l&&!/^https?:/i.test(l)?l:''}
  if(calView==='week'){var tk0=isoD(TODAY);h+='<div class="wk">';
    for(var wi=0;wi<7;wi++){var wd=addDays(calWk,wi),wk=isoD(wd),wl=(byDay[wk]||[]).slice().sort(evSort),lv=(liveEv[wk]||[]),seenL={};
      h+='<div class="wkd'+(wk===tk0?' today':'')+(wk<tk0?' past':'')+'" data-calday="'+wk+'" title="點一下在這天新增行程"><div class="wkh"><small>週'+'日一二三四五六'[wd.getDay()]+'</small><b>'+wd.getDate()+'</b></div><div class="wke">'+
        wl.map(function(e){var lc=cleanLoc(e.loc);return '<div class="wev '+(e.k==='bread'?'bread':/^x/.test(e.k)?'k-x':'k-'+e.k)+'"'+(/^x/.test(e.k)?' style="--cc:'+esc(ccol[e.k]||'#9aa59e')+'"':'')+'>'+(e.k==='holiday'||e.k==='bread'?'':'<span class="tm">'+(e.all?'整天':e.s.slice(11,16)+(e.e&&e.e.slice(0,10)===wk?'–'+e.e.slice(11,16):''))+'</span>')+'<span class="nm">'+esc(e.t)+'</span>'+(lc?'<span class="lc">'+esc(lc)+'</span>':'')+'</div>'}).join('')+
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
  var first=new Date(calY,calM-1,1),start=addDays(first,-first.getDay())""")

# nav: week moves by 7 days
rep("}else if(cn==='0'){calY=TODAY.getFullYear();calM=TODAY.getMonth()+1}else{calM+=+cn;",
    "}else if(cn==='0'){calY=TODAY.getFullYear();calM=TODAY.getMonth()+1;calWk=wkStart(TODAY)}else if(calView==='week'){calWk=addDays(calWk,7*cn);gigPick=''}else{calM+=+cn;")
rep("  if(t=e.target.closest('[data-gigtab]')){",
    "  if(t=e.target.closest('[data-calview]')){var nv=t.dataset.calview;if(nv!==calView){if(nv==='week'){var f1=new Date(calY,calM-1,1);calWk=(calY===TODAY.getFullYear()&&calM===TODAY.getMonth()+1)?wkStart(TODAY):wkStart(f1)}else if(calView==='week'){calY=calWk.getFullYear();calM=calWk.getMonth()+1}calView=nv;gigPick='';calKeep();render()}return}\n  if(t=e.target.closest('[data-gigtab]')){")
# week: tapping a 🎤🎫 line filters right column (stop it from opening the add form) — data-gigday handler already runs before data-calday

# CSS
rep(".gigs{padding:16px 18px;min-width:0}",
r""".gigs{padding:0;min-width:0;display:flex;flex-direction:column;overflow:hidden}
.gigs .gh{padding:16px 18px 10px;border-bottom:1px solid var(--line)}
.gigs .gh h2 small{font-size:12px;font-weight:400;color:var(--muted);margin-left:6px}
.gigs .gl{padding:4px 18px 12px;min-height:0;overflow-y:auto;overscroll-behavior:contain}
@container (min-width:960px){.gigs{position:sticky;top:16px;max-height:calc(100vh - 120px)}}
/* 12/1 view switch + 本週 + 演出售票 */
.calhead{flex-wrap:wrap;gap:10px}
.calhead h2{font-variant-numeric:tabular-nums}
.calv{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:var(--nav-hover);margin-left:auto;max-width:100%}
.calv button{height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);font:inherit;font-size:13px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;white-space:nowrap}
.calv button[aria-pressed="true"]{background:var(--sheet);color:var(--ink);font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--line);border-radius:10px;overflow:hidden}
.wkd{border-left:1px solid var(--line);min-height:260px;min-width:0;display:flex;flex-direction:column;cursor:pointer;transition:background-color .12s}
.wkd:first-child{border-left:0}
.wkd:hover{background:var(--nav-hover)}
.wkh{height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:var(--bg);border-bottom:1px solid var(--line);flex:none}
.wkh small{font-size:11px;line-height:1;color:var(--muted)}
.wkh b{font-size:15px;line-height:1;font-variant-numeric:tabular-nums}
.wkd.today .wkh b{width:26px;height:26px;border-radius:50%;background:var(--hl);color:var(--hl-ink);display:inline-flex;align-items:center;justify-content:center}
.wkd.past .wke{opacity:.55}
.wke{display:flex;flex-direction:column;gap:6px;padding:8px 6px;min-width:0}
.wev{display:block;border-radius:8px;padding:6px 8px;font-size:12px;line-height:16px;background:var(--chat);color:var(--ink);overflow-wrap:anywhere;text-align:left;border:0;font-family:inherit;width:100%}
.wev .tm{display:block;font-size:11px;line-height:14px;opacity:.7;margin-bottom:2px;font-variant-numeric:tabular-nums}
.wev .nm{display:block;font-weight:600}
.wev .lc{display:block;font-size:11px;line-height:14px;opacity:.7;margin-top:2px}
.wev.k-me{background:var(--em2);color:var(--em2-ink)}
.wev.k-holiday{background:transparent;color:var(--tag-warn);font-weight:600;padding:2px 8px}
.wev.k-x{background:color-mix(in srgb,var(--cc) 24%,var(--sheet))}
.wev.bread{background:var(--hl);color:var(--hl-ink)}
.wev.lv{background:transparent;border:1px solid var(--line);color:var(--muted);font-size:11px;padding:4px 8px;cursor:pointer}
.wev.lv:hover{border-color:var(--em);color:var(--ink)}
.wnone{font-size:11px;color:var(--muted);padding:2px 4px}
@container (max-width:640px){
  .wk{grid-template-columns:minmax(0,1fr);border:0;gap:8px;overflow:visible;border-radius:0}
  .wkd{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;min-height:0;border:1px solid var(--line);border-radius:12px;padding:10px}
  .wkd:first-child{border-left:1px solid var(--line)}
  .wkh{height:auto;background:none;border:0;justify-content:flex-start;padding-top:4px}
  .wke{padding:0}
  .calv{margin-left:0;order:3;width:100%}.calv button{flex:1;justify-content:center;padding:0 6px}
}
.lvlegend{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:13px;line-height:20px;color:var(--muted)}
.lvlegend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lvlegend i.tix,.lvc.tix{--lc:#3f9e5e}.lvlegend i.show,.lvc.show{--lc:#4f7fe0}
.lvlegend i{background:var(--lc)}
.lvhint{font-size:12px}
.cal.lvcal div{min-height:92px;display:flex;flex-direction:column;gap:4px}
.cal.lvcal .dow{min-height:0;display:block}
.lvc{display:block;border-radius:6px;padding:3px 6px;font-size:11px;line-height:14px;background:color-mix(in srgb,var(--lc) 16%,var(--sheet));color:var(--ink);text-decoration:none;overflow-wrap:anywhere;border-left:3px solid var(--lc)}
a.lvc:hover{background:color-mix(in srgb,var(--lc) 28%,var(--sheet))}
.lvc .tm{font-variant-numeric:tabular-nums;opacity:.7;margin-right:4px}
@container (max-width:640px){.cal.lvcal div{min-height:64px;padding:3px}.lvc{font-size:10px;padding:2px 3px}}""")
open(p,'w',encoding='utf-8').write(s)
