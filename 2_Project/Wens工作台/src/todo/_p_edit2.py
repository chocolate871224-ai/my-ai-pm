p='99_TEMP/todo/dx.js';s=open(p,encoding='utf-8').read()
a="""<span class="dx-itt">'+esc(it.t)+'</span>'"""
assert s.count(a)==1,s.count(a)
s=s.replace(a,"""<span class="dx-itt">'+esc(it.t)+'<span class="dx-pen" aria-hidden="true">✎</span></span>'""")
b="""<input class="rd-ed" data-rtitle="'+r.id+'" value="'+esc(r.t)+'" aria-label="標題"><div class="sub">按 Enter 存好</div></div>'"""
assert s.count(b)==1
s=s.replace(b,"""<input class="rd-ed" data-rtitle="'+r.id+'" value="'+esc(r.t)+'" aria-label="標題" placeholder="標題" enterkeyhint="done"><input class="rd-ed rd-ed2" data-rdesc="'+r.id+'" value="'+esc(r.desc||r.note||'')+'" aria-label="說明" placeholder="說明（可空白）" enterkeyhint="done"><div class="sub">按 Enter 或 ✓ 存好</div></div>'""")
s+="""
// reading edit also saves the description line
rSaveEdit=function(){var ed=page.querySelector('[data-rtitle]'),de=page.querySelector('[data-rdesc]');if(ed){var r=RD.filter(function(x){return x.id===ed.dataset.rtitle})[0];if(r){if(ed.value.trim())r.t=ed.value.trim();if(de){var v=de.value.trim();r.desc=v;if(r.note&&!v)r.note=''}}}rEdit=null;deskSave();render()};
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing||!e.target.dataset||!e.target.dataset.rdesc)return;e.preventDefault();rSaveEdit()});
// she renamed the seller 辣三 to 三明治自己來: carry the brand logo and old rows over, then write it back once
var _impL3=importState;importState=function(s){_impL3(s);var o='辣三',n='三明治自己來',hit=0,f=function(b){if((b||'').trim()===o){hit=1;return n}return b};
  items.forEach(function(it){it.brand=f(it.brand)});eaten.forEach(function(e){e.b=f(e.b)});for(var k in ORDERS)ORDERS[k].seller=f(ORDERS[k].seller);
  if(typeof BRANDS!=='undefined'&&BRANDS&&BRANDS[o]){BRANDS[n]=BRANDS[n]||BRANDS[o];delete BRANDS[o];hit=1}
  if(hit&&!window.__l3){window.__l3=1;setTimeout(function(){try{scheduleSave()}catch(_){}},800)}};
"""
open(p,'w',encoding='utf-8').write(s)
c='99_TEMP/todo/dx.css';t=open(c,encoding='utf-8').read()
t+="\n.rd-ed2{margin-top:6px;font-size:14px}\n.dx-itt .dx-pen{font-size:12px}\n"
open(c,'w',encoding='utf-8').write(t);print('ok')
