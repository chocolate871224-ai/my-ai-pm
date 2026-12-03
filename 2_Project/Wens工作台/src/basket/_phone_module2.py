# one-off 11/25 round 2: order cards on touch = tap + buttons, no drag; phone class on <html>
import os
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, 'basket_module.js')
s = open(p, encoding='utf-8').read()
def rep(old, new):
    global s
    assert s.count(old) == 1, ('not unique', old[:80], s.count(old))
    s = s.replace(old, new)

# touch: no drag on order cards, the page scrolls normally
rep("""document.addEventListener('pointerdown',function(e){var c=e.target.closest('.ocard');if(!c||e.button>0||e.target.closest('.oc-edit,.oc-it'))return;e.preventDefault();""",
    """document.addEventListener('pointerdown',function(e){var c=e.target.closest('.ocard');if(!c||e.button>0||e.target.closest('.oc-edit,.oc-it,.oc-acts'))return;if(e.pointerType==='touch'||isPhone())return;e.preventDefault();""")
# split the drop moves into oMove so buttons can use them
a = s.index("    if(!z)return;var to=z.id==='bkBox'?'fridge':(z.dataset.mtab||z.dataset.drop),its=items.filter(function(x){return x.order===k&&x.status===from});if(!its.length)return;")
b = s.index("    return}\n  op=null;", a)
moves = s[a:b].replace("    if(!z)return;var to=z.id==='bkBox'?'fridge':(z.dataset.mtab||z.dataset.drop),its=items.filter(function(x){return x.order===k&&x.status===from});if(!its.length)return;", "")
s = s[:a] + "    if(!z)return;oMove(k,from,z.id==='bkBox'?'fridge':(z.dataset.mtab||z.dataset.drop),e.clientX,e.clientY);\n" + s[b:]
s = s.replace("function oValid(from){", "function oMove(k,from,to,cx,cy){var e={clientX:cx,clientY:cy},its=items.filter(function(x){return x.order===k&&x.status===from});if(!its.length)return;\n" + moves + "}\nfunction oValid(from){", 1)

# expanded card on a phone: buttons instead of dragging
rep("""var open=oexp[o.id],rows=open?'<div class="oc-items">'+""", """var open=oexp[o.id],acts=open?'<div class="oc-acts">'+oValid(st.id).map(function(to){return '<button type="button" class="mini" data-omv="'+o.id+'|'+st.id+'|'+to+'">'+(to==='shipping'?'📦 到店了':to==='fridge'?'🧊 放進'+here+'冷凍庫':'↩ 移回製作中')+'</button>'}).join('')+'</div>':'',rows=open?'<div class="oc-items">'+""")
# put the buttons after the item rows
i = s.index("rows=open?'<div class=\"oc-items\">'+")
j = s.index("</div>':'';", i) + len("</div>':'';")
s = s[:j] + "rows+=acts;" + s[j:]

s += r"""
/* phone mode = touch screen up to tablet size, or any narrow window (11/25) */
function isPhone(){return document.documentElement.classList.contains('phone')}
(function(){function f(){var w=window.innerWidth,c=window.matchMedia&&matchMedia('(pointer:coarse)').matches;document.documentElement.classList.toggle('phone',w<=720||(c&&w<=1100))}f();window.addEventListener('resize',f)})();
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omv]');if(!t)return;e.stopPropagation();var p=t.dataset.omv.split('|'),r=t.getBoundingClientRect();delete oexp[p[0]];oMove(p[0],p[1],p[2],r.left+r.width/2,r.top)},true);
"""
open(p, 'w', encoding='utf-8').write(s)
print('ok')
