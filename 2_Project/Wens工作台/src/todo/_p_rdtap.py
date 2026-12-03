p='99_TEMP/todo/dx.js';s=open(p,encoding='utf-8').read()
a="""<div class="sub">按 Enter 或 ✓ 存好</div></div>'"""
assert s.count(a)==1
s=s.replace(a,"""<div class="rd-edfoot"><a class="mini rd-open" href="'+esc(r.url)+'" target="_blank" rel="noopener">打開連結 ↗</a><span class="sub">按 Enter 或 ✓ 存好</span></div></div>'""")
b="點標題會開新分頁。"
assert s.count(b)==1
s=s.replace(b,"點一下可以改標題、說明和分類，裡面有「打開連結」。")
s+="""
// tapping a reading row opens its edit form (with an 打開連結 button) instead of jumping straight to the link
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.rd-link');if(!a||current()!=='reading')return;
  var row=a.closest('.rd-row'),b=row&&row.querySelector('[data-redit]');if(!b)return;e.preventDefault();e.stopPropagation();
  rEdit=b.dataset.redit;render();var ed=page.querySelector('[data-rtitle]');if(ed)ed.focus()},true);
"""
open(p,'w',encoding='utf-8').write(s)
c='99_TEMP/todo/dx.css';t=open(c,encoding='utf-8').read()
t+="\n.rd-edfoot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px}\n.rd-open{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--line);background:var(--sheet);color:var(--em);font-weight:600;font-size:14px;line-height:1;text-decoration:none;white-space:nowrap}\n"
open(c,'w',encoding='utf-8').write(t);print('ok')
