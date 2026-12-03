# 12/1 待閱讀: better fallback title, rename + change category
p='todo/todo_module.js';s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
rep("""  return seg&&!/^[\\w]{6,}$/.test(seg.replace(/\\s/g,''))||/\\s/.test(seg)?seg:rSite(u)}catch(_){return rSite(u)}}""",
"""  var site=rSite(u);if(/youtube\\.com|youtu\\.be/.test(site))return 'YouTube 影片';
  return /\\s/.test(seg)||/[^\\x00-\\x7f]/.test(seg)?seg:site+' 的連結'}catch(_){return rSite(u)}}""")
rep("var RCAT_DEF=['工具','求職','工作','麵包','生活','其他'],rCat='全部',rNewCat='工具',rShowDone=false;",
    "var RCAT_DEF=['工具','求職','工作','麵包','生活','其他'],rCat='全部',rNewCat='工具',rShowDone=false,rEdit=null;")
rep("""      '<a class="grow rd-link" href="'+esc(r.url)+'" target="_blank" rel="noopener"><div class="rd-t">'+esc(r.t)+'</div>""",
"""      (rEdit===r.id?'<div class="grow"><input class="rd-ed" data-rtitle="'+r.id+'" value="'+esc(r.t)+'" aria-label="標題"><div class="sub">按 Enter 存好</div></div>'+
      '<select class="rd-cat" data-rcatset="'+r.id+'" aria-label="分類">'+rCats().map(function(c){return '<option'+(c===r.cat?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><button type="button" class="rd-del" data-rok aria-label="完成">✓</button></div>':
      '<a class="grow rd-link" href="'+esc(r.url)+'" target="_blank" rel="noopener"><div class="rd-t">'+esc(r.t)+'</div>""")
rep("""      '<span class="tag t-plain">'+esc(r.cat||'其他')+'</span><button type="button" class="rd-del" data-rdel="'+r.id+'" aria-label="刪除">×</button></div>'}""",
"""      '<span class="tag t-plain">'+esc(r.cat||'其他')+'</span><button type="button" class="rd-del" data-redit="'+r.id+'" aria-label="改標題和分類">✎</button><button type="button" class="rd-del" data-rdel="'+r.id+'" aria-label="刪除">×</button></div>')}""")
rep("[data-rcatf],[data-rshowdone]');if(!t||current()!=='reading')return;",
    "[data-rcatf],[data-rshowdone],[data-redit],[data-rok]');if(!t||current()!=='reading')return;\n  if(t.dataset.redit){rEdit=t.dataset.redit;render();var ed=page.querySelector('[data-rtitle]');if(ed){ed.focus();ed.select()}return}\n  if(t.dataset.rok!==undefined){rSaveEdit();return}")
rep("document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&e.target.dataset&&e.target.dataset.rin!==undefined){e.preventDefault();rAdd()}});",
"""function rSaveEdit(){var ed=page.querySelector('[data-rtitle]');if(ed){var r=RD.filter(function(x){return x.id===ed.dataset.rtitle})[0];if(r&&ed.value.trim())r.t=ed.value.trim()}rEdit=null;deskSave();render()}
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing||!e.target.dataset)return;if(e.target.dataset.rin!==undefined){e.preventDefault();rAdd()}else if(e.target.dataset.rtitle){e.preventDefault();rSaveEdit()}});""")
rep("document.addEventListener('change',function(e){if(e.target.dataset&&e.target.dataset.rnewcat!==undefined)rNewCat=e.target.value});",
"document.addEventListener('change',function(e){var d=e.target.dataset;if(!d)return;if(d.rnewcat!==undefined)rNewCat=e.target.value;if(d.rcatset){var r=RD.filter(function(x){return x.id===d.rcatset})[0];if(r){r.cat=e.target.value;deskSave()}}});")
open(p,'w',encoding='utf-8').write(s)
c=open('todo/todo.css',encoding='utf-8').read()
c+=".rd-ed{width:100%;height:34px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font:inherit;font-size:14px;background:var(--sheet);color:var(--ink)}\n.rd-cat{height:34px;border:1px solid var(--line);border-radius:8px;padding:0 8px;font:inherit;font-size:13px;background:var(--sheet);color:var(--ink);flex:none}\n"
open('todo/todo.css','w',encoding='utf-8').write(c)
print('patched')
