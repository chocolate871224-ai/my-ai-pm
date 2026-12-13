# 12/13: order ↔ mail matching by brand, "預計" on estimated ship dates, manual binding in the order editor
import shutil
P = '99_TEMP/basket/basket_module.js'
shutil.copy(P, '99_TEMP/basket/basket_module.pre_fix1213.js')
s = open(P, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, ('not unique', a[:80], s.count(a))
    s = s.replace(a, b)

# card: real ship date from the shipping notice, estimate is labelled 預計
rep("'<span class=\"oc-meta go\">🚚 '+md(parseD(o.sentOn))+' 已寄出</span>'",
    "'<span class=\"oc-meta go\">🚚 '+md(parseD(o.sentOn))+' 已寄出 · 預計 '+md(addDays(parseD(o.sentOn),2))+'–'+md(addDays(parseD(o.sentOn),4))+' 到店</span>'")
rep("'<span class=\"oc-meta\">'+md(parseD(o.date))+' 出貨</span>'",
    "'<span class=\"oc-meta\">預計 '+md(parseD(o.date))+' 出貨</span>'")

# shipping / arrival mails: the mail's shop is 「開花結菓 烘焙製作室 <url>」, the card says 「開花結菓」 → match by brand
rep("var c=Object.keys(ORDERS).filter(function(k){var o=ORDERS[k];return (o.seller||'').trim()===s&&",
    "var mb=omBrand(m);var c=Object.keys(ORDERS).filter(function(k){var o=ORDERS[k],sl=(o.seller||'').trim();return sl&&(sl===s||sl===mb||(sl.length>=2&&s.indexOf(sl)>=0))&&")
rep("!(o.date&&m.d&&omDays(m.d,o.date)<-2)", "!(o.date&&m.d&&omDays(m.d,o.date)<-14)")
# a shipping notice is the real ship date: the card's 出貨日 follows it
rep("if(m.kind==='ship'&&!o.track){o.track=m.track;o.sentOn=m.sent}",
    "if(m.kind==='ship'&&!o.track){o.track=m.track;o.sentOn=m.sent}if(m.kind==='ship'&&o.sentOn&&o.date!==o.sentOn)o.date=o.sentOn")

# order editor: 訂單編號 + pick the order's mail
rep("'<div class=\"oce-items\">'+list.map(",
    "omBindHTML(o)+'<div class=\"oce-items\">'+list.map(")
s += r'''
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
'''
open(P, 'w', encoding='utf-8').write(s)
print('basket ok')

H = '99_TEMP/todo/home_module.js'
shutil.copy(H, '99_TEMP/todo/home_module.pre_fix1213.js')
h = open(H, encoding='utf-8').read()
old = "function hmGigs(evs){if(!evs)return '';var tk=isoD(TODAY),L=evs.live.filter(function(x){return x.L!=='tix'&&x.e.s.slice(0,10)===tk}).sort(function(a,b){return a.e.s<b.e.s?-1:1});\n  if(!L.length)return '';var top=L.slice(0,5);return '<section class=\"hm-box hm-gig\"><div class=\"hm-h\"><h2>🎤 今天的演出</h2>"
assert h.count(old) == 1
new = r'''/* 12/13 a LIVE王 event can run 12/12–12/13 as one all-day block; its note lists each show 「演出｜2026.12.13 (日) 17:00 venue」 */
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
  if(!L.length)return '';var top=L.slice(0,8);return '<section class="hm-box hm-gig"><div class="hm-h"><h2>🎤 今天的演出'+(L.length>1?' · '+L.length+' 場':'')+'</h2>'''
h = h.replace(old, new)
old2 = "top.map(function(x){var lc=x.e.loc&&!/^https?:/i.test(x.e.loc)?x.e.loc:'';\n    return '<div class=\"hm-ri gig\"><span class=\"hm-tm2\">'+(x.e.all?'整天':x.e.s.slice(11,16))+'</span><span class=\"hm-ic\">🎤</span><div class=\"hm-rt\"><span>'+esc(x.e.t)+'</span>'+(lc?'<small>'+esc(lc)+'</small>':'')+'</div></div>'}).join('')+(L.length>5?'<p class=\"hm-sub\">還有 '+(L.length-5)+' 場</p>':'')"
assert h.count(old2) == 1, 'old2'
new2 = "top.map(function(x){var d=x.td,sub=[d.loc,d.day?'第 '+d.day+' 天':'',d.more.length?'還有 '+d.more.join('、'):''].filter(Boolean).join(' · ');\n    return '<div class=\"hm-ri gig\"><span class=\"hm-tm2\">'+(d.tm||'整天')+'</span><span class=\"hm-ic\">🎤</span><div class=\"hm-rt\"><span>'+esc(x.e.t.replace(/[▁▂▃𖤣⠀]+/g,' ').trim())+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div></div>'}).join('')+(L.length>8?'<p class=\"hm-sub\">還有 '+(L.length-8)+' 場</p>':'')"
h = h.replace(old2, new2)
open(H, 'w', encoding='utf-8').write(h)
print('home ok')
