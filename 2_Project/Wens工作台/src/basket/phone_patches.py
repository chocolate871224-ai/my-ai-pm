# 11/25 phone UX + no repeated info. Applied by build_basket.py after desk_patches.
import os
here = os.path.dirname(os.path.abspath(__file__))

def apply(s):
    def rep(old, new):
        nonlocal s
        assert s.count(old) == 1, ('not unique', old[:80], s.count(old))
        s = s.replace(old, new)
    # four stat boxes -> one strip that answers "how full, how long, what's coming"
    a = s.index("  h+='<section class=\"stats compact\">'+")
    b = s.index("nextStat()+'</section>';", a) + len("nextStat()+'</section>';")
    s = s[:a] + "  h+=fsumHTML(used,FH.length?md(stockEnd):'',fs,ordersOf(A).length);" + s[b:]
    rep("function nextStat(){", r"""function fsumHTML(used,end,fs,wait){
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
function nextStat(){""")
    # category filter: skip categories with nothing in the freezer
    rep("""CATS.forEach(function(c){h+='<button type="button" class="lg\"""", """CATS.forEach(function(c){if(!cc[c.id]&&catFilter!==c.id)return;h+='<button type="button" class="lg\"""")
    # the header sentence repeats the "12 顆滿" line drawn in the freezer
    rep("""<p class="lede">每個家的冷凍庫最多 12 顆，新貨到之前先清出位置 <span class="demo-tag">互動示範</span></p>""", """""") if """<p class="lede">每個家的冷凍庫最多 12 顆，新貨到之前先清出位置 <span class="demo-tag">互動示範</span></p>""" in s else None
    css = open(os.path.join(here, 'phone.css'), encoding='utf-8').read()
    j = s.rindex('</style>')
    return s[:j] + css + '\n' + s[j:]
