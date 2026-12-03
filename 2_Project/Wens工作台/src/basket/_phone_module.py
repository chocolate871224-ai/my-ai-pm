# one-off 11/25: phone UX + no repeated info, edits basket_module.js in place
import os
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, 'basket_module.js')
s = open(p, encoding='utf-8').read()
def rep(old, new):
    global s
    assert s.count(old) == 1, ('not unique', old[:80], s.count(old))
    s = s.replace(old, new)

# notebook: the group heading already says the category / brand, so the card doesn't repeat it
rep("""'<div class="nb-in"><div class="nb-tags"><span class="nb-cat">'+esc(c.label)+'</span>'+brandChip(e.b,1)+""",
    """'<div class="nb-in"><div class="nb-tags">'+(nbGroup==='cat'?'':'<span class="nb-cat">'+esc(c.label)+'</span>')+(nbGroup==='brand'?'':brandChip(e.b,1))+""")
# table view: the category icon is enough when grouped by category (table has no groups, keep)

# touch screens: no dragging inside the freezer (it trapped the page scroll and left the drop bar stuck);
# a tap opens an action sheet instead. Mouse keeps drag + long-press.
rep("""document.addEventListener('pointerdown',function(e){
  if(!BK.cv||e.target!==BK.cv)return;var hit=Matter.Query.point(bkBodies(),bkPt(e))[0];if(!hit)return;e.preventDefault();""",
    """document.addEventListener('pointerdown',function(e){
  if(!BK.cv||e.target!==BK.cv)return;var hit=Matter.Query.point(bkBodies(),bkPt(e))[0];if(!hit)return;
  if(e.pointerType==='touch'){bp={b:hit,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,touch:1};return}
  e.preventDefault();""")
rep("""  if(bp){bp.lx=e.clientX;bp.ly=e.clientY;if(""", """  if(bp&&bp.touch){if(Math.hypot(e.clientX-bp.x,e.clientY-bp.y)>10)bp=null;return}
  if(bp){bp.lx=e.clientX;bp.ly=e.clientY;if(""")
rep("""document.addEventListener('pointerup',function(e){if(bp)clearTimeout(bp.timer);""",
    """document.addEventListener('pointerup',function(e){if(bp&&bp.touch){var tb=bp.b;bp=null;bkSheet(tb);return}if(bp)clearTimeout(bp.timer);""")

# split the drop actions out of bkEnd so the sheet can use them
a = s.index("  if(t){var a=t.dataset.bkt,it0=byId(bs[0].iid);")
b = s.index("\n  }\n  if(x>=r.left", a)
body = s[a + len("  if(t){var a=t.dataset.bkt,it0=byId(bs[0].iid);"):b]
s = s[:a] + "  if(t){bkDo(t.dataset.bkt,bs,x,y);return}" + s[b + len("\n  }"):]
s = s.replace("function bkEnd(x,y){", "function bkDo(a,bs,x,y){var it0=byId(bs[0].iid);" + body + "\n}\nfunction bkEnd(x,y){", 1)

s += r"""
/* --- phone: tap a bagel -> action sheet (11/25) --- */
var bkSh=null;
function bkSheetClose(){if(bkSh){bkSh.remove();bkSh=null}}
function bkSheet(b){
  bkSheetClose();var it=byId(b.iid);if(!it)return;
  var grp=bkBodies().filter(function(x){var y=byId(x.iid);return y&&y.brand===it.brand}),c=cat(it.cat),other=HOMES[1-HOMES.indexOf(here)],all=false;
  var el=document.createElement('div');el.className='bk-sheet-wrap';
  function draw(){var n=all?grp.length:1;
    el.innerHTML='<div class="bk-scrim" data-bks="x"></div><div class="bk-sheet" role="dialog" aria-label="'+esc(it.name)+'"><div class="bk-grab"></div>'+
      '<div class="bk-sh-h"><img src="'+catImg(it.cat)+'" alt=""><div><b>'+esc(it.name)+'</b><small>'+esc(it.brand)+' · 剩 '+fmt(it.qty)+' '+c.unit+'</small></div></div>'+
      (grp.length>1?'<div class="homeseg bk-sh-seg" role="group"><button type="button" data-bks="one" aria-pressed="'+!all+'">只這個</button><button type="button" data-bks="all" aria-pressed="'+all+'">整個 '+esc(it.brand)+'（'+grp.length+'）</button></div>':'')+
      '<div class="bk-sh-acts">'+(all?'':'<button type="button" class="eat" data-bks="eat"><span class="e">😋</span>吃掉</button>')+
      '<button type="button" data-bks="gift"><span class="e">🎁</span>送親友'+(n>1?' ×'+n:'')+'</button><button type="button" data-bks="move"><span class="e">🏠</span>移到'+other+(n>1?' ×'+n:'')+'</button></div>'+
      '<button type="button" class="bk-sh-edit" data-bks="edit">✎ 改品名、數量</button></div>'}
  draw();document.body.appendChild(el);bkSh=el;
  el.addEventListener('click',function(e){var t=e.target.closest('[data-bks]');if(!t)return;var k=t.dataset.bks;
    if(k==='x'){bkSheetClose();return}
    if(k==='one'||k==='all'){all=k==='all';draw();return}
    if(k==='edit'){bkSheetClose();editId=it.id;delArm=false;render();return}
    var bs=all?grp:[b],r=BK.cv.getBoundingClientRect(),x=r.left+b.position.x,y=r.top+b.position.y;
    bkSheetClose();bs.forEach(function(x){Matter.Composite.remove(BK.eng.world,x)});bkDo(k,bs,x,y)});
}
"""
open(p, 'w', encoding='utf-8').write(s)
print('ok')
