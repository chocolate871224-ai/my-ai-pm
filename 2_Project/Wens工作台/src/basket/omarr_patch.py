# 12/16: a real 7-11 arrival mail (has 到店日 or 取貨代碼) moves the order to 已抵達 before the board is drawn, saves, toasts with undo
import os, shutil
here = os.path.dirname(os.path.abspath(__file__))
def patch(fn, pairs, bak):
    p = os.path.join(here, fn); s = open(p).read()
    if not os.path.exists(p + bak): shutil.copy(p, p + bak)
    for a, b in pairs:
        assert s.count(a) == 1, (fn, a[:60], s.count(a)); s = s.replace(a, b)
    open(p, 'w').write(s)

patch('basket_module.js', [
("if(m.kind==='arrive'&&!o.code){o.code=m.code;o.due=m.due;if(!o.arrived){o.arrived=true;o.arrivedOn=m.arr||isoD(TODAY);items.forEach(function(it){if(it.order===o.id&&it.status==='making')it.status='shipping'})}}})})}",
 "if(m.kind==='arrive'&&!o.code&&(m.code||m.arr)){o.code=m.code;o.due=m.due;if(!o.arrived){var mv=items.filter(function(it){return it.order===o.id&&it.status==='making'});o.arrived=true;o.arrivedOn=m.arr||isoD(TODAY);mv.forEach(function(it){it.status='shipping'});if(mv.length)omArr.push({oid:o.id,ids:mv.map(function(x){return x.id})})}}})});\n"
 "  /* 12/16: only a real arrival notice (到店日 or 取貨代碼) moves it; a planned ship date never does. Save so every device knows */\n"
 "  if(omArr.length){var ar=omArr;omArr=[];setTimeout(scheduleSave,0);ar.forEach(function(a){var oo=ORDERS[a.oid]||{};omArrU[a.oid]=a.ids;toast('📦 '+(oname(oo)||'這筆')+'到店了，已移到已抵達'+(oo.due?' · '+md(parseD(oo.due))+' 前取':''),false,'<button type=\"button\" data-omarr=\"'+esc(a.oid)+'\">復原</button>')})}}\n"
 "var omArr=[],omArrU={};\n"
 "document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omarr]');if(!t)return;e.stopPropagation();\n"
 "  var k=t.dataset.omarr,ids=omArrU[k],o=ORDERS[k];if(!ids||!o)return;delete omArrU[k];\n"
 "  items.forEach(function(x){if(ids.indexOf(x.id)>=0&&x.status==='shipping')x.status='making'});o.arrived=false;o.arrivedOn=null;/* keeps o.code, so the mail will not move it again */\n"
 "  render();scheduleSave();if(toastEl)toastEl.hidden=true;toast('已移回製作中')},true);"),
], '.pre_omarr.js')

patch('base.html', [
("function breadPage(){\n  if(mode==='loading'||mode==='slow')return",
 "function breadPage(){\n  if(mode==='loading'||mode==='slow')return"),
], '.pre_omarr.html')
p = os.path.join(here, 'base.html'); s = open(p).read()
a = "  var F=inStage('fridge'),S=inStage('shipping'),Mk=inStage('making'),A=S.filter("
assert s.count(a) == 1
s = s.replace(a, "  omAuto();omApply();/* 12/16: read the mails before the columns are counted, or an arrived order is still drawn under 製作中 */\n" + a)
open(p, 'w').write(s)
print('ok')
