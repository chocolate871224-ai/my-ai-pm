# 12/16: an order already marked arrived (code saved earlier) but still under 製作中 must move too; moving it back by hand sets its arrival mails aside
import os, shutil
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, 'basket_module.js'); s = open(p).read()
shutil.copy(p, p + '.pre_omarr3.js')
a = "if(m.kind==='arrive'&&!o.code&&(m.code||m.arr)&&m.st!=='skip'&&!(o.date&&m.arr&&m.arr<o.date)){o.code=m.code;o.due=m.due;if(!o.arrived){var mv=items.filter(function(it){return it.order===o.id&&it.status==='making'});o.arrived=true;o.arrivedOn=m.arr||isoD(TODAY);mv.forEach(function(it){it.status='shipping'});if(mv.length)omArr.push({oid:o.id,mid:m.id,ids:mv.map(function(x){return x.id})})}}"
b = "if(m.kind==='arrive'&&(m.code||m.arr)&&m.st!=='skip'&&!(o.date&&m.arr&&m.arr<o.date)){if(!o.code){o.code=m.code;o.due=m.due}var mv=items.filter(function(it){return it.order===o.id&&it.status==='making'});if(!o.arrived){o.arrived=true;o.arrivedOn=m.arr||isoD(TODAY)}mv.forEach(function(it){it.status='shipping'});if(mv.length)omArr.push({oid:o.id,mid:m.id,ids:mv.map(function(x){return x.id})})}"
assert s.count(a) == 1; s = s.replace(a, b)
a = "    if(to==='making'){snap('整筆移回製作中');"
assert s.count(a) == 1
s = s.replace(a, "    if(to==='making'){snap('整筆移回製作中');omBack(k);")
s += "\n/* 12/16: she moved it back to 製作中 by hand: its arrival mails never move it again */\nfunction omBack(k){var o=ORDERS[k];if(!o)return;o.arrived=false;o.arrivedOn=null;OM.forEach(function(m){if(m.kind==='arrive'&&m.st!=='skip'&&o.ono&&m.ono===o.ono)omSet(m,'skip')})}\n"
open(p, 'w').write(s)
h = os.path.join(here, 'base.html'); t = open(h).read()
shutil.copy(h, h + '.pre_omarr3.html')
a = "if(!bm.length)return;snap('整筆移回製作中');"
assert t.count(a) == 1; t = t.replace(a, "if(!bm.length)return;snap('整筆移回製作中');omBack(bk2);")
open(h, 'w').write(t)
print('ok')
