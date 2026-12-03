# one-off (2026-11-27): sourdough can be counted in 顆 (whole loaf, slices unknown) or 片.
# Eating sourdough opens a small panel: how much you ate, how much is left (you set it).
root = '/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/basket/'

def rep(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:70])
    return s.replace(old, new)

p = root + 'base.html'
s = open(p, encoding='utf-8').read()
# helpers: item unit, loaf, quantity in the category's own unit (a loaf counts as LOAF slices for space / days)
s = rep(s, "function srv(it){return it.qty/cat(it.cat).per}",
        "var LOAF=8; // a whole sourdough loaf is guessed as 8 slices until you set the real count\n"
        "function iu(it){return (it.cat==='slice'&&it.unit)||cat(it.cat).unit}\n"
        "function isLoaf(it){return it.cat==='slice'&&iu(it)==='顆'}\n"
        "function cq(it){return isLoaf(it)?it.qty*LOAF:it.qty}\n"
        "function srv(it){return cq(it)/cat(it.cat).per}")
s = rep(s, "function qtyTxt(it){var u=cat(it.cat).unit;", "function qtyTxt(it){var u=iu(it);")
s = rep(s, "function spaceSum(list){return list.reduce(function(a,it){return a+(it?it.qty*sf(it):0)},0)}",
        "function spaceSum(list){return list.reduce(function(a,it){return a+(it?cq(it)*sf(it):0)},0)}")
s = rep(s, "c=cat(it.cat),dd=it.qty/c.per,", "c=cat(it.cat),dd=cq(it)/c.per,")
s = rep(s, "+' '+cat(it.cat).unit),true,adjBtns(it.id));return}", "+' '+iu(it)),true,adjBtns(it.id));return}")
s = rep(s, "toast('這次吃 '+fmt(e0.per)+' '+cat(it.cat).unit+", "toast('這次吃 '+fmt(e0.per)+' '+iu(it)+")
# new items keep the unit picked in the form (sourdough defaults to 顆)
s = rep(s, "qty:+r.qty,cat:r.cat,guess:false,brand:r.brand.trim()||form.seller.trim()||'未填',",
        "qty:+r.qty,cat:r.cat,unit:r.cat==='slice'?(r.unit||'顆'):'',guess:false,brand:r.brand.trim()||form.seller.trim()||'未填',")
s = rep(s, "items.push({id:nid('i'),name:r.name,qty:r.qty,cat:r.cat,guess:r.guess,",
        "items.push({id:nid('i'),name:r.name,qty:r.qty,cat:r.cat,unit:r.cat==='slice'?(r.unit||'顆'):'',guess:r.guess,")
# edit drawer: unit switch for sourdough
s = rep(s, "h+='<div><span class=\"flabel\">剩餘數量（'+esc(c.unit)+'）</span><div class=\"stepper\">",
        "h+='<div><span class=\"flabel\">剩餘數量（'+esc(iu(it))+'）</span>'+(it.cat==='slice'?'<div class=\"useg\" role=\"group\" aria-label=\"單位\"><button type=\"button\" data-eunit=\"顆\" aria-pressed=\"'+(iu(it)==='顆')+'\">顆</button><button type=\"button\" data-eunit=\"片\" aria-pressed=\"'+(iu(it)==='片')+'\">片</button></div>':'')+'<div class=\"stepper\">")
s = rep(s, "  if(t=e.target.closest('[data-step]')){it=byId(editId);",
        "  if(t=e.target.closest('[data-eunit]')){it=byId(editId);if(it){snap('改單位 '+it.name);it.unit=t.dataset.eunit;render()}return}\n"
        "  if(t=e.target.closest('[data-runit]')){var rr=form.rows[+t.dataset.runit];if(rr){rr.unit=(rr.unit||'顆')==='顆'?'片':'顆';render()}return}\n"
        "  if(t=e.target.closest('[data-step]')){it=byId(editId);")
# eating sourdough asks how much
s = rep(s, "  if(t=e.target.closest('[data-eat]')){it=byId(t.dataset.eat);var er=",
        "  if(t=e.target.closest('[data-eat]')){it=byId(t.dataset.eat);if(it&&it.cat==='slice'){eatPanel(it);return}var er=")
s = rep(s, "  snap('吃掉 '+it.name);eatOne(it);render();setTimeout(function(){afterEat(it)},450);",
        "  if(it.cat==='slice'){setTimeout(function(){eatPanel(it)},450);return}\n"
        "  snap('吃掉 '+it.name);eatOne(it);render();setTimeout(function(){afterEat(it)},450);")
open(p, 'w', encoding='utf-8').write(s)

p = root + 'basket_module.js'
s = open(p, encoding='utf-8').read()
s = rep(s, "function unitKind(it){return (it.cat==='slice'||cat(it.cat).unit==='片')?'slice':",
        "function unitKind(it){return isLoaf(it)?'whole':(it.cat==='slice'||cat(it.cat).unit==='片')?'slice':")
s = rep(s, "fmt(it.qty)+' '+c.unit+'</span></button>'", "fmt(it.qty)+' '+iu(it)+'</span></button>'")
s = rep(s, "<span class=\"u\">'+c.unit+'</span></div>'}", "<span class=\"u\">'+iu(it)+'</span></div>'}")
s = rep(s, "' · 剩 '+fmt(it.qty)+' '+c.unit+'</small>", "' · 剩 '+fmt(it.qty)+' '+iu(it)+'</small>")
s = rep(s, "    if(a==='eat'){if(bs.length>1)bkPutBack(bs.slice(1));",
        "    if(a==='eat'&&it0.cat==='slice'){bkPutBack(bs);eatPanel(it0);return}\n"
        "    if(a==='eat'){if(bs.length>1)bkPutBack(bs.slice(1));")
s += r'''
/* --- sourdough eat panel (11/27): you say how much you ate and how much is left --- */
(function(){var st=document.createElement('style');st.textContent=
'.ep-wrap{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:16px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}'+
'.ep-scrim{position:absolute;inset:0;background:var(--scrim)}'+
'.ep{position:relative;background:var(--sheet);border:1px solid var(--line);border-radius:16px;padding:16px;width:min(380px,100%);display:flex;flex-direction:column;gap:12px}'+
'.ep h3{margin:0;font-size:16px;line-height:22px}.ep h3 small{display:block;font-size:12px;font-weight:400;color:var(--muted)}'+
'.ep-l{font-size:12px;line-height:1;color:var(--muted)}.ep-r{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'+
'.ep-c{height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);font:inherit;font-size:13px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'+
'.ep-c[aria-pressed="true"]{background:var(--em);border-color:var(--em);color:var(--em-ink);font-weight:700}'+
'.ep-st{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:10px;overflow:hidden}'+
'.ep-st button{width:36px;height:36px;border:0;background:var(--sheet);color:var(--ink);font-size:16px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}'+
'.ep-st input{width:56px;height:36px;border:0;border-left:1px solid var(--line);border-right:1px solid var(--line);background:var(--sheet);color:var(--ink);font:inherit;font-size:15px;font-weight:700;text-align:center}'+
'.useg{display:inline-flex;gap:2px;border:1px solid var(--line);border-radius:10px;padding:3px;background:var(--sheet)}'+
'.useg button{height:28px;min-width:40px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--muted);font:inherit;font-size:13px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}'+
'.useg button[aria-pressed="true"]{background:var(--em);color:var(--em-ink);font-weight:700}'+
'.drawer .useg{margin:0 0 8px}'+
'.ep-h{font-size:12px;line-height:18px;color:var(--muted)}.ep-b{display:flex;gap:8px;justify-content:flex-end}'+
'.uwrap .ub{pointer-events:auto;border:0;background:var(--nav-active);color:var(--ink);height:26px;padding:0 8px;border-radius:7px;font:inherit;font-size:12px;line-height:1;cursor:pointer;display:inline-flex;align-items:center}';
document.head.appendChild(st)})();
var EP_AMT=[['1','1 片'],['2','2 片'],['3','3 片'],['half','半顆'],['whole','整顆']];
function eatPanel(it){
  var old=document.querySelector('.ep-wrap');if(old)old.remove();
  var u=iu(it),amt='2',rem=u==='片'?Math.max(0,it.qty-2):it.qty,el=document.createElement('div');el.className='ep-wrap';
  function remFor(a){var n=+a;if(n&&u==='片')return Math.max(0,it.qty-n);if(a==='half'&&u==='顆')return Math.max(0,it.qty-.5);if(a==='whole'&&u==='顆')return Math.max(0,it.qty-1);return rem}
  function draw(){
    el.innerHTML='<div class="ep-scrim" data-ep="x"></div><div class="ep" role="dialog" aria-label="吃了多少"><h3>😋 '+esc(it.name)+'<small>'+esc(it.brand)+' · 現在記 '+fmt(it.qty)+' '+u+'</small></h3>'+
      '<div class="ep-l">這次吃了</div><div class="ep-r">'+EP_AMT.map(function(a){return '<button type="button" class="ep-c" data-epa="'+a[0]+'" aria-pressed="'+(amt===a[0])+'">'+a[1]+'</button>'}).join('')+'</div>'+
      '<div class="ep-l">剩下</div><div class="ep-r"><span class="ep-st"><button type="button" data-ep="-" aria-label="少一點">−</button><input type="number" min="0" step="'+(u==='片'?1:.5)+'" value="'+fmt(rem)+'" data-epv aria-label="剩下多少"><button type="button" data-ep="+" aria-label="多一點">＋</button></span>'+
      '<span class="useg" role="group" aria-label="單位"><button type="button" data-epu="顆" aria-pressed="'+(u==='顆')+'">顆</button><button type="button" data-epu="片" aria-pressed="'+(u==='片')+'">片</button></span></div>'+
      '<div class="ep-h">'+(u==='顆'?'還不知道切幾片就先不改；切開後把單位換成「片」，填剩下幾片。':'之後再吃就從這個數字往下扣。')+'</div>'+
      '<div class="ep-b"><button type="button" class="btn" data-ep="x">取消</button><button type="button" class="btn primary" data-ep="ok">記下來</button></div></div>'}
  draw();document.body.appendChild(el);
  el.addEventListener('input',function(e){if('epv' in e.target.dataset)rem=Math.max(0,+e.target.value||0)});
  el.addEventListener('click',function(e){var t=e.target.closest('[data-ep],[data-epa],[data-epu]');if(!t)return;
    if(t.dataset.epa){amt=t.dataset.epa;rem=remFor(amt);draw();return}
    if(t.dataset.epu){u=t.dataset.epu;draw();return}
    var k=t.dataset.ep;if(k==='x'){el.remove();return}
    if(k==='-'||k==='+'){var step=u==='片'?1:.5;rem=Math.max(0,Math.round((rem+(k==='+'?step:-step))*10)/10);draw();return}
    if(k==='ok'){var per=+amt||(amt==='half'?LOAF/2:LOAF);snap('吃掉 '+it.name);
      eaten.unshift({d:md(TODAY),n:it.name,b:it.brand,per:per,id:it.id});it.unit=u;it.qty=Math.round(rem*10)/10;if(it.qty<=0)it.status='done';
      el.remove();render();if(it.status==='done')afterEat(it);else{toast('😋 吃了 '+it.name+' '+EP_AMT.filter(function(a){return a[0]===amt})[0][1]+'，剩 '+fmt(it.qty)+' '+u,true);setTimeout(function(){reviewSheet(0)},700)}}
  });
}
'''
open(p, 'w', encoding='utf-8').write(s)

p = root + 'pickup_patches.py'
s = open(p, encoding='utf-8').read()
old = "placeholder=\\\"幾顆，半顆填 0.5\\\"><span class=\\\"u\\\">'+cat(r.cat).unit+'</span></span></label>'"
new = "placeholder=\\\"'+(r.cat==='slice'?'幾'+(r.unit||'顆'):'幾顆，半顆填 0.5')+'\\\">'+(r.cat==='slice'?'<button type=\\\"button\\\" class=\\\"u ub\\\" data-runit=\\\"'+i+'\\\" title=\\\"換單位\\\">'+(r.unit||'顆')+' ⇄</button>':'<span class=\\\"u\\\">'+cat(r.cat).unit+'</span>')+'</span></label>'"
s = rep(s, old, new)
open(p, 'w', encoding='utf-8').write(s)
print('patched')
