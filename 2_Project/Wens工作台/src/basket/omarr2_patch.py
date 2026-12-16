# 12/16 code-review fixes: undo sticks (mail -> skip, saved), date guard, one combined toast, run on every page before syncOrders
import os
here = os.path.dirname(os.path.abspath(__file__))
def patch(fn, pairs):
    p = os.path.join(here, fn); s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (fn, a[:70], s.count(a)); s = s.replace(a, b)
    open(p, 'w').write(s)

patch('basket_module.js', [
("if(m.kind==='arrive'&&!o.code&&(m.code||m.arr)){",
 "if(m.kind==='arrive'&&!o.code&&(m.code||m.arr)&&m.st!=='skip'&&!(o.date&&m.arr&&m.arr<o.date)){"),
("if(mv.length)omArr.push({oid:o.id,ids:mv.map(function(x){return x.id})})",
 "if(mv.length)omArr.push({oid:o.id,mid:m.id,ids:mv.map(function(x){return x.id})})"),
("  if(omArr.length){var ar=omArr;omArr=[];setTimeout(scheduleSave,0);ar.forEach(function(a){var oo=ORDERS[a.oid]||{};omArrU[a.oid]=a.ids;toast('📦 '+(oname(oo)||'這筆')+'到店了，已移到已抵達',false,'<button type=\"button\" data-omarr=\"'+esc(a.oid)+'\">復原</button>')})}}\n",
 "  if(omArr.length)setTimeout(scheduleSave,0)}\n"
 "function omArrToast(){if(!omArr.length)return;var ar=omArr;omArr=[];omArrU=ar;\n"
 "  toast('📦 '+ar.map(function(a){return oname(ORDERS[a.oid]||{})||'這筆'}).join('、')+' 到店了，已移到已抵達',false,'<button type=\"button\" data-omarr=\"1\">復原</button>')}\n"),
("var omArr=[],omArrU={};\n", "var omArr=[],omArrU=[];\n"),
("  var k=t.dataset.omarr,ids=omArrU[k],o=ORDERS[k];if(!ids||!o)return;delete omArrU[k];\n"
 "  items.forEach(function(x){if(ids.indexOf(x.id)>=0&&x.status==='shipping')x.status='making'});o.arrived=false;o.arrivedOn=null;/* keeps o.code, so the mail will not move it again */\n",
 "  var ar=omArrU;omArrU=[];if(!ar.length)return;\n"
 "  ar.forEach(function(a){var o=ORDERS[a.oid];if(!o)return;items.forEach(function(x){if(a.ids.indexOf(x.id)>=0&&x.order===a.oid&&x.status==='shipping')x.status='making'});\n"
 "    o.arrived=false;o.arrivedOn=null;o.code='';o.due='';var m=OM.filter(function(y){return y.id===a.mid})[0];if(m)omSet(m,'skip')});/* the mail is set aside (saved), so it never moves it again */\n"),
])
p = os.path.join(here, 'base.html'); s = open(p).read()
a = "  omAuto();omApply();/* 12/16: read the mails before the columns are counted, or an arrived order is still drawn under 製作中 */\n"
assert s.count(a) == 1; s = s.replace(a, '')
a = "function render(){syncOrders();"
assert s.count(a) == 1
s = s.replace(a, "function render(){if(mode!=='loading'&&mode!=='slow'){omAuto();omApply();omArrToast()}/* 12/16: mails first, so every page counts an arrived order under 待取貨 */syncOrders();")
open(p, 'w').write(s)
print('ok')
